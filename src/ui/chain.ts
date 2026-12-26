// Stars and lines over the commanders of a selected unit.

import * as Phaser from 'phaser';
import type { GameState, Point, Unit } from '../engine/types';
import { barWidth, bodyOf, clearLine, marksFor, starsFrom, type NameAt } from './chainMarks';
import { tileX, tileY } from './draw';
import { lettering, MAP_X, MAP_Y, SIDE_COLORS, TILE } from './theme';

const middle = (p: Point) => ({ x: tileX(p.x) + TILE / 2, y: tileY(p.y) + TILE / 2 });

/** Gold for the unit and the commanders over it, white for the rest of their command. */
export function drawChain(scene: Phaser.Scene, state: GameState, unit: Unit, at: Point): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0);
  const g = scene.add.graphics();
  layer.add(g);
  const { marks, links } = marksFor(state, unit, at);
  const color = (over: boolean) => (over ? 0xffd84a : 0xffffff);
  for (const { a, b, over, broken } of [...links].sort((p, q) => Number(p.over) - Number(q.over))) {
    const p = middle(a);
    const q = middle(b);
    const long = Math.hypot(q.x - p.x, q.y - p.y);
    // whole, or in dashes of 14 with gaps of 10
    const dashes = broken ? Array.from({ length: Math.ceil(long / 24) }, (_, i) => [i * 24, Math.min(i * 24 + 14, long)]) : [[0, long]];
    const line = (from: number, to: number) => g.lineBetween(p.x + ((q.x - p.x) * from) / long, p.y + ((q.y - p.y) * from) / long, p.x + ((q.x - p.x) * to) / long, p.y + ((q.y - p.y) * to) / long);
    if (!long) continue;
    g.lineStyle(over ? 6 : 4, 0x1a1a1a, over ? 0.75 : 0.5);
    for (const [from, to] of dashes) line(broken ? Math.max(0, from - 1.5) : from, broken ? Math.min(long, to + 1.5) : to);
    g.lineStyle(over ? 3 : 1.5, color(over), 0.95);
    for (const [from, to] of dashes) line(from, to);
  }

  const right = MAP_X + state.scenario.width * TILE;
  const bottom = MAP_Y + state.scenario.height * TILE;
  const taken: NameAt[] = bodyOf(middle(at).x, middle(at).y);
  const busy = [at, ...state.units.filter((u) => u.id !== unit.id)];
  for (const m of [...marks].sort((p, q) => q.stars - p.stars || Number(q.over) - Number(p.over))) {
    const { x, y } = middle(m);
    const c = color(m.over);
    if (m.onUnit) {
      // the unit itself stands out from those over it
      const self = m.x === at.x && m.y === at.y;
      g.lineStyle(self ? 8 : 4, 0x1a1a1a, 0.9).strokeRoundedRect(x - 23, y - 23, 46, 46, 7);
      g.lineStyle(self ? 5 : 2, c, 1).strokeRoundedRect(x - 23, y - 23, 46, 46, 7);
    }
    // stars on a dark bar, clear of the faces if it can be
    const w = barWidth(m.stars);
    const from = m.onUnit ? starsFrom(m, busy, state.scenario.height) : 0;
    const sy = m.onUnit ? Math.max(MAP_Y + 2, y + from) : Math.max(MAP_Y + 8, y);
    const bar = scene.add.graphics();
    if (m.off) {
      // not on the field: an arrowhead beside the stars, out over the edge of the map
      const { x: ox, y: oy } = m.off;
      const head = (from: number, len: number, half: number, fill: number) => {
        const bx = x + ox * (w / 2 + from);
        const by = sy + oy * (8 + from);
        bar.fillStyle(fill, 1).fillTriangle(bx + ox * len, by + oy * len, bx + oy * half, by + ox * half, bx - oy * half, by - ox * half);
      };
      head(0, 13, 10, 0x1a1a1a);
      head(1, 9, 6.5, c);
    }
    bar.fillStyle(0x1a1a1a, 0.95).fillRoundedRect(x - w / 2, sy - 8, w, 16, 5);
    bar.lineStyle(1, c, 1).strokeRoundedRect(x - w / 2, sy - 8, w, 16, 5);
    layer.add(bar);
    for (let i = 0; i < m.stars; i++) layer.add(scene.add.star(x + (i - (m.stars - 1) / 2) * 12, sy, 5, 2.6, 6, c));
    if (!m.names.length) continue;
    const t = scene.add
      .text(0, 0, m.names.join(', '), { ...lettering(13, 'bold'), color: SIDE_COLORS[unit.side].css })
      .setOrigin(0.5)
      .setStroke('#fff8e0', 4);
    // above the stars, or wherever nearby is clear of the other names and of the chosen unit; under stars at the feet, never over the faces;
    // and at the commander's own feet if there is no such place
    const tx = Phaser.Math.Clamp(x, MAP_X + t.width / 2 + 2, right - t.width / 2 - 2);
    const spots = (from > 0 ? [sy + 16, y + 59, y + 73] : [sy - 16, m.onUnit ? y + 31 : sy + 16, sy - 30, y + 45, y + 59, ...(m.onUnit ? [y + 10] : [])]).filter((v) => v > MAP_Y + 8 && v < bottom - 6);
    const ty = clearLine(tx, t.width, spots, taken);
    taken.push({ x: tx, y: ty, w: t.width });
    layer.add(t.setPosition(tx, ty));
  }
  return layer;
}
