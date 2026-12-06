# Build: photo-first header (2026-12-03)

Ana felt the red overlay on the Christmas header covered too much of the
photo and looked cheesy. She wants the picture to show more than the
colouring.

## What changed

**Scrims (`themeCss()` in `src/App.js`).** All four header and login
scrims were the season's ink colour at 74-96% opacity, so every photo
came out tinted (red at Christmas) and mostly hidden. They are now plain
black, and lighter:

| Scrim | Before | After |
|---|---|---|
| Today (hero) | ink, .08 → .80 at 54% → .96 | black, clear to 30%, .36 at 46%, .58 at 66%, .70 at the bottom |
| Other screens (compact) | ink .86 flat | black .42 → .58 |
| Wide screen | ink .94 → .34 | black .66 → .46 at 40% → clear at 78% |
| Login | ink .74 → .90 | black .12 → .34 |

**Text shadow.** `.header` text now has a soft black shadow, so the
words stay readable where the shade is lighter.

This applies to every season, not just Christmas, because the tint did
the same thing everywhere. With no photo, the header is still the flat
season colour (`background-color: var(--navy)`).

## Checked
- Old and new side by side in Edge on today's real Christmas photo and a
  bright winter sunrise photo, hero and compact. Text readable in both.
- `CI=true react-scripts build` compiles.

## Not checked
- Every season on a phone. On a very bright patch of photo, the small
  gold season line and quote now rely on the text shadow rather than a
  guaranteed 4.5:1 against the scrim.
