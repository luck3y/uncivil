# PixelLab prompts: Union sheets

Prompts for new Union soldier sheets, made to match the light Confederate ones in
[confederate-light-prompts.md](confederate-light-prompts.md), so both sides look like one set.

Every sheet is made the same way, so `build_soldiers.py` can cut it like the others:

- Canvas 256x256, transparent background, an 8x8 grid of 32x32 cells.
- One figure or group per cell, nothing crossing into the next cell.
- Every figure faces right, as the Confederates do. The game turns Union figures to face left, so they face
  the enemy; `build_soldiers.py` does that when it cuts them.
- Feet (or wheels and hooves) about 2 pixels above the bottom of the cell.
- No ground, grass or shadow under the figures. The game draws its own shadow.

The blue is a clear medium blue, a little lighter than real Union wool, so it doesn't turn black against the
dark woods. Paste one prompt at a time. Each is complete on its own.

## Infantry

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one figure
centered in each cell, nothing crossing into the next cell, no ground and no shadows. American Civil
War Union infantry, full body, side view turned slightly toward the viewer, all facing right, feet 2
pixels above the bottom of the cell, all the same size. Crisp 1-pixel dark outline, limited palette,
readable at small size.
Uniforms: dark blue sack coats in a clear medium navy (base #2b4f9e, shade #1c3570, highlight #4a72c4),
never black, with sky-blue trousers (#8fb0e0). Dark blue forage caps (kepis) on most, a few black
Hardee hats. Black leather belts and cartridge boxes, white canvas haversacks, tin cups, rolled gray
blankets, brown Springfield rifle-muskets with steel bayonets on some.
Rows 1-2: marching with rifle on the shoulder, and walking with pack.
Rows 3-4: standing and firing, and kneeling and firing, rifle level.
Row 5: charging with bayonet forward, one man cheering.
Row 6: color bearers with the national flag (Stars and Stripes, stars in the blue canton) or a blue
regimental flag with a gold eagle, on a pole with a gilt tip, flag fully inside the cell; and a color
guard beside them.
Row 7: officers in dark blue frock coats with shoulder straps and a red sash, a raised sword or a
pistol; a sergeant with sky-blue chevrons.
Row 8: a drummer with a drum, a bugler, and men standing at ease with rifles grounded.
```

## Cavalry

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one horse and
rider centered in each cell, nothing crossing into the next cell, no ground and no shadows. American
Civil War Union cavalry, side view turned slightly toward the viewer, all facing right, hooves 2 pixels
above the bottom of the cell, horse and rider small enough to fit the cell with a pixel to spare.
Crisp 1-pixel dark outline, limited palette, readable at small size.
Riders in short dark blue shell jackets in a clear medium navy (base #2b4f9e, shade #1c3570), never
black, with yellow cavalry trim on the collar and seams, sky-blue trousers (#8fb0e0), dark blue kepis
or black slouch hats, black boots, black belts. Horses mostly bay, chestnut and brown, a few black or
gray, dark tack with a blue saddle blanket edged in yellow.
Rows 1-2: trotting and galloping, saber raised or Spencer carbine held up.
Row 3: charging at full gallop, saber pointing forward.
Row 4: a rider with a swallow-tailed Stars and Stripes guidon on a lance, and a standard bearer with
a small blue regimental flag with a gold eagle, flags fully inside the cell.
Row 5: officers on fine horses in dark blue with gold shoulder straps and a hat plume, pointing ahead.
Row 6: a bugler on horseback, and riders firing a carbine or revolver.
Row 7: halted, horse standing, rider at ease.
Row 8: dismounted troopers standing beside their horses, holding the reins.
```

## Artillery

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, each cell one
field gun with its crew, nothing crossing into the next cell, no ground and no shadows. American Civil
War Union field artillery, side view turned slightly toward the viewer. Every gun points right: muzzle
at the right, two large spoked wooden wheels in the middle of the cell, the trail resting on the
ground to the left. The gun and wheels are about 20 pixels wide and the wheels about 12 pixels high,
the same size in every cell, with the wheels 2 pixels above the bottom of the cell. Crisp 1-pixel dark
outline, limited palette, readable at small size.
The guns: mostly a smooth bronze 12-pounder Napoleon (golden-brown bronze with a lighter highlight,
swelling muzzle); some an iron 3-inch Ordnance Rifle (smooth, dark blue-gray, tapered) or a 10-pounder
Parrott rifle with a thick band around the breech. Carriages and wheels painted olive green with black
iron fittings.
Gunners in dark blue shell jackets in a clear medium navy (base #2b4f9e, shade #1c3570), never black,
with red artillery trim on the collar, sky-blue trousers (#8fb0e0), dark blue kepis, one or two of them
standing beside or behind the gun, to the left of the wheel, never in front of the muzzle.
Rows 1-2: a Napoleon with a gunner ramming, sponging, or standing ready.
Row 3: an iron rifle with a gunner aiming along the barrel or pulling the lanyard.
Row 4: firing, a small white puff of smoke at the muzzle, still inside the cell.
Row 5: a gunner carrying a round from an ammunition chest to the gun.
Row 6: an officer with a raised sword beside the gun, and a gunner holding a swallow-tailed red battery
guidon with crossed gold cannons.
Row 7: an olive-green limber (two-wheeled ammunition chest on wheels) alone, and a gun hitched to its
limber.
Row 8: the gun alone with no crew.
```

## Sharpshooters

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one figure
centered in each cell, nothing crossing into the next cell, no ground and no shadows. American Civil
War Union sharpshooters of Berdan's regiments, full body, side view turned slightly toward the viewer,
all facing right, feet 2 pixels above the bottom of the cell. Every rifle, including its muzzle, stays
inside the cell: no lying prone. Crisp 1-pixel dark outline, limited palette, readable at small size.
Dark rifle-green frock coats and kepis (base #2f5a3a, shade #1f3d28, highlight #4a7d55) with black
buttons, and sky-blue or green trousers, black leather leggings, a black cartridge box. A few with a
black hat with a plume. Their green must stay clearly darker and bluer than the bright grass behind
them.
Rifles: brown Sharps breech-loading rifles, some with a long brass telescopic sight, short enough to fit
the cell.
Rows 1-2: kneeling on one knee and aiming.
Rows 3-4: standing and aiming.
Row 5: crouching behind a small rock or a stump, aiming, both inside the cell.
Row 6: reloading, the breech of the Sharps open.
Row 7: a spotter with field glasses beside a rifleman, and an officer pointing.
Row 8: standing at ease, rifle on the shoulder or held across the body.
```

## Horse artillery

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, each cell one
light field gun with a mounted gunner beside it, nothing crossing into the next cell, no ground and no
shadows. American Civil War Union horse artillery, every gunner on horseback. Side view turned slightly
toward the viewer, everything facing right: muzzle at the right, spoked wooden wheels in the middle,
trail to the left, the horse standing behind the gun with its rider. The gun about 18 pixels wide,
horse and rider no taller than the cell allows, hooves and wheels 2 pixels above the bottom of the
cell. Crisp 1-pixel dark outline, limited palette, readable at small size.
The guns: iron 3-inch Ordnance Rifles (dark blue-gray, smooth and tapered), a few bronze Napoleons
(golden-brown), on olive-green carriages. Gunners in dark blue shell jackets in a clear medium navy
(base #2b4f9e, shade #1c3570), never black, with red artillery trim, sky-blue trousers (#8fb0e0), dark
blue kepis, black boots. Horses bay, chestnut and brown, a blue saddle blanket edged in red.
Rows 1-2: gun unlimbered, rider halted beside it, pointing at the enemy.
Rows 3-4: gun firing, a small white puff of smoke at the muzzle inside the cell, the horse shying.
Row 5: a rider with a swallow-tailed red battery guidon beside the gun.
Row 6: an officer with a raised saber beside the gun.
Row 7: a gun hitched behind a single galloping horse and rider, compact enough to fit the cell.
Row 8: the gun alone with no crew.
```
