"""Draws the flags with a known pattern on the cloth of standard-blank.png, so that they are right: standard-hardee.png,
standard-polk.png, standard-vandorn.png and, with the eagle of standard-eagle.png, standard-potomac.png. u runs along the flag from the pole, v down it, both from 0 to 1."""
from math import cos, pi, sin
from pathlib import Path
from PIL import Image

here = Path(__file__).parent
BLUE, RED, WHITE, GOLD = (52, 78, 140), (186, 48, 42), (255, 255, 252), (236, 186, 60)
ASPECT = 1.6  # the flag's length for its height


def near(u, v, at, r):
    return ((u - at[0]) * ASPECT) ** 2 + (v - at[1]) ** 2 < r * r


def star(u, v, at, r):
    x, y = (u - at[0]) * ASPECT, v - at[1]
    points = [((r if i % 2 == 0 else r * 0.45) * sin(i * pi / 5), -(r if i % 2 == 0 else r * 0.45) * cos(i * pi / 5)) for i in range(10)]
    inside = False
    for (ax, ay), (bx, by) in zip(points, points[1:] + points[:1]):
        if (ay > y) != (by > y) and x < (bx - ax) * (y - ay) / (by - ay) + ax:
            inside = not inside
    return inside


def border(u, v, w):
    return min(v, 1 - v, u * ASPECT, (1 - u) * ASPECT) < w


def hardee(u, v):
    """A white moon on blue, with a white border."""
    return WHITE if border(u, v, 0.09) or near(u, v, (0.5, 0.5), 0.23) else BLUE


def polk(u, v):
    """An upright red cross edged with white on blue, with eleven white stars on it."""
    x, y = abs(u - 0.5) * ASPECT, abs(v - 0.5)
    stars = [(0.5, 0.5)] + [(0.5, a) for a in (0.1, 0.3, 0.7, 0.9)] + [(a, 0.5) for a in (0.08, 0.22, 0.36, 0.64, 0.78, 0.92)]
    if any(star(u, v, at, 0.1) for at in stars):
        return WHITE
    return RED if min(x, y) < 0.12 else WHITE if min(x, y) < 0.17 else BLUE


def vandorn(u, v):
    """A white crescent and thirteen white stars on red, with a yellow border."""
    if border(u, v, 0.07):
        return GOLD
    if near(u, v, (0.17, 0.28), 0.14) and not near(u, v, (0.2, 0.25), 0.115):
        return WHITE
    rows = [(0.24, (0.42, 0.6, 0.78)), (0.42, (0.33, 0.51, 0.69, 0.87)), (0.6, (0.24, 0.42, 0.6, 0.78)), (0.78, (0.42, 0.68))]
    return WHITE if any(star(u, v, (x, y), 0.085) for y, xs in rows for x in xs) else RED


def potomac(u, v):
    """Solferino, a purplish red, and swallow-tailed: None is where the cloth is cut away."""
    return None if u > 0.8 and abs(v - 0.5) < (u - 0.8) * 1.5 else (176, 44, 104)


blank = Image.open(here / 'standard-blank.png').convert('RGBA')
px = blank.load()
cloth = {x: [y for y in range(96) if px[x, y][3] and min(px[x, y][:3]) > 125 and max(px[x, y][:3]) - min(px[x, y][:3]) < 12] for x in range(12, 123)}
for name, design in (('hardee', hardee), ('polk', polk), ('vandorn', vandorn), ('potomac', potomac)):
    flag = blank.copy()
    out = flag.load()
    for x, ys in cloth.items():
        for y in ys:
            light = min(1, sum(px[x, y][:3]) / 3 / 235)
            color = design((x - 12) / 110, (y - ys[0] + 0.5) / (ys[-1] - ys[0] + 1))
            out[x, y] = tuple(round(c * light) for c in color) + (255,) if color else (0, 0, 0, 0)
    if name == 'potomac':
        # the edge of the cut, and no line left where the end of the cloth was
        for x in range(99, 124):
            for y in range(30, 72):
                if x > 120 and out[x, y][3] or out[x, y][3] and max(out[x, y][:3]) < 90 and all(out[x + i, y + k][3] == 0 or max(out[x + i, y + k][:3]) < 90 for i, k in ((-1, 0), (0, 1), (0, -1))):
                    out[x, y] = (0, 0, 0, 0)
        for x, y in [(x, y) for x in range(96, 122) for y in range(24, 80) if out[x, y][3] == 0 and any(out[x + i, y + k][0] > 90 for i, k in ((-1, 0), (0, 1), (0, -1)))]:
            out[x, y] = (40, 14, 28, 255)
        eagle = Image.open(here / 'standard-eagle.png').convert('RGBA')
        eagle = eagle.crop(eagle.getbbox())
        flag.alpha_composite(eagle, (57 - eagle.width // 2, 47 - eagle.height // 2))
    flag.save(here / f'standard-{name}.png', optimize=True)
