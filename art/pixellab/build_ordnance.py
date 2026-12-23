"""Cut the poses of the ordnance wagons of both sides.

Run from the project folder: python art/pixellab/build_ordnance.py
Needs Pillow. Reads <side>-ordnance-sheet.png, 3x3 cells of 32x32 from PixelLab, facing right (six wagons, then
three soldiers with crates), and writes src/assets/units/<side>-ordnance-poses.png, six figures in a row, the Union's
turned to face left. The crates get slats and a paler wood, so they don't pass for hay. The Confederate wagons are the
Union ones with a brown bed, since their own came out with muddy horses and wheels.
"""
from pathlib import Path

from PIL import Image

from build_ambulances import SKIN, hue, lum, ramp, recolor, stand

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src/assets/units'
PINE = [(30, (74, 50, 30)), (90, (140, 104, 64)), (150, (196, 158, 104)), (210, (226, 196, 146))]
BED = [(8, (40, 25, 14)), (35, (92, 62, 36)), (60, (124, 86, 52)), (110, (150, 108, 68))]
HORSE = [(25, (58, 30, 18)), (60, (104, 57, 32)), (95, (138, 76, 42)), (150, (176, 108, 60))]
SLAT, FACE, TOP = (122, 86, 50, 255), (204, 168, 114, 255), (228, 200, 152, 255)


def cells(side):
    sheet = Image.open(HERE / f'{side}-ordnance-sheet.png').convert('RGBA')
    return [sheet.crop((c * 32, r * 32, c * 32 + 32, r * 32 + 32)) for r in range(3) for c in range(3)]


def wood(x, y, p):
    if 10 < hue(p)[0] < 50 and hue(p)[1] > 0.4 and lum(p) > 40:
        return ramp(lum(p), PINE)


def crates(cell, bed):
    """Redraw each crate above the wagon's bed, found as a patch of orange, as a face between two dark slats."""
    px = cell.load()
    left = {(x, y) for y in range(bed) for x in range(20) if px[x, y][3] and px[x, y][0] > 110 and hue(px[x, y])[0] < 50}
    while left:
        todo, patch = [left.pop()], []
        while todo:
            x, y = todo.pop()
            patch.append((x, y))
            for q in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
                if q in left:
                    left.remove(q)
                    todo.append(q)
        if len(patch) < 4:
            continue
        x0, x1 = min(x for x, _ in patch), max(x for x, _ in patch)
        y0 = min(y for _, y in patch)
        for x, y in patch:
            px[x, y] = SLAT if x in (x0, x1) else TOP if y == y0 else FACE


def wagon(cell, side):
    cell = stand(cell)
    px = cell.load()
    # the bed is the first blue row
    bed = next(y for y in range(32) if sum(px[x, y][3] > 0 and px[x, y][2] > px[x, y][0] + 40 for x in range(20)) > 8)
    crates(cell, bed)
    recolor(cell, lambda x, y, p: (12, 10, 14) if min(p[:3]) > 140 and y >= bed else None)  # stray white dots
    # what is left of the orange: crate corners, then the wheels
    recolor(cell, lambda x, y, p: wood(x, y, p) if p[:3] not in (SLAT[:3], FACE[:3], TOP[:3]) else None, (0, 0, 21, bed))
    recolor(cell, lambda x, y, p: wood(x, y, p) if x < 19 else None, (0, bed + 3, 32, 32))
    recolor(cell, lambda x, y, p: ramp(lum(p), HORSE) if hue(p)[0] < 40 and hue(p)[1] > 0.5 and lum(p) > 25 else None, (19, bed - 4, 32, 32))
    if side == 'confederate':
        recolor(cell, lambda x, y, p: ramp(lum(p), BED) if p[2] > p[0] + 25 else None)
    return cell


def soldier(cell, crate_box):
    def change(x, y, p):
        if crate_box[0] <= x < crate_box[2] and crate_box[1] <= y < crate_box[3]:
            return wood(x, y, p)
        if x < 11 and y < 12 and min(p[:3]) > 225:
            return SKIN[3][1]  # a white dot for an ear
        h, s = hue(p)
        if y > 26 and h < 25 and s > 0.4:
            return ramp(lum(p), [(0, (18, 12, 12)), (90, (66, 42, 30))])  # shoes, too red
        if y < 21 and (h < 32 or h > 340) and s > 0.35 and p[0] > 110:
            return ramp(lum(p), SKIN)
    recolor(cell, change)
    return cell


def build(side):
    own = cells(side)
    wagons = [wagon(c, side) for c in cells('union')[:6]]
    giver, carrier, idle = own[6:]
    if side == 'confederate':
        # the open crate came out broken: the whole stack of the third man, with the Union crate's lid
        giver.paste((0, 0, 0, 0), (17, 13, 32, 32))
        giver.alpha_composite(idle.crop((16, 14, 28, 29)), (17, 14))
        giver.alpha_composite(cells('union')[6].crop((19, 11, 28, 15)), (20, 11))
    giver = soldier(giver, (17, 11 if side == 'confederate' else 12, 32, 30))
    carrier = soldier(carrier, (13, 7, 23, 17))
    # one more crate on the ground in front of the man who carries one
    ground = giver.crop((17, 21, 28, 29))
    carrier, giver = stand(carrier), stand(giver)
    carrier.alpha_composite(ground, (20, 22))
    row = [wagons[0], giver, wagons[3], carrier, wagons[4], wagons[2]]
    out = Image.new('RGBA', (32 * len(row), 32))
    for i, figure in enumerate(row):
        if side == 'union':
            figure = figure.transpose(Image.FLIP_LEFT_RIGHT)
        out.paste(figure, (i * 32, 0))
    out.save(OUT / f'{side}-ordnance-poses.png')


if __name__ == '__main__':
    for side in ('union', 'confederate'):
        build(side)
