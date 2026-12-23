"""Puts Professor Lowe in the basket of his balloon, the Intrepid: src/assets/scenes/balloon.png.

Run from the root of the project: python art/pixellab/build_balloon.py
Three frames of 128x192 side by side: he looks through his telescope, writes in his notebook, and points.
The balloon and the professor are made with PixelLab; the name on the band is lettered here.
"""
from PIL import Image

W, H = 128, 192
RIM = 157  # from this row down the front of the basket hides him
MID = 61  # the middle of the balloon

balloon = Image.open('art/pixellab/balloon-sheet.png').convert('RGBA')
LETTERS = {
    'I': ['111', '010', '010', '010', '010', '010', '111'], 'N': ['10001', '11001', '11001', '10101', '10011', '10011', '10001'],
    'T': ['11111', '00100', '00100', '00100', '00100', '00100', '00100'], 'R': ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
    'E': ['11111', '10000', '10000', '11110', '10000', '10000', '11111'], 'P': ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
    'D': ['11110', '10001', '10001', '10001', '10001', '10001', '11110'],
}
WORD = 'INTREPID'
GAP = 4
x = MID - (sum(len(LETTERS[c][0]) + GAP for c in WORD) - GAP) // 2
for c in WORD:
    for j, row in enumerate(LETTERS[c]):
        for i, on in enumerate(row):
            if on == '1':
                balloon.putpixel((x + i, 48 + j), (246, 232, 196, 255) if x + i < 90 else (206, 190, 156, 255))
    x += len(LETTERS[c][0]) + GAP

sheet = Image.new('RGBA', (W * 3, H))
for n, pose in enumerate(('telescope', 'notebook', 'pointing')):
    frame = balloon.copy()
    # turned to the west, where the enemy is
    man = Image.open(f'art/pixellab/professor-lowe-{pose}.png').convert('RGBA').transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    layer = Image.new('RGBA', (W, H))
    layer.alpha_composite(man, (20, 117))
    frame.alpha_composite(layer.crop((0, 0, W, RIM)))
    sheet.paste(frame, (n * W, 0))
sheet.save('src/assets/scenes/balloon.png')
