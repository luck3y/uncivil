// The pictures of the places. Each is fetched when it is first wanted.

import type * as Phaser from 'phaser';
import type { Place } from '../scenario/places';
import { onTap } from './touch';

const FILES = import.meta.glob<string>('../assets/places/*.png', { eager: true, query: '?url', import: 'default' });
/** As they are drawn, in their own pixels. */
export const PICTURE = { w: 192, h: 144 };

const key = (p: Place) => `place-${p.id}`;

function load(scene: Phaser.Scene, p: Place): Promise<boolean> {
  const { textures } = scene;
  return new Promise((done) => {
    if (textures.exists(key(p))) return done(true);
    const file = FILES[`../assets/places/${p.id}.png`];
    if (!file) return done(false);
    const img = new Image();
    img.onload = () => {
      if (!textures.exists(key(p))) textures.addImage(key(p), img);
      done(true);
    };
    img.onerror = () => done(false);
    img.src = file;
  });
}

/** How far the frame and its shadow stand out from the picture. */
const EDGE = 3;
/** The frame, the thin line inside it, and that line while the pointer is on it. */
const [FRAME, LINE, BRIGHT] = [0x101c44, 0xfffdf0, 0xffd21f];

export interface PlacePicture extends Phaser.GameObjects.Container {
  /** Hide this much of its top, frame included: it scrolls with a text. */
  cut(top: number): void;
}

/** A place's picture in its frame, its middle at (x, y), `k` times its size. The frame is there at once, and the picture as soon as it has come. A click on it does `open`. */
export function placePicture(scene: Phaser.Scene, p: Place, x: number, y: number, k: number, open?: () => void): PlacePicture {
  const [w, h] = [PICTURE.w * k, PICTURE.h * k];
  const c = scene.add.container(x, y) as PlacePicture;
  const box = (dx: number, dy: number, more: number, color: number, alpha = 1) => ({ dy, high: h + more, shape: scene.add.rectangle(dx, dy, w + more, h + more, color, alpha) });
  const frame = box(0, 0, EDGE * 2, FRAME);
  const rim = box(0, 0, 2, LINE);
  const parts = [box(3, 4, EDGE * 2, 0x000000, 0.25), frame, rim, box(0, 0, 0, 0xb7a67a)];
  c.add(parts.map((b) => b.shape));
  let image: Phaser.GameObjects.Image | null = null;
  let from = 0;
  c.cut = (top) => {
    from = top;
    const edge = -h / 2 - EDGE + top;
    for (const { shape, dy, high } of parts) {
      const above = Math.max(dy - high / 2, edge);
      const left = dy + high / 2 - above;
      shape.setVisible(left > 0);
      if (left > 0) shape.setY(above + left / 2).setDisplaySize(shape.width, left);
    }
    const off = Math.max(0, top - EDGE) / k;
    image?.setVisible(off < PICTURE.h).setCrop(0, off, PICTURE.w, PICTURE.h - off);
  };
  if (open) {
    const { shape } = frame;
    shape.setInteractive({ useHandCursor: true }).setName(`picture of ${p.id}`);
    shape.on('pointerover', () => rim.shape.setFillStyle(BRIGHT)).on('pointerout', () => rim.shape.setFillStyle(LINE));
    onTap(shape, open);
  }
  void load(scene, p).then((there) => {
    if (!there || !c.scene) return;
    image = scene.add.image(0, 0, key(p)).setDisplaySize(w, h);
    c.add(image);
    if (from) c.cut(from);
  });
  return c;
}
