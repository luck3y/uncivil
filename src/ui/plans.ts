// Scouts' report: arrows for what the enemy's units have been seen to be planning. Told apart by shape: crossed swords for
// an attack, a flag for an objective to take, a dashed line for a march.

import type * as Phaser from 'phaser';
import { planHolds } from '../engine/plans';
import { getUnit } from '../engine/rules';
import type { GameState, Point } from '../engine/types';
import { centerX, centerY } from './draw';
import { TILE } from './theme';

const EDGE = 0x1b1712;
const FILL = 0xfff2c0;

/** Draw the arrows afresh. A plan that has been spoiled is not drawn. */
export function drawPlans(g: Phaser.GameObjects.Graphics, state: GameState): void {
  g.clear();
  for (const plan of state.plans?.list ?? []) {
    const u = plan.seen ? getUnit(state, plan.unitId) : undefined;
    if (!u || !planHolds(state, plan)) continue;
    const target = plan.kind === 'attack' ? getUnit(state, plan.targetId!)! : plan.to;
    if (target.x === u.x && target.y === u.y) {
      flag(g, centerX(u.x) + TILE / 2 - 9, centerY(u.y) - TILE / 2 + 9);
      continue;
    }
    const [a, b] = [ends(u, target, 15), ends(target, u, plan.kind === 'attack' ? 15 : 6)];
    arrow(g, a, b, plan.kind === 'move');
    if (plan.kind === 'attack') swords(g, (a.x + b.x) / 2, (a.y + b.y) / 2);
    if (plan.kind === 'capture') flag(g, (a.x + b.x) / 2, (a.y + b.y) / 2);
  }
}

/** The place `off` pixels from the middle of tile `p` on the way to tile `to`. */
function ends(p: Point, to: Point, off: number): Point {
  const [dx, dy] = [to.x - p.x, to.y - p.y];
  const d = Math.hypot(dx, dy);
  return { x: centerX(p.x) + (dx / d) * off, y: centerY(p.y) + (dy / d) * off };
}

function arrow(g: Phaser.GameObjects.Graphics, a: Point, b: Point, dashed: boolean) {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  const [ux, uy] = [(b.x - a.x) / d, (b.y - a.y) / d];
  const at = (k: number, side = 0) => ({ x: a.x + ux * k - uy * side, y: a.y + uy * k + ux * side });
  const neck = Math.max(0, d - 11);
  for (const [width, color, grow] of [[8, EDGE, 2.5], [4, FILL, 0]]) {
    g.lineStyle(width, color, 1);
    for (let k = 0; k < neck; k += dashed ? 14 : neck) {
      const [p, q] = [at(k), at(Math.min(neck, dashed ? k + 8 : neck))];
      g.lineBetween(p.x, p.y, q.x, q.y);
    }
    const [tip, l, r] = [at(d + grow), at(neck - grow, -7 - grow), at(neck - grow, 7 + grow)];
    g.fillStyle(color, 1).fillTriangle(tip.x, tip.y, l.x, l.y, r.x, r.y);
  }
}

const badge = (g: Phaser.GameObjects.Graphics, x: number, y: number) => g.fillStyle(EDGE, 1).fillCircle(x, y, 11).fillStyle(FILL, 1).fillCircle(x, y, 9);

function swords(g: Phaser.GameObjects.Graphics, x: number, y: number) {
  badge(g, x, y);
  g.lineStyle(2, EDGE, 1);
  for (const s of [-1, 1]) {
    g.lineBetween(x - s * 5, y + 5, x + s * 5, y - 5); // the blade
    g.lineBetween(x - s * 5.5, y + 1, x - s * 1.5, y + 5); // the guard
  }
}

function flag(g: Phaser.GameObjects.Graphics, x: number, y: number) {
  badge(g, x, y);
  g.fillStyle(EDGE, 1).fillRect(x - 4, y - 6, 2, 12).fillTriangle(x - 2, y - 6, x + 6, y - 3, x - 2, y);
}
