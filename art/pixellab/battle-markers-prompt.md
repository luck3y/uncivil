# PixelLab prompt: battle markers

Crossed sabers to mark the battles on the campaign map, in place of the stars the game draws. One sheet of
four, each in its own 32x32 cell, in the colors the map's key uses. The game puts the battle's number over the
middle of each in white, and draws a pulsing ring round the next battle itself.

```
Pixel art sprite sheet on a 128x32 transparent canvas: 4 cells of 32x32 side by side, one icon centered in
each cell, nothing crossing into the next cell, no background, no text, no numbers.
Each icon is the same map marker: two American Civil War cavalry sabers crossed in an X, blades up, curved
blades and brass hilts with knuckle guards at the bottom, on top of a small round shield or disc about 18
pixels across that they cross in front of. Bold and simple, readable at small size, crisp 1-pixel dark
outline (#1b1712), limited palette, no anti-aliasing, light from the top left, a 1-pixel darker shadow
on the lower right of the disc.
The four cells differ only in the color of the disc, and the blades get a matching tint:
1. gold disc (#f0b92c, shade #b8841a), steel blades: a battle that can be fought next.
2. gray disc (#a8a297, shade #6f6a60), dull gray blades: a battle still to come.
3. Union blue disc (#2f4e8c, shade #1c3570), steel blades: won by the Union.
4. Confederate red disc (#9a2f22, shade #6a1e15), steel blades: won by the Confederates.
Keep the middle of the disc plain and fairly dark or flat: the game writes a white number there.
```
