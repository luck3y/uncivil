# PixelLab prompts: portraits 19

Prompt for `portraits-19-sheet.png`: the twelve new faces of Corinth, one of them an eagle, and four more brigade commanders
from the same battle to fill the sheet.
Set the canvas to 256x256. Give PixelLab `portraits-18-sheet.png` as the style reference if it takes one.

```
Pixel art sprite sheet on a 256x256 transparent canvas: a 4 by 4 grid of 64x64 cells, one portrait
centered in each cell, nothing crossing into the next cell, no background, no frames, no text.
Each cell is a head-and-shoulders portrait, turned three-quarters to the right, eyes level, head filling
most of the cell, hair 1-2 pixels below the top of the cell, shoulders cut off by the bottom of the cell.
Every portrait the same size and framing. Fifteen are men of the American Civil War. Number 1 is a bald eagle.
Style: detailed 64x64 pixel art portraits, crisp 1-pixel dark outline (#02020b), soft shading lit from
the top left, limited palette, no anti-aliasing, faces with clear eyes, brows and character lines.
Skin warm (#edbb8d, mid #d99e77, shade #b67959). Fifteen different men: different face shape, hair and beard.
Union: every coat is a dark navy frock coat (#273148, shade #11172d), never black or brown, gold shoulder straps (#d2ac69).
Confederates: every coat is blue-gray (#71797c, shade #494c55), never navy, gold on the collar (#d2ac69).
Row 1, left to right:
1. A real bald eagle, not a man, no clothes: white feathered head, hooked yellow beak, fierce pale yellow eye, dark brown feathered shoulders, proud.
2. Union general, about 39, oval face, wavy brown hair, full brown beard, smooth and ambitious.
3. Union general, about 52, gaunt lined face, receding gray hair, gray side whiskers, shaven chin, worried.
4. Union general, about 52, round lined face, receding gray hair, full gray beard, calm.
Row 2, left to right:
5. Union general, about 47, oval lined face, short dark hair, short dark beard, stern and honest.
6. Union colonel, about 35, oval face, receding dark hair, full dark beard, steady.
7. Union colonel, about 35, oval face, wavy brown hair, brown goatee and drooping moustache, bold.
8. Union colonel, about 32, thin pale face, dark hair, dark moustache and small goatee, ill but determined.
Row 3, left to right:
9. Confederate general, about 42, round face, receding dark hair, full dark beard, unwell.
10. Confederate general, about 47, gaunt lined face, wavy gray hair, long gray beard, fearless.
11. Confederate general, about 35, round face, short dark hair, dark goatee and thick moustache, jolly.
12. Confederate colonel, about 42, oval face, wavy dark hair, full dark beard and drooping moustache, grim and brave.
Row 4, left to right:
13. Confederate general, about 39, oval face, receding dark hair, drooping dark moustache, shaven chin, tired of being blamed.
14. Confederate general, about 32, lean face, dark hair, dark moustache, shaven chin, feverish.
15. Confederate general, about 44, large heavy face, wavy brown hair, full brown beard, blunt.
16. Union general, about 55, long lined face, white hair, white beard, dignified.
```

## Who they are

1. **Old Abe** (`oldabe`), the eagle of the 8th Wisconsin, 2. **Charles S. Hamilton** (`cshamilton`), 3. **Thomas A. Davies** (`tadavies`),
4. **Thomas J. McKean** (`mckean`), 5. **Pleasant A. Hackleman** (`hackleman`), 6. **John W. Fuller** (`jwfuller`), 7. **Joseph A. Mower** (`mower`),
9. **Louis Hébert** (`hebert`), 10. **Martin E. Green** (`megreen`), 11. **William L. Cabell** (`cabell`), 12. **William P. Rogers** (`wprogers`),
13. **Mansfield Lovell** (`mlovell`)

They lead brigades at Corinth, but do not speak yet: 8. **Marcellus M. Crocker**, 14. **John B. Villepigue**, 15. **Albert Rust**,
16. **Napoleon B. Buford**

The looks come from the drawn portraits in `LOOKS` (`src/ui/portraits.ts`) and general knowledge, not from photographs, and
the ages are rough. Where there is a wartime photograph, check it and change the line to match.
If the eagle comes out as a man, or in a coat, make him alone at 64x64 with line 1.
