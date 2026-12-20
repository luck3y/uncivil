"""Make src/assets/menu/interface.png from the interface sheet.

Each panel and button is cut down to its four corners with a short plain stretch between them, at
twice its size, for the game to pull to any length. The pieces stand side by side in cells of 48 pixels.
"""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'menu'
CELL = 48
MIDDLE = 4

sheet = Image.open(HERE / 'interface-sheet.png').convert('RGBA')
# left, top, right, bottom and the size of a corner
PIECES = [
    ((10, 13, 63, 68), 9),    # panel: paper with brass corners
    ((8, 87, 63, 122), 6),    # cream button
    ((69, 87, 125, 122), 6),  # with a gold border, when pointed at
    ((193, 87, 248, 122), 6),  # gray, when it cannot be used
    ((8, 144, 63, 179), 6),   # brown
    ((69, 144, 125, 179), 6),  # blue
    ((131, 144, 187, 179), 6),  # red
    ((193, 144, 248, 179), 6),  # gold
]
ICONS = [(22, 206, 48, 232), (84, 206, 110, 232), (149, 208, 170, 230)]  # box, ticked box, knob


def short(box, k):
    src = sheet.crop(box)
    w, h = src.size
    n = 2 * k + MIDDLE
    out = Image.new('RGBA', (n, n))
    # the stretches repeat the pixels halfway along each side
    at = lambda i, size: i if i < k else size // 2 if i < k + MIDDLE else size - n + i
    for y in range(n):
        for x in range(n):
            out.putpixel((x, y), src.getpixel((at(x, w), at(y, h))))
    return out.resize((n * 2, n * 2), Image.NEAREST)


out = Image.new('RGBA', (CELL * (len(PIECES) + len(ICONS)), CELL))
for i, (box, k) in enumerate(PIECES):
    out.paste(short(box, k), (i * CELL, 0))
for i, box in enumerate(ICONS):
    out.paste(sheet.crop(box), ((len(PIECES) + i) * CELL, 0))
out.save(OUT / 'interface.png', optimize=True)

# The title: the first of the four rows of lettering, without its stray dark specks
title = Image.open(HERE / 'title-lettering.png').convert('RGBA').crop((8, 14, 248, 64))
clean = title.copy()
pale = lambda p: p[3] > 200 and min(p[:3]) > 170
for y in range(1, title.height - 1):
    for x in range(1, title.width - 1):
        around = [title.getpixel((x + i, y + j)) for i in (-1, 0, 1) for j in (-1, 0, 1) if i or j]
        if not pale(title.getpixel((x, y))) and sum(map(pale, around)) >= 7:
            clean.putpixel((x, y), next(p for p in around if pale(p)))
clean.save(OUT / 'title.png', optimize=True)
