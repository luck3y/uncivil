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
const BUGLE = 'Solo army bugle, 1860s, played outdoors, bright and clear, no drums, no other instruments, no voices.';
const DRUM = 'Solo rope-tension military snare drum, 1860s, outdoors, no other instruments, no voices.';

interface Sound {
  text: string;
  /** Seconds. */
  dur: number;
  takes?: number;
  /** Repeats without a seam. */
  loop?: boolean;
}

const SOUNDS: Record<string, Sound> = {
  gallop: { text: 'A troop of horses at full gallop on turf, low rumbling thunder of hooves, deep and muffled. Dry close-up recording, no echo, no reverb, no room sound, no music, no voices.', dur: 4, loop: true },
  steamer: { text: 'A small steam paddle gunboat under way, slow engine beat, paddlewheel churning water, close. No music, no voices, no horn.', dur: 4, loop: true },
  train: { text: 'An 1860s wood-burning steam locomotive: one short whistle, then slow heavy chuffing as it rolls along, fading out. No music, no voices.', dur: 4 },
  splash: { text: 'Soldiers stepping into a shallow creek, one short splash of water. No voices.', dur: 1 },
  volley: { text: `A large regiment fires one ragged volley of black powder muskets, dozens of shots within a second, echo rolling off the hills. ${FIELD}`, dur: 2.5, takes: 2 },
  skirmish: { text: `A handful of black powder muskets fire a few scattered shots within a second, short echo. ${FIELD}`, dur: 2, takes: 2 },
  // the three in the game were picked out of eight and trimmed to the bang, for some have a breath before it; takes 2 and 3 came from "Single musket gunshot, instant loud bang, then echo across an open field."
  shot: { text: 'One black powder rifle shot, hard sharp crack with a deep punch, echo rolling off distant hills.', dur: 2.5, takes: 3 },
  charge: { text: `A short cavalry melee: hooves, a few pistol shots and sabers clashing. ${FIELD}`, dur: 2 },
  cannon: { text: `One black powder field cannon fires, close, deep heavy boom with a long rolling echo. A single shot. ${FIELD}`, dur: 2.5, takes: 2 },
  'cannon-far': { text: 'One black powder cannon fired miles away beyond the hills, a soft, dull, low thump and a faint rumble dying away. Very distant and muffled, a single shot, quiet countryside. No music, no voices, no birds.', dur: 4, takes: 3 },
  'volley-far': { text: 'A regiment fires one ragged volley of black powder muskets miles away beyond the hills, a soft, faint, muffled crackle within a second or two, dying away. Very distant, quiet countryside. No music, no voices, no birds.', dur: 4, takes: 2 },
  shell: { text: 'An artillery shell whistling overhead, falling in pitch, no explosion. No music.', dur: 1.5 },
  explosion: { text: `An artillery shell bursts on the ground, close, then dirt and splinters rain down. One explosion. ${FIELD}`, dur: 2.5, takes: 2 },
  thunder: { text: 'One clap of thunder, then a long roll fading away over the hills. No rain, no music.', dur: 5 },
  newspaper: { text: 'A thick folded newspaper thrown down flat on a heavy wooden desk, one loud, solid slap, then a brief settling of paper. Close, dry room, no music, no voices.', dur: 1.2, takes: 2 },
  // for each way that a newspaper comes in (src/ui/paperEntrances.ts)
  'paper-spin': { text: 'A large sheet of newspaper whirling round and round through the air toward the listener, fast paper flutter and whoosh, growing louder and closer. No slap, no music, no voices.', dur: 1.5 },
  'paper-press': { text: 'An old steam-driven newspaper printing press running at full speed, heavy iron clatter and quick rhythmic thumps, sheets of paper flying through it, then slowing down to a stop. Close, no music, no voices.', dur: 2 },
  'paper-open': { text: 'A large broadsheet newspaper slowly unfolded and smoothed out by hand, soft crisp rustling, close and quiet. No music, no voices.', dur: 2 },
  'paper-room': { text: 'An old newspaper printing press clattering steadily in the next room, muffled iron rhythm and paper being fed through, fading away at the end. No music, no voices.', dur: 3 },
  'turn-human': { text: `A very short bugle call: three quick rising notes, the last one held briefly and fading out to silence. ${BUGLE}`, dur: 2 },
  'turn-computer': { text: 'Two slow, low beats on a big military bass drum, outdoors, 1860s. No other instruments, no voices.', dur: 1.2 },
  capturing: { text: `A short snare drum roll that grows louder and ends on one sharp accent. ${DRUM}`, dur: 1 },
  destroyed: { text: `A short snare drum ruffle that gets quieter, a brief pause, and then one very loud, deep boom of a big bass drum at the end. Military field drums, 1860s, outdoors, no other instruments, no voices.`, dur: 2 },
  captured: { text: `A short triumphant bugle flourish: four rising notes, the last one held. ${BUGLE}`, dur: 1.5 },
  reinforcements: { text: `A lively cavalry bugle call, six quick notes, an urgent summons. ${BUGLE}`, dur: 2 },
  victory: { text: 'A triumphant army bugle fanfare, rising to a long held high note, with a snare drum roll under the end, 1860s military, outdoors. No voices.', dur: 4 },
  defeat: { text: 'A slow, sad army bugle, three falling notes with a long last one, over slow muffled drum beats, 1860s military funeral, outdoors. No voices.', dur: 4 },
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
