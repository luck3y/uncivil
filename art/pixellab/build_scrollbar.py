"""Cut the scrollbar and the slider out of the PixelLab sheet.

Run from the project folder: python art/pixellab/build_scrollbar.py
Needs Pillow and NumPy. Writes src/assets/menu/scrollbar.png, 144x144:
  x 0:   the up and down buttons, 36x36, each normal and pressed (up, up pressed, down, down pressed from the top)
  x 36:  the track, 36x78: top end 27, a middle that stretches 24, bottom end 27
  x 72:  the block, 36x55: top cap 19, a middle that stretches 16, bottom cap 20
  x 108: the grip, 36x29, laid over the middle of the block
and src/assets/menu/slider.png, 76x31: the groove, 48x24 (left end 16, a middle that stretches 16, right end 16),
then the round brass knob, 28x31.
"""
import numpy as np
from PIL import Image

sheet = Image.open('art/pixellab/scrollbar-sheet.png').convert('RGBA')


def cell(col, row, left=0, top=0, right=64, bottom=64):
    return sheet.crop((col * 64 + left, row * 64 + top, col * 64 + right, row * 64 + bottom))


def crisp(picture):
    a = np.array(picture)
    a[..., 3] = np.where(a[..., 3] > 110, 255, 0)
    return Image.fromarray(a)


out = Image.new('RGBA', (144, 144))
# the first up button has a brass rim that the others lack, so the up button is the down one turned over
button = lambda col: crisp(cell(col, 0, 3, 3, 61, 61).resize((36, 36), Image.LANCZOS))
for i, picture in enumerate((button(2).transpose(Image.FLIP_TOP_BOTTOM), button(1), button(2), button(3))):
    out.paste(picture, (0, i * 36))
for y, piece in ((0, cell(0, 1, 14, 3, 50, 30)), (27, cell(1, 1, 14, 20, 50, 44)), (51, cell(2, 1, 14, 34, 50, 61))):
    out.paste(piece, (36, y))
for y, piece in ((0, cell(0, 2, 14, 3, 50, 22)), (19, cell(3, 2, 14, 24, 50, 40)), (35, cell(3, 2, 14, 44, 50, 64))):
    out.paste(piece, (72, y))
out.paste(cell(2, 2, 14, 21, 50, 50), (108, 0))
out.save('src/assets/menu/scrollbar.png', optimize=True)

slider = Image.new('RGBA', (76, 31))
for x, piece in ((0, cell(0, 3, 2, 24, 18, 48)), (16, cell(1, 3, 20, 24, 36, 48)), (32, cell(2, 3, 45, 24, 61, 48))):
    slider.paste(piece, (x, 0))
slider.paste(cell(3, 1, 18, 18, 46, 49), (48, 0))
slider.save('src/assets/menu/slider.png', optimize=True)
