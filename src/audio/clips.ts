// Recorded sound effects: the files in src/assets/sounds, made by scripts/make-sounds.ts. `name-1.mp3`, `name-2.mp3`
// are takes of one sound, and a random one plays. A sound without a file is synthesized in sfx.ts instead.

const FILES = import.meta.glob<string>('../assets/sounds/*.mp3', { query: '?url', import: 'default', eager: true });

/** Every clip is brought to this peak, so that `vol` means the same for all of them. */
const PEAK = 0.9;

interface Take {
  buffer: AudioBuffer;
  /** Seconds of silence to skip at the front. */
  start: number;
  level: number;
}

export class Clips {
  private takes = new Map<string, Take[]>();
  private last = new Map<string, number>();
  /** The movement sound now playing. */
  private moving: GainNode | null = null;

  /** When every clip has been fetched. */
  readonly ready: Promise<unknown> = Promise.resolve();

  /** `from` has the clips already, for another context. */
  constructor(private ctx: BaseAudioContext, from?: Clips) {
    if (from) this.takes = from.takes;
    else this.ready = Promise.all(Object.entries(FILES).map(([path, url]) => this.load(path.replace(/^.*\/|-\d+\.mp3$/g, ''), url)));
  }

  private async load(name: string, url: string) {
    try {
      const buffer = await this.ctx.decodeAudioData(await (await fetch(url)).arrayBuffer());
      const d = buffer.getChannelData(0);
      let peak = 0;
      for (const v of d) peak = Math.max(peak, Math.abs(v));
      if (!peak) return;
      const first = d.findIndex((v) => Math.abs(v) > peak * 0.03);
      this.takes.set(name, [...(this.takes.get(name) ?? []), { buffer, start: first / buffer.sampleRate, level: PEAK / peak }]);
    } catch {
      /* the synthesized sound plays instead */
    }
  }

  /**
   * A looping movement sound for a unit that takes `dur` seconds to move. A short move is over before the second footstep,
   * so the sound goes on for a few more and fades away. The next unit to move cuts it short.
   * A `brief` one ends with the move, for the computer's moves and replays, where the next thing happens at once.
   */
  move(name: string, at: number, vol: number, out: AudioNode, dur: number, brief = false): boolean {
    const before = this.moving;
    if (!this.play(name, at, vol, out, Math.max(dur, brief ? 0.35 : 1.6), brief ? 0.2 : 0.7, true)) return false;
    before?.gain.setTargetAtTime(0, at, 0.08);
    return true;
  }

  /** Fades the movement sound now playing: the next unit to move makes its own, without a clip. */
  hush(at: number) {
    this.moving?.gain.setTargetAtTime(0, at, 0.08);
    this.moving = null;
  }

  /** Play a take of `name`; false if there is none. With `dur` it repeats as needed, and after that many seconds fades out over `fade`. */
  play(name: string, at: number, vol: number, out: AudioNode, dur?: number, fade = 0.15, moving = false): boolean {
    const takes = this.takes.get(name);
    if (!takes) return false;
    // not the same take twice running
    let i = Math.floor(Math.random() * takes.length);
    if (takes.length > 1 && i === this.last.get(name)) i = (i + 1) % takes.length;
    this.last.set(name, i);
    const { buffer, start, level } = takes[i];
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    if (!moving) src.playbackRate.value = 0.96 + Math.random() * 0.08; // no two shots alike
    const g = this.ctx.createGain();
    src.connect(g);
    if (moving) {
      // its own gain, so that the next unit's sound can fade it at any point of its own fade
      this.moving = this.ctx.createGain();
      g.connect(this.moving).connect(out);
    } else g.connect(out);
    g.gain.setValueAtTime(vol * level, at);
    src.start(at, start);
    if (dur !== undefined) {
      src.loop = true;
      src.loopStart = start;
      g.gain.setValueAtTime(vol * level, at + dur);
      g.gain.linearRampToValueAtTime(0, at + dur + fade);
      src.stop(at + dur + fade + 0.01);
    }
    return true;
  }
}
