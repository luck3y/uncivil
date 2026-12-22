# PixelLab prompts: ambulances

Figures for the ambulances of both sides, made like the other soldier sheets so `build_soldiers.py` can cut them
(see [new-units-prompts.md](new-units-prompts.md)), and portraits for the two surgeons. Until they are made, the
game shows a wagon with a yellow hospital flag.

- Canvas 256x256, transparent background, an 8x8 grid of 32x32 cells.
- Style reference: the infantry sheet of the same side (`union-infantry-sheet.png` or
  `confederate-infantry-light-sheet.png`).
- No red crosses: the Red Cross was founded in 1863, and American ambulances did not carry its mark in this war.

Save them as `union-ambulance-sheet.png` and `confederate-ambulance-sheet.png`.

## Union ambulances

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one figure or
group centered in each cell, nothing crossing into the next cell, no ground and no shadows. American
Civil War Union ambulance corps, full body, side view turned slightly toward the viewer, all facing
right, feet and wheels 2 pixels above the bottom of the cell, all the same size. Crisp 1-pixel dark
outline, limited palette, readable at small size.
Chunky, stocky proportions, as in a matching set of chibi-style wargame figures: a big head about one
third of the figure's height, broad shoulders, thick arms, short legs. Each man about 26 pixels tall.
Dark blue sack coats in a clear medium navy (base #2b4f9e, shade #1c3570, highlight #4a72c4), never
black, sky-blue trousers (#8fb0e0), dark blue kepis with a broad green band, a green half chevron on
the sleeve. No red crosses anywhere.
Rows 1-3: a small four-wheeled ambulance wagon pulled by one brown horse, a rounded white canvas
top (#ece6d4), dark blue wooden body, a driver on the seat, the whole wagon and horse inside one cell.
Row 4: the same wagon with a small plain yellow flag on a pole, inside the cell.
Row 5: two stretcher-bearers carrying a man on a canvas stretcher, small enough to fit one cell.
Row 6: a stretcher-bearer with a rolled stretcher on his shoulder, and one with a canteen and a haversack.
Row 7: a surgeon in a dark navy frock coat with a green sash, kneeling, holding a roll of white bandage.
Row 8: a stretcher-bearer helping a man with a bandaged head to walk.
No blood.
```

## Confederate ambulances

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one figure or
group centered in each cell, nothing crossing into the next cell, no ground and no shadows. American
Civil War Confederate infirmary corps, full body, side view turned slightly toward the viewer, all
facing right, feet and wheels 2 pixels above the bottom of the cell, all the same size. Crisp 1-pixel
dark outline, limited palette, readable at small size.
Chunky, stocky proportions, as in a matching set of chibi-style wargame figures: a big head about one
third of the figure's height, broad shoulders, thick arms, short legs. Each man about 26 pixels tall.
LIGHT pale cadet gray jackets, almost silver (base #c4c8ce, shade #959ba4, highlight #e6e8eb), never
dark or charcoal gray; about one man in four in pale tan butternut (#c8ab7c). Gray kepis or tan slouch
hats, each with a red badge on the front of the hat. No red crosses anywhere.
Rows 1-3: a small, worn ambulance wagon pulled by one brown horse, a patched cream canvas top
(#d8ccac), plain brown wooden body, a driver on the seat, the whole wagon and horse inside one cell.
Row 4: the same wagon with a small plain yellow flag on a pole, inside the cell.
Row 5: two stretcher-bearers carrying a man on a canvas stretcher, small enough to fit one cell.
Row 6: a stretcher-bearer with a rolled stretcher on his shoulder, and one with a canteen and a haversack.
Row 7: a surgeon in a pale gray frock coat with a black collar and cuffs, kneeling, holding a roll of white bandage.
Row 8: a stretcher-bearer helping a man with a bandaged head to walk.
No blood.
```

## The two surgeons

Two portraits, to go on the next sheet of portraits. The style and colors are in
[portraits-17-prompts.md](portraits-17-prompts.md).

- **Jonathan Letterman** (`letterman`): Union surgeon, about 37, gaunt face, wavy dark hair, dark goatee and
  drooping moustache, tired and calm, dark navy frock coat with gold shoulder straps.
- **Hunter McGuire** (`hmcguire`): Confederate surgeon, about 27, long gaunt face, receding dark hair, drooping
  dark moustache, calm, blue-gray frock coat with a black collar.

The looks come from the drawn portraits in `LOOKS` (`src/ui/portraits.ts`) and general knowledge, not from photographs.
