Title: Promote an Idea to a Task or Session.

Goal: an Ideas entry that's ready to act on had to be retyped as a task or session and then deleted from Ideas. This adds a one-tap move. Deferred from the lists build (2026-07-10).

UI: each Ideas row has a "→ Task" button (same `.move-btn` style as "→ Gift" on Wishlist). It opens a bottom sheet, reusing the long-press category picker's styling, titled "Make this a…" with the idea's text and eleven destinations: the ten task categories plus Session. Tapping one moves the idea; Cancel or tapping outside leaves it alone.

Database: no schema changes. The move inserts into `tasks` (with the chosen `cat`) or `sessions`, then deletes the `lists` row — insert first, delete second, same rule as the Wishlist ↔ Gifts moves, so a failure can leave a duplicate but never loses the idea.

## Decisions

1. **One button, one sheet.** Rather than separate "→ Task" and "→ Session" buttons, Session sits in the same grid as the categories, so every destination is one tap from the sheet.
2. **Fresh clock.** The new task or session gets a new `created_at` rather than inheriting the idea's. Choosing to act on an idea is a decision, so it shouldn't drop straight into the triage queue as 14+ days stale.
3. **Text only.** Ideas rows are just text, so nothing else needs carrying over.
