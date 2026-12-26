# PixelLab sheets

The full sheets that the soldiers in the game are cut from. The game's author generated them with
[PixelLab](https://www.pixellab.ai/), whose
[terms of service](https://www.pixellab.ai/termsofservice) leave the ownership with the person who
made them. They are kept here as a source of more figures, and are not part of the game itself.

Every image here and in `src/assets` has a text file of the same name beside it. It says who or what is in
each position, with the side, the season and whether the game uses it. Search those files to find a person or a
tile, and add one with every new image.

Each sheet of soldiers is 256x256 pixels: 8 columns and 8 rows of 32x32 figures on a transparent background.
A few pictures in the Union artillery sheet, such as the wagons, are wider than one cell.

| Sheet | Figure in the game (column, row, from 1) |
| --- | --- |
| `union-infantry-sheet.png` | 7, 1 (mirrored) |
| `union-cavalry-sheet.png` | 1, 2 |
| `union-artillery-sheet.png` | 6, 5 (mirrored) |
| `confederate-infantry-light-sheet.png` | 1,3  2,4  3,5  1,1  3,2  5,4  6,5  7,3  7,5  4,3  2,6 |
| `confederate-cavalry-light-sheet.png` | 1,1  3,1  2,2  5,2  1,3  4,3  6,3  6,6  3,4, found by outline |
| `confederate-artillery-light-sheet.png` | 2,1  3,1  5,1  6,2  1,3  5,3  7,3  4,5  6,5  1,6, found by outline |
| `union-horse-artillery-sheet.png` | 2,7  4,7  6,7  7,7  2,8  3,8  7,8 (mirrored), by `build_horse_artillery.py` |
| `confederate-horse-artillery-light-sheet.png` | 1,1  5,1  1,2  1,3  5,4  4,5  4,6  8,6, by `build_horse_artillery.py` |
| `union-sharpshooter-sheet.png` | 1,1  3,1  5,2  1,5  4,5  2,6  5,6  1,7  4,7  7,7 (mirrored) |
| `union-engineer-sheet.png` | 5,8  4,1  2,2  1,3  3,3  6,3  2,4  4,4  6,4  1,6  4,6  1,7  2,7  2,8 (mirrored) |
| `confederate-engineer-sheet.png` | 3,8  2,1  4,2  1,3  3,3  5,4  6,3  2,4  4,4  8,4  1,6  3,6  1,7  2,7  4,8  6,8 |
| `union-signal-sheet.png` | 6,3  1,1  3,1  8,1  1,2  7,2  1,3  3,3  4,4  6,4  1,5  3,5  6,5  2,6  5,6  2,7  2,8 (mirrored) |
| `confederate-signal-sheet.png` | 6,3  2,1  1,2  6,2  2,3  3,4  6,4  8,3  1,5  4,5  6,5  3,6  5,6  2,7  6,7  2,8  5,4 |
| `union-mortar-sheet.png` | 1,2  3,1  7,1  4,2  6,2  4,3  6,3  1,4  4,4  6,4  4,5  1,6  4,6  7,6  2,7  8,8 (mirrored) |
| `confederate-mortar-sheet.png` | 1,2  3,1  7,1  4,2  6,2  4,3  7,3  1,4  4,4  6,4  4,5  1,6  2,6  7,6  6,8 |
| `union-gunboat-sheet.png` | ironclads 1,1  3,1  5,1  2,2  4,2  7,2  1,3  5,3  2,4  1,7  2,7  1,8  3,8; gunboats 1,5  3,5  5,5  7,5  2,6  4,6  6,6  8,6  5,8  7,8  6,7 (mirrored) |
| `confederate-gunboat-sheet.png` | ironclads 1,1  3,1  5,1  7,1  1,2  3,2  5,2  7,2  2,3  6,3  2,4  6,4  1,8  3,8; gunboats 1,5  3,5  5,5  7,5  2,6  4,6  6,6  8,6  2,8  4,8  6,8 |
| `confederate-sharpshooter-light-sheet.png` | 1,1  5,1  2,2  6,2  1,4  5,4  2,3  7,3  2,5  6,5, found by outline |

The Confederates come from the light sheets, made from the prompts in
[`confederate-light-prompts.md`](confederate-light-prompts.md) so their gray stands out on the map. The older,
darker `confederate-*-sheet.png` sheets are kept as a source of more figures. The light cavalry, artillery and
sharpshooter sheets drew their rows a few pixels off the 32-pixel grid, so `loose_cells.py` finds each figure by its
outline. The riders' and gunners' grays came out a mid gray, and `lighten.py` lifts them part of the way to match the
infantry. Prompts for new Union sheets in the same
style are in [`union-prompts.md`](union-prompts.md).
Prompts for the engineers, signal corps and gunboats, for both sides, are in
[`new-units-prompts.md`](new-units-prompts.md), and those for the ambulances in
[`ambulance-prompts.md`](ambulance-prompts.md). The ambulance itself is `ambulance-wagon.png`, a covered wagon without a
horse, made later with PixelLab's `create_image_pixflux`; `build_ambulances.py` gives it its flag and each side's colors.
The ordnance wagons are cut by [`build_ordnance.py`](build_ordnance.py).
The mortars, from [`mortar-prompts.md`](mortar-prompts.md), were made by Claude with PixelLab's `create_image_pro`; the Union sheet
was the style and layout reference for the Confederate one.

Union figures face left in the game, Confederate ones right. The cut-out figures are in
`src/assets/units`.

`time-dial.png` is the time of day on the battle screen, made by luck3y with PixelLab, and `time-dial-small.png` the same
thing for the top bar, made with `create_image_pro_flash` (88x48, seed 23). `build_time_dial.py` gives it a sky for the day, for dawn and
dusk, and for the night. The game draws the hand, the sun and the moon.

`confederate-train.png` is the train at First Bull Run, made by Claude with `create_image_pro_flash`. `build_train.py` gives it a second
whole car in the place of half a one. `union-train.png`, the hospital train at Seven Pines, is the same picture changed with
`edit_image_pixen` (seed 5).

`effects-sheet.png` has muskets, cannon, an explosion, dirt, dust, a splash and sabers in 64x64 cells. The game uses
the whole sheet, from `src/assets/effects`.

The `scene-*.png` pictures show a victory for each side, a defeat and the surrender. They have transparent
backgrounds, which `build_scenes.py` paints for the copies in `src/assets/scenes`.

The `medals-sheet-*.png` sheets have a medal for each battle and some extras. `build_medals.py` cuts them out and
makes the bronze and silver ones for `src/assets/medals`, plus `honors.png` with the two campaign medals, the wreath and
the medal box. The medals of Galveston, Mobile Bay, Hampton Roads, Memphis, the Crater, New Orleans, Port Hudson, Island No. 10, Corinth, Seven Pines, Pea Ridge, Iuka, Olustee, Chantilly, Malvern Hill, Sailor's Creek, Bentonville, Fort Sumter, Fort Henry, Plum Point Bend, Vicksburg, Kennesaw Mountain, Glorieta Pass, Fort Wagner, Fort Sanders, New Market, Monocacy, First Winchester, Appomattox Court House, Jonesborough, Resaca, Petersburg, Third Winchester, Westport, Prairie Grove and Second Fort Fisher are drawn by the script on the blank one.

`flag-union.png` and `flagpole.png` are for the flags beside the objectives. `build_flags.py` makes the Confederate flag from the Union one,
has both wave, and packs them for `src/assets/flags`.

`scrollbar-sheet.png` has the scrollbar and slider pieces, which `build_scrollbar.py` cuts out for `src/assets/menu`.

`build_soldiers.py` cuts a row of poses for each kind of unit out of the six soldier sheets, for `src/assets/units`.

`terrain-sheet.png` has hills, roads, rivers, bridges, farms, woods, towns and fieldworks in the same
layout. The game's hills, woods and buildings are cut from it.

`ground-sheet.png` has grass, fields, dirt roads, rutted roads and sunken lanes. The roads leave each tile
at pixels 10 to 21 and the lanes at about 6 to 25, so the pieces join up in any direction. Some tiles have
a dark line along the right or lower edge, which has to be mended before use.

`water-sheet.png` has creeks, fords, bridges and railroads, with more roads and lanes. Most pieces stop
two pixels short of the edge of their tile.

`works-sheet.png` has trenches, stone walls, fences, abatis, camps, boulders and a round hill, with more
roads, creeks, bridges and railroads. Its roads and creeks are a little narrower than those in the other
sheets. Many tiles have a black line along the right or lower edge.

`misc-sheet.png` has fields, a swamp, boulders, a slanting creek and road, log trenches, a round redoubt,
camps, a field hospital, a burned house, a barn, a church with graves, a water mill and a signal tower, with
more roads, creeks, bridges and railroads. Most pieces stop one pixel short of the edge. Not used yet.

`snow-sheet.png` has snowy and half-thawed ground, and trees, hills, houses, trenches, boulders and a frozen
pond under snow. The map of Fort Donelson uses it.

`portraits-1-sheet.png` has 16 commanders, 64x64 pixels each. By row: Grant, Sheridan, Thomas, Meade;
McDowell, Hooker, Hancock, Sherman; Lee, Hood, Bragg, Longstreet; Cheatham, Beauregard, Jackson, Hardee.

`portraits-2-sheet.png` has the next 16: Burnside, Porter, Rosecrans, Anderson; Couch, McClellan, Pope, Buell;
A. P. Hill, Breckinridge, Cleburne, Gordon; Pickett, Ewell, Buckner, Forrest.

`newspapers-small-sheet.png` has 16 front pages of about 60x45 pixels, and `newspapers-large-sheet.png` has four of
143x91. Both sheets are 344x192.

`title-background-a.png` is the landscape that was behind the menus until the two generals came. `-b.png` and `-c.png` were the other candidates, see [title-background-prompts.md](title-background-prompts.md). `title-background.png`, with a transparent sky, is the one before it.

`interface-sheet.png` has four panels, eight buttons, two checkboxes, a knob and a star. `interface-2-sheet.png` is a second set in the same style: the game uses its walnut dialog frame, its flat label plate and its two checkboxes.

`menu-tab.png` is the tab on top of a box with pages: `build_tabs.py` makes the open and the closed one from it.

`menu-plank.png` is the wooden button of the phone menus: `build_buttons.py` outlines it and paints it gold, blue and red. `menu-icons-1-sheet.png` and `menu-icons-2-sheet.png` have the icons on those buttons, which `build_menu_icons.py` cuts out.

`title-lettering.png` has the game's name four times: cream, gold, worn cream, and blue and red. It was the title until `title-sign.png`, a wooden sign with props, took its place: `build_title.py` brands the name into the sign. The title now is `title-sign-2.jpg`, a sign luck3y made with the name already on it: `build_title2.py` cuts it out of its dark background. Both scripts write `src/assets/menu/title.png`, so run only the second.

`portraits-3-sheet.png` has 16 more: Howard, Wright, Warren, McPherson; Logan, Custer, McClernand, Garfield;
Polk, Early, Pemberton, McCulloch; Joseph E. Johnston, Pillow, Price, Stuart.

`portraits-4-sheet.png` has 16 more: McCook, Sickles, Lew Wallace, Sigel; Lyon, Sumner, Meagher, Chamberlain;
Albert Sidney Johnston, Richard H. Anderson, A. P. Stewart, Fitzhugh Lee; Loring, Stephen D. Lee, Floyd, Bowen.

`portraits-5-sheet.png` has 16 more: Buford, Reynolds, Sedgwick, Kearny; Schofield, Upton, Heintzelman, Doubleday;
D. H. Hill, Armistead, Hampton, Wheeler; Rodes, Ramseur, E. Porter Alexander, Nathan Evans.

`portraits-8-sheet.png` has 16 more, from [portraits-8-prompts.md](portraits-8-prompts.md): Gregg, Kilpatrick, Duffié, Ames; Banks,
Keyes, Ord, Farragut; William E. Jones, Rooney Lee, Henry B. McClellan, Magruder; Van Dorn, Mahone, Gardner, Gustavus W. Smith.

`portraits-9-sheet.png` has 16 more, from [portraits-9-prompts.md](portraits-9-prompts.md): Myer, Burrell, Renshaw, Wainwright; Edward
Lea, Craven, Drayton, Jouett; Alden, Granger, John Collins, Page; Leon Smith, Albert Lea, Buchanan, James D. Johnston.

`portraits-10-sheet.png` has 16 more, from [portraits-10-prompts.md](portraits-10-prompts.md): Van Brunt, Morris, Joseph B. Smith, Worden;
Greene, Catesby Jones, Tucker, Foote; D. D. Porter, Walke, Ellet, Weitzel; a Confederate navy officer, a riverboat captain, Duncan, Ericsson.
The last nine have no battle yet.

`portraits-11-sheet.png` has 16 officers who shared faces before, from [portraits-11-prompts.md](portraits-11-prompts.md): Griffin, Getty,
Wilson, C. F. Smith; Gibbon, Hayes, Emory, Schurz; Opdycke, Steedman, Franklin, Hovey; Kirby Smith, Bee, McLaws, Toombs. 
`portraits-12-sheet.png` has 16 more of them, from [portraits-12-prompts.md](portraits-12-prompts.md): Barry, Sturgis, Totten, Butterfield;
Cox, Dodge, Leggett, Starkweather; A. J. Smith, Hazen, Baldy Smith, Stanley; Hoke, Stevenson, Tilghman, Gregg. 
`portraits-13-sheet.png` has 16 more, from [portraits-13-prompts.md](portraits-13-prompts.md): Hunter, Hurlbut, Mansfield, McArthur; Peabody,
Daniel Tyler, Webster, W. H. L. Wallace; Wilder, Wood, Prentiss, Wadsworth; Pearce, Ruggles, Weightman, Pegram. 
`portraits-14-sheet.png` has the last two officers, Jefferson C. Davis and Seymour.
`portraits-15-sheet.png` has the four commanders at Memphis at 128x128, from [portraits-15-prompts.md](portraits-15-prompts.md): Davis, Ellet; Montgomery, Thompson.
`portraits-16-sheet.png` has the people of the Crater, from [portraits-16-prompts.md](portraits-16-prompts.md): Pleasants, Reese, Ledlie, Ferrero; Henry Thomas, Dorsey,
Stephen Elliott, Weisiger; and the second row once more in another version, not used. They are 64x77, larger than the others.
`portraits-17-sheet.png` has the people of New Orleans and Port Hudson, from [portraits-17-prompts.md](portraits-17-prompts.md): Bailey, Boggs, Bell, Warley; Huger, Kennon, Dwight, Cailloux;
Grover, Augur, T. W. Sherman, Dow; Grierson, I. G. W. Steedman, Beall, Miles. Huger came in Union blue; the game's copy has him in gray.
`portraits-18-sheet.png` has the people of Island No. 10, the two surgeons, and seven for later battles, from [portraits-18-prompts.md](portraits-18-prompts.md): Bissell, Paine, Schuyler Hamilton, Letterman;
Mackall, Hollins, Walker, Gantt; McGuire, McCown, Benjamin Huger, Maury; Isaac Stevens, Casey, Palmer, Oglesby.
`portraits-19-sheet.png` has the people of Corinth, from [portraits-19-prompts.md](portraits-19-prompts.md): Old Abe the eagle, Charles Hamilton, Davies, McKean;
Hackleman, Fuller, Mower, Crocker; Hébert, Martin Green, Cabell, Rogers; Lovell, Villepigue, Rust, Napoleon Buford.
`portraits-20-sheet.png` has the people of Seven Pines and Pea Ridge, from [portraits-20-prompts.md](portraits-20-prompts.md): Lowe, Naglee, Curtis, Osterhaus;
Asboth, Carr, Vandever, Pettigrew; Hatton, Jenkins, Little, McIntosh; Pike, Watie, Slack, Greer.
`portraits-21-sheet.png` has the people of Iuka, Olustee and Chantilly, from [portraits-21-prompts.md](portraits-21-prompts.md): Sanborn, Sears, Hawley, Fribley;
Barton, James Montgomery, Hallowell, Swails; Hazard Stevens, Poe, Whitfield, Finegan; Colquitt, Harrison, Lawton, Branch.
`portraits-22-sheet.png` has the people of Malvern Hill and Sailor's Creek, and division commanders, from [portraits-22-prompts.md](portraits-22-prompts.md): Hunt, Tom Custer, Humphreys, Keifer;
Steinwehr, William French, Richard Johnson, Robinson; Baird, Crawford, Devens, Devin; Edward Hatch, Chilton, Trimble, Custis Lee.
`portraits-23-sheet.png` has more division commanders, from [portraits-23-prompts.md](portraits-23-prompts.md): Kimball, Morell, Negley, Ruger;
Morgan Smith, Wheaton, Alpheus Williams, David R. Jones; Patton Anderson, John C. Brown, Gist, John Pegram; Rosser, W. H. T. Walker, Walthall, Withers.
Claude made sheets 22 and 23 with PixelLab's `create_image_pro_flash`, which takes 2,000 characters: the prompts were shortened, and sheet 21 gave the style.
It fails on a transparent background at this size, so they came on white, with the cells a few pixels off the grid. `build_portraits.py` cuts the men out.
`portraits-24-sheet.png` has the people of Fort Sumter and Bentonville, from [portraits-24-prompts.md](portraits-24-prompts.md), made the same way at 192x192, three to a row:
Foster, Hall, Fox; Carlin, James Morgan, Ripley; Pryor, Wigfall, Taliaferro. The game's copy has four to a row,
and after Taliaferro the people of Fort Henry from `portraits-24b-sheet.png`: William D. Porter, Phelps, Heiman.
`portraits-25-sheet.png` has the people of Plum Point Bend, from [portraits-25-prompts.md](portraits-25-prompts.md): Stembel, Kilty;
and from `portraits-25b-sheet.png` those of Vicksburg: Steele, Joseph Griffith, John H. Forney, Martin L. Smith, Waul;
and from `portraits-25c-sheet.png` those of Kennesaw Mountain: Harker, McCook, French, Cockrell, Maney, William Martin, Watkins, Featherston.
`portraits-26-sheet.png` has the people of Glorieta Pass, from [portraits-26-prompts.md](portraits-26-prompts.md): Slough, who takes the last place on the game's sheet 25;
Tappan, Chivington, Chaves, Scurry, Pyron, Raguet, Shropshire, Valle;
and from `portraits-26b-sheet.png` those of Fort Wagner: Gillmore, Strong, Putnam, Shaw, Carney, Lewis Douglass, Gaillard, Hagood.
`portraits-27-sheet.png` has the people of Fort Sanders, from [portraits-27-prompts.md](portraits-27-prompts.md): Benjamin, Judge, Humphreys, Bryan; and Poe, who takes his old place on the game's sheet 21, where he was a guess.
`portraits-27b-sheet.png` has the people of New Market, from [portraits-27b-prompts.md](portraits-27b-prompts.md): Stahel, Thoburn, du Pont, Wharton, Patton, Imboden, Shipp.
`portraits-27c-sheet.png` has the people of Monocacy, from [portraits-27c-prompts.md](portraits-27c-prompts.md): Tyler, Seward, Davis, McCausland, Evans.
Sheet 27 is full. `portraits-28-sheet.png` has the people of First Winchester, from [portraits-28-prompts.md](portraits-28-prompts.md): Taylor, Winder, Wheat, Latimer, Gordon.
`portraits-28b-sheet.png` has the people of Appomattox, from [portraits-28b-prompts.md](portraits-28b-prompts.md): Grimes, Mackenzie, Parker, McLean.
`portraits-28c-sheet.png` has Govan, Lewis, Este, Hinks, Shelby, Marmaduke and Blunt, from [portraits-28c-prompts.md](portraits-28c-prompts.md). Sheet 28 is full.
`portraits-29-sheet.png` has Hindman, Herron, Terry, Lamb and Curtis, from [portraits-29-prompts.md](portraits-29-prompts.md).
`portraits-29b-sheet.png` has Harrison, Williams, Russell and Jennison, from [portraits-29b-prompts.md](portraits-29b-prompts.md); Williams takes his old place on the game's sheet 23.
`portraits-29c-sheet.png` has Ambrose Bierce, from [portraits-29c-prompts.md](portraits-29c-prompts.md).
`portraits-29d-sheet.png` has Wise, Kautz, Dearing, Averell, Fagan and Pennypacker, from [portraits-29d-prompts.md](portraits-29d-prompts.md).
`portraits-29e-sheet.png` has Harman, from [portraits-29e-prompts.md](portraits-29e-prompts.md).
The game's sheet 29 is full. `portraits-30-sheet.png` has sixteen commanders of corps and divisions who only had a name before, from [portraits-30-prompts.md](portraits-30-prompts.md):
Newton, Alexander Hays, George S. Greene, Caldwell; Pender, Law, Starke, Trobriand; Miles, Berry, McCall, Kemper; Munford, Nelson, Butler, Neill.
Sheet 30 is full too, and next comes sheet 31: make them one at a time (PixelLab mixes up men in one picture), as `portraits-31-sheet.png`, `portraits-31b-sheet.png` and so on,
and have `build_portraits.py` paste them in. People whose battle is not made yet also go in `WAITING` in `src/ui/portraits.ts`.

`sea-sheet.png` has the sea, its beaches, and wharves, mines and the like, from [sea-prompts.md](sea-prompts.md).
`cliff-sheet.png` has rocky shores and river bluffs, from [cliff-prompts.md](cliff-prompts.md). The game uses its four long strips; the rocks in the
water, boulders, tree trunk and path are not used yet.

The `intro-*.png` figures are the riders, wagons and boats of the campaigns' opening scenes, made by Claude with PixelLab at the scenes'
own pixel scale, next to the marching soldiers. `build_intro.py` fits them for `src/assets/scenes` and paints the Monitor.

`campaign-map.png` was the map of the war on the campaign screen until [art/maps](../maps/build_maps.py) took over, made from [campaign-map-prompt.md](campaign-map-prompt.md).

`battle-markers.png` holds the crossed sabers that mark the battles on that map, made from [battle-markers-prompt.md](battle-markers-prompt.md).

`portraits-officers-sheet.png` has 16 officers who are nobody in particular. About 50 commanders shared these faces until sheets 11 to 14 gave
them their own, so the game no longer uses it.

`portraits-politicians-sheet.png` has 16 politicians, so far only in the gallery: Lincoln, Seward, Stanton, Chase; Welles, Andrew
Johnson, Thaddeus Stevens, Frederick Douglass; Jefferson Davis, Alexander Stephens, Benjamin, Seddon; Mallory,
Memminger, Reagan, Vance.

`portraits-people-sheet.png` has 16 ordinary people, so far only in the gallery: Union private, Black Union sergeant, drummer boy,
artillery sergeant; Confederate private, veteran, boy soldier, sergeant; nurse, surgeon, chaplain, telegraph operator;
newspaper reporter, farmer, freedwoman, freedman.

`fort-sumter.png` is the whole fort for the tutorial map. `build_fort.py` shortens it to 5 by 4 map tiles and saves it as
`src/assets/tiles/fort-sumter.png`.

`build_terrain.py` cuts the map tiles in `src/assets/tiles/terrain.png` out of the ground, water, terrain, works and snow sheets and mends
their edges. It needs Python with Pillow.

`standard-*.png` are the flags of the Units screen. `build_standards.py` puts them side by side in `src/assets/flags/standards.png`; the prompts are in
`standards.txt`. `draw_standards.py` draws those with a known pattern on the cloth of `standard-blank.png` (`DESIGNS` there), and puts the emblems
made with PixelLab on some of them (`EMBLEMS`). Run it first.

`fog-1.png` and `fog-2.png` are banks of fog. `build_fog.py` lays copies of them over one sheet that repeats on every side, `src/assets/effects/fog.png`.

## The sets of Army style

[`sets`](sets/sets.txt) has the sources of the eleven sets that can be chosen instead of the original figures; `build_sets.py`
cuts them. How each was made, so that another one comes out to one scale:

1. All 16 Union pictures in one call of `create_1_direction_object` (size 64, side view, a line for each picture). The
   description says: "One matching set ... STRICT SCALE: in every picture each person has the same head size, the same height
   (half of the picture) and the same build; horses, wagons, guns and boats are scaled to fit those same people". Two or three
   men in each picture keep them from filling it. Nine more styles were tried and left out, because they looked too much alike at the
   size of the map.
2. The Confederates by `edit_image` on the finished Union sheet: gray or butternut for blue, slouch hats for kepis, and the First
   National flag. Size and pose stay the same.
3. For a set that moves, `animate_image` on each whole tidied sheet (`build_sets.py --clean`), 8 frames, with the same sheet as
   the first and the last frame. Say that nobody shoots.

## The terrain styles

[`terrain-styles`](terrain-styles/terrain-styles.txt) has the sources of the looks of the ground; `build_terrain_styles.py` cuts them. Each is
the finished sheet of tiles, laid out in three pieces and drawn again by `edit_image`. The description names the
pieces and the style, and ends: "Every tile keeps its exact place, size, outline shape and meaning, and strips still join at the
edges of their tiles. Empty space stays empty." Six more styles were tried and left out. Their trenches are not used: most came out as
narrow and as ribbed as a railroad, so `src/ui/mapart.ts` draws them, in the colors of the style.

## The main menu mock-ups

[`menu-mockups`](menu-mockups/index.html) has 21 looks for the main menu, drawn to choose from: open `index.html` in a browser. The first, Two generals, was chosen.
