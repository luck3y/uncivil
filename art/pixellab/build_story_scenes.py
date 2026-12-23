"""Finish the backdrops of the short scenes between campaigns.

Run from the project folder: python art/pixellab/build_story_scenes.py
Needs Pillow and NumPy. Reads art/pixellab/story-<name>.png as PixelLab made them, 344x192, and writes
src/assets/scenes/story-<name>.png. Seven of them came as a 320x180 picture in a white frame: the frame and the
faint line inside it are cut off, and the picture carried on to the edges as in a mirror. The river's water is
made browner, the weeds in front of the railroad and two boat-like specks behind Fort Sumter are taken out.
"""
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'src/assets/scenes'
NAMES = ('camp', 'road', 'river', 'bluff', 'mountains', 'burning', 'winter', 'trenches', 'harbor', 'valley', 'prairie', 'richmond')
TRIM = 4  # the line inside the frame, which shows only on flat ground and water


def unframe(a, flat):
    """Without the white frame; `flat` is the first row of the plain strip or water at the bottom."""
    solid = a.min(2) < 245
    ys, xs = np.where(solid.mean(1) > 0.5)[0], np.where(solid.mean(0) > 0.5)[0]
    if xs[0] == 0:
        return a

    def spread(trim):
        top, left, bottom, right = ys[0], xs[0] + trim, ys[-1] - trim, xs[-1] - trim
        return np.pad(a[top:bottom + 1, left:right + 1], ((top, 191 - bottom), (left, 343 - right), (0, 0)), mode='symmetric')
    out = spread(0)
    out[flat:] = spread(TRIM)[flat:]
    return out


def river(a):
    water = a[115:].astype(float) * (1.5, 1.27, 1.12)
    a[115:] = water.clip(0, 255).astype(np.uint8)


def mountains(a):
    """Plain gravel in front of the track: the clean middle of the strip, repeated to both sides."""
    clean = a[171:, 124:208]
    row = np.concatenate([clean, clean[:, ::-1]], axis=1)
    a[171:] = np.concatenate([row] * 3, axis=1)[:, 44:388]


def harbor(a):
    """Clear the sky line right of the shore's end."""
    part = a[95:109, 302:]
    for line in part:
        dark = line.sum(1) < 200
        if dark.any() and not dark.all():
            line[dark] = line[~dark][0]


if __name__ == '__main__':
    for name in NAMES:
        a = unframe(np.array(Image.open(HERE / f'story-{name}.png').convert('RGB')), 126 if name in ('bluff', 'harbor') else 149).copy()
        fix = {'river': river, 'mountains': mountains, 'harbor': harbor}.get(name)
        if fix:
            fix(a)
        assert a.shape == (192, 344, 3)
        Image.fromarray(a).save(OUT / f'story-{name}.png')
