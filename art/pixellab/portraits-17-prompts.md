# PixelLab prompts: portraits 17

Prompt for `portraits-17-sheet.png`: the 16 new people of New Orleans and Port Hudson.
Set the canvas to 256x256. Give PixelLab `portraits-13-sheet.png` as the style reference if it takes one.

```
Pixel art sprite sheet on a 256x256 transparent canvas: a 4 by 4 grid of 64x64 cells, one portrait
centered in each cell, nothing crossing into the next cell, no background, no frames, no text.
Each cell is a head-and-shoulders portrait of a man of the American Civil War, turned three-quarters
to the right, eyes level, head filling most of the cell, hair or hat 1-2 pixels below the top of the cell,
shoulders cut off by the bottom of the cell. Every portrait the same size and framing.
Style: detailed 64x64 pixel art portraits, crisp 1-pixel dark outline (#02020b), soft shading lit from
the top left, limited palette, no anti-aliasing, faces with clear eyes, brows and character lines.
Skin warm (#edbb8d, mid #d99e77, shade #b67959) unless another is given. Sixteen different men: different face shape, hair and beard.
Union: every coat is a dark navy frock coat (#273148, shade #11172d), never black or brown, gold shoulder straps (#d2ac69).
Confederates: every coat is blue-gray (#71797c, shade #494c55), gold on the collar (#d2ac69).
Row 1, left to right:
1. Union navy captain, about 57, round lined face, receding gray hair, gray side whiskers, shaven chin, calm.
2. Union navy commander, about 51, oval lined face, wavy gray hair, full gray beard, dark navy cap, stern.
3. Union navy captain, about 54, gaunt lined face, short gray hair, gray side whiskers, worried.
4. Confederate navy lieutenant, about 40, oval face, short dark hair, dark goatee and drooping moustache, gray cap, stern.
Row 2, left to right:
5. Confederate navy lieutenant, about 41, gaunt face, wavy dark hair, dark side whiskers and thick moustache, calm.
6. Confederate naval officer, about 32, oval face, wavy brown hair, full brown beard, curled moustache, fierce.
7. Union general, about 32, round full face, wavy dark hair, thick dark moustache, shaven chin, boisterous.
8. Union infantry captain, a black man about 37, brown skin (#8a5a3c, mid #70462e, shade #543322), oval handsome face, short black hair, neat black goatee and moustache, dark blue kepi, calm and proud.
Row 3, left to right:
9. Union general, about 34, oval face, receding brown hair, full brown beard, calm.
10. Union general, about 41, oval lined face, receding graying hair, long side whiskers joined to a thick moustache, shaven chin, calm.
11. Union general, about 50, gaunt lined face, short gray hair, full gray beard, stern.
12. Union general, about 59, small gaunt lined face, wavy white hair, white side whiskers, shaven upper lip and chin, very stern and disapproving.
Row 4, left to right:
13. Union cavalry colonel, about 36, long gaunt face, wavy dark hair, very long full dark beard, black slouch hat, uneasy.
14. Confederate colonel, about 28, oval face, wavy dark hair, dark goatee and thick moustache, calm.
15. Confederate general, about 38, round face, receding brown hair, full brown beard, worried.
16. Confederate colonel, about 46, round lined face, short gray beard, drooping gray moustache, gray slouch hat, stern.
```

## Who they are

New Orleans: 1. **Theodorus Bailey** (`tbailey`), 2. **Charles S. Boggs** (`csboggs`), 3. **Henry H. Bell** (`hhbell`), 4. **Alexander F. Warley** (`warley`),
5. **Thomas B. Huger** (`huger`), 6. **Beverley Kennon** (`kennon`)

Port Hudson: 7. **William Dwight** (`dwight`), 8. **André Cailloux** (`cailloux`), 9. **Cuvier Grover** (`grover`), 10. **Christopher C. Augur** (`augur`),
11. **Thomas W. Sherman** (`twsherman`), 12. **Neal Dow** (`dow`), 13. **Benjamin Grierson** (`grierson`), 14. **Isaiah G. W. Steedman** (`igwsteedman`),
15. **William N. R. Beall** (`beall`), 16. **William R. Miles** (`wrmiles`)

The looks come from the drawn portraits in `LOOKS` (`src/ui/portraits.ts`) and general knowledge, not from photographs, and
the ages are rough. Where there is a wartime photograph, check it and change the line to match.
