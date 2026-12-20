"""Cut horse artillery poses out of the PixelLab horse artillery sheets.

Run from the project folder: python art/pixellab/build_horse_artillery.py
Needs Pillow. Union figures are whole cells (a gun with a mounted gunner beside it) used at full size. Each
Confederate gun team is four cells long, so its gun is joined to one of its riders. The horse is drawn a little over the gun, and the pair shrunk to fit one 32x32 figure, with its edges kept hard. Writes
src/assets/units/<side>-horse-poses.png, a row of 32x32 figures: Union teams face left and Confederate ones
right, toward each other, like the other units. A side whose sheet is missing is skipped, and the game then
borrows that side's field artillery figures.
"""
import os
from PIL import Image

# The sheets face right. Union: (x, y) of a cell holding a whole gun and mounted gunner, used at full size.
# Confederate: the teams are four cells long (gun, limber, two riders), so a gun cell is joined to one of its
# riders and the pair shrunk: (gun x, gun y, rider x, rider y).
TEAMS = {
    'union': [(32, 192), (96, 192), (160, 192), (192, 192), (32, 224), (64, 224), (192, 224)],
    'confederate': [(0, 0, 64, 0), (128, 0, 192, 0), (0, 32, 64, 32), (128, 32, 192, 32), (0, 0, 96, 0), (128, 0, 224, 0), (0, 32, 96, 32), (128, 32, 224, 32)],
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


# how far the horse is drawn over the gun behind it, so the pair is short enough to show large
OVERLAP = 9


def joined(sheet, gx, gy, rx, ry):
    """A gun and a rider, the horse a little in front of the gun, closer together than in the sheet."""
    gun = specks_out(sheet.crop((gx, gy, gx + 32, gy + 32)))
    rider = specks_out(sheet.crop((rx, ry, rx + 32, ry + 32)))
    gb, rb = gun.getbbox(), rider.getbbox()
    gun, rider = gun.crop((gb[0], 0, gb[2], 32)), rider.crop((rb[0], 0, rb[2], 32))
    both = Image.new('RGBA', (gun.width + rider.width - OVERLAP, 32), (0, 0, 0, 0))
    both.alpha_composite(gun, (0, 0))
    both.alpha_composite(rider, (gun.width - OVERLAP, 0))
    return both


def team(sheet, spec):
    """One gun team, shrunk to fit a 32x32 figure with its wheels near the bottom, as the soldiers stand."""
    if len(spec) == 2:
        x, y = spec
        cell = specks_out(sheet.crop((x, y, x + 32, y + 32)))
        box = cell.getbbox()
        part = cell.crop(box)
        out = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
        out.alpha_composite(part, ((32 - part.width) // 2, max(0, 29 - part.height)))
        return out
    part = joined(sheet, *spec)
    part = part.crop(part.getbbox())
    w, h = part.size
    k = min(31 / w, 26 / h)
    small = part.resize((max(1, round(w * k)), max(1, round(h * k))), Image.LANCZOS)
    # no half-clear pixels: they look smudged beside the crisp soldiers
    alpha = small.getchannel('A').point(lambda a: 255 if a >= 110 else 0)
    small.putalpha(alpha)
    cell = Image.new('RGBA', (32, 32), (0, 0, 0, 0))
    cell.alpha_composite(small, ((32 - small.width) // 2, 29 - small.height))
    return cell


for side, facing in SIDES.items():
    src = f'art/pixellab/{side}-horse-artillery-sheet.png'
    if not os.path.exists(src):
        print('no sheet yet for', side)
        continue
    sheet = Image.open(src).convert('RGBA')
    row = Image.new('RGBA', (32 * len(TEAMS[side]), 32), (0, 0, 0, 0))
    for i, spec in enumerate(TEAMS[side]):
        cell = team(sheet, spec)
        if facing == 'left':
            cell = cell.transpose(Image.FLIP_LEFT_RIGHT)
        row.alpha_composite(cell, (i * 32, 0))
    out = f'src/assets/units/{side}-horse-poses.png'
    row.save(out)
    print('wrote', out)
