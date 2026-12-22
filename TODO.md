# To do

Ideas and loose ends for later. Take an item off when it's done or dropped, and add new ones as
they come up.

## Always

- **A new kind of unit goes on the Units screen in the same commit**, the ones that cannot fight included: civilians, wagons, ambulances, whatever comes next. Its description is in `UNIT_STATS` (`src/engine/data.ts`), and its group and tips in `src/ui/unitNotes.ts`. The build fails without them. It goes in the tutorial too, and needs a figure for each side.
- **A new person goes in the Gallery in the same commit**, even with only a drawn portrait. Whoever speaks or leads in a battle appears by themself; add their Wikipedia page and years to `LIVES` and a story to `stories.ts`. Anyone with a portrait but no battle goes in `WAITING` (`src/scenario/people.ts`). Drawn portraits carry a **Drawn** tag there, and each tab counts them: those are the ones still to generate.

## Content

- [ ] **Ambulances, the rest**: figures for both sides (prompts in `art/pixellab/ambulance-prompts.md`), and perhaps ambulances in more of the late battles, such as Spotsylvania, Cold Harbor and Atlanta. Each needs its balance measured again, in annihilation mode too.
- [ ] **Portraits for Corinth**, Old Abe the eagle included: the prompt is `art/pixellab/portraits-19-prompts.md`. Twelve people have only drawn ones until then. The sheet also has Crocker, Villepigue, Rust and Napoleon Buford, who need an entry in the Gallery when it arrives.
- [ ] **Portraits for Seven Pines and Pea Ridge:** the prompt is `art/pixellab/portraits-20-prompts.md`. Lowe, Naglee, Pettigrew, Hatton, Micah Jenkins, Curtis, Osterhaus, Asboth, Carr, Henry Little, McIntosh, Albert Pike and Watie have only drawn ones until then.
- [ ] **Portraits for Iuka and Olustee:** John B. Sanborn, Cyrus Sears and John W. Whitfield; Joseph R. Hawley, Charles W. Fribley, William B. Barton, James Montgomery, Edward N. Hallowell, Stephen A. Swails, Joseph Finegan, Alfred H. Colquitt and George P. Harrison have only drawn ones. They go on portraits-21, with four people of the next battle.
- [ ] **New battles.** Candidates, with who is waiting for them: Chantilly (Isaac Stevens), Fort Sumter (Anderson, Doubleday), Malvern Hill, Sailor's Creek, Bentonville. A new battle also needs a `CAMPAIGN_STORY` entry, an `edge` reward, a theater (`WEST` in `src/campaign.ts`), a medal column (`build_medals.py`, `COLUMNS` in `src/ui/medal.ts`), star goals (`GOALS` in `src/medals.ts`), a place on the campaign map (`BATTLE_PLACES` in `src/ui/warMap.ts`) and portraits for any new commanders (those who already have one are in `WAITING` in `src/scenario/people.ts`).
- [ ] **More battles with boats:** Galveston has the cottonclads, Mobile Bay the Tennessee, and Hampton Roads the Monitor and the Virginia, and Memphis the rams. New Orleans has the run past the forts, and Island No. 10 an army that waits for a boat. Candidates: Vicksburg, Fort Henry, Plum Point Bend. A scenario can use `naval`, `upstream`, `dark`, `mortars`, the `chain` terrain, `flagship`, `torpedoes`, `armor`, `aground`, `rams`, `unarmed` and `ferry`.
- [ ] **Ammunition** (revisit before starting), as an advanced rule, off by default. Counted in volleys, not shots, since units are brigades: about 5 attacks for infantry and 4 for guns. Low ammunition weakens fire; a unit that is out can only charge or fight back up close (the 20th Maine on Little Round Top). Historically a man carried 40 rounds, often 60 before a big fight, and could fire 40 in under an hour; guns carried a few dozen rounds in the limber and more in the caisson. Needs the computer to pull back to resupply and guard its wagon, a wagon placed for each side in every battle, and simulator balance runs: attackers in long battles would run dry first.
- [ ] **An ordnance wagon**, to go with Ammunition: a slow, unarmed unit that refills any unit starting its turn next to it. The enemy can capture or scatter it, as with the wagons some battles already have. Historically each division's ordnance wagons waited a little behind the line with boxes of 1,000 rounds; details ran back for them, or a wagon was brought forward. Roughly one wagon per corps, so large battles get several, and where they stand tells the story: at Gettysburg the Union's three or four close behind Cemetery Ridge (plus Hunt's artillery reserve train), the Confederates' fewer and farther back, or arriving late. Small battles get one a side or none. Units could also refill, slowly, at their own map edge, for a side whose wagons are lost or far off.

## Balance

- [ ] **Corinth and Seven Pines with the advanced rules** favor the Union: 75% of 60 computer-vs-computer games at Corinth and 96% of 50 at Seven Pines, against 48% and 55% without them. Pea Ridge is 70% of 40, against 54%, and Iuka 85% of 40, against 46%. Measure the other battles with `--advanced` too, and decide whether to tune for it.
- [ ] **The computer seldom takes the objective** at Island No. 10 (Tiptonville), Corinth (6 of 200 games) and Seven Pines (never): nearly all of its games end with one army breaking. Check with real play that going for the objective works, and see whether the computer should try harder.

## Campaign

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
