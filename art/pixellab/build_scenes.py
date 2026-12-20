"""Paint skies and ground behind the story scenes, which PixelLab draws on a transparent background.

Run from the project folder: python art/pixellab/build_scenes.py [output folder]
Needs Pillow and NumPy.
"""
import sys

import numpy as np
from PIL import Image

W, H = 344, 192
YY, XX = np.mgrid[:H, :W]
BAYER = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) / 16


def rgb(c):
    return [int(c[i:i + 2], 16) for i in (1, 3, 5)]


def bands(colors, top, bottom):
    """Flat bands of color from top to bottom, with a dithered edge between them."""
    t = np.clip((YY - top) / (bottom - top), 0, 1) * (len(colors) - 1)
    f = np.clip((t % 1 - .3) / .4, 0, 1)
    k = np.minimum(len(colors) - 1, t.astype(int) + (f > BAYER[YY % 4, XX % 4]))
    return np.array([rgb(c) for c in colors], np.uint8)[k]


def clouds(pic, places, colors, seed):
    rng = np.random.default_rng(seed)
    for cx, cy, w in places:
        for j, (share, c) in enumerate(zip((.55, 1, .8), colors)):
            x0 = int(cx - w * share / 2 + rng.integers(-4, 5))
            pic[cy + j * 2:cy + j * 2 + 2, max(0, x0):int(x0 + w * share)] = rgb(c)


def sun(pic, x, y, rings):
    for r, c in rings:
        pic[np.hypot(XX - x, YY - y) < r] = rgb(c)


def hills(pic, base, amp, color, phase):
    x = np.arange(W)
    top = (base - amp * np.sin(x / 38 + phase) - amp * .5 * np.sin(x / 15 + phase)).astype(int)
    pic[YY >= top[None, :]] = rgb(color)


def woods(pic, base, height, color, seed):
    """A line of round treetops standing on `base`."""
    rng = np.random.default_rng(seed)
    x = -4
    while x < W + 6:
        r = rng.integers(4, 8)
        top = base - rng.integers(height // 2, height)
        pic[(np.hypot(XX - x, YY - top) < r) | ((abs(XX - x) < r) & (YY >= top) & (YY < base))] = rgb(color)
        x += rng.integers(4, 8)


def grass(pic, top, colors, seed, tufts):
    """A field that gets darker toward the viewer, with blades of grass that get bigger."""
    field = bands(colors, top, H)
    mask = YY >= top
    pic[mask] = field[mask]
    rng = np.random.default_rng(seed)
    shades = [rgb(c) for c in colors]
    for _ in range(tufts):
        y = int(top + 3 + (H - top - 3) * rng.random() ** .8)
        x = int(rng.integers(0, W))
        near = (y - top) / (H - top)
        k = int(near * (len(shades) - 1))
        shade = shades[max(0, k - 1)] if rng.random() < .5 else shades[min(len(shades) - 1, k + 1)]
        tall = 1 + int(near * 3)
        pic[max(top, y - tall):y, x] = shade
        if near > .3 and x + 2 < W:
            pic[max(top, y - tall + 1):y, x + 2] = shade


def mist(pic, rows, color, seed):
    """Long dithered streaks lying over the field."""
    rng = np.random.default_rng(seed)
    for y, thick, count in rows:
        for _ in range(count):
            x0, w = int(rng.integers(-40, W)), int(rng.integers(50, 130))
            d = np.abs(XX - x0 - w / 2) / (w / 2)
            streak = (YY >= y) & (YY < y + thick) & (d < 1) & ((1 - d) * 1.1 > BAYER[YY % 4, XX % 4])
            pic[streak] = rgb(color)


def union_victory():
    pic = bands(['#4a4a78', '#6d5580', '#94607f', '#bd6f74', '#dd8562', '#efa258', '#f7c066', '#fbd98a'], 0, 135)
    sun(pic, 92, 100, ((30, '#fbd98a'), (22, '#ffeab0'), (15, '#fff7d8')))
    clouds(pic, ((60, 34, 46), (268, 28, 60), (222, 58, 38), (30, 66, 30), (312, 74, 34), (128, 20, 26)), ('#f2b07a', '#d98572', '#a9657c'), 4)
    hills(pic, 112, 7, '#8a5a72', 0)
    hills(pic, 122, 6, '#5d4a5c', 2)
    return pic


def confederate_victory():
    pic = bands(['#2f2c52', '#453a68', '#654a79', '#8a5a80', '#b36d78', '#d98a6c', '#efad74'], 0, 84)
    sun(pic, 214, 78, ((17, '#efad74'), (12, '#f8cf92'), (8, '#ffe9bd')))
    clouds(pic, ((120, 22, 70), (250, 32, 54), (40, 14, 40), (180, 50, 44), (312, 54, 46), (118, 60, 30)), ('#c9808a', '#94607f', '#5d4672'), 7)
    woods(pic, 88, 11, '#584a68', 2)
    woods(pic, 93, 9, '#3a3650', 5)
    grass(pic, 92, ['#8d8172', '#77754f', '#63683f', '#525a36', '#424b2f', '#343c28'], 3, 2600)
    mist(pic, ((90, 3, 5), (95, 3, 6), (101, 2, 4), (109, 2, 3)), '#b39c9c', 9)
    return pic


def storm(pic, rows, seed):
    """Heavy clouds: lumps with a lighter top edge, the nearer ones darker."""
    rng = np.random.default_rng(seed)
    for y, size, body, edge in rows:
        lump = np.zeros((H, W), bool)
        x = -10
        while x < W + 10:
            rx, ry = size * rng.uniform(.8, 1.5), size * rng.uniform(.35, .6)
            lump |= ((XX - x) / rx) ** 2 + ((YY - y - rng.integers(-4, 5)) / ry) ** 2 < 1
            x += int(size * rng.uniform(.5, 1.5))
        lit = lump & ~np.roll(lump, 2, 0)
        fade = np.clip((YY - y) / (size * .6), 0, 1) < BAYER[YY % 4, XX % 4] + .25
        pic[lump & fade] = rgb(body)
        pic[lit] = rgb(edge)


def smoke(pic, x, base, height, color):
    """A far column of smoke leaning with the wind."""
    for y in range(base - height, base):
        up = (base - y) / height
        mid, half = x + up ** 1.6 * 26 + 2 * np.sin(y / 4), 2 + up * 8
        d = np.abs(XX[y] - mid) / half
        pic[y][(d < 1) & ((1 - d) * 1.6 * (1.15 - up) > BAYER[y % 4, XX[y] % 4])] = rgb(color)


def rain(pic, count, color, seed):
    rng = np.random.default_rng(seed)
    for _ in range(count):
        x, y, n = int(rng.integers(0, W + 20)), int(rng.integers(-6, H)), int(rng.integers(5, 11))
        for i in range(n):
            px, py = x - i // 2, y + i
            if 0 <= px < W and 0 <= py < H:
                pic[py, px] = (pic[py, px] * .55 + np.array(rgb(color)) * .45).astype(np.uint8)


def defeat():
    pic = bands(['#262d3a', '#323c4b', '#435061', '#586778', '#718090', '#8f9ba5', '#aab2b6'], 0, 88)
    storm(pic, ((58, 16, '#5b6979', '#7d8a98'), (38, 22, '#455263', '#66758a'), (16, 28, '#313b4a', '#4c5a6c'), (0, 26, '#232a36', '#36414f')), 11)
    smoke(pic, 168, 84, 44, '#3d4855')
    smoke(pic, 246, 84, 30, '#46525f')
    woods(pic, 86, 7, '#5f6d79', 3)
    woods(pic, 89, 5, '#44505b', 8)
    grass(pic, 88, ['#6d7474', '#5c625f', '#4c514c', '#3d413c', '#2f322f', '#252725'], 6, 1800)
    mist(pic, ((87, 2, 4), (93, 2, 4), (100, 2, 3)), '#929ca1', 12)
    rain(pic, 130, '#c3ced6', 5)
    return pic


def surrender():
    """The McLean parlor: papered walls, a white mantel, a window with spring light, a board floor and a rug."""
    floor = 131
    box = lambda x0, y0, x1, y1: (XX >= x0) & (XX < x1) & (YY >= y0) & (YY < y1)
    wall = [rgb(c) for c in ('#8f7a52', '#a38c60', '#b59d6f', '#c4ad7f')]
    # brighter near the window, darker in the corners
    light = 1 - np.hypot((XX - 225) / 260, (YY - 45) / 150)
    tone = np.clip(light * 3.4 + BAYER[YY % 4, XX % 4] - .2, 0, 3).astype(int)
    pic = np.array(wall, np.uint8)[tone]
    paper = (XX % 12 == 0) | ((XX % 12 == 6) & (YY % 10 == 4)) | ((np.abs(XX % 12 - 6) == 1) & (YY % 10 == 5))
    pic[paper] = (pic[paper] * .9).astype(np.uint8)
    # the chimney stands out from the wall
    breast = box(92, 0, 178, floor)
    pic[breast] = np.clip(pic[breast] * 1.07, 0, 255).astype(np.uint8)
    pic[box(178, 0, 183, floor)] = (pic[box(178, 0, 183, floor)] * .8).astype(np.uint8)
    # baseboard
    for y, c in ((121, '#5a3f28'), (122, '#7a5636'), (124, '#6a4a2e'), (130, '#3a281a')):
        pic[box(0, y, W, floor)] = rgb(c)
    # the white mantel and its brick hearth
    pic[box(88, 43, 181, 48)] = rgb('#e6dcc4')
    pic[box(94, 48, 177, floor)] = rgb('#d9cdb2')
    pic[box(94, 48, 177, 51)] = rgb('#b3a688')
    pic[box(96, 53, 175, 65)] = rgb('#e3d8be')
    pic[box(172, 66, 177, floor)] = rgb('#bfb294')
    # the window, with a thin curtain on each side
    pic[box(209, 4, 255, 84)] = rgb('#3a281a')
    pic[box(210, 5, 254, 83)] = rgb('#e6dcc4')
    pane = box(213, 8, 251, 79)
    sky = bands(['#bfdcea', '#d3e6e6', '#e9efdb', '#f3efd0'], 8, 66)
    pic[pane] = sky[pane]
    far = pane & (YY >= 60 - 3 * np.sin(XX / 5))
    pic[far] = rgb('#9fb684')
    pic[pane & (YY >= 69 - 2 * np.sin(XX / 7 + 1))] = rgb('#7f9c62')
    for x in (231, 232):
        pic[box(x, 8, x + 1, 79)] = rgb('#d0c4a6')
    for y in (30, 43, 44, 61):
        pic[box(213, y, 251, y + 1)] = rgb('#d0c4a6')
    pic[box(207, 83, 257, 86)] = rgb('#d9cdb2')
    pic[box(207, 86, 257, 87)] = rgb('#6a5638')
    for side in (-1, 1):
        edge = 232 + side * (13 + np.maximum(0, (30 - np.abs(YY - 45)) / 6))
        curtain = box(206, 3, 258, 90) & ((XX - edge) * side > 0)
        pic[curtain] = rgb('#a8463c')
        pic[curtain & (XX % 4 == 1)] = rgb('#86322d')
        pic[curtain & (XX % 4 == 3)] = rgb('#bd5c4c')
    pic[box(204, 1, 260, 3)] = rgb('#5a3f28')
    # boards running toward the back wall
    ground = YY >= floor
    u = (XX - 172) / (YY - 70 + 1e-6) * 9
    board = np.floor(u).astype(int)
    shades = np.array([rgb(c) for c in ('#7d5232', '#8a5c39', '#744a2c')], np.uint8)
    pic[ground] = shades[(board * 7) % 3][ground]
    pic[ground & (u - board < .13)] = rgb('#4f311d')
    pic[ground & (YY < floor + 2)] = rgb('#4f311d')
    # the rug
    d = np.hypot((XX - 172) / 112, (YY - 168) / 25)
    for size, c in ((1, '#4a1f22'), (.97, '#b98a4a'), (.91, '#6e2a2c'), (.78, '#c9a25c'), (.75, '#31415f'), (.58, '#c9a25c'), (.55, '#7d3233')):
        pic[ground & (d < size)] = rgb(c)
    turn = np.arctan2((YY - 168) / 25, (XX - 172) / 112)
    pic[ground & (d > .8) & (d < .89) & (np.sin(turn * 26) > .55)] = rgb('#c9a25c')
    pic[ground & (d > .61) & (d < .72) & (np.sin(turn * 18) > .6)] = rgb('#8fa0b8')
    pic[ground & (d < .5) & ((XX + 2 * YY) % 16 < 2)] = rgb('#95463f')
    pic[ground & (d < .5) & ((XX - 2 * YY) % 16 < 2)] = rgb('#95463f')
    # daylight falling across the floor
    slant = XX + (YY - floor) * 1.1
    beam = ground & (slant > 206) & (slant < 246) & (np.abs(slant - 226) > 1)
    pic[beam] = np.clip(pic[beam] * 1.22 + [10, 8, 0], 0, 255).astype(np.uint8)
    # the hearth in front of the fire
    pic[box(118, 130, 181, 138)] = rgb('#a05a44')
    return pic


def shadows(pic, scene, rows):
    """Darker ground just under the figures, so that they stand on it."""
    solid = np.array(scene)[..., 3] > 0
    for dy, share in rows:
        under = np.zeros_like(solid)
        under[dy:] = solid[:-dy]
        spot = under & ~solid & (YY > 120) & (share > BAYER[YY % 4, XX % 4])
        pic[spot] = (pic[spot] * .72).astype(np.uint8)


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'src/assets/scenes'
    for name, paint in (('union-victory', union_victory), ('confederate-victory', confederate_victory), ('defeat', defeat), ('surrender', surrender)):
        scene = Image.open(f'art/pixellab/scene-{name}.png').convert('RGBA')
        pic = paint()
        if name in ('confederate-victory', 'surrender'):
            shadows(pic, scene, ((1, 1), (2, 1), (3, .6), (4, .4)))
        result = Image.fromarray(pic).convert('RGBA')
        result.alpha_composite(scene)
        result.convert('RGB').save(f'{out}/{name}.png', optimize=True)
