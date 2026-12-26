// Pictures without their colors, for the units that have acted this turn. Each sheet gets a gray twin with the same frames
// the first time one of them is needed. (Phaser's own color filter would draw every such unit to a texture of its own on
// every frame, which is a lot for a phone.)

import * as Phaser from 'phaser';
import { keepApart } from './sheets';

/** How bright a gray picture is next to the colored one: a little darker, so that gray uniforms change as well. */
const LIGHT = 0.77;

/** Takes the colors out of pixels, four numbers each, in place. What is transparent stays so. */
export function takeColors(pixels: Uint8ClampedArray): void {
  for (let i = 0; i < pixels.length; i += 4) {
    const light = LIGHT * (0.299 * pixels[i] + 0.587 * pixels[i + 1] + 0.114 * pixels[i + 2]);
    pixels[i] = pixels[i + 1] = pixels[i + 2] = light;
  }
}

function grayTwin(scene: Phaser.Scene, key: string): string | null {
  const twin = `${key}-gray`;
  if (scene.textures.exists(twin)) return twin;
  const from = scene.textures.get(key);
  const picture = from.getSourceImage() as HTMLCanvasElement;
  const canvas = document.createElement('canvas');
  canvas.width = picture.width;
  canvas.height = picture.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.drawImage(picture, 0, 0);
  const all = ctx.getImageData(0, 0, canvas.width, canvas.height);
  takeColors(all.data);
  ctx.putImageData(all, 0, 0);
  const texture = scene.textures.addCanvas(twin, canvas);
  if (!texture) return null;
  for (const name of from.getFrameNames()) {
    const f = from.get(name);
    texture.add(name, 0, f.cutX, f.cutY, f.cutWidth, f.cutHeight);
  }
  keepApart(texture, 0.5);
  return twin;
}

/** Shows a picture in gray. False if it could not be. */
export function turnGray(picture: Phaser.GameObjects.Image | Phaser.GameObjects.Sprite): boolean {
  const twin = grayTwin(picture.scene, picture.texture.key);
  if (twin) picture.setTexture(twin, picture.frame.name);
  return !!twin;
}
