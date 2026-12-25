"""Cut the map tiles out of the PixelLab sheets: python art/pixellab/build_terrain.py (needs Pillow).

Writes src/assets/tiles/terrain.png, 32x32 tiles, 8 to a row, in the order of TILES. The sheets are
mended on the way: dark lines along tile edges go, and pieces that stop short of the edge are drawn out to it.
"""
import random
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
S = 32
GROUND, WATER, THINGS, WORKS, SNOW, SEA, CLIFF, GRASS, GRASS2 = (Image.open(HERE / f'{n}-sheet.png').convert('RGBA') for n in ('ground', 'water', 'terrain', 'works', 'snow', 'sea', 'cliff', 'grass', 'grass-2'))


def cut(sheet, col, row):
    return sheet.crop(((col - 1) * S, (row - 1) * S, col * S, row * S))


def mend(t):
    """Replace a dark line along the right or lower edge by the pixels beside it."""
    p = t.load()
    dark = lambda q: q[3] > 128 and q[0] + q[1] + q[2] < 90
    solid = lambda qs: [q for q in qs if q[3] > 128]
    col = solid([p[S - 1, y] for y in range(S)])
    if col and sum(map(dark, col)) > len(col) * 0.6:
        for y in range(S):
            p[S - 1, y] = p[S - 2, y]
    row = solid([p[x, S - 1] for x in range(S)])
    if row and sum(map(dark, row)) > len(row) * 0.6:
        for x in range(S):
            p[x, S - 1] = p[x, S - 2]
    return t


def stretch(t, sides='NESW', margin=2, dx=0, dy=0):
    """Shift a piece, then draw its ends out to the edges of the tile."""
    out = Image.new('RGBA', (S, S))
    out.paste(t, (dx, dy))
    p = out.load()
    for k in range(S):
        for i in range(margin):
            if 'W' in sides and dx >= 0: p[i + dx if dx + i < S else i, k] = p[margin + dx, k]
            if 'N' in sides and dy >= 0: p[k, i + dy if dy + i < S else i] = p[k, margin + dy]
            if 'E' in sides: p[S - 1 - i, k] = p[min(S - 1, S - 1 - margin + min(dx, 0)), k] if dx >= 0 else p[S - 1 - margin + dx, k]
            if 'S' in sides: p[k, S - 1 - i] = p[k, S - 1 - margin] if dy >= 0 else p[k, S - 1 - margin + dy]
    return out


def turn(t, quarters):
    """Turn clockwise."""
    return t.rotate(-90 * quarters)


def bed_only(t):
    """A railroad bed with ties but no rails: paint each rail with the pixels next to it."""
    p = t.load()
    for y in range(S):
        xs = [x for x in range(S) if p[x, y][3] > 128]
        if not xs:
            continue
        for x in range(10, 22):
            p[x, y] = p[16, y]
    return t


def deck(t):
    """Only the bridge itself, without the creek and the road at its ends."""
    p = t.load()
    for y in range(S):
        for x in range(S):
            if y < 7 or y > 24 or x < 6 or x > 25:
                p[x, y] = (0, 0, 0, 0)
    return t


def snowfield(t):
    """Snowy ground, filled out to the edges of the tile."""
    out = Image.new('RGBA', (S, S), (232, 246, 252, 255))
    out.paste(t, (0, 0), t)
    return out.point([int(v * k) for k in (0.94, 0.955, 0.97) for v in range(256)] + list(range(256)))


def calm(t):
    """Open sea in the blue of the creeks, with softer dark ripples."""
    new = {(54, 110, 161): (58, 116, 174), (32, 74, 115): (44, 93, 148)}
    t.putdata([new.get(q[:3], q[:3]) + (q[3],) for q in t.getdata()])
    return t


def across(sheet, col, row, dy=0):
    """A wharf from west to east, moved to the middle of its tile and turned to run north-south."""
    out = Image.new('RGBA', (S, S))
    out.paste(cut(sheet, col, row), (0, dy))
    return turn(out, 1)


# The green under everything, SUMMER_SET in src/ui/mapart.ts; the grass tiles lie on top of it
GREEN = (112, 140, 53)
BIG = 64  # the cells of the grass sheet are twice the usual size


def soften(t, k):
    """Bring the colors nearer to the green around them, so that they don't distract from the soldiers."""
    t.putdata([tuple(round(g + (v - g) * k) for v, g in zip(q[:3], GREEN)) + (q[3],) for q in t.getdata()])
    return t


def big(col, row):
    return GRASS.crop(((col - 1) * BIG, (row - 1) * BIG, col * BIG, row * BIG))


def pieces(col, row, gap=2, most=22):
    """Each tuft, flower or stone in a cell of the grass sheet by itself. `gap`: pixels this near belong together."""
    cell = big(col, row)
    p = cell.load()
    left = {(x, y) for y in range(BIG) for x in range(BIG) if p[x, y][3] > 128}
    out = []
    while left:
        todo = [min(left)]
        left.discard(todo[0])
        found = []
        while todo:
            x, y = todo.pop()
            found.append((x, y))
            for near in [(x + i, y + j) for i in range(-gap, gap + 1) for j in range(-gap, gap + 1)]:
                if near in left:
                    left.discard(near)
                    todo.append(near)
        x0, y0 = min(x for x, _ in found), min(y for _, y in found)
        w, h = max(x for x, _ in found) - x0 + 1, max(y for _, y in found) - y0 + 1
        if w > most or h > most or len(found) < 4:
            continue
        one = Image.new('RGBA', (w, h))
        for x, y in found:
            one.putpixel((x - x0, y - y0), p[x, y])
        out.append(one)
    return out


TUFTS = [soften(t, 0.7) for c in range(1, 5) for t in pieces(c, 2)]
FLOWERS = [soften(t, 0.85) for t in pieces(3, 4)]
STONES = [soften(t, 0.8) for t in pieces(2, 4)]


def meadow(seed, *things):
    """A see-through tile with these things scattered on it, apart from each other."""
    rnd = random.Random(seed)
    out = Image.new('RGBA', (S, S))
    taken = []
    for kind in things:
        t = rnd.choice(kind)
        for _ in range(60):
            x, y = rnd.randint(1, S - 1 - t.width), rnd.randint(1, S - 1 - t.height)
            if all(x > a + w + 2 or a > x + t.width + 2 or y > b + h + 2 or b > y + t.height + 2 for a, b, w, h in taken):
                taken.append((x, y, t.width, t.height))
                out.alpha_composite(t, (x, y))
                break
    return out


def patch(col, row, k):
    """A soft patch of ground two tiles wide, as four tiles: top left, top right, bottom left, bottom right."""
    t = big(col, row)
    t.putdata([q if q[3] > 128 and q[:3] != GREEN else (0, 0, 0, 0) for q in t.getdata()])
    soften(t, k)
    return [t.crop((x, y, x + S, y + S)) for y in (0, S) for x in (0, S)]


def green_shore(t):
    """The last bits of grass on the beach, in the green of the maps."""
    t.putdata([GREEN + (q[3],) if q[1] > q[0] and q[1] > q[2] + 40 else q for q in t.getdata()])
    return t


TILES = (
    [meadow(n, *[TUFTS] * n) for n in (1, 2, 2, 3, 3)] + [meadow(6, FLOWERS, FLOWERS, TUFTS), meadow(7, TUFTS), meadow(8, STONES, TUFTS)]
    # Dirt road: north-south, south-east corner, north-east-south junction, crossing, end open to the south
    + [mend(cut(GROUND, 1, 3)), mend(cut(GROUND, 3, 3)), stretch(mend(cut(GROUND, 1, 4)), 'E', 1), stretch(mend(cut(GROUND, 3, 4)), 'E', 1), mend(cut(GROUND, 4, 4))]
    # Sunken lane, the same shapes
    + [mend(cut(GROUND, 1, 7)), turn(mend(cut(GROUND, 3, 7)), 2), turn(mend(cut(GROUND, 8, 7)), 1), mend(cut(GROUND, 7, 7)), turn(mend(cut(GROUND, 4, 7)), 1)]
    # Creek: north-south, south-east corner, junction
    + [stretch(cut(WATER, 1, 4), 'NS'), None, stretch(cut(WATER, 7, 4), 'NES')]
    # Railroad: north-south, south-east corner, and an unfinished one
    + [stretch(cut(WATER, 1, 6), 'NS'), turn(stretch(cut(WATER, 3, 6), 'NW'), 2), bed_only(stretch(cut(WATER, 1, 7), 'NS'))]
    # Bridges for a road from west to east: wood, stone
    + [deck(cut(WATER, 3, 5)), cut(WATER, 5, 5)]
    # Hills, summer woods, autumn woods, winter woods
    + [cut(THINGS, 1, 1), cut(THINGS, 2, 1)]
    + [cut(THINGS, 1, 6), cut(THINGS, 2, 6), cut(THINGS, 3, 6), cut(THINGS, 6, 6), cut(THINGS, 4, 6)]
    # Farms, town houses, the place to be taken
    + [cut(THINGS, 2, 5), cut(THINGS, 1, 5), cut(THINGS, 1, 7), cut(THINGS, 2, 7), cut(THINGS, 3, 7), cut(THINGS, 4, 7)]
    # Trench from west to east, a short trench
    + [stretch(cut(WORKS, 1, 7), 'EW', 1), cut(WORKS, 3, 7)]
    # The same under snow: ground, pines, bare trees, hills, farms, town houses,
    # the place to be taken, trench, short trench, ground without a mark on it
    + [snowfield(cut(SNOW, c, 1)) for c in range(5, 9)]
    + [cut(SNOW, c, 3) for c in (2, 4, 6)] + [cut(SNOW, c, 4) for c in (3, 4, 8)]
    + [cut(SNOW, c, 5) for c in (4, 5, 7)]
    + [cut(SNOW, c, 6) for c in (1, 3, 7)] + [cut(SNOW, c, 7) for c in (1, 3, 7)] + [cut(SNOW, 8, 7)]
    + [stretch(cut(SNOW, 3, 8), 'EW', 1), cut(SNOW, 3, 8), snowfield(Image.new('RGBA', (S, S)))]
    # Open sea, a beach from west to east (the sea above it), torpedoes
    + [calm(cut(SEA, c, 1)) for c in range(1, 9)] + [green_shore(cut(SEA, c, 3)) for c in range(1, 5)] + [cut(SEA, c, 6) for c in range(1, 4)]
    # Wharf north-south, the same torn up, railroad trestle west-east, lighthouse, cotton bales
    + [across(SEA, 1, 5, 2), across(SEA, 3, 5, 2), cut(SEA, 5, 5), cut(SEA, 1, 8), cut(SEA, 7, 5)]
)
# The creek's corner sits off the middle of its tile
corner = cut(WATER, 4, 4)
moved = Image.new('RGBA', (S, S))
moved.paste(corner, (-6, 4))
TILES[19] = turn(moved, 3)


def cliff(top, foot, cols=(0, 1, 2, 3), flip=False):
    """Four tiles of a strip of cliff that join, its foot on their lowest row. No grass at the foot, which stands in
    water, and no foam at the top. `flip`: the sheet has the water above it."""
    out = []
    for c in cols:
        face = CLIFF.crop((c * S, top, (c + 1) * S, foot + 1))
        if flip:
            face = face.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        t = Image.new('RGBA', (S, S))
        t.paste(face, (0, S - face.height))
        p = t.load()
        if not flip and top < 200:  # not the snow
            for y in range(S - face.height, S - face.height + 6):
                for x in range(S):
                    if min(p[x, y][:3]) > 200:
                        p[x, y] = (0, 0, 0, 0)
        for y in range(S - 8, S):
            for x in range(S):
                r, g, b, a = p[x, y]
                if g > r and g > b:
                    p[x, y] = (0, 0, 0, 0)
        out.append(t)
    return out


# Rock, clay, boulders and rock in snow, the land above and the water below
TILES += cliff(41, 62) + cliff(75, 93) + cliff(14, 30, flip=True) + cliff(236, 255, (0, 1, 2, 1))

# More grass, then patches two tiles wide: two light, one dark, one of bare earth, each over two rows
TILES += [meadow(20 + n, *[TUFTS] * n) for n in (1, 1, 2, 2, 3, 4)] + [meadow(30, FLOWERS, FLOWERS, FLOWERS), meadow(31, FLOWERS, TUFTS, TUFTS), meadow(32, STONES, TUFTS, TUFTS), Image.new('RGBA', (S, S)), meadow(34, TUFTS, TUFTS, TUFTS), meadow(35, TUFTS, TUFTS)]
PATCHES = [patch(3, 1, 0.4), patch(2, 1, 0.4), patch(4, 1, 0.55), patch(1, 4, 0.6)]
TILES += [t for p in PATCHES for t in p[:2]] + [t for p in PATCHES for t in p[2:]]
# Whole tiles of the second grass sheet: tufts, longer grass, flowers, pebbles, dry blades, a bare spot
TILES += [soften(cut(GRASS2, c, 2), 0.7) for c in range(2, 9)] + [soften(cut(GRASS2, 1, 3), 0.6)]
TILES += [soften(cut(GRASS2, c, 4), 0.7) for c in (1, 3, 5, 7)] + [soften(cut(GRASS2, 4, 5), 0.8), soften(cut(GRASS2, 1, 6), 0.6), soften(cut(GRASS2, 4, 6), 0.6), soften(cut(GRASS2, 1, 5), 0.6)]


def off_slab(img):
    """The burnt trees without the slab they were drawn on: its rim goes, and its top becomes a ragged patch of ash."""
    out = img.copy()
    p = out.load()
    for x in range(S):
        ys = [y for y in range(S) if p[x, y][3]]
        for y in ys[::-1]:
            if sum(p[x, y][:3]) > 330:
                break
            if y < 18:
                break
            p[x, y] = (0, 0, 0, 0)  # the rim
    for y in range(S):
        for x in range(S):
            r, g, b, a = p[x, y]
            if a and r > g * 1.3:  # an ember
                p[x, y] = r, g, b, a = 92, 84, 78, 255
            if a and r + g + b > 330:
                edge = any(not (0 <= x + i < S and 0 <= y + j < S and p[x + i, y + j][3]) for i, j in ((1, 0), (-1, 0), (0, 1)))
                p[x, y] = (0, 0, 0, 0) if edge and (x * 7 + y * 3) % 3 else (92, 84, 78, 255) if (x * 5 + y * 11) % 7 < 2 else (112, 104, 94, 255)
    return out


# Woods and houses that have burnt down, each from a picture of its own
TILES += [off_slab(Image.open(HERE / 'burnt-woods.png').convert('RGBA')), Image.open(HERE / 'burnt-house.png').convert('RGBA')]


def dry(img, ramp):
    """The same trees with last year's leaves: every green takes a brown from the ramp, from dark to light."""
    out = img.copy()
    p = out.load()
    for y in range(S):
        for x in range(S):
            r, g, b, a = p[x, y]
            if not a or g < r or g < b or g < 38:  # trunks and outlines stay
                continue
            t = min(1, max(0, (g - 38) / 100)) * (len(ramp) - 1)
            i = min(int(t), len(ramp) - 2)
            p[x, y] = tuple(round(ramp[i][k] + (ramp[i + 1][k] - ramp[i][k]) * (t - i)) for k in range(3)) + (a,)
    return out


# Dry woods, for the battles where fire runs through them: the oaks, the scattered trees and the pines of summer in browns
OAK, MIXED, PINE = [(52, 34, 22), (98, 62, 32), (136, 90, 44), (166, 118, 60)], [(66, 44, 26), (128, 84, 40), (176, 124, 60), (204, 160, 90)], [(62, 36, 24), (116, 66, 36), (160, 100, 52), (184, 130, 76)]
TILES += [dry(TILES[28], OAK), dry(TILES[29], MIXED), dry(TILES[30], PINE)]

# What is left of the barn
TILES += [Image.open(HERE / 'burnt-barn.png').convert('RGBA')]

# A camp: two tents and a cooking pot, made four times as large and shrunk
TILES += [Image.open(HERE / 'tents.png').convert('RGBA')]

if __name__ == '__main__':
    rows = -(-len(TILES) // 8)
    sheet = Image.new('RGBA', (8 * S, rows * S))
    for i, t in enumerate(TILES):
        sheet.paste(t, (i % 8 * S, i // 8 * S))
    sheet.save(HERE.parents[1] / 'src/assets/tiles/terrain.png', optimize=True)
    print(len(TILES), 'tiles')
