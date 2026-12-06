import { useState, useEffect, useMemo } from 'react'
import { supabase } from './supabase'

// ── Weather card (top of the Today screen) ───────────────────────────
// Reads public.weather_log: one row per day for Round Rock. The year so
// far was backfilled from NOAA daily records, and a routine adds today's
// row every morning at 5:47. The card shows three things:
//   1. Today: high / low, the conditions and the chance of rain.
//   2. The last seven days as little low-to-high bars.
//   3. The year so far as one strip, a thin bar per day colored by that
//      day's high, with a marker on the day fall's first cool front came
//      through. Tap (or arrow along) the strip to read any day.
// On a wide screen it's a slim column beside the list, with the year
// running top to bottom. On a phone it's one line above the list that
// opens to the week and the year when tapped.
// If the table can't be read, or is empty, the card simply isn't shown.

const PLACE = 'Round Rock'

// Daily high → color. Cool slate blue through sage and mustard to ember,
// so a summer of 100° days reads as one long glow and the first cold
// snaps stand out. Fixed stops, so a color means the same thing all year.
const TEMP_STOPS = [
  [30, [91, 127, 166]],   // #5B7FA6 slate blue
  [50, [143, 179, 201]],  // #8FB3C9 mist
  [65, [201, 211, 176]],  // #C9D3B0 sage
  [80, [227, 194, 112]],  // #E3C270 mustard
  [92, [227, 168, 87]],   // #E3A857 marigold
  [104, [200, 85, 61]],   // #C8553D ember
]

function tempColor(t) {
  if (t == null || isNaN(t)) return 'transparent'
  if (t <= TEMP_STOPS[0][0]) return `rgb(${TEMP_STOPS[0][1].join(',')})`
  for (let i = 1; i < TEMP_STOPS.length; i++) {
    const [t1, c1] = TEMP_STOPS[i]
    if (t <= t1) {
      const [t0, c0] = TEMP_STOPS[i - 1]
      const f = (t - t0) / (t1 - t0)
      return `rgb(${c0.map((v, k) => Math.round(v + (c1[k] - v) * f)).join(',')})`
    }
  }
  return `rgb(${TEMP_STOPS[TEMP_STOPS.length - 1][1].join(',')})`
}

const pad = n => String(n).padStart(2, '0')
const dateStr = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate())
// 'YYYY-MM-DD' → a local Date at noon (noon keeps DST from shifting the day).
const parseDay = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12) }
const dayOfYear = d => Math.round((d - new Date(d.getFullYear(), 0, 1, 12)) / 86400000)
const fmtShort = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
const fmtLong = d => d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
const num = v => (v == null || v === '' ? null : Number(v))
const deg = v => (v == null ? '–' : Math.round(v) + '°')

// Line icons in the app's own style (24px grid, round caps).
const WX_ICONS = {
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4" /></>,
  partly: <><path d="M8 3.5v1.5M3.5 8H5M4.8 4.8l1 1M11.2 4.8l-1 1" /><path d="M5.6 10.4A3.2 3.2 0 0110.6 6.6" /><path d="M8 19h9.5a3.5 3.5 0 000-7 5 5 0 00-9.6 1.2A2.9 2.9 0 008 19z" /></>,
  cloud: <path d="M7 18h10.5a4 4 0 000-8 5.5 5.5 0 00-10.6 1.5A3.3 3.3 0 007 18z" />,
  rain: <><path d="M7 14h10.5a4 4 0 000-8 5.5 5.5 0 00-10.6 1.5A3.3 3.3 0 007 14z" /><path d="M8.5 17l-1 2.5M12.5 17l-1 2.5M16.5 17l-1 2.5" /></>,
  storm: <><path d="M7 13h10.5a4 4 0 000-8 5.5 5.5 0 00-10.6 1.5A3.3 3.3 0 007 13z" /><path d="M12.5 14l-2 3.5h3l-2 3.5" /></>,
  fog: <path d="M4 9h16M6 13h12M4 17h16" />,
  snow: <path d="M12 4v16M5.1 8l13.8 8M5.1 16l13.8-8M10 5.5l2 1.5 2-1.5M10 18.5l2-1.5 2 1.5" />,
}

function iconFor(row) {
  const c = (row.conditions || '').toLowerCase()
  if (/thunder|storm/.test(c)) return 'storm'
  if (/snow|sleet|ice|freez|flurr/.test(c)) return 'snow'
  if (/fog|mist|haze|smoke/.test(c)) return 'fog'
  if (/rain|shower|drizzle|sprinkle/.test(c)) return 'rain'
  if (/partly|mostly sunny|few clouds|scattered/.test(c)) return 'partly'
  if (/cloud|overcast/.test(c)) return 'cloud'
  return 'sun'
}

function WxIcon({ name, size = 40 }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
      {WX_ICONS[name]}
    </svg>
  )
}

// One plain sentence for a day: "72° high and 49° low, a few sprinkles."
function dayLine(r) {
  if (r.summary) return r.summary
  const bits = [`${deg(r.high)} high and ${deg(r.low)} low`]
  if (r.conditions) bits.push(r.conditions.toLowerCase())
  return bits.join(', ') + '.'
}

// The year's turning points, worked out from the rows themselves.
function seasonFacts(rows) {
  const withHigh = rows.filter(r => r.high != null)
  if (withHigh.length < 30) return null
  const hottest = withHigh.reduce((a, b) => (b.high > a.high ? b : a))
  const withLow = rows.filter(r => r.low != null)
  const coldest = withLow.reduce((a, b) => (b.low < a.low ? b : a))
  const hundreds = withHigh.filter(r => r.high >= 100).length
  // First fall cool front: after July, the first day whose high is 75°
  // or under AND at least 12° below the day before. The drop is what
  // makes it a front and not just a rainy afternoon.
  let front = null
  for (let i = 1; i < rows.length; i++) {
    const r = rows[i], prev = rows[i - 1]
    if (r.date.getMonth() < 7 || r.high == null || prev.high == null) continue
    if ((r.date - prev.date) > 1.5 * 86400000) continue
    if (r.high <= 75 && prev.high - r.high >= 12) { front = { ...r, prevHigh: prev.high }; break }
  }
  // First night in the 40s (or colder) after summer.
  const firstCool = rows.find(r => r.date.getMonth() >= 7 && r.low != null && r.low < 50) || null
  return { hottest, coldest, hundreds, front, firstCool }
}

const MONTHS = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']

export default function WeatherCard() {
  const [rows, setRows] = useState(null)
  const [picked, setPicked] = useState(null) // index into rows, for the strip
  const [open, setOpen] = useState(false)    // phone: the row expanded to the year view
  const today = dateStr(new Date())
  const year = new Date().getFullYear()

  useEffect(() => {
    let alive = true
    supabase
      .from('weather_log')
      .select('day, high_f, low_f, conditions, precip_chance, precip_in, summary')
      .gte('day', `${year}-01-01`)
      .lte('day', today)
      .order('day', { ascending: true })
      .then(({ data, error }) => {
        if (!alive) return
        if (error || !data) { setRows([]); return }
        setRows(data.map(r => ({
          day: r.day,
          date: parseDay(r.day),
          high: num(r.high_f),
          low: num(r.low_f),
          conditions: r.conditions,
          chance: r.precip_chance,
          rain: num(r.precip_in),
          summary: r.summary,
        })))
      })
    return () => { alive = false }
  }, [today, year])

  const facts = useMemo(() => (rows && rows.length ? seasonFacts(rows) : null), [rows])

  if (!rows || rows.length === 0) return null

  const latest = rows[rows.length - 1]
  const isToday = latest.day === today
  const yesterday = dateStr(new Date(Date.now() - 86400000))
  const when = isToday ? 'Today' : latest.day === yesterday ? 'Yesterday' : fmtLong(latest.date)

  // Last seven days, ending with the latest row. Missing days stay as gaps.
  const week = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(latest.date.getTime() - i * 86400000)
    const key = dateStr(d)
    week.push({ key, date: d, row: rows.find(r => r.day === key) || null })
  }
  const weekVals = week.flatMap(w => (w.row ? [w.row.high, w.row.low] : [])).filter(v => v != null)
  const wMin = weekVals.length ? Math.min(...weekVals) - 2 : 30
  const wMax = weekVals.length ? Math.max(...weekVals) + 2 : 105
  const pct = v => ((v - wMin) / (wMax - wMin)) * 100

  const daysInYear = (new Date(year, 1, 29).getMonth() === 1) ? 366 : 365
  const todayIdx = dayOfYear(new Date())
  const sel = picked != null ? rows[picked] : null

  // Nearest logged day to a point along the strip (0..1 of its length).
  function nearest(frac) {
    const x = frac * daysInYear
    let best = 0, bestD = Infinity
    rows.forEach((r, i) => {
      const dd = Math.abs(dayOfYear(r.date) + 0.5 - x)
      if (dd < bestD) { bestD = dd; best = i }
    })
    return best
  }
  const pickAcross = e => { const b = e.currentTarget.getBoundingClientRect(); setPicked(nearest((e.clientX - b.left) / b.width)) }
  const pickDown = e => { const b = e.currentTarget.getBoundingClientRect(); setPicked(nearest((e.clientY - b.top) / b.height)) }

  function onStripKey(e) {
    const last = rows.length - 1
    const cur = picked == null ? last : picked
    let next = null
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = Math.max(0, cur - 1)
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = Math.min(last, cur + 1)
    else if (e.key === 'Home') next = 0
    else if (e.key === 'End') next = last
    else if (e.key === 'Escape') { setPicked(null); return }
    if (next != null) { e.preventDefault(); setPicked(next) }
  }

  const caption = sel
    ? `${fmtLong(sel.date)}: ${dayLine(sel)}`
    : facts && facts.front
      ? `Fall's first cool front came through ${fmtShort(facts.front.date)}: ${deg(facts.front.high)} after ${deg(facts.front.prevHigh)} the day before.`
      : 'Tap the strip to see any day.'

  const pill = latest.chance != null
    ? `${latest.chance}% rain`
    : latest.rain > 0 ? `${latest.rain.toFixed(2)} in rain` : null

  // The strip, drawn across (phone) or down (side column). One unit per day.
  function strip(vertical) {
    const len = daysInYear
    const at = (i, a, b) => vertical ? { x: a, y: i, width: b, height: 1.02 } : { x: i, y: a, width: 1.02, height: b }
    const line = (i, a, b) => vertical ? `M${a} ${i} H${b}` : `M${i} ${a} V${b}`
    return (
      <svg className={vertical ? 'wx-strip wx-strip-v' : 'wx-strip'}
        viewBox={vertical ? `0 0 44 ${len}` : `0 0 ${len} 44`} preserveAspectRatio="none"
        role="slider" tabIndex={0}
        aria-label="Daily highs for the year. Use the arrow keys to read a day."
        aria-valuemin={0} aria-valuemax={rows.length - 1}
        aria-valuenow={picked == null ? rows.length - 1 : picked}
        aria-valuetext={caption}
        onClick={vertical ? pickDown : pickAcross} onKeyDown={onStripKey}>
        {rows.map((r, i) => (
          <rect key={r.day} {...at(dayOfYear(r.date), 0, 44)}
            fill={tempColor(r.high)} opacity={picked == null || picked === i ? 1 : 0.55} />
        ))}
        {facts && facts.front && (
          <path className="wx-mark" d={line(dayOfYear(facts.front.date) + 0.5, 0, 44)} vectorEffect="non-scaling-stroke" />
        )}
        {sel && (
          <path className="wx-sel" d={line(dayOfYear(sel.date) + 0.5, 0, 44)} vectorEffect="non-scaling-stroke" />
        )}
        <path className="wx-today" d={line(todayIdx + 1, 0, 44)} vectorEffect="non-scaling-stroke" />
      </svg>
    )
  }

  const monthStarts = MONTHS.map((m, i) => ({ m, pct: (dayOfYear(new Date(year, i, 1, 12)) / daysInYear) * 100 }))

  const weekView = (
    <ol className="wx-week">
      {week.map(w => (
        <li key={w.key} className={`wx-day${w.key === latest.day ? ' now' : ''}`}
          aria-label={w.row ? `${fmtLong(w.date)}: high ${deg(w.row.high)}, low ${deg(w.row.low)}` : `${fmtLong(w.date)}: no reading`}>
          <span className="wx-day-hi">{w.row ? deg(w.row.high) : ''}</span>
          <span className="wx-day-track">
            {w.row && w.row.high != null && w.row.low != null && (
              <span className="wx-day-bar" style={{
                bottom: pct(w.row.low) + '%',
                height: Math.max(4, pct(w.row.high) - pct(w.row.low)) + '%',
                background: `linear-gradient(to top, ${tempColor(w.row.low)}, ${tempColor(w.row.high)})`,
              }} />
            )}
          </span>
          <span className="wx-day-name">{w.date.toLocaleDateString('en-US', { weekday: 'narrow' })}</span>
        </li>
      ))}
    </ol>
  )

  const factsView = facts && (
    <ul className="wx-facts">
      <li><span>Hottest</span>{deg(facts.hottest.high)}, {fmtShort(facts.hottest.date)}</li>
      <li><span>Coldest</span>{deg(facts.coldest.low)}, {fmtShort(facts.coldest.date)}</li>
      <li><span>100° days</span>{facts.hundreds}</li>
      {facts.firstCool && <li><span>First 40s night</span>{fmtShort(facts.firstCool.date)}</li>}
    </ul>
  )

  return (
    <aside className="wx" aria-label={`Weather in ${PLACE}`}>
      <style>{WX_CSS}</style>

      {/* Phone: one line, tap to open the week and the year. */}
      <div className="wx-phone">
        <button className="wx-row" aria-expanded={open} onClick={() => setOpen(o => !o)}>
          <span className="wx-icon"><WxIcon name={iconFor(latest)} size={26} /></span>
          <span className="wx-row-temps"><b>{deg(latest.high)}</b> / {deg(latest.low)}</span>
          <span className="wx-row-text">
            {latest.conditions || PLACE}{pill ? ` · ${pill}` : ''}
            {!isToday && <span className="wx-row-when"> · {when}</span>}
          </span>
          <span className={`wx-chev${open ? ' up' : ''}`} aria-hidden="true">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
          </span>
        </button>
        {open && (
          <div className="wx-open">
            <div className="wx-label">Last 7 days</div>
            {weekView}
            <div className="wx-label">{year} so far</div>
            {strip(false)}
            <div className="wx-months" aria-hidden="true">
              {MONTHS.map((m, i) => <span key={i}>{m}</span>)}
            </div>
            <p className="wx-caption" aria-live="polite">{caption}</p>
            {factsView}
          </div>
        )}
      </div>

      {/* Wide screen: a slim column beside the list. */}
      <div className="wx-side">
        <div className="wx-eyebrow">{PLACE} · {when}</div>
        <div className="wx-now">
          <span className="wx-icon"><WxIcon name={iconFor(latest)} size={30} /></span>
          <span className="wx-high">{deg(latest.high)}</span>
          <span className="wx-low">/ {deg(latest.low)}</span>
        </div>
        <div className="wx-cond">
          {latest.conditions && <span>{latest.conditions}</span>}
          {pill && <span className="wx-pill">{pill}</span>}
        </div>
        {weekView}
        <div className="wx-label">{year}</div>
        <div className="wx-vert">
          <div className="wx-vmonths" aria-hidden="true">
            {monthStarts.map((s, i) => <span key={i} style={{ top: s.pct + '%' }}>{s.m}</span>)}
          </div>
          {strip(true)}
        </div>
        <p className="wx-caption" aria-live="polite">{caption}</p>
        {factsView}
      </div>
    </aside>
  )
}

const WX_CSS = `
  /* Today screen: the list, with weather above it (phone) or beside it. */
  .today-layout{display:flex;flex-direction:column}
  .wx{color:var(--navy)}
  .wx-side{display:none}
  .wx-label,.wx-eyebrow{font-size:11px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--navy-mid)}
  .wx-label{margin:14px 0 6px}
  .wx-icon{color:var(--navy-mid);display:flex}
  .wx-pill{font-size:11.5px;font-weight:600;background:var(--sand);color:var(--navy);border-radius:999px;padding:2px 9px}

  /* Phone row */
  .wx-phone{margin:0 0 14px}
  .wx-row{display:flex;align-items:center;gap:10px;width:100%;background:#fff;border:1px solid var(--sand-dark);border-radius:14px;padding:9px 14px;color:var(--navy);text-align:left;cursor:pointer;font:inherit;-webkit-tap-highlight-color:transparent}
  .wx-row-temps{font-family:'Fraunces',Georgia,serif;font-size:19px;color:var(--navy-light);white-space:nowrap}
  .wx-row-temps b{font-weight:500;color:var(--navy)}
  .wx-row-text{flex:1;min-width:0;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .wx-row-when{color:var(--navy-light)}
  .wx-chev{color:var(--navy-light);display:flex;transition:transform .15s ease}
  .wx-chev.up{transform:rotate(180deg)}
  .wx-row[aria-expanded="true"]{border-radius:14px 14px 0 0}
  .wx-open{background:#fff;border:1px solid var(--sand-dark);border-top:none;border-radius:0 0 14px 14px;padding:4px 14px 12px}

  /* Week bars */
  .wx-week{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(7,1fr);gap:2px}
  .wx-day{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;color:var(--navy-light)}
  .wx-day-hi{font-weight:600;color:var(--navy);min-height:14px}
  .wx-day-track{position:relative;width:7px;height:44px;border-radius:4px;background:var(--cream)}
  .wx-day-bar{position:absolute;left:0;right:0;border-radius:4px}
  .wx-day-name{font-weight:600;color:var(--navy-mid)}
  .wx-day.now .wx-day-name{color:var(--navy);text-decoration:underline;text-underline-offset:3px}

  /* Year strip */
  .wx-strip{display:block;width:100%;height:44px;cursor:pointer;border-radius:6px;overflow:hidden;background:var(--cream);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
  .wx-strip:focus-visible{outline:2px solid var(--navy);outline-offset:3px}
  .wx-mark{stroke:var(--navy);stroke-width:1.5;stroke-dasharray:3 3}
  .wx-today{stroke:var(--navy);stroke-width:2;stroke-linecap:round}
  .wx-sel{stroke:var(--navy);stroke-width:2}
  .wx-months{display:grid;grid-template-columns:repeat(12,1fr);font-size:11px;color:var(--navy-light);margin-top:4px}
  .wx-caption{font-size:12px;line-height:1.45;color:var(--navy-light);margin:8px 0 0}
  .wx-facts{list-style:none;margin:12px 0 0;padding:8px 0 0;border-top:1px solid var(--sand-dark);display:grid;gap:3px;font-size:12px;color:var(--navy-mid)}
  .wx-facts li{display:flex;justify-content:space-between;align-items:baseline;gap:8px;white-space:nowrap}
  .wx-facts span{font-size:9.5px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--navy-light)}

  /* Wide screen: list on the left, a slim weather column on the right. */
  @media (min-width: 900px){
    .today-layout{flex-direction:row;align-items:flex-start;gap:40px}
    .today-layout > .narrow{flex:1;min-width:0}
    .today-layout > .wx{order:2;flex:0 0 200px;position:sticky;top:76px}
    .wx-phone{display:none}
    .wx-side{display:block;background:#fff;border:1px solid var(--sand-dark);border-radius:16px;padding:14px 14px 12px}
    .wx-now{display:flex;align-items:center;gap:8px;margin-top:6px}
    .wx-high{font-family:'Fraunces',Georgia,serif;font-size:42px;line-height:1;font-weight:500;letter-spacing:-.02em}
    .wx-low{font-family:'Fraunces',Georgia,serif;font-size:17px;color:var(--navy-light);align-self:flex-end;padding-bottom:3px}
    .wx-cond{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:6px 0 14px;font-size:14px;font-weight:500}
    .wx-side .wx-week{opacity:.85}
    .wx-side .wx-day{font-size:10px}
    .wx-side .wx-day-hi{font-weight:500;color:var(--navy-mid)}
    .wx-side .wx-day-track{height:32px;width:6px}
    .wx-side .wx-label{margin:16px 0 8px;color:var(--navy)}
    .wx-vert{display:flex;gap:6px;height:min(420px,52vh)}
    .wx-vmonths{position:relative;width:12px;flex:none;font-size:10.5px;color:var(--navy-light)}
    .wx-vmonths span{position:absolute;left:0;transform:translateY(1px)}
    .wx-strip-v{height:100%;width:auto;min-width:0;flex:1}
  }
`
