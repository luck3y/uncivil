"""The fog that drifts over a battle: src/assets/effects/fog.png.

Run from the root of the project: python art/pixellab/build_fog.py
Made with PixelLab (create_image_pro_flash, 256 by 128): fog-1.png and fog-2.png, a bank of fog each. Here their edges are
thinned out in a few even steps, and copies of them are laid over a sheet that repeats without a seam on every side.
"""
import numpy as np
from PIL import Image, ImageFilter

W, H, STEPS = 512, 384, 7


def bank(n: int) -> Image.Image:
    im = Image.open(f'art/pixellab/fog-{n}.png').convert('RGBA')
    im = im.crop(im.getbbox())
    pad = Image.new('RGBA', (im.width + 24, im.height + 24))
    pad.paste(im, (12, 12))
    mask = pad.getchannel('A').point(lambda a: 255 if a > 60 else 0)
    deep = np.asarray(mask.filter(ImageFilter.GaussianBlur(11)), float) / 255
    alpha = np.clip((deep - 0.18) / 0.72, 0.06, 1) * (np.asarray(mask) > 0)
    alpha = np.ceil(alpha * STEPS) / STEPS
    # its lights and darks, brought closer to white
    light = np.asarray(pad.convert('L'), float)
    light = np.clip(236 + (light - 205) * 0.7, 205, 255)
    a = (alpha * 255).astype('uint8')
    rgb = np.stack([light - 4, light, light + 2], -1).clip(0, 255).astype('uint8')
    return Image.fromarray(np.dstack([rgb, a]))


one, two = bank(1), bank(2)
over = lambda im: im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
down = lambda im: im.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
wide = lambda im, by: im.resize((round(im.width * by), round(im.height * by * 0.85)), Image.Resampling.NEAREST)
light, thick = np.zeros((H, W)), np.zeros((H, W))
# banks of several sizes that run into one another, with open ground in between
for im, x, y in [
    (wide(one, 1.5), -30, 6), (over(two), 180, 44), (wide(down(two), 1.3), 236, 88),
    (wide(down(one), 1.25), 330, 196), (over(one), 214, 246), (wide(two, 1.6), -40, 222), (down(over(one)), 60, 296),
]:
    px = np.asarray(im, float)
    ys, xs = np.mgrid[y : y + im.height, x : x + im.width]
    ys, xs = ys % H, xs % W
    more = px[..., 3] > thick[ys, xs]
    light[ys, xs] = np.where(more, px[..., 1], light[ys, xs])
    # where two meet they thicken a little, and never into solid white
    thick[ys, xs] = np.maximum(thick[ys, xs], px[..., 3]) + 0.25 * np.minimum(thick[ys, xs], px[..., 3])
thick = np.round(np.clip(thick / 255, 0, 1) * STEPS) / STEPS * 255
light = np.round(light / 6) * 6
out = np.stack([light - 4, light, light + 2, thick], -1).clip(0, 255).astype('uint8')
Image.fromarray(out).save('src/assets/effects/fog.png', optimize=True)
