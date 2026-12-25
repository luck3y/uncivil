# Difficulty levels

What Easy, Normal and Hard change, and how to balance them. The numbers live in `HITS` in
`src/engine/difficulty.ts`; change them there and here together, and
in the note of Difficulty in Options (`HELP` in `src/ui/musicToggle.ts`). How the battles themselves are
balanced is in [BALANCE.md](BALANCE.md).

## The levels now

| | Easy | Normal | Hard |
| --- | --- | --- | --- |
| Damage by the computer's units | 5% less | as designed | 3% more |
| Damage by the player's units | 2% more | as designed | as designed |
| Wins for a side played as well as the computer plays | about 80% | about 50% | about 30% |

**Easy is the default** (decided by luck3y, December 2026: not Normal yet).

- The wins are averages over every battle, from both sides. They come from computer-vs-computer games,
  and are older than some of the later changes to the battles. A person who plays better than the
  computer wins more often at every level.
- On Normal, "about 50%" is an average too. Each battle has its own range, about 30–70% for the
  Union, and usually favors whoever really won it.
- The percentages count for every hit: attacks, firing back, and the attack forecast, so what the
  forecast says is always true.

## How the computer thinks

[TACTICS.md](TACTICS.md) says how it chooses. On Normal and Hard its units also attack together, and it looks at what could be done to them next
turn. Easy leaves that out. Easy once made the computer pick weaker moves by guesswork, but in some battles that made it play better.

## The same at every level

- The armies, their strength, reinforcements, and the turn limit.
- Movement, range, terrain, and the rules, standard and advanced.
- What it takes to win, and the goals for stars and medals. A medal won on Easy is the same medal.

## Where the level doesn't count

Two players, watching the computer play itself, and the tutorial. A replay keeps the level that it was
played at. The level can be changed in the middle of a battle, and counts from the next hit.

## How to balance the levels

1. **Balance the battles on Normal first.** Easy and Hard only shift what Normal does, so a battle
   that is lopsided on Normal is lopsided on all three.
2. **Take small steps.** Little edges add up over a battle:

   | Tried | Computer's damage | Player's damage | Player's wins |
   | --- | --- | --- | --- |
   | The first Easy | 20% less | 10% more | 99% |
   | Easy now | 5% less | 2% more | 80% |
   | Hard now | 3% more | the same | 30% |
   | The first Hard | 20% more | 10% less | 1% |

3. **Measure over many battles, from both sides.** Some battles jump from one side to the other on 1%
   of strength, so a single battle says little about a level. `scripts/simulate.ts` always plays with
   neither side's level counted; to measure one, set `state.computer` to the side that is the computer
   and `state.difficulty` to the level, right after `createGame`.
4. **Then play it.** The simulator can't tell whether a level is fun. Write what was played below.

## Goals

To be settled with luck3y. A first proposal:

- **Easy:** a new player wins most battles, but can lose one by being careless.
- **Normal:** an attentive player wins more often than not, and has to think about it.
- **Hard:** an experienced player loses about as often as they win.

## Other things a level could change

Ideas, none of them built or decided: the strength an army starts with, how soon reinforcements come,
the turn limit, or stars that ask for more.

## Notes from play

- *December 2026, Easy, luck3y:* won Malvern Hill and Gaines' Mill, the latter at a cost of 86% of the
  Confederates' strength. "i want it to be fun but not this fun".
