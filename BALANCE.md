# Balancing a battle

Notes on how the battles in Most Uncivil are tuned, and what has been learned doing it. The current
results for every battle are in the README, under "Balance notes".

## The goal

The side that won the real battle should be favoured, but neither side should be sure of winning. In
computer-vs-computer play that means the historical winner takes roughly 55–70% of games. The usual
range is about 30–70% for the Union. A battle the Union lost badly in history, like Fredericksburg
or Cold Harbor, sits near the bottom of that range, and one it won outright sits near the top.

**Balance starts over from version 0.9.0** (December 2026). Until then the game changed the strength of the armies behind the
player's back, with tables of corrections for each rule, each mix of rules and each new feature, one on top of another. Every change to the rules or
to the computer put all of them out of date. They are gone, and are not to come back. An army starts as its battle's file says, whatever
the rules, and what makes a battle fair has to be something a player can see: strengths, breaking points, turns, reinforcements, positions and objectives.
If a battle favors one side after that, the battle says so.

**Everybody starts at full strength** unless history or the plot gives a reason: "you can have a 60 for historical reasons but its 100 if you don't have
a historical reason". A demi-brigade, a brigade worn down to a few hundred men, militia, or a small party of engineers may start lower. The reason stands
beside the strength in the battle's file (`under`), and the player reads it on the unit's card. Never shave a few points off a whole army to move a percentage.

**Both armies break below 20%**, in every battle but Fort Sumter, which is a gentle first one. An army that could not run, or could not be broken, has 0: the
garrisons of Island No. 10, Fort Wagner and Mobile Bay, both sides at New Orleans, and Meade's army at Williamsport.

Balance for the **Normal** difficulty, with the standard rules (`STANDARD_RULES`): **Contested ground**, **One reprisal a turn** and
**Dismounted cavalry**. The simulator plays with these unless told otherwise. Easy and Hard shift things on purpose. The other rules tip some
battles, and that is accepted. First Bull Run is the benchmark: get it right first.

Known from before: night, and any change to fire at a distance, tips the ships and forts most. An ambulance for one side only is worth 30 to 40
points to it, so give both sides one where history allows. Engineers and Signal Corps units often change little, but they can change a lot.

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
For now only battles in the Army of the Potomac's campaigns are tested for balance (December 2026): skip the others until their campaigns open again.
GitHub plays those every night (`.github/workflows/nightly-balance.yml`). It only reports while the balance is being done over; add `--check` there again to make it fail when a battle is not fair.

### Balance test mode

Under **Advanced** in the Options window. Battles run in the real game with no dialog, music or
screen shake, the computer moves as fast as it can, and each battle restarts as soon as it ends. A
tally at the top left counts the results. Point at it to see how the battles ended, and click it to
start again.

Use it to watch a battle play out: idle units, a flank nobody covers, reinforcements that arrive too
late to matter. Set the play mode to watch, or play one side yourself to feel how hard it is. The
seeds aren't fixed, so use the simulator for the numbers.

## The knobs

1. **Breaking points** (`routThreshold` per side), last of all. A side loses when its strength falls below
   `threshold × fielded`, so a higher number breaks sooner. This is the gentlest knob and the one
   used most before 0.9.0. Now both sides stay at 20%, and a battle needs a reason that can be told to have another. A change of 0.01–0.03 often moves a battle by 5–15 points. Whenever you change one,
   update the briefing's "below X%" text and the README's victory section to match.
2. **Turn limit** (`turnLimit`, with `turnLimitWinner` for who wins at nightfall). Look at *when* the
   attacker wins. If most of its wins come on the last turn or two, the battle needs another turn, not
   a different breaking point.
3. **AI orders**: `hold`, `defend` with a radius, `attack` with a `halt`, and `untilTurn`. They decide
   which units wait and which go in.
4. **Reinforcement timing**: which turn and which edge.
5. **Unit type**, and which units are there at all. **Unit strength** (`hp`) is not a knob: it is 100, or what history gives.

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

**Scouts' report:** with the computer keeping to the plans that were seen, in 20 games of each battle
the Union did 4 points worse on average when it was the one, and the Confederates no worse. Single battles moved by up to
85 points, either way, as they do after any small change. It does not count what a person does with the news, which
computer-vs-computer games cannot measure. The simulator does not settle plans, so the rule changes nothing there.

## Lessons learned

- **One unit can swing a battle by 50 points.** Adding Forrest's horse artillery to Chickamauga took the
  Union from 64% to 8%. Every new unit needs a full re-check, however small it looks.
- **A smarter computer moves everything.** When it learned to send its strongest unit to an objective and to relieve
  worn-down ones there (`changePlaces`), about 20 battles shifted, some by 50 points, always toward the attacker.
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
  the way infantry do, so the AI trades well with them. There are
  few men in such a unit, so about 60 `hp` is usual.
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
