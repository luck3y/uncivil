# To do

Ideas and loose ends for later. Take an item off when it's done or dropped, and add new ones as
they come up.

## Always

- **A new kind of unit goes on the Units screen in the same commit**, the ones that cannot fight included: civilians, wagons, ambulances, whatever comes next. Its description is in `UNIT_STATS` (`src/engine/data.ts`), and its group and tips in `src/ui/unitNotes.ts`. The build fails without them. It goes in the tutorial too, and needs a figure for each side.
- **A new person goes in the Gallery in the same commit**, even with only a drawn portrait. Whoever speaks or leads in a battle appears by themself; add their Wikipedia page and years to `LIVES` and a story to `stories.ts`. Anyone with a portrait but no battle goes in `WAITING` (`src/scenario/people.ts`). Drawn portraits carry a **Drawn** tag there, and each tab counts them: those are the ones still to generate.

## Content

- [ ] **New battles.** Every battle once planned is built (`PLANNED` in `src/scenario/index.ts` is empty). Candidates: Seven Pines, Malvern Hill, Chantilly, Corinth, Port Hudson, Petersburg's Crater, Sailor's Creek, Bentonville. A new battle also needs a `CAMPAIGN_STORY` entry, an `edge` reward, a theater (`WEST` in `src/campaign.ts`), a medal column (`build_medals.py`, `COLUMNS` in `src/ui/medal.ts`), star goals (`GOALS` in `src/medals.ts`), a place on the campaign map (`BATTLE_PLACES` in `src/ui/warMap.ts`) and portraits for any new commanders (sheet 8 has seven spares: Keyes, Ord, Van Dorn, Mahone, Gardner, Gustavus W. Smith and others; sheet 10 has nine: Foote, D. D. Porter, Walke, Ellet, Weitzel, Duncan, Ericsson, a Confederate navy officer and a riverboat captain).
- [ ] **More battles with boats:** Galveston has the cottonclads, Mobile Bay the Tennessee, and Hampton Roads the Monitor and the Virginia. Candidates: New Orleans (Forts Jackson and St. Philip), Memphis, Island No. 10. A scenario can use `naval`, `flagship`, `torpedoes`, `armor` and `aground`.
- [ ] **Newspaper pictures** for Galveston, Mobile Bay and Hampton Roads, which have none.
- [ ] **A medical corps** (revisit before starting): stretcher-bearers and ambulance wagons that carry the wounded back and restore some strength to units near them. Historically accurate from 1862 on: Jonathan Letterman's ambulance corps and triage in the Army of the Potomac, first used at Antietam, made army-wide by Congress in 1864; the Confederates had a smaller infirmary corps. Early in the war bandsmen doubled as stretcher-bearers.
- [ ] **Ammunition** (revisit before starting), as an advanced rule, off by default. Counted in volleys, not shots, since units are brigades: about 5 attacks for infantry and 4 for guns. Low ammunition weakens fire; a unit that is out can only charge or fight back up close (the 20th Maine on Little Round Top). Historically a man carried 40 rounds, often 60 before a big fight, and could fire 40 in under an hour; guns carried a few dozen rounds in the limber and more in the caisson. Needs the computer to pull back to resupply and guard its wagon, a wagon placed for each side in every battle, and simulator balance runs: attackers in long battles would run dry first.
- [ ] **An ordnance wagon**, to go with Ammunition: a slow, unarmed unit that refills any unit starting its turn next to it. The enemy can capture or scatter it, as with the wagons some battles already have. Historically each division's ordnance wagons waited a little behind the line with boxes of 1,000 rounds; details ran back for them, or a wagon was brought forward. Roughly one wagon per corps, so large battles get several, and where they stand tells the story: at Gettysburg the Union's three or four close behind Cemetery Ridge (plus Hunt's artillery reserve train), the Confederates' fewer and farther back, or arriving late. Small battles get one a side or none. Units could also refill, slowly, at their own map edge, for a side whose wagons are lost or far off.

- [ ] **Faces of their own for the last two officers**, Jefferson C. Davis and Truman Seymour. The prompt is ready, at the end of `art/pixellab/portraits-13-prompts.md`. With them, `portraits-officers` can go.

## Campaign

- [ ] **Branching battles:** winning some battles opens others, beyond the plain East/West choice of *Choose your next battle*.
- [ ] **Reward texts** (`edge` in each scenario) name the battle before by date ("Your win at Antietam…"). With *Choose your next battle*, a reward only arrives once that battle has been fought. Consider rewarding the battle fought last in the same theater, with texts to match.
- [ ] **Story texts** (`CAMPAIGN_STORY`) assume date order; some may read oddly when the theaters are played out of step.
- [ ] **Fight it again** replays an old battle and updates veterans and careers again, so they can be farmed. Decide whether a replay should count for them.
- [ ] **Veteran stars on the map:** they only show in the side panel now. A small mark on the unit's counter would help.
- [ ] **Generals' careers:** units that are destroyed lose what they dealt before dying, so their commander's record looks worse than it was. Keep a per-unit tally that survives the unit.
- [ ] **Losses carry over** often hits its 60% floor in computer-vs-computer campaigns (the battles are bloody). Tune `WEAR` and `MIN_READY` after some real play.
- [ ] **Campaign screen text** shrinks to 14px when every campaign rule has something to say. Give the story more room, or move the notes to a panel of their own.
- [ ] Balance the battles with the campaign rules on: veterans and promotions make the winning side stronger over time.
- [ ] **Easy** is probably far too easy: the computer hits 20% softer and takes 10% more, and Hard showed that even a 5% edge decides most battles. Test it the way Hard was tested and soften the edge.
- [ ] **Bull Run watched in the browser:** Ken never saw a Union win computer vs computer (vanilla settings), while the simulator, 13 watched games here and five older versions all give the Union 40-60%. Unexplained; Balance test on the live site would show whether it still happens.

## Campaign map

- [ ] **Northern Virginia crowds the map** with *Show all campaign battles* on: a dozen battles share a small corner, and the sabers pile up on the whole-map view. Ideas: open on the East view when most markers are there, group close markers into one that opens on click, or a Virginia inset.
- [ ] The map picture gets blocky past about 3x zoom. A larger PixelLab picture of Virginia, or of each theater, to show when zoomed in.
- [ ] Mark the battle just fought, or draw the armies' route from battle to battle, so the map tells the story of the campaign so far.
- [ ] A new map picture needs its `LANDMARKS` found again in `src/ui/warMap.ts` (latitude and longitude against picture pixels). A small dev page that plots the battles over the picture would make that quicker.

## Marching orders

- [ ] **Waypoints:** a route through chosen tiles, not just the cheapest way.
- [ ] Show how many turns a march has left in the side panel.
- [ ] Let marching units stop on an objective they pass, or capture it when they arrive.

## Eval bar

- [ ] It reads close objective races near a coin toss (Shiloh, Gaines' Mill, Antietam): their computer-vs-computer games look alike on the board whoever wins. A measure of who wins the race for the objectives was tried and read worse (see the commit "Eval fit reports how well the bar reads each battle"). Something that looks ahead a turn or two may do better.

## Testing

- [ ] A headless browser for full-size captures and scripted checks, driving the game through the dev server's `window.__game`.
