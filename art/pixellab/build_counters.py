"""Cut the traditional-style unit counters out of the PixelLab counters sheet.

Run from the project folder: python art/pixellab/build_counters.py
Needs Pillow. The sheet is a 4x4 grid of 64x64 cells, Union in the top two rows and Confederate in the bottom two,
each holding one 56x56 counter (not always centred in its cell). Writes src/assets/units/counters.png: a row of 56x56
counters, the seven kinds of unit for the Union, then the same seven for the Confederates, in the order of TYPES.
"""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'units'
SIZE = 56
CELL = 64
# the order of the counters on each side's two rows of the sheet, and in the output
TYPES = ['infantry', 'cavalry', 'artillery', 'horse', 'sharpshooter', 'civilian', 'wagon']

sheet = Image.open(HERE / 'counters-sheet.png').convert('RGBA')
out = Image.new('RGBA', (SIZE * len(TYPES) * 2, SIZE))
for side in range(2):
    for i in range(len(TYPES)):
        row, col = side * 2 + i // 4, i % 4
        cell = sheet.crop((col * CELL, row * CELL, col * CELL + CELL, row * CELL + CELL))
        x0, y0, x1, y1 = cell.getbbox()
        assert (x1 - x0, y1 - y0) == (SIZE, SIZE), (side, i, cell.getbbox())
        out.paste(cell.crop((x0, y0, x1, y1)), ((side * len(TYPES) + i) * SIZE, 0))
out.save(OUT / 'counters.png', optimize=True)
