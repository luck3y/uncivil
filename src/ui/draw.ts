// Draws what is on the map: counters, flags and arrows. The ground itself is in mapart.ts.

import * as Phaser from 'phaser';
import { displayHp, type Arrival } from '../engine/rules';
import type { GameState, Side, Unit } from '../engine/types';
import { makeCorpsFlag } from './corps';
import { barsOf } from './digits';
import { turnGray } from './gray';
import { addSideTag, counterImage, drawUnitTile, makeUnitFigure } from './figures';
import { addMap } from './mapart';
import { getUnitStyle } from './settings';
import { lettering, MAP_X, MAP_Y, SIDE_COLORS, TILE } from './theme';

export const tileX = (x: number) => MAP_X + x * TILE;
export const tileY = (y: number) => MAP_Y + y * TILE;
export const centerX = (x: number) => tileX(x) + TILE / 2;
export const centerY = (y: number) => tileY(y) + TILE / 2;

/** The painted map with a faint grid. */
export function drawTerrain(scene: Phaser.Scene, state: GameState): Phaser.GameObjects.Container {
  const { width, height } = state.scenario;
  const g = scene.add.graphics();
  g.lineStyle(1, 0x000000, 0.09);
  for (let x = 0; x <= width; x++) g.lineBetween(tileX(x), MAP_Y, tileX(x), tileY(height));
  for (let y = 0; y <= height; y++) g.lineBetween(MAP_X, tileY(y), tileX(width), tileY(y));
  g.lineStyle(3, 0x101c44, 1).strokeRect(MAP_X, MAP_Y, width * TILE, height * TILE);
  return scene.add.container(0, 0, [addMap(scene, state), g]);
}

/** The box around an objective, in the color of the side that holds it: both flags are red, white and blue. Gold if nobody does. */
export function drawObjectiveBox(g: Phaser.GameObjects.Graphics, x: number, y: number, owner: Side | null) {
  g.lineStyle(6, 0xfff8e0, 1).strokeRect(tileX(x) + 3, tileY(y) + 3, TILE - 6, TILE - 6);
  g.lineStyle(4, owner ? SIDE_COLORS[owner].main : 0xf0a818, 1).strokeRect(tileX(x) + 3, tileY(y) + 3, TILE - 6, TILE - 6);
}

/**
 * An objective: a box around its tile in its owner's color, and beside it a flagpole with its owner's flag. The flag slides down the
 * pole as the enemy takes the place (`height` 1 at the top, 0 at the foot). `right` is the side of the tile it stands on.
 */
export function drawObjectiveFlag(g: Phaser.GameObjects.Graphics, x: number, y: number, owner: Side | null, height: number, right: boolean) {
  drawObjectiveBox(g, x, y, owner);
  const way = right ? 1 : -1;
  const px = right ? tileX(x) + TILE + 5 : tileX(x) - 5;
  const foot = tileY(y) + TILE - 2;
  const top = tileY(y) - (y > 0 ? 14 : 0);
  // the pole, on a small mound, with a gold ball on top
  g.fillStyle(0x2b2419, 1).fillRect(px - 5, foot - 3, 10, 4).fillRect(px - 2.5, top, 5, foot - top);
  g.fillStyle(0xe8dcb8, 1).fillRect(px - 1, top + 1, 2, foot - top - 4);
  g.fillStyle(0x2b2419, 1).fillCircle(px, top - 1, 4).fillStyle(0xf0b92c, 1).fillCircle(px, top - 1, 2.8);
  if (!owner) return; // a bare pole
  const W = 25;
  const H = 15;
  const fy = top + 5 + (foot - 5 - H - (top + 5)) * (1 - Phaser.Math.Clamp(height, 0, 1));
  const tail = owner === 'confederate' ? W - 7 : W;
  const flag = [[2, 0], [W, 0], [tail, H / 2], [W, H], [2, H]].map(([dx, dy]) => new Phaser.Math.Vector2(px + way * dx, fy + dy));
  g.fillStyle(SIDE_COLORS[owner].main, 1).fillPoints(flag, true);
  g.fillStyle(SIDE_COLORS[owner].trim, 1);
  if (owner === 'union') g.fillPoints(starPoints(px + (way * (W + 2)) / 2, fy + H / 2 + 0.5, 5), true);
  else g.fillRect(Math.min(px + way * 4, px + way * 17), fy + H / 2 - 1.5, 13, 3);
  g.lineStyle(2, 0x2b2419, 1).strokePoints(flag, true);
}

/**
 * A unit counter: a tile in the side's colour and shape with a NATO-style branch symbol
 * (infantry X, cavalry slash, artillery dot) and strength when damaged.
 */
/** A see-through counter with a dashed outline, for a unit that has not arrived yet. */
export function makeGhostUnit(scene: Phaser.Scene, u: Unit): Phaser.GameObjects.Container {
  const c = scene.add.container(centerX(u.x), centerY(u.y));
  c.add(makeUnitCounter(scene, u).setPosition(0, 0).setAlpha(0.75));
  const g = scene.add.graphics();
  for (const [width, color] of [[5, 0x1a1a1a], [2.5, 0xffffff]]) {
    g.lineStyle(width, color, 1);
    if (u.side === 'union') {
      const r = 21;
      for (const d of [-21, -6.5, 8]) {
        g.lineBetween(d, -r, d + 13 * 0.7, -r).lineBetween(-d, r, -d - 13 * 0.7, r);
        g.lineBetween(r, d, r, d + 13 * 0.7).lineBetween(-r, -d, -r, -d - 13 * 0.7);
      }
    } else {
      for (let i = 0; i < 12; i++) g.beginPath().arc(0, 0, 21.5, (i * Math.PI) / 6, ((i + 0.6) * Math.PI) / 6).strokePath();
    }
  }
  c.add(g);
  return c;
}

/** An arrow at the map's edge for reinforcements: turns to go, in the side's shape, colour and letter. Gold when they are due next. */
export function makeArrivalArrow(scene: Phaser.Scene, x: number, y: number, a: Arrival): Phaser.GameObjects.Container {
  const c = scene.add.container(centerX(x), centerY(y));
  const g = scene.add.graphics();
  const [dx, dy] = { north: [0, 1], south: [0, -1], west: [1, 0], east: [-1, 0] }[a.edge];
  // the body sits against the edge and the head points into the map
  const bx = -dx * 6;
  const by = -dy * 6;
  const shape = (grow: number, color: number) => {
    const r = 14 + grow;
    const tip = 24 + grow * 1.6;
    const half = 12 + grow * 1.6;
    g.fillStyle(color, 1);
    g.fillTriangle(bx + dx * tip, by + dy * tip, bx + dx * 8 - dy * half, by + dy * 8 - dx * half, bx + dx * 8 + dy * half, by + dy * 8 + dx * half);
    if (a.side === 'union') g.fillRoundedRect(bx - r, by - r, r * 2, r * 2, 5);
    else g.fillCircle(bx, by, r);
  };
  shape(3.5, 0x1a1a1a);
  shape(2, a.turns <= 1 ? 0xffd84a : 0xffffff);
  shape(0, SIDE_COLORS[a.side].main);
  c.add(g);
  c.add(scene.add.text(bx, by, a.turns ? String(a.turns) : 'now', { ...lettering(a.turns ? 20 : 15, 'bold'), color: '#ffffff' }).setOrigin(0.5).setStroke('#1a1a1a', 3));
  addSideTag(scene, c, a.side);
  return c;
}

/** The corps a unit belongs to, flagged in the upper right corner of its tile while the player has that corps listed. */
export type CorpsMark = { color: number; mark: string };

/**
 * A unit on the map in the chosen style. `grayIfActed` takes its colors once it has acted; `ready` puts a gold ! on its
 * upper left corner while it waits for orders. `stars`: its veteran stars, along the bottom.
 * `volleys`: what it has left under the Ammunition rule, marked once it is down to its last.
 * `spent`: it has fired back this turn and cannot again (the One reprisal rule). `firm`: it fires back at everyone all the same.
 */
export function makeUnitCounter(scene: Phaser.Scene, u: Unit, grayIfActed = true, corps?: CorpsMark, ready = false, stars = 0, key = false, spent = false, firm = false, volleys: number | null = null): Phaser.GameObjects.Container {
  const c = getUnitStyle() === 'traditional' ? makeTraditionalUnit(scene, u, grayIfActed) : makeModernUnit(scene, u, grayIfActed);
  if (u.stunned || u.shaken) {
    // dazed: three small stars over its head
    const g = scene.add.graphics();
    for (const [x, y] of [[-9, -19], [0, -23], [9, -19]]) g.fillStyle(0x1a1a1a, 1).fillRect(x - 4, y - 2, 8, 4).fillRect(x - 2, y - 4, 4, 8).fillStyle(0xfff2a8, 1).fillRect(x - 3, y - 1, 6, 2).fillRect(x - 1, y - 3, 2, 6);
    c.add(g);
  }
  if (key) {
    // the objective is about this one: a gold star beside its head, and lower while the flag of its corps is in that corner
    const g = scene.add.graphics({ x: 18, y: -19 }).setName(STAR);
    g.fillStyle(0x1a1a1a, 1).fillPoints(starPoints(0, 0, 10.5), true);
    g.fillStyle(0xffd23c, 1).fillPoints(starPoints(0, 0, 7), true);
    c.add(g);
  }
  if (u.guard) {
    // a G in a box where the ! would be: on guard, and in no need of an order
    const g = scene.add.graphics();
    g.fillStyle(0x1a1a1a, 1).fillRoundedRect(-23, -24, 14, 16, 2);
    g.fillStyle(0xfff8e0, 1).fillRect(-20, -22, 8, 2).fillRect(-20, -22, 2, 12).fillRect(-20, -12, 8, 2).fillRect(-14, -16, 2, 6).fillRect(-16, -16, 4, 2);
    c.add(g);
  }
  if (ready && !u.acted) {
    // a gold ! on the upper left corner of its tile, mostly outside it: the same place for every unit, clear of the faces and of the letter of the unit above
    const g = scene.add.graphics({ x: -25, y: -24 }).setName(PIN);
    g.fillStyle(0x101c44, 1).fillCircle(0, 0, 11.5).fillStyle(0xffd21f, 1).fillCircle(0, 0, 9);
    g.fillStyle(0x101c44, 1).fillRect(-2, -6.5, 4, 8).fillRect(-2, 3.5, 4, 4);
    c.add(g);
  }
  if (spent) {
    // a crossed-out circle where the ! would be: no more fire from this one
    const g = scene.add.graphics();
    g.fillStyle(0x1a1a1a, 1).fillCircle(-15, -16, 9);
    g.lineStyle(2.5, 0xffffff, 1).strokeCircle(-15, -16, 5.5).lineBetween(-19, -20, -11, -12);
    c.add(g);
  }
  if (u.type === 'dismounted') {
    // a horseshoe on its left: not infantry, they have horses to go back to
    const g = scene.add.graphics();
    for (const [width, color] of [[7, 0x1a1a1a], [3.5, 0xfff8e0]]) {
      g.lineStyle(width, color, 1).beginPath().arc(-16, -1, 5, Math.PI, 0).strokePath();
      g.lineBetween(-21, -2, -19.5, 5).lineBetween(-11, -2, -12.5, 5);
    }
    c.add(g);
  }
  if (firm) {
    // a shield on its left, between the ! and the side's letter
    const g = scene.add.graphics();
    const shield = (r: number) => [[-1, -1], [1, -1], [1, 0.15], [0, 1.15], [-1, 0.15]].map(([x, y]) => new Phaser.Math.Vector2(-17 + x * r, 1 + y * r));
    g.fillStyle(0x1a1a1a, 1).fillPoints(shield(7), true);
    g.fillStyle(0xfff8e0, 1).fillPoints(shield(4.6), true);
    g.fillStyle(0x1a1a1a, 1).fillRect(-18, -3, 2, 8);
    c.add(g);
  }
  if (volleys !== null && volleys < 2) {
    // a cartridge on its right: light on dark for the last one, and for none a bright box with it crossed out
    const g = scene.add.graphics();
    g.fillStyle(0x1a1a1a, 1).fillRoundedRect(9, -9, 14, 15, 2);
    if (!volleys) g.fillStyle(0xffd23c, 1).fillRect(11, -7, 10, 11);
    g.fillStyle(volleys ? 0xfff8e0 : 0x1a1a1a, 1).fillRect(14, -3, 4, 6).fillRect(15, -5, 2, 2);
    if (!volleys) g.lineStyle(2, 0x1a1a1a, 1).lineBetween(11, -7, 21, 4).lineBetween(21, -7, 11, 4);
    c.add(g);
  }
  if (stars) {
    // along the bottom, or over the strength if that is there: on a counter over its symbol too
    const g = scene.add.graphics({ y: displayHp(u) === 10 ? 0 : getUnitStyle() === 'traditional' ? -35 : -18 });
    const w = stars * 6 + 3;
    g.fillStyle(0x1a1a1a, 0.9).fillRoundedRect(-w / 2, 15, w, 8, 2);
    g.fillStyle(0xffd23c, 1);
    for (let i = 0; i < stars; i++) g.fillPoints(starPoints((i - (stars - 1) / 2) * 6, 19.2, 3.6), true);
    c.add(g);
  }
  if (corps) c.add(makeCorpsFlag(scene, 22, -15, corps, 'right').setName(CORPS).setVisible(false));
  return c;
}

/** The corners of a five-pointed star. */
const starPoints = (x: number, y: number, r: number) =>
  Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const d = i % 2 ? r * 0.45 : r;
    return new Phaser.Math.Vector2(x + Math.cos(a) * d, y + Math.sin(a) * d);
  });

/** Orange boxes around units, to show which ones the objective means. */
export function drawUnitBoxes(scene: Phaser.Scene, units: Unit[]): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  for (const u of units) {
    g.fillStyle(0xff8a1f, 0.35).fillRect(tileX(u.x), tileY(u.y), TILE, TILE);
    for (const [width, color] of [[8, 0x1a1a1a], [4, 0xff8a1f]]) g.lineStyle(width, color, 1).strokeRect(tileX(u.x), tileY(u.y), TILE, TILE);
  }
  return scene.add.container(0, 0, [g]);
}

/** A small picture of what a unit is, on its side's color, for the side panel: a soldier, a horse, a gun, a ship. */
export function makeUnitIcon(scene: Phaser.Scene, u: Unit, x: number, y: number, size: number): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  const pale = u.side === 'union' ? 0xdceaff : 0xffe9d6;
  // a small one has one thin frame, and the room goes to the figure
  const small = size < 24;
  if (small) g.fillStyle(SIDE_COLORS[u.side].main, 1).fillRect(-24, -24, 48, 48).fillStyle(pale, 1).fillRect(-21, -21, 42, 42);
  else {
    g.fillStyle(0x2b2419, 1).fillRoundedRect(-24, -24, 48, 48, 4);
    g.fillStyle(SIDE_COLORS[u.side].main, 1).fillRoundedRect(-22, -22, 44, 44, 3);
    g.fillStyle(pale, 1).fillRect(-19, -19, 38, 38);
  }
  return scene.add.container(x, y, [g, makeUnitFigure(scene, u.type, u.side, u.id, { boxed: true }).setScale(small ? 1.05 : 0.9)]).setScale(size / 48);
}

/** Traditional style drawn by hand: the side's tile with a NATO-style symbol, for when the counter art is missing. */
function drawCounter(g: Phaser.GameObjects.Graphics, u: Unit) {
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
  } else if (u.type === 'dismounted') {
    // cavalry's slash, standing on two feet
    g.lineBetween(fx, fy + fh - 5, fx + fw, fy);
    g.fillStyle(0x1a1a1a, 1).fillRect(fx + 5, fy + fh - 4, 4, 4).fillRect(fx + fw - 9, fy + fh - 4, 4, 4);
  } else if (u.type === 'mortar') {
    // the gun's dot with an arc over it: shells that come down from above
    g.fillStyle(0x1a1a1a, 1).fillCircle(fx + fw / 2, fy + 10.5, 3);
    g.beginPath();
    g.arc(fx + fw / 2, fy + 11, 8, Math.PI, 0);
    g.strokePath();
  } else if (u.type === 'horse') {
    // the gun's dot with cavalry's slash: artillery that rides
    g.lineBetween(fx, fy + fh, fx + fw, fy);
    g.fillStyle(0x1a1a1a, 1).fillCircle(fx + fw / 2, fy + fh / 2, 4);
  } else if (u.type === 'civilian') {
    // a house: people, not soldiers
    g.strokeRect(fx + 6, fy + 6, 10, 7);
    g.lineBetween(fx + 4, fy + 7, fx + 11, fy + 2);
    g.lineBetween(fx + 11, fy + 2, fx + 18, fy + 7);
  } else if (u.type === 'wagon') {
    // two wheels and a load: supplies, not soldiers
    g.strokeRect(fx + 5, fy + 4, 12, 6);
    g.strokeCircle(fx + 8, fy + 12, 2.5);
    g.strokeCircle(fx + 14, fy + 12, 2.5);
  } else if (u.type === 'sharpshooter') {
    // infantry's cross over a rifle's sight: riflemen who aim
    g.lineBetween(fx, fy, fx + fw, fy + fh);
    g.lineBetween(fx + fw, fy, fx, fy + fh);
    g.strokeCircle(fx + fw / 2, fy + fh / 2, 4.5);
  } else if (u.type === 'engineer') {
    // the engineers' mark: a bridge's deck on two piers
    g.lineBetween(fx + 4, fy + 5, fx + fw - 4, fy + 5);
    g.lineBetween(fx + 4, fy + 5, fx + 4, fy + 11);
    g.lineBetween(fx + fw / 2, fy + 5, fx + fw / 2, fy + 11);
    g.lineBetween(fx + fw - 4, fy + 5, fx + fw - 4, fy + 11);
  } else if (u.type === 'ironclad' || u.type === 'gunboat') {
    // a hull on the water, with the gun's dot: guns afloat
    g.lineBetween(fx + 3, fy + 9, fx + fw - 3, fy + 9);
    g.lineBetween(fx + 3, fy + 9, fx + 6, fy + 13);
    g.lineBetween(fx + fw - 3, fy + 9, fx + fw - 6, fy + 13);
    g.lineBetween(fx + 6, fy + 13, fx + fw - 6, fy + 13);
    g.fillStyle(0x1a1a1a, 1).fillCircle(fx + fw / 2, fy + 5, 2.5);
    if (u.type === 'ironclad') g.fillRect(fx + 7, fy + 10, fw - 14, 2);
  } else if (u.type === 'ambulance') {
    // the medical mark: an upright cross from edge to edge
    g.lineBetween(fx, fy + fh / 2, fx + fw, fy + fh / 2);
    g.lineBetween(fx + fw / 2, fy, fx + fw / 2, fy + fh);
  } else if (u.type === 'ordnance') {
    // three cartridges side by side: ammunition
    g.fillStyle(0x1a1a1a, 1);
    for (const dx of [5, 10, 15]) g.fillRect(fx + dx - 1, fy + 5, 3, 7).fillTriangle(fx + dx - 1, fy + 5, fx + dx + 2, fy + 5, fx + dx + 0.5, fy + 2);
  } else if (u.type === 'signal') {
    // the signal mark: a flash of lightning across the box
    g.lineBetween(fx + 2, fy + 10, fx + 9, fy + 4);
    g.lineBetween(fx + 9, fy + 4, fx + 13, fy + 11);
    g.lineBetween(fx + 13, fy + 11, fx + fw - 2, fy + 4);
  } else {
    g.fillStyle(0x1a1a1a, 1).fillCircle(fx + fw / 2, fy + fh / 2, 4);
  }
}

const FRONT = 'front';
const PIN = 'pin';
const STAR = 'star';
const CORPS = 'corps';
const IN_FRONT = 'in front';
/** Put something in front of the figure of a unit, but behind its letter and its health. */
export function putInFront(unit: Phaser.GameObjects.Container, thing: Phaser.GameObjects.Sprite) {
  unit.addAt(thing.setName(IN_FRONT), unit.getData(FRONT) ?? unit.length);
}
/** Take away again what was put there. */
export function clearFront(unit: Phaser.GameObjects.Container) {
  for (const thing of unit.getAll('name', IN_FRONT)) thing.destroy();
}

/**
 * Moves all that is drawn over the figure of a unit (its letter, its strength, its flag and the rest) to `layer`, which is
 * above every unit, so that a tall figure on the next tile never hides them. They go where the unit goes: call the
 * function that comes back before each frame. `shows`: whether its pin and the flag of its corps do just now.
 */
export function liftMarks(unit: Phaser.GameObjects.Container, layer: Phaser.GameObjects.Container, shows: () => { pin: boolean; corps: boolean }): () => void {
  const marks = unit.scene.add.container(unit.x, unit.y, unit.list.slice(unit.getData(FRONT) as number));
  layer.add(marks);
  unit.once('destroy', () => marks.destroy());
  const pin = marks.getByName(PIN) as Phaser.GameObjects.Graphics | null;
  const star = marks.getByName(STAR) as Phaser.GameObjects.Graphics | null;
  const flag = marks.getByName(CORPS) as Phaser.GameObjects.Container | null;
  return () => {
    const now = shows();
    pin?.setVisible(now.pin);
    flag?.setVisible(now.corps);
    star?.setY(now.corps ? 0 : -19);
    marks.setPosition(unit.x, unit.y).setScale(unit.scaleX, unit.scaleY).setAlpha(unit.alpha).setVisible(unit.visible);
  };
}

/** A unit's strength on a dark plate at the middle of the bottom of its tile, the same in every style. */
function addStrength(scene: Phaser.Scene, c: Phaser.GameObjects.Container, hp: number) {
  const b = scene.add.graphics();
  const { bars, w } = barsOf(hp);
  b.fillStyle(0x1a1a1a, 0.9).fillRoundedRect(-w / 2 - 3, 7, w + 6, 15, 3);
  b.lineStyle(1, 0xffffff, 0.7).strokeRoundedRect(-w / 2 - 3, 7, w + 6, 15, 3);
  b.fillStyle(0xffffff, 1);
  for (const [x, y, bw, bh] of bars) b.fillRect(x - w / 2, y + 9.5, bw, bh);
  c.add(b);
}

function makeTraditionalUnit(scene: Phaser.Scene, u: Unit, grayIfActed: boolean): Phaser.GameObjects.Container {
  const c = scene.add.container(centerX(u.x), centerY(u.y));
  // the PixelLab counter; the drawn one below stands in if it did not load
  const art = counterImage(scene, u.type, u.side);
  const g = scene.add.graphics();
  const gray = u.acted && grayIfActed;
  if (art && gray) turnGray(art);
  if (art) c.add(art);
  else drawCounter(g, u);
  c.add(g);
  c.setData(FRONT, c.length);
  addSideTag(scene, c, u.side);
  const hp = displayHp(u);
  if (hp < 10) {
    addStrength(scene, c, hp);
  }
  if (gray && !art) g.setAlpha(0.65);
  return c;
}

/** Every style but the counters: a figure on the ground, and its strength at the middle of the bottom, the one place that no ! of a neighbor reaches. One that has acted stands still. */
function makeModernUnit(scene: Phaser.Scene, u: Unit, grayIfActed: boolean): Phaser.GameObjects.Container {
  const c = scene.add.container(centerX(u.x), centerY(u.y));
  const gray = u.acted && grayIfActed;
  c.add(makeUnitFigure(scene, u.type, u.side, u.id, { moves: !gray, gray }));
  c.setData(FRONT, c.length);
  addSideTag(scene, c, u.side);
  const hp = displayHp(u);
  if (hp < 10) {
    addStrength(scene, c, hp);
  }
  return c;
}
