"""Cut the medals out of the PixelLab sheets and make the silver and bronze ones.

Run from the project folder: python art/pixellab/build_medals.py
Needs Pillow and NumPy. Writes src/assets/medals/medals.png: one column for each battle in order,
with bronze, silver and gold in rows (Brandy Station's medal is made from Stones River's), and the gray medal for a battle not won yet in the last column,
and src/assets/medals/honors.png: the Union and Confederate campaign medals, the laurel wreath and the medal box,
and src/assets/medals/stars.png: the gold and gray stars at 46, 26 and 20 pixels.
"""
import colorsys

import numpy as np
from PIL import Image

CELL_W, CELL_H = 44, 64
STAR_SIZES = (46, 26, 20)
SILVER = ['#14161c', '#4a525e', '#8b95a2', '#c6ced6', '#ffffff']
BRONZE = ['#1c0d06', '#5a2c14', '#a05a2c', '#d08a50', '#f6cfa0']


def cut(path):
    """Every separate picture in a sheet, in reading order."""
    a = np.array(Image.open(path).convert('RGBA'))
    free = a[..., 3] > 0
    found = []
    for y, x in zip(*np.where(free)):
        if not free[y, x]:
            continue
        free[y, x] = False
        todo, spots = [(y, x)], []
        while todo:
            p = todo.pop()
            spots.append(p)
            for q in ((p[0] + i, p[1] + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                if 0 <= q[0] < a.shape[0] and 0 <= q[1] < a.shape[1] and free[q]:
                    free[q] = False
                    todo.append(q)
        if len(spots) < 60:
            continue
        ys, xs = np.array(spots).T
        piece = np.zeros((ys.max() - ys.min() + 1, xs.max() - xs.min() + 1, 4), np.uint8)
        piece[ys - ys.min(), xs - xs.min()] = a[ys, xs]
        found.append((int((ys.min() + ys.max()) / 2) // 64, int(xs.min()), piece))
    return [p for _, _, p in sorted(found, key=lambda f: f[:2])]


def recolor(piece, ramp):
    """Give the gold parts another metal and leave the ribbon and the picture alone."""
    stops = np.array([[int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in ramp], float)
    at = np.linspace(0, 1, len(stops))
    out = piece.copy()
    for y, x in zip(*np.where(piece[..., 3] > 0)):
        r, g, b = piece[y, x, :3] / 255
        h, s, _ = colorsys.rgb_to_hsv(r, g, b)
        if 15 <= h * 360 <= 62 and s > .28:
            light = min(1, (.3 * r + .59 * g + .11 * b) * 1.15)
            out[y, x, :3] = [np.interp(light, at, stops[:, k]) for k in range(3)]
    return out


def cavalry_ribbon(piece):
    """The same medal with the red of its ribbon turned cavalry yellow. Returns it and the pixels changed."""
    out, changed = piece.copy(), np.zeros(piece.shape[:2], bool)
    for y in range(int(piece.shape[0] * .4)):
        for x in range(piece.shape[1]):
            r, g, b, a = piece[y, x] / 255
            if not a:
                continue
            h, s, v = colorsys.rgb_to_hsv(r, g, b)
            if (h * 360 < 14 or h * 360 > 330) and s > .35:
                out[y, x, :3] = [int(c * 255) for c in colorsys.hsv_to_rgb(46 / 360, .78, min(1, v * 1.15))]
                changed[y, x] = True
    return out, changed


def keep_ribbon(medal, gold, ribbon):
    """Recolored metal, but the yellow ribbon left as it is."""
    medal = medal.copy()
    medal[ribbon] = gold[ribbon]
    return medal


if __name__ == '__main__':
    first, second = cut('art/pixellab/medals-sheet-1.png'), cut('art/pixellab/medals-sheet-2.png')
    assert (len(first), len(second)) == (16, 16), (len(first), len(second))
    medals, empty = first + second[:8], second[10]
    # Brandy Station, added later: the crossed sabers of Stones River on a cavalry-yellow ribbon, after Champion Hill
    brandy, ribbon = cavalry_ribbon(first[10])
    medals.insert(13, brandy)
    sheet = Image.new('RGBA', (CELL_W * 26, CELL_H * 3))
    for i, gold in enumerate(medals + [empty]):
        looks = [gold] if i == 25 else [recolor(gold, BRONZE), recolor(gold, SILVER), gold]
        if i == 13:
            looks = [keep_ribbon(look, gold, ribbon) for look in looks]
        for j, look in enumerate(looks):
            h, w = look.shape[:2]
            assert w <= CELL_W and h <= CELL_H, (i, w, h)
            sheet.paste(Image.fromarray(look), (i * CELL_W + (CELL_W - w) // 2, j * CELL_H + (CELL_H - h) // 2))
    sheet.save('src/assets/medals/medals.png', optimize=True)
    honors = Image.new('RGBA', (64 * 4, 64))
    for i, piece in enumerate(second[k] for k in (8, 9, 13, 14)):
        h, w = piece.shape[:2]
        honors.paste(Image.fromarray(piece), (i * 64 + (64 - w) // 2, (64 - h) // 2))
    honors.save('src/assets/medals/honors.png', optimize=True)
    # stars: gold on the top row, gray below, in three sizes side by side
    stars = Image.new('RGBA', (46 + 26 + 20, 46 * 2))
    for row, k in enumerate((11, 12)):
        star, x = Image.fromarray(second[k]), 0
        for size in STAR_SIZES:
            small = star if size == star.width else star.resize((size, size), Image.LANCZOS)
            a = np.array(small)
            a[..., 3] = np.where(a[..., 3] > 110, 255, 0)
            stars.paste(Image.fromarray(a), (x, row * 46))
            x += size
    stars.save('src/assets/medals/stars.png', optimize=True)
