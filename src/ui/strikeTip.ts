// The card beside an enemy that is pointed at: what an attack would do to both, before the order is given.
import type Phaser from 'phaser';
import { INK, PAPER, lettering } from './theme';

export interface Blow {
  /** The target's health now, and the least and the most that it loses, in percent. */
  health: number;
  least: number;
  most: number;
  /** The most that the attacker can lose, or null if the target cannot fire back, and why. */
  back: number | null;
  why?: string;
  /** What a click does. */
  click: string;
}

const W = 186;
const H = 88;

/** `x`, `y`: the middle of the enemy's tile, `tile` wide. The card stays inside `room`, on the side of the enemy where it covers nothing at `clear`. */
export function strikeTip(scene: Phaser.Scene, x: number, y: number, tile: number, blow: Blow, room: { left: number; top: number; right: number; bottom: number }, clear: { x: number; y: number }): Phaser.GameObjects.Container {
  const { health, least, most, back } = blow;
  const gap = tile / 2 + 8;
  const right = clear.x > x ? false : x + gap + W <= room.right;
  const left = right || x - gap - W < room.left ? x + gap : x - gap - W;
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.35).fillRoundedRect(3, 4, W, H, 6);
  g.fillStyle(PAPER, 1).fillRoundedRect(0, 0, W, H, 6);
  g.lineStyle(2, 0x2b2419, 1).strokeRoundedRect(0, 0, W, H, 6);
  // its health: what is left for certain, what may be lost, and what is lost for certain, striped
  const bar = W - 24;
  const at = (hp: number) => 12 + (bar * Math.max(0, Math.min(100, hp))) / 100;
  g.fillStyle(0x3a3128, 1).fillRect(11, 31, bar + 2, 12);
  g.fillStyle(0x3f7d3a, 1).fillRect(12, 32, at(health - most) - 12, 10);
  g.fillStyle(0xd9a02c, 1).fillRect(at(health - most), 32, at(health - least) - at(health - most), 10);
  g.fillStyle(0xb8321f, 1).fillRect(at(health - least), 32, at(health) - at(health - least), 10);
  g.lineStyle(1.5, 0xf6d9c8, 0.8);
  for (let sx = at(health - least) + 3; sx + 4 < at(health); sx += 6) g.lineBetween(sx, 41, sx + 4, 33);
  const line = (ty: number, text: string, size: number, color = INK, bold = false) => {
    const t = scene.add.text(12, ty, text, { ...lettering(size, bold ? 'bold' : ''), color });
    return t.setScale(Math.min(1, bar / t.width));
  };
  return scene.add
    .container(left, Math.max(room.top + 4, Math.min(room.bottom - H - 8, y - H / 2)), [
      g,
      line(8, `Hits ${least === most ? most : `${least}–${most}`} of its ${health}%`, 16, INK, true),
      line(47, back === null ? (blow.why ?? 'Cannot hit back') : `Hits back: up to ${back}%`, 14),
      line(66, blow.click, 13, '#7a4f00', true),
    ])
    .setName('strike tip');
}
