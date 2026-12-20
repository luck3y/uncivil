// Stars and lines over the commanders of a selected unit.

import * as Phaser from 'phaser';
import type { GameState, Point, Unit } from '../engine/types';
import { chainOver, leaderOf, seatOf, type Command } from '../scenario/command';
import { tileX, tileY } from './draw';
import { FONT, MAP_X, MAP_Y, SIDE_COLORS, TILE } from './theme';

interface Mark extends Point {
  stars: number;
  names: string[];
  /** The selected unit or a commander over it, rather than one beside it. */
  over: boolean;
  onUnit: boolean;
}

interface Link {
  a: Point;
  b: Point;
  over: boolean;
}

/**
 * Everyone to mark for `unit`, which stands at `at`: the commanders over it, the
 * other division commanders of its corps, and whoever is under a commander
 * riding with the unit itself.
 */
function marksFor(state: GameState, unit: Unit, at: Point): { marks: Mark[]; links: Link[] } {
  const marks: Mark[] = [];
  const links: Link[] = [];
  const add = (p: Point, stars: number, name: string | null, over: boolean, onUnit: boolean) => {
    let m = marks.find((k) => k.x === p.x && k.y === p.y);
    if (!m) marks.push((m = { x: p.x, y: p.y, stars, names: [], over, onUnit }));
    m.stars = Math.max(m.stars, stars);
    m.over ||= over;
    m.onUnit ||= onUnit;
    if (name && !m.names.includes(name)) m.names.push(name);
  };
  const seat = (c: Command): { p: Point; unit?: Unit } | null => {
    const s = seatOf(state, c);
    if (!s) return null;
    if (!('id' in s)) return { p: s };
    return { p: s.id === unit.id ? at : s, unit: s };
  };
  const chain = chainOver(state, unit.id);
  const above = chain.map((c) => ({ c, s: seat(c) }));

  // up the chain, skipping anyone who is not on the field
  let last = at;
  for (const { c, s } of [...above].reverse()) {
    if (!s) continue;
    links.push({ a: last, b: s.p, over: true });
    last = s.p;
    add(s.p, c.stars, leaderOf(state, c), true, !!s.unit);
  }
  for (const { c, s } of above) {
    if (!s) continue;
    const leads = s.unit?.id === unit.id;
    if (c.stars < 4 || leads) {
      for (const d of c.under) {
        const other = chain.includes(d) ? null : seat(d);
        if (!other) continue;
        links.push({ a: s.p, b: other.p, over: false });
        add(other.p, d.stars, leaderOf(state, d), false, !!other.unit);
      }
    }
    if (leads) {
      for (const u of state.units) {
        if (u.id === unit.id || !c.units.includes(u.id)) continue;
        links.push({ a: s.p, b: u, over: false });
        add(u, 1, null, false, true);
      }
    }
  }
  if (chain.length) add(at, 1, null, true, true);
  return { marks, links };
}

const middle = (p: Point) => ({ x: tileX(p.x) + TILE / 2, y: tileY(p.y) + TILE / 2 });

/** Gold for the unit and the commanders over it, white for the rest of their command. */
export function drawChain(scene: Phaser.Scene, state: GameState, unit: Unit, at: Point): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0);
  const g = scene.add.graphics();
  layer.add(g);
  const { marks, links } = marksFor(state, unit, at);
  const color = (over: boolean) => (over ? 0xffd84a : 0xffffff);
  for (const { a, b, over } of [...links].sort((p, q) => Number(p.over) - Number(q.over))) {
    const p = middle(a);
    const q = middle(b);
    g.lineStyle(over ? 6 : 4, 0x1a1a1a, over ? 0.75 : 0.5).lineBetween(p.x, p.y, q.x, q.y);
    g.lineStyle(over ? 3 : 1.5, color(over), 0.95).lineBetween(p.x, p.y, q.x, q.y);
  }

  const right = MAP_X + state.scenario.width * TILE;
  const bottom = MAP_Y + state.scenario.height * TILE;
  const taken: Phaser.Geom.Rectangle[] = [];
  for (const m of [...marks].sort((p, q) => q.stars - p.stars || Number(q.over) - Number(p.over))) {
    const { x, y } = middle(m);
    const c = color(m.over);
    if (m.onUnit) {
      g.lineStyle(6, 0x1a1a1a, 0.9).strokeRoundedRect(x - 23, y - 23, 46, 46, 7);
      g.lineStyle(3, c, 1).strokeRoundedRect(x - 23, y - 23, 46, 46, 7);
    }
    // stars on a dark bar along the top of the unit
    const w = m.stars * 12 + 6;
    const sy = Math.max(MAP_Y + 8, m.onUnit ? y - 23 : y);
    const bar = scene.add.graphics();
    bar.fillStyle(0x1a1a1a, 0.95).fillRoundedRect(x - w / 2, sy - 8, w, 16, 5);
    bar.lineStyle(1, c, 1).strokeRoundedRect(x - w / 2, sy - 8, w, 16, 5);
    layer.add(bar);
    for (let i = 0; i < m.stars; i++) layer.add(scene.add.star(x + (i - (m.stars - 1) / 2) * 12, sy, 5, 2.6, 6, c));
    if (!m.names.length) continue;
    const t = scene.add
      .text(0, 0, m.names.join(', '), { fontFamily: FONT, fontSize: '13px', color: SIDE_COLORS[unit.side].css, fontStyle: 'bold' })
      .setOrigin(0.5)
      .setStroke('#fff8e0', 4);
    // above the stars, or wherever nearby is clear of the other names
    const tx = Phaser.Math.Clamp(x, MAP_X + t.width / 2 + 2, right - t.width / 2 - 2);
    const box = (v: number) => new Phaser.Geom.Rectangle(tx - t.width / 2, v - 7, t.width, 14);
    const spots = [sy - 16, m.onUnit ? y + 31 : sy + 16, sy - 30, y + 45].filter((v) => v > MAP_Y + 8 && v < bottom - 6);
    const ty = spots.find((v) => !taken.some((r) => Phaser.Geom.Intersects.RectangleToRectangle(r, box(v)))) ?? spots[0];
    taken.push(box(ty));
    layer.add(t.setPosition(tx, ty));
  }
  return layer;
}
