# PixelLab prompts: sea tiles

Prompt for `sea-sheet.png`. Before it, `src/ui/mapart.ts` painted wide water flat blue with a few
waves and a strip of sand. The game uses the open sea, the straight beach, the mines, the wharf, the trestle, a lighthouse
and the cotton; the rest of the sheet is spare. The map's grass is `ground-sheet.png` and its creeks are `water-sheet.png`; give PixelLab
one of them as the style reference if it takes one.

The game turns the pieces to make the other directions, so each shape is needed only once. Nothing in a tile should have an
obvious up or down, except the things in rows 5 to 8, which are never turned.

```
Pixel art tileset on a 256x256 canvas: a grid of 8 columns by 8 rows of 32x32 tiles, seen from
straight above, for a Civil War strategy map of the Gulf coast. No grid lines, no borders, no dark line
along the edges of a tile, no text. Every tile fills its whole 32x32 square to the edge.
Style: detailed 32x32 pixel art, limited palette, no anti-aliasing, soft and calm so that ships on top
stand out. Deep water #3a74ae, dark ripples #2c5d94, light ripples #4f93cf. Shallow water #5a9fc0.
Sand #cdb87a, wet sand #a08c54. Grass #7a8c3c.
Row 1: eight tiles of open deep sea, small scattered ripples, all seamless with each other.
Row 2: eight tiles of shallow water over a sandbar, paler, sand showing through, seamless with each other.
Row 3: straight beach. Grass along the bottom quarter, a strip of sand, a thin white line of surf, deep
sea above. Eight variations that join left to right.
Row 4: beach corners. Tiles 1-4: sea fills the tile except a small sand and grass corner at the bottom
right. Tiles 5-8: grass and sand along the whole bottom and the whole right side, sea in the top left.
Row 5, on a transparent background: tiles 1-2 a wooden wharf running top to bottom, planks across, posts
at the sides; tile 3 the same wharf with its planks torn up and only posts and beams left; tile 4 the
square end of a wharf with mooring posts; tiles 5-6 a wooden railroad trestle running left to right with
two rails; tile 7 stacked cotton bales; tile 8 crates and barrels.
Row 6, on a transparent background: tiles 1-3 a black iron-banded keg mine floating just under the surface with a small
ring of ripples; tile 4 a large black buoy; tile 5 a red buoy; tile 6 a row of wooden stakes standing in
the water; tiles 7-8 two masts of a sunken ship sticking out of the water at a slant.
Row 7, on a transparent background: tiles 1-2 white foam wake; tile 3 a ring of white water where a shell fell; tile 4
floating wreckage; tile 5 the top of an iron turret just under the surface with bubbles; tile 6 a rowboat with
oars; tiles 7-8 seagulls from above.
Row 8, on a transparent background: tile 1 a white lighthouse; tile 2 the same lighthouse with a shell hole in it;
tiles 3-4 a straight red brick fort wall with cannon, running left to right; tile 5 a corner of the same wall;
tile 6 a pointed brick bastion with cannon; tile 7 a sand dune with sea oats; tile 8 marsh grass standing in water.
```

If the sheet comes out muddled, rows 1 to 4 matter most, and rows 1 and 3 the most of those. The mines and the sunken ship are for
Mobile Bay, and the wharf, the gap in it and the trestle for Galveston.
