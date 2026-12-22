# PixelLab prompts: cliff edges

Prompt for `cliff-sheet.png`: rocky shores and river bluffs, to go beside the beaches of `sea-sheet.png`. Give PixelLab
`sea-sheet.png` as the style reference if it takes one. They are used for the bluffs over the Tennessee at Shiloh and over the
Cumberland at Fort Donelson, and at Chattanooga (`cliffs` in a scenario). The sheet came out with the land above in rows 2, 3 and 8,
and with corners that do not fit, which the game does not need.

The game bends one straight strip of shore around every corner, and turns it to face any way, so rows 1 to 3 matter most: each
is a strip that joins left to right, with no shadow that gives away which way is up.

```
Pixel art tileset on a 256x256 canvas: a grid of 8 columns by 8 rows of 32x32 tiles, seen from
straight above, for a Civil War strategy map. No grid lines, no borders, no dark line along the
edges of a tile, no text. Every tile in rows 1 to 5 fills its whole 32x32 square to the edge.
Style: detailed 32x32 pixel art, limited palette, no anti-aliasing, even light with no long shadows.
Deep water #3a74ae, shallow water #5597b6, white foam #f1fcfb, grass #8ea53f, dark grass #616b2b,
gray rock #8d8a80, light rock #b8b3a4, dark rock #4b4740, brown clay #9a7448, dark clay #6a4a26.
Row 1: straight rocky shore. Water along the top half, a thin broken line of foam, then a band of
tumbled gray boulders about 8 pixels deep, then grass along the bottom. Eight variations that join left to right.
Row 2: straight gray cliff. Water along the top half, a thin line of foam, then a steep face of cracked
gray rock about 10 pixels deep, a light rim along its edge, then grass along the bottom. Eight variations
that join left to right.
Row 3: straight river bluff. Calm water along the top half with no foam, then a steep face of brown clay
with roots and a few stones about 10 pixels deep, then grass along the bottom. Eight variations that join left to right.
Row 4: corners of the gray cliff. Tiles 1-4: water fills the tile except a small corner of cliff and grass at
the bottom right. Tiles 5-8: cliff and grass along the whole bottom and the whole right side, water in the top left.
Row 5: the same eight corners for the brown clay bluff.
Row 6, on a transparent background: tiles 1-4 single gray rocks standing in water with a ring of foam; tiles 5-8
groups of low wet rocks just above the surface.
Row 7, on a transparent background: tiles 1-3 gray boulders on grass; tile 4 a fallen tree trunk; tiles 5-6 a rock
ledge with bushes; tiles 7-8 a narrow path climbing through a gap in a gray cliff, running top to bottom.
Row 8, the same as row 2 but with snow on top instead of grass, #daeaf4, and snow on the ledges. Eight
variations that join left to right.
```

If the sheet comes out muddled, ask for rows 1, 2, 3 and 8 only.
