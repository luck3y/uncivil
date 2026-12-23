"""Make src/assets/flags/flags.png, the flags beside the objectives and their pole, from the two PixelLab pictures.

Run from the project folder: python art/pixellab/build_flags.py. Needs Pillow.
The Union flag is PixelLab's, and flat. PixelLab refused the Confederate one, so it is put together here from the
cloth of the Union flag: the First National flag, three broad bars and a ring of seven stars. Both get a dark outline
and four frames of waving, in which the hoist stays still. The pole's shaft is made longer.
"""
from math import pi, sin
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'flags'
W, H = 22, 14  # the cloth, without its outline
FRAME_W, FRAME_H = W + 2, H + 2 + 4  # room for the outline, and to wave 2 pixels up and down
FRAMES = 4
POLE_H = 44
INK = (11, 13, 18, 255)

raw = Image.open(HERE / 'flag-union.png').convert('RGBA')
union = raw.crop(raw.getbbox())
assert union.size == (W, H), union.size


def stars_and_bars():
    """Red, white and red, with a blue canton two bars high."""
    red, white, blue, star = [], [], [], []
    for y in range(H):
        for x in range(W):
            p = union.getpixel((x, y))
            r, g, b, _ = p
            in_canton = x < 9 and y < 8
            (star if in_canton and r > 200 else blue if in_canton else white if g > 150 else red).append(p)
    flag = Image.new('RGBA', (W, H))
    for y in range(H):
        for x in range(W):
            cloth = blue if x < 9 and y < 9 else white if 5 <= y < 9 else red
            flag.putpixel((x, y), cloth[(y * W + x) % len(cloth)])
    for x, y in ((4, 1), (6, 2), (7, 5), (5, 7), (3, 7), (1, 5), (2, 2)):
        flag.putpixel((x, y), star[0])
    return flag


def wave(flag, frame):
    """The cloth moved up and down column by column, more toward the fly, with light on the rising folds."""
    out = Image.new('RGBA', (FRAME_W, FRAME_H))
    phase = 2 * pi * frame / FRAMES
    for x in range(W):
        swing = min(1, x / 12) * 2
        angle = 2 * pi * x / 16 - phase
        dy = round(swing * sin(angle))
        light = 1 + 0.13 * min(1, x / 6) * sin(angle + pi / 2)
        for y in range(H):
            r, g, b, a = flag.getpixel((x, y))
            out.putpixel((x + 1, y + 3 + dy), tuple(min(255, round(c * light)) for c in (r, g, b)) + (a,))
    cloth = {(x, y) for x in range(FRAME_W) for y in range(FRAME_H) if out.getpixel((x, y))[3]}
    for x in range(FRAME_W):
        for y in range(FRAME_H):
            if (x, y) not in cloth and any(n in cloth for n in ((x - 1, y), (x + 1, y), (x, y - 1), (x, y + 1))):
                out.putpixel((x, y), INK)
    return out


def pole():
    raw = Image.open(HERE / 'flagpole.png').convert('RGBA')
    short = raw.crop(raw.getbbox())
    w, h = short.size
    out = Image.new('RGBA', (w, POLE_H))
    # the ball and some shaft, more of the same shaft, and the foot
    cut = 15
    out.paste(short.crop((0, 0, w, cut)), (0, 0))
    for y in range(cut, POLE_H - (h - cut)):
        out.paste(short.crop((0, cut - 1 - (y - cut) % 6, w, cut - (y - cut) % 6)), (0, y))
    out.paste(short.crop((0, cut, w, h)), (0, POLE_H - (h - cut)))
    return out


OUT.mkdir(parents=True, exist_ok=True)
staff = pole()
sheet = Image.new('RGBA', (FRAMES * FRAME_W + 2 + staff.width, POLE_H))
for row, flag in enumerate((union, stars_and_bars())):
    for frame in range(FRAMES):
        sheet.paste(wave(flag, frame), (frame * FRAME_W, row * FRAME_H))
sheet.paste(staff, (FRAMES * FRAME_W + 2, 0))
sheet.save(OUT / 'flags.png', optimize=True)
