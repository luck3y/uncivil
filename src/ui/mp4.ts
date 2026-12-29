// Writes an MP4 file: one track of H.264 pictures and one of sound, or either alone, already compressed by the browser. The index goes
// first and the two tracks take turns, a second of each, so that a player can start before it has the whole file.

export interface Sample {
  data: Uint8Array<ArrayBuffer>;
  /** How long it lasts, in the track's own units. */
  lasts: number;
  key: boolean;
}

export interface VideoTrack {
  width: number;
  height: number;
  /** Units in a second. */
  scale: number;
  /** The decoder's settings (avcC), as the encoder gives them. */
  config: Uint8Array<ArrayBuffer>;
  /** The matrix of the colours: BT.709 or, as the older BT.601, not. */
  bt709: boolean;
  samples: Sample[];
}

export interface AudioTrack {
  rate: number;
  codec: 'aac' | 'opus';
  config: Uint8Array<ArrayBuffer>;
  samples: Sample[];
}

type Bytes = Uint8Array<ArrayBuffer>;

const join = (parts: Bytes[]): Bytes => {
  const all = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    all.set(p, at);
    at += p.length;
  }
  return all;
};
const u8 = (...v: number[]): Bytes => new Uint8Array(v);
const u16 = (...v: number[]): Bytes => new Uint8Array(v.flatMap((n) => [(n >> 8) & 255, n & 255]));
const u32 = (...v: number[]): Bytes => {
  const b = new Uint8Array(v.length * 4);
  const d = new DataView(b.buffer);
  v.forEach((n, i) => d.setUint32(i * 4, n >>> 0));
  return b;
};
const text = (s: string): Bytes => new Uint8Array(Array.from(s, (c) => c.charCodeAt(0)));
const box = (type: string, ...parts: Bytes[]): Bytes => {
  const body = join(parts);
  return join([u32(body.length + 8), text(type), body]);
};
/** A box with a version and flags. */
const full = (type: string, flags: number, ...parts: Bytes[]): Bytes => box(type, u32(flags), ...parts);
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

/** A part of an MPEG-4 descriptor. */
const descriptor = (tag: number, body: Bytes): Bytes => join([u8(tag, 0x80, 0x80, 0x80, body.length), body]);

/** Equal neighbours as one: how many, and what. */
function runs(values: number[]): number[] {
  const out: number[] = [];
  for (const v of values) {
    if (out.length && out[out.length - 1] === v) out[out.length - 2]++;
    else out.push(1, v);
  }
  return out;
}

interface Laid {
  scale: number;
  samples: Sample[];
  /** The samples that lie together: how many, and where in the file. */
  chunks: { count: number; at: number }[];
}

const TICKS = 1000; // the film's own units in a second

export function writeMp4(video: VideoTrack | null, audio: AudioTrack | null): Blob {
  // a second of each in turn
  const v: Laid | null = video && { scale: video.scale, samples: video.samples, chunks: [] };
  const a: Laid | null = audio && { scale: audio.rate, samples: audio.samples, chunks: [] };
  const tracks = [v, a].filter((t) => !!t);
  const data: Bytes[] = [];
  const next = tracks.map(() => ({ i: 0, time: 0 }));
  let size = 0;
  for (let second = 1; tracks.some((t, k) => next[k].i < t.samples.length); second++) {
    tracks.forEach((t, k) => {
      const n = next[k];
      const chunk = { count: 0, at: size };
      while (n.i < t.samples.length && n.time < second * t.scale) {
        const s = t.samples[n.i++];
        n.time += s.lasts;
        data.push(s.data);
        size += s.data.length;
        chunk.count++;
      }
      if (chunk.count) t.chunks.push(chunk);
    });
  }

  const lasts = (t: Laid) => t.samples.reduce((n, s) => n + s.lasts, 0);
  const inTicks = (t: Laid) => Math.round((lasts(t) / t.scale) * TICKS);
  const track = (id: number, t: Laid, offset: number, entry: Bytes, header: Bytes, kind: string, name: string, w: number, h: number) => {
    const perChunk: number[] = [];
    t.chunks.forEach((c, i) => {
      if (!i || c.count !== t.chunks[i - 1].count) perChunk.push(i + 1, c.count, 1);
    });
    const times = runs(t.samples.map((s) => s.lasts));
    const keys = t.samples.flatMap((s, i) => (s.key ? [i + 1] : []));
    const table = box(
      'stbl',
      full('stsd', 0, u32(1), entry),
      full('stts', 0, u32(times.length / 2, ...times)),
      ...(kind === 'vide' ? [full('stss', 0, u32(keys.length, ...keys))] : []),
      full('stsc', 0, u32(perChunk.length / 3, ...perChunk)),
      full('stsz', 0, u32(0, t.samples.length, ...t.samples.map((s) => s.data.length))),
      full('stco', 0, u32(t.chunks.length, ...t.chunks.map((c) => c.at + offset))),
    );
    return box(
      'trak',
      full('tkhd', 3, u32(0, 0, id, 0, inTicks(t), 0, 0), u16(0, 0, kind === 'soun' ? 0x100 : 0, 0), MATRIX, u32(w * 65536, h * 65536)),
      box(
        'mdia',
        full('mdhd', 0, u32(0, 0, t.scale, lasts(t)), u16(0x55c4, 0)),
        full('hdlr', 0, u32(0), text(kind), u32(0, 0, 0), text(`${name}\0`)),
        box('minf', header, box('dinf', full('dref', 0, u32(1), full('url ', 1))), table),
      ),
    );
  };

  const picture = (video: VideoTrack) => box(
    'avc1',
    u16(0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, video.width, video.height),
    u32(0x480000, 0x480000, 0),
    u16(1),
    new Uint8Array(32),
    u16(0x18, 0xffff),
    box('avcC', video.config),
    box('colr', text('nclx'), video.bt709 ? u16(1, 1, 1) : u16(6, 6, 6), u8(0)),
  );
  const sound = () => {
    const { codec, rate, config } = audio!;
    const head = join([u16(0, 0, 0, 1, 0, 0, 0, 0, 2, 16, 0, 0), u32(rate * 65536)]);
    if (codec === 'aac') {
      const decoder = descriptor(4, join([u8(0x40, 0x15, 0, 0, 0), u32(192000, 128000), descriptor(5, config)]));
      return box('mp4a', head, full('esds', 0, descriptor(3, join([u16(1), u8(0), decoder, descriptor(6, u8(2))]))));
    }
    // the same as an Ogg file's header, without its name and with the numbers the other way round
    const d = new DataView(config.buffer, config.byteOffset, config.byteLength);
    const real = config.length >= 19;
    return box('Opus', head, box('dOps', u8(0, 2), u16(real ? d.getUint16(10, true) : 312), u32(rate), u16(0), u8(0)));
  };
  const index = (offset: number) =>
    box(
      'moov',
      full('mvhd', 0, u32(0, 0, TICKS, Math.max(...tracks.map(inTicks)), 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, u32(0, 0, 0, 0, 0, 0, tracks.length + 1)),
      ...(v && video ? [track(1, v, offset, picture(video), full('vmhd', 1, u16(0, 0, 0, 0)), 'vide', 'Picture', video.width, video.height)] : []),
      ...(a ? [track(2, a, offset, sound(), full('smhd', 0, u16(0, 0)), 'soun', 'Sound', 0, 0)] : []),
    );
  const type = box('ftyp', text(video ? 'isom' : 'M4A '), u32(0x200), text(video ? 'isomiso2avc1mp41' : 'M4A isommp42'));
  // the index is as long whatever the offsets in it
  const offset = type.length + index(0).length + 8;
  return new Blob([type, index(offset), u32(size + 8), text('mdat'), ...data], { type: video ? 'video/mp4' : 'audio/mp4' });
}
