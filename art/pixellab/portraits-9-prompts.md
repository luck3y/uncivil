# PixelLab prompts: portraits 9

Prompt for `portraits-9-sheet.png`: the people of Galveston and Mobile Bay, and Albert Myer of the Signal Corps, who are
drawn from `LOOKS` in `src/ui/portraits.ts` until it is made. Made to match sheets 1 to 8; give PixelLab
`portraits-8-sheet.png` as the style reference if it takes one. What every portrait shares is in
[portraits-8-prompts.md](portraits-8-prompts.md). Farragut and Magruder are on sheet 8 already.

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
Union army: dark navy frock coat (#273148, shade #11172d), never black, gold shoulder straps (#d2ac69).
Union navy: the same navy coat, double-breasted, two rows of gold buttons, white shirt and black bow tie.
Confederates: blue-gray coat (#71797c, shade #494c55), gold on the collar (#d2ac69).
Row 1, left to right:
1. Union army major, about 33, thin face, dark hair, dark moustache and pointed goatee, clever eyes.
2. Union army colonel, about 40, broad tired face, brown hair, full brown beard, dark blue kepi.
3. Union navy commander, about 46, long face, graying side whiskers, clean chin, proud, navy cap with a gold band.
4. Union navy commander, about 41, dark wavy hair, full dark beard, calm and brave.
Row 2, left to right:
5. Union navy lieutenant, about 25, very young, clean-shaven, fair hair, gentle face.
6. Union navy commander, about 51, dark hair going gray, neat gray beard, thoughtful and courteous.
7. Union navy captain, about 52, slim, balding, gray moustache and short gray beard, unruffled.
8. Union navy commander, about 38, round face, brown hair, thick brown moustache and side whiskers, eager.
Row 3, left to right:
9. Union navy captain, about 54, gray hair, gray side whiskers, clean chin, worried frown, navy cap with a gold band.
10. Union army general, about 42, gaunt, black wavy hair, short black beard and drooping moustache, fierce stare.
11. Harbor pilot, a civilian, about 50, weathered red face, gray chin beard, black peaked cap, plain dark pea jacket, startled.
12. Confederate army general, about 56, white hair and full white beard, stern old sailor's face.
Row 4, left to right:
13. Steamboat captain, about 33, dark hair, thick dark moustache, wide-brimmed black hat, plain gray coat without gold, daring grin.
14. Confederate army major, about 54, gray hair, short gray beard, sad kind eyes.
15. Confederate admiral, about 63, clean-shaven, white hair thin on top, hawk nose, jaw set, gray navy coat with gold buttons.
16. Confederate navy commander, about 47, brown hair, full brown beard, steady, gray navy coat, gray cap with a gold band.
```

## Who they are

1. **Albert J. Myer** (`myer`), 2. **Isaac S. Burrell** (`burrell`), 3. **William B. Renshaw** (`renshaw`), 4. **Jonathan M. Wainwright** (`wainwright`)
5. **Edward Lea** (`edwardlea`), 6. **Tunis Craven** (`craven`), 7. **Percival Drayton** (`drayton`), 8. **James E. Jouett** (`jouett`)
9. **James Alden** (`alden`), 10. **Gordon Granger** (`granger`, who shares a face with other officers now), 11. **John Collins**, the Tecumseh's pilot (`collins`), 12. **Richard L. Page** (`page`)
13. **Leon Smith** (`leonsmith`), 14. **Albert M. Lea** (`albertlea`), 15. **Franklin Buchanan** (`buchanan`), 16. **James D. Johnston** (`jdjohnston`)

The looks are not from photographs, and several ages are guesses. Check a wartime photograph where there is one, above all
for Buchanan, Craven, Drayton, Granger and Myer, and change the line to match.
