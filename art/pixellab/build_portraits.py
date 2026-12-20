"""Make src/assets/portraits/*.png from the PixelLab portrait sheets, with small mends."""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'portraits'
CELL = 64


def load(n):
    return Image.open(HERE / f'portraits-{n}-sheet.png').convert('RGBA')


def save(sheet, n):
    sheet.save(OUT / f'portraits-{n}.png', optimize=True)


def warm(sheet, col, row):
    """Give an ashen face (counted from 0) some color. Hair, coat and gold are left alone."""
    for y in range(row * CELL, row * CELL + CELL):
        for x in range(col * CELL, col * CELL + CELL):
            r, g, b, a = sheet.getpixel((x, y))
            if r > 110 and r > g >= b and 14 <= r - b <= 75:
                sheet.putpixel((x, y), (min(255, r + 20), min(255, g + 2), max(0, b - 16), a))


OUT.mkdir(parents=True, exist_ok=True)

first = load(1)
# Jackson's eyes came without pupils
for x in (163, 173):
    for y in (217, 218):
        first.putpixel((x, y), (47, 88, 120, 255))
# a white fleck on Cheatham's forehead
for y in range(203, 207):
    for x in range(31, 34):
        if first.getpixel((x, y))[2] > 200:
            first.putpixel((x, y), (247, 210, 177, 255))
save(first, 1)

second = load(2)
warm(second, 3, 1)  # Buell
warm(second, 3, 3)  # Forrest
save(second, 2)
