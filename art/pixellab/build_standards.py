"""Puts the flags of the Units screen in src/assets/flags/standards.png: standard-*.png, 128x96 each, ten to a row. The names
are in the same order in FRAMES of src/ui/standards.ts."""
from pathlib import Path
from PIL import Image

here = Path(__file__).parent
ACROSS = 10
names = ['union', 'confederate', 'irish', 'texas', 'blank', 'hardee', 'polk', 'vandorn', 'potomac', 'palmetto',
         'virginia', 'tennessee', 'bragg', 'mccown', 'bowen', 'cumming', 'peninsula', 'stainless', 'cherokee', 'missouri',
         'hood', 'stewart', 'stewart-division', 'stewart-brigade', 'cumberland', 'thetennessee', 'sheridan', 'custer', 'wilson', 'guidon',
         'regiment', 'signal', 'hospital', 'headquarters', 'blue', 'red', 'yellow', 'rounds', 'xxi', 'xxi-1',
         'xxi-2', 'xxi-3', 'white-1', 'white-2', 'white-3', 'white-4', 'blue-1', 'blue-2', 'blue-3', 'blue-4',
         'third-1', 'third-2', 'third-3', 'third-4']
sheet = Image.new('RGBA', (128 * ACROSS, 96 * -(-len(names) // ACROSS)))
for i, name in enumerate(names):
    sheet.paste(Image.open(here / f'standard-{name}.png').convert('RGBA').resize((128, 96), Image.NEAREST), (128 * (i % ACROSS), 96 * (i // ACROSS)))
sheet.save(here.parent.parent / 'src/assets/flags/standards.png', optimize=True)
