# Build: Christmas look, take two — "Holly & Gold" (2026-11-27)

Ana asked for Christmas to be more festive and a little more red. The
first look ("Evergreen & Candlelight", all pine green) read as a forest,
and the Pexels photo on launch day was a seedling in a wood.

## What changed

**Palette (`THEMES.christmas` in `src/App.js`).** Holly-berry red ink
`#7A1E2C` (header, titles, buttons, iPhone status bar), gold `#EDC56A`
(quote, pills, the + button), evergreen `#2F5D45` / `#4A6E5A` for the
quieter text and the checkboxes, blush `#EBC3BD` for small text on the
red header, warm paper `#F8F1E7`. Evergreen mic while recording.
Contrast: white on red 10.3:1, gold on red 6.2:1, blush on red 6.4:1,
red on paper 9.1:1, evergreen on paper 6.8:1, light evergreen 5.1:1.

**String lights.** A strand of red, gold, green and white bulbs across
the top of the Today photo, Christmas season only (`StringLights`,
`LIGHTS_CSS`). The bulbs twinkle slowly; no twinkle when the phone is set
to reduce motion. The Pexels credit moves below the strand.

**Photos (`api/season-image.js`).** New searches aimed at red, gold and
lights (ornaments, tree lights, wreaths, bokeh, candles, Christmas
markets). Among dark-enough results, Christmas now prefers photos whose
average colour is warm (red-leaning), falling back to all of them.

**Fresh photo today.** The client asks `/api/season-image?...&v=2` and
remembers the day's photo under `sorter-season-photo-v2`, so neither
Vercel's day-long cache nor the phone's remembered photo keeps serving
the old pick.

**Icon.** `public/icons/christmas-*.png` redrawn by
`scripts/make-icons.py`: red, gold bar, blush bar, evergreen bar and dot.

## Checked
- `CI=true react-scripts build` compiles; `node --check` on the API file.
- Screenshots at phone and laptop width (Today with and without a photo,
  check-off + Undo, Tasks, capture sheet, login) against stand-in data.
  The photo in those screenshots is a drawn stand-in; the build sandbox
  can't reach Pexels.
- Autumn shows no lights (they are Christmas-only).

## Not checked
- What the new Pexels searches actually return. If a day's search finds
  nothing dark enough, the header is flat red with the lights.
