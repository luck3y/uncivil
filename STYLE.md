# How orders, narration and dialog are written

Read this before writing or changing any order, narrator's line or dialog. The jokes have a guide of their own,
[HUMOR.md](HUMOR.md). Both apply to every line.

**The reader has never heard of the battle.** luck3y went through Fort Sumter line by line in December 2026, and these
rules come from that. `src/scenario/fortsumter.ts` is the example to follow.

## Say what you mean

- **Name it.** The person, the unit or the place, instead of "it", "they" or "over there". A pronoun is fine once the same
  line, or the line just before, has said what it stands for.
- **Say who is speaking, where they are and which side they are on,** when it isn't obvious.
- **Give a reason or a consequence** where the reader would ask "so what?".
- **Explain the terms of the time** in passing, or use a plain word: cannon, train, sentries.
- **Name only places that are on the map,** or say that they are far off. In orders, say where on the map something is
  ("in the bottom left") rather than only "southwest".

| Before | After |
|---|---|
| It is floating, sir. The tide is bringing it back. | The barrels of gunpowder are floating, sir. The tide is bringing them back to us, and I fear they will explode against the fort. |
| Who sent him? | Who gave Colonel Wigfall orders to do that? |
| The fire is close to the magazine. | The fire is close to the magazine, where we store the gunpowder. |
| The mortars reach further than that. | The enemy's mortars can fire from up to 5 tiles away. |
| I am going over there. | I am going over to Fort Sumter. |

## What is said is true in the game

- Ranges, turns, limits and unit names are the real ones, looked up in the code and not remembered. A unit is called what
  the game calls it, with its commander if that helps to find it.
- If the narrator says that it rains, it rains on the map. If a line tells of something that depends on what the player did,
  such as what a shot hit, it is only said when that happened.
- **What an officer tells his men to do is something the player can do,** and it comes first: "Capture and hold it". Flavor
  that the game has no order for, such as tearing up a railroad, may follow it, but never stands alone.
- Orders say what to do about a danger, not only that there is one.

## Real and made up

- **Real quotes stay word for word.** What they need explained goes into the line before or after them.
- The comment at the top of a battle's file says which lines are real. Everything else is made up, and may be changed.
- What really happened is told in the past tense ("gave up the fort"), in whole sentences that name who did it.
- Facts in narration and orders are checked against a source, or left vague.
- There are no jokes about the real dead.

## How it sounds

- Officers speak in earnest, complete sentences, a little formally. The narrator is plain and dry.
- Short sentences, everyday words. A line of dialog is at most about 300 characters.
- A joke whose facts the reader can't know gets the facts first. Then the joke, still with a straight face.
- Clear comes before clever, but a line that is clear already is left alone.
