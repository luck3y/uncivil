# PixelLab prompts: portraits 12

Prompt for a sheet to be saved as `portraits-12-sheet.png`: 16 of the 34 officers who still share the faces of
`portraits-officers-sheet.png`.
Give PixelLab `portraits-11-sheet.png` as the style reference if it takes one.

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
1. Union artillery officer, about 43, broad face, graying dark hair, short gray beard and thick moustache, navy kepi, methodical.
2. Union officer, about 39, round face, thick curly dark hair, drooping dark moustache and small goatee, easygoing.
3. Union artillery captain, about 43, weathered square face, dark hair, thick full dark beard, navy kepi, hard-swearing and fierce.
4. Union general, about 31, neat small face, dark wavy hair, large drooping black moustache, no beard, navy kepi, dapper.
Row 2, left to right:
5. Union general, about 36, slim scholarly face, brown wavy hair, trimmed full brown beard, thoughtful.
6. Union general, about 33, lean sunburned face, short brown hair, short brown beard, navy kepi, railroad engineer, energetic.
7. Union general, about 43, high forehead, receding dark hair, long full dark beard, steady.
8. Union officer, about 33, long face, sandy hair brushed back, full sandy beard, resolute.
Row 3, left to right:
9. Union general, about 49, wiry lined face, thin gray hair, full gray beard, small steel spectacles, tough.
10. Union officer, about 32, round face, light brown hair, brown moustache and pointed goatee, navy kepi, stubborn.
11. Union general, about 40, round face, thinning light brown hair, reddish moustache and small goatee, critical frown.
12. Union general, about 36, strong face, dark wavy hair, full dark beard, black slouch hat, hot-tempered.
Row 4, left to right:
13. Confederate general, about 27, young handsome face, dark wavy hair, full soft dark beard, modest and calm.
14. Confederate general, about 45, lined oval face, receding gray hair, full gray beard, worried.
15. Confederate general, about 47, thin face, black hair, long drooping black moustache and pointed goatee, gray kepi, proud.
16. Confederate general, about 48, scholarly face, receding gray hair, full gray beard, mild attentive eyes.
```

## Who they are

1. **William F. Barry** (`barry`), 2. **Samuel D. Sturgis** (`sturgis`), 3. **James Totten** (`totten`), 4. **Daniel Butterfield** (`butterfield`)
5. **Jacob D. Cox** (`cox`), 6. **Grenville M. Dodge** (`dodge`), 7. **Mortimer Leggett** (`leggett`), 8. **John C. Starkweather** (`starkweather`)
9. **Andrew J. Smith** (`ajsmith`), 10. **William B. Hazen** (`hazen`), 11. **William F. "Baldy" Smith** (`wfsmith`), 12. **David S. Stanley** (`stanley`)
13. **Robert F. Hoke** (`hoke`), 14. **Carter L. Stevenson** (`stevenson`), 15. **Lloyd Tilghman** (`tilghman`), 16. **Maxcy Gregg** (`gregg`)

The looks come from the old drawings in `LOOKS` (`src/ui/portraits.ts`) and general knowledge, not from photographs, and the ages are
rough. Where there is a wartime photograph, check it and change the line to match.
