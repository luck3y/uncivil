# PixelLab prompts: engineers, signal corps and gunboats

Prompts for the three new kinds of unit, made like the other soldier sheets so `build_soldiers.py` can cut
them (see [union-prompts.md](union-prompts.md) and [confederate-light-prompts.md](confederate-light-prompts.md)):

- Canvas 256x256, transparent background, an 8x8 grid of 32x32 cells.
- One figure or group per cell, nothing crossing into the next cell.
- Every figure faces right. Feet (or wheels, or the waterline) about 2 pixels above the bottom of the cell.
- No ground, grass or shadow under the figures, and for the boats no water: the game draws the river.

Where PixelLab takes a style or reference image, give it the infantry sheet of the same side
(`union-infantry-sheet.png` or `confederate-infantry-light-sheet.png`); it does more than any wording to keep
the chunky build. For the boats give it `union-artillery-sheet.png`, for the outline and palette.

Paste one prompt at a time. Each is complete on its own.

## Union engineers

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one figure
centered in each cell, nothing crossing into the next cell, no ground and no shadows. American Civil
War Union engineers and pontoniers, full body, side view turned slightly toward the viewer, all facing
right, feet 2 pixels above the bottom of the cell, all the same size. Crisp 1-pixel dark outline,
limited palette, readable at small size.
Chunky, stocky proportions, as in a matching set of chibi-style wargame figures: a big head about one
third of the figure's height, broad shoulders, thick arms, short legs. Each figure about 26 pixels tall.
Dark blue sack coats in a clear medium navy (base #2b4f9e, shade #1c3570, highlight #4a72c4), never
black, sky-blue trousers (#8fb0e0), dark blue kepis with a small gold castle badge, sleeves rolled up on
some. Tools in warm brown wood and gray steel, every tool fully inside the cell.
Rows 1-2: carrying a long wooden plank on the shoulder, and carrying a coil of rope.
Rows 3-4: swinging a felling axe, and digging with a shovel, a small pile of earth beside him.
Row 5: two men carrying a short wooden pontoon boat between them, the boat fully inside the cell.
Row 6: hammering a stake with a big mallet, and kneeling to lash planks with rope.
Row 7: an officer with a rolled map or a surveyor's level on a tripod, pointing.
Row 8: standing at ease with a rifle slung and a shovel or pick on the shoulder.
```

## Confederate engineers

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one figure
centered in each cell, nothing crossing into the next cell, no ground and no shadows. American Civil
War Confederate engineers and pioneers, full body, side view turned slightly toward the viewer, all
facing right, feet 2 pixels above the bottom of the cell, all the same size. Crisp 1-pixel dark
outline, limited palette, readable at small size.
Chunky, stocky proportions, as in a matching set of chibi-style wargame figures: a big head about one
third of the figure's height, broad shoulders, thick arms, short legs. Each figure about 26 pixels tall.
Not tall, not thin.
LIGHT pale cadet gray jackets, almost silver (base #c4c8ce, shade #959ba4, highlight #e6e8eb), never
dark or charcoal gray; about one man in four in pale tan butternut (#c8ab7c). Gray kepis or tan slouch
hats, sleeves rolled up on some. Tools in warm brown wood and gray steel, every tool fully inside the
cell.
Rows 1-2: carrying a long wooden plank on the shoulder, and carrying a coil of rope.
Rows 3-4: swinging a felling axe, and digging with a shovel, a small pile of earth beside him.
Row 5: two men carrying a short wooden pontoon boat between them, the boat fully inside the cell.
Row 6: hammering a stake with a big mallet, and kneeling to lash planks with rope.
Row 7: an officer with a rolled map or a surveyor's level on a tripod, pointing.
Row 8: standing at ease with a rifle slung and a shovel or pick on the shoulder.
```

## Union signal corps

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one figure
centered in each cell, nothing crossing into the next cell, no ground and no shadows. American Civil
War Union Signal Corps flagmen, full body, side view turned slightly toward the viewer, all facing
right, feet 2 pixels above the bottom of the cell, all the same size. Crisp 1-pixel dark outline,
limited palette, readable at small size.
Chunky, stocky proportions, as in a matching set of chibi-style wargame figures: a big head about one
third of the figure's height, broad shoulders, thick arms, short legs. Each figure about 26 pixels tall.
Dark blue sack coats in a clear medium navy (base #2b4f9e, shade #1c3570, highlight #4a72c4), never
black, sky-blue trousers (#8fb0e0), dark blue kepis, a small crossed-flags badge on the sleeve.
Signal flags: a square white flag with a red square in the middle, or a red flag with a white square,
on a short pole, the flag and pole fully inside the cell, never crossing into the next cell.
Rows 1-2: a flagman waving the white flag high to the left and to the right.
Rows 3-4: a flagman waving the red flag, and one holding it still and upright.
Row 5: an officer looking through a long brass telescope, and one with field glasses.
Row 6: a man writing a message in a notebook, and one reading a message aloud.
Row 7: a flagman at night holding a burning signal torch on a pole, a small orange flame.
Row 8: standing at ease, the furled flag on the shoulder.
```

## Confederate signal corps

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one figure
centered in each cell, nothing crossing into the next cell, no ground and no shadows. American Civil
War Confederate Signal Corps flagmen, full body, side view turned slightly toward the viewer, all
facing right, feet 2 pixels above the bottom of the cell, all the same size. Crisp 1-pixel dark
outline, limited palette, readable at small size.
Chunky, stocky proportions, as in a matching set of chibi-style wargame figures: a big head about one
third of the figure's height, broad shoulders, thick arms, short legs. Each figure about 26 pixels tall.
Not tall, not thin.
LIGHT pale cadet gray jackets, almost silver (base #c4c8ce, shade #959ba4, highlight #e6e8eb), never
dark or charcoal gray; about one man in four in pale tan butternut (#c8ab7c). Gray kepis or tan slouch
hats.
Signal flags: a square white flag with a red square in the middle, or a red flag with a white square,
on a short pole, the flag and pole fully inside the cell, never crossing into the next cell.
Rows 1-2: a flagman waving the white flag high to the left and to the right.
Rows 3-4: a flagman waving the red flag, and one holding it still and upright.
Row 5: an officer looking through a long brass telescope, and one with field glasses.
Row 6: a man writing a message in a notebook, and one reading a message aloud.
Row 7: a flagman at night holding a burning signal torch on a pole, a small orange flame.
Row 8: standing at ease, the furled flag on the shoulder.
```

## Union gunboats and ironclads

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one small river
warship centered in each cell, nothing crossing into the next cell, no water, no ground and no shadows.
American Civil War Union river gunboats, side view turned slightly toward the viewer, every boat
pointing right (bow at the right), the waterline 2 pixels above the bottom of the cell, each boat about
28 pixels long and 20 pixels tall, the same size in every cell. Crisp 1-pixel dark outline, limited
palette, readable at small size. Chunky toy-like proportions to match a set of chibi wargame figures:
a short deep hull, tall smokestacks, big gun ports.
Rows 1-4: river ironclads of the "city class": a low hull with a sloped, boxy iron casemate like a
turtle shell, dark iron gray (base #4a5058, shade #2e3238, highlight #7a828c) with black gun ports
and small black cannon muzzles, two tall black smokestacks near the middle with a red band at the top,
a small square pilothouse, a paddlewheel housing at the back. A small Stars and Stripes flag at the
stern, fully inside the cell.
Rows 5-6: wooden "timberclad" gunboats: a tall brown wooden side (#7a5432) with square gun ports, two
tall black smokestacks, a white upper deck.
Row 7: firing, a white puff of smoke at a gun port, still inside the cell.
Row 8: steaming, a little dark smoke rising from the stacks, inside the cell.
```

## Confederate gunboats and ironclads

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one small river
warship centered in each cell, nothing crossing into the next cell, no water, no ground and no shadows.
American Civil War Confederate river gunboats, side view turned slightly toward the viewer, every boat
pointing right (bow at the right), the waterline 2 pixels above the bottom of the cell, each boat about
28 pixels long and 20 pixels tall, the same size in every cell. Crisp 1-pixel dark outline, limited
palette, readable at small size. Chunky toy-like proportions to match a set of chibi wargame figures:
a short deep hull, a tall smokestack, big gun ports.
Rows 1-4: Confederate casemate ironclads: a low hull with a long, sloped iron casemate, rust-brown and
dull gray iron (base #7a5a48, shade #4e3a2e, highlight #a88a72), black gun ports with small cannon
muzzles, one tall black smokestack, an iron ram at the bow. A small Confederate national flag at the
stern, fully inside the cell.
Rows 5-6: "cottonclad" gunboats: a wooden steamboat with bales of pale cotton (#e8e0c8) stacked along
its sides as armor, one or two tall black smokestacks, a white upper deck.
Row 7: firing, a white puff of smoke at a gun port, still inside the cell.
Row 8: steaming, a little dark smoke rising from the stack, inside the cell.
```
