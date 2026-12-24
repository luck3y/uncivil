"""The headings of the unit's table in the side panel, and its yes and no: src/assets/units/attributes.png.

A walking man (movement), a cross as on a medical kit (health), a crosshair (range), the man walking up to a bullseye
(moves and attacks in one turn), a medal (veteran stars), a bullet (ammunition), a bullet and a cross (medical supplies),
a check mark and an X. The man, the crosshair and the bullet were made with PixelLab (prompts: "pedestrian crossing sign
pictogram, solid black walking stick man in side profile", "solid black circular crosshair target reticle", "solid black
silhouette of a single upright rifle bullet cartridge"); the rest is drawn here. A row of nine 56x32 pictures, white, each
in the middle of its own; the game gives them their color.
"""
import math
import os
from PIL import Image, ImageDraw, ImageFilter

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
bullet = bullet.resize((8, 22), Image.LANCZOS).point(lambda v: 255 if v > 127 else 0)

# the man stands in front of the bullseye, with a thin gap around him
both = Image.new('L', (46, H), 0)
d = ImageDraw.Draw(both)
for i, k in enumerate((0, 3, 7)):
    d.ellipse((20 + k, 4 + k, 43 - k, 27 - k), fill=0 if i % 2 else 255)
front = Image.new('L', both.size, 0)
front.paste(man, (1, 1))
both.paste(0, (0, 0), front.filter(ImageFilter.MaxFilter(3)))
both.paste(255, (0, 0), front)

yes = Image.new('L', (28, 24), 0)
ImageDraw.Draw(yes).line([(3, 12), (10, 19), (24, 4)], fill=255, width=6)
no = Image.new('L', (24, 24), 0)
for ends in ([(4, 4), (19, 19)], [(19, 4), (4, 19)]):
    ImageDraw.Draw(no).line(ends, fill=255, width=6)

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

sheet = Image.new('RGBA', (W * 9, H), (0, 0, 0, 0))
for i, a in enumerate((man, plus, cross, both, medal, bullet, beside(bullet, plus.resize((20, 20)), 6), yes, no)):
    assert a.width <= W and a.height <= H, a.size
    s = Image.new('RGBA', a.size, (255, 255, 255, 255))
    s.putalpha(a)
    sheet.paste(s, (i * W + (W - a.width) // 2, (H - a.height) // 2), s)
sheet.save(os.path.join(HERE, '..', '..', 'src', 'assets', 'units', 'attributes.png'), optimize=True)
