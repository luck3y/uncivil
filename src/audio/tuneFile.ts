// One tune as a sound file, played by the same players as in the game, for the page of the music on the site.
// scripts/site-music.ts calls this in a browser; nothing in the game does.

import { writeMp4, type AudioTrack } from '../ui/mp4';
import { ALL_TUNES, perform, sampledLevel } from './music';
import { Players } from './players';
import { TAPE_RATE } from './tape';

/** The last notes ring this long. */
const RING = 2;
/** The loudest moment of each file, of 1. */
const PEAK = 0.85;

/** The tune `id` as an .m4a file, at `bitrate` bits a second. */
export async function tuneFile(id: string, bitrate: number): Promise<Uint8Array> {
  const def = ALL_TUNES.find((t) => t.id === id)!;
  const { cues, length } = perform(def);
  const ctx = new OfflineAudioContext(2, Math.ceil((length + RING) * TAPE_RATE), TAPE_RATE);
  const out = ctx.createGain();
  out.gain.value = sampledLevel(def);
  out.connect(ctx.destination);
  const players = new Players(ctx, out);
  if (!(await players.load())) throw new Error('the notes did not load');
  for (const c of cues) c.play(players, c.at + 0.05);
  const sound = await ctx.startRendering();
  const sides = [sound.getChannelData(0), sound.getChannelData(1)];
  let loudest = 0;
  for (const s of sides) for (const v of s) loudest = Math.max(loudest, Math.abs(v));
  for (const s of sides) for (let i = 0; i < s.length; i++) s[i] *= PEAK / loudest;

  const config: AudioEncoderConfig = { codec: 'mp4a.40.2', sampleRate: TAPE_RATE, numberOfChannels: 2, bitrate };
  if (!(await AudioEncoder.isConfigSupported(config)).supported) throw new Error('this browser cannot write AAC');
  const track: AudioTrack = { rate: TAPE_RATE, codec: 'aac', config: new Uint8Array(), samples: [] };
  let broken: unknown = null;
  const encoder = new AudioEncoder({
    output: (chunk, meta) => {
      const about = meta?.decoderConfig?.description;
      if (about) track.config = ArrayBuffer.isView(about) ? new Uint8Array(about.buffer.slice(about.byteOffset, about.byteOffset + about.byteLength) as ArrayBuffer) : new Uint8Array(about.slice(0) as ArrayBuffer);
      const data = new Uint8Array(chunk.byteLength);
      chunk.copyTo(data);
      track.samples.push({ data, lasts: 1024, key: true });
    },
    error: (e) => (broken = e),
  });
  encoder.configure(config);
  for (let at = 0; at < sound.length; at += TAPE_RATE) {
    const parts = sides.map((s) => s.subarray(at, at + TAPE_RATE));
    const data = new Float32Array(parts[0].length * 2);
    parts.forEach((p, i) => data.set(p, i * p.length));
    const piece = new AudioData({ format: 'f32-planar', sampleRate: TAPE_RATE, numberOfFrames: parts[0].length, numberOfChannels: 2, timestamp: Math.round((at * 1e6) / TAPE_RATE), data });
    encoder.encode(piece);
    piece.close();
  }
  await encoder.flush();
  encoder.close();
  if (broken) throw broken;
  return new Uint8Array(await writeMp4(null, track).arrayBuffer());
}
