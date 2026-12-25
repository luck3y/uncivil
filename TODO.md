# To do

Ideas and loose ends for later. Take an item off when it's done or dropped, and add new ones as
they come up.

## Always

- **A new kind of unit goes on the Units screen in the same commit**, the ones that cannot fight included: civilians, wagons, ambulances, whatever comes next. Its description is in `UNIT_STATS` (`src/engine/data.ts`), and its group and tips in `src/ui/unitNotes.ts`. The build fails without them. It goes in the tutorial too, and needs a figure for each side.
- **A new person goes in the Gallery in the same commit**, even with only a drawn portrait. Whoever speaks or leads in a battle appears by themself; add their Wikipedia page and years to `LIVES` and a story to `stories.ts`. Anyone with a portrait but no battle goes in `WAITING` (`src/scenario/people.ts`). Drawn portraits carry a **Drawn** tag there, and each tab counts them: those are the ones still to generate.

## Turned off for now

- [ ] **Turn the screen smoke tests back on.** They are off on every push at luck3y's wish (December 2026), and the site no longer waits for them. The line to change is in `.github/workflows/deploy.yml`, and TESTING.md says they are off in two places. The nightly screen tests still run.

## Phones and tablets

Desktop stays as it is. Touch controls (`src/ui/touch.ts`) and the phone layouts for battles (`src/ui/phoneView.ts`) and menus (`src/ui/phoneMenu.ts`) are done, and luck3y likes them. What is left:

- [ ] **Held upright**, if it is wanted.

## To decide with luck3y

Questions that came up during the work, with what was chosen meanwhile. Nothing waits for them.

- [ ] **The crab's newspaper** is not on the Newspapers screen, so as not to give the joke away. Should it be there for a player who has met the crab?
- [ ] **Which places get a page:** every name on the maps except signs ("to Nashville") and plain words ("The ford"). Roads have one if something happened on them. Is that too many?
- [ ] **All in the Gallery** still means all people. Should it have the places too?

## Content

- [ ] **Places in the Gallery** (luck3y). The tab, the pages and the pictures of the camp, Potomac I and Potomac II are in. Next Potomac III, then the other campaigns: write them in `src/scenario/places.ts`, make a picture each, and add the campaign to `DONE` in `tests/places.test.ts`, which then checks that no name on its maps was left out. About 470 of the 545 names on the maps are real places. A picture costs about $0.006, so under $3 for all.
- [ ] **Place names in the text link to their page** (luck3y, when Places is complete). Go through all the text, and link the places it names to their page in the Gallery where that makes sense, as names of people are (`linkPeople`). A name that may be two places stays plain.
- [ ] **Check every screen against [UI.md](UI.md)** (luck3y, when the place links are pushed), on a phone, a tablet and a computer, and change whatever doesn't follow it. If UI.md is what is wrong, tell luck3y.
- [ ] **Newspapers the player has seen** (luck3y: much later on). Intel > Newspapers shows every front page for now. Later it is to show only those the player has actually read, and the others grayed out. Each profile then has to remember which were shown.
- [ ] **Portraits, the rest:** about 80 division commanders on the armies tab still have only a shadow (the full names in `WHO` in `src/scenario/leaders.ts`). luck3y is content with that; anyone who gets a portrait also goes in the Gallery, and their name in `WHO` becomes an `@` id.
- [x] **New battles.** luck3y's final list is done, and Williamsport came after it: 61 battles (sieges don't suit the game). Should there ever be another, a new battle also needs a `CAMPAIGN_STORY` entry, an `edge` reward, a theater (`WEST` in `src/campaign.ts`), a medal column (`build_medals.py`, `COLUMNS` in `src/ui/medal.ts`), star goals (`GOALS` in `src/medals.ts`), a place on the campaign map (`BATTLE_PLACES` in `src/ui/warMap.ts`) and portraits for any new commanders (those who already have one are in `WAITING` in `src/scenario/people.ts`).
- [ ] **More battles with boats:** Galveston has the cottonclads, Mobile Bay the Tennessee, and Hampton Roads the Monitor and the Virginia, and Memphis the rams. New Orleans has the run past the forts, and Island No. 10 an army that waits for a boat. Fort Henry has a fort that must be silenced before its garrison gets away, and Plum Point Bend an ironclad that must be kept afloat until help comes. Vicksburg has mortar boats behind an assault on land. A scenario can use `naval`, `upstream`, `dark`, `mortars`, the `chain` terrain, `flagship`, `torpedoes`, `armor`, `aground`, `rams`, `unarmed` and `ferry`. Williamsport has a river that falls (`falls`) and an army that has to bridge it.
- [ ] **Random battles** are off the Select battle screen for now, at luck3y's wish (December 2026). `OFFERS_RANDOM` in `src/scenario/random.ts` brings the button back. Measure the breakout first: its trapped army breaks below 30%, set when units that got away still counted against it.

## Balance

- [ ] **The default difficulty.** The computer plays on Easy unless told otherwise, only because the game was still being balanced (December 2026). All balance numbers are measured on Normal, so on Easy the player wins big: luck3y's Gaines' Mill cost the Confederates 86% of their strength. luck3y said not yet to Normal as the default (December 2026). What the levels change, and how to balance them, is in LEVELS.md. Decide again after a few battles played on Normal: is it fair, and not too hard for somebody new?
- [ ] **Repeating carbines** for Union cavalry from about 1864 (Spencers), set for each unit in the battle's data: on foot, under Dismounted cavalry, they would hit about as hard as infantry or a little harder. Mounted, a small bonus at most: they were fired from the saddle, but not well. Confederates mostly had no cartridges for captured ones. Talk it through with luck3y first, above all whether they should run out sooner under Ammunition as the price. Needs a balance check of the late battles, Third Winchester and Five Forks first.
- [ ] **The units added in 0.6.0 and 0.6.1** (engineers, signal stations, mortars, ambulances and others in 36 battles) were measured with the standard rules only. Annihilation, other mixes of rules and the medal goals are still those from before.
- [ ] **Ammunition with Zones of control or Flanking** has not been measured, only with the standard rules. The Crater with Ammunition favors the Confederates (82%), on a cliff where no handicap was steady.

## Campaign

- [ ] **Make the campaigns more fun** (luck3y, December 2026): first the Army of the Potomac's three. What works there goes to the others when they open again.
- [ ] **Open the other campaigns again.** Only the Army of the Potomac's can be played since 0.6.2, luck3y's choice. `OFFERED` in `src/scenario/openPlans.ts` says which; `only: null` opens them all, and the skipped browser tests of the whole war run again.
- [ ] **Campaigns by army** (luck3y's choice, December 2026). The Union armies have theirs, ten campaigns, and Lee's army and the Army of Tennessee three each, the defenders of the Mississippi two, and the Valley, the coast and the Far West one each, in `src/scenario/campaigns.ts`, each with its own save, map and ending, and a timeline. To add a battle that is still to build, make sure its id is the one in the list there: `resaca-1864`, `jonesborough-1864`, `petersburg-1864`, `third-winchester-1864`, `fort-fisher-1865`, `prairie-grove-1862`, `westport-1864`. Still to do:
  - Play them, and settle the lists with luck3y. Army of the Potomac III, Grant and Lee, is the last and perhaps the hardest, but not marked so yet (luck3y).
  - **The whole war** leads through one side's campaigns in turn (`WAR_ORDER`). Veterans and generals' careers begin afresh with each campaign; carrying them from one to the next of the same army is an idea, not decided.
  - The animated scenes that open each campaign are in `src/scenario/openings.ts`, and `src/ui/interlude.ts` plays them. A new campaign needs its own there, and so does one whose battles change. The front page after them is in `src/scenario/meanwhile.ts`.
- [ ] **First Bull Run: it's all right to lose** (luck3y, December 2026). Tell the player so before the battle: the Union army really lost it, and the campaign goes on. Then work out better outcomes than won or lost, based on what happens in the fight. The idea for every battle is **better than history**, next.
- [ ] *An idea, not decided (luck3y):* **better than history.** For battles an army really lost, a defeat could count as a success if it is not too bad a one: more of the army kept than the real general kept, or a longer stand. Each battle would need its own target. Play Army of the Potomac I first, to see whether its early defeats feel bad enough to need it.
- [ ] **Branching battles:** winning some battles opens others, beyond the plain East/West choice of campaigns with battles in both.
- [ ] **Losses carry over** often hits its 60% floor in computer-vs-computer campaigns (the battles are bloody). Tune `WEAR` and `MIN_READY` after some real play.
- [ ] Balance the battles with the campaign rules on: veterans and promotions make the winning side stronger over time.

## The engine

- [ ] **Take out what belongs to the Civil War**, so that the core can serve games in other settings with art and sound of their own. As a piece of work of its own right before the next setting starts, probably Rome: a second one shows best where the line goes. To separate: the scenarios and the history, the two sides (`union` and `confederate` are all through the code), the kinds of units, the art and the sound, the dialog, and the color filters, which are fitted to this game's colors.

- [ ] **Which target a unit picks** (luck3y). Work out each kind of unit's priorities from the targets it has: guns on guns or on a full brigade, sharpshooters on crews and officers, who is about to break, who holds an objective. For now a unit on guard attacks whoever it hurts most (`guardTarget` in `rules.ts`), and the computer weighs its attacks by rules of its own (`ai.ts`). One set of priorities could serve both.

## Testing

- [ ] **More tests of the screens** (`e2e/`, with Playwright): the options, one by one. The others open every screen, and play battles (with a mouse, a controller and on a phone), a campaign battle from the map and back, and the tutorial, and save a video.
