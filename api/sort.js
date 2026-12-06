// /api/sort — the heart of Sorter.
// Takes a brain dump (typed/spoken text OR a photo of a handwritten list)
// and asks Claude to extract and categorize items, split into
// { tasks, sessions, ideas, wishlist, media, thinkers }.
//
// SECURITY (added June 2026):
//  1. Every request must include a valid Supabase login token.
//     Strangers who find this URL get a 401 and never reach Claude,
//     so they can't burn through the Anthropic API credit.
//  2. Text input is capped at 5,000 characters; image input at ~4MB
//     decoded — both limit cost per request.
//
// Required environment variables (set in Vercel → Project Settings):
//  - ANTHROPIC_API_KEY  (already set)
//  - SUPABASE_URL       (same value as the project URL in src/supabase.js)
//  - SUPABASE_ANON_KEY  (same anon key — needed to verify login tokens)

import { createClient } from '@supabase/supabase-js'

const MAX_INPUT_LENGTH = 5000
// ~4MB decoded (base64 runs ~4/3 the size of the raw bytes) — mirrors the
// text cap above. The client downscales photos well under this before
// upload, so hitting this means something slipped past that client guard.
const MAX_IMAGE_BYTES = 4 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

// Shared between the text prompt and the image prompt below so the six
// types, task categories, and JSON contract can never drift apart between
// the two input paths.
const CLASSIFICATION_RULES = `A SESSION is something open-ended that requires focused thinking, planning, or working something out — the kind of thing you'd block time for and possibly think through with an AI assistant. Examples: "figure out our budget", "plan the summer trip", "work out an after-school schedule", "think through the childcare situation".

A TASK is a concrete, actionable to-do item with a clear outcome. Examples: "call the dentist", "buy milk", "drop off dry cleaning".

An IDEA is something to consider doing someday — a project thought, a "maybe we should…", an app or activity to try. Not yet actionable. Examples: "maybe try a garden journaling app", "we should look into a family podcast".

A WISHLIST item is a thing to acquire — gifts, personal purchases, house items. Distinguish this from routine groceries (still a HEB task) and things already decided to order (still an Amazon task) — wishlist is for things not yet decided/ordered. Examples: "get Sam a birthday gift", "new reading lamp for the bedroom".

MEDIA is something to watch, read, or listen to — movies, shows, books, music, podcasts. Examples: "watch Dune 2", "read that book Jamie mentioned", "listen to the new episode".

A THINKER is a person to follow or keep tabs on — a creator, writer, podcaster, account, or expert someone mentions wanting to track. Unlike the other types, extract a thinker as a structured object with "name", "source" (platform/medium if stated, e.g. TikTok, YouTube, books, podcast), "topic" (subject area if stated), "handle" (if stated, e.g. "@kylascanlon"), and "url" (only if a URL is literally present in the text — never invent one). Any field you can't identify must be null, never fabricated. If no name can be identified, do not classify the item as a thinker. Distinguish a thinker from a task ABOUT a person — "call Jamie" is still a task, not a thinker. Example: "follow Kyla Scanlon on TikTok she does economics @kylascanlon" is a thinker with name "Kyla Scanlon", source "TikTok", topic "Economics", handle "@kylascanlon", url null.

When in doubt, lean toward TASK. Only use SESSION, IDEA, WISHLIST, MEDIA, or THINKER when the item clearly matches that category's description above.

Return ONLY a raw JSON array with no markdown, no backticks, no explanation. Just the array.

Each item must have exactly these fields:
- "text": the item description (for type "thinker", repeat the person's name here)
- "type": one of exactly: "task", "session", "idea", "wishlist", "media", "thinker"
- "cat": if type is "task", one of exactly: Today, This Week, Calls, Work, Errands, HEB, Amazon, Home & Garden, Family Plans, Restaurant, Recipes, Upcoming. Use Restaurant for a restaurant, cafe or food spot to try, and Recipes for a dish or recipe to make. For every other type, use "".
- "name", "source", "topic", "handle", "url": only present when type is "thinker" (see THINKER rules above); omit these fields entirely for every other type.

Example output:
[{"text":"Call the dentist","type":"task","cat":"Calls"},{"text":"Buy milk","type":"task","cat":"HEB"},{"text":"Work out a savings plan for the holidays","type":"session","cat":""},{"text":"Watch Dune 2","type":"media","cat":""},{"text":"Get Sam a birthday gift","type":"wishlist","cat":""},{"text":"Try a garden journaling app","type":"idea","cat":""},{"text":"Kyla Scanlon","type":"thinker","cat":"","name":"Kyla Scanlon","source":"TikTok","topic":"Economics","handle":"@kylascanlon","url":null}]`

function buildTextPrompt(text) {
  return `You are a task extractor and sorter. Extract every task, to-do, idea, wishlist item, media mention, or thinker to follow from the text below and classify each one as one of: "task", "session", "idea", "wishlist", "media", "thinker".

${CLASSIFICATION_RULES}

Text to extract from:
${text}`
}

function buildImagePrompt() {
  return `You are looking at a photo of a handwritten or printed list. First transcribe every legible item on it, then extract and classify each one exactly as you would for typed text — one of: "task", "session", "idea", "wishlist", "media", "thinker". If a line is illegible or you can't confidently make out what it says, skip it entirely — never guess or invent an item to fill a line you can't read.

${CLASSIFICATION_RULES}`
}

// Sends the built prompt (string for text, content-block array for images)
// to Claude and returns the parsed item list. A JSON parse failure returns
// an empty list rather than throwing, matching the old text-path behavior
// of degrading gracefully instead of erroring the whole request.
async function classifyWithClaude(content) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-6',
      max_tokens: 1000,
      messages: [{ role: 'user', content }]
    })
  })

  const data = await response.json()

  if (!data.content || !data.content[0]) {
    console.error('Unexpected API response:', JSON.stringify(data))
    return { error: 'Unexpected API response' }
  }

  const raw = data.content[0].text.trim()
  console.log('Raw response:', raw)

  const clean = raw.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim()

  try {
    return { items: JSON.parse(clean) }
  } catch (parseError) {
    console.error('Parse error:', parseError, 'Raw was:', clean)
    return { items: [] }
  }
}

// Split by type so App.js can insert each into the right table. Anything
// not recognized as session/idea/wishlist/media/thinker falls back to
// "task" — matches the prompt's "lean toward TASK" default.
function splitByType(items) {
  const tasks = items.filter(i => !['session', 'idea', 'wishlist', 'media', 'thinker'].includes(i.type))
  const sessions = items.filter(i => i.type === 'session')
  const ideas = items.filter(i => i.type === 'idea')
  const wishlist = items.filter(i => i.type === 'wishlist')
  const media = items.filter(i => i.type === 'media')
  // Thinkers are structured objects — pull the name/source/topic/handle/url
  // fields Claude returned, and drop anything that came back without a name
  // (the prompt says not to classify as thinker without one, but a missing
  // name here would otherwise violate the `name NOT NULL` column).
  const thinkers = items
    .filter(i => i.type === 'thinker' && (i.name || i.text) && String(i.name || i.text).trim())
    .map(i => ({
      name: String(i.name || i.text).trim(),
      source: i.source || null,
      topic: i.topic || null,
      handle: i.handle || null,
      url: i.url || null,
    }))

  return { tasks, sessions, ideas, wishlist, media, thinkers }
}

const EMPTY_RESULT = { tasks: [], sessions: [], ideas: [], wishlist: [], media: [], thinkers: [] }

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // ── Step 1: verify the login token ──────────────────────────────
  // The app sends "Authorization: Bearer <token>" with every request.
  // We ask Supabase "is this a real, current login?" — if not, reject.
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null

  if (!token) {
    return res.status(401).json({ error: 'Not logged in' })
  }

  const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY)
  const { data: { user }, error: authError } = await supabase.auth.getUser(token)

  if (authError || !user) {
    return res.status(401).json({ error: 'Invalid or expired login' })
  }

  // ── Step 2: validate input and build the Claude message ──────────
  // Body is either { text } (typed/spoken dump, unchanged) or
  // { imageData, mediaType } (photo of a handwritten list, new).
  const { text, imageData, mediaType } = req.body

  let messageContent

  if (imageData) {
    if (typeof imageData !== 'string' || !imageData.trim()) {
      return res.status(400).json({ error: 'No image data provided' })
    }
    if (!ALLOWED_IMAGE_TYPES.includes(mediaType)) {
      return res.status(400).json({ error: 'Unsupported image type' })
    }
    // Strip a data-URL prefix if the client left one on, then estimate the
    // decoded byte size from the base64 string length (base64 runs ~4/3
    // the size of the raw bytes it encodes).
    const base64 = imageData.includes(',') ? imageData.split(',').pop() : imageData
    const approxBytes = Math.floor(base64.length * 3 / 4)
    if (approxBytes > MAX_IMAGE_BYTES) {
      return res.status(400).json({ error: `Image too large (max ${Math.floor(MAX_IMAGE_BYTES / 1024 / 1024)}MB)` })
    }
    messageContent = [
      { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64 } },
      { type: 'text', text: buildImagePrompt() }
    ]
  } else {
    if (!text || typeof text !== 'string' || !text.trim()) {
      return res.status(400).json({ error: 'No text provided' })
    }
    if (text.length > MAX_INPUT_LENGTH) {
      return res.status(400).json({ error: `Text too long (max ${MAX_INPUT_LENGTH} characters)` })
    }
    messageContent = buildTextPrompt(text)
  }

  // ── Step 3: ask Claude to sort ────────────────────────────────────
  try {
    const { items, error } = await classifyWithClaude(messageContent)
    if (error) return res.status(500).json({ error, ...EMPTY_RESULT })
    return res.status(200).json(splitByType(items))
  } catch (error) {
    console.error('Sort error:', error)
    return res.status(500).json({ error: 'Failed to sort tasks', ...EMPTY_RESULT })
  }
}
