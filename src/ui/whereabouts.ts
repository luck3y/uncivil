// Who is talking to whom, and about where: works out what to point at on the
// map for a line of dialog, and draws the portraits and the places.

import * as Phaser from 'phaser';
import { pendingReinforcements, reinforcementEdge } from '../engine/rules';
import type { Character, DialogLine, GameState, MapLabel, Point, Scenario, Unit } from '../engine/types';
import { tileX, tileY } from './draw';
import { makePortrait } from './portraits';
import { lettering, GAME_H, MAP_X, MAP_Y, PANEL_X, SIDE_COLORS, TILE } from './theme';

export interface Place extends Point {
  name?: string;
  /** Every tile of a place bigger than one. */
  tiles?: Point[];
}

/** Where a commander is: with units on the map, or at a spot that may lie beyond its edge. */
export interface Whereabouts {
  units: Unit[];
  spot: Point | null;
}

const bare = (label: string) => label.replace(/^to /, '');

/** The ground that a label names. Its (x, y) is the tile nearest the middle. */
export function placeOf(scenario: Scenario, l: MapLabel): Place {
  const name = bare(l.text);
  const tiles: Point[] = [];
  for (const [x0, y0, x1, y1, of] of l.area ?? []) {
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        if ((!of || of.includes(scenario.map[y][x])) && !tiles.some((t) => t.x === x && t.y === y)) tiles.push({ x, y });
      }
    }
  }
  if (!tiles.length) return { x: l.x, y: l.y, name };
  const cx = tiles.reduce((sum, t) => sum + t.x, 0) / tiles.length;
  const cy = tiles.reduce((sum, t) => sum + t.y, 0) / tiles.length;
  const middle = tiles.reduce((a, b) => (Math.hypot(b.x - cx, b.y - cy) < Math.hypot(a.x - cx, a.y - cy) ? b : a));
  return tiles.length > 1 ? { ...middle, name, tiles } : { ...middle, name };
}

/** The places a line talks about: the ones written into it, and any map label it names. */
export function placesIn(state: GameState, line: DialogLine): Place[] {
  const { labels } = state.scenario;
  const found: Place[] = [];
  const add = (p: Place) => {
    if (!found.some((f) => f.x === p.x && f.y === p.y && f.name === p.name)) found.push(p);
  };
  for (const p of line.places ?? []) {
    if (typeof p !== 'string') add(p);
    else {
      const l = labels.find((k) => k.text === p);
      if (l) add(placeOf(state.scenario, l));
    }
  }
  // longest names first, so that "Chattanooga Creek" is not also "Chattanooga"
  let rest = line.text.replace(/Army of the \w+/g, '');
  const names = labels.flatMap((l) => [bare(l.text), ...(l.aka ?? [])].map((name) => ({ name, l }))).sort((a, b) => b.name.length - a.name.length);
  for (const { name, l } of names) {
    const re = new RegExp(`\\b${name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
    if (!re.test(rest)) continue;
    rest = rest.replace(re, ' ');
    add(placeOf(state.scenario, l));
  }
  return found;
}

/** Who a line is spoken to: whoever it names, or else the other side of the exchange. */
export function listenerOf(line: DialogLine, before: DialogLine | null, after: DialogLine | undefined, who: (id: string) => Character): Character | null {
  if (line.to !== undefined) return line.to ? who(line.to) : null;
  const me = who(line.speaker);
  if (me.side === 'neutral') return null;
  const other = [before, after].find((l) => l && l.speaker !== line.speaker && who(l.speaker).side === me.side);
  return other ? who(other.speaker) : null;
}

/** `from` overrides where the commander is; `lastSeen` remembers units that are gone. */
export function whereabouts(state: GameState, ch: Character, lastSeen: Map<string, Point>, from?: Point): Whereabouts {
  if (from) return { units: [], spot: from };
  const units = state.units.filter((u) => ch.units?.includes(u.id));
  if (units.length) return { units, spot: null };
  if (typeof ch.at === 'string') {
    const u = state.units.find((k) => k.id === ch.at);
    return { units: [], spot: u ?? lastSeen.get(ch.at) ?? null };
  }
  if (ch.at) return { units: [], spot: ch.at };
  // still on the road: beyond the edge that the next of their units will come from
  if (ch.side !== 'neutral' && pendingReinforcements(state, ch.side)) {
    const { width, height, reinforcements } = state.scenario;
    for (const r of [...reinforcements].sort((a, b) => a.turn - b.turn)) {
      const u = r.units.find((k) => ch.units?.includes(k.id) && !lastSeen.has(k.id));
      if (!u) continue;
      const edge = reinforcementEdge(state.scenario, r, u);
      return { units: [], spot: { x: edge === 'west' ? -3 : edge === 'east' ? width + 2 : u.x, y: edge === 'north' ? -3 : edge === 'south' ? height + 2 : u.y } };
    }
  }
  const gone = ch.units?.map((id) => lastSeen.get(id)).find((p) => p);
  return { units: [], spot: gone ?? null };
}

/** The surname, or the full name if somebody else in the battle shares it. */
function shortName(state: GameState, ch: Character): string {
  const last = (n: string) => n.split(' ').at(-1)!;
  return state.scenario.characters.some((c) => c.id !== ch.id && last(c.name) === last(ch.name)) ? ch.name : last(ch.name);
}

const PW = 46;
const PH = 58;
/** Room around a portrait for its arrow and name. */
const GAP = 26;

export interface Marker {
  ch: Character;
  spot: Point;
  speaking: boolean;
}

/**
 * Small portraits with an arrow toward where each commander is. `keepOut` is the
 * dialog box. A portrait stands just above a spot on the map, or at the edge
 * nearest to one beyond it.
 */
export function drawMarkers(scene: Phaser.Scene, state: GameState, markers: Marker[], keepOut: { y: number; h: number }): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0);
  const left = MAP_X;
  const right = MAP_X + state.scenario.width * TILE;
  let top = MAP_Y;
  let bottom = MAP_Y + state.scenario.height * TILE;
  if (keepOut.y - top < bottom - keepOut.y - keepOut.h) top = keepOut.y + keepOut.h;
  else bottom = keepOut.y;
  const drawn: Point[] = [];
  for (const { ch, spot, speaking } of markers) {
    const tx = tileX(spot.x) + TILE / 2;
    const ty = tileY(spot.y) + TILE / 2;
    const inside = tx > left && tx < right && ty > MAP_Y && ty < MAP_Y + state.scenario.height * TILE;
    const clampX = (x: number) => Phaser.Math.Clamp(x, left + PW / 2 + GAP, right - PW / 2 - GAP);
    let x = clampX(tx);
    let y = Phaser.Math.Clamp(inside ? ty - PH / 2 - GAP - 6 : ty, top + PH / 2 + GAP, bottom - PH / 2 - GAP);
    if (!inside) {
      // slide along the edge to a stretch without units, if there is one nearby
      const clear = (px: number, py: number) => !state.units.some((u) => Math.abs(tileX(u.x) + TILE / 2 - px) < PW / 2 + TILE / 2 + 6 && Math.abs(tileY(u.y) + TILE / 2 - py) < PH / 2 + TILE / 2 + 6);
      const alongY = tx < left || tx > right;
      const free = [0, 1, -1, 2, -2, 3, -3, 4, -4]
        .map((i) => ({ x: alongY ? x : clampX(x + i * TILE), y: alongY ? Phaser.Math.Clamp(y + i * TILE, top + PH / 2 + GAP, bottom - PH / 2 - GAP) : y }))
        .find((c) => clear(c.x, c.y));
      if (free) ({ x, y } = free);
    }
    for (const p of drawn) if (Math.abs(p.x - x) < PW + 2 * GAP && Math.abs(p.y - y) < PH + 2 * GAP) x = clampX(p.x + (p.x > (left + right) / 2 ? -1 : 1) * (PW + 2 * GAP));
    drawn.push({ x, y });

    const trim = speaking ? 0xffd84a : 0xffffff;
    const g = scene.add.graphics();
    // an arrowhead on the rim of the portrait, toward the spot
    const a = Math.atan2(ty - y, tx - x);
    const reach = Math.min((PW / 2 + 5) / Math.max(0.001, Math.abs(Math.cos(a))), (PH / 2 + 5) / Math.max(0.001, Math.abs(Math.sin(a))));
    const head = (len: number, half: number, color: number) => {
      const bx = x + Math.cos(a) * reach;
      const by = y + Math.sin(a) * reach;
      g.fillStyle(color, 1).fillTriangle(bx + Math.cos(a) * len, by + Math.sin(a) * len, bx - Math.sin(a) * half, by + Math.cos(a) * half, bx + Math.sin(a) * half, by - Math.cos(a) * half);
    };
    head(inside ? 17 : 23, inside ? 13 : 18, 0x1a1a1a);
    g.fillStyle(0x1a1a1a, 1).fillRoundedRect(x - PW / 2 - 6, y - PH / 2 - 6, PW + 12, PH + 12, 8);
    g.fillStyle(trim, 1).fillRoundedRect(x - PW / 2 - 4, y - PH / 2 - 4, PW + 8, PH + 8, 6);
    head(inside ? 13 : 18, inside ? 9 : 13, trim);
    layer.add(g);
    layer.add(makePortrait(scene, ch, x, y, PH));
    // the name goes on the side away from the arrow
    const above = Math.sin(a) > 0.7;
    const side = ch.side === 'neutral' ? '#ffffff' : SIDE_COLORS[ch.side].css;
    const name = scene.add
      .text(x, above ? y - PH / 2 - 7 : y + PH / 2 + 7, shortName(state, ch), { ...lettering(12, 'bold'), color: side })
      .setOrigin(0.5, above ? 1 : 0)
      .setStroke('#fff8e0', 4);
    name.setX(Phaser.Math.Clamp(x, left + name.width / 2 + 2, right - name.width / 2 - 2));
    layer.add(name);
  }
  return layer;
}

/** Outline units: gold for the speaker, white and thinner for whoever is listening. */
export function drawUnitOutlines(g: Phaser.GameObjects.Graphics, units: Unit[], speaking: boolean) {
  for (const u of units) {
    const x = tileX(u.x) - 1;
    const y = tileY(u.y) - 1;
    g.lineStyle(speaking ? 7 : 6, 0x2b2419, 0.9).strokeRoundedRect(x, y, TILE + 2, TILE + 2, 7);
    g.lineStyle(speaking ? 4 : 2.5, speaking ? 0xffd84a : 0xffffff, 1).strokeRoundedRect(x, y, TILE + 2, TILE + 2, 7);
  }
}

/** A name tag over each place, and a target ring, or an outline around all of a bigger place. */
export function drawPlaces(scene: Phaser.Scene, places: Place[]): Phaser.GameObjects.Container {
  const layer = scene.add.container(0, 0);
  const g = scene.add.graphics();
  layer.add(g);
  const tags: Phaser.Geom.Rectangle[] = [];
  for (const p of places) {
    const { tiles } = p;
    const x = tileX(p.x) + TILE / 2;
    let y = Phaser.Math.Clamp(tileY(p.y) + TILE / 2, MAP_Y + 34, GAME_H - 44);
    if (tiles) {
      const has = (tx: number, ty: number) => tiles.some((t) => t.x === tx && t.y === ty);
      g.fillStyle(0xff8a1f, 0.35);
      for (const t of tiles) g.fillRect(tileX(t.x), tileY(t.y), TILE, TILE);
      for (const [width, color] of [[9, 0x1a1a1a], [4.5, 0xff8a1f]]) {
        g.fillStyle(color, 1);
        const r = width / 2;
        for (const t of tiles) {
          const l = tileX(t.x);
          const u = tileY(t.y);
          if (!has(t.x, t.y - 1)) g.fillRect(l - r, u - r, TILE + width, width);
          if (!has(t.x, t.y + 1)) g.fillRect(l - r, u + TILE - r, TILE + width, width);
          if (!has(t.x - 1, t.y)) g.fillRect(l - r, u - r, width, TILE + width);
          if (!has(t.x + 1, t.y)) g.fillRect(l + TILE - r, u - r, width, TILE + width);
        }
      }
      // the name goes above, as close to the middle as it can
      let top = p.y;
      while (has(p.x, top - 1)) top--;
      y = tileY(top) + TILE / 2;
    } else {
      g.fillStyle(0xff8a1f, 0.35).fillCircle(x, y, 29);
      g.lineStyle(8, 0x1a1a1a, 0.9).strokeCircle(x, y, 30);
      g.lineStyle(4.5, 0xff8a1f, 1).strokeCircle(x, y, 30);
      g.lineStyle(1.5, 0xffffff, 1).strokeCircle(x, y, 33.5);
    }
    if (!p.name) continue;
    const t = scene.add.text(x, y - 45 < MAP_Y + 8 ? y + 45 : y - 45, p.name, { ...lettering(15, 'bold'), color: '#ffffff' }).setOrigin(0.5).setStroke('#1a1a1a', 5);
    t.setX(Phaser.Math.Clamp(x, MAP_X + t.width / 2 + 3, PANEL_X - 12 - t.width / 2 - 3));
    // two places side by side: raise the second name above the first
    while (tags.some((r) => Phaser.Geom.Rectangle.Overlaps(r, t.getBounds())) && t.y > MAP_Y + 30) t.y -= 22;
    tags.push(t.getBounds());
    layer.add(t);
  }
  return layer;
}
