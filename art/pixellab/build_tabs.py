"""Make src/assets/menu/tabs.png, the tabs on top of a box, from menu-tab.png: the open one, and under it a closed one in darker paper.

Run from the project folder: python art/pixellab/build_tabs.py. Needs Pillow.
"""
from pathlib import Path

from PIL import Image

HERE = Path(__file__).parent
tab = Image.open(HERE / 'menu-tab.png').convert('RGBA')
closed = tab.copy()
closed.putdata([(int(r * 0.72), int(g * 0.68), int(b * 0.6), a) for r, g, b, a in tab.getdata()])
sheet = Image.new('RGBA', (tab.width, tab.height * 2))
sheet.paste(tab, (0, 0))
sheet.paste(closed, (0, tab.height))
sheet.save(HERE.parent.parent / 'src' / 'assets' / 'menu' / 'tabs.png')
print(sheet.size, tab.getbbox(), [tab.getpixel((x, 20)) for x in range(0, 14)])
