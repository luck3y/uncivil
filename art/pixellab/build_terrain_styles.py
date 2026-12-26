"""Puts together the sheets of the terrain styles.

Each style is src/assets/tiles/terrain.png and fort-sumter.png redrawn by PixelLab in three pieces of 256x256:
  a  rows 2 to 9 of the terrain sheet
  b  rows 10 to 17
  c  row 1, rows 18 and 19, and the fort under them, at 104
They go back to their places, on one sheet with the fort at the foot of it. On the way:
  - what was painted outside the old tile's shape goes, and so do the white specks around the tufts of grass
  - holes in a tile that was solid are filled: roads, water and snow in their own color
  - water that did not come out is made from the old water in the new color, and the beach runs into it
colors.json gets the colors that src/ui/mapart.ts needs for what it draws itself.

Run from the project's root: python art/pixellab/build_terrain_styles.py
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

HERE = Path(__file__).parent
TILES = HERE.parents[1] / 'src/assets/tiles'
S = 32
old = np.array(Image.open(TILES / 'terrain.png').convert('RGBA')).astype(int)
fort = np.array(Image.open(TILES / 'fort-sumter.png').convert('RGBA')).astype(int)
OLD = np.zeros((608 + 145, 256, 4), int)
OLD[:608] = old
OLD[608:, :192] = fort

rgb = lambda h: np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)])
hexed = lambda c: '#' + ''.join(f'{int(max(0, min(255, round(float(v))))):02x}' for v in c)

# the ground, dry ground, sand (for a map that is all sand), snow; `grow` is how far a style's shapes may stand out of the old ones
STYLES = {
    'realistic': dict(ground='#6b7442', dry='#93844e', sand='#cbb27c', snow='#e3e7e8'),
    'cartoon': dict(ground='#84cb45', dry='#d3b44a', sand='#f6d98c', snow='#e8f7ff'),
    'comic': dict(ground='#a4d23c', dry='#e0bb3a', sand='#ffdf62', snow='#e6f6ff'),
    'calm': dict(ground='#c0cbae', dry='#d3c9a6', sand='#e6dcc4', snow='#f1f4f6'),
    'board': dict(ground='#779a4e', dry='#ab8f4c', sand='#dcb87c', snow='#eef3f6'),
    'handheld': dict(ground='#8bac0f', dry='#9fb42a', sand='#c4d86a', snow='#e0f8d0', road='#c4d86a', fill='#9bbc0f'),
    'storybook': dict(ground='#c3dcaa', dry='#dfce98', sand='#f3dcb4', snow='#f3f8fb'),
    'newspaper': dict(ground='#eadfc2', dry='#ddcba0', sand='#f3ead2', snow='#f8f4e8', road='#fbf6e8', fill='#f6efdc', water='#bdb7a6'),
    'haunted': dict(ground='#4a5360', dry='#5f5347', sand='#9a98a0', snow='#c9d3e0'),
    'livingroom': dict(ground='#8f9f72', dry='#ab8f5e', sand='#d2b88a', snow='#eef2f6', grow=3),
    'undersea': dict(ground='#5a9aa6', dry='#8d9a86', sand='#d9cba0', snow='#dfeef0', grow=4, sea='#1d3350'),
    'parchment': dict(ground='#e0cc9c', dry='#d2b377', sand='#ecdcb4', snow='#f4ecd6', water='#8ea6ab'),
    'bricks': dict(ground='#5fae38', dry='#c0a03c', sand='#e5c98a', snow='#edf4f8'),
    'candy': dict(ground='#aee8bf', dry='#e6cf98', sand='#f6dca6', snow='#f6fbff', grow=2),
}
ROADS = set(range(8, 18)) | {23}
CREEKS = {18, 19, 20}
SNOW = {41, 42, 43, 44, 63}
SEA = set(range(64, 72))
TUFTS = set(range(0, 8)) | set(range(100, 112)) | set(range(128, 144))
PATCHES = set(range(112, 128))


def spread(mask, n):
    im = Image.fromarray((mask * 255).astype('uint8'))
    for _ in range(n):
        im = im.filter(ImageFilter.MaxFilter(3))
    return np.array(im) > 0


def median(px):
    return np.median(px.reshape(-1, px.shape[-1])[:, :3], axis=0)


def tile(i):
    y, x = i // 8 * S, i % 8 * S
    return slice(y, y + S), slice(x, x + S)


def few_colors(a):
    """255 colors and one that is transparent, which makes the file less than half as large."""
    im = Image.fromarray(a[..., :3]).quantize(255, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    i = np.array(im)
    i[a[..., 3] == 0] = 255
    out = Image.frombytes('P', (a.shape[1], a.shape[0]), i.astype('uint8').tobytes())
    colors = im.getpalette()[:765]
    out.putpalette(colors + [0] * (768 - len(colors)))
    return out


colors = {}
for name, st in STYLES.items():
    a, b, c = (np.array(Image.open(HERE / 'terrain-styles' / f'{name}-{p}.png').convert('RGBA')).astype(int) for p in 'abc')
    new = np.zeros_like(OLD)
    new[32:288], new[288:544], new[:32], new[544:608], new[608:, :192] = a, b, c[:32], c[32:96], c[104:249, :192]
    solid, was = new[..., 3] > 127, OLD[..., 3] > 127
    light = new[..., :3].min(axis=2) > 200
    paper = new[..., :3].min(axis=2) > 236
    near = solid & was
    keep = np.zeros_like(solid)
    for i in range(152):
        t = tile(i)
        if i in TUFTS:
            old_light = OLD[t][..., :3].min(axis=2) > 150
            keep[t] = solid[t] & was[t] & ((new[t][..., :3].min(axis=2) < 165) | old_light)
        elif i in PATCHES:
            keep[t] = solid[t] & spread(was[t], 1) & (~light[t] | (st['ground'] in ('#eadfc2',)))
        else:
            grown = spread(was[t], 0 if i in ROADS | CREEKS else st.get('grow', 1))
            keep[t] = solid[t] & (was[t] | (grown & ~paper[t]))
    keep[256:288] = solid[256:288]
    keep[608:] = solid[608:] & spread(was[608:], 1)
    out = np.where(keep[..., None], new, 0)
    out[..., 3] = keep * 255

    # colors that the pieces that join have
    road = rgb(st['road']) if 'road' in st else median(new[tile(8)][4:28, 13:19])
    creek = new[tile(18)]
    whole = creek[..., 3] > 127
    if 'water' in st:
        water = rgb(st['water'])
    else:
        mid = creek[:, 12:20]
        water = median(mid[mid[..., 3] > 127][None])
    sea = new[tile(66)]
    came = (sea[..., 3] > 127).mean() > 0.9 and name != 'newspaper'
    deep = median(np.concatenate([new[tile(i)] for i in SEA], axis=1)) if came else (median(new[tile(73)][:3]) if name not in ('newspaper', 'parchment') else water)

    if 'sea' in st:
        for i in SEA:
            out[tile(i)][..., :3] = np.clip(out[tile(i)][..., :3] + rgb(st['sea']) - deep, 0, 255)
        deep = rgb(st['sea'])

    for i in range(152):
        t = tile(i)
        if i in TUFTS | PATCHES:
            continue
        hole = was[t] & ~keep[t]
        if i in SEA and came:
            # no tile and no row of it is darker than the next, or the squares would show
            out[t][hole] = [*np.round(deep).astype(int), 255]
            row = np.median(out[t][..., :3], axis=1, keepdims=True)
            out[t][..., :3] = np.clip(out[t][..., :3] + deep - row, 0, 255)
        if i in SEA and not came:
            # the old waves in the new color, as ink on paper where water is pale
            d = OLD[t][..., :3].sum(axis=2) - OLD[tile(66)][..., :3].sum(axis=2).mean()
            k = -0.9 if name == 'newspaper' else 0.45
            out[t][..., :3] = np.clip(deep[None, None] + d[..., None] * k, 0, 255)
            out[t][..., 3] = 255
            continue
        fill = road if i in ROADS else water if i in CREEKS else rgb(st['snow']) if i in SNOW else deep if i in SEA or i in range(72, 76) else rgb(st['fill']) if 'fill' in st else None
        if fill is not None:
            out[t][hole] = [*np.round(fill).astype(int), 255]
        if i in ROADS and name == 'handheld':
            pale = keep[t] & (new[t][..., 1] > 120)
            out[t][pale] = [*road.astype(int), 255]
        if i in SNOW:
            # every snow tile starts from one color, or the squares would show
            seen = out[t][..., :3].astype(float)
            seen += rgb(st['snow']) - median(seen)
            out[t][..., :3] = np.clip(seen, 0, 255)

    # the surf runs into the open water without a step
    beach = out[288:320, :128]
    step = deep - median(beach[:3])
    for r in range(12):
        beach[r, :, :3] = np.clip(beach[r, :, :3] + step * (1 - r / 12), 0, 255)

    # a slanting creek, which has no tile, from its banks to the middle
    ribbon, seen = [], out[tile(18)]
    for off in (1, 3, 5, 6):
        px = np.concatenate([seen[:, 15 - off], seen[:, 16 + off]])
        px = px[px[:, 3] > 0]
        ribbon.insert(0, hexed(median(px[None])) if len(px) > 20 else ribbon[0])
    if name == 'cartoon':
        ribbon[0] = '#dba374'  # its bank is one pixel wide
    colors[name] = dict(
        ground=st['ground'], dry=st['dry'], sandbar=st['sand'], snow=st['snow'],
        water=hexed(deep), waterDark=hexed(deep * 0.8), waterLight=hexed(deep + (255 - deep) * (0.25 if name != 'newspaper' else -0.6)),
        shore=hexed(median(beach[24:28])), shoreDark=hexed(median(beach[24:28]) * 0.7),
        road=hexed(road), roadEdge=hexed(road * 0.62) if name not in ('newspaper', 'handheld') else {'newspaper': '#2a2620', 'handheld': '#306230'}[name],
        ribbon=ribbon,
    )
    folder = TILES / 'styles'
    folder.mkdir(exist_ok=True)
    img = few_colors(np.clip(out, 0, 255).astype('uint8'))
    img.save(folder / f'{name}.png', optimize=True, transparency=255)
    print(name, colors[name], (folder / f'{name}.png').stat().st_size // 1024, 'KB')
(TILES / 'styles/colors.json').write_text(json.dumps(colors, indent=1) + '\n', encoding='utf8', newline='\n')
