"""Make src/assets/menu/menu-icons.png, the small pictures on the phone menus' buttons, from the two PixelLab sheets.

Run from the project folder: python art/pixellab/build_menu_icons.py. Needs Pillow.
The sheets have a magenta background. Each icon is cut out as one connected shape and centered in a cell of 32x32.
"""
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'menu'
CELL, RAW = 32, 36
INK = (24, 14, 12, 255)
# Icons wider than a cell lose these columns, counted from their left edge.
NARROWER = {(2, 1): (7, 13, 16), (2, 4): (2, 3, 5, 9)}
# The arrow is as brown as the buttons, so its wood is made paler.
PALER, CREAM = {(2, 5): 0.55}, (244, 220, 168)


def background(p):
    return p[0] > 150 and p[2] > 150 and p[1] < 90


def purple(p):
    """A pixel of the outline that took on the background's color."""
    return min(p[0], p[2]) > p[1] + 25


def shapes(sheet):
    """The connected shapes of a sheet, small specks left out, in reading order."""
    left = {(x, y) for x in range(sheet.width) for y in range(sheet.height) if not background(sheet.getpixel((x, y)))}
    found = []
    while left:
        todo, shape = [left.pop()], set()
        while todo:
            x, y = todo.pop()
            shape.add((x, y))
            for n in [(x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)]:
                if n in left:
                    left.remove(n)
                    todo.append(n)
        if len(shape) > 40:
            found.append(shape)

    def place(shape):
        xs, ys = [x for x, _ in shape], [y for _, y in shape]
        return (min(ys) + max(ys)) // 2 // RAW, (min(xs) + max(xs)) // 2 // RAW
    return sorted(found, key=place)


icons = []
for number, count in ((1, 8), (2, 6)):
    sheet = Image.open(HERE / f'menu-icons-{number}-sheet.png').convert('RGB')
    found = shapes(sheet)
    assert len(found) == count, (number, len(found))
    for i, shape in enumerate(found):
        x0, y0 = min(x for x, _ in shape), min(y for _, y in shape)
        columns = sorted({x for x, _ in shape})
        cut = {x0 + c for c in NARROWER.get((number, i), ())}
        columns = [x for x in range(columns[0], columns[-1] + 1) if x not in cut]
        icon = Image.new('RGBA', (len(columns), max(y for _, y in shape) - y0 + 1))
        for x, y in shape:
            if x not in cut:
                p = sheet.getpixel((x, y))
                if sum(p) > 120:
                    p = tuple(round(c + (w - c) * PALER.get((number, i), 0)) for c, w in zip(p, CREAM))
                icon.putpixel((columns.index(x), y - y0), INK if purple(p) else p + (255,))
        print(number, i, icon.size)
        assert icon.width <= CELL and icon.height <= CELL, (number, i, icon.size)
        cell = Image.new('RGBA', (CELL, CELL))
        cell.paste(icon, ((CELL - icon.width) // 2, (CELL - icon.height) // 2))
        icons.append(cell)

# made later, by itself and at its own size
icons.append(Image.open(HERE / 'menu-icon-magnifier.png').convert('RGBA'))
# those of the orders in a battle
for name in ['capture', 'watch', 'shield', 'boots', 'signpost', 'spade', 'glasses', 'bridge', 'torch', 'bandage', 'horse', 'stakes']:
    cell = Image.open(HERE / 'orders' / f'{name}.png').convert('RGBA')
    cell.putalpha(cell.getchannel('A').point(lambda a: 255 if a > 127 else 0))
    icons.append(cell)

row = Image.new('RGBA', (CELL * len(icons), CELL))
for i, cell in enumerate(icons):
    row.paste(cell, (CELL * i, 0))
assert set(row.getchannel('A').getdata()) == {0, 255}
row.save(OUT / 'menu-icons.png')
print('menu-icons.png', row.size)
