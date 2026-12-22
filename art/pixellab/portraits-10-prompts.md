# PixelLab prompts: portraits 10

Prompt for `portraits-10-sheet.png`: the seven people of Hampton Roads who were drawn from `LOOKS` in `src/ui/portraits.ts`
before, and nine for battles that may come later (New Orleans, Memphis, Island No. 10, Port Hudson). Made to match sheets 1 to 9;
give PixelLab `portraits-9-sheet.png` as the style reference if it takes one.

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
1. Union navy captain, about 63, round lined face, white hair thin on top, white side whiskers, worried, navy cap with a gold band.
2. Union navy lieutenant, about 32, dark wavy hair, full dark beard, stubborn and proud.
3. Union navy lieutenant, about 35, brown wavy hair, brown side whiskers and moustache, calm and brave.
4. Union navy lieutenant, about 44, thin face, receding dark hair, very long dark beard, pale and steady.
Row 2, left to right:
5. Union navy lieutenant, about 22, very young, dark wavy hair, small dark moustache, eager.
6. Confederate navy lieutenant, about 40, gaunt, receding dark hair, full dark beard, stern, gray navy coat.
7. Confederate navy commander, about 50, round lined face, gray hair, full gray beard, gray cap with a gold band.
8. Union navy flag officer, about 55, square face, gray hair, thick gray chin beard, no moustache, grim and devout.
Row 3, left to right:
9. Union navy commander, about 48, strong face, black hair, very full black beard, bold grin.
10. Union navy commander, about 53, long face, gray hair, clean-shaven, quiet and determined.
11. Union army colonel of engineers, about 52, thin face, gray beard, spectacles, inventor's eyes.
12. Union army general, about 27, tall forehead, dark hair, dark moustache and goatee, serious.
Row 4, left to right:
13. Confederate navy commander, about 40, brown wavy hair, brown moustache and side whiskers, gray navy coat, weary.
14. Riverboat captain, a civilian, about 45, red face, black chin beard, tall black hat, plain brown coat, swaggering.
15. Confederate army general, about 40, dark hair, clean chin, dark moustache, tidy, anxious.
16. Swedish-American inventor, a civilian, about 58, square face, gray side whiskers, black coat and black bow tie, impatient.
```

## Who they are

1. **Gershom J. Van Brunt** (`vanbrunt`), 2. **George U. Morris** (`gumorris`), 3. **Joseph B. Smith** (`jbsmith`), 4. **John L. Worden** (`worden`)
5. **Samuel Dana Greene** (`sdgreene`), 6. **Catesby ap Roger Jones** (`cjones`), 7. **John R. Tucker** (`jrtucker`), 8. **Andrew H. Foote** (`foote`)
9. **David Dixon Porter** (`ddporter`), 10. **Henry Walke** (`walke`), 11. **Charles Ellet Jr.** (`ellet`), 12. **Godfrey Weitzel** (`weitzel`)
13. **A spare Confederate navy officer** (`csnavy`), 14. **A spare riverboat captain** (`riverboat`), 15. **Johnson K. Duncan** (`jkduncan`), 16. **John Ericsson** (`ericsson`)

The looks are not from photographs, and several ages are guesses; Morris's is only a guess. Check a wartime photograph where
there is one, above all for Worden, Greene, Porter, Foote and Ericsson, and change the line to match.
