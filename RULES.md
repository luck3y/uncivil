# Rules of play

The rules of Most Uncivil, set out as for a tabletop game.

**This is the place to change a rule.** Edit it here, then ask a Claude Code session to bring the game in line: an edit does not change the game by itself. `npx vitest run tests/rulebook.test.ts` compares every table, and the numbers in the text, with the code, and names whatever differs. A rule changed in the code is changed here in the same commit. How that works is at [the end](#changing-a-rule).

Contents: [1. The basics](#1-the-basics) · [2. The turn](#2-the-turn) · [3. The units](#3-the-units) · [4. Movement](#4-movement) · [5. Combat](#5-combat) · [6. Objectives](#6-objectives) · [7. Special units](#7-special-units) · [8. Commanders](#8-commanders) · [9. Reinforcements](#9-reinforcements) · [10. Winning](#10-winning) · [11. Optional rules](#11-optional-rules) · [12. Campaigns](#12-campaigns) · [13. Difficulty](#13-difficulty) · [14. The battles](#14-the-battles) · [15. The giant enemy crab](#15-the-giant-enemy-crab)

## 1. The basics

1. Two sides, the Union and the Confederates, fight on a map of square tiles, at most 22 by 15.
2. One unit to a tile. A unit is about a brigade, a few batteries or a ship.
3. Distance is counted in steps up, down, left and right, never diagonally.
4. A unit has up to 10 health. Inside the game it is kept from 0 to 100, and shown divided by ten and rounded up: 41 shows as 5. At 0 the unit is destroyed.
5. A weaker unit hits less hard ([damage](#damage)).

## 2. The turn

1. A battle lasts a set number of turns ([the battles](#14-the-battles)). In each, the side that goes first moves all of its units, then the other side.
2. On its side's turn each unit may do one thing, in any order: move and then act, or act where it stands. Then it is done until the next turn.
3. The acts are: attack, capture, an engineer's or an ambulance's work, wait, or guard.
4. **Guard:** the unit stays where it is, on later turns too, until it gets another order. At the end of each of its side's later turns it attacks an enemy in range, if there is one: the one most worth it, for the damage it does, the danger that the enemy is, and the return fire. It does not move for that, fights back as usual, and is not counted among the units still to act.
5. **March:** a unit sent somewhere too far for one turn goes on by itself at the end of each of its side's turns. It halts if an enemy that can fight comes within 3 tiles.
6. **Line of works:** engineers can be given a line to dig, to set spiked logs along, or to bridge. At the end of each of their side's turns they do one turn's work, or move on if there is none left beside them. They stop if an enemy that can fight is next to them, and move no further with one within 3 tiles.
7. The last order can be taken back. The dice stay the same.

## 3. The units

| Unit | Move | Range | Moves and attacks | Fires back | Takes objectives | Volleys |
| --- | --- | --- | --- | --- | --- | --- |
| Infantry | 3 | 1 | yes | yes | yes | 4 |
| Cavalry | 6 | 1 | yes | yes | no | 4 |
| Dismounted Cavalry | 3 | 1 | yes | yes | yes | 4 |
| Artillery | 4 | 2–3 | no | no | no | 3 |
| Horse Artillery | 5 | 2 | yes | yes | no | 3 |
| Mortars | 2 | 3–5 | no | no | no | – |
| Sharpshooters | 3 | 1–2 | no | no | no | 4 |
| Civilians | 3 | – | – | – | no | – |
| Wagons | 4 | – | – | – | no | – |
| Engineers | 3 | 1 | yes | yes | no | 4 |
| Signal Corps | 3 | – | – | – | no | – |
| Ambulances | 4 | – | – | – | no | – |
| Ordnance Wagons | 4 | – | – | – | no | – |
| Ironclads | 3 | 1–3 | yes | yes | no | – |
| Gunboats | 5 | 1–3 | yes | yes | no | – |

Volleys count only under the optional rule [Ammunition](#11-optional-rules). Ordnance wagons are only there under it too. Dismounted cavalry are troopers who have left their horses behind and fight on foot, usually as light skirmishers with short-barreled carbines. They hit less hard than infantry, partly because one man in four stays back to hold the horses ([optional rules](#11-optional-rules)).

- **Range from high ground:** artillery and horse artillery on a hill or in a fort reach 1 tile further. Mortars do not.
- **Moves and attacks:** a unit with "no" may move, or attack, but not both in one turn.

## 4. Movement

1. Entering a tile costs movement points by the [terrain](#terrain-table). A unit may go as far as its Move allows.
2. A unit may pass through friends, but not stop on them. It may not pass through enemies.
3. Units on land cross a creek or deep water only by a bridge or a ford. At Williamsport the river falls during the battle, and a part of it becomes a ford. There is a ferry too, out in the river: a Confederate unit that ends its move at its landing goes over and off the map, and then the ferry is away until it has come back. It does not take engineers. Those have to build the landing first. Ships keep to deep water.
4. Where there is a current, a step against it costs a ship 1 more.
5. A ship that is aground or at anchor can fire, but not move.

### Terrain table

| Terrain | Cover | Inf, Dis, SS, Sig | Cav | Art, HA, Amb | Mor | Civ | Wag, Ord | Eng | Iron | Gun |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fields | ★ | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Road | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Railroad | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Woods | ★★ | 1 | 2 | 2 | 2 | 1 | 2 | 1 | – | – |
| Hill | ★★★ | 2 | 2 | 2 | 2 | 2 | 2 | 2 | – | – |
| Creek | – | – | – | – | – | – | – | – | – | – |
| Deep water | – | – | – | – | – | – | – | – | 1 | 1 |
| Torpedoes | – | – | – | – | – | – | – | – | 2 | 2 |
| Chain of hulks | – | – | – | – | – | – | – | – | – | 4 |
| Ford | – | 2 | 2 | 3 | 2 | 2 | 3 | 2 | – | – |
| Bridge | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Farmhouse | ★★ | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Village | ★★★ | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Sunken road | ★★★ | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Fort wall | ★★★ | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Earthworks | ★★★ | 1 | 2 | 2 | 2 | 1 | 2 | 1 | – | – |
| Crater | -💀💀💀 | 3 | – | – | – | – | – | 3 | – | – |
| Ditch | -💀💀💀 | 2 | – | – | – | – | – | 2 | – | – |
| Standing corn | ★★ | 1 | 2 | 2 | 2 | 1 | 2 | 1 | – | – |
| Trampled corn | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Burnt woods | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Ruins | – | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |
| Spiked logs | -💀💀 | 2 | – | – | – | 2 | – | 1 | – | – |
| Stumps and wire | -💀 | 2 | 3 | – | – | 2 | – | 1 | – | – |
| Deep mud | – | 2 | 3 | 3 | 3 | 2 | – | 2 | – | – |
| Objective | ★★★ | 1 | 1 | 1 | 1 | 1 | 1 | 1 | – | – |

Each ★ is a star of cover ([damage](#damage)). Each 💀 after a minus is the opposite: a unit there is hit 10% harder. – under a unit means that it cannot go there. The letters are those of the [damage table](#damage-table).

A **chain of hulks** is a row of old ships, stripped and anchored across a river to hold up a heavy chain that keeps ships out. A gunboat can shove through it, slowly. Only New Orleans has one.

**Standing corn** is higher than a man. As soon as a unit in it loses any health to an attack, or to the fire that comes back when it attacks, the bullets have cut the corn on that tile down, and it is trampled corn for the rest of the battle. That hit itself still has the corn as cover. Only Antietam has any.

## 5. Combat

### Attacking

1. A unit may attack one enemy within its range.
2. **Line of fire:** a unit cannot fire through cover, but it can fire from cover, and at a unit in cover. Woods, hills, farmhouses, villages and fort walls block fire at anything 2 or more tiles away. The shot is clear if one of the shortest ways of steps to the target has none of them in between. Other units do not block it.
   - Mortars, and mortar boats, fire over everything.
   - The walls of a fort do not block fire from inside it, or at it.
   - Guns that [can fire over a hill](#conditions-of-single-battles) do so.
3. The attacker hits first. Then the target fires back, if it can.

### Firing back

1. A unit fires back if it survived, the attacker is within its range with a clear line of fire, and it is one that fires back ([the units](#3-the-units)).
2. It fires back with 100% of the health it had before the hit: the two volleys count as fired together.
3. It fires back only at the first enemy that attacks it in each side's turn (**One reprisal a turn**, a standard rule). Exempt, and firing back at everyone: ships, troops in a fort, earthworks or a sunken road, and units that stand firm ([commanders](#8-commanders)).
4. A stunned unit does not fire back. Artillery stuns, and so does [the mine](#the-mine-the-crater).

### Stunning

1. A hit by artillery, horse artillery or mortars that takes at least 20% of the health the target had left can stun it for the rest of the turn. It then makes a saving throw: the chance to fail, and be stunned, is the share it lost. Infantry at full health that loses 27 of its 100 is stunned 27% of the time, and one that loses 19 never is.
2. The target still fires back at the guns that stunned it, if it can: the two volleys count as fired together.
3. Only an attack stuns, not return fire. Ships do not stun and are not stunned, nor are units that never fire back ([the units](#3-the-units)).
4. A unit stunned by artillery moves and attacks as usual on its own next turn.

### Fire

1. An attack on a unit in a farmhouse, a village or among spiked logs can set that ground on fire. The chance is 35% for artillery, horse artillery and mortars, 10% for ships, 5% for infantry, sharpshooters, engineers and dismounted cavalry, and 3% for cavalry on horseback. A unit that is out of ammunition starts none. Woods burn too, but only where they are dry, which the map shows in brown: see [single battles](#conditions-of-single-battles). An objective never burns, return fire starts no fires, and nothing catches fire in rain or snowfall.
2. The fire goes on for 3 rounds. Each round it has a 25% chance to spread to each tile next to it that can burn, or 40% in a battle where the woods are dry, and burns there for 3 rounds of its own. Nobody can move onto it or through it. When it rains, each fire has a 50% chance each round to go out, and then the cover stays.
3. A unit that ends its side's turn in the fire loses 1 health. Until the fire is out the ground still gives its cover, and blocks a line of fire.
4. Then the cover is gone for good: woods become burnt woods, houses become ruins, and spiked logs are gone.

### Weather

The weather can change at the start of each round. It counts for both sides alike.

| Weather | Wet powder | Hard to see | Can turn into |
| --- | --- | --- | --- |
| Clear |  |  | cloudy, fog |
| Cloudy |  |  | clear, fog, rain, thunderstorm, snowfall |
| Fog |  | -40% | clear, cloudy |
| Rain | -20% |  | cloudy, thunderstorm, torrential rain, snowfall |
| Thunderstorm | -20% |  | cloudy, rain |
| Torrential rain | -40% |  | rain |
| Snowfall |  | -20% | cloudy, rain |

1. *Wet powder* takes that much off fire from more than 1 tile away, and off all return fire. *Hard to see* takes it off fire from more than 1 tile away only. In the dark, the worse of the darkness and the weather counts, not both.
2. In torrential rain a step onto open fields, burnt woods or ruins costs 1 more, and everybody's range is 1 tile shorter, but never below 1. Roads, bridges and ships are not slowed. Scouts see 1 tile less far.
3. In fog and torrential rain a [Signal Corps](#signal-corps) station sees nothing, and does not help the guns.
4. In the rain, a thunderstorm or torrential rain, fires can go out ([fire](#fire)).
5. How likely each kind is depends on the place, the month and the hour: see [the weather of the battles](#weather-of-the-battles). Fog comes mostly around dawn and thunderstorms mostly on summer afternoons, and it never snows where and when it really does not.
6. Each round there is a 20% chance for each change that the table allows, if the new weather is at least as likely as the old. A rarer one comes less often in proportion: with clouds at 40% and rain at 4%, clouds turn to rain 2% of the time. A round that stands for less than three quarters of an hour changes the weather less, and a longer one more: a night between two rounds counts for several.
7. Fields, woods and guns are the same in wind and calm: the wind and the temperature are only for show.
8. In historical mode the weather is what it really was, as far as it is known, and torrential rain does not slow the armies, which go at the pace they really did.

### Damage

The damage of a hit, on the scale of 0 to 100, is

> (base + luck) × 0.6 × (attacker's health ÷ 10) × (100 - stars × target's health) ÷ 100 × whatever else applies

rounded down, where

- **base** is from the [damage table](#damage-table);
- **luck** is a whole number from 0 to 9, each as likely;
- **health** is as shown, from 1 to 10;
- **stars** are the cover where the target stands. So a star takes 10% off a hit on a unit at full health, and 5% at half. A worn-down unit has fewer men to hold the position, so it gets less out of the ground. That makes a weakened unit easier to finish off, even in good cover.

What else applies, multiplied together:

- Mortars ignore 2 stars of cover.
- Sharpshooters have 1 star more in woods, standing corn, farmhouses and villages.
- A unit in a crater or a ditch is hit 30% harder by anyone who is not in one too, among spiked logs 20%, and in stumps and wire 10%. A ditch is not a trench: it is dug in front of a fort, and whoever is in it is stuck below the people shooting. A trench is dug to fight from, and is called earthworks here, with 3 stars.
- Guns hit a target 15% harder if it is within 4 tiles of a friendly [Signal Corps](#signal-corps) unit on a hill or in a fort, which watches the fall of their shot.
- The commanders of both units (see 8), the veteran stars of both (see 12), and the difficulty (see 13).
- Flanking, and lack of ammunition, under those optional rules (see 11). Jackson's men at the Deep Cut run out of cartridges at Second Bull Run without that rule too.
- A bayonet charge, in [some battles](#conditions-of-single-battles).
- The [weather](#weather).
- Darkness, night, the storms that belong to a battle, and a ship's extra armor, in [some battles](#conditions-of-single-battles).

*Example:* infantry at 10 attacks infantry at 10 in the woods (2 stars). Base 40, luck 5: 45 × 0.6 × 1 × 0.8 = 21.6, so 21. The target is left with 79, which shows as 8.

### Damage table

The base damage of a unit at full health. Rows attack, columns are hit.

Read down a column to see what to send against that unit: 🟢+ is good against it, at least 20% more than the average of all attackers, and 🔴- is poor, at least 20% less. Leave the marks alone when changing a number: they are worked out again from it.

| Attacker | Inf | Cav | Dis | Art | HA | Mor | SS | Civ | Wag | Eng | Sig | Amb | Ord | Iron | Gun |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Infantry (Inf) | 40🟢+ | 45🟢+ | 40🟢+ | 55🟢+ | 55🟢+ | 55🟢+ | 45🟢+ | 60 | 60 | 50 | 60 | 60 | 60 | 12🔴- | 30 |
| Cavalry (Cav) | 30 | 40 | 30 | 60🟢+ | 60🟢+ | 60🟢+ | 60🟢+ | 70🟢+ | 70🟢+ | 55🟢+ | 65 | 70🟢+ | 70🟢+ | 6🔴- | 20🔴- |
| Dismounted Cavalry (Dis) | 30 | 36 | 30 | 42 | 42 | 42 | 36 | 60 | 60 | 42 | 60 | 60 | 60 | 8🔴- | 20🔴- |
| Artillery (Art) | 45🟢+ | 45🟢+ | 45🟢+ | 40 | 40 | 40 | 35 | 60 | 60 | 50 | 60 | 60 | 60 | 30🟢+ | 55🟢+ |
| Horse Artillery (HA) | 38 | 40 | 38 | 35 | 35 | 35 | 35 | 55 | 55 | 45 | 55 | 55 | 55 | 22🟢+ | 45🟢+ |
| Mortars (Mor) | 38 | 30 | 38 | 45 | 40 | 42 | 35 | 55 | 55 | 45 | 55 | 55 | 55 | 20🟢+ | 25🔴- |
| Sharpshooters (SS) | 25🔴- | 25🔴- | 25🔴- | 55🟢+ | 55🟢+ | 55🟢+ | 30 | 45 | 45 | 50 | 60 | 45 | 45 | 10🔴- | 30 |
| Engineers (Eng) | 20🔴- | 22🔴- | 20🔴- | 30🔴- | 30🔴- | 30🔴- | 22🔴- | 40🔴- | 40🔴- | 25🔴- | 35🔴- | 40🔴- | 40🔴- | 6🔴- | 15🔴- |
| Ironclads (Iron) | 36 | 36 | 36 | 38 | 38 | 38 | 32 | 60 | 60 | 45 | 55 | 60 | 60 | 25🟢+ | 45🟢+ |
| Gunboats (Gun) | 28 | 28 | 28 | 30🔴- | 30🔴- | 30🔴- | 25🔴- | 50 | 50 | 36 | 45 | 50 | 50 | 12🔴- | 32 |

Civilians, wagons, signal corps, ambulances and ordnance wagons do not attack.

## 6. Objectives

1. Some battles have places to take, each by one side only. Infantry can take them, and cavalry only while it is dismounted: on horseback it cannot. Dismounting ends its turn, so it can start on the place on its next one.
2. An objective has 20 capture points. A unit on it that captures takes off its health in points. At 0 the place is taken. It goes on capturing at the end of each of its side's turns, until the place is taken or it gets another order.
3. So a unit at full health needs two turns, if nobody drives it off.
4. **Contested ground** (a standard rule): a place that is part taken stays so when the attackers leave. At the end of its owner's turn, a unit of theirs on it that can fight wins back its health in points, and with nobody on it, it gets back 2. It gets back none while an attacker stands on it.
5. Without that rule, a place is back at full points as soon as the attackers leave it.

### Winning by objectives, and the counterattack

1. A side needs to hold one of the places it can take, or all of them at once where [the battle](#conditions-of-single-battles) says so.
2. Once it does, the other side has its next turn to win one back: at the end of that turn a unit of theirs that can fight has to be standing on it. Whoever took it has to be driven off first.
3. If they do, the place is theirs again, with as many capture points as the unit has health, and the battle goes on. If not, it is over.
4. If the last turn ends before they had their turn, the place counts as taken.

## 7. Special units

### Engineers

Work takes a whole turn: only an engineer that has not moved can do it.

- **Lay bridge** on a free creek or deep water tile next to them.
- **Burn bridge** next to them, if nobody is on it.
- **Spiked Logs** on a free tile of field or road next to them. Men on foot push through slowly and are hit harder there; horses, guns and wagons cannot cross.
- **Clear logs**, on their own tile or one next to it, whoever set them. The ground is as it was before.
- **Dig in**, on their own tile or one next to it: earthworks, in fields, woods or on a road.

### Signal corps

On a hill or in a fort they direct the guns ([damage](#damage)). They cannot fight.

### Ambulances

An ambulance may move and then tend a unit beside it, which gives back up to 2 health, never above what the unit began the battle with. Over the battle its supplies can give back 15% of the health its army has brought to the field so far, reinforcements included as they arrive. The unit must not have attacked this turn, and both are then done. Ships, and units that do not fight, cannot be tended.

### Ships

- Only enemy ships are at risk from torpedoes. One that stops on them has 1 chance in 5 of striking a torpedo, which costs it 8 health.
- A ram hits 2 times as hard when it attacks a ship right beside it on its own turn. Some rams have no guns, and can attack nothing else than what is beside them.
- Mortar boats fire 3 to 7 tiles, only at targets on land, and do not move.

### The mine (the Crater)

Engineers on the marked tile can set it off, once. Whoever stands on the mine loses 9 health, whoever is beside it 2.5, and enemies within 3 tiles are stunned: they cannot fire back, and miss their next turn. It leaves a crater.

### Fires (Fort Sumter)

Hot shot can set the barracks alight. Infantry and engineers of the fort can put out a fire on their tile or next to it, after moving. If three or more are still burning when the fort's own turn ends, one more tile of the barracks catches fire. In the rain the barracks cannot catch fire, and fires there do not spread.

## 8. Commanders

1. A famous commander gives the units they lead one advantage, as long as they are on the field: +15% damage dealt, -15% damage taken, 1 more move, or 1 more range for guns.
2. A commander just off the edge of the map counts, as long as units of theirs are on it.
3. An army's own commander helps only the units directly under them, not the whole army.
4. A unit gets one commander's bonus: the nearest above it whose bonus is of use to it.
5. Units that **stand firm** fire back at every attacker.

### Famous commanders

| Commander | Side | Known for | Their units | Stand firm |
| --- | --- | --- | --- | --- |
| Winfield Scott Hancock | Union | Hancock the Superb | -15% damage taken | – |
| John Buford | Union | Held the high ground | -15% damage taken | – |
| Joshua L. Chamberlain | Union | Little Round Top | -15% damage taken | yes |
| George H. Thomas | Union | Rock of Chickamauga | -15% damage taken | yes |
| John Gibbon | Union | Iron Brigade | -15% damage taken | – |
| Philip Sheridan | Union | Little Phil | +15% damage dealt | – |
| George A. Custer | Union | Boy General | +15% damage dealt | – |
| John T. Wilder | Union | Lightning Brigade | +15% damage dealt | – |
| Emory Upton | Union | Upton's column | +15% damage dealt | – |
| Thomas Francis Meagher | Union | Irish Brigade | +15% damage dealt | – |
| Emerson Opdycke | Union | Tigers | +15% damage dealt | – |
| William T. Sherman | Union | Uncle Billy | +1 move | – |
| John F. Reynolds | Union | Rode to the guns | +1 move | – |
| James Wilson | Union | Wilson's raiders | +1 move | – |
| Henry J. Hunt | Union | Master of the guns | +1 artillery range | – |
| Thomas "Stonewall" Jackson | Confederate | Foot cavalry | +1 move | – |
| J. E. B. Stuart | Confederate | Jeb Stuart's ride | +1 move | – |
| Joseph Wheeler | Confederate | Fightin' Joe | +1 move | – |
| James Longstreet | Confederate | Old War Horse | -15% damage taken | – |
| Patrick Cleburne | Confederate | Stonewall of the West | -15% damage taken | yes |
| Nathan Bedford Forrest | Confederate | Get there first | +1 move | – |
| John Bell Hood | Confederate | Texas Brigade | +15% damage dealt | – |
| A. P. Hill | Confederate | Light Division | +1 move | – |
| John B. Gordon | Confederate | Gordon's dawn attack | +15% damage dealt | – |
| George Pickett | Confederate | Pickett's Charge | +15% damage dealt | – |
| Lewis Armistead | Confederate | Hat on his sword | +15% damage dealt | – |
| Robert E. Lee | Confederate | Marse Robert | +15% damage dealt | – |
| William Mahone | Confederate | Hero of the Crater | +15% damage dealt | – |
| E. Porter Alexander | Confederate | Chief of artillery | +1 artillery range | – |
| William Pegram | Confederate | Boy gunner | +1 artillery range | – |

## 9. Reinforcements

1. They arrive at the start of their side's turn, on the turn the battle sets, and may act at once.
2. Two units never share a tile. If the tile of one that arrives is taken, it comes in on the nearest free one that it can stand on. The same goes for a bonus unit that a campaign adds at the start.
3. Arrows at the edge of the map announce them up to 5 turns ahead.
4. At Island No. 10 they wait until a gunboat is there to cover the crossing.

## 10. Winning

A battle ends at once when one of these is true:

1. **The objectives are held:** a side holds every place it needs, and the other side did not win one back on its next turn ([the counterattack](#winning-by-objectives-and-the-counterattack)).
2. **An army breaks:** the health it has left falls below its mark, as a share of all it has brought to the field so far. Reinforcements count from when they arrive, and units that got off the map in time count as still there, with the health they left with. Engineers, signal corps and units that cannot fight do not count, nor do ships, except in a battle of ships.
3. **An army is wiped out:** it has no infantry, cavalry, guns or sharpshooters left on the map. That is a loss even with reinforcements still on the way. The units that do not count toward breaking do not save it.
4. **A special goal** is met or lost: units that get off the map, wagons, civilians or a flagship to be kept safe, or a fort to be kept from burning.
5. **Time runs out:** after the last turn the side named in [the table](#14-the-battles) wins. Where a place is contested, it is whoever stands on it, or else whoever has more health within 2 tiles of it.

In some battles a side [cannot break](#conditions-of-single-battles) before all of its men are up.

**Medals:** a win earns one star, and two or three for keeping more of the army. How much that takes is set for each battle and side.

## 11. Optional rules

Contested ground, One reprisal a turn and Dismounted cavalry are standard: on unless turned off. The others are off unless turned on.

- **Zones of control:** a unit that steps next to an enemy that can fight must stop there. One that starts next to an enemy may still move away.
- **Flanking:** each other friendly unit that can fight next to the target adds 10% to the damage, up to 30%. It works for return fire too.
- **Ammunition:** each attack uses a volley, and firing back is free. A turn of standing still without attacking brings one back, and starting a turn beside an ordnance wagon brings all. A unit that is out can only attack what is beside it, for 50% of the usual damage, and guns not at all. Ships, mortars, and troops in a fort never run out.
- **Dismounted cavalry** (standard): cavalry can dismount after moving, and mount up again later. Either ends its turn. On foot it is the Dismounted Cavalry of the tables. Cavalry can take objectives only while dismounted.
- **Scouts' report** (against the computer): arrows show what the enemy units that your scouts can see will do next. Cavalry sees 5 tiles, Signal Corps on a hill or in a fort 4, any other unit 2.
- **Annihilation:** no objectives, no clock and no breaking. The side that destroys the other wins.

With Zones of control, Flanking or One reprisal a turn, many battles start one or both armies a little weaker, to keep them fair ([BALANCE.md](BALANCE.md)).

## 12. Campaigns

1. A campaign is one army's battles in order. It goes on whether they are won or lost. A win is worth 3 points and a defeat 1.
2. **Veteran brigades** (on unless turned off): a brigade that fights in more than one battle earns a star each time it comes through one after taking 2 health off the enemy, up to 3 stars. If it is destroyed it loses them.
   - With ★ it deals 5% more damage.
   - With ★★ it also fires back 10% harder.
   - With ★★★ it also takes 5% less damage.
3. **Losses carry over** (off unless turned on): 50% of what an army lost in its last battle in the same theater, East or West, is missing at the start of its next one there, but it is never below 60%. Reinforcements arrive fresh.
4. **Generals' careers** (off unless turned on): after each battle a general who leads in more than one gains a point for a win and loses one for a defeat, and gains another if their units took at least as much off the enemy as they lost, or loses one if not. Standing runs from -4 to 4. At 3 a general is promoted, and their units deal 10% more damage while the general is on the field. At -3 a general is relieved, and loses any famous bonus.

## 13. Difficulty

Only for a battle against the computer. On Normal and Hard it also has its units attack together, and looks at what could be done to them on the next turn.

| Level | The computer's hits | The player's hits |
| --- | --- | --- |
| Easy | 95% | 102% |
| Normal | 100% | 100% |
| Hard | 103% | 100% |

[LEVELS.md](LEVELS.md) says how these were measured.

## 14. The battles

First: who moves first, U for the Union and C for the Confederates.

| Battle | First | Turns | Time runs out | Union breaks below | Confederates break below | Goals |
| --- | --- | --- | --- | --- | --- | --- |
| Fort Sumter | C | 10 | Union | 35% | 30% | Union: keep fewer than 5 fires burning |
| First Bull Run | U | 14 | Confederates | 39% | 20% | Union: take Henry House Hill or Manassas Junction |
| Wilson's Creek | U | 14 | Union | 15% | 15% | Union: take Price's headquarters; Confederates: take Bloody Hill |
| Fort Henry | U | 12 | Confederates | 15% | 10% | Confederates: get 6 units off the map (The garrison of Fort Henry); Confederates: keep Fort Henry's guns |
| Fort Donelson | C | 14 | Union | 15% | 15% | Union: take Fort Donelson; Confederates: take Forge Road |
| Pea Ridge | C | 12 | whoever holds it | 10% | 10% | Both: hold Elkhorn Tavern at the end |
| Hampton Roads | C | 12 | Union | 30% | 30% | Union: keep USS Minnesota |
| Glorieta Pass | U | 13 | Union | 20% | 20% | Confederates: take Kozlowski's Ranch; Confederates: lose fewer than 4 wagons |
| Island No. 10 | U | 20 | Confederates | 15% | never | Union: take Tiptonville |
| Shiloh | C | 14 | Union | 15% | 28% | Confederates: take Pittsburg Landing |
| New Orleans | U | 12 | Confederates | never | never | Union: get 7 units off the map (Farragut's fleet) |
| Plum Point Bend | C | 10 | Union | 35% | 30% | Union: keep USS Cincinnati |
| First Winchester | C | 10 | Confederates | 12% | 15% | Union: get 4 units off the map (Banks's wagons) |
| Seven Pines | C | 13 | Union | 25% | 25% | Confederates: take Savage's Station |
| Memphis | U | 12 | Confederates | 35% | 30% | Break the enemy army |
| Gaines's Mill | C | 14 | Union | 13% | 15% | Union: take Gaines's Mill; Confederates: take Turkey Hill |
| Malvern Hill | C | 12 | whoever holds it | 10% | 10% | Both: hold The crest at the end |
| Second Bull Run | C | 15 | Confederates | 15% | 22% | Union: take Deep Cut; Confederates: take Henry Hill |
| Chantilly | U | 11 | whoever holds it | 10% | 10% | Both: hold The Ox Road at the end |
| Antietam | U | 16 | Confederates | 15% | 12% | Union: take Sharpsburg |
| Iuka | U | 11 | Union | 10% | 10% | Confederates: get 4 units off the map (Price's wagons) |
| Corinth | C | 14 | Union | 15% | 20% | Confederates: take Corinth |
| Perryville | C | 14 | Union | 20% | 20% | Union: take Perryville; Confederates: take Dixville Crossroads |
| Prairie Grove | U | 12 | Confederates | 25% | 20% | Union: take the Borden house; Confederates: take the ford |
| Fredericksburg | U | 18 | Confederates | 15% | 21% | Union: take Marye's Heights or Prospect Hill |
| Stones River | C | 14 | Union | 8% | 6% | Union: take Murfreesboro; Confederates: take Nashville Pike |
| Galveston | C | 10 | Union | 10% | 45% | Confederates: take Kuhn's Wharf |
| Chancellorsville | U | 17 | Union | 14% | 14% | Confederates: take Chancellorsville |
| Champion Hill | U | 15 | Confederates | 20% | 5% | Union: take Baker's Creek bridge |
| Vicksburg | U | 13 | Confederates | 28% | 20% | Union: take Vicksburg or The depot |
| Port Hudson | U | 14 | Confederates | 18% | 20% | Union: take Commissary Hill or Port Hudson |
| Brandy Station | U | 14 | whoever holds it | 30% | 20% | Both: hold Fleetwood Hill at the end |
| Gettysburg | C | 17 | Union | 21% | 17% | Confederates: take Cemetery Hill |
| Williamsport | C | 15 | Union | never | 20% | Confederates: get 4 of 12 units off the map (The guns and the main body) |
| Fort Wagner | U | 12 | Confederates | 15% | never | Union: take Battery Wagner |
| Chickamauga | U | 17 | Union | 5% | 10% | Confederates: take Snodgrass Hill |
| Chattanooga | U | 14 | Confederates | 30% | 15% | Union: hold Bragg's headquarters and Cravens house |
| Fort Sanders | C | 11 | Union | 25% | 30% | Confederates: take Fort Sanders |
| Olustee | U | 11 | whoever holds it | 10% | 10% | Both: hold The old field at the end |
| The Wilderness | U | 16 | Union | 12% | 20% | Union: take Lee's headquarters; Confederates: take Brock Road crossroads |
| Spotsylvania | U | 14 | Confederates | 10% | 10% | Union: take Spotsylvania Court House; Confederates: take Piney Branch Church |
| New Market | C | 12 | Union | 18% | 22% | Confederates: take Bushong's Hill |
| Resaca | U | 12 | Confederates | 25% | 30% | Union: take Corput's battery; Confederates: take the hill by the railroad |
| Cold Harbor | C | 15 | Confederates | 10% | 13% | Union: take New Cold Harbor; Confederates: take Old Cold Harbor |
| Petersburg | U | 12 | Confederates | 25% | 15% | Union: take the courthouse |
| Kennesaw Mountain | U | 13 | Confederates | 32% | 20% | Union: take Pigeon Hill or Cheatham Hill |
| Monocacy | C | 12 | Union | 12% | 22% | Confederates: take the Washington road |
| Atlanta | C | 16 | Union | 26% | 12% | Confederates: take Bald Hill |
| The Crater | U | 12 | Confederates | 28% | 20% | Union: take Blandford Church |
| Mobile Bay | U | 12 | Confederates | 25% | never | Confederates: keep CSS Tennessee |
| Jonesborough | U | 10 | Confederates | 35% | 25% | Union: take the angle |
| Third Winchester | U | 11 | Confederates | 20% | 15% | Union: take the redoubt |
| Cedar Creek | C | 16 | Union | 21% | 12% | Confederates: take Sheridan's line |
| Westport | U | 11 | Confederates | 20% | 15% | Union: take the crossroads; Confederates: take Westport |
| Franklin | C | 14 | Union | 10% | 10% | Union: take Winstead Hill; Confederates: take Carter House |
| Nashville | U | 14 | Confederates | 10% | 20% | Union: take Shy's Hill; Confederates: take Fort Negley |
| Second Fort Fisher | U | 12 | Confederates | 25% | 15% | Union: take the magazine |
| Bentonville | U | 12 | whoever holds it | 10% | 10% | Both: hold the Morris farm at the end |
| Five Forks | U | 14 | Confederates | 16% | 5% | Union: take Five Forks |
| Sailor's Creek | C | 12 | Union | 10% | 42% | Confederates: get 8 units off the map (Lee's rear guard) |
| Appomattox Court House | C | 9 | Union | 12% | 10% | Confederates: take the crossroads |

### Conditions of single battles

One random battle in four has dry woods, but never when there is snow on the ground. In one random battle in twenty something is on fire already when it starts, and in one in four where the woods are dry, but never in the rain or snow.

A random battle is fought somewhere near one of the 20 cities that the weather of the battles is taken from, each as likely as the others, or with snow on the ground near one where it snows in that month. Its [weather](#weather) starts and changes by the climate of that place and month.

The storms at Chantilly and New Market break on their turn whatever the dice say, and it does not rain there before. They last to the end. So do the fog at Appomattox Court House and Fort Sanders until it lifts. At Fort Sumter the weather is always the real one from turn 5 to 7: rain, a thunderstorm in the night, and a clear morning. In dry woods it rains less than a third as often as elsewhere.

A random battle starts before dawn, at dawn, in the morning, at noon, in the afternoon, late in the afternoon or in the evening, each as often as the others. One that starts in the morning lasts until night; in the others each turn takes three quarters of an hour, and on the turns that fall in the dark, fire from more than 1 tile away does 40% less.

| Battle | What is different |
| --- | --- |
| Fort Sumter | Dark until turn 1: fire from more than 1 tile away does 40% less. Night on turn 6: fire from more than 1 tile away does 40% less. The rain on turn 5 puts out the fires in the barracks. The weather is settled: rain on turn 5, thunderstorm on turn 6, clear on turn 7. The guns of the Union have powder for 24 shots between them |
| Fort Henry | The Union cannot break while reinforcements are still to come |
| Fort Donelson | The Union cannot break while reinforcements are still to come |
| Pea Ridge | Night on turn 7: fire from more than 1 tile away does 40% less |
| Hampton Roads | Night on turn 6: fire from more than 1 tile away does 40% less. A battle of ships: ships count toward when a side breaks |
| Glorieta Pass | The Union cannot break while reinforcements are still to come |
| Island No. 10 | Dark until turn 5: fire from more than 1 tile away does 40% less. Night on turns 7, 9, 16 and 17: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Shiloh | The woods are dry, and can catch fire |
| New Orleans | Dark until turn 6: fire from more than 1 tile away does 50% less. Current: a step west costs ships 1 more. A battle of ships: ships count toward when a side breaks |
| Plum Point Bend | Current: a step west costs ships 1 more. A battle of ships: ships count toward when a side breaks. The Union cannot break while reinforcements are still to come |
| First Winchester | Fog until turn 3: fire from more than 1 tile away does 40% less |
| Seven Pines | Night on turn 8: fire from more than 1 tile away does 40% less |
| Memphis | A battle of ships: ships count toward when a side breaks |
| Gaines's Mill | A bayonet charge on turns 10 to 12, by Whiting's Texas Brigade (Hood) and Whiting's 3rd Brigade (Law): 1 tile farther, 25% more damage to the next tile, and no return fire from there. The Confederates cannot break while reinforcements are still to come |
| Malvern Hill | Night on turns 10 to 12: fire from more than 1 tile away does 40% less. 2 ships can fire over the hill, 7 tiles far, for 25% less. Neither side can break while reinforcements are still to come |
| Second Bull Run | Night on turn 2: fire from more than 1 tile away does 40% less. 4 Confederate units are out of cartridges on turns 11 to 12 and throw rocks: they fight only what is beside them, for 50% less. Neither side can break while reinforcements are still to come |
| Chantilly | Night on turn 11: fire from more than 1 tile away does 40% less. Rain from turn 4: return fire, and fire from more than 1 tile away, does 40% less |
| Iuka | Night on turns 6 to 10: fire from more than 1 tile away does 40% less |
| Perryville | Night on turns 13 and 14: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Prairie Grove | Night on turn 12: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Fredericksburg | Night on turns 1 and 18: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Chancellorsville | Night on turns 8 and 9: fire from more than 1 tile away does 40% less. The woods are dry, and can catch fire |
| Champion Hill | Night on turn 15: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Port Hudson | Night on turn 14: fire from more than 1 tile away does 40% less |
| Brandy Station | The Confederates cannot break while reinforcements are still to come |
| Gettysburg | A great cannonade on turns 12 and 13: Confederate artillery and horse artillery reaches 1 tile farther, and every hit stuns. A bayonet charge on turns 9 and 10, by 3rd Brigade (Vincent): 1 tile farther, 25% more damage to the next tile, and no return fire from there. A bayonet charge on turns 13 and 14, by Garnett's Brigade and Kemper's Brigade and Armistead's Brigade: 1 tile farther, 25% more damage to the next tile, and no return fire from there. The Union cannot break while reinforcements are still to come |
| Williamsport | Night on turns 11 to 13: fire from more than 1 tile away does 40% less. A ferry takes 1 unit over, and is back 3 turns later. The river falls on turn 12: 6 tiles of it become a ford |
| Fort Wagner | Dusk until turn 12: fire from more than 1 tile away does 50% less. The Union cannot break while reinforcements are still to come |
| Chickamauga | Night on turns 7 and 14 to 17: fire from more than 1 tile away does 40% less |
| Chattanooga | Night on turn 14: fire from more than 1 tile away does 40% less. The Union has to hold all their places at once |
| Fort Sanders | Dark until turn 3: fire from more than 1 tile away does 40% less. The Confederates cannot break while reinforcements are still to come |
| Olustee | Night on turn 11: fire from more than 1 tile away does 40% less |
| The Wilderness | Night on turn 7: fire from more than 1 tile away does 40% less. The woods are dry, and can catch fire. Neither side can break while reinforcements are still to come |
| Spotsylvania | Night on turn 14: fire from more than 1 tile away does 40% less. Second Corps Guns (Page) cannot fire on turns 5 to 7. A bayonet charge on turns 5 and 6, by Wright's 2nd Brigade (Upton): 1 tile farther, 25% more damage to the next tile, and no return fire from there. A bayonet charge on turns 7 and 8, by Barlow's 1st Brigade (Miles) and Barlow's 4th Brigade (Brooke): 1 tile farther, 25% more damage to the next tile, and no return fire from there. A bayonet charge on turns 8 and 9, by Gordon's Georgians (Evans) and Gordon's Virginians (Hoffman): 1 tile farther, 25% more damage to the next tile, and no return fire from there. The Union cannot break while reinforcements are still to come |
| New Market | Rain from turn 5: return fire, and fire from more than 1 tile away, does 20% less. The Union cannot break while reinforcements are still to come |
| Resaca | Night on turn 12: fire from more than 1 tile away does 40% less |
| Cold Harbor | Night on turns 5 and 15: fire from more than 1 tile away does 40% less. From turn 6 infantry of both sides can dig earthworks where it stands, as engineers do. The Union cannot break while reinforcements are still to come |
| Petersburg | Night on turns 8 to 12: fire from more than 1 tile away does 40% less. The Confederates cannot break while reinforcements are still to come |
| Kennesaw Mountain | Night on turn 13: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Atlanta | Night on turns 14 to 16: fire from more than 1 tile away does 40% less. The Confederates cannot break while reinforcements are still to come |
| The Crater | The Confederates cannot break while reinforcements are still to come |
| Mobile Bay | The Confederates laid the torpedoes. A battle of ships: ships count toward when a side breaks |
| Jonesborough | The Union cannot break while reinforcements are still to come |
| Third Winchester | Neither side can break while reinforcements are still to come |
| Franklin | Night on turns 8 to 14: fire from more than 1 tile away does 40% less. The Confederates cannot break while reinforcements are still to come |
| Second Fort Fisher | Night on turns 6 to 12: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |
| Bentonville | Night on turns 11 and 12: fire from more than 1 tile away does 40% less. Neither side can break while reinforcements are still to come |
| Five Forks | Night on turn 5: fire from more than 1 tile away does 40% less. Nobody commands the Confederates on turns 10 to 12: every unit of theirs goes 1 tile less, but at least 1, and George Pickett and Fitzhugh Lee give no advantage. The Union cannot break while reinforcements are still to come |
| Sailor's Creek | Night on turn 12: fire from more than 1 tile away does 40% less. Neither side can break while reinforcements are still to come |
| Appomattox Court House | Fog until turn 2: fire from more than 1 tile away does 40% less. The Union cannot break while reinforcements are still to come |

### Weather of the battles

How likely each kind of weather is on an average turn, from the days of rain and snow and the hours of sunshine there in that month, 1991 to 2020. How much of a wet day it rains, and how often there is thunder and fog, are estimates. The storms of Chantilly and New Market, and the fog of two others, are not counted.

| Battle | Near | Clear | Cloudy | Fog | Rain | Thunderstorm | Torrential rain | Snowfall |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Fort Sumter | Charleston | 63% | 26% | 4% | 5% | 2% | 1% | 0% |
| First Bull Run | Washington | 56% | 34% | <1% | 3% | 6% | 1% | 0% |
| Wilson's Creek | Springfield | 61% | 26% | 5% | 5% | 2% | 1% | 0% |
| Fort Henry | Nashville | 51% | 38% | <1% | 7% | <1% | 1% | 2% |
| Fort Donelson | Nashville | 48% | 36% | 6% | 0% | 0% | 0% | 10% |
| Pea Ridge | Fort Smith | 51% | 37% | 2% | 7% | 1% | 1% | <1% |
| Hampton Roads | Richmond | 55% | 32% | 3% | 8% | 1% | 1% | 1% |
| Glorieta Pass | Santa Fe | 78% | 18% | <1% | 2% | <1% | <1% | 1% |
| Island No. 10 | Memphis | 57% | 31% | 4% | 7% | 2% | 1% | 0% |
| Shiloh | Memphis | 62% | 33% | 2% | 2% | 1% | <1% | 0% |
| New Orleans | New Orleans | 54% | 29% | 11% | 5% | 1% | 1% | 0% |
| Plum Point Bend | Memphis | 59% | 26% | 5% | 7% | 2% | 1% | 0% |
| First Winchester | Washington | 51% | 35% | 4% | 8% | 2% | 1% | 0% |
| Seven Pines | Richmond | 58% | 31% | 1% | 5% | 4% | 1% | 0% |
| Memphis | Memphis | 64% | 22% | 6% | 5% | 2% | 1% | 0% |
| Gaines's Mill | Richmond | 62% | 28% | <1% | 2% | 7% | 1% | 0% |
| Malvern Hill | Richmond | 59% | 29% | 1% | 1% | 8% | 1% | 0% |
| Second Bull Run | Washington | 56% | 34% | 1% | 2% | 5% | 1% | 0% |
| Chantilly | Washington | 55% | 36% | 1% | 4% | 3% | 1% | 0% |
| Antietam | Washington | 53% | 35% | 4% | 5% | 2% | 1% | 0% |
| Iuka | Memphis | 61% | 29% | 4% | 4% | 2% | 1% | 0% |
| Corinth | Memphis | 64% | 27% | 2% | 6% | 1% | <1% | 0% |
| Perryville | Lexington | 56% | 35% | 1% | 7% | 1% | 1% | 0% |
| Prairie Grove | Fort Smith | 47% | 45% | 1% | 6% | <1% | <1% | <1% |
| Fredericksburg | Washington | 39% | 48% | 4% | 7% | <1% | 1% | 1% |
| Stones River | Nashville | 41% | 41% | 7% | 9% | <1% | 1% | <1% |
| Galveston | Galveston | 34% | 43% | 15% | 8% | <1% | 1% | 0% |
| Chancellorsville | Richmond | 62% | 34% | 1% | 2% | 1% | <1% | 0% |
| Champion Hill | Jackson | 59% | 32% | 1% | 4% | 3% | 1% | 0% |
| Vicksburg | Jackson | 60% | 32% | <1% | 4% | 3% | 1% | 0% |
| Port Hudson | New Orleans | 60% | 31% | 2% | 4% | 3% | 1% | 0% |
| Brandy Station | Washington | 57% | 32% | 2% | 4% | 4% | 1% | 0% |
| Gettysburg | Harrisburg | 60% | 28% | 1% | 3% | 7% | 1% | 0% |
| Williamsport | Washington | 55% | 33% | 2% | 4% | 5% | 1% | 0% |
| Fort Wagner | Charleston | 57% | 29% | 2% | 6% | 5% | 1% | 0% |
| Chickamauga | Chattanooga | 56% | 36% | 1% | 4% | 2% | 1% | 0% |
| Chattanooga | Chattanooga | 45% | 43% | 3% | 7% | 1% | 1% | 0% |
| Fort Sanders | Knoxville | 35% | 37% | 19% | 0% | 0% | 0% | 9% |
| Olustee | Jacksonville | 57% | 35% | <1% | 6% | <1% | <1% | 0% |
| The Wilderness | Richmond | 61% | 33% | 3% | 2% | 1% | <1% | 0% |
| Spotsylvania | Richmond | 57% | 31% | 2% | 6% | 3% | 1% | 0% |
| New Market | Washington | 53% | 37% | <1% | 5% | 5% | 1% | 0% |
| Resaca | Chattanooga | 57% | 32% | <1% | 3% | 5% | 1% | 0% |
| Cold Harbor | Richmond | 60% | 27% | 3% | 4% | 4% | 1% | 0% |
| Petersburg | Richmond | 61% | 28% | 1% | 3% | 6% | 1% | 0% |
| Kennesaw Mountain | Atlanta | 59% | 30% | <1% | 5% | 4% | 1% | 0% |
| Monocacy | Washington | 56% | 34% | <1% | 3% | 6% | 1% | 0% |
| Atlanta | Atlanta | 56% | 33% | 1% | 2% | 8% | 1% | 0% |
| The Crater | Richmond | 58% | 29% | 2% | 6% | 4% | 1% | 0% |
| Mobile Bay | Mobile | 51% | 31% | 5% | 8% | 4% | 1% | 0% |
| Jonesborough | Atlanta | 57% | 36% | <1% | 3% | 3% | 1% | 0% |
| Third Winchester | Washington | 55% | 37% | <1% | 5% | 3% | 1% | 0% |
| Cedar Creek | Washington | 50% | 35% | 7% | 6% | 1% | 1% | 0% |
| Westport | Kansas City | 56% | 34% | 4% | 5% | 1% | <1% | <1% |
| Franklin | Nashville | 50% | 39% | 2% | 7% | 1% | 1% | <1% |
| Nashville | Nashville | 41% | 41% | 7% | 9% | <1% | 1% | <1% |
| Second Fort Fisher | Wilmington | 52% | 37% | 2% | 8% | <1% | 1% | <1% |
| Bentonville | Wilmington | 58% | 33% | 1% | 7% | 1% | 1% | 0% |
| Five Forks | Richmond | 55% | 33% | 2% | 7% | 1% | 1% | 1% |
| Sailor's Creek | Richmond | 59% | 31% | <1% | 6% | 3% | 1% | 0% |
| Appomattox Court House | Richmond | 58% | 30% | 3% | 8% | 1% | 1% | 0% |

## 15. The giant enemy crab

Only for whoever presses Get crabby. While it lives the war waits: the armies cannot attack each other, objectives cannot be taken, and its turns do not count toward the last one. It has 1000 health, and it is not small, it is just simply far away.

## Changing a rule

For whoever makes the game follow this file:

1. Run `npx vitest run tests/rulebook.test.ts`. It lists every table cell and number that differs from the code. For the text, see what changed with `git diff RULES.md`, or `git log -p RULES.md` if it was committed already.
2. Change the code: units, damage and terrain are in `src/engine/data.ts`, the rest in `src/engine/`, and a battle's own numbers in its file in `src/scenario/`.
3. Change what else tells of it: the help in the game, the README, the tutorial, and CHANGES.md if it is major. A sentence with a new number also stands in `tests/rulebook.ts`.
4. Measure the balance if it could tip battles ([BALANCE.md](BALANCE.md), [LEVELS.md](LEVELS.md)), and tell luck3y if it does.
