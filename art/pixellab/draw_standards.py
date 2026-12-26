"""Draws the flags with a known pattern on the cloth of standard-blank.png, so that they are right, and puts the emblems
made with PixelLab on those that have one. u runs along the flag from the pole, v down it, both from 0 to 1."""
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


def saltire(u, v, w, half, edge, field, bar, stars, points=5, r=0.075):
    """A cross from corner to corner on a flag that is `w` long, with a white edge along it and `stars` on it."""
    a, b = u / w, v
    d = min(abs(a - b), abs(a - 1 + b))
    for i in range(1, 4):
        k = 0.5 * i / 3.6
        for x, y in ((0.5 - k, 0.5 - k), (0.5 + k, 0.5 + k), (0.5 - k, 0.5 + k), (0.5 + k, 0.5 - k)):
            if star(u, v, (x * w, y), r):
                return WHITE
    if stars == 13 and star(u, v, (0.5 * w, 0.5), r * 1.1):
        return WHITE
    return bar if d < half else WHITE if d < half + edge else field


SQUARE = 0.625  # as long as it is high


def virginia(u, v):
    """Square: a blue cross from corner to corner, edged with white, with thirteen stars, on red with a white border."""
    if u > SQUARE:
        return None
    return WHITE if min(v, 1 - v, u * ASPECT, (SQUARE - u) * ASPECT) < 0.05 else saltire(u, v, SQUARE, 0.13, 0.05, RED, BLUE, 13)


def tennessee(u, v):
    """The same, but oblong and without a border."""
    return saltire(u, v, 1, 0.12, 0.05, RED, BLUE, 13)


def bragg(u, v):
    """The one that Cassidy made: twelve stars and a yellow border on three sides."""
    if u > SQUARE:
        return None
    return GOLD if min(v, 1 - v, (SQUARE - u) * ASPECT) < 0.09 else saltire(u, v, SQUARE, 0.12, 0.05, RED, BLUE, 12)


def mccown(u, v):
    """A plain white cross from corner to corner on blue."""
    return WHITE if min(abs(u - v), abs(u - 1 + v)) < 0.1 else BLUE


def latin(u, v, field):
    """A white upright cross with a longer foot, nearer the pole."""
    x, y = abs(u - 0.4) * ASPECT, v
    return WHITE if (x < 0.065 and 0.18 < y < 0.84) or (x < 0.22 and 0.33 < y < 0.46) else field


def bowen(u, v):
    return RED if min(v, 1 - v, (1 - u) * ASPECT) < 0.11 else latin(u, v, BLUE)


def cumming(u, v):
    return latin(u, v, RED)


def peninsula(u, v):
    """Magruder's: parted from the upper corner at the pole, red below and white above."""
    return RED if v > u else WHITE


def stainless(u, v):
    """The second national flag of 1863: white, with the battle flag in the corner."""
    if u < 0.42 and v < 0.66:
        return saltire(u / 0.42 * 0.62, v / 0.66, 0.62, 0.13, 0.06, RED, BLUE, 13, r=0.08)
    return WHITE


def cherokee(u, v):
    """The Stars and Bars, with five red stars inside the ring of white ones, for five nations."""
    if u < 0.42 and v < 0.66:
        if any(star(u, v, (0.21 + 0.27 * sin(i * pi / 5.5) / ASPECT, 0.33 + 0.27 * cos(i * pi / 5.5)), 0.05) for i in range(11)):
            return WHITE
        if any(star(u, v, (0.21 + x / ASPECT, 0.33 + y), 0.055) for x, y in ((0, 0), (0.09, 0.09), (-0.09, 0.09), (0.09, -0.09), (-0.09, -0.09))):
            return (226, 60, 50)
        return BLUE
    return WHITE if 0.33 < v < 0.66 else RED


def bars(color):
    return lambda u, v: WHITE if 0.33 < v < 0.67 else color


def swallow(design, deep=0.2):
    """Any design with a swallow's tail cut out of the end."""
    return lambda u, v: None if u > 1 - deep and abs(v - 0.5) < (u - 1 + deep) / deep * 0.5 * 0.62 else design(u, v)


def maltese(u, v, at=(0.42, 0.5), r=0.3):
    x, y = (u - at[0]) * ASPECT, v - at[1]
    a, b = max(abs(x), abs(y)), min(abs(x), abs(y))
    return a < r and b < 0.05 + a * 0.42 and not (a > r * 0.78 and b < (a - r * 0.78) * 0.9)


def stewart(field, cross, edge=None):
    return swallow(lambda u, v: edge if edge and (border(u, v, 0.07)) else cross if maltese(u, v) else field)


def pennant(field, edge, brigade):
    """A brigade's: three-cornered. The first is plain, the second has a stripe at the pole, the third a border all around, and the fourth its corners in the color."""
    def design(u, v):
        inside = (1 - u) / 2 - abs(v - 0.5)
        if inside < 0:
            return None
        if brigade == 2 and u < 0.1:
            return edge
        if brigade == 3 and (u < 0.075 or inside < 0.085):
            return edge
        if brigade == 4 and (u > 0.72 or (u < 0.16 and inside < 0.16)):
            return edge
        return field
    return design


def plain(color):
    return lambda u, v: color


def rounds(u, v):
    """The headquarters of the XV Corps: a quarter in each color of its four divisions."""
    return (RED if v < 0.5 else YELLOW) if u < 0.5 else (WHITE if v < 0.5 else BLUE)


def tennesseans(u, v):
    """Of the Army of the Tennessee: dark blue with a white frame, and red, white and blue inside it."""
    if border(u, v, 0.045):
        return GOLD
    x, y = abs(u - 0.5), abs(v - 0.5)
    if x < 0.33 and y < 0.32:
        if x > 0.3 or y > 0.27:
            return WHITE
        if x < 0.085 and y < 0.13:  # the cartridge box
            return GOLD if y < 0.03 and x < 0.03 else (44, 32, 26)
        return RED if u < 0.4 else WHITE if u < 0.6 else (52, 78, 140)
    return NAVY


def stripes(n):
    """Of the XXI Corps: red, white and blue, with a black star at the pole for each division."""
    at = {0: (), 1: (0.5,), 2: (0.3, 0.7), 3: (0.17, 0.5, 0.83)}[n]
    return lambda u, v: BLACK if any(star(u, v, (0.13, y), 0.13) for y in at) else RED if v < 0.33 else WHITE if v < 0.67 else BLUE


def sheridan(u, v):
    """Red over white, with a star of the other color in each half."""
    if star(u, v, (0.4, 0.25), 0.17):
        return WHITE
    if star(u, v, (0.4, 0.75), 0.17):
        return RED
    return RED if v < 0.5 else WHITE


def guidon(u, v):
    """The Stars and Stripes with a swallow's tail."""
    if u < 0.42 and v < 0.54:
        x, y = (u - 0.21) * ASPECT, v - 0.27
        return WHITE if any((x - r * cos(i * 2 * pi / n)) ** 2 + (y - r * sin(i * 2 * pi / n)) ** 2 < 0.0011 for r, n in ((0.1, 6), (0.21, 11)) for i in range(n)) else BLUE
    return RED if int(v * 13) % 2 == 0 else WHITE


def signal(u, v):
    """The one that signalmen waved: white with a red square."""
    if u > SQUARE:
        return None
    return RED if abs(u - SQUARE / 2) * ASPECT < 0.17 and abs(v - 0.5) < 0.17 else WHITE


def hospital(u, v):
    """Yellow with a green H, from January 1864."""
    x, y = abs(u - 0.5) * ASPECT, abs(v - 0.5)
    return GREEN if y < 0.27 and (0.12 < x < 0.22 or (x < 0.22 and y < 0.05)) else YELLOW


NAVY, YELLOW, GREEN, BLACK = (34, 48, 92), (244, 206, 84), (52, 120, 60), (34, 30, 32)
W, B, R = WHITE, BLUE, RED
DESIGNS = {
    'hardee': hardee, 'polk': polk, 'vandorn': vandorn, 'virginia': virginia, 'tennessee': tennessee, 'bragg': bragg, 'mccown': mccown, 'bowen': bowen,
    'cumming': cumming, 'peninsula': peninsula, 'stainless': stainless, 'cherokee': cherokee, 'missouri': plain(BLUE), 'hood': bars(RED),
    'stewart': stewart(RED, WHITE), 'stewart-division': stewart(BLUE, WHITE), 'stewart-brigade': stewart(WHITE, BLUE, BLUE),
    'potomac': swallow(plain((176, 44, 104))), 'thetennessee': tennesseans, 'sheridan': swallow(sheridan), 'custer': swallow(lambda u, v: RED if v < 0.5 else BLUE),
    'wilson': swallow(lambda u, v: RED if abs(u - 0.4) < 0.24 and 0.2 < v < 0.84 else WHITE), 'guidon': swallow(guidon), 'regiment': plain(NAVY), 'signal': signal, 'hospital': hospital,
    'headquarters': swallow(plain(BLUE)), 'blue': plain(BLUE), 'red': plain(RED), 'yellow': plain(YELLOW), 'rounds': rounds,
    'xxi': stripes(0), 'xxi-1': stripes(1), 'xxi-2': stripes(2), 'xxi-3': stripes(3),
    **{f'white-{n}': pennant(W, B, n) for n in (1, 2, 3, 4)}, **{f'blue-{n}': pennant(B, R, n) for n in (1, 2, 3, 4)}, **{f'third-{n}': pennant(W, R, n) for n in (1, 2, 3, 4)},
}
# a picture on the cloth: which, how high, and where its middle is
EMBLEMS = {'potomac': ('eagle', 45, 57, 47), 'missouri': ('bears', 40, 66, 49), 'custer': ('sabers', 38, 56, 48), 'wilson': ('sabers', 32, 56, 50), 'regiment': ('arms', 46, 66, 50), 'xxi': ('goldeagle', 34, 66, 50, 0.4)}


def paint(design, base):
    """The design on the waving cloth. Whatever is cut away goes, with the old edge, and the new edge gets a line of its own."""
    px = base.load()
    flag = base.copy()
    out = flag.load()
    for x in range(12, 128):
        for y in range(96):
            if x > 12 or 12 < y < 80:
                out[x, y] = (0, 0, 0, 0)
    # the last few columns are only a corner of the cloth, and would be left over beside a cut
    cut = design(1, 0.02) is None or design(0.99, 0.5) is None
    for x, ys in cloth.items():
        if cut and len(ys) < 40:
            continue
        for y in ys:
            color = design((x - 12) / 110, (y - ys[0] + 0.5) / (ys[-1] - ys[0] + 1))
            if color:
                light = min(1, sum(px[x, y][:3]) / 3 / 235)
                out[x, y] = tuple(round(c * light) for c in color) + (255,)
    painted = {(x, y) for x in range(12, 128) for y in range(96) if out[x, y][3]}
    for x, y in {(x + i, y + k) for x, y in painted for i, k in ((-1, 0), (1, 0), (0, 1), (0, -1))} - painted:
        if 12 <= x < 128 and 0 <= y < 96:
            out[x, y] = (30, 24, 26, 255)
    return flag


def emblem(flag, name, high, x, y, light=1.0):
    e = Image.open(here / f'standard-{name}.png').convert('RGBA')
    e = e.crop(e.getbbox())
    if e.height != high:
        e = e.resize((round(e.width * high / e.height), high), Image.NEAREST)
    if light < 1:
        e = Image.merge('RGBA', [c.point(lambda v: round(v * light)) for c in e.split()[:3]] + [e.getchannel('A')])
    flag.alpha_composite(e, (x - e.width // 2, y - e.height // 2))


if __name__ == '__main__':
    blank = Image.open(here / 'standard-blank.png').convert('RGBA')
    px = blank.load()
    cloth = {}
    for x in range(12, 123):
        ys = [y for y in range(96) if px[x, y][3] and min(px[x, y][:3]) > 125 and max(px[x, y][:3]) - min(px[x, y][:3]) < 12]
        if ys:
            cloth[x] = ys
    for name, design in DESIGNS.items():
        flag = paint(design, blank)
        if name in EMBLEMS:
            emblem(flag, *EMBLEMS[name])
        flag.save(here / f'standard-{name}.png', optimize=True)
    # the national flag with the eagle of the Army of the Cumberland on its stripes
    flag = Image.open(here / 'standard-union.png').convert('RGBA').resize((128, 96), Image.NEAREST)
    emblem(flag, 'goldeagle', 40, 78, 55)
    flag.save(here / 'standard-cumberland.png', optimize=True)
