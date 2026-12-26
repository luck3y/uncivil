// What a gun could reach if there were no cover in the way: a word on each such enemy, and a box round the cover.

import * as Phaser from 'phaser';
import type { blockedShots } from '../engine/rules';
import type { Point } from '../engine/types';
import { centerX, centerY, tileX, tileY } from './draw';
import { lettering, TILE } from './theme';

type Blocked = ReturnType<typeof blockedShots>;

const NAVY = 0x101c44;
const PALE = 0xe3eafa;

/** `pointed`: the tile of the enemy that the player is asking about. The line to it stops at what is in the way. */
export function drawBlocked(scene: Phaser.Scene, shots: Blocked, from: Point, pointed: Point | null): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0);
  const g = scene.add.graphics();
  layer.add(g);
  const cover = new Map(shots.flatMap((s) => s.by).map((p) => [`${p.x},${p.y}`, p]));
  for (const p of cover.values()) dashedBox(g, tileX(p.x) + 3, tileY(p.y) + 3, TILE - 6);

  const asked = shots.find((s) => s.target.x === pointed?.x && s.target.y === pointed.y);
  if (asked) {
    const wall = asked.by[0];
    const [x, y] = [centerX(wall.x), centerY(wall.y)];
    for (const [w, color] of [[7, NAVY], [3.5, PALE]]) {
      g.lineStyle(w, color, 1).lineBetween(centerX(from.x), centerY(from.y), x, y);
      g.lineBetween(x - 9, y - 9, x + 9, y + 9).lineBetween(x - 9, y + 9, x + 9, y - 9);
    }
  }

  for (const { target } of shots) {
    const said = scene.add.text(centerX(target.x), tileY(target.y) + 3, 'blocked', { ...lettering(11, 'bold'), color: '#ffffff' }).setOrigin(0.5);
    const [w, h] = [said.width + 2, 13];
    g.fillStyle(PALE, 1).fillRoundedRect(said.x - w / 2 - 1.5, said.y - h / 2 - 1.5, w + 3, h + 3, 4);
    g.fillStyle(NAVY, 1).fillRoundedRect(said.x - w / 2, said.y - h / 2, w, h, 3);
    layer.add(said);
  }
  return layer;
}

function dashedBox(g: Phaser.GameObjects.Graphics, x: number, y: number, s: number) {
  const [dash, step] = [7, (s - 7) / 3];
  for (const [w, color] of [[5, NAVY], [2.5, PALE]]) {
    g.lineStyle(w, color, 1);
    for (let i = 0; i < 4; i++) {
      const d = i * step;
      g.lineBetween(x + d, y, x + d + dash, y).lineBetween(x + d, y + s, x + d + dash, y + s);
      g.lineBetween(x, y + d, x, y + d + dash).lineBetween(x + s, y + d, x + s, y + d + dash);
    }
  }
}
