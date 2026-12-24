"""Dismounted cavalry: a foot soldier in front of a cavalry horse, put together from the figures we have.

    python scripts/build_dismounted.py   -> src/assets/units/{union,confederate}-dismounted-poses.png
"""
import os

from PIL import Image

UNITS = os.path.join(os.path.dirname(__file__), '..', 'src', 'assets', 'units')
S = 32
# per side: (soldier's pose, horse's pose) in infantry-poses and cavalry-poses, with no packs or flags
PAIRS = {
    'union': [(0, 0), (3, 4), (5, 1), (8, 0), (3, 1)],
    'confederate': [(0, 0), (5, 4), (7, 1), (8, 4), (9, 0)],
}


def pose(side, kind, i):
    im = Image.open(os.path.join(UNITS, f'{side}-{kind}-poses.png')).convert('RGBA')
    return im.crop((i * S, 0, (i + 1) * S, S))


def horse_only(im, side):
    """The horse without its rider: nothing above its back, but its head and neck in front of him."""
    out = Image.new('RGBA', (S, S))
    for y in range(S):
        for x in range(S):
            front = x if side == 'union' else S - 1 - x  # the horse's head is at the side the army faces
            if y >= 17 or (front <= 10 and y >= 9):
                out.putpixel((x, y), im.getpixel((x, y)))
    return out


for side, pairs in PAIRS.items():
    row = Image.new('RGBA', (S * len(pairs), S))
    away = 1 if side == 'union' else -1
    for n, (man, mount) in enumerate(pairs):
        cell = Image.new('RGBA', (S, S))
        horse = horse_only(pose(side, 'cavalry', mount), side)
        cell.alpha_composite(horse.transform((S, S), Image.AFFINE, (1, 0, 0, 0, 1, 4)))  # a little higher: behind him
        man = pose(side, 'infantry', man)
        cell.alpha_composite(man.transform((S, S), Image.AFFINE, (1, 0, -5 * away, 0, 1, 0)))
        row.paste(cell, (n * S, 0))
    row.save(os.path.join(UNITS, f'{side}-dismounted-poses.png'))
