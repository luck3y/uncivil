"""Make src/assets/portraits/*.png from the PixelLab portrait sheets, with small mends."""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'portraits'
OUT.mkdir(parents=True, exist_ok=True)

sheet = Image.open(HERE / 'portraits-1-sheet.png').convert('RGBA')
# Jackson's eyes came without pupils
for x in (163, 173):
    for y in (217, 218):
        sheet.putpixel((x, y), (47, 88, 120, 255))
# a white fleck on Cheatham's forehead
for y in range(203, 207):
    for x in range(31, 34):
        if sheet.getpixel((x, y))[2] > 200:
            sheet.putpixel((x, y), (247, 210, 177, 255))
sheet.save(OUT / 'portraits-1.png', optimize=True)
