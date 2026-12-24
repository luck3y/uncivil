"""The headings of the unit's table in the side panel: src/assets/units/attributes.png.

A cross as on a medical kit (strength), a walking man (movement), a crosshair (range), and the last two together (moves
and attacks in one turn), a medal (veteran stars), a bullet (ammunition), and a bullet and a cross (medical supplies).
The cross and the medal are drawn here. The others were made with PixelLab (prompts: "pedestrian crossing sign pictogram, solid black walking stick man in side
profile", "solid black circular crosshair target reticle",
"solid black silhouette of a single upright rifle bullet cartridge"). A row of seven 56x32 pictures, white, each in the middle of
its own; the game gives them their color.
"""
import math
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 56, 32


def load(name):
    a = Image.open(os.path.join(HERE, 'silhouettes', name + '.png')).convert('RGBA').getchannel('A').point(lambda v: 255 if v > 127 else 0)
    return a.crop(a.getbbox())


def beside(a, b, gap):
    m = Image.new('L', (a.width + b.width + gap, H), 0)
    m.paste(a, (0, (H - a.height) // 2))
    m.paste(b, (a.width + gap, (H - b.height) // 2))
    return m


man, cross, bullet = (load(n) for n in ('walking', 'crosshair', 'bullet'))
both = beside(man, cross, 4)

plus = Image.new('L', (26, 26), 0)
d = ImageDraw.Draw(plus)
d.rectangle((8, 0, 17, 25), fill=255)
d.rectangle((0, 8, 25, 17), fill=255)

# a ribbon in a V, and a round medal under it with a star cut out
medal = Image.new('L', (24, 32), 0)
d = ImageDraw.Draw(medal)
d.polygon([(1, 0), (8, 0), (14, 11), (9, 13)], fill=255)
d.polygon([(22, 0), (15, 0), (9, 11), (14, 13)], fill=255)
d.ellipse((2, 12, 21, 31), fill=255)
star = [(12 + k * math.sin(i * math.pi / 5) - 0.5, 22 - k * math.cos(i * math.pi / 5)) for i in range(10) for k in [6.5 if i % 2 == 0 else 2.8]]
d.polygon(star, fill=0)

sheet = Image.new('RGBA', (W * 7, H), (0, 0, 0, 0))
for i, a in enumerate((plus, man, cross, both, medal, bullet, beside(bullet, plus.resize((20, 20)), 6))):
    assert a.width <= W and a.height <= H, a.size
    s = Image.new('RGBA', a.size, (255, 255, 255, 255))
    s.putalpha(a)
    sheet.paste(s, (i * W + (W - a.width) // 2, (H - a.height) // 2), s)
sheet.save(os.path.join(HERE, '..', '..', 'src', 'assets', 'units', 'attributes.png'), optimize=True)
