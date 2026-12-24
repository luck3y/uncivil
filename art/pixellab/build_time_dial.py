"""Takes the time dial of the battle screen apart, so that its hand, sun and moon can move.

Run from the root of the project: python art/pixellab/build_time_dial.py
time-dial.png is luck3y's, made with PixelLab; time-dial-small.png is the same thing drawn for the top bar.
Writes to src/assets/effects:
  time-dial.png        three frames of 256x240, with the sky by day, at dawn and dusk, and at night; the hours run from VI
                       over XII at the top to VI, and the hand, the sun and the moon are gone
  time-dial-parts.png  three frames of 48x96: the hand, upright, turning about the middle of its foot; the sun; the moon
  time-dial-small.png  the small dial, three frames of 88x48 in the same order
"""
from collections import deque
from math import atan2, cos, hypot, pi, sin
from PIL import Image, ImageDraw

HERE, OUT = 'art/pixellab/', 'src/assets/effects/'
CX, CY = 128, 137  # the middle of the circles
SKY = (15, 17, 26, 255)
INK = (35, 26, 26, 255)
HUB, SKY_R, RING = 37, 73, (92, 111)
ORBIT = 60
SKIES = [(86, 140, 184), (176, 98, 84), SKY[:3]]

src = Image.open(HERE + 'time-dial.png').convert('RGBA')
W, H = 256, 240
far = lambda x, y: hypot(x - CX, y - CY)
clean = src.crop((0, 0, W, H))
px, was = clean.load(), src.load()


def along(x, y):
    """How far along the hand of the picture, and beside it."""
    a = atan2(61, 76)
    dx, dy = x - CX, y - CY
    return dx * sin(a) - dy * cos(a), dx * cos(a) + dy * sin(a)


def by_hand(x, y, wide=13):
    a, b = along(x, y)
    return 14 < a < 101 and abs(b) < (wide if a > 66 else 5)


# under the hand: the same place on the other side
for y in range(H):
    for x in range(CX, W):
        if by_hand(x, y) and (far(x, y) >= SKY_R or far(x, y) < HUB):
            px[x, y] = was[2 * CX - x, y]

# the sky, empty but for its stars and one orbit
sky = {(x, y) for y in range(CY - 1) for x in range(W) if HUB <= far(x, y) < SKY_R + 2 and (far(x, y) < SKY_R - 1 or was[x, y] == SKY)}
gone = lambda x, y: hypot(x - 83, y - 98) < 23 or hypot(x - 182, y - 134) < 46 or by_hand(x, y) or abs(far(x, y) - ORBIT) < 2
stars = {p for p in sky if not gone(*p) and sum(was[p][:3]) > 150}
for p in sky:
    px[p] = was[p] if p in stars else SKY
orbit = {p for p in sky if abs(far(*p) - ORBIT) < 0.5}

# the hour ring, without its numerals: every dark spot takes the nearest gold
gold = lambda c: c[0] > 150 and c[0] - c[2] > 60
ring = {(x, y) for y in range(150) for x in range(W) if RING[0] <= far(x, y) <= RING[1]}
near = deque(p for p in ring if gold(px[p]) and px[p][0] > 190)
seen = set(near)
while near:
    x, y = near.popleft()
    for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if q in ring and q not in seen:
            seen.add(q)
            if RING[0] + 1 < far(*q) < RING[1] - 1:
                px[q] = px[x, y]
            near.append(q)

# the hours of the clock
BIG = 8
ink = Image.new('L', (W * BIG, H * BIG))
d = ImageDraw.Draw(ink)
WIDE = {'I': 4.4, 'V': 8, 'X': 8}


def numeral(text, angle):
    at = -sum(WIDE[c] for c in text) / 2
    put = lambda x, y: ((CX + 0.5 + cos(angle) * (101.5 + y) - sin(angle) * x) * BIG, (CY + 0.5 + sin(angle) * (101.5 + y) + cos(angle) * x) * BIG)
    line = lambda x0, y0, x1, y1, w: d.line([put(x0, y0), put(x1, y1)], 255, int(w * BIG))
    for c in text:
        w, mid = WIDE[c], at + WIDE[c] / 2
        if c == 'I':
            line(mid, -6, mid, 6, 2)
        elif c == 'V':
            line(at + 1, 6, mid, -6, 2), line(at + w - 1, 6, mid, -6, 1.3)
        else:
            line(at + 1, 6, at + w - 1, -6, 2), line(at + w - 1, 6, at + 1, -6, 1.3)
        at += w


for i, text in enumerate(['VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'I', 'II', 'III', 'IV', 'V', 'VI']):
    numeral(text, pi + pi * i / 12)
ink = ink.resize((W, H), Image.BOX).load()
for p in ring:
    if ink[p] > 120:
        px[p] = INK

frames = Image.new('RGBA', (W * 3, H))
for i, color in enumerate(SKIES):
    f = clean.copy()
    q = f.load()
    for p in sky:
        if p in orbit:
            q[p] = tuple((a + b) // 2 for a, b in zip(color, (190, 170, 125))) + (255,)
        elif p not in stars or i == 0 or (i == 1 and sum(q[p][:3]) < 420):
            q[p] = color + (255,)
    frames.paste(f, (W * i, 0))
frames.quantize(255).save(OUT + 'time-dial.png')

# the parts
parts = Image.new('RGBA', (48 * 3, 96))
# a hand of brass, for the picture's own dark one can't be seen on a night sky
hand = Image.new('L', (48 * BIG, 96 * BIG))
d = ImageDraw.Draw(hand)
shape = lambda points: d.polygon([((24.5 + x) * BIG, (96 - y) * BIG) for x, y in points], 255)
shape([(-1.6, 34), (1.6, 34), (1.3, 74), (-1.3, 74)])
shape([(-1.8, 66), (0, 60), (1.8, 66), (7, 69), (2.6, 73), (1.6, 78), (0, 95), (-1.6, 78), (-2.6, 73), (-7, 69)])
hand = hand.resize((48, 96), Image.BOX).load()
solid = {(x, y) for y in range(96) for x in range(48) if hand[x, y] > 110}
for x, y in solid:
    parts.putpixel((x, y), (242, 214, 140, 255) if x < 24 else (180, 140, 78, 255) if x > 24 else (216, 187, 115, 255))
    for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
        if q not in solid and 0 <= q[1] < 96:
            parts.putpixel(q, (11, 2, 1, 255))
for y in range(-22, 23):
    for x in range(-22, 23):
        # the sun is only half up in the picture: its lower half is the upper one again
        c = was[182 + x, 135 - abs(y)]
        if hypot(x, y) < 22 and c[0] > 190 and c[0] - c[2] > 70:
            parts.putpixel((48 + 24 + x, 48 + y), (248, 214, 110, 255) if hypot(x, y) < 9.5 else c)
        c = was[83 + x, 98 + y]
        if hypot(x, y) < 14.5:
            parts.putpixel((96 + 24 + x, 48 + y), c)
parts.save(OUT + 'time-dial-parts.png')

small = Image.open(HERE + 'time-dial-small.png').convert('RGBA')
out = Image.new('RGBA', (88 * 3, 48))
for i, color in enumerate([(86, 140, 184), (176, 98, 84), None]):
    f = small.copy()
    if color:
        for y in range(48):
            for x in range(88):
                r = hypot(x - 43, y - 40)
                c = f.getpixel((x, y))
                if c[3] and y < 41 and r < 31 and (c[2] > max(35, c[0] + 20) or (14 < r < 28 and y < 37)):
                    f.putpixel((x, y), color + (255,))
    out.paste(f, (88 * i, 0))
out.save(OUT + 'time-dial-small.png')
