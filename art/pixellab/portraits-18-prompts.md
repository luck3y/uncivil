# PixelLab prompts: portraits 18

Prompt for `portraits-18-sheet.png`: the seven new people of Island No. 10, the two surgeons of the medical corps, and seven
for battles that may come later (Seven Pines, Chantilly, Corinth).
Set the canvas to 256x256. Give PixelLab `portraits-17-sheet.png` as the style reference if it takes one.

```
Pixel art sprite sheet on a 256x256 transparent canvas: a 4 by 4 grid of 64x64 cells, one portrait
centered in each cell, nothing crossing into the next cell, no background, no frames, no text.
Each cell is a head-and-shoulders portrait of a man of the American Civil War, turned three-quarters
to the right, eyes level, head filling most of the cell, hair or hat 1-2 pixels below the top of the cell,
shoulders cut off by the bottom of the cell. Every portrait the same size and framing.
Style: detailed 64x64 pixel art portraits, crisp 1-pixel dark outline (#02020b), soft shading lit from
the top left, limited palette, no anti-aliasing, faces with clear eyes, brows and character lines.
Skin warm (#edbb8d, mid #d99e77, shade #b67959). Sixteen different men: different face shape, hair and beard.
Union: every coat is a dark navy frock coat (#273148, shade #11172d), never black or brown, gold shoulder straps (#d2ac69).
Confederates: every coat is blue-gray (#71797c, shade #494c55), never navy, gold on the collar (#d2ac69).
Row 1, left to right:
1. Union engineer colonel, about 43, round face, receding brown hair, full brown beard, stern.
2. Union general, about 46, gaunt lined face, wavy gray hair, full gray beard, harsh.
3. Union general, about 39, oval face, wavy dark hair, dark side whiskers and thick moustache, shaven chin, calm and well-bred.
4. Union surgeon, about 37, gaunt face, wavy dark hair, dark goatee and drooping moustache, tired and calm.
Row 2, left to right:
5. Confederate general, about 45, gaunt lined face, receding gray hair, short gray beard, worried.
6. Confederate navy flag officer, about 62, round lined face, receding white hair, white side whiskers, shaven lip and chin, stern.
7. Confederate general, about 32, oval face, wavy dark hair, dark goatee and moustache, proud and easily offended.
8. Confederate colonel, about 33, handsome oval face, wavy black hair, thick black moustache, shaven chin, sly.
Row 3, left to right:
9. Confederate surgeon, about 27, long gaunt face, receding dark hair, drooping dark moustache, black collar, calm.
10. Confederate general, about 46, broad lined face, short graying hair, full graying beard, sour.
11. Confederate general, about 56, heavy round face, short gray hair, thick gray moustache, shaven chin, offended.
12. Confederate general, about 40, small oval face, receding brown hair, full brown beard, cheerful.
Row 4, left to right:
13. Union general, about 44, short, broad face, thick dark hair, dark goatee and moustache, determined.
14. Union general, about 54, round lined face, thin gray hair, gray side whiskers, fatherly.
15. Union general, about 44, long face, wavy dark hair, full dark beard, shrewd.
16. Union general, about 37, round face, receding brown hair, clean shaven, hearty.
```

## Who they are

Island No. 10: 1. **Josiah W. Bissell** (`jwbissell`), 2. **Eleazer A. Paine** (`eapaine`), 3. **Schuyler Hamilton** (`schamilton`),
5. **William W. Mackall** (`mackall`), 6. **George N. Hollins** (`hollins`), 7. **Lucius M. Walker** (`lmwalker`), 8. **Edward W. Gantt** (`gantt`)

The medical corps: 4. **Jonathan Letterman** (`letterman`), 9. **Hunter McGuire** (`hmcguire`)

Not in the game yet: 10. **John P. McCown**, 11. **Benjamin Huger**, 12. **Dabney H. Maury**, 13. **Isaac I. Stevens**, 14. **Silas Casey**,
15. **John M. Palmer**, 16. **Richard J. Oglesby**

The looks come from the drawn portraits in `LOOKS` (`src/ui/portraits.ts`) and general knowledge, not from photographs, and
the ages are rough. Where there is a wartime photograph, check it and change the line to match.
