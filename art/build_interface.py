"""Makes the art of the interface: the pieces of buttons, panels, scrollbars and tabs, drawn here, and the main menu's
two generals and stripes, cut out of the picture that was chosen for it (menu-mockups).

Run from the project's root: python art/build_interface.py [folder for the results, if not src/assets/menu]
"""
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

OUT = Path(sys.argv[1] if len(sys.argv) > 1 else 'src/assets/menu')
FROM = Path('art/pixellab/menu-mockups/art')
NAVY, CREAM, GOLD = '#101c44', '#fffdf0', '#ffd21f'
rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)] + [255], 'uint8')


def blank(w, h):
    return np.zeros((h, w, 4), 'uint8')


def rounded(a, x, y, w, h, r, color):
    """A rectangle with round corners, in whole pixels."""
    yy, xx = np.mgrid[0:h, 0:w]
    dx = np.maximum(np.maximum(r - 0.5 - xx, xx - (w - r - 0.5)), 0)
    dy = np.maximum(np.maximum(r - 0.5 - yy, yy - (h - r - 0.5)), 0)
    a[y:y + h, x:x + w][dx * dx + dy * dy <= r * r] = rgb(color)


def plate(size, layers, r):
    """A square of `size`, of layers from the outside in: how far in each starts, and its color."""
    a = blank(size, size)
    for inset, color in layers:
        rounded(a, inset, inset, size - 2 * inset, size - 2 * inset, max(1, r - inset), color)
    return a


def lip(a, size, inset, color, high):
    """The lower edge of a button in a darker shade."""
    row = a[size - inset - high:size - inset]
    row[(row[..., :3] != rgb(NAVY)[:3]).any(axis=2) & (row[..., 3] > 0)] = rgb(color)
    return a


def interface():
    sheet = blank(624, 48)
    pieces = [plate(44, [(0, NAVY), (4, CREAM)], 8)]
    for face, shade in [(CREAM, '#d5dcf2'), ('#fff0a0', '#ffd21f'), ('#c3c8d6', '#a5abbd'), ('#2f4f9e', '#223b7c'), ('#2f6fe0', '#2152b4'), ('#e8432f', '#b82a1c'), (GOLD, '#f0a818')]:
        pieces.append(lip(plate(32, [(0, NAVY), (3, face)], 7), 32, 3, shade, 4))
    pieces.append(plate(44, [(0, NAVY), (3, '#3f86ee'), (8, NAVY), (11, CREAM)], 10))
    pieces.append(plate(24, [(0, NAVY), (2, CREAM)], 5))
    for i, p in enumerate(pieces):
        sheet[:p.shape[0], i * 48:i * 48 + p.shape[1]] = p
    # a box to tick, the same with its tick, and a knob
    for i in (10, 11):
        rounded(sheet, i * 48, 0, 28, 28, 6, NAVY)
        rounded(sheet, i * 48 + 3, 3, 22, 22, 3, CREAM)
    tick = [(6, 14), (7, 15), (8, 16), (9, 17), (10, 18), (11, 19), (12, 18), (13, 16), (14, 14), (15, 12), (16, 11), (17, 9), (18, 8), (19, 7), (20, 6), (21, 5)]
    for x, y in tick:
        sheet[y - 3:y + 2, 11 * 48 + x:11 * 48 + x + 2] = rgb('#2152b4')
    rounded(sheet, 12 * 48, 0, 21, 21, 10, NAVY)
    rounded(sheet, 12 * 48 + 3, 3, 15, 15, 7, GOLD)
    return sheet


def scrollbar():
    a = blank(144, 144)
    for i, (down, pressed) in enumerate([(0, 0), (0, 1), (1, 0), (1, 1)]):
        top = i * 36
        b = lip(plate(36, [(0, NAVY), (3, GOLD if pressed else CREAM)], 7), 36, 3, '#f0a818' if pressed else '#d5dcf2', 4)
        for k in range(8):
            y = 11 + k if not down else 20 - k
            b[y, 17 - k:19 + k] = rgb(NAVY)
        a[top:top + 36, :36] = b
    rounded(a, 36 + 9, 0, 18, 78, 8, NAVY)
    rounded(a, 36 + 12, 3, 12, 72, 5, '#bccbf0')
    rounded(a, 72 + 3, 0, 30, 55, 7, NAVY)
    rounded(a, 72 + 6, 3, 24, 49, 4, GOLD)
    a[3:52, 72 + 26:72 + 30] = np.where(a[3:52, 72 + 26:72 + 30, 3:] > 0, rgb('#f0a818'), 0)
    for y in (7, 13, 19):
        a[y:y + 3, 108 + 11:108 + 25] = rgb(NAVY)
    return a


def slider():
    a = blank(76, 31)
    rounded(a, 0, 4, 48, 16, 8, NAVY)
    rounded(a, 3, 7, 42, 10, 5, '#bccbf0')
    rounded(a, 48 + 1, 2, 26, 27, 9, NAVY)
    rounded(a, 48 + 4, 5, 20, 21, 6, GOLD)
    a[21:26, 52:72] = np.where((a[21:26, 52:72, :3] == rgb(GOLD)[:3]).all(axis=2, keepdims=True), rgb('#f0a818'), a[21:26, 52:72])
    return a


def tabs():
    a = blank(128, 80)
    for i, (face, edge) in enumerate([(CREAM, '#ffffff'), ('#a9bdec', '#c3d2f5')]):
        for y in range(40):
            # it leans as the buttons do
            left, right = (40 - y) // 5, 119 + (40 - y) // 5
            if y < 3:
                left, right = left + 3 - y, right - 3 + y
            row = a[i * 40 + y]
            row[left:right] = rgb(NAVY)
            if y >= 3:
                row[left + 3:right - 3] = rgb(edge if y < 5 else face)
    return a


def cut_out():
    """The generals without the stripes, which are everything that can be reached from the edges without crossing their dark outline."""
    a = np.array(Image.open(FROM / 'commanders.png').convert('RGB')).astype(int)
    h, w, _ = a.shape
    strong = (a.max(axis=2) - a.min(axis=2) > 95) & (a.max(axis=2) > 125)
    seen = np.zeros((h, w), bool)
    todo = deque()
    for x in range(w):
        todo.append((0, x))
    for y in range(h):
        todo.append((y, 0))
    todo.extend([(y, w - 1) for y in range(90)] + [(h - 1, x) for x in range(150)] + [(230, 327), (225, w - 1)])
    while todo:
        y, x = todo.popleft()
        if not (0 <= y < h and 0 <= x < w) or seen[y, x] or not strong[y, x]:
            continue
        seen[y, x] = True
        todo.extend([(y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)])
    # specks of the stripes' edges are left: only the largest piece is people
    best, done = np.zeros((h, w), bool), seen.copy()
    for start in zip(*np.nonzero(~seen)):
        if done[start]:
            continue
        piece, todo = [], [start]
        done[start] = True
        while todo:
            y, x = todo.pop()
            piece.append((y, x))
            for y2, x2 in ((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)):
                if 0 <= y2 < h and 0 <= x2 < w and not done[y2, x2]:
                    done[y2, x2] = True
                    todo.append((y2, x2))
        if len(piece) > best.sum():
            best[:] = False
            best[tuple(np.array(piece).T)] = True
    return a, best


def stripes(colors, w=320, h=180, wide=34):
    """Stripes that rise to the right, as in that picture; the colors go from the upper left to the lower right."""
    yy, xx = np.mgrid[0:h, 0:w]
    band = (xx + yy) // wide
    return np.stack([rgb(c) for c in colors])[np.minimum(band, len(colors) - 1)]


def save(a, name):
    Image.fromarray(a.astype('uint8')).save(OUT / name, optimize=True)


if __name__ == '__main__':
    save(interface(), 'interface.png')
    save(scrollbar(), 'scrollbar.png')
    save(slider(), 'slider.png')
    save(tabs(), 'tabs.png')
    a, there = cut_out()
    people = np.dstack([np.where(there[..., None], a, 0), np.where(there, 255, 0)])
    ys, xs = np.nonzero(there)
    people = people[ys.min():, xs.min():]
    save(people, 'generals.png')
    save(np.array(Image.open(FROM / 'l-cartoon.png').convert('RGBA')), 'logo.png')
    # the menu's own, and a quiet one for behind the other screens
    BLUE = ['#58c1f2', '#1590df', '#58c1f2', '#0a3c86', '#58c1f2', '#0a3c86', '#58c1f2']
    save(stripes(BLUE + ['#e03423', '#f5582f', '#e03423', '#f79430', '#f5582f', '#e03423', '#f79430', '#e03423', '#f79430', '#f79430']), 'stripes.png')
    QUIET = ['#2a83d6', '#2476c6'] * 5
    save(stripes(QUIET + ['#d9402c', '#e8562f', '#d9402c', '#e8562f', '#f08a2e'], wide=34), 'backdrop.png')
