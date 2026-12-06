# Build: Christmas + winter themes (2026-11-16)

Scope: two new seasonal themes. Palette, quotes, calendar and Pexels
queries only. No layout, no data, and `api/sort.js` is untouched.

## What changed

**`src/App.js`**
- `CHRISTMAS_QUOTES` (18) and `WINTER_QUOTES` (16), same sourcing bar as
  the other sets.
- `THEMES.christmas` — Evergreen & Candlelight. `THEMES.winter` — Frost &
  Hearth. Every text pairing checked at 4.5:1 or better.
- `getSeason()` + new `thanksgivingDay(year)`:

  | Theme | Dates |
  |---|---|
  | `christmas` | day after Thanksgiving – Jan 6 |
  | `winter` | Jan 7 – end of Feb |
  | `default` | Mar 1 – Aug 31 |
  | `autumn` | Sep 1 – Oct 24, Nov 1 – Thanksgiving |
  | `hallows` | Oct 25 – 31 |

  Printed calendar: Christmas starts Fri Nov 27 2026, Fri Nov 26 2027,
  Fri Nov 24 2028; winter starts Jan 7 each year.
- `REMOTE_ONLY_SEASONS = ['christmas', 'winter']`: no local photographs
  yet, so these ask Pexels every day rather than every other day.
- Today's Pexels answer is remembered in `localStorage`
  (`sorter-season-photo`) so the header doesn't start as flat colour on
  every open. Used only for remote-only seasons, only for the same day.

**`api/season-image.js`**
- `QUERIES.christmas`, `QUERIES.winter` (six each).
- `MAX_AVG_LUMINANCE`: christmas 0.45, winter 0.58.

## Checked
- `react-scripts build` compiles.
- `node --check` on the API file.
- Season calendar printed for 2026–2028 (above).

## Not checked
- The Pexels queries have not been run against the real API (no network
  to Pexels from the build sandbox). If a query returns nothing dark
  enough, the header stays flat pine/night-blue — nothing breaks.
- Nobody has looked at either theme in a browser yet. After pushing:
  `?theme=christmas` and `?theme=winter`.

## To curate later
Add six `.webp` files per season to `public/seasons/`, list them in
`SEASON_IMAGES`, and remove the season from `REMOTE_ONLY_SEASONS`.

## Also done today (database, not this commit)
Migration `add_today_on_to_tasks`: `tasks.today_on date`, nullable. Not
read or written by the app yet — it is for the Today rollover build.
