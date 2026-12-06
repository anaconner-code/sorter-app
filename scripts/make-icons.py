"""Draw Sorter's app icon once per seasonal theme.

Run from the repo root:  python scripts/make-icons.py
Needs Pillow (pip install pillow).

The colours are read from THEMES in src/App.js, so the icons always match
the app. Re-run this after changing or adding a theme, and commit the PNGs.

The icon uses four palette roles, the same recipe as the original:
  background   navy
  top bar      sand
  middle bar   dusty
  bottom bar   navyLight
  dot          sand, or the role named by the theme's `iconDot`

Writes to public/icons/:
  <season>-192.png, <season>-512.png   rounded square, transparent corners
                                       (browser tab, Android, manifest)
  <season>-180.png                     full square, no rounding -- iOS
                                       rounds apple-touch-icons itself and
                                       would fill transparent corners black
"""
import os
import re

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
APP = os.path.join(ROOT, 'src', 'App.js')
OUT = os.path.join(ROOT, 'public', 'icons')

# Geometry measured from the original 512px icon.
CORNER = 102
BARS = [  # (x0, y0, x1, y1, role)
    (113, 143, 400, 180, 'sand'),
    (159, 251, 354, 288, 'dusty'),
    (200, 358, 313, 395, 'navyLight'),
]
DOT = (368, 368, 28.5, 'dot')  # cx, cy, r -- colour from iconDot, else sand

SS = 4  # draw at 4x and shrink, for smooth edges


def read_themes():
    src = open(APP, encoding='utf-8').read()
    block = src[src.index('const THEMES = {'):]
    block = block[:block.index('\n}\n')]
    themes = {}
    for name, body in re.findall(r'\n  (\w+): \{(.*?)\n  \},', block, re.S):
        colours = dict(re.findall(r"(\w+): '(#[0-9A-Fa-f]{6})'", body))
        # Optional: which colour the dot uses (e.g. iconDot: 'accent').
        dot = re.search(r"iconDot: '(\w+)'", body)
        colours['dot'] = colours[dot.group(1) if dot else 'sand']
        themes[name] = colours
    return themes


def draw(theme, size, rounded):
    big = 512 * SS
    im = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    if rounded:
        d.rounded_rectangle((0, 0, big - 1, big - 1), CORNER * SS, fill=theme['navy'])
    else:
        d.rectangle((0, 0, big, big), fill=theme['navy'])
    for x0, y0, x1, y1, role in BARS:
        r = (y1 - y0) / 2 * SS
        d.rounded_rectangle((x0 * SS, y0 * SS, x1 * SS, y1 * SS), r, fill=theme[role])
    cx, cy, r, role = DOT
    d.ellipse(((cx - r) * SS, (cy - r) * SS, (cx + r) * SS, (cy + r) * SS), fill=theme[role])
    return im.resize((size, size), Image.LANCZOS)


def main():
    os.makedirs(OUT, exist_ok=True)
    themes = read_themes()
    for name, theme in themes.items():
        for size in (192, 512):
            draw(theme, size, rounded=True).save(os.path.join(OUT, f'{name}-{size}.png'), optimize=True)
        draw(theme, 180, rounded=False).convert('RGB').save(os.path.join(OUT, f'{name}-180.png'), optimize=True)
        print(name, theme['navy'], theme['sand'], theme['dusty'], theme['navyLight'])


if __name__ == '__main__':
    main()
