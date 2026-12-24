"""Lay out the ambulance sheets of both sides from four small PixelLab sheets, 3x3 cells of 32x32 each.

Run from the project folder: python art/pixellab/build_ambulances.py
Needs Pillow. Reads <side>-ambulance-wagons.png (its wagons are not used, only the stretcher parties) and
<side>-ambulance-men.png (rolled stretcher twice and haversack, surgeons, man helping another), and writes
<side>-ambulance-sheet.png, 8x8 cells, laid out by rows as in ambulance-prompts.md. The three variants of each
subject repeat along its rows. The wagons come from ambulance-wagon.png. What PixelLab got wrong is mended: the Union skin tones, the missing canteen, and red badges with a white dot, too much like a red cross.
"""
from colorsys import rgb_to_hsv
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
FEET = 30  # figures stand on this line, two pixels above the bottom of the cell
SKIN = [(20, (43, 22, 18)), (60, (112, 66, 46)), (110, (201, 138, 104)), (150, (227, 167, 134)), (185, (243, 198, 165))]
RED = (198, 24, 23)


def lum(p):
    return 0.3 * p[0] + 0.59 * p[1] + 0.11 * p[2]


def hue(p):
    h, s, _ = rgb_to_hsv(*(v / 255 for v in p[:3]))
    return h * 360, s


def ramp(value, steps):
    for (a, ca), (b, cb) in zip(steps, steps[1:]):
        if value <= b:
            t = max(0, (value - a) / (b - a))
            return tuple(round(x + (y - x) * t) for x, y in zip(ca, cb))
    return steps[-1][1]


def recolor(cell, change, box=(0, 0, 32, 32)):
    """Give each solid pixel in the box the color change(x, y, pixel) returns, or leave it when that is None."""
    px = cell.load()
    for y in range(box[1], box[3]):
        for x in range(box[0], box[2]):
            if px[x, y][3]:
                new = change(x, y, px[x, y])
                if new:
                    px[x, y] = (*new, 255)


def skin(x, y, p, warmest=32):
    h, s = hue(p)
    if (h < warmest or h > 345) and s > 0.35 and p[0] > 75:
        return ramp(lum(p), SKIN)


def skin_not_blanket(x, y, p):
    return skin(x, y, p, 26)


def stand(cell):
    """Move the figure down (or up) to stand on the common line."""
    out = Image.new('RGBA', (32, 32))
    out.paste(cell, (0, FEET - cell.getbbox()[3]))
    return out


def cells(name):
    sheet = Image.open(HERE / name).convert('RGBA')
    return [[sheet.crop((c * 32, r * 32, c * 32 + 32, r * 32 + 32)) for c in range(3)] for r in range(3)]


def wagon(side):
    """PixelLab's covered wagon without a horse (ambulance-wagon.png), which left no room for a wagon large enough to
    see. It faces right. It gets a dark outline like the other units and a yellow flag at the back; the Confederate one
    has a brown body and cream canvas."""
    drawn = Image.open(HERE / 'ambulance-wagon.png').convert('RGBA')

    def wood(x, y, p):  # the wheels, almost black as they came
        if y > 18 and hue(p)[0] < 40 and hue(p)[1] > 0.3:
            return ramp(lum(p), [(0, (60, 36, 24)), (30, (122, 82, 50)), (60, (168, 122, 78))])
    recolor(drawn, wood)
    if side == 'confederate':
        def brown(x, y, p):
            h, s = hue(p)
            if 200 < h < 260 and s > 0.25:
                return ramp(lum(p), [(0, (30, 18, 12)), (40, (92, 58, 34)), (70, (140, 94, 54)), (110, (182, 132, 84))])
            if lum(p) > 150 and y < 17:
                return round(p[0] * 1.06), round(p[1] * 1.0), round(p[2] * 0.93)
        recolor(drawn, brown)
    ink = (11, 6, 5, 255)
    cell = Image.new('RGBA', (32, 32))
    px, src = cell.load(), drawn.load()
    left, _, right, bottom = drawn.getbbox()
    dx, dy = 1 - left + (31 - (right - left)) // 2 - 1, 29 - bottom
    solid = {(x + dx, y + dy) for x in range(32) for y in range(32) if src[x, y][3] > 128}
    # only around the outside: the gaps between the spokes stay open
    outside, todo = set(), [(0, 0)]
    while todo:
        x, y = q = todo.pop()
        if q in solid or q in outside or not (0 <= x < 32 and 0 <= y < 32):
            continue
        outside.add(q)
        todo += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
    for x, y in outside:
        if any(q in solid for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1))):
            px[x, y] = ink
    for x, y in solid:
        px[x, y] = src[x - dx, y - dy]
    top = min(y for x, y in solid if x == 5)  # the pole stands behind the canvas
    for x in range(3, 13):
        for y in range(0, 7):
            px[x, y] = ink
    for x in range(5, 12):
        for y in range(1, 6):
            px[x, y] = (241, 189, 67, 255) if y < 4 else (214, 156, 44, 255)
    for y in range(1, top):
        px[3, y] = px[5, y] = ink if y > 5 else px[5, y]
        px[3, y] = ink
        px[4, y] = (106, 70, 55, 255)
    return cell


def union_wounded(cell):
    """The head of the man on the stretcher: brown hair and a face, where there was an orange blob."""
    spots = [(x, y) for y in range(11, 16) for x in range(9, 14)
             if cell.getpixel((x, y))[3] and hue(cell.getpixel((x, y)))[1] > 0.4 and cell.getpixel((x, y))[0] > 100]
    left = min(x for x, _ in spots)
    for x, y in spots:
        cell.putpixel((x, y), (*((74, 45, 30) if x == left or (x == left + 1 and y == min(q for _, q in spots)) else (227, 167, 134)
                                 if y < max(q for _, q in spots) else (201, 138, 104)), 255))


def canteen(cell):
    """A round gray canteen at the front hip."""
    rows = ('.ddd.', 'dllgd', 'dlggd', 'dggsd', '.ddd.')
    tone = {'d': (12, 12, 21), 'l': (196, 200, 206), 'g': (149, 155, 164), 's': (107, 111, 118)}
    for y, row in enumerate(rows):
        for x, c in enumerate(row):
            if c != '.':
                cell.putpixel((16 + x, 17 + y), (*tone[c], 255))


def badge(cell):
    """Hat badges as a plain red square of 2x2 pixels, the rest of the old one back to the hat's color."""
    px = cell.load()
    red = {(x, y) for y in range(10) for x in range(32) if px[x, y][3] and px[x, y][0] > 125 and px[x, y][1] < 90 and px[x, y][2] < 80}
    white = {q for x, y in red for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)) if px[q][3] and lum(px[q]) > 175}
    spots = red | white
    left, top = min(x for x, _ in spots), min(y for _, y in spots)
    hat = next(px[x, y] for y in range(top, top + 3) for x in range(left - 1, left - 5, -1) if px[x, y][3] and lum(px[x, y]) > 100)
    for q in spots:
        px[q] = hat
    # the topmost pair of rows where the square sits wholly on the hat
    x, y = next((x, y) for y in range(top, top + 3) for x in (left, left - 1) if all(px[x + i, y + j][3] and lum(px[x + i, y + j]) > 60 for i in (0, 1) for j in (0, 1)))
    for i in (0, 1):
        for j in (0, 1):
            px[x + i, y + j] = (*RED, 255)


def cadet(x, y, p):
    """Lilac grays to the infantry's cadet gray."""
    if p[2] > p[0] + 8 and p[0] > 60:
        v = lum(p)
        return round(v * 0.97), round(v * 1.01), min(255, round(v * 1.07))


def cap_badges(cell):
    """One red pixel on the front of each stretcher-bearer's cap."""
    for xs in (range(0, 11), range(21, 32)):
        for y in range(4, 12):
            gray = [x for x in xs if cell.getpixel((x, y))[3] and lum(cell.getpixel((x, y))) > 90]
            if gray:
                cell.putpixel((max(gray), y), (*RED, 255))
                break


def in_gray(cell):
    """The same man in gray clothes instead of butternut; the hat stays tan."""
    def change(x, y, p):
        h, s = hue(p)
        if 24 < h < 45 and s > 0.25 and lum(p) > 60:
            v = lum(p)
            return round(v * 1.0), round(v * 1.05), min(255, round(v * 1.12))
    cell = cell.copy()
    recolor(cell, change, (0, 14, 32, 27))
    return cell


def build(side):
    _, _, parties = cells(f'{side}-ambulance-wagons.png')
    bearers, surgeons, helpers = cells(f'{side}-ambulance-men.png')
    if side == 'union':
        for c in parties:
            union_wounded(c)
            recolor(c, skin, (0, 5, 9, 16))
            recolor(c, skin, (22, 5, 32, 16))
        for c in bearers + surgeons + helpers:
            recolor(c, skin, (0, 0, 32, 23))
        canteen(bearers[2])
        row6 = [bearers[0], bearers[2], bearers[1], bearers[2]]
    else:
        for c in parties:
            recolor(c, cadet)
        for c in parties:
            recolor(c, skin_not_blanket)
            cap_badges(c)
        for c in bearers + surgeons + helpers:
            badge(c)
        row6 = [bearers[0], in_gray(bearers[2]), bearers[1], bearers[2]]
    parties = [stand(c) for c in parties]
    wagons = [stand(wagon(side))]
    rows = [wagons, wagons, wagons, wagons, parties, [stand(c) for c in row6],
            [stand(c) for c in surgeons], [stand(c) for c in helpers]]
    sheet = Image.new('RGBA', (256, 256))
    for r, row in enumerate(rows):
        for c in range(8):
            sheet.paste(row[(c + (r if r < 3 else 0)) % len(row)], (c * 32, r * 32))
    sheet.save(HERE / f'{side}-ambulance-sheet.png')


if __name__ == '__main__':
    for side in ('union', 'confederate'):
        build(side)
