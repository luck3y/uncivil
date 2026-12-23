"""Draws Professor Lowe's balloon, the Intrepid, with him in the basket: src/assets/scenes/balloon.png.

Run from the root of the project: python art/build_balloon.py
His face is the one from the portraits, at half size. The rest is drawn here.
"""
import math
from PIL import Image, ImageDraw

W, H = 112, 176
OUT = (32, 24, 20, 255)
CLOTH = [(122, 98, 66), (160, 132, 88), (196, 168, 116), (222, 198, 146), (240, 222, 178)]
NET = [(92, 72, 48), (122, 98, 64), (150, 122, 80), (174, 146, 98), (194, 166, 116)]
BLUE = [(24, 34, 66), (32, 46, 88), (42, 62, 112), (54, 78, 134), (70, 96, 154)]
im = Image.new('RGBA', (W, H))
px = im.load()
CX, CY, R = 55.5, 53, 51
NECK = 116


def half(y):
    """Half the width of the envelope at a height: round above, drawn in to the neck below."""
    if y < CY + 22:
        return math.sqrt(max(0, R * R - (y - CY) ** 2))
    edge = math.sqrt(R * R - 22 * 22)
    t = (y - CY - 22) / (NECK - CY - 22)
    return edge + (5 - edge) * (t * 0.78 + 0.22 * math.sin(t * math.pi / 2))


for y in range(2, NECK + 1):
    h = half(y)
    for x in range(W):
        dx = x - CX
        if abs(dx) > h:
            continue
        u = dx / max(h, 1)
        light = 0.62 - 0.42 * u - 0.42 * (y - CY) / R * (0.8 if y > CY else 0.55) - 0.35 * max(0, abs(u) - 0.6)
        k = max(0, min(4, int(light * 5 + ((x + y) % 2) * 0.35)))
        long = math.asin(max(-1, min(1, u))) / math.pi * 12
        lat = (y - 2) / 7.5
        net = abs((long + lat) % 1 - 0.5) > 0.44 or abs((long - lat) % 1 - 0.5) > 0.44
        band = 45 <= y - 5 * (1 - u * u) <= 65
        rim = band and (y - 5 * (1 - u * u) < 47 or y - 5 * (1 - u * u) > 63)
        c = CLOTH[k] if rim else BLUE[k] if band else NET[k] if net else CLOTH[k]
        px[x, y] = (*c, 255)

# the name, bent round the band
letters = {
    'I': ['111', '010', '010', '010', '010', '010', '111'], 'N': ['10001', '11001', '11001', '10101', '10011', '10011', '10001'],
    'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'], 'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], 'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
}
word = 'INTREPID'
width = sum(len(letters[c][0]) + 3 for c in word) - 3
x = round(CX - width / 2 + 0.5)
for c in word:
    g = letters[c]
    for i in range(len(g[0])):
        u = (x + i - CX) / R
        top = round(50.5 + 5 * (1 - u * u))
        for j, row in enumerate(g):
            if row[i] == '1':
                px[x + i, top + j] = (250, 238, 200, 255)
    x += len(g[0]) + 3

d = ImageDraw.Draw(im)
# the ring under the neck, and the ropes to the basket
BX0, BX1, BY0, BY1 = 34, 77, 151, 174
for x0, x1 in ((40, BX0 + 1), (71, BX1 - 1), (47, BX0 + 7), (64, BX1 - 7)):
    d.line([(x0, 119), (x1, BY0)], fill=(74, 56, 36, 255))
d.rectangle([38, 117, 73, 119], fill=(120, 84, 44, 255), outline=OUT)

# the professor
sheet = Image.open('src/assets/portraits/portraits-20.png').convert('RGBA').crop((0, 0, 64, 64))
small = Image.new('RGBA', (32, 32))
for y in range(32):
    for x in range(32):
        four = [sheet.getpixel((2 * x + i, 2 * y + j)) for i in (0, 1) for j in (0, 1)]
        solid = [p for p in four if p[3] > 128]
        if len(solid) >= 2:
            small.putpixel((x, y), tuple(sum(p[i] for p in solid) // len(solid) for i in range(3)) + (255,))
im.alpha_composite(small, (40, 122))

# the basket: stars on blue above, red and white stripes below, as his baskets really had
for y in range(BY0, BY1 + 1):
    cut = max(0, (y - 168) // 2)
    for x in range(BX0 + cut, BX1 + 1 - cut):
        shade = 0.72 if x > BX1 - 8 else 0.88 if x > BX1 - 18 else 1
        if y < BY0 + 3:
            c = (176, 128, 70) if (x // 2 + y) % 2 else (136, 94, 48)
        elif y < BY0 + 11:
            c = (44, 62, 116)
        else:
            c = (178, 48, 42) if ((x - BX0) // 4) % 2 == 0 else (236, 226, 200)
        px[x, y] = tuple(int(v * shade) for v in c) + (255,)
for x in range(BX0 + 5, BX1 - 2, 8):
    y = BY0 + 6
    for i, j in ((0, 0), (1, 0), (-1, 0), (0, -1), (0, 1)):
        px[x + i, y + j] = (246, 240, 220, 255)

# a dark line round all of it
solid = [[px[x, y][3] > 0 for x in range(W)] for y in range(H)]
rope = lambda x, y: 119 < y < BY0 and not (40 <= x < 72 and y > 122)
for y in range(H):
    for x in range(W):
        if not solid[y][x] and not rope(x, y) and any(0 <= x + i < W and 0 <= y + j < H and solid[y + j][x + i] and not rope(x + i, y + j) for i, j in ((1, 0), (-1, 0), (0, 1), (0, -1))):
            px[x, y] = OUT
im.save('src/assets/scenes/balloon.png')
