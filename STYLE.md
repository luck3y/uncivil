# How orders, narration and dialog are written

Read this before writing or changing any order, narrator's line or dialog. The jokes have a guide of their own,
[HUMOR.md](HUMOR.md). Both apply to every line.

**The reader has never heard of the battle.** luck3y went through Fort Sumter and First Bull Run line by line in December
2026, and these rules come from that. `src/scenario/fortsumter.ts` and `src/scenario/bullrun.ts` are the examples to follow.

## Say what you mean

- **Name it.** The person, the unit or the place, instead of "it", "they" or "over there". A pronoun is fine once the same
  line, or the line just before, has said what it stands for.
- **Say who is speaking, where they are and which side they are on,** when it isn't obvious.
- **Introduce people the first time they are named:** rank, name, and what they command or do. After that, rank and
  surname will do.
- **Don't be afraid of detail the reader likely doesn't know:** where a march began and where it goes, why it is late, what
  people expect to happen. If it gets long, make it two lines.
- **Give a reason or a consequence** where the reader would ask "so what?".
- **Explain the terms of the time** in passing, or use a plain word: cannon, train, sentries.
- **Name only places that are on the map,** or say in a word or two where they are ("the fords in the southeast"). In orders, say where on the map something is
  ("in the bottom left") rather than only "southwest".

| Before | After |
|---|---|
| It is floating, sir. The tide is bringing it back. | The barrels of gunpowder are floating, sir. The tide is bringing them back to us, and I fear they will explode against the fort. |
| Who sent him? | Who gave Colonel Wigfall orders to do that? |
| The fire is close to the magazine. | The fire is close to the magazine, where we store the gunpowder. |
| The mortars reach further than that. | The enemy's mortars can fire from up to 5 tiles away. |
| I am going over there. | I am going over to Fort Sumter. |
| Tyler will pretend to attack. | Brigadier General Tyler, who commands our First Division, will pretend to attack. |
| The march has taken longer than planned. | We left our camps around Centreville at two in the morning, and it is more than ten miles to Sudley Ford. |
| We're on the hill! | General McDowell, my division is on Henry House Hill! |

## Show it on the map

- Places that a line names are marked by themselves if the map has a label for them. Give a road or a ridge that people talk
  about a label with its `area`.
- When a line is about units on the field, list them in its `units`: they are marked where they are at that moment.
- If someone or something is not on the map, the line says where it is.

## Names open a page

- **Wherever a text names somebody who is on the People screen, or a place on the Places screen, the name is a link that opens the page over the screen:** orders,
  dialog, narration, notes, newspapers, descriptions. A new place that shows text calls `linkNames` (`src/ui/links.ts`).
- The links find the names by themselves (`src/scenario/named.ts`). Write a rank or a first name where a family name could be
  a word, a place or two people: "General Hill" is nobody for sure where both A. P. and D. H. Hill fight.
- Places are found by `src/scenario/placeNames.ts`: by the name or the `aka` on the battle's own map, and elsewhere only if the whole
  war has one place of that name. "The hill" and "the river" stay plain. Write the name once where it helps.

## What is said is true in the game

- Ranges, turns, limits and unit names are the real ones, looked up in the code and not remembered. A unit is called what
  the game calls it, with its commander if that helps to find it.
- If the narrator says that it rains, it rains on the map. If a line tells of something that depends on what the player did,
  such as what a shot hit, it is only said when that happened.
- **What an officer tells his men to do is something the player can do,** and it comes first: "Capture and hold it". Flavor
  that the game has no order for, such as tearing up a railroad, may follow it, but never stands alone.
- **A scene plays when its words are true.** Nobody asks to fire at men who have already attacked him. An ending fits every
  way of winning that leads to it.
- Orders say what to do about a danger, not only that there is one.

## Real and made up

- **Real quotes stay word for word.** What they need explained goes into the line before or after them.
- The comment at the top of a battle's file says which lines are real. Everything else is made up, and may be changed.
- What really happened is told in the past tense ("gave up the fort"), in whole sentences that name who did it.
- Where the game may turn out differently, the narrator says "In the real battle".
- Facts in narration and orders are checked against a source, or left vague.
- There are no jokes about the real dead.

## How it sounds

- Officers speak in earnest, complete sentences, a little formally. The narrator is plain and dry.
- Short sentences, everyday words. A line of dialog is at most about 300 characters.
- Orders for victory and defeat are whole sentences: "If you fail to win within 14 turns, then your army will flee the field
  and you will lose."
- Don't tell again what the screen before has just told.
- A joke whose facts the reader can't know gets the facts first, such as who made the mistake and what it cost. Then the joke, still with a straight face.
- Clear comes before clever, but a line that is clear already is left alone.
