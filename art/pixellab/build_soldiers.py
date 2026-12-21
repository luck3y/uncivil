"""Cut a set of poses for each kind of unit out of the PixelLab soldier sheets.

Run from the project folder: python art/pixellab/build_soldiers.py
Needs Pillow and NumPy. Writes src/assets/units/<side>-<type>-poses.png, a row of 32x32 figures. Union figures face
left and Confederate ones right, toward each other. The first pose of each row is the one the game used before.
"""
import numpy as np
from PIL import Image

# column, row in the sheet, counted from 1, as in the sheets' text files; the sheet's own facing
POSES = {
    'union-infantry': ('right', [(7, 1), (3, 1), (2, 2), (3, 2), (1, 3), (2, 3), (8, 1), (4, 1), (6, 1), (7, 3), (5, 3)]),
    'confederate-infantry': ('right', [(7, 5), (1, 5), (3, 5), (4, 5), (6, 5), (8, 5), (1, 1), (3, 1), (5, 1), (1, 4), (5, 6)]),
    'union-cavalry': ('left', [(1, 2), (3, 2), (4, 2), (6, 2), (4, 3), (3, 4), (5, 5), (6, 3), (2, 4)]),
    'confederate-cavalry': ('right', [(1, 1), (1, 3), (2, 3), (3, 3), (7, 3), (8, 3), (2, 4), (6, 5), (4, 3)]),
    'union-artillery': ('right', [(6, 5), (2, 5), (4, 3), (5, 3), (6, 3), (7, 3), (8, 3), (4, 5), (6, 8), (8, 8)]),
    'confederate-artillery': ('right', [(3, 1), (2, 1), (4, 1), (5, 1), (6, 1), (7, 1), (8, 1), (1, 2), (2, 2), (4, 3)]),
    'union-sharpshooter': ('right', [(1, 1), (3, 1), (5, 2), (1, 5), (4, 5), (2, 6), (5, 6), (1, 7), (4, 7), (7, 7)]),
    'confederate-sharpshooter': ('right', [(1, 1), (2, 1), (4, 2), (1, 5), (3, 5), (6, 5), (1, 6), (2, 7), (4, 7), (8, 7)]),
    'union-civilian': ('right', [(1, 1), (3, 1), (5, 1), (6, 1), (1, 2), (2, 2), (5, 2), (7, 2), (1, 3), (5, 3), (1, 5), (4, 5), (6, 5), (3, 6)]),
    'confederate-civilian': ('right', [(2, 1), (4, 1), (7, 1), (8, 1), (3, 2), (6, 2), (8, 2), (3, 3), (1, 4), (5, 4), (2, 5), (8, 5), (5, 6), (7, 6)]),
    'union-wagon': ('right', [(2, 3), (6, 3), (8, 3), (2, 4), (4, 4), (6, 4), (8, 4)]),
    'confederate-wagon': ('right', [(2, 3), (6, 3), (8, 3), (2, 4), (4, 4), (6, 4), (8, 4)]),
}
# kinds whose sheet both sides share
SHARED = {'civilian': 'art/pixellab/civilians-sheet.png', 'wagon': 'art/pixellab/civilians-sheet.png'}
# kinds whose figures stand on the cell's bottom edge, lifted to stand where the infantry do
FEET_AT = {'sharpshooter': 30, 'civilian': 30, 'wagon': 30}


def clean(figure):
    """Drop small specks at the left edge, left over from the rifle of the figure beside it."""
    a = np.array(figure)
    solid = a[..., 3] > 0
    seen = np.zeros_like(solid)
    for y, x in zip(*np.where(solid)):
        if seen[y, x]:
            continue
        todo, spots = [(y, x)], []
        seen[y, x] = True
        while todo:
            p = todo.pop()
            spots.append(p)
            for q in ((p[0] + i, p[1] + j) for i in (-1, 0, 1) for j in (-1, 0, 1)):
                if 0 <= q[0] < 32 and 0 <= q[1] < 32 and solid[q] and not seen[q]:
                    seen[q] = True
                    todo.append(q)
        if len(spots) < 12 and min(p[1] for p in spots) <= 2:
            for p in spots:
                a[p] = 0
    return Image.fromarray(a)


if __name__ == '__main__':
    for name, (facing, cells) in POSES.items():
        side, kind = name.split('-')
        sheet = Image.open(SHARED.get(kind, f'art/pixellab/{side}-{kind}-sheet.png')).convert('RGBA')
        wanted = 'left' if side == 'union' else 'right'
        row = Image.new('RGBA', (32 * len(cells), 32))
        for i, (col, r) in enumerate(cells):
            figure = clean(sheet.crop(((col - 1) * 32, (r - 1) * 32, col * 32, r * 32)))
            if facing != wanted:
                figure = figure.transpose(Image.FLIP_LEFT_RIGHT)
            if kind in FEET_AT:
                lift = figure.getbbox()[3] - FEET_AT[kind]
                if lift > 0:
                    figure = figure.crop((0, lift, 32, 32 + lift))
            row.paste(figure, (i * 32, 0))
        row.save(f'src/assets/units/{name}-poses.png', optimize=True)
