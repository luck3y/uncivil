// Procedural drawing: every visual in the game is drawn with Phaser Graphics,
// so there are no image assets to license. Swap these out for real art later.

import * as Phaser from 'phaser';
import { displayHp, terrainAt } from '../engine/rules';
import type { Character, GameState, Terrain, Unit } from '../engine/types';
import { makeUnitFigure } from './figures';
import { getUnitStyle } from './settings';
import { FONT, MAP_X, MAP_Y, SIDE_COLORS, TERRAIN_COLORS as C, TILE } from './theme';

/** Deterministic pseudo-random number in [0,1) for a tile, so decoration is stable. */
function hash(x: number, y: number, n = 0): number {
  let h = (x * 374761393 + y * 668265263 + n * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export const tileX = (x: number) => MAP_X + x * TILE;
export const tileY = (y: number) => MAP_Y + y * TILE;
export const centerX = (x: number) => tileX(x) + TILE / 2;
export const centerY = (y: number) => tileY(y) + TILE / 2;

const isRoadLike = (t: Terrain) => t === 'road' || t === 'bridge' || t === 'house' || t === 'town' || t === 'objective' || t === 'ford';
const isWater = (t: Terrain) => t === 'river' || t === 'ford' || t === 'bridge';

export function drawTerrain(scene: Phaser.Scene, state: GameState): Phaser.GameObjects.Graphics {
  const g = scene.add.graphics();
  const { width, height } = state.scenario;
  const at = (x: number, y: number): Terrain | null =>
    x >= 0 && y >= 0 && x < width && y < height ? terrainAt(state, x, y) : null;

  // 1. Ground
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const t = at(x, y)!;
      const px = tileX(x);
      const py = tileY(y);
      let base: number = hash(x, y) < 0.5 ? C.plain : C.plainAlt;
      if (t === 'woods') base = C.woods;
      if (t === 'hill') base = C.hill;
      if (isWater(t)) base = C.bank;
      g.fillStyle(base, 1);
      g.fillRect(px, py, TILE, TILE);
      if (t === 'plain' || t === 'road' || t === 'rail') {
        // crop rows / grass ticks
        g.lineStyle(1, 0x8f8748, 0.35);
        const rows = hash(x, y, 1) < 0.5;
        for (let i = 0; i < 4; i++) {
          const o = 6 + i * 10;
          if (rows) g.lineBetween(px + 3, py + o, px + TILE - 3, py + o);
          else g.lineBetween(px + o, py + 3, px + o, py + TILE - 3);
        }
      }
    }
  }

  // 2. River: a thick ribbon through the centres of all water tiles, row by row.
  const water: { x: number; y: number }[] = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) if (isWater(at(x, y)!)) water.push({ x, y });
  water.sort((a, b) => a.y - b.y || a.x - b.x);
  const drawRibbon = (w: number, color: number) => {
    g.lineStyle(w, color, 1);
    for (let i = 0; i < water.length - 1; i++) {
      const a = water[i];
      const b = water[i + 1];
      if (Math.abs(a.x - b.x) <= 1 && Math.abs(a.y - b.y) <= 1) {
        g.lineBetween(centerX(a.x), centerY(a.y), centerX(b.x), centerY(b.y));
      }
    }
    // extend to map edges
    const first = water[0];
    const last = water[water.length - 1];
    if (first) g.lineBetween(centerX(first.x), centerY(first.y), centerX(first.x), tileY(first.y));
    if (last) g.lineBetween(centerX(last.x), centerY(last.y), centerX(last.x), tileY(last.y) + TILE);
    for (const p of water) g.fillStyle(color, 1).fillCircle(centerX(p.x), centerY(p.y), w / 2);
  };
  drawRibbon(26, 0x6f6a3e);
  drawRibbon(20, C.river);
  drawRibbon(6, C.riverLight);

  // 3. Roads and rail
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const t = at(x, y)!;
      const cx = centerX(x);
      const cy = centerY(y);
      if (isRoadLike(t) && t !== 'ford') {
        for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
          const n = at(x + dx, y + dy);
          if (n && isRoadLike(n) && n !== 'ford') {
            g.lineStyle(9, C.roadEdge, 1).lineBetween(cx, cy, centerX(x + dx), centerY(y + dy));
            g.lineStyle(6, C.road, 1).lineBetween(cx, cy, centerX(x + dx), centerY(y + dy));
          }
        }
      }
      if (t === 'rail' || t === 'objective') {
        for (const [dx, dy] of [[1, 0], [0, 1]] as const) {
          const n = at(x + dx, y + dy);
          if (n === 'rail' || (t === 'rail' && n === 'objective')) {
            const x2 = centerX(x + dx);
            const y2 = centerY(y + dy);
            g.lineStyle(2, C.rail, 1);
            for (let i = 0; i <= 4; i++) {
              const ix = cx + ((x2 - cx) * i) / 4;
              const iy = cy + ((y2 - cy) * i) / 4;
              if (dx) g.lineBetween(ix, iy - 5, ix, iy + 5);
              else g.lineBetween(ix - 5, iy, ix + 5, iy);
            }
            g.lineStyle(2, 0x2a2018, 1);
            if (dx) {
              g.lineBetween(cx, cy - 3, x2, y2 - 3);
              g.lineBetween(cx, cy + 3, x2, y2 + 3);
            } else {
              g.lineBetween(cx - 3, cy, x2 - 3, y2);
              g.lineBetween(cx + 3, cy, x2 + 3, y2);
            }
          }
        }
      }
    }
  }

  // 4. Features
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const t = at(x, y)!;
      const px = tileX(x);
      const py = tileY(y);
      const cx = centerX(x);
      const cy = centerY(y);
      switch (t) {
        case 'woods':
          for (let i = 0; i < 5; i++) {
            const tx = px + 8 + hash(x, y, i + 2) * (TILE - 16);
            const ty = py + 8 + hash(x, y, i + 9) * (TILE - 16);
            const r = 6 + hash(x, y, i + 20) * 4;
            g.fillStyle(C.woodsDark, 1).fillCircle(tx + 1, ty + 2, r);
            g.fillStyle(0x6f8f45, 1).fillCircle(tx, ty, r - 1);
          }
          break;
        case 'hill':
          g.lineStyle(1.5, C.hillLine, 0.9);
          g.strokeEllipse(cx, cy + 2, TILE - 6, TILE - 14);
          g.strokeEllipse(cx, cy + 1, TILE - 18, TILE - 24);
          g.fillStyle(C.hillLine, 0.5).fillEllipse(cx, cy, 8, 5);
          break;
        case 'ford':
          g.fillStyle(0xcfc6a0, 1);
          for (let i = 0; i < 5; i++) g.fillCircle(px + 8 + i * 7, cy + (i % 2 ? 4 : -4), 3);
          break;
        case 'bridge':
          g.fillStyle(0x7a7468, 1).fillRect(px + 2, cy - 8, TILE - 4, 16);
          g.lineStyle(2, 0x4f4a40, 1).strokeRect(px + 2, cy - 8, TILE - 4, 16);
          g.lineStyle(1, 0x5f594d, 1);
          for (let i = 1; i < 5; i++) g.lineBetween(px + 2 + i * 8, cy - 8, px + 2 + i * 8, cy + 8);
          break;
        case 'house':
          drawHouse(g, cx, cy + 3, 1);
          break;
        case 'town':
          drawHouse(g, cx - 9, cy + 6, 0.8);
          drawHouse(g, cx + 9, cy + 8, 0.7);
          // church with steeple
          g.fillStyle(0xe8e0cc, 1).fillRect(cx - 5, cy - 12, 10, 14);
          g.fillStyle(C.roof, 1).fillTriangle(cx - 7, cy - 12, cx + 7, cy - 12, cx, cy - 20);
          break;
        case 'objective':
          drawHouse(g, cx - 6, cy + 6, 0.9);
          break;
      }
    }
  }

  // 5. Grid
  g.lineStyle(1, C.grid, 0.12);
  for (let x = 0; x <= width; x++) g.lineBetween(tileX(x), MAP_Y, tileX(x), tileY(height));
  for (let y = 0; y <= height; y++) g.lineBetween(MAP_X, tileY(y), tileX(width), tileY(y));
  g.lineStyle(3, 0x2b2419, 1).strokeRect(MAP_X, MAP_Y, width * TILE, height * TILE);
  return g;
}

function drawHouse(g: Phaser.GameObjects.Graphics, cx: number, cy: number, s: number) {
  const w = 18 * s;
  const h = 12 * s;
  g.fillStyle(C.house, 1).fillRect(cx - w / 2, cy - h / 2, w, h);
  g.fillStyle(C.roof, 1).fillTriangle(cx - w / 2 - 2, cy - h / 2, cx + w / 2 + 2, cy - h / 2, cx, cy - h / 2 - 8 * s);
  g.fillStyle(0xf2d98c, 1).fillRect(cx - 2 * s, cy - 1 * s, 4 * s, 5 * s);
}

/** Flag drawn on objective tiles, recoloured when ownership or capture changes. */
export function drawObjectiveFlag(g: Phaser.GameObjects.Graphics, x: number, y: number, ownerColor: number, progress: number) {
  const px = tileX(x) + TILE - 16;
  const py = tileY(y) + 6;
  g.lineStyle(3, 0xd4a017, 1).strokeRect(tileX(x) + 2, tileY(y) + 2, TILE - 4, TILE - 4);
  g.lineStyle(2, 0x2b2419, 1).lineBetween(px, py, px, py + 26);
  g.fillStyle(ownerColor, 1).fillRect(px + 1, py, 12, 8);
  g.lineStyle(1, 0x2b2419, 1).strokeRect(px + 1, py, 12, 8);
  if (progress < 1) {
    // capture progress bar
    g.fillStyle(0x2b2419, 0.8).fillRect(tileX(x) + 4, tileY(y) + TILE - 8, TILE - 8, 5);
    g.fillStyle(0xd4a017, 1).fillRect(tileX(x) + 4, tileY(y) + TILE - 8, (TILE - 8) * (1 - progress), 5);
  }
}

/**
 * A unit counter: side-coloured block with a NATO-style branch symbol
 * (infantry X, cavalry slash, artillery dot) and strength when damaged.
 */
export function makeUnitCounter(scene: Phaser.Scene, u: Unit, dimIfActed = true): Phaser.GameObjects.Container {
  if (getUnitStyle() === 'modern') return makeModernUnit(scene, u, dimIfActed);
  const col = SIDE_COLORS[u.side];
  const c = scene.add.container(centerX(u.x), centerY(u.y));
  const g = scene.add.graphics();
  const w = 36;
  const h = 30;
  g.fillStyle(0x000000, 0.35).fillRoundedRect(-w / 2 + 2, -h / 2 + 3, w, h, 4);
  g.fillStyle(col.main, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 4);
  g.lineStyle(2, col.dark, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 4);
  g.fillStyle(col.trim, 1).fillRect(-w / 2 + 2, -h / 2 + 2, w - 4, 3);
  // symbol frame
  const fx = -11;
  const fy = -7;
  const fw = 22;
  const fh = 15;
  g.fillStyle(0xf4eedc, 1).fillRect(fx, fy, fw, fh);
  g.lineStyle(1.5, 0x1a1a1a, 1).strokeRect(fx, fy, fw, fh);
  if (u.type === 'infantry') {
    g.lineBetween(fx, fy, fx + fw, fy + fh);
    g.lineBetween(fx + fw, fy, fx, fy + fh);
  } else if (u.type === 'cavalry') {
    g.lineBetween(fx, fy + fh, fx + fw, fy);
  } else {
    g.fillStyle(0x1a1a1a, 1).fillCircle(fx + fw / 2, fy + fh / 2, 4);
  }
  c.add(g);
  const hp = displayHp(u);
  if (hp < 10) {
    const t = scene.add
      .text(w / 2 - 2, h / 2 - 1, String(hp), { fontFamily: FONT, fontSize: '14px', color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(1, 1)
      .setStroke('#000000', 3);
    c.add(t);
  }
  if (u.acted && dimIfActed) c.setAlpha(0.5);
  return c;
}

/** Modern style: pictorial figure on a coloured base, strength badge in the corner. */
function makeModernUnit(scene: Phaser.Scene, u: Unit, dimIfActed: boolean): Phaser.GameObjects.Container {
  const c = scene.add.container(centerX(u.x), centerY(u.y));
  c.add(makeUnitFigure(scene, u.type, u.side));
  const hp = displayHp(u);
  if (hp < 10) {
    const b = scene.add.graphics();
    b.fillStyle(0x1a1a1a, 0.85).fillRoundedRect(8, 6, 13, 15, 3);
    b.lineStyle(1, 0xffffff, 0.7).strokeRoundedRect(8, 6, 13, 15, 3);
    c.add(b);
    c.add(
      scene.add
        .text(14.5, 13.5, String(hp), { fontFamily: FONT, fontSize: '13px', color: '#ffffff', fontStyle: 'bold' })
        .setOrigin(0.5),
    );
  }
  if (u.acted && dimIfActed) c.setAlpha(0.5);
  return c;
}

/** A simple bust portrait: background in side colour, silhouette, kepi and initials. */
export function makePortrait(scene: Phaser.Scene, ch: Character, x: number, y: number, size: number): Phaser.GameObjects.Container {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const side = ch.side === 'neutral' ? null : SIDE_COLORS[ch.side];
  const bg = side ? side.light : 0xcbbd93;
  const coat = side ? side.main : 0x6b5e45;
  const r = size / 2;
  g.fillStyle(bg, 1).fillCircle(0, 0, r);
  if (side) {
    // shoulders & head
    g.fillStyle(coat, 1).fillEllipse(0, r * 0.75, r * 1.6, r * 1.0);
    g.fillStyle(0xd9b38c, 1).fillCircle(0, -r * 0.08, r * 0.34);
    // beard (most officers of the day had one)
    const bearded = hash(ch.name.length, ch.id.charCodeAt(0)) < 0.7;
    if (bearded) g.fillStyle(0x5a4030, 1).fillEllipse(0, r * 0.12, r * 0.5, r * 0.32);
    // kepi
    g.fillStyle(coat, 1).fillRect(-r * 0.3, -r * 0.62, r * 0.6, r * 0.28);
    g.fillStyle(0x1a1a1a, 1).fillRect(-r * 0.36, -r * 0.36, r * 0.6, r * 0.07);
    // buttons
    g.fillStyle(0xd4a017, 1).fillCircle(0, r * 0.5, 2).fillCircle(0, r * 0.7, 2);
  } else {
    // narrator: a dated page
    g.fillStyle(0xf4eedc, 1).fillRect(-r * 0.5, -r * 0.6, r, r * 1.2);
    g.lineStyle(1, 0x8b7d5a, 1);
    for (let i = 0; i < 5; i++) g.lineBetween(-r * 0.38, -r * 0.4 + i * r * 0.2, r * 0.38, -r * 0.4 + i * r * 0.2);
  }
  g.lineStyle(3, 0x2b2419, 1).strokeCircle(0, 0, r);
  c.add(g);
  if (side) {
    const initials = ch.name
      .replace(/\./g, '')
      .split(' ')
      .filter((p) => p.length > 0)
      .map((p) => p[0])
      .join('')
      .slice(0, 3);
    const badge = scene.add
      .text(r * 0.62, r * 0.62, initials, { fontFamily: FONT, fontSize: `${Math.round(size / 7)}px`, color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(0.5)
      .setStroke('#000000', 3);
    c.add(badge);
  }
  return c;
}
