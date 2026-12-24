"""The time dial of the top bar: src/assets/effects/time-dial.png.

Run from the root of the project: python art/pixellab/build_time_dial.py
Three frames of 88x48: the sky by day, at dawn and dusk, and at night. The game draws the hand, the sun and the moon.
time-dial-small.png is made with PixelLab after time-dial.png, luck3y's own, which is too fine for the size of the bar.
"""
from math import hypot
from PIL import Image

HERE, OUT = 'art/pixellab/', 'src/assets/effects/'
small = Image.open(HERE + 'time-dial-small.png').convert('RGBA')
out = Image.new('RGBA', (88 * 3, 48))
for i, color in enumerate([(86, 140, 184), (176, 98, 84), None]):
    f = small.copy()
    if color:
        for y in range(48):
            for x in range(88):
                r = hypot(x - 43, y - 40)
                c = f.getpixel((x, y))
                if c[3] and y < 41 and r < 31 and (c[2] > max(35, c[0] + 20) or (14 < r < 28 and y < 37)):
                    f.putpixel((x, y), color + (255,))
    out.paste(f, (88 * i, 0))
out.save(OUT + 'time-dial.png')
