"""The flames of burning tiles: src/assets/effects/fires.png.

Run from the root of the project: python art/pixellab/build_fires.py
Made with PixelLab, eight frames each that loop: fire-grove.png among trees, fire-blaze.png over a house, and
fire-low.png, half the size, along logs and in grass, and fire-wide.png, from one side of the tile to the other, in front of a unit. A row of 64x64 cells for each (FLAME_ROWS in src/ui/flames.ts),
every flame standing at the same height above the bottom of its cell.
"""
from PIL import Image

HERE, CELL, FOOT = 'art/pixellab/', 64, 60
out = Image.new('RGBA', (CELL * 8, CELL * 4))
for row, name in enumerate(['grove', 'blaze', 'low', 'wide']):
    strip = Image.open(HERE + f'fire-{name}.png').convert('RGBA')
    size = strip.height
    low = strip.getbbox()[3]
    for i in range(8):
        f = strip.crop((i * size, 0, (i + 1) * size, size))
        cell = Image.new('RGBA', (CELL, CELL))
        cell.paste(f, ((CELL - size) // 2, FOOT - low))
        # an empty edge, or a flame drawn at an odd scale shows a line of its neighbor
        clean = Image.new('RGBA', (CELL, CELL))
        clean.paste(cell.crop((1, 1, CELL - 1, CELL - 1)), (1, 1))
        out.paste(clean, (i * CELL, row * CELL))
out.save('src/assets/effects/fires.png')
