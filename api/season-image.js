// /api/season-image — one fresh autumn photograph a day, from Pexels.
//
// Sorter's header carries a seasonal picture. Six hand-picked ones live in
// public/seasons/ and always work; this endpoint supplies the other half of
// the rotation out of Pexels' library, so the app keeps finding new ones
// without anyone having to go curate more.
//
// Two things worth knowing about how this behaves:
//
//  1. It is deliberately UNAUTHENTICATED, unlike /api/sort. The login screen
//     needs a picture too, and nobody has a token yet at that point. What
//     protects the quota isn't auth, it's the cache header at the bottom:
//     Vercel's edge serves one answer to everybody for 24 hours, so this
//     makes at most one call a day to Pexels no matter how many times the
//     app gets opened. There's no API key in the response and no user data
//     involved, so there's nothing here worth stealing.
//
//  2. Every failure path returns 200 with { ok: false } instead of an error
//     status. The client has already painted a local image by the time this
//     answers; a soft "no" just leaves it there. A missing key, a rate
//     limit, a slow network — none of them should ever break the header.
//
// Required environment variable (Vercel → Project Settings → Environment
// Variables): PEXELS_API_KEY — free, instant, from https://www.pexels.com/api/

// Search terms per season. Ten per season so the library gets worked
// from many angles across the month rather than returning the same
// eighty photos every time. (Widened from six on 2026-11-23, when the
// rotation was feeling repetitive.)
const QUERIES = {
  autumn: [
    'autumn forest path',
    'golden autumn trees',
    'fall foliage woodland',
    'autumn leaves forest floor',
    'autumn countryside morning',
    'orange autumn woods',
    'maple leaves sunlight',
    'misty autumn lake',
    'autumn mountain forest',
    'rainy autumn forest',
  ],
  hallows: [
    'foggy forest dusk',
    'misty autumn woods dark',
    'bare trees fog',
    'moody autumn forest',
    'dark forest mist',
    'foggy road trees night',
    'old forest moss fog',
    'dark pine forest mist',
    'moonlit forest',
  ],
  // Christmas and winter have no local photographs yet, so these two do
  // all the work for their seasons (see REMOTE_ONLY_SEASONS in App.js).
  // The terms lean on light, greenery and weather rather than "christmas"
  // on its own, which mostly returns gift flat-lays and people in hats.
  // Rewritten Nov 27 2026 to look like Christmas, not just winter: red,
  // gold and lights. (The first set returned things like a seedling in a
  // forest.) Each still names a dark setting, so the photos stay moody
  // enough for white text.
  christmas: [
    'red christmas ornaments lights',
    'christmas tree lights night',
    'christmas wreath red bow',
    'red and gold christmas bokeh',
    'christmas candles red',
    'christmas market lights night',
    'christmas lights bokeh night',
    // Nov 29 2026: these three replaced 'warm string lights dark',
    // 'snowy village lights evening' and 'candlelight dark', which slipped
    // in when the ten-term update (#2) merged with Holly & Gold and
    // returned photos that didn't read as Christmas.
    'gold christmas ornaments dark',
    'christmas tree ornaments close up',
    'christmas village lights snow',
  ],
  winter: [
    'winter forest dusk',
    'snowy trees blue hour',
    'frost branches morning',
    'bare winter trees fog',
    'snow covered pine forest',
    'frozen lake twilight',
    'winter cabin snow',
    'snowy mountain forest',
    'icy river winter',
    'misty winter morning',
  ],
  // The spring-to-September run (added 2026-11-19). None have local
  // photographs yet, so these do all the work for their seasons too.
  earlyspring: [
    'crocus snow melt',
    'early spring forest morning',
    'snowdrops woodland',
    'bare trees first buds',
    'misty spring meadow dawn',
    'march countryside fog',
    'early spring buds branch',
    'foggy spring forest',
    'spring rain window',
    'first green leaves',
  ],
  spring: [
    'cherry blossom branches',
    'spring forest fresh green',
    'blossoming orchard',
    'spring rain leaves',
    'wildflower meadow spring',
    'apple blossom tree',
    'bluebell woods',
    'tulip field',
    'spring forest stream',
    'magnolia blossom',
  ],
  easter: [
    'sunrise over hills',
    'white lilies light',
    'dawn light meadow',
    'spring sunrise field',
    'empty garden morning light',
    'golden sunrise mist',
    'sunrise through trees',
    'morning light forest',
    'spring hills dawn',
    'sunbeams meadow',
  ],
  latespring: [
    'peony garden',
    'green meadow wildflowers',
    'english garden roses',
    'lush green forest path',
    'elderflower hedgerow',
    'early summer countryside',
    'foxglove garden',
    'fern forest',
    'green hills summer morning',
    'climbing roses cottage',
  ],
  summer: [
    'ocean waves summer',
    'beach golden hour',
    'summer sea coast',
    'sunlit lake summer',
    'summer field sunset',
    'turquoise sea cliffs',
    'pacific northwest coast',
    'forest lake summer',
    'summer evening sky',
    'rocky beach waves',
  ],
  latesummer: [
    'wheat field sunset',
    'sunflower field evening',
    'golden grass field',
    'late summer meadow dusk',
    'hay bales sunset',
    'august countryside golden',
    'lavender field sunset',
    'summer storm clouds field',
    'dry grass golden hour',
    'late summer forest light',
  ],
  earlyfall: [
    'apple orchard',
    'early autumn forest green gold',
    'goldenrod meadow',
    'first autumn leaves',
    'september countryside morning',
    'orchard harvest trees',
    'first fall colors forest',
    'pumpkin patch field',
    'september forest light',
    'autumn vineyard',
  ],
}

// How light the average photo may be before the scrim has to fight it.
// The header text sits on a gradient built from the season's ink colour;
// a bright, washed-out photo makes that gradient work harder than it
// should, so those get filtered out here rather than looking wrong later.
// Halloween week is stricter — the whole point of it is dark.
// Christmas wants dark with points of light; winter is allowed a little
// more, since snow is bright by nature, but full white-out is still out.
// Spring and summer photographs run brighter by nature, so their limits
// are a little looser, but blown-out white skies and beaches are still out.
const MAX_AVG_LUMINANCE = {
  autumn: 0.62, hallows: 0.42, christmas: 0.45, winter: 0.58,
  earlyspring: 0.6, spring: 0.62, easter: 0.6, latespring: 0.62,
  summer: 0.62, latesummer: 0.6, earlyfall: 0.62,
}

const MIN_WIDTH = 1600
const PEXELS_TIMEOUT_MS = 6000

// Relative luminance from Pexels' avg_color ("#6B5241" → 0.34).
function luminance(hex) {
  const h = String(hex || '').replace('#', '')
  if (h.length !== 6) return 1 // unknown → treat as too bright, i.e. skip it
  const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

// A stable number from a string, so "2026-10-03-autumn" always picks the
// same photo. The day's choice has to be identical for every visit,
// otherwise the header would change under you on a refresh.
function hash(seed) {
  let h = 2166136261
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i)
    h = Math.imul(h, 16777619) >>> 0
  }
  return h
}

// Today in America/Chicago, as YYYY-MM-DD. The serverless function runs
// in UTC, so without this the picture would change at 7pm rather than at
// midnight where Ana actually is.
function localDateKey() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date())
}

function soft(res, reason, maxAge = 300) {
  // Short cache on failures so a missing key or a blip retries soon,
  // rather than being stuck with "no" for a whole day.
  res.setHeader('Cache-Control', `public, s-maxage=${maxAge}, stale-while-revalidate=3600`)
  return res.status(200).json({ ok: false, reason })
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const season = QUERIES[req.query.season] ? req.query.season : 'autumn'
  const key = process.env.PEXELS_API_KEY
  if (!key) return soft(res, 'no-key', 60)

  const dateKey = localDateKey()
  const queries = QUERIES[season]
  const query = queries[hash(dateKey + '-q-' + season) % queries.length]

  // Pexels returns 80 photos a page, best matches first, and has no
  // "newest" sort. Asking only for page 1 meant every day drew from the
  // same top 80 for that search term. So each day also asks for one
  // deeper page (2 to 6, picked from the date) and prefers what it finds
  // there, which reaches roughly five times as many photos per term.
  // Page 1 is fetched alongside as the fallback, for a term with fewer
  // results than that page needs.
  const deepPage = 2 + (hash(dateKey + '-pg-' + season) % 5)
  const searchUrl = page =>
    'https://api.pexels.com/v1/search' +
    `?query=${encodeURIComponent(query)}` +
    `&orientation=landscape&size=large&per_page=80&page=${page}`

  let pages
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), PEXELS_TIMEOUT_MS)
    const get = async page => {
      const r = await fetch(searchUrl(page), {
        headers: { Authorization: key },
        signal: controller.signal,
      })
      if (!r.ok) return { status: r.status, photos: [] }
      const j = await r.json()
      return { status: 200, photos: j.photos || [] }
    }
    pages = await Promise.all([get(1), get(deepPage)])
    clearTimeout(timer)
  } catch (e) {
    return soft(res, e.name === 'AbortError' ? 'timeout' : 'fetch-failed')
  }
  if (pages[0].status !== 200 && pages[1].status !== 200) {
    return soft(res, `pexels-${pages[0].status}`)
  }

  const limit = MAX_AVG_LUMINANCE[season]
  const usable = photos => photos.filter(
    p => p && p.src && p.width >= MIN_WIDTH && p.width > p.height && luminance(p.avg_color) <= limit
  )
  const deep = usable(pages[1].photos)
  const candidates = deep.length ? deep : usable(pages[0].photos)
  if (candidates.length === 0) return soft(res, 'no-candidates')

  // Christmas leans red: among the dark-enough photos, prefer ones whose
  // average colour is warm (more red than green or blue). If none are,
  // use them all rather than show nothing.
  let pool = candidates
  if (season === 'christmas') {
    const warm = candidates.filter(p => {
      const h = String(p.avg_color || '').replace('#', '')
      const [r, g, b] = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16))
      return r > g && r > b
    })
    if (warm.length) pool = warm
  }
  const photo = pool[hash(dateKey + '-p-' + season) % pool.length]

  // 24 hours at the edge: one upstream call a day serves every visit.
  res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800')
  return res.status(200).json({
    ok: true,
    source: 'pexels',
    url: photo.src.large2x || photo.src.large,
    photographer: photo.photographer,
    photographerUrl: photo.photographer_url,
    alt: photo.alt || '',
    // Handy when something looks off and you want to know what it searched.
    query,
    page: deep.length ? deepPage : 1,
    date: dateKey,
  })
}
