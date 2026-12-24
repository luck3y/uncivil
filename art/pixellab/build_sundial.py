"""Cuts the sundial of the battle screen: src/assets/effects/sundial.png.

Run from the root of the project: python art/pixellab/build_sundial.py
Two frames of 72x44 side by side: the whole dial, and its bronze fin (the gnomon) alone, which goes over the shadow.
sundial.png is made with PixelLab (create_image_pixen, seed 11), from the prompt in README.md.
"""
from PIL import Image

W, H = 72, 44
dial = Image.open('art/pixellab/sundial.png').convert('RGBA')
assert dial.size == (W, H)
out = Image.new('RGBA', (W * 2, H))
out.paste(dial, (0, 0))


def bronze(x, y):
    r, g, b, a = dial.getpixel((x, y))
    return a > 128 and 24 <= x <= 43 and y <= 27 and r > 100 and r - b > 80 and g < 0.62 * r


fin = {(x, y) for y in range(H) for x in range(W) if bronze(x, y)}
for x, y in list(fin):
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            p = (x + dx, y + dy)
            if 0 <= p[0] < W and 0 <= p[1] < H and sum(dial.getpixel(p)[:3]) < 90 and dial.getpixel(p)[3] > 128:
                fin.add(p)  # its black outline
for x, y in fin:
    out.putpixel((W + x, y), dial.getpixel((x, y)))
out.save('src/assets/effects/sundial.png')
print(len(fin), 'pixels of fin, x', min(p[0] for p in fin), max(p[0] for p in fin), 'y', min(p[1] for p in fin), max(p[1] for p in fin))
