// The pictures of the places in the Gallery. Each is fetched when it is first wanted.

import type * as Phaser from 'phaser';
import type { Place } from '../scenario/places';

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

/** A place's picture in its frame, its middle at (x, y), `k` times its size. The frame is there at once, and the picture as soon as it has come. */
export function placePicture(scene: Phaser.Scene, p: Place, x: number, y: number, k: number): Phaser.GameObjects.Container {
  const [w, h] = [PICTURE.w * k, PICTURE.h * k];
  const c = scene.add.container(x, y);
  c.add([
    scene.add.rectangle(3, 4, w + 6, h + 6, 0x000000, 0.25),
    scene.add.rectangle(0, 0, w + 6, h + 6, 0x2b2419),
    scene.add.rectangle(0, 0, w + 2, h + 2, 0xc99a2e),
    scene.add.rectangle(0, 0, w, h, 0xb7a67a),
  ]);
  void load(scene, p).then((there) => {
    if (there && c.scene) c.add(scene.add.image(0, 0, key(p)).setDisplaySize(w, h));
  });
  return c;
}
