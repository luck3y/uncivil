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

  constructor(private ctx: BaseAudioContext) {
    for (const [path, url] of Object.entries(FILES)) void this.load(path.replace(/^.*\/|-\d+\.mp3$/g, ''), url);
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

  /** Play a take of `name`; false if there is none. With `dur` it repeats as needed and fades out after that many seconds. */
  play(name: string, at: number, vol: number, out: AudioNode, dur?: number): boolean {
    const takes = this.takes.get(name);
    if (!takes) return false;
    // not the same take twice running
    let i = Math.floor(Math.random() * takes.length);
    if (takes.length > 1 && i === this.last.get(name)) i = (i + 1) % takes.length;
    this.last.set(name, i);
    const { buffer, start, level } = takes[i];
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = 0.96 + Math.random() * 0.08;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol * level, at);
    src.connect(g).connect(out);
    src.start(at, start);
    if (dur !== undefined) {
      src.loop = true;
      src.loopStart = start;
      g.gain.setValueAtTime(vol * level, at + dur);
      g.gain.linearRampToValueAtTime(0, at + dur + 0.15);
      src.stop(at + dur + 0.16);
    }
    return true;
  }
}
