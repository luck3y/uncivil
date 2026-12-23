"""Fit the riders, wagons and boats for the campaigns' opening scenes.

Run from the project folder: python art/pixellab/build_intro.py
Needs Pillow. Copies art/pixellab/intro-*.png to src/assets/scenes, without the smoke that some boats came with (the
game has smoke of its own, which drifts), and paints the Monitor, with the flag of the other Union ironclad.
"""
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src/assets/scenes'
# the row where the funnels begin: whatever is above it is smoke
SMOKE = {'union-ironclad': 32, 'confederate-gunboat': 15, 'confederate-ironclad': 29}
DARK, IRON, LIGHT, PALE, SHADE = (10, 8, 12, 255), (62, 66, 78, 255), (92, 98, 112, 255), (128, 134, 146, 255), (40, 43, 52, 255)


def monitor(ironclad):
    """A cheese box on a raft: 136x68, the waterline at the bottom, facing right."""
    im = Image.new('RGBA', (136, 68))
    px = im.load()

    def box(x0, y0, x1, y1, fill):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                px[x, y] = DARK if x in (x0, x1) or y in (y0, y1) else fill

    # the raft, its ends drawn in towards the water
    for y in range(60, 68):
        cut = max(0, y - 63)
        for x in range(10 + cut, 126 - cut):
            edge = y in (60, 67) or x in (10 + cut, 125 - cut)
            px[x, y] = DARK if edge else PALE if y == 61 else IRON if y < 64 else SHADE
        if y in (62, 63):
            for x in range(16, 122, 6):
                px[x, y] = SHADE
    # the turret, round: light in the middle, dark at the sides
    for y in range(41, 61):
        for x in range(54, 83):
            side = abs(x - 65) / 17
            px[x, y] = DARK if x in (54, 82) or y in (41, 60) else PALE if side < 0.18 else LIGHT if side < 0.45 else IRON if side < 0.8 else SHADE
    for x in range(58, 82, 6):  # its plates
        for y in range(44, 60):
            if px[x, y] != DARK:
                px[x, y] = SHADE
        for y in range(45, 60, 4):
            px[x + 2, y] = DARK if x + 2 < 82 else px[x + 2, y]
    for x in (66, 74):  # two gun ports, a gun in each
        box(x, 49, x + 5, 54, DARK)
        px[x + 2, 51] = px[x + 3, 51] = PALE
        px[x + 2, 52] = px[x + 3, 52] = LIGHT
    for x in range(57, 80):  # the awning rail on top
        if x % 5 == 2:
            px[x, 39] = px[x, 40] = DARK
        px[x, 38] = DARK
    box(106, 54, 115, 60, LIGHT)  # the pilot house
    for x in range(108, 114):
        px[x, 56] = DARK
    for x in (30, 38):  # the two low funnels
        box(x, 50, x + 4, 60, SHADE)
    # the flag with its pole, from the other ironclad
    im.alpha_composite(ironclad.crop((9, 32, 24, 49)), (5, 35))
    for y in range(50, 61):
        px[18, y] = DARK
    return im


if __name__ == '__main__':
    for path in sorted(HERE.glob('intro-*.png')):
        im = Image.open(path).convert('RGBA')
        top = SMOKE.get(path.stem.removeprefix('intro-'))
        if top:
            im.paste((0, 0, 0, 0), (0, 0, im.width, top))
        im.save(OUT / path.name, optimize=True)
    monitor(Image.open(OUT / 'intro-union-ironclad.png')).save(OUT / 'intro-union-monitor.png', optimize=True)
