"""Make src/assets/menu/buttons.png, the wooden buttons of the phone menus, from the PixelLab plank.

Run from the project folder: python art/pixellab/build_buttons.py. Needs Pillow.
The plank gets a dark outline and quieter grain, so that lettering is easy to read, and is painted in the other colors.
"""
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'menu'
W, H = 96, 32
CAP = 16  # the ends that keep their shape; the game stretches what is between them
INK = (24, 14, 12)

# Shadow, dark, middle and light of each paint, and how much of the grain shows through.
WOOD = None
GOLD = ((74, 44, 16), (146, 98, 34), (200, 150, 62), (250, 224, 146))
BLUE = ((20, 25, 42), (36, 49, 80), (56, 76, 116), (128, 150, 188))
RED = ((46, 16, 14), (96, 32, 28), (140, 50, 42), (206, 118, 96))


def light(p):
    return 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]


def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


raw = Image.open(HERE / 'menu-plank.png').convert('RGBA')
art = raw.crop(raw.getbbox())
aw, ah = art.size
assert aw <= W - 2 and ah <= H - 2, art.size
LEFT, TOP = (W - aw) // 2, (H - ah) // 2
# The iron caps, with their nails, are the columns from the first to the last gray pixel at each end.
gray = [x for x in range(aw) if max(art.getpixel((x, 5))[:3]) - min(art.getpixel((x, 5))[:3]) < 25 and art.getpixel((x, 5))[3]]
cap_left = max(x for x in gray if x < aw // 2)
cap_right = min(x for x in gray if x > aw // 2)
first, last = min(gray), max(gray)
BASE = sorted((art.getpixel((x, y)) for x in range(20, aw - 20) for y in range(4, ah - 3)), key=light)[(aw - 40) * (ah - 7) * 6 // 10][:3]


def iron(x):
    return first <= x <= cap_left or cap_right <= x <= last


def paint(ramp, lift=0.0):
    cell = Image.new('RGBA', (W, H))
    inside = set()
    for x in range(aw):
        for y in range(ah):
            r, g, b, a = art.getpixel((x, y))
            if not a:
                continue
            c = (r, g, b)
            if not iron(x):
                if cap_left + 1 < x < cap_right - 1 and 3 <= y < ah - 3:
                    c = mix(c, BASE, 0.5)
                if ramp:
                    t = light(c) / light(BASE)
                    shadow, dark, middle, bright = ramp
                    c = (mix(shadow, dark, max(0, (t - 0.3) / 0.35)) if t < 0.65
                         else mix(dark, middle, (t - 0.65) / 0.35) if t < 1
                         else mix(middle, bright, min(1, (t - 1) / 0.45)))
            c = mix(c, (255, 226, 160), lift / 3 if iron(x) else lift)
            cell.putpixel((x + LEFT, y + TOP), c + (255,))
            inside.add((x + LEFT, y + TOP))
    for x in range(W):
        for y in range(H):
            if (x, y) not in inside and any(n in inside for n in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
                cell.putpixel((x, y), INK + (255,))
    return cell


buttons = [paint(WOOD), paint(GOLD), paint(BLUE), paint(RED), paint(WOOD, 0.28)]
sheet = Image.new('RGBA', (W, H * len(buttons)))
for i, cell in enumerate(buttons):
    sheet.paste(cell, (0, H * i))
assert set(sheet.getchannel('A').getdata()) <= {0, 255}
assert LEFT + cap_left + 1 < CAP and LEFT + cap_right - 1 >= W - CAP
sheet.save(OUT / 'buttons.png')
print('buttons.png', sheet.size, 'caps reach', LEFT + cap_left, 'and', LEFT + cap_right, 'cell box', buttons[0].getbbox())
