"""Make src/assets/menu/backdrop.png: the title background, 320x180, with a morning sky behind it."""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'menu'
OUT.mkdir(parents=True, exist_ok=True)

W, H = 320, 180
HORIZON = 92
SKY = [(86, 136, 176), (112, 158, 188), (143, 180, 196), (177, 199, 196), (209, 212, 187), (232, 216, 170), (241, 210, 148)]
BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]

sky = Image.new('RGBA', (W, H))
for y in range(H):
    at = min(1, y / HORIZON) * (len(SKY) - 1)
    for x in range(W):
        # mostly flat bands, dotted into each other where they meet
        step = min(1, max(0, (at % 1 - 0.5) * 2.2 + 0.5))
        i = int(at) + (step > (BAYER[y % 4][x % 4] + 0.5) / 16)
        sky.putpixel((x, y), SKY[min(i, len(SKY) - 1)] + (255,))

land = Image.open(HERE / 'title-background.png').convert('RGBA').crop((2, 8, 2 + W, 8 + H))
sky.alpha_composite(land)
sky.convert('RGB').save(OUT / 'backdrop.png', optimize=True)
