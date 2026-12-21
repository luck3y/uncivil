"""Make src/assets/menu/title.png: MOST UNCIVIL branded into the wooden sign from PixelLab.

The sign (title-sign.png) has a plain stretch of boards between the muskets and the canteen. The letters are
drawn here, pixel by pixel, then put into the boards in one of two ways:
  brand  burned in with a hot iron, like a ranch sign: charred black, browner at the edges, with a scorch
         fading into the wood around them (used)
  carve  cut in: a dark groove, its top and left walls in shadow, and a lit lip below and to the right

The letters come in two kinds:
  iron   even strokes with rounded ends, as a bent branding iron makes them (used)
  slab   a heavy slab serif, like the wood type on 1860s posters

  python build_title.py                                 writes the title as used: branded, iron letters
  python build_title.py preview.png [brand|carve] [iron|slab]   a preview four times the size
"""
from pathlib import Path
import random
import sys
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'menu'
H = 22  # height of a capital


def glyph(width, shapes):
    """A letter as a set of (x, y) pixels, from rectangles and tests."""
    on = set()
    for s in shapes:
        if callable(s):
            on |= {(x, y) for y in range(H) for x in range(width) if s(x + 0.5, y + 0.5)}
        else:
            x0, y0, w, h = s
            on |= {(x, y) for y in range(y0, y0 + h) for x in range(x0, x0 + w)}
    return width, {(x, y) for x, y in on if 0 <= x < width and 0 <= y < H}


def ring(cx, cy, rx, ry, ix, iy):
    """Inside an outer ellipse and outside an inner one."""
    return lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1 and ((x - cx) / ix) ** 2 + ((y - cy) / iy) ** 2 > 1


def slant(x_top, x_bottom, width, top=0, bottom=H):
    """A stroke running from x_top at the top to x_bottom at the bottom."""
    return lambda x, y: top <= y < bottom and 0 <= x - (x_top + (x_bottom - x_top) * (y - top) / (bottom - top)) < width


def both(a, b):
    return lambda x, y: a(x, y) and b(x, y)


O_RING = ring(9, 11, 9, 11, 5, 7.5)
GLYPHS = {
    'I': glyph(10, [(0, 0, 10, 2), (3, 0, 4, H), (0, H - 2, 10, 2)]),
    'L': glyph(15, [(0, 0, 10, 2), (3, 0, 4, H), (0, H - 3, 15, 3), (13, H - 7, 2, 4)]),
    'T': glyph(18, [(0, 0, 18, 3), (0, 3, 2, 3), (16, 3, 2, 3), (7, 0, 4, H), (4, H - 2, 10, 2)]),
    'M': glyph(22, [(0, 0, 6, 2), (16, 0, 6, 2), (0, H - 2, 6, 2), (14, H - 2, 8, 2), (2, 0, 2, H), (16, 0, 4, H),
                    slant(2, 9, 4, 0, H - 3), slant(17, 11, 2, 0, H - 3)]),
    'N': glyph(20, [(0, 0, 6, 2), (13, 0, 7, 2), (0, H - 2, 6, 2), (2, 0, 2, H), (15, 0, 2, H), slant(2, 13.5, 4)]),
    'O': glyph(18, [O_RING]),
    'C': glyph(18, [both(O_RING, lambda x, y: not (x > 11 and 7 < y < 15)), (14, 1, 3, 7), (14, 14, 3, 7)]),
    'U': glyph(20, [(0, 0, 7, 2), (13, 0, 7, 2), (1, 0, 4, 11), (15, 0, 3, 11),
                    both(ring(9.5, 11, 8.5, 11, 4.5, 7.5), lambda x, y: y > 11)]),
    'V': glyph(20, [(0, 0, 8, 2), (13, 0, 7, 2), slant(2, 8, 4), slant(16, 10.5, 2), (8, H - 3, 4, 3)]),
    'S': glyph(17, [both(ring(8.5, 5.5, 8.5, 5.5, 4.5, 2.6), lambda x, y: not (x > 8.5 and y > 5.5)),
                    both(ring(8.5, 16, 8.5, 6, 4.5, 3), lambda x, y: not (x < 8.5 and y < 16)),
                    slant(3, 11, 4, 5, 13), (14, 1, 3, 5), (0, 15, 3, 5)]),
}


# Branding-iron letters: a bent rod, so every stroke is as thick as the rod, with rounded ends. Each letter is a
# set of paths; every pixel within ROD of one is burned.
IH = 24  # height of a capital
ROD = 2.1


def arc(cx, cy, rx, ry, start, end, steps=24):
    """Points along an ellipse, from angle `start` to `end` in degrees, clockwise from the right on screen."""
    from math import cos, radians, sin
    return [(cx + rx * cos(radians(a)), cy + ry * sin(radians(a))) for a in (start + (end - start) * i / steps for i in range(steps + 1))]


def iron(width, paths):
    def dist(px, py, a, b):
        (ax, ay), (bx, by) = a, b
        dx, dy = bx - ax, by - ay
        t = 0 if dx == dy == 0 else max(0, min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
        return ((px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2) ** 0.5
    segments = [(p[i], p[i + 1]) for p in paths for i in range(len(p) - 1)]
    return width, {(x, y) for y in range(IH) for x in range(width) if any(dist(x + 0.5, y + 0.5, a, b) <= ROD for a, b in segments)}


TOP, BOT = 2.5, IH - 2.5
IRON = {
    'M': iron(21, [[(2.5, BOT), (2.5, TOP), (10.5, 15), (18.5, TOP), (18.5, BOT)]]),
    'O': iron(18, [arc(9, IH / 2, 6.5, 9.5, 0, 360, 40)]),
    'S': iron(17, [arc(8.5, 7.2, 6, 4.7, -20, -270) + arc(8.5, 16.8, 6, 4.7, -90, 160)]),
    'T': iron(18, [[(2.5, TOP), (15.5, TOP)], [(9, TOP), (9, BOT)]]),
    'U': iron(18, [[(3, TOP), (3, 14)] + arc(9, 14, 6, 7.5, 180, 0) + [(15, TOP)]]),
    'N': iron(18, [[(3, BOT), (3, TOP), (15, BOT), (15, TOP)]]),
    'C': iron(17, [arc(9.5, IH / 2, 6.5, 9.5, -50, -310, 32)]),
    'I': iron(7, [[(3.5, TOP), (3.5, BOT)]]),
    'V': iron(18, [[(2.5, TOP), (9, BOT), (15.5, TOP)]]),
    'L': iron(15, [[(3, TOP), (3, BOT), (13, BOT)]]),
}
FONTS = {'iron': (IRON, IH), 'slab': (GLYPHS, H)}


def word(text, gap=2, font='iron'):
    """The pixels of a word, and its width."""
    on, x = set(), 0
    glyphs = FONTS[font][0]
    for ch in text:
        w, px = glyphs[ch]
        on |= {(x + gx, gy) for gx, gy in px}
        x += w + gap
    return x - gap, on


def carve(sign, pixels, ox, oy):
    """Cut the letters into the boards, lit from the top left."""
    groove, shadow, lip = (66, 44, 26, 255), (34, 24, 15, 255), (232, 200, 150, 255)
    cut = {(ox + x, oy + y) for x, y in pixels}
    for x, y in cut:
        sign.putpixel((x, y), shadow if (x - 1, y) not in cut or (x, y - 1) not in cut else groove)
    for x, y in cut:
        for nx, ny in ((x + 1, y), (x, y + 1)):
            if (nx, ny) not in cut and sign.getpixel((nx, ny))[3]:
                sign.putpixel((nx, ny), lip)


def mix(a, b, t):
    """Colour a moved a share t of the way to colour b."""
    return tuple(round(a[i] + (b[i] - a[i]) * t) for i in range(3)) + (a[3],)


def brand(sign, pixels, ox, oy):
    """Burn the letters in: charred in the middle of each stroke, browner at its edges, scorched around it."""
    char, burnt, scorch = (24, 15, 9), (64, 34, 16), (58, 30, 12)
    rng = random.Random(1861)  # the same uneven burn every time
    cut = {(ox + x, oy + y) for x, y in pixels}
    near = lambda x, y, r: any((x + dx, y + dy) in cut for dx in range(-r, r + 1) for dy in range(-r, r + 1) if abs(dx) + abs(dy) <= r)
    edge = {p for p in cut if not all((p[0] + dx, p[1] + dy) in cut for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))}
    # the scorch first, onto the wood around the letters: darkest right beside them
    for x in range(sign.width):
        for y in range(sign.height):
            px = sign.getpixel((x, y))
            if (x, y) in cut or not px[3]:
                continue
            if near(x, y, 1):
                sign.putpixel((x, y), mix(px, scorch, 0.4 + rng.random() * 0.15))
            elif near(x, y, 2) and rng.random() < 0.45:
                sign.putpixel((x, y), mix(px, scorch, 0.15 + rng.random() * 0.1))
    for p in cut:
        sign.putpixel(p, burnt + (255,) if p in edge and rng.random() < 0.8 else char + (255,))


def build(style='brand', font='iron'):
    sign = Image.open(HERE / 'title-sign.png').convert('RGBA')
    sign = sign.crop(sign.getbbox())
    # the plain boards between the muskets and the canteen, in the cropped sign
    left, right, top, bottom = 68, 202, 19, 81
    # a brand needs room between letters, or the scorch runs them together
    spacing = 3 if style == 'brand' else 2
    lines = [word('MOST', spacing, font), word('UNCIVIL', spacing, font)]
    h = FONTS[font][1]
    gap = 5
    y = top + (bottom - top - (2 * h + gap)) // 2
    for w, px in lines:
        (carve if style == 'carve' else brand)(sign, px, left + (right - left - w) // 2, y)
        y += h + gap
    return sign


if __name__ == '__main__':
    out = build(*sys.argv[2:4]) if len(sys.argv) > 2 else build()
    if len(sys.argv) > 1:  # a preview, four times the size
        out.resize((out.width * 4, out.height * 4), Image.NEAREST).save(sys.argv[1])
    else:
        out.save(OUT / 'title.png', optimize=True)
