# PixelLab prompts: darker grass

Prompt for `grass-sheet.png` (made with 64x64 cells by mistake) and `grass-2-sheet.png`: darker, livelier grass to replace the eight flat tiles in row 1 of `ground-sheet.png`.
The game picks the tiles at random for every square, so every one has to join every other: the edges must all be the
same plain green. Give PixelLab `ground-sheet.png` as the style reference if it takes one.

The base green was chosen on the Gettysburg map: #8ea43f is the old one, #7e9639 a little darker, #6e8834 the one
used here, and #5e782f so dark that blue uniforms and woods sink into it. The sheets came out in #708c35, which is what the game uses, and
mostly without ground behind the grass, which works better: the game draws the plain green and scatters the rest on it.

```
Pixel art tileset on a 256x256 canvas: a grid of 8 columns by 8 rows of 32x32 tiles, seen from
straight above, for a Civil War strategy map. No grid lines, no borders, no dark line along the
edges of a tile, no text, no objects. Every tile in rows 1 to 6 fills its whole 32x32 square to the edge.
Style: detailed 32x32 pixel art, limited palette, no anti-aliasing, even light with no shadows, low
contrast, a calm background for small soldiers to stand on.
Base grass #6e8834, slightly lighter grass #78933a, slightly darker grass #647d2f, dark blades #55692a,
a few light blades #8fa84a.
All tiles are the same meadow and join each other on every side in any order: the outer 3 pixels of
every tile in rows 1 to 6 are only the base grass #6e8834. Details stay inside.
Row 1: plain short grass, soft irregular patches of the lighter and darker green, a few tiny blades. Eight variations.
Row 2: grass with small clumps of blades, three to five clumps in each tile, scattered unevenly. Eight variations.
Row 3: longer meadow grass, more blades, still low contrast. Eight variations.
Row 4: grass with clover or tiny wild flowers, white, pale yellow or dusty pink, no more than six in each tile. Eight variations.
Row 5: worn grass with one small patch of bare earth #8a7442 or a few pebbles near the middle. Eight variations.
Row 6: drier late summer grass, a few straw colored blades #b0a552 among the green. Eight variations.
Row 7, on a transparent background: single tufts of tall grass and weeds. Eight variations.
Row 8, on a transparent background: small patches of wild flowers, a flat stone, a small stump, a low bush. Eight variations.
```

If the sheet comes out muddled, ask for rows 1, 2, 4 and 5 only.
