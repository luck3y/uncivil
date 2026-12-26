"""Cuts the army sets: art/pixellab/sets/<set>-<side>.png, 4 by 4 pictures of 64 pixels, into src/assets/units/sets/<set>.png.
For the sets that move, <set>-<side>-moving.png has seven more such sheets in a row, which follow the still one and lead back to it.

The sheet made of a set has a column for each kind of unit, in the order of KINDS, and for each side the frames of its motion
as rows: the Union's first, then the Confederates'. Nothing is ever scaled here, so a set keeps the one scale it was drawn in.

    python art/pixellab/build_sets.py            every set
    python art/pixellab/build_sets.py --clean X  only tidies the still sheets into X, to be sent off for their motion
"""
import sys
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
SOURCE = HERE / 'sets'
OUT = HERE.parent.parent / 'src/assets/units/sets'
SETS = ['realistic', 'giants', 'comic', 'contrast', 'board', 'handheld', 'storybook', 'newspaper', 'skeletons', 'cats', 'crabs']
KINDS = ['infantry', 'cavalry', 'dismounted', 'artillery', 'horse', 'sharpshooter', 'civilian', 'wagon', 'engineer', 'signal', 'ambulance', 'ordnance', 'ironclad', 'gunboat', 'mortar', 'colors']
CELL = 64
GROUND = 61  # the row the feet stand on
CAVALRY = KINDS.index('cavalry')
AMBULANCE = KINDS.index('ambulance')
SIGNAL = KINDS.index('signal')


def cut(sheet):
    return [sheet.crop((k % 4 * CELL, k // 4 * CELL, k % 4 * CELL + CELL, k // 4 * CELL + CELL)) for k in range(16)]


def join(cells):
    sheet = Image.new('RGBA', (4 * CELL, 4 * CELL), (0, 0, 0, 0))
    for k, c in enumerate(cells):
        sheet.paste(c, (k % 4 * CELL, k // 4 * CELL))
    return sheet


def specks(cell, least=14):
    """Takes out loose bits, such as what stuck out of the picture beside it: those under `least` pixels."""
    px, seen = cell.load(), set()
    for start in ((x, y) for y in range(CELL) for x in range(CELL)):
        if start in seen or px[start][3] < 40:
            continue
        part, todo = [], [start]
        seen.add(start)
        while todo:
            x, y = todo.pop()
            part.append((x, y))
            for q in ((x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                if 0 <= q[0] < CELL and 0 <= q[1] < CELL and q not in seen and px[q][3] >= 40:
                    seen.add(q)
                    todo.append(q)
        edge = any(x in (0, CELL - 1) for x, _ in part)
        if len(part) < least or (edge and len(part) < 90):
            for q in part:
                px[q] = (0, 0, 0, 0)


def harden(cell):
    """Every pixel is there or not."""
    px = cell.load()
    for y in range(CELL):
        for x in range(CELL):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)


def green_cross(cell):
    """The hospital mark of the war was green on yellow; a red cross on white came later."""
    px = cell.load()
    for y in range(CELL):
        for x in range(CELL):
            r, g, b, a = px[x, y]
            if a and r > 150 and g < 80 and b < 80:
                px[x, y] = (46, 122, 58, 255)


def place(cell, dx, dy):
    out = Image.new('RGBA', (CELL, CELL), (0, 0, 0, 0))
    out.paste(cell, (dx, dy))
    return out


def shift(cell):
    """How far to move a picture so that it stands on the ground, in the middle."""
    x0, _, x1, y1 = cell.getbbox()
    return (CELL - x0 - x1) // 2, GROUND - y1


def tidy(name, side):
    cells = cut(Image.open(SOURCE / f'{name}-{side}.png').convert('RGBA'))
    for k, c in enumerate(cells):
        harden(c)
        specks(c, 200 if k == CAVALRY else 14)  # a horseman is all in one piece
    if name == 'contrast' and side == 'confederate':
        # these two had their own flags painted over with the national one: the Union's are the right ones
        ours = cut(Image.open(SOURCE / f'{name}-union.png').convert('RGBA'))
        for k, box in ((SIGNAL, (0, 0, 22, 20)), (AMBULANCE, (36, 0, 64, 17))):
            cells[k].paste(ours[k].crop(box), box)
            harden(cells[k])
    if name in ('giants', 'comic'):
        green_cross(cells[AMBULANCE])
    return [place(c, *shift(c)) for c in cells]


def frames(name, side):
    """The tidied stills and, where a set moves, its other frames: they come back already in place."""
    out = [tidy(name, side)]
    moving = SOURCE / f'{name}-{side}-moving.png'
    if moving.exists():
        strip = Image.open(moving).convert('RGBA')
        for n in range(strip.width // (4 * CELL)):
            cells = cut(strip.crop((n * 4 * CELL, 0, (n + 1) * 4 * CELL, 4 * CELL)))
            for c in cells:
                harden(c)
                specks(c)
            out.append(cells)
    return out


def build(name):
    sides = [frames(name, side) for side in ('union', 'confederate')]
    count = len(sides[0])
    assert len(sides[1]) == count, f'{name}: both sides need as many frames'
    sheet = Image.new('RGBA', (CELL * len(KINDS), CELL * 2 * count), (0, 0, 0, 0))
    for s, rows in enumerate(sides):
        for r, cells in enumerate(rows):
            for k, c in enumerate(cells):
                # drawn facing right: the Union faces left on the map
                sheet.paste(c.transpose(Image.Transpose.FLIP_LEFT_RIGHT) if s == 0 else c, (k * CELL, (s * count + r) * CELL))
    OUT.mkdir(parents=True, exist_ok=True)
    sheet.quantize(255, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).save(OUT / f'{name}.png', optimize=True)
    print(name, count, 'frames', (OUT / f'{name}.png').stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    if len(sys.argv) == 3 and sys.argv[1] == '--clean':
        for name in SETS:
            for side in ('union', 'confederate'):
                join(tidy(name, side)).save(Path(sys.argv[2]) / f'{name}-{side}.png')
    else:
        for name in SETS:
            build(name)
