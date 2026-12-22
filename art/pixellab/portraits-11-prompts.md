# PixelLab prompts: portraits 11

Prompt for `portraits-11-sheet.png`: 16 officers who shared the faces of `portraits-officers-sheet.png` before.
Give PixelLab `portraits-10-sheet.png` as the style reference if it takes one.

## The whole sheet

```
Pixel art sprite sheet on a 256x256 transparent canvas: a 4 by 4 grid of 64x64 cells, one portrait
centered in each cell, nothing crossing into the next cell, no background, no frames, no text.
Each cell is a head-and-shoulders portrait of a man of the American Civil War, turned three-quarters
to the right, eyes level, head filling most of the cell, hair 1-2 pixels below the top of the cell,
shoulders cut off by the bottom of the cell. Every portrait the same size and framing.
Style: detailed 64x64 pixel art portraits, crisp 1-pixel dark outline (#02020b), soft shading lit from
the top left, limited palette, no anti-aliasing, faces with clear eyes, brows and character lines.
Skin warm (#edbb8d, mid #d99e77, shade #b67959). Each man looks distinct: different face shape, hair and beard.
Union army: every coat is a dark navy frock coat (#273148, shade #11172d), never black or brown, gold shoulder straps (#d2ac69).
Confederates: every coat is blue-gray (#71797c, shade #494c55), gold on the collar (#d2ac69).
Row 1, left to right:
1. Union general, about 37, gaunt, dark hair, long drooping dark moustache, no beard, navy kepi, sharp and scornful.
2. Union general, about 43, thin lined face, receding gray hair, drooping gray moustache, no beard, stern.
3. Union cavalry general, about 27, very young, brown wavy hair, brown moustache and small goatee, black slouch hat, confident.
4. Union general, about 54, tall gaunt lined face, white hair, very long drooping white moustache, no beard, fierce old soldier.
Row 2, left to right:
5. Union general, about 35, brown hair, drooping brown moustache, no beard, tall black felt hat, cool and steady.
6. Union officer, about 42, broad kind face, brown hair, full brown beard, navy kepi, honest and cheerful.
7. Union general, about 53, thin lined face, receding gray hair, large gray side whiskers joined to the moustache, bare chin, stern.
8. Union general, about 34, narrow face, brown wavy hair, small round spectacles, reddish-brown beard and curled moustache, intellectual.
Row 3, left to right:
9. Union colonel, about 34, gaunt, dark wavy hair, dark moustache and goatee, navy kepi, furious and determined.
10. Union general, about 47, big heavy round face, thick untidy dark hair, drooping dark moustache, no beard, bull-necked, defiant.
11. Union general, about 39, round face, dark hair, short full dark beard, navy kepi, cautious and worried.
12. Union general, about 41, square face, brown hair, full brown beard, black slouch hat, grim.
Row 4, left to right:
13. Confederate general, about 37, high forehead, receding dark hair, small spectacles, very full dark beard, calm and devout.
14. Confederate general, about 37, dark wavy hair, drooping dark moustache and goatee, handsome, anxious.
15. Confederate general, about 41, stout round face, thick curly black hair, huge bushy black beard, calm.
16. Confederate general, about 52, heavy lined face, wild dark hair going gray, small goatee, arrogant politician's scowl.
```

## Who they are

1. **Charles Griffin** (`griffin`), 2. **George W. Getty** (`getty`), 3. **James H. Wilson** (`wilson`), 4. **Charles F. Smith** (`cfsmith`)
5. **John Gibbon** (`gibbon`), 6. **Rutherford B. Hayes** (`hayes`), 7. **William H. Emory** (`emory`), 8. **Carl Schurz** (`schurz`)
9. **Emerson Opdycke** (`opdycke`), 10. **James Steedman** (`steedman`), 11. **William B. Franklin** (`franklin`), 12. **Alvin Hovey** (`hovey`)
13. **E. Kirby Smith** (`kirbysmith`), 14. **Barnard Bee** (`bee`), 15. **Lafayette McLaws** (`mclaws`), 16. **Robert Toombs** (`toombs`)

The looks come from the old drawings in `LOOKS` (`src/ui/portraits.ts`) and general knowledge, not from photographs, and the ages are
rough. Where there is a wartime photograph, check it and change the line to match.
