"""Puts the flags of the Units screen side by side in src/assets/flags/standards.png: standard-*.png, 128x96 each."""
from pathlib import Path
from PIL import Image

here = Path(__file__).parent
names = ['union', 'confederate', 'irish', 'texas', 'blank', 'hardee', 'polk', 'vandorn', 'potomac', 'palmetto']
sheet = Image.new('RGBA', (128 * len(names), 96))
for i, name in enumerate(names):
    sheet.paste(Image.open(here / f'standard-{name}.png').convert('RGBA').resize((128, 96), Image.NEAREST), (128 * i, 0))
sheet.save(here.parent.parent / 'src/assets/flags/standards.png', optimize=True)
