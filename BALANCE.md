# Balancing a battle

Notes on how the battles in Most Uncivil are tuned, and what has been learned doing it. The current
results for every battle are in the README, under "Balance notes".

## The goal

The side that won the real battle should be favoured, but neither side should be sure of winning. In
computer-vs-computer play that means the historical winner takes roughly 55–70% of games. The usual
range is about 30–70% for the Union. A battle the Union lost badly in history, like Fredericksburg
or Cold Harbor, sits near the bottom of that range, and one it won outright sits near the top.

Balance for the **Normal** difficulty, with the standard rules (`STANDARD_RULES`): **Contested ground**,
**One reprisal a turn** and **Dismounted cavalry**. The simulator plays with these unless told otherwise.
The armies in the battle files are made for Contested ground alone (`--advanced=contested`), and the
handicaps below fit them to One reprisal and the other rules. Easy and Hard shift things on purpose.
Zones of control, Flanking and One reprisal a turn each tip some battles, and so does every
mix of them, so each battle has a handicap for each mix that needs one (`src/scenario/ruleBalance.ts`,
on top of `reprisal.ts` for the mixes with One reprisal). The simulator applies them as the game does.
The rules of December 24, 2026 that are always on (line of fire, stunning, fire, the counterattack) have a
handicap of their own on top of all the others (`ALWAYS`). It was measured with the standard rules alone:
the other mixes of rules, Ammunition and annihilation have not been measured since.
Night (0.3.6) tipped Fort Sumter, Hampton Roads and Island No. 10 by 20 to 40 points with a single turn or a few of them, because
they are fought by guns at a distance, which darkness weakens. A change to fire at a distance needs a check of the ships and forts first.
An ambulance for one side only is worth 30 to 40 points to it, more for an army that stands and holds (Bull Run and Gaines's Mill, 0.6.0): give both sides one where history allows, and measure. One battery of horse artillery hardly moves a battle. Engineers and signal stations often don't either, but they can: the engineers at Champion Hill took the Union from 60% to 5%, the ones at Corinth from 53% to 15%, and a signal station swung Brandy Station by 40 points (0.6.1). Always measure after adding one.
The ambulances' supplies (`AID_SHARE`) are larger than the computer can use up: 10%, 15% and 20% gave the same results. What counts for the
balance is how much it gives back at a time (`AID_STRENGTH`).
After changing a battle, measure it with those rules too: `--advanced=contested,zoc`, then
`contested,flanking`, `contested,reprisal` and the mixes. Some battles jump from one side to the other
on 1% of strength, because strength is rounded to whole points; weakening both sides a little often
finds a steadier spot. Where the opening always goes one of two ways, a single unit can do what a whole
side can't: at Perryville with Flanking and One reprisal, Wharton's Cavalry starts weaker (`UNIT_HANDICAP`),
which took the Union from 80% to 62%. Known to be outside the range still, by a little: Mobile Bay and First
Winchester with Flanking and One reprisal, and Champion Hill with Flanking. In annihilation mode with
One reprisal, Second Bull Run stays outside too (about 20% Union): it flips to 80% within half a percent
of strength. Measure annihilation with 90 games or more; samples of 30 were off by as much as 25 points.

## The tools

### The simulator

```
npx tsx scripts/simulate.ts 200 cold-harbor
```

This plays computer against computer with no screen, and prints how often each side wins, why, and on
which turn. Name the battle by the start of its id, with hyphens: `gaines-mill`, `five-forks`,
`cedar-creek`. Other forms:

- `npx tsx scripts/simulate.ts 1 cold-harbor -v`: one game with a log of every move, for seeing *why*
  something happens.
- `--advanced` or `--advanced=zoc,flanking`: with all the advanced rules, or only those.
- `--plain`: with none, not even Contested ground, to see what that rule does to a battle.

**The seeds are fixed.** Game *i* always uses seed `1000 + i`, so the same code gives the same result
every time. This matters in two ways:

- A change of even one point means something really changed, whether that is the scenario, the rules
  or the AI. There is no noise between runs to hide behind.
- 40 games is not the same sample as 200. A battle that shows 27% over 40 games can show 34% over
  200. Quote 200-game numbers, and use 40-game runs only for quick checks while trying things.

For many battles at a time, with the standard rules:

```
npm run balance -- 200 shiloh,corinth
```

This prints each battle's Union percentage as it is done, marks those outside 30 to 70%, and says every
two minutes how many games are left and about how long they will take. Without names it plays every
battle. `--jobs=3` sets how many processors it uses, at low priority, and `--seed=5000` gives it other luck.
For now only battles in the Army of the Potomac's campaigns are tested for balance (luck3y, December 2026): skip the others until their campaigns open again.
GitHub plays those every night (`.github/workflows/nightly-balance.yml`), and turns red when one is not fair.

### Balance test mode

Under **Advanced** in the Options window. Battles run in the real game with no dialog, music or
screen shake, the computer moves as fast as it can, and each battle restarts as soon as it ends. A
tally at the top left counts the results. Point at it to see how the battles ended, and click it to
start again.

Use it to watch a battle play out: idle units, a flank nobody covers, reinforcements that arrive too
late to matter. Set the play mode to watch, or play one side yourself to feel how hard it is. The
seeds aren't fixed, so use the simulator for the numbers.

## The knobs, roughly in the order to reach for them

1. **Breaking points** (`routThreshold` per side). A side loses when its strength falls below
   `threshold × fielded`, so a higher number breaks sooner. This is the gentlest knob and the one
   used most. A change of 0.01–0.03 often moves a battle by 5–15 points. Whenever you change one,
   update the briefing's "below X%" text and the README's victory section to match.
2. **Turn limit** (`turnLimit`, with `turnLimitWinner` for who wins at nightfall). Look at *when* the
   attacker wins. If most of its wins come on the last turn or two, the battle needs another turn, not
   a different breaking point.
3. **AI orders**: `hold`, `defend` with a radius, `attack` with a `halt`, and `untilTurn`. They decide
   which units wait and which go in.
4. **Reinforcement timing**: which turn and which edge.
5. **Unit strength** (`hp`) and **unit type**. Use these last: they swing the result the most (see
   below).

Global knobs in `src/engine/data.ts` (`BASE_DAMAGE`, `DAMAGE_SCALE`, `SIMULTANEOUS_FIRE`, terrain
stars and move costs) change *every* battle. Don't touch them to fix one battle, and after touching
them, run every battle again.

## Rules that shape the results

- **About to lose.** A unit on `hold` or `defend` joins the fight when its side is about to lose.
  That means an enemy is part way through taking one of its objectives, or its army is within 10% of
  its breaking point (`aboutToLose` and `LAST_STAND_MARGIN` in `src/engine/ai.ts`). Holding is fine
  when it's historical and the side doing it isn't just about to get crushed. Standing still while
  your army breaks is frustrating to watch, so this rule exists.
- **No rout while waiting.** `noRoutWhileWaiting` keeps a side from being broken before its last
  reinforcements are up.
- **The giant crab doesn't count.** Get crabby never comes up in balance tests or the simulator. The
  crab's damage is taken off what each army fielded, so it never moves anyone toward breaking.

**Ammunition** has its own table of handicaps (`AMMO` in `ruleBalance.ts`), on top of the others, for about half the
battles, some against one side and some against the other. It was measured with the standard rules
only, 40 games a battle, so its mixes with Zones of control and Flanking are not known to be fair.
Outside the range still: the Crater (about 18% Union, and 80% with half a percent more) and, by a little, Prairie Grove
(27%). The wagons count for nothing in strength or in getting off the map; when they still did, the battles with a way off swung wildly.

**Dismounted cavalry** hardly moves the battles between computers: most objectives are guarded, or infantry is nearer. The
computer gets down at Third Winchester, the Wilderness and Westport. The first went from 53% to 71% Union in 160 games, so it has
a handicap (`DISMOUNT` in `ruleBalance.ts`) that makes it 48%; the others stayed fair (41% of 100 and 55% of 80). It was
measured with the standard rules only, and does not count what a person can do with it.

**Scouts' report** has no handicaps. With the computer keeping to the plans that were seen, in 20 games of each battle
the Union did 4 points worse on average when it was the one, and the Confederates no worse. Single battles moved by up to
85 points, either way, as they do after any small change. It does not count what a person does with the news, which
computer-vs-computer games cannot measure. The simulator does not settle plans, so the rule changes nothing there.

## Lessons learned

- **One unit can swing a battle by 50 points.** Adding Forrest's horse artillery to Chickamauga took the
  Union from 64% to 8%. Cutting that unit's `hp` from 80 to 50 brought it back to about 40%, and a
  breaking-point change did the rest. Every new unit needs a full re-check, however small it looks.
- **A smarter computer moves everything.** When it learned to send its strongest unit to an objective and to relieve
  worn-down ones there (`changePlaces`), about 20 battles shifted, some by 50 points, always toward the attacker. Taking
  2 to 10% off the strength of one side put 13 of them right.
- **Measure what you write down.** Chantilly stood in the README at 52% and really gave the Union 15%, from
  the day it was added. Take the README's numbers from a run of the finished battle.
- **Check the baseline before blaming a change.** Before tuning, take out the new units and confirm
  the old numbers still come back. That shows the swing comes from the change and not from something
  else that moved.
- **Some battles have a floor.** Cold Harbor stayed at 33–34% for the Union whatever its breaking points
  were. The fix was *where* a unit stood: the Confederate sharpshooters had been on the front line,
  and moving them back helped. When a knob stops working, watch a game in balance test mode or with
  `-v`.
- **Placement matters as much as strength.** A unit with `defend` radius 0 on good ground (woods, a
  village or hill) can hold up a whole attack. Put it a tile back and the battle opens up.
- **Ranged units hit harder than they look.** Sharpshooters and horse artillery don't take return fire
  the way infantry do, so the AI trades well with them. Give them modest `hp` (about 60) to start
  with.
- **No ambulances at Cold Harbor.** They took the Union from 70% to 19%, and under most of the advanced rules to about
  10%. They were left out, which is how it was: the wounded lay between the lines for days.
- **Respect history first.** Add a unit only where it really was. Barksdale's sharpshooters at
  Fredericksburg were left out because their sniping came the day before the battle on the map.
- **The numbers are a smoke test.** The AI is simple, and its results react strongly to small changes
  in how it behaves. A battle at 50% between computers isn't proof it's fair between skilled people.
  Use the numbers to catch big imbalances, and play the battle to judge the rest.

## A checklist for a change

1. Note the battle's current 200-game result from the README.
2. Make the change.
3. Run 40 games to see the direction, then adjust.
4. Run 200 games. Then run the other battles that share the changed units, AI behaviour or global
   knobs.
5. If you changed a breaking point, update the briefing's "below X%" text and the README's victory
   section.
6. Update the README's balance notes with the new 200-game numbers.
7. Watch at least one game in balance test mode, for idle units or anything odd.

## Pressing on to an objective

The computer's infantry makes for the objective, but stops for any good fight on the way. An attack order with `press` weighs each tile nearer more than the usual 1.5. At Seven Pines, `press: 4` for all the Confederates took the games that end at Savage's Station from none to about four in ten, at 45-60% Union. It is touchy: 3.5 gave the Union 83%, and 5 gave it 7%. At the five battles below it only cost the attackers men. After using it, measure every mix of rules again, and the star goals: a side that wins by racing keeps far more of its army.

## Driving off whoever holds it

At Island No. 10, Champion Hill, Chickamauga, Fort Wagner and Stones River the attackers got next to the objective in every game, and began to take it in about one in six. A defender stood on it for half to all of the battle, and they fought everyone but him. `assault` on a scenario makes the computer's attackers care that much more to hit a unit on an objective they can take. With `assault: 8` they begin to take it in most games.

That was not enough by itself, because an army broke before they were done. So the breaking points went down (to nothing for the two garrisons that had nowhere to go), Fort Wagner got one more turn and Island No. 10 two, and the strengths were fitted again. With the standard rules, 60 to 120 games each, a quarter to a half of them now end with the objective taken: Champion Hill 27%, Chickamauga 40%, Fort Wagner 24%, Island No. 10 45%, Stones River 44%.

To see which of the two is the trouble, count how often attackers get next to the objective, how often a capture begins, and who stands there.
