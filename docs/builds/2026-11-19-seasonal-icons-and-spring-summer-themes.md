# Build: seasonal icons + spring-to-September themes (2026-11-19)

Scope: the app icon follows the season, and seven new themes replace the
year-round navy from March through September. Palette, calendar, quotes,
Pexels queries and icons only. No layout or data changes.

## Seasonal icons

- `scripts/make-icons.py` draws every theme's icon from `THEMES` in
  `src/App.js`, so the two can't drift. Re-run it after changing a theme
  and commit the PNGs. Needs Pillow.
- Recipe: background `navy`, top bar `sand`, middle bar `dusty`, bottom
  bar `navyLight`, dot `sand`, or the role a theme names in `iconDot`.
  The `default` icon is the original, redrawn.
- Output in `public/icons/`: `<season>-192/512.png` (rounded, for tabs
  and the manifest) and `<season>-180.png` (square apple-touch-icon,
  because iOS rounds it itself). The old `public/icon-*.png` are gone;
  `manifest.json` points at `icons/default-*`.
- On load, App.js swaps `<link rel="icon">` and `apple-touch-icon` to the
  season's files, next to the existing theme-color swap.
- **iPhone limit:** iOS copies the home-screen icon once, at "Add to Home
  Screen". It won't change by itself. Re-adding the app from Safari picks
  up the current season's icon (and needs a fresh sign-in, because the
  new icon gets fresh storage).

## New themes

| Theme | Palette | Dates |
|---|---|---|
| `earlyspring` | Crocus & Thaw | Mar 1-31 |
| `spring` | Blossom & Bark | Apr 1 - May 15 |
| `easter` | Dawn & Lily | Easter Sunday - Divine Mercy Sunday |
| `latespring` | Peony & Hedge | May 16 - Jun 20 |
| `summer` | Sea & Sun | Jun 21 - Jul 31 |
| `latesummer` | Wheat & Sunset | Aug 1-31 |
| `earlyfall` | Orchard | Sep 1-30 |

`autumn` now starts Oct 1 rather than Sep 1. `default` is off the
calendar but still works through `?theme=default`.

- `easterSunday(year)`: Anonymous Gregorian method. Easter's eight days
  override whichever spring they fall in. Checked: 2027-03-28 and
  2028-04-16.
- `seasonLine`: Lent (Ash Wednesday to Easter) takes over both spring
  lines and counts down to Easter. Easter week counts to Divine Mercy
  Sunday. Each other new season has its own line.
- Quotes: new `SPRING_QUOTES` (early, regular and late spring),
  `EASTER_QUOTES` and `SUMMER_QUOTES` (summer and late summer). Early
  fall uses `AUTUMN_QUOTES`, as September always has. Same sourcing bar.
- All seven are in `REMOTE_ONLY_SEASONS`, so they pull a Pexels photo
  every day. `api/season-image.js` has six queries each and luminance
  limits of 0.60-0.62.
- Winter's icon uses its hearth accent for the dot (`iconDot: 'accent'`).

## Checked
- Every text pairing in the seven new palettes is at least 4.5:1: white,
  sand, dusty and accent on the ink; ink, secondary and meta on the
  paper; the mic icon; and the ok/error pills.
- Season calendar and season line printed for every day of 2027 and 2028.
- `react-scripts build` compiles; `node --check` on the API file.

## Not checked
- The new Pexels queries haven't been run against the real API. If one
  returns nothing dark enough, the header stays flat ink colour.
- No one has looked at the new themes in the app yet. Preview with
  `?theme=<name>`.
- Pre-existing, not touched: the small meta text in `default` (4.0:1)
  and `autumn` (4.3:1) is under 4.5:1.
