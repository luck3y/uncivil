"""Cut a set of poses for each kind of unit out of the PixelLab soldier sheets.

Run from the project folder: python art/pixellab/build_soldiers.py
Needs Pillow and NumPy. Writes src/assets/units/<side>-<type>-poses.png, a row of 32x32 figures. Union figures face
left and Confederate ones right, toward each other. The first pose of each row is the one the game used before;
where src/assets/units/<side>-<type>.png exists, the first pose is written there too, for the gallery.
Confederate kinds are cut from the light sheets where there is one; those whose grays are still too dark are
lightened by lighten.py. Sheets whose rows don't sit on the grid are cut with loose_cells.py.
"""
from pathlib import Path
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).parent))
from lighten import lighten  # noqa: E402
import loose_cells  # noqa: E402

# column, row in the sheet, counted from 1, as in the sheets' text files; the sheet's own facing
POSES = {
    'union-infantry': ('right', [(7, 1), (3, 1), (2, 2), (3, 2), (1, 3), (2, 3), (8, 1), (4, 1), (6, 1), (7, 3), (5, 3)]),
    'confederate-infantry': ('right', [(1, 3), (2, 4), (3, 5), (1, 1), (3, 2), (5, 4), (6, 5), (7, 3), (7, 5), (4, 3), (2, 6)]),
    'union-cavalry': ('left', [(1, 2), (3, 2), (4, 2), (6, 2), (4, 3), (3, 4), (5, 5), (6, 3), (2, 4)]),
    'confederate-cavalry': ('right', [(1, 1), (3, 1), (2, 2), (5, 2), (1, 3), (4, 3), (6, 3), (6, 6), (3, 4)]),
    'union-artillery': ('right', [(6, 5), (2, 5), (4, 3), (5, 3), (6, 3), (7, 3), (8, 3), (4, 5), (6, 8), (8, 8)]),
    'confederate-artillery': ('right', [(2, 1), (3, 1), (5, 1), (6, 2), (1, 3), (5, 3), (7, 3), (4, 5), (6, 5), (1, 6)]),
    'union-sharpshooter': ('right', [(1, 1), (3, 1), (5, 2), (1, 5), (4, 5), (2, 6), (5, 6), (1, 7), (4, 7), (7, 7)]),
    'confederate-sharpshooter': ('right', [(1, 1), (5, 1), (2, 2), (6, 2), (1, 4), (5, 4), (2, 3), (7, 3), (2, 5), (6, 5)]),
    'union-civilian': ('right', [(1, 1), (3, 1), (5, 1), (6, 1), (1, 2), (2, 2), (5, 2), (7, 2), (1, 3), (5, 3), (1, 5), (4, 5), (6, 5), (3, 6)]),
    'confederate-civilian': ('right', [(2, 1), (4, 1), (7, 1), (8, 1), (3, 2), (6, 2), (8, 2), (3, 3), (1, 4), (5, 4), (2, 5), (8, 5), (5, 6), (7, 6)]),
    'union-wagon': ('right', [(2, 3), (6, 3), (8, 3), (2, 4), (4, 4), (6, 4), (8, 4)]),
    'confederate-wagon': ('right', [(2, 3), (6, 3), (8, 3), (2, 4), (4, 4), (6, 4), (8, 4)]),
}
# kinds whose sheet both sides share
SHARED = {'civilian': 'art/pixellab/civilians-sheet.png', 'wagon': 'art/pixellab/civilians-sheet.png'}
# the light Confederate sheets, made from confederate-light-prompts.md
LIGHT = {
    'confederate-infantry': 'art/pixellab/confederate-infantry-light-sheet.png',
    'confederate-cavalry': 'art/pixellab/confederate-cavalry-light-sheet.png',
    'confederate-artillery': 'art/pixellab/confederate-artillery-light-sheet.png',
    'confederate-sharpshooter': 'art/pixellab/confederate-sharpshooter-light-sheet.png',
}
# light sheets whose rows sit a few pixels off the grid, cut figure by figure
LOOSE = {'confederate-cavalry', 'confederate-artillery', 'confederate-sharpshooter'}
# light sheets whose riders and gunners came out a mid gray, lifted part of the way here to match the infantry.
# Only gray: horses, wood and bronze share butternut's browns.
LIGHTEN = {'confederate-cavalry': 0.6, 'confederate-artillery': 0.5}
# figures that stand on the cell's bottom edge, lifted to stand where the others do
FEET_AT = {'sharpshooter': 30, 'civilian': 30, 'wagon': 30, 'confederate-infantry': 30}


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
        sheet = Image.open(LIGHT.get(name) or SHARED.get(kind, f'art/pixellab/{side}-{kind}-sheet.png')).convert('RGBA')
        wanted = 'left' if side == 'union' else 'right'
        row = Image.new('RGBA', (32 * len(cells), 32))
        for i, (col, r) in enumerate(cells):
            if name in LOOSE:
                row.paste(loose_cells.figure(sheet, col, r), (i * 32, 0))
                continue
            figure = clean(sheet.crop(((col - 1) * 32, (r - 1) * 32, col * 32, r * 32)))
            if facing != wanted:
                figure = figure.transpose(Image.FLIP_LEFT_RIGHT)
            feet = FEET_AT.get(name, FEET_AT.get(kind))
            if feet:
                top, bottom = figure.getbbox()[1], figure.getbbox()[3]
                lift = bottom - feet
                if name in LIGHT:
                    lift = min(lift, top)  # these fill the cell: never cut off a flag or a saber
                if lift > 0:
                    figure = figure.crop((0, lift, 32, 32 + lift))
            row.paste(figure, (i * 32, 0))
        if name in LIGHTEN:
            row = lighten(row, butternut=False, amount=LIGHTEN[name])
        row.save(f'src/assets/units/{name}-poses.png', optimize=True)
        single = Path(f'src/assets/units/{name}.png')
        if single.exists():
            row.crop((0, 0, 32, 32)).save(single, optimize=True)
