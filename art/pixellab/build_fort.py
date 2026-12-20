"""Make src/assets/tiles/fort-sumter.png from fort-sumter.png: the fort shortened to 5 by 4 map tiles of 32x32,
and to its right one piece of its wall for the smaller forts."""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'tiles' / 'fort-sumter.png'


def columns(im):
    w, h = im.size
    p = im.load()
    return [[p[x, y] for y in range(h)] for x in range(w)]


def shorten(im, start, stop, n):
    """Take n columns out somewhere in start..stop, where the two ends meet best."""
    cols = columns(im)

    def seam(a):
        # what would come next on either side of the cut, against what does
        pairs = [(cols[a + k], cols[a + n + k]) for k in (-1, 0)]
        return sum(abs(p - q) for one, two in pairs for c, d in zip(one, two) for p, q in zip(c, d))

    a = min(range(start, stop - n), key=seam)
    out = Image.new('RGBA', (im.width - n, im.height))
    out.paste(im.crop((0, 0, a, im.height)), (0, 0))
    out.paste(im.crop((a + n, 0, im.width, im.height)), (a, 0))
    return out


# The walls with their rocks are 32 pixels thick at the sides. At the top the towers stick out 5 pixels,
# and at the bottom the face of the wall hangs down 12.
fort = Image.open(HERE / 'fort-sumter.png').convert('RGBA').crop((26, 39, 230, 216))
wall = fort.crop((36, 133, 68, 165))
fort = shorten(fort, 116, 168, 22)  # right of the gate
fort = shorten(fort, 36, 88, 22)  # left of it
fort = fort.transpose(Image.Transpose.TRANSPOSE)
fort = shorten(fort, 50, 125, 32)
fort = fort.transpose(Image.Transpose.TRANSPOSE)
assert fort.size == (160, 145)

for i in range(32):  # a dark line around the single piece, like the one around the fort
    for x, y in ((0, i), (31, i), (i, 0), (i, 31)):
        wall.putpixel((x, y), (11, 1, 0, 255))
sheet = Image.new('RGBA', (192, 145))
sheet.paste(fort, (0, 0))
sheet.paste(wall, (160, 0))
sheet.save(OUT, optimize=True)
