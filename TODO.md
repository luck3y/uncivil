# To do

Ideas and loose ends for later. Take an item off when it's done or dropped, and add new ones as
they come up.

## Always

- **A new kind of unit goes on the Units screen in the same commit**, the ones that cannot fight included: civilians, wagons, ambulances, whatever comes next. Its description is in `UNIT_STATS` (`src/engine/data.ts`), and its group and tips in `src/ui/unitNotes.ts`. The build fails without them. It goes in the tutorial too, and needs a figure for each side.
- **A new person goes in the Gallery in the same commit**, even with only a drawn portrait. Whoever speaks or leads in a battle appears by themself; add their Wikipedia page and years to `LIVES` and a story to `stories.ts`. Anyone with a portrait but no battle goes in `WAITING` (`src/scenario/people.ts`). Drawn portraits carry a **Drawn** tag there, and each tab counts them: those are the ones still to generate.

## Phones and tablets

Desktop stays as it is. Touch controls (`src/ui/touch.ts`) and the phone layouts for battles (`src/ui/phoneView.ts`) and menus (`src/ui/phoneMenu.ts`) are done, and luck3y likes them. What is left:

- [ ] **Held upright**, if it is wanted.

## Content

- [ ] **Portraits, the rest:** about 80 division commanders on the armies tab still have only a shadow (the full names in `WHO` in `src/scenario/leaders.ts`). luck3y is content with that; anyone who gets a portrait also goes in the Gallery, and their name in `WHO` becomes an `@` id.
- [x] **New battles.** luck3y's final list is done: 60 battles (sieges don't suit the game). Should there ever be another, a new battle also needs a `CAMPAIGN_STORY` entry, an `edge` reward, a theater (`WEST` in `src/campaign.ts`), a medal column (`build_medals.py`, `COLUMNS` in `src/ui/medal.ts`), star goals (`GOALS` in `src/medals.ts`), a place on the campaign map (`BATTLE_PLACES` in `src/ui/warMap.ts`) and portraits for any new commanders (those who already have one are in `WAITING` in `src/scenario/people.ts`).
- [ ] **More battles with boats:** Galveston has the cottonclads, Mobile Bay the Tennessee, and Hampton Roads the Monitor and the Virginia, and Memphis the rams. New Orleans has the run past the forts, and Island No. 10 an army that waits for a boat. Fort Henry has a fort that must be silenced before its garrison gets away, and Plum Point Bend an ironclad that must be kept afloat until help comes. Vicksburg has mortar boats behind an assault on land. A scenario can use `naval`, `upstream`, `dark`, `mortars`, the `chain` terrain, `flagship`, `torpedoes`, `armor`, `aground`, `rams`, `unarmed` and `ferry`.

## Balance

- [ ] **The computer and its hospital wagons** (luck3y): it doesn't seem to know how to use an ambulance, or an ambulance has too few charges. It can tend 4 times in a battle, for 1 health each (`AID_LIMIT` and `AID_STRENGTH` in `src/engine/data.ts`), so even good use hardly shows. First count how often the computer tends in whole battles (`planAmbulance` in `src/engine/ai.ts`): a unit that has attacked this turn cannot be tended, and those in need of it mostly have. Raise the numbers only after that, in RULES.md too.
- [ ] **The default difficulty.** The computer plays on Easy unless told otherwise, only because the game was still being balanced (December 2026). All balance numbers are measured on Normal, so on Easy the player wins big: luck3y's Gaines' Mill cost the Confederates 86% of their strength. luck3y said not yet to Normal as the default (December 2026). What the levels change, and how to balance them, is in LEVELS.md. Decide again after a few battles played on Normal: is it fair, and not too hard for somebody new?
- [ ] **Second Bull Run as the Union: a reason to attack** (luck3y). Now the Union can sit back and wait. Time running out is a win for the Confederates, but the computer attacks so hard that its army breaks first, at 22%, so waiting wins as well. Ideas: the computer holds the railroad cut and keeps its strength until Longstreet is up, or Pope loses something by waiting. Then measure it, also with a Union that only defends. See whether other battles where the player must attack have the same hole.
- [ ] **Spiked logs for the computer:** its engineers clear them, but never set any. Teach them to, in front of a line that is to hold, and measure the battles with engineers again.
- [ ] **Fire graphics** (luck3y): review them. Burning woods, houses and logs, and Fort Sumter's barracks, use the flames of the crab's breath (`drawFires` in BattleScene), which were made as a joke. Give them art of their own.
- [ ] **Repeating carbines** for Union cavalry from about 1864 (Spencers), set for each unit in the battle's data: on foot, under Dismounted cavalry, they would hit about as hard as infantry or a little harder. Mounted, a small bonus at most: they were fired from the saddle, but not well. Confederates mostly had no cartridges for captured ones. Talk it through with luck3y first, above all whether they should run out sooner under Ammunition as the price. Needs a balance check of the late battles, Third Winchester and Five Forks first.
- [ ] **Ammunition with Zones of control or Flanking** has not been measured, only with the standard rules. The Crater with Ammunition favors the Confederates (82%), on a cliff where no handicap was steady.

## Campaign

- [ ] **Campaigns by army** (luck3y's choice, December 2026). The Union armies have theirs, ten campaigns, and Lee's army and the Army of Tennessee three each, the defenders of the Mississippi two, and the Valley, the coast and the Far West one each, in `src/scenario/campaigns.ts`, each with its own save, map and ending, and a timeline. To add a battle that is still to build, make sure its id is the one in the list there: `resaca-1864`, `jonesborough-1864`, `petersburg-1864`, `third-winchester-1864`, `fort-fisher-1865`, `prairie-grove-1862`, `westport-1864`. Still to do:
  - Play them, and settle the lists with luck3y. Army of the Potomac III, Grant and Lee, is the last and perhaps the hardest, but not marked so yet (luck3y).
  - **The whole war** leads through one side's campaigns in turn (`WAR_ORDER`). Veterans and generals' careers begin afresh with each campaign; carrying them from one to the next of the same army is an idea, not decided.
  - The animated scenes that open each campaign are in `src/scenario/openings.ts`, and `src/ui/interlude.ts` plays them. A new campaign needs its own there, and so does one whose battles change. The front page after them is in `src/scenario/meanwhile.ts`.
- [ ] *An idea, not decided (luck3y):* **better than history.** For battles an army really lost, a defeat could count as a success if it is not too bad a one: more of the army kept than the real general kept, or a longer stand. Each battle would need its own target. Play Army of the Potomac I first, to see whether its early defeats feel bad enough to need it.
- [ ] **Branching battles:** winning some battles opens others, beyond the plain East/West choice of campaigns with battles in both.
- [ ] **Losses carry over** often hits its 60% floor in computer-vs-computer campaigns (the battles are bloody). Tune `WEAR` and `MIN_READY` after some real play.
- [ ] Balance the battles with the campaign rules on: veterans and promotions make the winning side stronger over time.

## The engine

- [ ] **Take out what belongs to the Civil War**, so that the core can serve games in other settings with art and sound of their own. As a piece of work of its own right before the next setting starts, probably Rome: a second one shows best where the line goes. To separate: the scenarios and the history, the two sides (`union` and `confederate` are all through the code), the kinds of units, the art and the sound, the dialog, and the color filters, which are fitted to this game's colors.

## Testing

- [ ] **More tests of the screens** (`e2e/`, with Playwright): the options, one by one. The others open every screen, and play battles (with a mouse, a controller and on a phone), a campaign battle from the map and back, and the tutorial, and save a video.
