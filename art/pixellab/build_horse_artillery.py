"""Cut horse artillery poses out of the PixelLab horse artillery sheets.

Run from the project folder: python art/pixellab/build_horse_artillery.py
Needs Pillow. Each figure is one 32x32 cell of a sheet holding an unlimbered gun with a mounted gunner beside
it, used at full size. Writes src/assets/units/<side>-horse-poses.png, a row of 32x32 figures: the sheets face
right, so Union figures are turned to face left, toward the Confederates, like the other units. A side whose
sheet is missing is skipped, and the game then borrows that side's field artillery figures.
"""
import os
from PIL import Image

# (x, y) of each cell used, from rows 7 and 8 of each sheet
CELLS = {
    'union': [(32, 192), (96, 192), (160, 192), (192, 192), (32, 224), (64, 224), (192, 224)],
    'confederate': [(32, 192), (64, 192), (96, 192), (128, 192), (0, 224), (64, 224), (128, 224), (192, 224)],
}
SIDES = {'union': 'left', 'confederate': 'right'}


def specks_out(part):
    """Clear little islands of pixels: the tips of hats and barrels from the row above."""
    a = part.load()
    w, h = part.size
    seen = set()
    for sy in range(h):
        for sx in range(w):
            if (sx, sy) in seen or a[sx, sy][3] == 0:
                continue
            todo, spot = [(sx, sy)], []
            seen.add((sx, sy))
            while todo:
                px, py = todo.pop()
                spot.append((px, py))
                for nx, ny in ((px + 1, py), (px - 1, py), (px, py + 1), (px, py - 1)):
                    if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in seen and a[nx, ny][3] > 0:
                        seen.add((nx, ny))
                        todo.append((nx, ny))
            if len(spot) < 40:
                for px, py in spot:
                    a[px, py] = (0, 0, 0, 0)
    return part


def figure(sheet, x, y):
    """One cell, centred, with its wheels and hooves near the bottom, as the soldiers stand."""
    cell = specks_out(sheet.crop((x, y, x + 32, y + 32)))
    part = cell.crop(cell.getbbox())
    out = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    out.alpha_composite(part, ((32 - part.width) // 2, max(0, 29 - part.height)))
    return out


for side, facing in SIDES.items():
    src = f'art/pixellab/{side}-horse-artillery-sheet.png'
    if not os.path.exists(src):
        print('no sheet yet for', side)
        continue
    sheet = Image.open(src).convert('RGBA')
    row = Image.new('RGBA', (32 * len(CELLS[side]), 32), (0, 0, 0, 0))
    for i, (x, y) in enumerate(CELLS[side]):
        cell = figure(sheet, x, y)
        if facing == 'left':
            cell = cell.transpose(Image.FLIP_LEFT_RIGHT)
        row.alpha_composite(cell, (i * 32, 0))
    out = f'src/assets/units/{side}-horse-poses.png'
    row.save(out)
    print('wrote', out)
