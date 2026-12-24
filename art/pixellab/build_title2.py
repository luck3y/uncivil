"""Make src/assets/menu/title.png from luck3y's sign (title-sign-2.jpg): cut it out of its dark, glowing background.

The sign has an almost black outline all the way round. The background is filled in from the edges up to that line; what is
left over, without the sparks, is the sign. It is made as large as it is shown on the main menu, 496 pixels wide.

  python build_title2.py            needs Pillow, numpy and opencv-python
"""
from pathlib import Path
import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src' / 'assets' / 'menu' / 'title.png'
WIDTH = 494  # and a pixel of outline on each side

rgb = np.array(Image.open(HERE / 'title-sign-2.jpg').convert('RGB'))
soft = cv2.bilateralFilter(rgb, 5, 20, 3).astype(int)
# the outline, and everything lighter or bluer than the glow can be
line = soft[..., 1] < 14
inside = (soft.max(axis=2) > 120) | (soft[..., 2] > soft[..., 0] + 4)
wall = cv2.morphologyEx((line | inside).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((3, 3), np.uint8))
wall[:290] = wall[730:] = 0  # the picture's own dark bands above and below
flood = np.zeros((rgb.shape[0] + 2, rgb.shape[1] + 2), np.uint8)
seen = wall.copy()
cv2.floodFill(seen, flood, (0, 0), 2)
sign = (seen != 2).astype(np.uint8)
sign = cv2.morphologyEx(sign, cv2.MORPH_OPEN, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (9, 9)))
n, marks, stats, _ = cv2.connectedComponentsWithStats(sign, connectivity=4)
sign = (marks == 1 + stats[1:, cv2.CC_STAT_AREA].argmax()).astype(np.uint8)
ys, xs = np.where(sign)
box = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
cut = Image.fromarray(np.dstack([rgb, sign * 255]).astype(np.uint8)).crop(box)
# colors weighted by what is there, so that no glow bleeds into the edge
h = round(cut.height * WIDTH / cut.width)
a = np.array(cut).astype(np.float32)
a[..., :3] *= a[..., 3:] / 255
small = cv2.resize(a, (WIDTH, h), interpolation=cv2.INTER_AREA)
al = small[..., 3:]
col = np.where(al > 0, small[..., :3] * 255 / np.maximum(al, 1), 0)
out = np.pad(np.dstack([col, np.where(al > 127, 255, 0)]).clip(0, 255).astype(np.uint8), ((1, 1), (1, 1), (0, 0)))
# the line is thin in places: draw it once around everything
rim = (cv2.dilate(out[..., 3], cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))) > 0) & (out[..., 3] == 0)
out[rim] = (24, 12, 6, 255)
Image.fromarray(out).save(OUT, optimize=True)
print(box, out.shape)
