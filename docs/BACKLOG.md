# Sorter — Backlog

Things deferred from previous builds, plus anything found along the way.
Each build takes ONE item from here; the "one build, one scope" rule in
`docs/builds/` still applies.

When an item gets built, delete it from this file and let the handoff doc
in `docs/builds/` be the record.

---

## Done

* **Stale `Allow all` RLS policies removed** (2026-07-28). `tasks` and
  `sessions` had carried a legacy policy granted to the `public` role
  since before SECURITY-SETUP.md; because Postgres OR-combines permissive
  policies, it overrode the authenticated-only policy and left both tables
  open to anyone holding the anon key. Dropped via the Supabase migration
  `drop_legacy_public_allow_all_policies`. Verified with anonymous
  requests: reads went from 325 tasks / 26 sessions to 0 rows on every
  table, and an anonymous insert now returns HTTP 401. All four tables now
  carry exactly one policy, scoped to `authenticated`.

---

## Features

### History organization

Deferred from the lists build. Two parts: the date-visibility bug, and
sort/filter for the History tab.

### Type/category dropdowns on the photo review screen

Deferred from the photo-capture build. Right now a misclassified item from
a photo has to be fixed after the fact with the long-press picker.

---

## Decided against

* **Review screen for text dumps** (2026-10-25). Text dumps keep
  auto-inserting; Ana doesn't want the extra step. The asymmetry with
  photo dumps (which do review-before-add) is intentional.
