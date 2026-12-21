"""
Lighten the Confederate soldiers' grays and butternuts, so they stand out on brown roads and dark woods.

build_soldiers.py and build_horse_artillery.py use it, part of the way, for the light sheets whose riders and
gunners came out a mid gray.
Outlines, faces, hands and anything dark (belts, boots, black horses) keep their colours; only the cloth gets
lighter, keeping its own light and shade.
"""
import colorsys
from PIL import Image


def lighten_pixel(r, g, b, butternut=True):
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    deg = h * 360
    if s < 0.16 and 0.33 <= v <= 0.75:
        # gray cloth: lifted towards a pale cadet gray, the shading kept, a touch cooler
        v = 0.6 + (v - 0.33) * 0.75
        s = min(s, 0.06)
        h = 0.6 if s > 0 else h
    elif butternut and 18 <= deg <= 45 and 0.25 <= s <= 0.55 and 0.38 <= v <= 0.7:
        # butternut cloth: lighter and a little paler; skin is brighter than this and is left alone
        v = min(1, v * 1.3)
        s *= 0.8
    else:
        return r, g, b
    nr, ng, nb = colorsys.hsv_to_rgb(h, s, v)
    return round(nr * 255), round(ng * 255), round(nb * 255)


def lighten(im, butternut=True, amount=1.0):
    """A lighter copy of an RGBA image. Leave butternut off where wood, bronze or horses share its browns.
    `amount` below 1 goes only part of the way, for figures that are already fairly light."""
    out = im.convert('RGBA').copy()
    px = out.load()
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if a:
                nr, ng, nb = lighten_pixel(r, g, b, butternut)
                px[x, y] = (round(r + (nr - r) * amount), round(g + (ng - g) * amount), round(b + (nb - b) * amount), a)
    return out
