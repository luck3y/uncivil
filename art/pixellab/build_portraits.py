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

third = load(3)
# Logan came out orange: take his face halfway to the skin of the others
for y in range(CELL, CELL + 50):
    for x in range(20, 52):
        r, g, b, a = third.getpixel((x, y))
        if r > 120 and r - b > 70:
            third.putpixel((x, y), (round(r * 0.94), min(255, round(g * 0.94 + 24)), min(255, round(b * 0.8 + 62 * r / 255)), a))
save(third, 3)

fourth = load(4)
# Stephen D. Lee's skin is nothing like the real man's: give him the skin colors of the other portraits
SKIN = {
    0xa46d58: 0xf8d0ae, 0x8e5d47: 0xf6c49c, 0x865140: 0xe6ad8c, 0x664836: 0xe0a381, 0x79422a: 0xd09679,
    0x633525: 0xd09679, 0x563c2d: 0xb77d65, 0x4a2d1f: 0xa46d58, 0x3e2218: 0x8e5d47, 0x311005: 0x633525,
}
for y in range(3 * CELL, 3 * CELL + 50):
    for x in range(CELL, 2 * CELL):
        r, g, b, a = fourth.getpixel((x, y))
        new = SKIN.get(r << 16 | g << 8 | b)
        if new:
            fourth.putpixel((x, y), (new >> 16, new >> 8 & 255, new & 255, a))
save(fourth, 4)

save(load(5), 5)

# The politicians' rows are off the grid: stand each one on the bottom of its cell
politicians = load('politicians')
even = Image.new('RGBA', politicians.size)
for row, (top, bottom) in enumerate(((6, 69), (72, 131), (133, 194), (196, 255))):
    strip = politicians.crop((0, top, politicians.width, bottom + 1))
    even.paste(strip, (0, (row + 1) * CELL - strip.height))
save(even, 'politicians')

save(load('people'), 'people')

# The small newspapers, each centered in a cell of its own
papers = Image.open(HERE / 'newspapers-small-sheet.png').convert('RGBA')
W, H = 66, 48
COLUMNS, ROWS = (0, 86, 172, 258), (0, 49, 97, 145)
out = Image.new('RGBA', (W * 4, H * 4))
for r, top in enumerate(ROWS):
    for c, left in enumerate(COLUMNS):
        cell = papers.crop((left, top, left + 86, (ROWS + (192,))[r + 1]))
        cell = cell.crop(cell.getchannel('A').getbbox())
        out.paste(cell, (c * W + (W - cell.width) // 2, r * H + (H - cell.height) // 2))
out.save(OUT / 'newspapers.png', optimize=True)
