"""
Find the figures on a PixelLab sheet whose rows don't sit on the 32-pixel grid.

PixelLab often draws an 8x8 sheet with each row a few pixels up or down from its cell, and some figures (flags,
raised sabers) taller than a cell. The columns do line up. So each column is searched for separate shapes; shapes
whose heights overlap belong to one figure (a gunner beside his gun, a flag beside its bearer), and the figures are
numbered from the top. figure(sheet, col, row) gives one of them, standing on the same baseline as the soldiers cut
from the grid.
"""
import numpy as np
from PIL import Image


def _shapes(solid):
    """Every 8-connected shape: (pixels, left, top, right, bottom)."""
    h, w = solid.shape
    seen = np.zeros_like(solid)
    out = []
    for y in range(h):
        for x in range(w):
            if solid[y, x] and not seen[y, x]:
                seen[y, x] = True
                todo, pts = [(y, x)], []
                while todo:
                    cy, cx = todo.pop()
                    pts.append((cy, cx))
                    for ny in (cy - 1, cy, cy + 1):
                        for nx in (cx - 1, cx, cx + 1):
                            if 0 <= ny < h and 0 <= nx < w and solid[ny, nx] and not seen[ny, nx]:
                                seen[ny, nx] = True
                                todo.append((ny, nx))
                ys = [p[0] for p in pts]
                xs = [p[1] for p in pts]
                out.append((pts, min(xs), min(ys), max(xs), max(ys)))
    return out


_cache = {}


def figures(sheet):
    """{column (from 1): [figure, ...] from the top}, each figure a list of shapes."""
    key = id(sheet)
    if key in _cache:
        return _cache[key]
    solid = np.array(sheet)[..., 3] > 0
    columns = {}
    for s in _shapes(solid):
        if len(s[0]) < 4:
            continue  # a speck
        col = (s[1] + s[3]) // 2 // 32 + 1
        columns.setdefault(col, []).append(s)
    result = {}
    for col, shapes in columns.items():
        shapes.sort(key=lambda s: s[2])
        groups = []
        for s in shapes:
            # a shape that overlaps the last figure's height by more than a few pixels is part of it
            if groups and s[2] < groups[-1]['bottom'] - 3:
                groups[-1]['shapes'].append(s)
                groups[-1]['bottom'] = max(groups[-1]['bottom'], s[4])
            else:
                groups.append({'shapes': [s], 'bottom': s[4]})
        result[col] = [g['shapes'] for g in groups]
    _cache[key] = result
    return result


def figure(sheet, col, row, feet=30):
    """The figure at column `col`, row `row` (from 1) as a 32x32 image, its lowest pixel on row `feet`.
    A figure too tall for that loses the top of whatever reaches highest (a flagpole's tip, a saber's point)."""
    shapes = figures(sheet)[col][row - 1]
    left = min(s[1] for s in shapes)
    top = min(s[2] for s in shapes)
    right = max(s[3] for s in shapes)
    bottom = max(s[4] for s in shapes)
    src = sheet.load()
    part = Image.new('RGBA', (right - left + 1, bottom - top + 1))
    dst = part.load()
    for s in shapes:
        for y, x in s[0]:
            dst[x - left, y - top] = src[x, y]
    out = Image.new('RGBA', (32, 32))
    x = min(max(left - (col - 1) * 32, 0), max(0, 32 - part.width))
    base = min(31, max(feet, part.height - 1))
    out.alpha_composite(part, (x, base + 1 - part.height) if part.height <= base + 1 else (x, 0),
                        (0, 0) if part.height <= base + 1 else (0, part.height - base - 1))
    return out
