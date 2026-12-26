# To do

Ideas and loose ends for later. Take an item off when it's done or dropped, and add new ones as
they come up.

## Always

- **A new kind of unit goes on the Unit types screen in the same commit**, the ones that cannot fight included: civilians, wagons, ambulances, whatever comes next. Its description is in `UNIT_STATS` (`src/engine/data.ts`), and its group and tips in `src/ui/unitNotes.ts`. The build fails without them. It goes in the tutorial too, and needs a figure for each side.
- **A new person goes on the People screen in the same commit**, even with only a drawn portrait. Whoever speaks or leads in a battle appears by themself; add their Wikipedia page and years to `LIVES` and a story to `stories.ts`. Anyone with a portrait but no battle goes in `WAITING` (`src/scenario/people.ts`). Drawn portraits carry a **Drawn** tag there, and each tab counts them: those are the ones still to generate.

## Turned off for now

- [ ] **Turn the screen smoke tests back on.** They are off on every push since December 2026, and the site no longer waits for them. The line to change is in `.github/workflows/deploy.yml`, and TESTING.md says they are off in two places. The nightly screen tests still run.

## Phones and tablets

Desktop stays as it is. Touch controls (`src/ui/touch.ts`) and the phone layouts for battles (`src/ui/phoneView.ts`) and menus (`src/ui/phoneMenu.ts`) are done. What is left:

- [ ] **Held upright**, if it is wanted.

## To decide

Questions that came up during the work, with what was chosen meanwhile. Nothing waits for them.

- [ ] **The crab's newspaper** is not on the Newspapers screen, so as not to give the joke away. Should it be there for a player who has met the crab?
- [ ] **Which places get a page:** every name on the maps except signs ("to Nashville") and plain words ("The ford"). Roads have one if something happened on them. Is that too many?

## Content

- [ ] **Newspapers the player has seen** (much later on). Intel > Newspapers shows every front page for now. Later it is to show only those the player has actually read, and the others grayed out. Each profile then has to remember which were shown.
- [ ] **Portraits, the rest:** about 80 division commanders on the armies tab still have only a shadow (the full names in `WHO` in `src/scenario/leaders.ts`). That is fine for now; anyone who gets a portrait also goes on the People screen, and their name in `WHO` becomes an `@` id.
- [x] **New battles.** The final list is done, and Williamsport came after it: 61 battles (sieges don't suit the game). Should there ever be another, a new battle also needs a `CAMPAIGN_STORY` entry, an `edge` reward, a theater (`WEST` in `src/campaign.ts`), a medal column (`build_medals.py`, `COLUMNS` in `src/ui/medal.ts`), star goals (`GOALS` in `src/medals.ts`), a place on the campaign map (`BATTLE_PLACES` in `src/ui/warMap.ts`) and portraits for any new commanders (those who already have one are in `WAITING` in `src/scenario/people.ts`).
- [ ] **More battles with boats:** Galveston has the cottonclads, Mobile Bay the Tennessee, and Hampton Roads the Monitor and the Virginia, and Memphis the rams. New Orleans has the run past the forts, and Island No. 10 an army that waits for a boat. Fort Henry has a fort that must be silenced before its garrison gets away, and Plum Point Bend an ironclad that must be kept afloat until help comes. Vicksburg has mortar boats behind an assault on land. A scenario can use `naval`, `upstream`, `dark`, `mortars`, the `chain` terrain, `flagship`, `torpedoes`, `armor`, `aground`, `rams`, `unarmed` and `ferry`. Williamsport has a river that falls (`falls`) and an army that has to bridge it.
- [ ] **Random battles** are off the Select battle screen for now (December 2026). `OFFERS_RANDOM` in `src/scenario/random.ts` brings the button back. Measure the breakout first: its trapped army breaks below 30%, set when units that got away still counted against it.

## Balance

- [ ] **Balance the battles over again**, First Bull Run first, then the other Potomac battles. 0.9.0 took out every hidden correction of the armies'
  strength, and every cut made for balance: all units are at full strength unless history or the plot gives a reason, and both
  armies break below 20%. So nothing is balanced now. Use only what a player can see (BALANCE.md). First Bull Run has the Union
  at full strength again (it was cut by 3%) and breaking below 20% like the Confederates (it was 39%). With the computer on both sides the Union wins 39% of 546 games;
  it was 10% with all the corrections. It breaks while holding Henry House or Manassas Junction in 1 to 2% (it was 15%). The Confederates win the place back in 4% of the times
  it is taken, so the full turn it has to be held seldom matters. The medal goals (`src/medals.ts`) of every battle are still those of the old balance.
- [ ] **Williamsport: running for the ferry wins.** Since 0.9.0 the Confederates get away 8 times in 9 if they all leave their trenches on turn 1. Stop
  it with something a player can see, then turn its test in `tests/williamsport.test.ts` on again (`it.skip`).
- [ ] **The default difficulty.** The computer plays on Easy unless told otherwise, only because the game was still being balanced (December 2026). All balance numbers are measured on Normal, so on Easy the player wins big: one Gaines' Mill cost the Confederates 86% of their strength. Not yet Normal as the default (December 2026). What the levels change, and how to balance them, is in LEVELS.md. Decide again after a few battles played on Normal: is it fair, and not too hard for somebody new?
- [ ] **Repeating carbines** for Union cavalry from about 1864 (Spencers), set for each unit in the battle's data: on foot, under Dismounted cavalry, they would hit about as hard as infantry or a little harder. Mounted, a small bonus at most: they were fired from the saddle, but not well. Confederates mostly had no cartridges for captured ones. Talk it through first, above all whether they should run out sooner under Ammunition as the price. Needs a balance check of the late battles, Third Winchester and Five Forks first.

## Campaign

- [ ] **Make the campaigns more fun** (December 2026): first the Army of the Potomac's three. What works there goes to the others when they open again.
- [ ] **Open the other campaigns again.** Only the Army of the Potomac's can be played since 0.6.2. `OFFERED` in `src/scenario/openPlans.ts` says which; `only: null` opens them all, and the skipped browser tests of the whole war run again.
- [ ] **Campaigns by army** (December 2026). The Union armies have theirs, ten campaigns, and Lee's army and the Army of Tennessee three each, the defenders of the Mississippi two, and the Valley, the coast and the Far West one each, in `src/scenario/campaigns.ts`, each with its own save, map and ending, and a timeline. To add a battle that is still to build, make sure its id is the one in the list there: `resaca-1864`, `jonesborough-1864`, `petersburg-1864`, `third-winchester-1864`, `fort-fisher-1865`, `prairie-grove-1862`, `westport-1864`. Still to do:
  - Play them, and settle the lists. Army of the Potomac III, Grant and Lee, is the last and perhaps the hardest, but not marked so yet.
  - **The whole war** leads through one side's campaigns in turn (`WAR_ORDER`). Veterans and generals' careers begin afresh with each campaign; carrying them from one to the next of the same army is an idea, not decided.
  - The animated scenes that open each campaign are in `src/scenario/openings.ts`, and `src/ui/interlude.ts` plays them. A new campaign needs its own there, and so does one whose battles change. The front page after them is in `src/scenario/meanwhile.ts`.
- [ ] **First Bull Run: it's all right to lose** (December 2026). Tell the player so before the battle: the Union army really lost it, and the campaign goes on. Then work out better outcomes than won or lost, based on what happens in the fight. The idea for every battle is **better than history**, next.
- [ ] *An idea, not decided:* **better than history.** For battles an army really lost, a defeat could count as a success if it is not too bad a one: more of the army kept than the real general kept, or a longer stand. Each battle would need its own target. Play Army of the Potomac I first, to see whether its early defeats feel bad enough to need it.
- [ ] **Losses carry over** often hits its 60% floor in computer-vs-computer campaigns (the battles are bloody). Tune `WEAR` and `MIN_READY` after some real play.
- [ ] Balance the battles with the campaign rules on: veterans and promotions make the winning side stronger over time.

## Testing

- [ ] **More tests of the screens** (`e2e/`, with Playwright): the options, one by one. The others open every screen, and play battles (with a mouse, a controller and on a phone), a campaign battle from the map and back, and the tutorial, and save a video.

## Dropped for now

Decided in December 2026. Not to be proposed again.

- **Branching battles:** winning some battles opens others.
- **Taking the Civil War out of the engine**, so that the core can serve a game in another setting, such as Rome.
