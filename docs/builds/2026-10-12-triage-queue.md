Title: Triage Queue for Stale Items.

Goal: Sorter currently has no mechanism for surfacing old, untouched items — tasks, sessions, and list entries just accumulate since nothing ever forces a decision on them. This feature adds a Linear-inspired triage queue that surfaces anything untouched for fourteen or more days and requires the user to accept, decline, or snooze it.

Schema changes: add a snoozed_until timestamp column, nullable, to the tasks, sessions, and lists tables. Add a declined boolean column, defaulting to false, to those same three tables, kept separate from the existing done boolean so declined items never count toward completion stats.

Query logic: the triage view pulls from all three tables, filtering for rows where done is false, declined is false, created_at is more than fourteen days old, and snoozed_until is either null or in the past. Results get merged into one list, sorted oldest first.

UI: a new triage view, reachable from the home screen, shows one item at a time or a short stack with the item’s text, its type — task, session, or list category — and how long it’s been sitting. Three buttons: accept, decline, snooze.

Button behavior: accept simply dismisses the item from the triage queue without changing any database fields — the implication is the user will act on it through its normal tab. Decline sets declined to true. Snooze sets snoozed_until to fourteen days from now.

## Decisions made during the build (2026-10-12)

These refine the spec above; where they conflict, these win.

1. **Accept resets the 14-day clock.** As written, Accept changed nothing, so accepted items reappeared the next time triage opened. Added a third column, `last_triaged_at` (timestamptz, nullable), on the same three tables. Accept stamps it with now. "Untouched" is measured from `last_triaged_at`, or from `created_at` if never triaged. There is no `updated_at`, so editing an item's text does not reset its clock.
2. **Declined items are hidden, not deleted.** They're filtered out of every tab's load and out of Guy's `/api/agent` reads. They appear in a separate "Declined" section of History, with a Restore button (sets `declined = false` and stamps `last_triaged_at` so the item doesn't bounce straight back into triage) and a × for permanent delete. "Clear all history" deletes only done rows, so declined items survive it, and they never count as completed.
3. **First pass shows everything, oldest first.** 75 of 78 open items qualified on day one. The view shows one card at a time with an "N of total" counter, and you can stop partway. Undecided items stay in the queue.
4. **The app opens straight into triage** when items are waiting, once per visit. "← My tasks" and "Skip the rest for now" leave; after that, a "Review · N" badge in the header subtitle gets you back in. The triage view is not in the tab strip, and the + button stays available.
7. **Plain-language buttons (redesign after first test).** "Accept / Snooze / Decline" were unclear. The card now asks "Still want to do this?" with three stacked, full-width buttons, each with a one-line explanation: **Keep it** (accept), **Not now** (snooze), **Let it go** (decline). History labels declined items "Let go". The database columns keep their spec names.

## Also in this build: Wishlist ↔ Gifts moves

- **Wishlist → Gift:** a "→ Gift" button on each Wishlist row opens the Gifts form with the item pre-filled and asks "For who?". The Wishlist row is removed only when the gift is saved; cancelling leaves it in place.
- **Gift → Wishlist:** "Move to my Wishlist" in the gift edit form (tap a gift to open it). Wishlist rows are text-only, so store, price, link and notes are folded into the text ("item — store · $price · link · notes"). Recipient and occasion are dropped.
- Both directions insert the new row first and delete the old one second, so a failure can leave a duplicate but never loses an item.
5. **Scope:** tasks (except the HEB grocery category), sessions and Ideas only. Wishlist, Media, Thinkers and Gifts are excluded because they're reference lists meant to sit. (Wishlist and Media were in scope at first and removed after the first real triage pass.) The `lists` table still carries the triage columns for all list types, since Ideas live there too.
6. **Queue is computed client-side** from the already-loaded tab data on each render, not with a separate query.