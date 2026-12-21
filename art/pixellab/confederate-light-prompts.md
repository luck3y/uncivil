# PixelLab prompts: light Confederate sheets

Prompts for new Confederate soldier sheets in a lighter gray, so the figures stand out on the map's green
grass, brown roads and dark woods. The game's Confederate infantry, cavalry, artillery and sharpshooters
are cut from the sheets these made: `confederate-<kind>-light-sheet.png`. PixelLab didn't always keep to the grid,
so `loose_cells.py` finds each figure by its outline, and it drew the riders and gunners a little darker than asked,
so `lighten.py` lifts them.

Every sheet is made the same way, so `build_soldiers.py` can cut it like the others:

- Canvas 256x256, transparent background, an 8x8 grid of 32x32 cells.
- One figure or group per cell, nothing crossing into the next cell. A rifle or a gun barrel that reaches the
  cell's edge gets cut off, so the prone sharpshooters of the old sheet can't be used.
- Every figure faces right. Feet (or wheels and hooves) about 2 pixels above the bottom of the cell.
- No ground, grass or shadow under the figures. The game draws its own shadow.

Paste one prompt at a time. Each is complete on its own.

## Infantry

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one figure
centered in each cell, nothing crossing into the next cell, no ground and no shadows. American Civil
War Confederate infantry, full body, side view turned slightly toward the viewer, all facing right,
feet 2 pixels above the bottom of the cell, all the same size. Crisp 1-pixel dark outline, limited
palette, readable at small size.
Uniforms: LIGHT pale cadet gray, almost silver (base #c4c8ce, shade #959ba4, highlight #e6e8eb),
never dark or charcoal gray. About one figure in four in pale tan butternut (#c8ab7c) instead. Gray
kepis or tan slouch hats, white canvas crossbelts and haversacks, tin cups, rolled blankets, dark
brown Enfield rifle-muskets with steel bayonets on some.
Rows 1-2: marching with rifle on the shoulder, and walking with pack.
Rows 3-4: standing and firing, and kneeling and firing, rifle level.
Row 5: charging with bayonet forward, one man yelling.
Row 6: color bearers holding a square Confederate battle flag on a pole (red field, blue diagonal
cross edged in white, white stars), flag fully inside the cell; and a color guard beside them.
Row 7: officers in gray frock coats with gold sleeve braid and a raised sword or a pistol; a
sergeant with red-trimmed chevrons.
Row 8: a drummer with a drum, a bugler, and men standing at ease with rifles grounded.
```

## Cavalry

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one horse and
rider centered in each cell, nothing crossing into the next cell, no ground and no shadows. American
Civil War Confederate cavalry, side view turned slightly toward the viewer, all facing right, hooves 2
pixels above the bottom of the cell, horse and rider small enough to fit the cell with a pixel to
spare. Crisp 1-pixel dark outline, limited palette, readable at small size.
Riders in LIGHT pale cadet gray shell jackets (base #c4c8ce, shade #959ba4), never dark gray, with
yellow cavalry trim on the collar, tan slouch hats with the brim pinned up or gray kepis, black boots,
white crossbelts. Horses mostly bay, chestnut and red-brown, a few gray or black, dark tack.
Rows 1-2: trotting and galloping, saber raised or carbine held up.
Row 3: charging at full gallop, saber pointing forward.
Row 4: a standard bearer with a small square Confederate battle flag (red, blue diagonal cross edged
in white, white stars) on a lance, and a rider with a swallow-tailed red-and-white guidon, flags fully
inside the cell.
Row 5: officers on fine horses in gray with gold braid and a plume in the hat, pointing ahead.
Row 6: a bugler on horseback, and riders firing a carbine or revolver.
Row 7: halted, horse standing, rider at ease.
Row 8: dismounted troopers standing beside their horses, holding the reins.
```

## Artillery

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, each cell one
field gun with its crew, nothing crossing into the next cell, no ground and no shadows. American Civil
War Confederate field artillery, side view turned slightly toward the viewer. Every gun points right:
muzzle at the right, two large spoked wooden wheels in the middle of the cell, the trail resting on the
ground to the left. The gun and wheels are about 20 pixels wide and the wheels about 12 pixels high,
the same size in every cell, with the wheels 2 pixels above the bottom of the cell. Crisp 1-pixel dark
outline, limited palette, readable at small size.
The guns: mostly a smooth bronze 12-pounder Napoleon (golden-brown bronze with a lighter highlight,
swelling muzzle); some an iron 3-inch rifle or a Parrott rifle with a thick band around the breech
(dark blue-gray iron). Carriages and wheels in dark brown or olive-painted wood with black iron fittings.
Gunners in LIGHT pale cadet gray shell jackets (base #c4c8ce, shade #959ba4), never dark gray, with red
artillery trim on the collar and cap, gray kepis or slouch hats, one or two of them standing beside or
behind the gun, to the left of the wheel, never in front of the muzzle.
Rows 1-2: a Napoleon with a gunner ramming, sponging, or standing ready.
Row 3: an iron rifle with a gunner aiming along the barrel or pulling the lanyard.
Row 4: firing, a small white puff of smoke at the muzzle, still inside the cell.
Row 5: a gunner carrying a round from an ammunition chest to the gun.
Row 6: an officer with a raised sword beside the gun, and a gunner holding a small red battery guidon.
Row 7: a limber (two-wheeled ammunition chest on wheels) alone, and a gun hitched to its limber.
Row 8: the gun alone with no crew.
```

## Sharpshooters

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one figure
centered in each cell, nothing crossing into the next cell, no ground and no shadows. American Civil
War Confederate sharpshooters, full body, side view turned slightly toward the viewer, all facing right,
feet 2 pixels above the bottom of the cell. Every rifle, including its muzzle, stays inside the cell:
no lying prone. Crisp 1-pixel dark outline, limited palette, readable at small size.
Half in LIGHT pale cadet gray jackets (base #c4c8ce, shade #959ba4), never dark gray; half in pale tan
butternut (#c8ab7c). Tan or gray slouch hats, white or brown leather straps, a cartridge box at the hip.
Long Whitworth target rifles with a brass telescopic sight along the barrel, shorter than a musket so
they fit the cell.
Rows 1-2: kneeling on one knee and aiming, the telescope at the eye.
Rows 3-4: standing and aiming.
Row 5: crouching behind a small rock or a stump, aiming, both inside the cell.
Row 6: reloading with the rifle upright, biting a cartridge.
Row 7: a spotter with field glasses beside a rifleman, and an officer pointing.
Row 8: standing at ease, rifle on the shoulder or held across the body.
```

## Horse artillery

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, each cell one
light field gun with a mounted gunner beside it, nothing crossing into the next cell, no ground and no
shadows. American Civil War Confederate horse artillery, like Stuart's horse artillery: every gunner on
horseback. Side view turned slightly toward the viewer, everything facing right: muzzle at the right,
spoked wooden wheels in the middle, trail to the left, the horse standing behind the gun with its
rider. The gun about 18 pixels wide, horse and rider no taller than the cell allows, hooves and wheels 2
pixels above the bottom of the cell. Crisp 1-pixel dark outline, limited palette, readable at small size.
The guns: light bronze Napoleons (golden-brown) or iron 3-inch rifles (dark blue-gray) on brown or
olive wooden carriages. Gunners in LIGHT pale cadet gray shell jackets (base #c4c8ce, shade #959ba4),
never dark gray, with red artillery trim, tan slouch hats with the brim pinned up, black boots. Horses
bay, chestnut and red-brown.
Rows 1-2: gun unlimbered, rider halted beside it, pointing at the enemy.
Rows 3-4: gun firing, a small white puff of smoke at the muzzle inside the cell, the horse shying.
Row 5: a rider with a small red battery guidon beside the gun.
Row 6: an officer with a raised saber beside the gun.
Row 7: a gun hitched behind a single galloping horse and rider, compact enough to fit the cell.
Row 8: the gun alone with no crew.
```
