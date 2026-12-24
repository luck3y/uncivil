// A mouth for a portrait that sings, in the manner of a cut-out film: the chin is cut out as one stiff piece and drops
// on every syllable, with a dark gap and a row of teeth behind it. It isn't meant to fit well.

import type * as Phaser from 'phaser';

/** Where the chin is in a portrait, in its own pixels: for each row from `top`, the first and the last pixel. The outermost are its outline. */
interface Chin {
  top: number;
  rows: [from: number, to: number][];
  /** How far it drops when the mouth is wide open. */
  drop: number;
}

const CHINS: Record<string, Chin> = {
  // everything below the moustache
  chamberlain: { top: 42, rows: [[27, 32], [25, 32], [24, 33], [23, 33], [22, 33], [22, 32], [23, 32], [24, 31]], drop: 7 },
};

const GAP = '#2a0c0c';
const TEETH = '#efe6cf';

/**
 * Give a portrait made by makePortrait a mouth. Returns what opens it, from 0, shut, to 1, or null if that portrait has no chin to
 * cut out or its picture did not load. `size` is the picture's size in its own pixels, and it is drawn twice that size.
 */
export function cutOutMouth(scene: Phaser.Scene, portrait: Phaser.GameObjects.Container, id: string, size: { w: number; h: number }): ((open: number) => void) | null {
  const chin = CHINS[id];
  const key = `portrait-${id}`;
  if (!chin || !scene.textures.exists(key)) return null;
  const picture = scene.textures.get(key).getSourceImage() as HTMLCanvasElement;
  const zoom = picture.width / size.w;
  const piece = (name: string, paint: (ctx: CanvasRenderingContext2D, x: number, y: number, w: number, last: boolean) => void) => {
    if (!scene.textures.exists(name)) {
      const canvas = document.createElement('canvas');
      canvas.width = picture.width;
      canvas.height = picture.height;
      const ctx = canvas.getContext('2d')!;
      ctx.scale(zoom, zoom);
      chin.rows.forEach(([a, b], i) => paint(ctx, a, chin.top + i, b - a + 1, i === chin.rows.length - 1));
      scene.textures.addCanvas(name, canvas);
    }
    const image = scene.add.image(-size.w, -size.h, name).setOrigin(0).setDisplaySize(size.w * 2, size.h * 2);
    portrait.addAt(image, portrait.length - 1); // under the frame
    return image;
  };
  const gap = piece(`${key}-gap`, (ctx, x, y, w, last) => {
    if (last) return; // only its outline
    ctx.fillStyle = y === chin.top + 1 ? TEETH : GAP;
    ctx.fillRect(x + 1, y, w - 2, 1);
  }).setVisible(false);
  const jaw = piece(`${key}-chin`, (ctx, x, y, w) => ctx.drawImage(picture, x * zoom, y * zoom, w * zoom, zoom, x, y, w, 1)).setName('jaw');
  return (open) => {
    const drop = Math.round(open * chin.drop);
    gap.setVisible(drop > 0);
    jaw.setY(-size.h + 2 * drop);
  };
}
