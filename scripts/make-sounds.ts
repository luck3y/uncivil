// Makes the game's sound effects with ElevenLabs and saves them in src/assets/sounds. It costs ElevenLabs credits.
//
//   npx tsx scripts/make-sounds.ts                 list the sounds and which are missing (free)
//   npx tsx scripts/make-sounds.ts --make          make the missing ones
//   npx tsx scripts/make-sounds.ts --make cannon   make these again, replacing the old takes
//
// The key is ELEVENLABS_API_KEY in .env, which git ignores. It is only used here: the game itself plays the saved files.

import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js';
import { existsSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const OUT = fileURLToPath(new URL('../src/assets/sounds/', import.meta.url));
const FIELD = 'American Civil War, 1860s, outdoors, realistic, no music, no voices.';

interface Sound {
  text: string;
  /** Seconds. */
  dur: number;
  takes?: number;
  /** Repeats without a seam. */
  loop?: boolean;
}

const SOUNDS: Record<string, Sound> = {
  march: { text: `A company of soldiers marching in step on a dirt road, boots and a little rattle of gear, steady quick march. ${FIELD}`, dur: 4, loop: true },
  gallop: { text: `A troop of cavalry horses galloping on grass, close, steady. ${FIELD}`, dur: 4, loop: true },
  wheels: { text: `A horse-drawn cannon rolling over rough ground, iron-tired wooden wheels rumbling and rattling, horses trotting. ${FIELD}`, dur: 4, loop: true },
  steamer: { text: 'A small steam paddle gunboat under way, slow engine beat, paddlewheel churning water, close. No music, no voices, no horn.', dur: 4, loop: true },
  splash: { text: 'Soldiers stepping into a shallow creek, one short splash of water. No voices.', dur: 1 },
  volley: { text: `A large regiment fires one ragged volley of black powder muskets, dozens of shots within a second, echo rolling off the hills. ${FIELD}`, dur: 2.5, takes: 2 },
  skirmish: { text: `A handful of black powder muskets fire a few scattered shots within a second, short echo. ${FIELD}`, dur: 2, takes: 2 },
  shot: { text: `One single rifle shot, black powder, sharp crack, distant echo. ${FIELD}`, dur: 1.5, takes: 2 },
  charge: { text: `A short cavalry melee: hooves, a few pistol shots and sabers clashing. ${FIELD}`, dur: 2 },
  cannon: { text: `One black powder field cannon fires, close, deep heavy boom with a long rolling echo. A single shot. ${FIELD}`, dur: 2.5, takes: 2 },
  shell: { text: 'An artillery shell whistling overhead, falling in pitch, no explosion. No music.', dur: 1.5 },
  explosion: { text: `An artillery shell bursts on the ground, close, then dirt and splinters rain down. One explosion. ${FIELD}`, dur: 2.5, takes: 2 },
  thunder: { text: 'One clap of thunder, then a long roll fading away over the hills. No rain, no music.', dur: 5 },
  newspaper: { text: 'A folded newspaper slapped down on a wooden table, one crisp slap with a rustle of paper.', dur: 1 },
};

const args = process.argv.slice(2);
const make = args.includes('--make');
const again = args.filter((a) => !a.startsWith('--'));
const unknown = again.filter((n) => !SOUNDS[n]);
if (unknown.length) throw new Error(`No such sound: ${unknown.join(', ')}`);

const jobs = Object.entries(SOUNDS).flatMap(([name, s]) =>
  Array.from({ length: s.takes ?? 1 }, (_, i) => ({ name, s, file: `${name}-${i + 1}.mp3` })),
).filter((j) => (again.length ? again.includes(j.name) : !existsSync(OUT + j.file)));

console.log(`${jobs.length} to make, ${jobs.reduce((a, j) => a + j.s.dur, 0)} seconds in all:`);
for (const j of jobs) console.log(`  ${j.file.padEnd(18)} ${j.s.dur} s`);

if (make && jobs.length) {
  process.loadEnvFile(fileURLToPath(new URL('../.env', import.meta.url)));
  const client = new ElevenLabsClient();
  for (const { s, file } of jobs) {
    const audio = await client.textToSoundEffects.convert({
      text: s.text,
      modelId: 'eleven_text_to_sound_v3',
      durationSeconds: s.dur,
      promptInfluence: 0.5,
      loop: s.loop ?? false,
      outputFormat: 'mp3_44100_64',
    });
    const parts: Uint8Array[] = [];
    for await (const p of audio as unknown as AsyncIterable<Uint8Array>) parts.push(p);
    writeFileSync(OUT + file, Buffer.concat(parts));
    console.log(`made ${file}`);
  }
}
