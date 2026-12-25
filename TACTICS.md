# Tactics

How the computer decides what a unit does: where it goes, whom it attacks, and what it is willing to lose for it. Read this before changing
`src/engine/ai.ts` or `src/engine/targets.ts`, and keep it current.

## What it is for

- It should be fun to play against. It is meant to stop doing foolish things, not to punish every mistake (luck3y: "we're not trying to build
  stockfish here that will crush any human").
- How hard it is belongs in [LEVELS.md](LEVELS.md): don't make the computer worse here to make a battle easier.

## Strategy

- **The objective comes first.** What wins the battle counts for more than a good trade.
- **Checkmate** (`decides`): when a place has been taken, or one more turn could take it, and that would win the battle, nothing costs too much to
  take it or to save it. luck3y: "objective maps are like chess, if you can mate the king it doesn't matter what it costs you".
- **Nobody waits while the enemy gets away** (`chasing`): the side that has to stop him goes after him, whatever could be done to it next turn.
- **The plan of the battle**, who attacks, who holds and where, comes from the orders written into each battle (`order` on its units).

## How it chooses

One unit acts at a time, and everything is worked out again after each. Guns go first, then whoever is nearest to the enemy, ambulances last.
Every tile the unit can reach, and every attack from there, gets points, and the best is done. This is known as utility scoring. The points are
in strength: a full unit is worth its `value` in `UNIT_STATS`.

**Where to stand:** cover, the way to the objective or the post, taking an objective, keeping guns away from infantry, and staying out of fires.

**Whom to attack** (`attackWorth`), what is gained less what is lost:

- the damage, and the chance to destroy the target;
- the danger that the target is to our units, more for guns, which hurt without being hurt back;
- the chance to stun it, when others can then attack it for nothing;
- less the return fire.

**The armies' breaking points** (`strain`): the nearer our army is to breaking, the more our losses count, and the nearer the enemy's is, the
more his do. A side that wins when time runs out minds its losses more from the start, as it need not fight.

## On Normal and Hard only

- **Attacking together** (`together`): more points for an enemy that the units still to act can finish. The last blow goes to the least of them
  that is sure to do it.
- **Looking ahead** (`exposure`): fewer points for a place where the enemy could hurt the unit badly next turn, so that it is not so easily
  baited. It minds this less on its way to an objective or holding a post, and hardly at all when time is running out.
- **A whim** (`whim`): a little chance between attacks that are as good as each other, so that it can't be read like a book.

A player's units on guard choose their target by `attackWorth` too, at every level.

## Rules for changes

- The same battle must always give the same choice, whether it was saved and loaded or not, and choosing must not use up the battle's own luck.
- It has to be quick: the eval bar plays whole battles with it, and leaves out what only Normal and Hard do (`quick`).
- Measure a change against the computer as it was, from both sides, over many battles, and look at each battle by itself. The first version of
  this won more on the whole, yet at Gaines' Mill and Five Forks it traded blows well and lost: it had forgotten what it was there for.
