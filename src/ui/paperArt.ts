// What the newspapers are printed with: worn paper, period type and pictures, all drawn small and enlarged so that
// their pixels show.

import * as Phaser from 'phaser';

const NEAREST = Phaser.Textures.FilterMode.NEAREST;

/** The inks, darkest first, down to bare paper. */
const TONES = [
  [0x26, 0x21, 0x1a],
  [0x59, 0x4d, 0x3a],
  [0x8e, 0x7e, 0x5f],
  [0xc4, 0xb5, 0x90],
  [0xf1, 0xe8, 0xd0],
];

/** 4 by 4 ordered dithering. */
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

/** How far the dots spread between two inks: at 1 smoothly, at 0 in plain patches. */
const DITHER = 0.6;

/** A number from 0 to 1 that is always the same for the same place. */
function grain(x: number, y: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

/** The same, but changing slowly from place to place, for stains. */
function cloud(x: number, y: number, size: number): number {
  const gx = Math.floor(x / size);
  const gy = Math.floor(y / size);
  const ease = (t: number) => t * t * (3 - 2 * t);
  const fx = ease(x / size - gx);
  const fy = ease(y / size - gy);
  const mix = (a: number, b: number, t: number) => a + (b - a) * t;
  return mix(mix(grain(gx, gy), grain(gx + 1, gy), fx), mix(grain(gx, gy + 1), grain(gx + 1, gy + 1), fx), fy);
}

function canvas(scene: Phaser.Scene, key: string, w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): string {
  const texture = scene.textures.createCanvas(key, w, h)!;
  draw(texture.getContext());
  texture.refresh();
  texture.setFilter(NEAREST);
  return key;
}

/** Size of the paper's pixels. */
const GRAIN = 3;

/** A sheet of old newsprint about `w` by `h`: foxed, browned and nibbled at the edges, and folded once across the middle. */
export function sheet(scene: Phaser.Scene, w: number, h: number): Phaser.GameObjects.Image {
  const cw = Math.round(w / GRAIN);
  const ch = Math.round(h / GRAIN);
  const key = `newsprint-${cw}x${ch}`;
  if (!scene.textures.exists(key)) {
    const shades = [0xf4ecd6, 0xf1e8d0, 0xe9dec1, 0xdccfab, 0xc7b78d];
    canvas(scene, key, cw, ch, (ctx) => {
      const fold = Math.round(ch / 2);
      for (let y = 0; y < ch; y++)
        for (let x = 0; x < cw; x++) {
          const edge = Math.min(x, y, cw - 1 - x, ch - 1 - y);
          // a bite out of the edge here and there
          if (edge < 2 && cloud(x + 900, y, 5) + grain(x, y) * 0.25 > (edge ? 0.98 : 0.72)) continue;
          let dark = 1 + (cloud(x, y, 34) - 0.5) * 1.5 + Math.max(0, 7 - edge) * 0.3;
          if (y === fold) dark += 1.1;
          else if (y === fold + 1) dark -= 0.9;
          else if (Math.abs(y - fold) < 4) dark += 0.3;
          const shade = Math.floor(dark + (BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 - 0.25);
          ctx.fillStyle = `#${shades[Phaser.Math.Clamp(shade, 0, shades.length - 1)].toString(16)}`;
          ctx.fillRect(x, y, 1, 1);
        }
    });
  }
  return scene.add.image(0, 0, key).setScale(GRAIN);
}

/** Words in heavy serif type with pixels `k` wide, about `size` pixels tall and never wider than `most`. */
export function type(scene: Phaser.Scene, words: string, size: number, most: number, color = '#26211a', k = 2): Phaser.GameObjects.Image {
  const key = `type-${words}-${size}-${most}-${color}-${k}`;
  if (!scene.textures.exists(key)) {
    const measure = document.createElement('canvas').getContext('2d')!;
    const font = (px: number) => `bold ${px}px Georgia, "Times New Roman", serif`;
    let px = Math.round(size / k);
    measure.font = font(px);
    while (px > 8 && measure.measureText(words).width * k > most) measure.font = font(--px);
    const w = Math.ceil(measure.measureText(words).width) + 4;
    const h = Math.ceil(px * 1.3);
    canvas(scene, key, w, h, (ctx) => {
      ctx.font = font(px);
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = color;
      ctx.fillText(words, 2, Math.round(px));
      // no soft edges: each pixel has ink or has none
      const d = ctx.getImageData(0, 0, w, h);
      for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 105 ? 255 : 0;
      ctx.putImageData(d, 0, 0);
    });
  }
  return scene.add.image(0, 0, key).setScale(k);
}

/** A picture printed in a few inks, at most `w` by `h`, with pixels `k` wide. */
export function engraving(scene: Phaser.Scene, picture: string, w: number, h: number, k = 2): Phaser.GameObjects.Image {
  const source = scene.textures.get(picture).getSourceImage() as HTMLImageElement;
  const scale = Math.min(w / source.width, h / source.height) / k;
  const cw = Math.max(1, Math.round(source.width * scale));
  const ch = Math.max(1, Math.round(source.height * scale));
  const key = `${picture}-${cw}x${ch}`;
  if (!scene.textures.exists(key))
    canvas(scene, key, cw, ch, (ctx) => {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(source, 0, 0, cw, ch);
      const d = ctx.getImageData(0, 0, cw, ch);
      const light = new Float32Array(cw * ch);
      for (let i = 0; i < light.length; i++) light[i] = 0.299 * d.data[i * 4] + 0.587 * d.data[i * 4 + 1] + 0.114 * d.data[i * 4 + 2];
      // sharpened, since so much detail is lost
      const soft = light.slice();
      for (let y = 1; y < ch - 1; y++)
        for (let x = 1; x < cw - 1; x++) {
          const i = y * cw + x;
          light[i] += 0.7 * (soft[i] - (soft[i - 1] + soft[i + 1] + soft[i - cw] + soft[i + cw]) / 4);
        }
      // from its own darkest to its own lightest, so that faded prints come out as strong as the rest
      const sorted = Float32Array.from(light).sort();
      const low = sorted[Math.floor(sorted.length * 0.03)];
      const high = Math.max(low + 1, sorted[Math.floor(sorted.length * 0.93)]);
      for (let i = 0; i < light.length; i++) {
        const x = i % cw;
        const y = (i - x) / cw;
        const v = Phaser.Math.Clamp((light[i] - low) / (high - low), 0, 1) * (TONES.length - 1);
        const tone = TONES[Math.min(TONES.length - 1, Math.floor(v + 0.5 + DITHER * ((BAYER[(y % 4) * 4 + (x % 4)] + 0.5) / 16 - 0.5)))];
        d.data.set([...tone, 255], i * 4);
      }
      ctx.putImageData(d, 0, 0);
    });
  return scene.add.image(0, 0, key).setScale(k);
}
