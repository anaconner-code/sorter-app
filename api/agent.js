// /api/agent — the door Guy (the Telegram chief-of-staff agent) comes through.
//
// Guy runs on a separate VPS and is NOT a logged-in Sorter user, so he can't
// use the login-token check that /api/sort uses. Instead he carries one shared
// secret, and this endpoint is deliberately narrow about what that secret buys.
//
// THE BOUNDARY (mirrors Guy's Gmail posture — read and draft, never send):
//   Guy can READ open items and ADD new ones. He cannot edit, complete, or
//   delete anything, and he cannot reach History (completed items). Undo stays
//   a human action in the app. There is no arbitrary query path here — only the
//   fixed collections below, with server-validated fields.
//
// Required environment variables (Vercel → Project Settings → Environment
// Variables). None of these are ever sent to Guy:
//   - SUPABASE_URL                (already set, used by /api/sort)
//   - SUPABASE_SERVICE_ROLE_KEY   (NEW — server-side only, never in the browser)
//   - SORTER_AGENT_TOKEN          (NEW — the only secret Guy holds; revoking it
//                                  here cuts him off without touching Ana's login)
//
// The service-role key bypasses row-level security, which is exactly why it
// lives here and nowhere else: the protection is that this file only ever
// performs the whitelisted inserts and selects below.

import { createClient } from '@supabase/supabase-js'
import crypto from 'crypto'

// Generous enough for a real gift idea or task, small enough that a runaway
// agent can't write an essay into the database.
const MAX_TEXT = 500
const MAX_NOTES = 1000
// Cap on rows returned by a read, so "what's on my list?" can't pull everything.
const READ_LIMIT = 200

// Must stay in sync with the categories in /api/sort's CLASSIFICATION_RULES
// and the app's own category list.
const TASK_CATEGORIES = [
  'Today', 'This Week', 'Calls', 'Work', 'Errands',
  'HEB', 'Amazon', 'Home & Garden', 'Family Plans', 'Restaurant', 'Recipes', 'Upcoming',
]

// The only collections Guy can touch. History is deliberately absent — it is
// derived from completed tasks/sessions, and `openOnly` below is what keeps
// completed rows out of every read.
const COLLECTIONS = {
  tasks:    { table: 'tasks',    openOnly: true },
  sessions: { table: 'sessions', openOnly: true },
  ideas:    { table: 'lists',    openOnly: true, listType: 'ideas' },
  wishlist: { table: 'lists',    openOnly: true, listType: 'wishlist' },
  media:    { table: 'lists',    openOnly: true, listType: 'media' },
  thinkers: { table: 'thinkers' },
  gifts:    { table: 'gifts' },
}

// Compare tokens in constant time. Hashing first means both sides are always
// 32 bytes, which timingSafeEqual requires — otherwise a length mismatch
// throws and, worse, leaks the expected length.
function tokenMatches(provided, expected) {
  if (!provided || !expected) return false
  const a = crypto.createHash('sha256').update(provided).digest()
  const b = crypto.createHash('sha256').update(expected).digest()
  return crypto.timingSafeEqual(a, b)
}

// Trim a value to a string, or return null if it's absent/blank. Used for every
// optional field so blanks land as NULL rather than empty strings.
function optionalText(value, max = MAX_TEXT) {
  if (value === undefined || value === null) return null
  const s = String(value).trim()
  if (!s) return null
  return s.slice(0, max)
}

// Turn whatever Guy extracted for a price into a number. Accepts 30, "30",
// "$30", "1,200". Anything unparseable becomes null rather than NaN — same
// rule the app's own gift form uses.
function parsePrice(value) {
  if (value === undefined || value === null || value === '') return null
  const n = parseFloat(String(value).replace(/[$,\s]/g, ''))
  return Number.isFinite(n) ? n : null
}

// Build the row to insert for a given collection, or return an error string.
// Every field Guy can write is named explicitly here — anything else he sends
// is ignored rather than passed through to the database.
function buildRow(name, body) {
  const text = optionalText(body.text)

  switch (name) {
    case 'tasks': {
      if (!text) return { error: 'text is required' }
      // Unknown or missing category falls back to Today rather than erroring —
      // better to file it somewhere visible than to reject Ana's request.
      const cat = TASK_CATEGORIES.includes(body.cat) ? body.cat : 'Today'
      return { row: { text, cat, done: false } }
    }

    case 'sessions': {
      if (!text) return { error: 'text is required' }
      return { row: { text, done: false } }
    }

    case 'ideas':
    case 'wishlist':
    case 'media': {
      if (!text) return { error: 'text is required' }
      return { row: { text, list_type: name, done: false } }
    }

    case 'thinkers': {
      const personName = optionalText(body.name) || text
      if (!personName) return { error: 'name is required' }
      return {
        row: {
          name: personName,
          source: optionalText(body.source),
          topic: optionalText(body.topic),
          handle: optionalText(body.handle),
          url: optionalText(body.url),
        },
      }
    }

    case 'gifts': {
      const recipient = optionalText(body.recipient)
      const item = optionalText(body.item) || text
      if (!recipient) return { error: 'recipient is required' }
      if (!item) return { error: 'item is required' }
      return {
        row: {
          recipient,
          item,
          store: optionalText(body.store),
          price: parsePrice(body.price),
          url: optionalText(body.url),
          occasion: optionalText(body.occasion),
          notes: optionalText(body.notes, MAX_NOTES),
        },
      }
    }

    default:
      return { error: 'unknown collection' }
  }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // ── Step 1: check Guy's token ────────────────────────────────────────
  const authHeader = req.headers.authorization || ''
  const provided = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null

  if (!tokenMatches(provided, process.env.SORTER_AGENT_TOKEN)) {
    // Same response whether the token is missing or wrong — don't help anyone
    // work out which.
    return res.status(401).json({ error: 'Unauthorized' })
  }

  const body = req.body || {}
  const action = body.action

  // A no-op Guy (or a human setting him up) can call to confirm the token and
  // the deployment are both good, without writing anything.
  if (action === 'ping') {
    return res.status(200).json({ ok: true, collections: Object.keys(COLLECTIONS) })
  }

  if (action !== 'add' && action !== 'list') {
    return res.status(400).json({ error: 'action must be one of: ping, list, add' })
  }

  const collection = COLLECTIONS[body.collection]
  if (!collection) {
    return res.status(400).json({
      error: 'unknown collection',
      collections: Object.keys(COLLECTIONS),
    })
  }

  // Service-role client. Never constructed anywhere the browser can reach it.
  const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
  )

  try {
    // ── Read: open items only ──────────────────────────────────────────
    if (action === 'list') {
      let query = supabase.from(collection.table).select('*')
      // These filters are what keep History and other tabs' rows out.
      // Declined items (from the Triage queue) are hidden from Guy too: Ana
      // has decided not to do them, so they shouldn't come back in his reads.
      if (collection.openOnly) query = query.eq('done', false).eq('declined', false)
      if (collection.listType) query = query.eq('list_type', collection.listType)

      const { data, error } = await query.order('created_at').limit(READ_LIMIT)
      if (error) throw error

      return res.status(200).json({ collection: body.collection, count: data.length, items: data })
    }

    // ── Add: one row, fields validated above ───────────────────────────
    const { row, error: buildError } = buildRow(body.collection, body)
    if (buildError) return res.status(400).json({ error: buildError })

    const { data, error } = await supabase.from(collection.table).insert(row).select()
    if (error) throw error

    return res.status(200).json({ added: data[0], collection: body.collection })
  } catch (error) {
    // Log the real error for Ana; return something generic to Guy so database
    // details never travel out over Telegram.
    console.error('Agent endpoint error:', error)
    return res.status(500).json({ error: 'Request failed' })
  }
}
