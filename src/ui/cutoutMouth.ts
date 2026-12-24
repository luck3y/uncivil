// A mouth for a portrait that sings or speaks, in the manner of a cut-out film: the chin is cut out as one stiff piece and drops
// on every syllable, with a dark gap and a row of teeth behind it. It isn't meant to fit well.

import type * as Phaser from 'phaser';
import { CHAMBERLAIN, CHINS } from './chins';

/** How far a chin drops when the mouth is wide open, in the portrait's own pixels. */
const DROP = 5;
const SINGING_DROP = 7;

/** The rows of a chin from the top down: the first and the last pixel of each. The lowest are rounded off. */
function chinOf(id: string): { top: number; rows: [from: number, to: number][] } | null {
  if (id === 'chamberlain') return CHAMBERLAIN;
  const box = CHINS[id];
  if (!box) return null;
  const [left, top, right, bottom] = box;
  const rows = Array.from({ length: bottom - top + 1 }, (_, i): [number, number] => {
    const inset = Math.round((right - left + 1) * ([0.26, 0.14, 0.07, 0.03][bottom - top - i] ?? 0));
    return [left + inset, right - inset];
  });
  return { top, rows };
}

const GAP = '#2a0c0c';
const TEETH = '#efe6cf';

/**
 * Give a portrait made by makePortrait a mouth. Returns what opens it, from 0, shut, to 1, or null if that portrait has no chin to
 * cut out or its picture did not load. `size` is the picture's size in its own pixels, and it is drawn twice that size.
 */
export function cutOutMouth(scene: Phaser.Scene, portrait: Phaser.GameObjects.Container, id: string, size: { w: number; h: number }): ((open: number) => void) | null {
  const chin = chinOf(id);
  const key = `portrait-${id}`;
  if (!chin || !scene.textures.exists(key)) return null;
  const picture = scene.textures.get(key).getSourceImage() as HTMLCanvasElement;
  const zoom = picture.width / size.w;
  const piece = (name: string, paint?: (ctx: CanvasRenderingContext2D) => void) => {
    if (!scene.textures.exists(name)) {
      const canvas = document.createElement('canvas');
      canvas.width = picture.width;
      canvas.height = picture.height;
      const ctx = canvas.getContext('2d')!;
      ctx.imageSmoothingEnabled = false;
      ctx.scale(zoom, zoom);
      chin.rows.forEach(([a, b], i) => ctx.drawImage(picture, a * zoom, (chin.top + i) * zoom, (b - a + 1) * zoom, zoom, a, chin.top + i, b - a + 1, 1));
      ctx.globalCompositeOperation = 'source-atop'; // only where there is a chin
      paint?.(ctx);
      scene.textures.addCanvas(name, canvas);
    }
    const image = scene.add.image(-size.w, -size.h, name).setOrigin(0).setDisplaySize(size.w * 2, size.h * 2);
    portrait.addAt(image, portrait.length - 1); // under the frame
    return image;
  };
  const gap = piece(`${key}-gap`, (ctx) => {
    ctx.fillStyle = GAP;
    ctx.fillRect(0, 0, size.w, size.h);
    const [a, b] = chin.rows[1];
    ctx.fillStyle = TEETH;
    ctx.fillRect(a + 1, chin.top, b - a - 1, 1);
  }).setVisible(false);
  const jaw = piece(`${key}-chin`).setName('jaw');
  const most = id === 'chamberlain' ? SINGING_DROP : DROP;
  return (open) => {
    const drop = Math.round(open * most);
    gap.setVisible(drop > 0);
    jaw.setY(-size.h + 2 * drop);
    jaw.setCrop(0, 0, picture.width, picture.height - drop * zoom); // a long beard stays inside the frame
  };
}
