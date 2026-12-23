# To do

Ideas and loose ends for later. Take an item off when it's done or dropped, and add new ones as
they come up.

## Always

- **A new kind of unit goes on the Units screen in the same commit**, the ones that cannot fight included: civilians, wagons, ambulances, whatever comes next. Its description is in `UNIT_STATS` (`src/engine/data.ts`), and its group and tips in `src/ui/unitNotes.ts`. The build fails without them. It goes in the tutorial too, and needs a figure for each side.
- **A new person goes in the Gallery in the same commit**, even with only a drawn portrait. Whoever speaks or leads in a battle appears by themself; add their Wikipedia page and years to `LIVES` and a story to `stories.ts`. Anyone with a portrait but no battle goes in `WAITING` (`src/scenario/people.ts`). Drawn portraits carry a **Drawn** tag there, and each tab counts them: those are the ones still to generate.

## Phones and tablets

Desktop stays as it is. Touch controls (`src/ui/touch.ts`) and the phone layouts for battles (`src/ui/phoneView.ts`) and menus (`src/ui/phoneMenu.ts`) are done; next, in this order:

- [ ] **Try the phone layout on real phones.** So far it has only been tried with pretended touches in a browser.
- [ ] **Held upright**, if it is wanted.

## Content

- [ ] **Ambulances, the rest**: figures for both sides (prompts in `art/pixellab/ambulance-prompts.md`), and perhaps ambulances in more of the late battles, such as Spotsylvania, Cold Harbor and Atlanta. Each needs its balance measured again, in annihilation mode too.
- [ ] **Portraits, the rest:** about 80 division commanders on the armies tab still have only a shadow (the full names in `WHO` in `src/scenario/leaders.ts`). Ken is content with that; anyone who gets a portrait also goes in the Gallery, and their name in `WHO` becomes an `@` id.
- [ ] **New battles.** Ken's final list, 7 more, which makes 60 (sieges don't suit the game): Prairie Grove; Resaca, Petersburg (the June 1864 assaults), Jonesborough, Third Winchester, Westport; Second Fort Fisher. A new battle also needs a `CAMPAIGN_STORY` entry, an `edge` reward, a theater (`WEST` in `src/campaign.ts`), a medal column (`build_medals.py`, `COLUMNS` in `src/ui/medal.ts`), star goals (`GOALS` in `src/medals.ts`), a place on the campaign map (`BATTLE_PLACES` in `src/ui/warMap.ts`) and portraits for any new commanders (those who already have one are in `WAITING` in `src/scenario/people.ts`).
- [ ] **More battles with boats:** Galveston has the cottonclads, Mobile Bay the Tennessee, and Hampton Roads the Monitor and the Virginia, and Memphis the rams. New Orleans has the run past the forts, and Island No. 10 an army that waits for a boat. Fort Henry has a fort that must be silenced before its garrison gets away, and Plum Point Bend an ironclad that must be kept afloat until help comes. Vicksburg has mortar boats behind an assault on land. A scenario can use `naval`, `upstream`, `dark`, `mortars`, the `chain` terrain, `flagship`, `torpedoes`, `armor`, `aground`, `rams`, `unarmed` and `ferry`.
- [ ] **Scouts' report** (after the battles), as an advanced rule, off by default. An idea from Into the Breach: at the start of your turn, some enemy units show an arrow to where they mean to go or whom they mean to attack. Only enemies that your signal corps or cavalry can see give their plans away. It goes well with One reprisal a turn, since both reward planning the order of attacks. The computer now decides on its own turn, so it would have to settle those plans early and keep to them, which makes it easier to outwit: decide what a unit does when its plan has become impossible, and measure every battle with it. Mark the plans with shapes, not color alone.
- [ ] **Ammunition** (revisit before starting), as an advanced rule, off by default. Counted in volleys, not shots, since units are brigades: about 5 attacks for infantry and 4 for guns. Low ammunition weakens fire; a unit that is out can only charge or fight back up close (the 20th Maine on Little Round Top). Historically a man carried 40 rounds, often 60 before a big fight, and could fire 40 in under an hour; guns carried a few dozen rounds in the limber and more in the caisson. Needs the computer to pull back to resupply and guard its wagon, a wagon placed for each side in every battle, and simulator balance runs: attackers in long battles would run dry first.
- [ ] **An ordnance wagon**, to go with Ammunition: a slow, unarmed unit that refills any unit starting its turn next to it. The enemy can capture or scatter it, as with the wagons some battles already have. Historically each division's ordnance wagons waited a little behind the line with boxes of 1,000 rounds; details ran back for them, or a wagon was brought forward. Roughly one wagon per corps, so large battles get several, and where they stand tells the story: at Gettysburg the Union's three or four close behind Cemetery Ridge (plus Hunt's artillery reserve train), the Confederates' fewer and farther back, or arriving late. Small battles get one a side or none. Units could also refill, slowly, at their own map edge, for a side whose wagons are lost or far off.

## Balance

- [ ] **Corinth and Seven Pines with the advanced rules** favor the Union: 75% of 60 computer-vs-computer games at Corinth and 96% of 50 at Seven Pines, against 48% and 55% without them. Pea Ridge is 70% of 40, against 54%, Iuka 85% of 40, against 46%, Chantilly 88% of 40, against 52%, and Malvern Hill 83% of 30, against 52%. Sailor's Creek goes the other way: 13% of 30, against 50%. Measure the other battles with `--advanced` too, and decide whether to tune for it.
- [ ] **One reprisal a turn as a default?** It is balanced now: ships always fire back, and the battles it tipped have small handicaps (`src/scenario/reprisal.ts`). A new battle needs measuring with it too (`npm run sim -- 100 <battle> --advanced=contested,reprisal`). Play some with it before deciding whether it should be on by default.
- [ ] **The computer seldom takes the objective** at Island No. 10 (Tiptonville), Corinth (6 of 200 games) and Seven Pines (never): nearly all of its games end with one army breaking. Check with real play that going for the objective works, and see whether the computer should try harder.

## Campaign

- [ ] **Campaigns by army** (Ken's choice, December 2026). Each campaign follows one army for about five or six battles, then the story cuts to another army, and a later campaign takes the first one up again, as Tolkien does. The Union armies and the Confederate armies each have their own set, and within a set every battle is in one campaign. The whole war is still there for whoever wants it. The lists below are Claude's draft, **to settle with Ken before building**. Battles still to build are in *italics*.
  - **The Union armies.** Prologue: Fort Sumter.
  - Army of the Potomac I (6): Bull Run, Seven Pines, Gaines's Mill, Malvern Hill, Second Bull Run (Pope's army), Chantilly.
  - Army of the Potomac II (5): Antietam, Fredericksburg, Chancellorsville, Brandy Station, Gettysburg.
  - Army of the Tennessee I (6): Fort Henry, Fort Donelson, Island No. 10 (Pope's army), Shiloh, Plum Point Bend, Memphis.
  - Army of the Tennessee II (5): Iuka, Corinth, Champion Hill, Vicksburg, Port Hudson (Banks's army).
  - Army of the Cumberland (5): Perryville, Stones River, Chickamauga, Chattanooga, Fort Sanders.
  - Sherman and Thomas (7): *Resaca*, Kennesaw Mountain, Atlanta, *Jonesborough*, Franklin, Nashville, Bentonville.
  - Shenandoah Valley (5): First Winchester, New Market, Monocacy, *Third Winchester*, Cedar Creek.
  - The navy and the coast (7): Hampton Roads, New Orleans, Galveston, Fort Wagner, Olustee, Mobile Bay, *Second Fort Fisher*.
  - The Far West (5): Wilson's Creek, Pea Ridge, Glorieta Pass, *Prairie Grove*, *Westport*.
  - Army of the Potomac III, Grant and Lee, the last one (8): the Wilderness, Spotsylvania, Cold Harbor, *Petersburg*, the Crater, Five Forks, Sailor's Creek, Appomattox Court House. Perhaps the hardest, but not marked so yet (Ken).
  - **The Confederate armies.** Prologue: Fort Sumter.
  - Army of Northern Virginia I (6): Bull Run, Seven Pines, Gaines's Mill, Malvern Hill, Second Bull Run, Chantilly.
  - Army of Northern Virginia II (5): Antietam, Fredericksburg, Chancellorsville, Brandy Station, Gettysburg.
  - Army of the Valley (5): First Winchester, New Market, Monocacy, *Third Winchester*, Cedar Creek.
  - Army of Tennessee I, with the armies before it (6): Fort Donelson, Shiloh, Iuka, Corinth, Perryville, Stones River.
  - Army of Tennessee II (6): Chickamauga, Chattanooga, Fort Sanders, *Resaca*, Kennesaw Mountain, Atlanta.
  - Army of Tennessee III (4): *Jonesborough*, Franklin, Nashville, Bentonville.
  - The defenders of the Mississippi (8): Fort Henry, Island No. 10, New Orleans, Plum Point Bend, Memphis, Champion Hill, Vicksburg, Port Hudson.
  - The coast (6): Hampton Roads, Galveston, Fort Wagner, Olustee, Mobile Bay, *Second Fort Fisher*.
  - The Far West (5): as for the Union.
  - Army of Northern Virginia III, the last one (8): as Army of the Potomac III.
  - Needed: an opening and an ending for each, "meanwhile, in the West" newspaper pages for the switches, "two years later" pages for the gaps (Shenandoah Valley, the Far West), and `edge` and `CAMPAIGN_STORY` texts that fit whichever battle came before. A campaign already under way stays the whole war.
  - The screen (Ken): like the battle selection screen, with the campaigns on the left and the map of the country on the right, showing only the battles of the chosen one, zoomed in to them.
  - A timeline (Ken) the player can look at: a row for each army, 1861 to 1865 across the top, so that it shows how the campaigns overlap, which are finished and where the player is.
  - Later (Ken): short animated pixel art scenes between the campaigns, to explain what has happened: flags, wagons, smoke, and a line or two of text. Pick the scenes once the lists are settled.
  - Suggested, not yet confirmed by Ken: a save for each campaign, veterans and promotions kept within it, medals shared by all.
  - Each campaign needs its own opening and ending, and the texts about the battle before (`edge`, `CAMPAIGN_STORY`) have to fit the new order. A campaign already under way stays the whole war.
- [ ] **Branching battles:** winning some battles opens others, beyond the plain East/West choice of *Choose your next battle*.
- [ ] **Losses carry over** often hits its 60% floor in computer-vs-computer campaigns (the battles are bloody). Tune `WEAR` and `MIN_READY` after some real play.
- [ ] Balance the battles with the campaign rules on: veterans and promotions make the winning side stronger over time.

## Campaign map

- [ ] The map picture gets blocky past about 3x zoom. A larger PixelLab picture of Virginia, or of each theater, to show when zoomed in. `scripts/landmarks.html` on the dev server places its `LANDMARKS`.

## Eval bar

- [ ] It reads close objective races near a coin toss (Shiloh, Gaines' Mill, Antietam): their computer-vs-computer games look alike on the board whoever wins. A measure of who wins the race for the objectives was tried and read worse (see the commit "Eval fit reports how well the bar reads each battle"). Something that looks ahead a turn or two may do better.

## Players

- [ ] **GoatCounter** (revisit before starting): count visits and what is played. Nothing counts either now: the Cloudflare Web Analytics script was taken out of `index.html`. Which battles are started and finished, by side, difficulty and result, and how many finish the tutorial. No cookies, and free for small projects; needs an account from Ken. Count on the real site only, never the balance tests, and say so in the README. The results would also show how fair the battles are for people, where so far only computer-vs-computer games tell.

## Testing

- [ ] A headless browser for full-size captures and scripted checks, driving the game through the dev server's `window.__game`.
