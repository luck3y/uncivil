import * as Phaser from 'phaser';

const SKULL = ['.#####.', '#######', '#..#..#', '#..#..#', '#######', '.#####.', '.#.#.#.'];
const RED = 0xb01c10;

/** How much room so many skulls take. `px`: the size of their pixels. */
export const skullsWidth = (count: number, px = 2): number => (count * 8 - 1) * px;

/** Red skulls in a row from `x`, centered on `y`: ground that makes hits harder, where cover would have stars. */
export function drawSkulls(scene: Phaser.Scene, x: number, y: number, count: number, px = 2): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics({ x, y: y - 3.5 * px }).setName('skulls');
  g.fillStyle(RED, 1);
  for (let n = 0; n < count; n++) SKULL.forEach((row, j) => [...row].forEach((c, i) => c === '#' && g.fillRect((n * 8 + i) * px, j * px, px, px)));
  return g;
}
