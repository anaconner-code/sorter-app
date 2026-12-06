# Sorter — Build Handoff: Thinkers Tab + Floating Add Button

Date: 2026-07-11. Save this file as `docs/builds/2026-07-11-thinkers-fab.md`
and commit it with the build, per project convention.

You are working in Ana's Sorter repo. Read the previous handoff in
`docs/builds/` for context on the lists feature if needed.

## Hard rules — do not violate

1. **Never break the AI sorting feature.** `api/sort.js` changes must keep all
existing routing (task/session/idea/wishlist/media) working.
2. **Existing color palette only** — the CSS variables already in App.js
(--navy, --dusty, --sand, --cream, --navy-mid, --navy-light, --sand-dark).
3. **Comment new code clearly** — Ana is learning through this project.
4. **iPhone Safari is the primary device.** Touch-first, and mind the home
indicator: the floating button needs safe-area padding
(env(safe-area-inset-bottom)).
5. **Show Ana the plan and wait for approval before changing files, and again
before committing/pushing.**

## Database: already done — do NOT run migrations

The `thinkers` table already exists in Supabase (created and verified today
via the Supabase connector). Schema for reference:

* id (bigint, pk), name (text, NOT NULL), source (text), topic (text),
url (text), handle (text), created\_at (timestamptz, default utc now)
* RLS enabled with one policy: authenticated role, full access — identical
to the `lists` table.

## What to build

### 1\. Thinkers tab

New tab order: **Tasks, Sessions, Ideas, Wishlist, Media, Thinkers, History**
— note the `+` (dump) tab is REMOVED from the strip; see feature 2.

* Reference list only: **no checkboxes, no done state, no History involvement.**
Each entry has a delete (×) with the existing `.del` styling.
* **Add form**: five inputs — Name (required; disable Save until non-empty),
Source (e.g. "TikTok", free text), Topic, URL, Handle. Same `.add-form`
visual pattern as other tabs.
* **Entry display**: Name prominent (task-text weight or slightly bolder),
second line with source and topic (e.g. "TikTok · Economics") in the muted
style, handle if present. If URL is present, render it as a tappable link —
but only when it starts with http:// or https:// (never render other
schemes as links). Open in a new tab.
* **Editing**: tapping an entry reopens the add form pre-filled with that
thinker's values in edit mode; Save updates the row. (Five fields is too
many for the inline tap-to-edit pattern used elsewhere.)
* Sort entries by created\_at, oldest first (matches other tabs).

### 2\. Floating add button (replaces the + tab)

* Remove the `+`/dump entry from the tabs array. The dump screen and all its
logic stay — it just is no longer reachable from the tab strip.
* Add a floating action button: fixed position, bottom-right, circular
(\~56px), background var(--navy), a `+` glyph in var(--sand), subtle shadow.
Respect safe-area-inset-bottom so it clears the iPhone home indicator.
* Tapping it switches to the dump view (activeTab = 'dump').
* Visible on every tab. While ON the dump view, either hide it or leave it —
builder's choice, just make it not confusing.
* On desktop widths it can stay bottom-right; no special desktop treatment
needed.

### 3\. api/sort.js — add "thinker" as a sixth type

Add to the prompt a THINKER type: a person to follow or keep tabs on — a
creator, writer, podcaster, account, or expert someone mentions wanting to
track. Unlike all other types, a thinker is extracted as a **structured
object**:

* `name` (required — if no name can be identified, do not classify as thinker)
* `source` (platform/medium if stated: TikTok, YouTube, books, podcast…)
* `topic` (subject area if stated)
* `handle` (if stated, e.g. "@kylascanlon")
* `url` (only if literally present in the text — never invent one)
Missing fields must be null/empty — never fabricated. Keep the existing
lean-toward-task default; only classify as thinker when it's clearly a person
to follow, not a task about a person ("call Jamie" stays a task).

Response contract: add a `thinkers` array to the returned JSON, alongside the
existing five. In App.js `processDump()`, insert thinkers into the `thinkers`
table and include the count in the "Added…" status message.

### 4\. Verify before pushing

* `npm start`; add a thinker manually with only a name; add one with all five
fields; edit one; delete one; confirm the URL link opens.
* Confirm the tab strip shows exactly 7 tabs, no `+`.
* Confirm the floating button appears on every tab and opens the dump view.
* Test dump routing with: "buy paper towels, call the pediatrician, watch
Nosferatu, follow Kyla Scanlon on TikTok she does economics @kylascanlon"
→ expect HEB task, Calls task, media item, and a thinker with name/source/
topic/handle filled and url empty.
* Confirm all five existing dump routes still work (regression check).
* Only after Ana approves: commit (include this handoff doc in docs/builds/)
and push.

## Explicitly OUT of scope

* Photo capture of handwritten lists (next build)
* History organization / date-visibility work
* Promote idea → task/session
* Forgot Password flow
* Removing the stale public "Allow all" policies on tasks/sessions
Do not build these even if adjacent. One build, one scope.

