# Sorter — Build Handoff: Photo Capture of Handwritten Lists

Date: 2026-07-11. Save as `docs/builds/2026-07-11-photo-capture.md`, commit
with the build per project convention.

## Hard rules — do not violate
1. **Never break the AI sorting feature.** The existing text dump flow
   (all six routes: task/session/idea/wishlist/media/thinker) must keep
   working exactly as it does in production right now.
2. **Existing color palette only** (the CSS variables in App.js).
3. **Comment new code clearly** — Ana is learning through this project.
4. **iPhone Safari first.** The camera flow must work there; that is the
   whole point of this feature.
5. **Show Ana the plan and wait for approval before changing files, and
   again before committing/pushing.**
6. **Never commit secrets.** Any .env / .env.local created during setup must
   be gitignored — verify before every commit.

## Step 0 — REQUIRED before building: local API testing via `vercel dev`
Last build we discovered `npm start` cannot serve `api/sort.js`, so the dump
flow was untestable locally. Fix that first:
- Install/verify the Vercel CLI, link this folder to the existing Sorter
  Vercel project, and pull the environment variables (ANTHROPIC_API_KEY,
  SUPABASE_URL, SUPABASE_ANON_KEY) into a local env file. Confirm that file
  is gitignored.
- Run `vercel dev` and confirm the EXISTING text dump works end to end
  locally (login → dump text → items appear). This is the baseline; do not
  start the new feature until it passes.

## What to build

### 1. Photo input in the dump view
- Add a camera/photo button beside the existing mic button (same
  `.dump-actions` row, consistent styling). Use a file input with
  `accept="image/*"` and `capture="environment"` so iPhone offers the
  camera directly, while still allowing photo-library selection.
- Client-side downscale before upload: draw to a canvas capped at ~1568px on
  the long edge, export JPEG at ~0.8 quality, base64 it. This keeps requests
  well under Vercel's ~4.5MB body limit and normalizes iPhone HEIC to JPEG.
- Show a clear processing state while the photo is being read/sent.

### 2. api/sort.js — accept an image OR text
- Request body may now be `{ text }` (existing) or `{ imageData, mediaType }`
  (new). Auth check and method check unchanged and apply to both.
- For images: call the same Anthropic model with a vision message — the image
  block plus an adapted version of the existing classification prompt:
  transcribe every legible item from the handwritten/printed list, then
  classify each with the same six types and same task categories, same JSON
  contract. Do not invent items for illegible lines; skip them.
- Server-side size guard: reject image payloads over ~4MB with a clear error,
  mirroring the existing 5000-char text cap.
- The text path must remain byte-for-byte behaviorally identical.

### 3. Review-before-add screen (photo only)
Photo results are NOT auto-inserted — this differs from the text dump, which
keeps its current auto-insert behavior.
- After extraction, show the items as a review list in the dump view: each
  row shows the extracted text (editable inline) and its destination (type,
  plus category for tasks) as a small pill, with a per-item remove (×).
- Buttons: "Add all" inserts every remaining item to its destination
  (reusing the same insert logic the text dump uses), "Cancel" discards.
  After adding, show the same "Added…" status summary.
- Keep it simple: changing an item's type/category on the review screen is
  OUT of scope for v1 — Ana can edit text here and recategorize tasks later
  with the existing long-press picker.

### 4. Verify before pushing (all under `vercel dev` locally)
- Baseline regression: text dump with the standard mixed test still routes
  all six types correctly.
- Photo test: photograph a real handwritten list (Ana will provide one or
  write one), confirm items extract, review screen appears, edits and
  removes work, "Add all" lands items in the right tabs, "Cancel" discards.
- Oversized-image path: confirm a huge image is downscaled client-side and
  the server guard rejects anything that slips past.
- Confirm no env file is staged for commit.
- After Ana approves: commit (with this doc in docs/builds/) and push. Ana
  then retests the photo flow on iPhone Safari against production — the
  camera behavior there is the real acceptance test.

## Explicitly OUT of scope
- Review screen for TEXT dumps (text keeps auto-insert)
- Type/category dropdowns on the review screen
- History organization, promote idea, Forgot Password, RLS policy cleanup
One build, one scope.
