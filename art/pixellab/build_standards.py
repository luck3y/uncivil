"""Puts the flags of the Units screen in src/assets/flags/standards.png: standard-*.png, 128x96 each, ten to a row,
with a clear edge of GAP round each, or the next one shows at the edge of a flag drawn small. The names are in the
same order in FRAMES of src/scenario/flags.ts."""
from pathlib import Path
from PIL import Image

here = Path(__file__).parent
ACROSS = 10
GAP = 2
W, H = 128 + 2 * GAP, 96 + 2 * GAP
names = ['union', 'confederate', 'irish', 'texas', 'blank', 'hardee', 'polk', 'vandorn', 'potomac', 'palmetto',
         'virginia', 'tennessee', 'bragg', 'mccown', 'bowen', 'cumming', 'peninsula', 'stainless', 'cherokee', 'missouri',
         'hood', 'stewart', 'stewart-division', 'stewart-brigade', 'cumberland', 'thetennessee', 'sheridan', 'custer', 'wilson', 'guidon',
         'regiment', 'signal', 'hospital', 'headquarters', 'blue', 'red', 'yellow', 'rounds', 'xxi', 'xxi-1',
         'xxi-2', 'xxi-3', 'white-1', 'white-2', 'white-3', 'white-4', 'blue-1', 'blue-2', 'blue-3', 'blue-4',
         'third-1', 'third-2', 'third-3', 'third-4']


def clean(im):
    """Without the specks beside the cloth: anything of fewer than 8 pixels that touches nothing else."""
    px, seen = im.load(), set()
    for start in [(x, y) for y in range(im.height) for x in range(im.width)]:
        if start in seen or not px[start][3]:
            continue
        seen.add(start)
        part = [start]
        for x, y in part:
            for n in [(x + i, y + j) for i in (-1, 0, 1) for j in (-1, 0, 1)]:
                if 0 <= n[0] < im.width and 0 <= n[1] < im.height and n not in seen and px[n][3]:
                    seen.add(n)
                    part.append(n)
        if len(part) < 8:
            for p in part:
                px[p] = (0, 0, 0, 0)
    return im


sheet = Image.new('RGBA', (W * ACROSS, H * -(-len(names) // ACROSS)))
for i, name in enumerate(names):
    flag = clean(Image.open(here / f'standard-{name}.png').convert('RGBA').resize((128, 96), Image.NEAREST))
    sheet.paste(flag, (W * (i % ACROSS) + GAP, H * (i // ACROSS) + GAP))
sheet.save(here.parent.parent / 'src/assets/flags/standards.png', optimize=True)
