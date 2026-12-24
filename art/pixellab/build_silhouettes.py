"""The kinds of units as silhouettes, for the list in the side panel: src/assets/units/silhouettes.png.

Those in silhouettes/ were made with PixelLab (prompts: "solid black silhouette of ..., side view, flat black shape, map
symbol"). The ironclad, the mortar and the tools are drawn here, and the other three are put together from the rest.
A row of 64x32 pictures in the order of ORDER, white, standing at the bottom left; the game gives them their color.
"""
import os
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ORDER = 'infantry cavalry dismounted artillery horse mortar sharpshooter civilian wagon engineer signal ambulance ordnance ironclad gunboat'.split()
W, H = 64, 32


def load(name):
    a = Image.open(os.path.join(HERE, 'silhouettes', name + '.png')).convert('RGBA').getchannel('A').point(lambda v: 255 if v > 127 else 0)
    return a.crop(a.getbbox())


def new(w, h):
    m = Image.new('L', (w, h), 0)
    return m, ImageDraw.Draw(m)


S = {n: load(n) for n in 'artillery horse cavalry infantry sharpshooter gunboat wagon signal civilian'.split()}

# a low deck, a sloping casemate with gun ports, one stack, a flag
m, d = new(54, 24)
d.polygon([(0, 17), (53, 17), (49, 23), (4, 23)], fill=255)
d.polygon([(9, 16), (17, 8), (38, 8), (46, 16)], fill=255)
d.rectangle((25, 0, 29, 8), fill=255)
d.rectangle((24, 0, 30, 1), fill=255)
for x in (17, 26, 35):
    d.rectangle((x, 11, x + 2, 13), fill=0)
d.line((50, 17, 50, 8), fill=255)
d.rectangle((50, 8, 53, 10), fill=255)
S['ironclad'] = m

# a short fat barrel on its bed, and a ball leaving it
m, d = new(36, 30)
d.polygon([(8, 18), (18, 8), (28, 18), (18, 28)], fill=255)
d.ellipse((5, 15, 19, 28), fill=255)
d.line((15, 6, 30, 21), fill=255, width=3)
d.polygon([(2, 24), (6, 20), (12, 20), (12, 24), (27, 24), (27, 29), (2, 29)], fill=255)
d.ellipse((27, 0, 34, 7), fill=255)
S['mortar'] = m

# a pickaxe and a shovel, crossed
m, d = new(30, 30)
d.line((6, 27, 22, 7), fill=255, width=3)
d.line((23, 27, 8, 8), fill=255, width=3)
d.arc((9, 1, 37, 29), 195, 290, fill=255, width=3)
d.polygon([(2, 1), (9, 1), (12, 8), (8, 12), (1, 8)], fill=255)
S['engineer'] = m

# a cross for the wounded, and a shell for the ammunition, cut out of the canvas
cx = S['wagon'].width // 2
S['ambulance'] = S['wagon'].copy()
d = ImageDraw.Draw(S['ambulance'])
d.rectangle((cx - 2, 6, cx + 1, 17), fill=0)
d.rectangle((cx - 6, 10, cx + 5, 13), fill=0)
S['ordnance'] = S['wagon'].copy()
d = ImageDraw.Draw(S['ordnance'])
d.rectangle((cx - 3, 11, cx + 2, 18), fill=0)
d.polygon([(cx - 3, 11), (cx - 1, 6), (cx, 6), (cx + 2, 11)], fill=0)
d.line((cx - 3, 16, cx + 2, 16), fill=255)

# a trooper leading a horse
horse, man = S['cavalry'].transpose(Image.FLIP_LEFT_RIGHT), S['infantry']
m = Image.new('L', (horse.width + man.width - 4, 28), 0)
m.paste(255, (0, 28 - horse.height), horse)
m.paste(255, (horse.width - 4, 28 - man.height), man)
S['dismounted'] = m

sheet = Image.new('RGBA', (W * len(ORDER), H), (0, 0, 0, 0))
for i, name in enumerate(ORDER):
    a = S[name]
    assert a.width <= W and a.height <= H, (name, a.size)
    s = Image.new('RGBA', a.size, (255, 255, 255, 255))
    s.putalpha(a)
    sheet.paste(s, (i * W, H - a.height), s)
sheet.save(os.path.join(HERE, '..', '..', 'src', 'assets', 'units', 'silhouettes.png'), optimize=True)
print({n: S[n].width for n in ORDER})
