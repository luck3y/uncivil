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

The first Union cavalry sheet has small heads, thin riders and dark horses beside the stocky Confederate
cavalry. This asks for the Confederate build. Give PixelLab `confederate-cavalry-light-sheet.png` as the
reference image, for the build, size and layout. Save the result as `union-cavalry-sheet.png` (keep the old
one as `union-cavalry-sheet-thin.png`).

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells, one horse and
rider centered in each cell, nothing crossing into the next cell, no ground and no shadows. American
Civil War Union cavalry, like the reference image but in Union blue. Side view turned slightly toward
the viewer, all facing right, hooves 2 pixels above the bottom of the cell, horse and rider about 27
pixels wide and 27 pixels tall, fitting the cell with a pixel to spare. Crisp 1-pixel dark outline,
limited palette, readable at small size.
Chunky, stocky proportions, as in a matching set of chibi-style wargame figures: the rider has a BIG
head about one third of his height, a round face, broad shoulders and thick arms, sitting tall in the
saddle; the horse is compact and sturdy, with a deep chest, a thick neck and short, thick legs. Not
lean, not lanky, no small heads, no long thin legs.
Riders in short dark blue shell jackets in a clear medium navy (base #2b4f9e, shade #1c3570, highlight
#4a72c4), never black, with yellow cavalry trim on the collar and seams, sky-blue trousers (#8fb0e0),
dark blue kepis or black slouch hats, black boots, white crossbelts. Horses in BRIGHT, warm colors that
stand out from the dark blue riders: bright chestnut and copper red (#b8602a), light bay (#a8743c),
golden dun (#d4a45c), a few light gray (#b8b8b8), never dark brown and never black. A blue saddle
blanket edged in yellow.
Rows 1-2: trotting and galloping, saber raised or Spencer carbine held up.
Row 3: charging at full gallop, saber pointing forward.
Row 4: a standard bearer with a small swallow-tailed Stars and Stripes guidon on a lance, and a rider
with a small blue regimental flag with a gold eagle, flags fully inside the cell, never crossing into
the next cell.
Row 5: officers on fine horses in dark blue with gold shoulder straps and a plume in the hat, pointing
ahead.
Row 6: a bugler on horseback, and riders firing a carbine or revolver.
Row 7: halted, horse standing, rider at ease.
Row 8: walking, horse at a walk, rider holding the reins.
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

Earlier tries: the first came out small and dark; asking for the horse and gun side by side split them into
separate cells, as a chunky horse (about 26 pixels long) and gun (about 28) don't both fit across one 32-pixel
cell. So this asks for the layout of the Confederate horse artillery: the horse standing just behind the gun, its
head and rider showing above it. Give PixelLab `confederate-horse-artillery-light-sheet.png` as the reference image,
for the layout and size.

```
Pixel art sprite sheet on a 256x256 transparent canvas: an 8 by 8 grid of 32x32 cells. EVERY one of the
64 cells shows the same group, like the reference image: a light cannon in front, and a mounted gunner
on his horse standing just behind it, the horse's head and neck and the rider's body showing above the
cannon, the horse's legs visible below and behind the wheel. The horse, the rider and the cannon are
ALWAYS together inside the SAME 32x32 cell: never a horse alone, never a cannon alone, never a rider
sitting on a cannon with no horse, never a horse in one cell and its cannon in the next, never anything
crossing into the next cell. No ground and no shadows. American Civil War Union horse artillery. Side
view turned slightly toward the viewer, everything facing right: muzzle at the right, a big spoked wheel
in the middle, the trail on the ground to the left.
Sizes in every cell: the whole group about 30 pixels wide and 28 pixels tall, the cannon about 24 pixels
wide with a wheel about 12 pixels high, hooves and wheel 2 pixels above the bottom of the cell. Crisp
1-pixel dark outline, limited palette, readable at small size.
Chunky, stocky proportions, as in a matching set of chibi-style wargame figures: the rider has a big
head about one third of his height, broad shoulders and thick arms; the horse is compact and sturdy.
Riders in dark blue shell jackets in a clear medium navy (base #2b4f9e, shade #1c3570, highlight
#4a72c4), never black, with red artillery trim, sky-blue trousers (#8fb0e0), dark blue kepis. Horses
in BRIGHT, warm colors that stand out from the dark blue riders: bright chestnut and copper red (#b8602a),
light bay (#a8743c), golden dun and palomino (#d4a45c), light dapple gray (#b8b8b8), with pale manes,
never dark brown and never black. Cannons: mostly shiny polished BRASS Napoleons, bright golden yellow
(base #d4a030, highlight #f4d878, shade #9a6a18), with a brass band at the muzzle; only one cannon in
four an iron 3-inch rifle (dark blue-gray). Carriages olive green with brass fittings.
Rows 1-2: the rider pointing ahead.
Rows 3-4: the cannon firing, a small white puff at the muzzle inside the cell, the horse shying.
Row 5: the rider holding a small red guidon, held low.
Row 6: the rider holding his saber level, not raised.
Rows 7-8: the rider looking ahead, hands on the reins.
```
