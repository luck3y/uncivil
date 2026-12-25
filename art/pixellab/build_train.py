"""Cuts the troop train out of confederate-train.png, made with PixelLab's create_image_pro_flash (176x44, seed 11).

The last car of the picture is cut off by its edge, so it goes, and the whole car is there twice, once mirrored.
Run from the repo root: python art/pixellab/build_train.py
"""
from PIL import Image, ImageOps

src = Image.open('art/pixellab/confederate-train.png').convert('RGBA')
FROM, CAR, END, HIGH = 20, (24, 78), 175, 39  # the coupling before the whole car, the car, the cowcatcher's tip, the wheels
rest = src.crop((FROM, 0, END, HIGH))
extra = src.crop((FROM, 0, CAR[1], HIGH))
extra.paste(ImageOps.mirror(src.crop((CAR[0], 0, CAR[1], HIGH))), (CAR[0] - FROM, 0))
out = Image.new('RGBA', (extra.width - 4 + rest.width, HIGH))
out.paste(extra.crop((4, 0, extra.width, HIGH)), (0, 0))  # nothing is coupled to the last car
out.paste(rest, (extra.width - 4, 0))
out.save('src/assets/units/confederate-train.png')
print(out.size)
