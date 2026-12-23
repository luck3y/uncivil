"""Cut the walk cycles for the short scenes between campaigns.

Run from the project folder: python art/pixellab/build_walks.py
Needs Pillow. Reads art/pixellab/walk-<name>.png, eight frames of 48x48 as PixelLab animated them from figures of
the soldier sheets, and writes src/assets/scenes/<name>.png, a row of frames that loops. The color bearers get their
pole, hand and flag here, the flag from src/assets/flags/flags.png, mirrored so that it streams out behind them.
"""
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
ASSETS = HERE.parent.parent / 'src/assets'
# the frames of the loop, counted from 0
LOOPS = {
    'union-march': (7, 0, 5, 6),
    'confederate-march': (7, 4, 5, 6),
    'union-ride': (4, 5, 6, 7),
    'confederate-ride': (4, 5, 6, 7),
    'union-colors': (7, 0, 5, 6),
    'confederate-colors': (7, 0, 5, 6),
}
POLE = 23  # the pole's middle column in a color bearer's frame
DARK, WOOD, LIGHT = (10, 8, 12, 255), (122, 84, 52, 255), (176, 130, 84, 255)
GOLD, SKIN, SKIN_SHADE = (247, 196, 66, 255), (227, 167, 134, 255), (190, 125, 95, 255)


def frames(name):
    row = Image.open(HERE / f'walk-{name}.png').convert('RGBA')
    return [row.crop((i * 48 + 8, 8, i * 48 + 40, 40)) for i in LOOPS[name]]


def bearer(man, flag, sleeve):
    """A man of 32x32 at the bottom of a 32x48 frame, the flag behind him, the pole in his front hand."""
    out = Image.new('RGBA', (32, 48))
    out.alpha_composite(flag.transpose(Image.FLIP_LEFT_RIGHT), (POLE - 23, 0))
    # his own front hand, swinging, gives way to the one on the pole
    man = man.copy()
    for y in range(14, 25):
        for x in range(21, 32):
            man.putpixel((x, y), (0, 0, 0, 0))
        if man.getpixel((20, y))[3]:
            man.putpixel((20, y), DARK)
    bob = man.getbbox()[1] - 3  # 0 or -1: hand, pole and flag go up and down with the body
    out.alpha_composite(man, (0, 16))
    px = out.load()
    for y in range(2, 40 + bob):
        px[POLE - 1, y] = DARK if y > 18 or px[POLE - 1, y][3] == 0 else px[POLE - 1, y]
        px[POLE, y] = LIGHT if y % 9 < 6 else WOOD
        px[POLE + 1, y] = DARK
    px[POLE, 40 + bob] = DARK
    for x, y, c in ((0, 0, DARK), (-1, 1, DARK), (0, 1, GOLD), (1, 1, DARK), (-1, 2, DARK), (0, 2, GOLD), (1, 2, DARK)):
        px[POLE + x, y] = c
    # forearm and fist
    y0 = 33 + bob
    for x in range(17, POLE - 1):
        px[x, y0 - 1], px[x, y0], px[x, y0 + 1], px[x, y0 + 2] = DARK, sleeve, sleeve, DARK
    for x in range(POLE - 1, POLE + 2):
        px[x, y0 - 1], px[x, y0], px[x, y0 + 1], px[x, y0 + 2] = DARK, SKIN, SKIN_SHADE, DARK
    px[POLE + 2, y0] = px[POLE + 2, y0 + 1] = DARK
    return out


if __name__ == '__main__':
    flags = Image.open(ASSETS / 'flags/flags.png').convert('RGBA')
    for name in LOOPS:
        row = frames(name)
        if name.endswith('colors'):
            top, sleeve = (0, (20, 48, 88, 255)) if name.startswith('union') else (20, (154, 163, 174, 255))
            row = [bearer(man, flags.crop((i * 24, top, i * 24 + 24, top + 20)), sleeve) for i, man in enumerate(row)]
        out = Image.new('RGBA', (32 * len(row), row[0].height))
        for i, frame in enumerate(row):
            out.paste(frame, (i * 32, 0))
        out.save(ASSETS / f'scenes/{name}.png')
