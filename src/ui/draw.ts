// Procedural drawing: every visual in the game is drawn with Phaser Graphics,
// so there are no image assets to license. Swap these out for real art later.

import * as Phaser from 'phaser';
import { displayHp, terrainAt } from '../engine/rules';
import type { GameState, Side, Terrain, Unit } from '../engine/types';
import { addSideTag, drawUnitTile, makeUnitFigure } from './figures';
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
      g.fillStyle(base, 1);
      g.fillRect(px, py, TILE, TILE);
      if (t === 'plain' || t === 'road' || t === 'rail') {
        // grass tufts, and wildflowers here and there
        g.lineStyle(1.5, C.tuft, 0.8);
        for (let i = 0; i < 5; i++) {
          const tx = px + 4 + hash(x, y, i + 40) * 36;
          const ty = py + 6 + hash(x, y, i + 60) * 34;
          g.lineBetween(tx, ty, tx - 2, ty - 4).lineBetween(tx, ty, tx + 2, ty - 4);
        }
        if (hash(x, y, 77) < 0.3) {
          [0xffffff, 0xffe066, 0xff9db0].forEach((color, i) => g.fillStyle(color, 1).fillCircle(px + 6 + hash(x, y, i + 80) * 32, py + 6 + hash(x, y, i + 90) * 32, 1.6));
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
  drawRibbon(27, C.bank);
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
          [[12, 14], [31, 12], [21, 23], [10, 32], [33, 31]].forEach(([ox, oy], i) => {
            const tx = px + ox + hash(x, y, i + 2) * 4 - 2;
            const ty = py + oy + hash(x, y, i + 9) * 4 - 2;
            g.fillStyle(0x000000, 0.18).fillEllipse(tx + 3, ty + 8, 20, 9);
            g.fillStyle(C.treeDark, 1).fillCircle(tx, ty, 9.5);
            g.fillStyle(C.tree, 1).fillCircle(tx - 0.5, ty - 1, 8);
            g.fillStyle(C.treeLight, 1).fillCircle(tx - 2.5, ty - 3.5, 4);
          });
          break;
        case 'hill':
          g.fillStyle(0x000000, 0.16).fillEllipse(cx + 2, cy + 7, TILE, TILE - 12);
          g.fillStyle(C.hillSide, 1).fillEllipse(cx, cy + 3, TILE - 2, TILE - 8);
          g.fillStyle(C.hillTop, 1).fillEllipse(cx - 1, cy - 1, TILE - 7, TILE - 16);
          g.fillStyle(C.hillCrest, 1).fillEllipse(cx - 4, cy - 6, TILE - 22, TILE - 31);
          g.lineStyle(2, C.hillEdge, 1).strokeEllipse(cx, cy + 3, TILE - 2, TILE - 8);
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
  g.lineStyle(1, C.grid, 0.09);
  for (let x = 0; x <= width; x++) g.lineBetween(tileX(x), MAP_Y, tileX(x), tileY(height));
  for (let y = 0; y <= height; y++) g.lineBetween(MAP_X, tileY(y), tileX(width), tileY(y));
  g.lineStyle(3, 0x2b2419, 1).strokeRect(MAP_X, MAP_Y, width * TILE, height * TILE);
  return g;
}

function drawHouse(g: Phaser.GameObjects.Graphics, cx: number, cy: number, s: number) {
  const w = 18 * s;
  const h = 12 * s;
  g.fillStyle(0x000000, 0.2).fillEllipse(cx + 2, cy + h / 2 + 1, w + 8, 7);
  g.lineStyle(1.5, C.houseEdge, 1).strokeRect(cx - w / 2, cy - h / 2, w, h);
  g.fillStyle(C.house, 1).fillRect(cx - w / 2, cy - h / 2, w, h);
  g.fillStyle(C.roof, 1).fillTriangle(cx - w / 2 - 2, cy - h / 2, cx + w / 2 + 2, cy - h / 2, cx, cy - h / 2 - 8 * s);
  g.fillStyle(0x8a5a34, 1).fillRect(cx - 2 * s, cy - 1 * s, 4 * s, 5 * s);
}

/** Flag on objective tiles: a plain one for the Union, swallow-tailed for the Confederates. */
export function drawObjectiveFlag(g: Phaser.GameObjects.Graphics, x: number, y: number, owner: Side, progress: number) {
  const px = tileX(x) + TILE - 16;
  const py = tileY(y) + 6;
  g.lineStyle(3, 0xd4a017, 1).strokeRect(tileX(x) + 2, tileY(y) + 2, TILE - 4, TILE - 4);
  g.lineStyle(2, 0x2b2419, 1).lineBetween(px, py, px, py + 26);
  const tail = owner === 'confederate' ? 8 : 13;
  const flag = [[1, 0], [13, 0], [tail, 4.5], [13, 9], [1, 9]].map(([dx, dy]) => new Phaser.Math.Vector2(px + dx, py + dy));
  g.fillStyle(SIDE_COLORS[owner].main, 1).fillPoints(flag, true);
  g.lineStyle(1, 0x2b2419, 1).strokePoints(flag, true);
  if (progress < 1) {
    // capture progress bar
    g.fillStyle(0x2b2419, 0.8).fillRect(tileX(x) + 4, tileY(y) + TILE - 8, TILE - 8, 5);
    g.fillStyle(0xd4a017, 1).fillRect(tileX(x) + 4, tileY(y) + TILE - 8, (TILE - 8) * (1 - progress), 5);
  }
}

/**
 * A unit counter: a tile in the side's colour and shape with a NATO-style branch symbol
 * (infantry X, cavalry slash, artillery dot) and strength when damaged.
 */
export function makeUnitCounter(scene: Phaser.Scene, u: Unit, dimIfActed = true): Phaser.GameObjects.Container {
  if (getUnitStyle() === 'modern') return makeModernUnit(scene, u, dimIfActed);
  const c = scene.add.container(centerX(u.x), centerY(u.y));
  const g = scene.add.graphics();
  drawUnitTile(g, u.side, SIDE_COLORS[u.side].main);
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
  addSideTag(scene, c, u.side);
  const hp = displayHp(u);
  if (hp < 10) {
    const t = scene.add
      .text(20, 21, String(hp), { fontFamily: FONT, fontSize: '14px', color: '#ffffff', fontStyle: 'bold' })
      .setOrigin(1, 1)
      .setStroke('#000000', 3);
    c.add(t);
  }
  if (u.acted && dimIfActed) c.setAlpha(0.65);
  return c;
}

/** Modern style: pictorial figure on a coloured base, strength badge in the corner. */
function makeModernUnit(scene: Phaser.Scene, u: Unit, dimIfActed: boolean): Phaser.GameObjects.Container {
  const c = scene.add.container(centerX(u.x), centerY(u.y));
  c.add(makeUnitFigure(scene, u.type, u.side));
  addSideTag(scene, c, u.side);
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
  if (u.acted && dimIfActed) c.setAlpha(0.65);
  return c;
}
