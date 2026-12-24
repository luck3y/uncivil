// Saves a replay as a video. The game itself is stepped from picture to picture, as fast as the computer can draw and
// compress them, so a video takes less time to make than to watch, and it can be made while another tab is in front.
// The sound is made afterwards, from what the tape (audio/tape.ts) has noted.

import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { Tape, TAPE_RATE, type Levels } from '../audio/tape';
import { writeMp4, type AudioTrack, type Sample, type VideoTrack } from './mp4';
import { restColors } from './colorFilter';
import { GAME_H, GAME_W, PANEL_X } from './theme';

export interface FilmOptions {
  dialog: boolean;
  /** How long a line of dialog stays, at least. */
  seconds: number;
  /** How fast the battle goes. Dialog keeps its own pace. */
  speed: number;
  /** The first and the last turn. */
  from: number;
  to: number;
  title: boolean;
  panel: boolean;
  evalBar: boolean;
  summary: boolean;
  address: boolean;
  levels: Levels;
  fps: 30 | 60;
  /** Megabits a second, at 30 pictures a second. */
  quality: number;
}

const CODEC = 'avc1.640028';
/** Only the map, without the side panel. */
const MAP_W = PANEL_X;
/** Milliseconds a step while the video skips ahead. */
const SKIP = 100;

const pictureConfig = (o: Pick<FilmOptions, 'panel' | 'fps' | 'quality'>): VideoEncoderConfig => ({
  codec: CODEC,
  width: o.panel ? GAME_W : MAP_W,
  height: GAME_H,
  bitrate: o.quality * 1e6 * (o.fps === 60 ? 1.5 : 1),
  framerate: o.fps,
  avc: { format: 'avc' },
});
const soundConfig = (codec: string): AudioEncoderConfig => ({ codec, sampleRate: TAPE_RATE, numberOfChannels: 2, bitrate: 160000 });

/** Whether this browser can make videos. */
export async function canFilm(): Promise<boolean> {
  try {
    return !!(await VideoEncoder.isConfigSupported(pictureConfig({ panel: true, fps: 60, quality: 8 }))).supported;
  } catch {
    return false;
  }
}

/** What the battle screen knows of the video being made of it. */
export class Film {
  /** Off while the video skips to its first turn. */
  rolling = true;
  /** Show all of the screen for now, smaller, even without the side panel. */
  wide = false;
  over = false;
  /** How much of the replay has been played, 0 to 1. */
  progress: () => number = () => 0;
  /** Wait for this before the next picture. */
  hold: () => Promise<unknown> | null = () => null;
  private loading: Promise<unknown> | null = null;

  /** Wait for this as well, once. */
  wait(p: Promise<unknown>) {
    this.loading = p.catch(() => {});
  }
  get waiting(): Promise<unknown> | null {
    const p = this.loading;
    this.loading = null;
    return p ?? this.hold();
  }

  constructor(readonly options: FilmOptions) {}

  /** Milliseconds of game time from one picture to the next. */
  get step(): number {
    return this.rolling ? 1000 / this.options.fps : SKIP;
  }
  /** The middle of what is seen of the screen. */
  get middle(): number {
    return (this.options.panel ? GAME_W : MAP_W) / 2;
  }
}

/** Lets the browser do other things. Unlike a timer it is not slowed down while the tab is hidden. */
function breather(): () => Promise<void> {
  const { port1, port2 } = new MessageChannel();
  let go: (() => void) | null = null;
  port1.onmessage = () => go?.();
  return () =>
    new Promise((r) => {
      go = r;
      port2.postMessage(0);
    });
}

const bytes = (chunk: EncodedVideoChunk | EncodedAudioChunk) => {
  const b = new Uint8Array(chunk.byteLength);
  chunk.copyTo(b);
  return b;
};
const settings = (d?: AllowSharedBufferSource): Uint8Array<ArrayBuffer> => (!d ? new Uint8Array() : d instanceof ArrayBuffer ? new Uint8Array(d.slice(0)) : new Uint8Array((d as Uint8Array).slice()));

export interface FilmNews {
  stage: 'pictures' | 'sound';
  /** 0 to 1. */
  done: number;
  /** Of video, so far. */
  seconds: number;
  bytes: number;
}

/**
 * Make the video. `begin` starts the battle screen with the film, and `end` leaves it, before the sound is made.
 * Null if `stopped` came true with nothing to keep; `stopped` returning 'keep' ends the video where it is.
 */
export async function shoot(game: Phaser.Game, film: Film, begin: () => void, end: () => void, tell: (n: FilmNews) => void, stopped: () => false | 'keep' | 'drop'): Promise<Blob | null> {
  const { options } = film;
  const config = pictureConfig(options);
  const video: VideoTrack = { width: config.width, height: config.height, scale: options.fps, config: new Uint8Array(), bt709: true, samples: [] };
  let size = 0;
  let broken: unknown = null;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      const d = meta?.decoderConfig;
      if (d) {
        video.config = settings(d.description);
        video.bt709 = d.colorSpace?.matrix !== 'smpte170m' && d.colorSpace?.matrix !== 'bt470bg';
      }
      const data = bytes(chunk);
      size += data.length;
      video.samples.push({ data, lasts: 1, key: chunk.type === 'key' });
    },
    error: (e) => (broken = e),
  });
  encoder.configure(config);
  const tape = new Tape();
  const breathe = breather();
  const page = options.panel ? null : new OffscreenCanvas(config.width, config.height);
  const pen = page?.getContext('2d', { alpha: false }) ?? null;
  let n = 0;
  game.loop.sleep();
  music.tape = tape;
  sfx.tape = tape;
  restColors(true);
  let left = false;
  const leave = () => {
    if (left) return;
    left = true;
    music.tape = null;
    sfx.tape = null;
    restColors(false);
    end();
    game.loop.wake(true);
  };
  try {
    begin();
    let time = Math.max(performance.now(), game.loop.time);
    let told = 0;
    while (!film.over) {
      const stop = stopped();
      if (stop === 'drop') return null;
      if (stop) break;
      if (broken) throw broken;
      tape.now = n / options.fps;
      tape.running = film.rolling;
      tape.tick();
      const { rolling, step } = film;
      time += step;
      game.step(time, step);
      if (rolling) {
        // at once: the game's canvas is empty after this
        let from: HTMLCanvasElement | OffscreenCanvas = game.canvas;
        if (pen && page) {
          pen.fillRect(0, 0, page.width, page.height);
          const h = (GAME_H * MAP_W) / GAME_W;
          if (film.wide) pen.drawImage(game.canvas, 0, (GAME_H - h) / 2, MAP_W, h);
          else pen.drawImage(game.canvas, 0, 0);
          from = page;
        }
        const frame = new VideoFrame(from, { timestamp: Math.round((n * 1e6) / options.fps), duration: Math.round(1e6 / options.fps), alpha: 'discard' });
        encoder.encode(frame, { keyFrame: n % (options.fps * 4) === 0 });
        frame.close();
        n++;
      }
      await breathe();
      while (encoder.encodeQueueSize > 6 && !broken) await breathe();
      const wait = film.waiting;
      if (wait) await wait;
      if (performance.now() - told > 200) {
        told = performance.now();
        tell({ stage: 'pictures', done: film.progress(), seconds: n / options.fps, bytes: size });
      }
    }
    await encoder.flush();
    if (broken) throw broken;
    if (!n) return null;
    leave();
    const seconds = n / options.fps;
    const news = (done: number) => tell({ stage: 'sound', done, seconds, bytes: size });
    const { levels } = options;
    const audio = levels.music || levels.sfx || levels.speech ? await makeSound(tape, seconds, levels, news, () => stopped() === 'drop') : null;
    if (stopped() === 'drop') return null;
    return writeMp4(video, audio);
  } finally {
    leave();
    if (encoder.state !== 'closed') encoder.close();
  }
}

/** The sound track, or null if this browser cannot compress sound. */
async function makeSound(tape: Tape, seconds: number, levels: Levels, news: (done: number) => void, dropped: () => boolean): Promise<AudioTrack | null> {
  if (typeof AudioEncoder === 'undefined') return null;
  const can = async (codec: string) => (await AudioEncoder.isConfigSupported(soundConfig(codec)).catch(() => null))?.supported;
  // every player knows AAC, but not every browser can write it
  const codec = (await can('mp4a.40.2')) ? 'aac' : (await can('opus')) ? 'opus' : null;
  if (!codec) return null;
  const track: AudioTrack = { rate: TAPE_RATE, codec, config: new Uint8Array(), samples: [] };
  let broken: unknown = null;
  const encoder = new AudioEncoder({
    output: (chunk, meta) => {
      if (meta?.decoderConfig?.description) track.config = settings(meta.decoderConfig.description);
      const lasts = codec === 'aac' ? 1024 : Math.round(((chunk.duration ?? 20000) * TAPE_RATE) / 1e6);
      track.samples.push({ data: bytes(chunk), lasts, key: true } satisfies Sample);
    },
    error: (e) => (broken = e),
  });
  encoder.configure(soundConfig(codec === 'aac' ? 'mp4a.40.2' : 'opus'));
  let at = 0;
  news(0);
  await tape.develop(seconds, levels, async (left, right, done) => {
    if (dropped() || broken) return;
    const data = new Float32Array(left.length * 2);
    data.set(left);
    data.set(right, left.length);
    const sound = new AudioData({ format: 'f32-planar', sampleRate: TAPE_RATE, numberOfFrames: left.length, numberOfChannels: 2, timestamp: Math.round((at * 1e6) / TAPE_RATE), data });
    at += left.length;
    encoder.encode(sound);
    sound.close();
    news(done);
  });
  if (!broken) await encoder.flush();
  if (encoder.state !== 'closed') encoder.close();
  if (broken) throw broken;
  return track;
}
