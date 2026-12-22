# PixelLab prompts: mortars

Prompts for the mortar crews, made like the other soldier sheets so `build_soldiers.py` can cut them (see
[new-units-prompts.md](new-units-prompts.md)): canvas 256x256, transparent background, an 8x8 grid of 32x32 cells,
one group per cell, every one facing right, about 2 pixels above the bottom of the cell, no ground or shadow.

Where PixelLab takes a style or reference image, give it the artillery sheet of the same side
(`union-artillery-sheet.png` or `confederate-artillery-light-sheet.png`).

A mortar must not look like a field gun: a short, fat, stubby barrel pointing steeply up, on a flat wooden bed
that sits on the ground, with no wheels.

## Union mortars

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one group
centered in each cell, nothing crossing into the next cell, no ground and no shadows. American Civil
War Union siege mortar with one or two gunners, side view, all facing right, 2 pixels above the bottom
of the cell, all the same size. Crisp 1-pixel dark outline, limited palette, readable at small size.
The mortar: a very short, fat, black iron barrel with a wide round mouth, pointing steeply up to the
right at 45 degrees or more, on a flat heavy wooden bed that rests on the ground. NO wheels, no long
barrel, no field gun carriage.
The gunners: chunky, stocky chibi-style wargame figures, a big head about one third of the figure's
height, short legs, about 24 pixels tall, standing behind or beside the mortar. Dark blue jackets in a
clear medium navy (base #2b4f9e, shade #1c3570, highlight #4a72c4), never black, sky-blue trousers
(#8fb0e0), dark blue kepis with red trim.
Rows 1-2: a gunner standing behind the mortar, pulling the lanyard.
Rows 3-4: a gunner lowering a round black shell into the mouth with both hands.
Row 5: two gunners, one on each side of the mortar.
Row 6: a gunner kneeling to set the aim, another watching.
Row 7: a gunner with a rammer held upright, fully inside the cell.
Row 8: an officer pointing up and to the right beside the mortar.
```

## Confederate mortars

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one group
centered in each cell, nothing crossing into the next cell, no ground and no shadows. American Civil
War Confederate siege mortar with one or two gunners, side view, all facing right, 2 pixels above the
bottom of the cell, all the same size. Crisp 1-pixel dark outline, limited palette, readable at small
size.
The mortar: a very short, fat, black iron barrel with a wide round mouth, pointing steeply up to the
right at 45 degrees or more, on a flat heavy wooden bed that rests on the ground. NO wheels, no long
barrel, no field gun carriage.
The gunners: chunky, stocky chibi-style wargame figures, a big head about one third of the figure's
height, short legs, about 24 pixels tall, standing behind or beside the mortar. LIGHT pale cadet gray
jackets, almost silver (base #c4c8ce, shade #959ba4, highlight #e6e8eb), never dark or charcoal gray,
tan trousers (#c8ab7c), gray kepis with red trim or tan slouch hats.
Rows 1-2: a gunner standing behind the mortar, pulling the lanyard.
Rows 3-4: a gunner lowering a round black shell into the mouth with both hands.
Row 5: two gunners, one on each side of the mortar.
Row 6: a gunner kneeling to set the aim, another watching.
Row 7: a gunner with a rammer held upright, fully inside the cell.
Row 8: an officer pointing up and to the right beside the mortar.
```
