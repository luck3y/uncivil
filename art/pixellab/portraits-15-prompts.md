# PixelLab prompts: portraits 15

Prompt for `portraits-15-sheet.png`: the four commanders at Memphis who still have drawn portraits.
Set the canvas to 128x128. Give PixelLab `portraits-13-sheet.png` as the style reference if it takes one.

```
Pixel art sprite sheet on a 128x128 transparent canvas: a 2 by 2 grid of 64x64 cells, one portrait
centered in each cell, nothing crossing into the next cell, no background, no frames, no text.
Each cell is a head-and-shoulders portrait of a man of the American Civil War, turned three-quarters
to the right, eyes level, head filling most of the cell, hair or hat 1-2 pixels below the top of the cell,
shoulders cut off by the bottom of the cell. Every portrait the same size and framing.
Style: detailed 64x64 pixel art portraits, crisp 1-pixel dark outline (#02020b), soft shading lit from
the top left, limited palette, no anti-aliasing, faces with clear eyes, brows and character lines.
Skin warm (#edbb8d, mid #d99e77, shade #b67959). Each man looks distinct: different face shape, hair and beard.
Union: every coat is a dark navy frock coat (#273148, shade #11172d), never black or brown, gold shoulder straps (#d2ac69).
Confederates: every coat is blue-gray (#71797c, shade #494c55), gold on the collar (#d2ac69).
Row 1, left to right:
1. Union navy flag officer, about 55, round lined face, receding gray hair, gray side whiskers joined to a thick gray moustache, shaven chin, calm and scholarly.
2. Union colonel, about 41, long gaunt face, dark wavy hair, very long full dark beard, stern.
Row 2, left to right:
3. Confederate river steamboat captain, about 45, oval weathered face, brown wavy hair, full brown beard, brown slouch hat, worried.
4. Confederate militia general, about 36, thin gaunt face, short brown hair, drooping brown moustache and goatee, white slouch hat with a tall white feather, theatrical and proud.
```

## Who they are

1. **Charles H. Davis** (`chdavis`), 2. **Alfred W. Ellet** (`awellet`), 3. **James E. Montgomery** (`jemontgomery`), 4. **M. Jeff Thompson** (`mjthompson`)

The looks come from the drawn portraits in `LOOKS` (`src/ui/portraits.ts`) and general knowledge, not from photographs, and
the ages are rough. Where there is a wartime photograph, check it and change the line to match.
