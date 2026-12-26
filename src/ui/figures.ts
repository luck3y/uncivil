// The figures of units: the original set, the other sets of Army style, and small ones drawn with Phaser Graphics.
// Every figure is drawn facing right in a box roughly 44 px wide with the
// ground line at y = +15; Union figures are mirrored to face left (west),
// toward the enemy at Bull Run.

import * as Phaser from 'phaser';
import type { Side, UnitType } from '../engine/types';
import { turnGray } from './gray';
import { keepApart } from './sheets';
import { inkOn, labelColor } from './labelColors';
import { isArmySet, SET_CELL, SET_COLUMNS, setColumn, type ArmySet } from './armySets';
import { getSideLetters, getUnitMotion, getUnitStyle } from './settings';
import { SIDE_COLORS } from './theme';

// Units that have a pixel art figure (see assets/units/CREDITS.md). The drawings below stand in if one does not load.
// Each one faces the way its side does: Union figures left, Confederate ones right.
const SPRITES: Record<string, string> = {
  'union-infantry': new URL('../assets/units/union-infantry.png', import.meta.url).href,
  'union-cavalry': new URL('../assets/units/union-cavalry.png', import.meta.url).href,
  'union-artillery': new URL('../assets/units/union-artillery.png', import.meta.url).href,
  'confederate-infantry': new URL('../assets/units/confederate-infantry.png', import.meta.url).href,
  'confederate-cavalry': new URL('../assets/units/confederate-cavalry.png', import.meta.url).href,
  'confederate-artillery': new URL('../assets/units/confederate-artillery.png', import.meta.url).href,
};
/** Rows of poses for each kind of unit; every unit keeps one of them. The plain figures above stand in if a row does not load. */
const POSES: Record<string, string> = {
  'union-infantry': new URL('../assets/units/union-infantry-poses.png', import.meta.url).href,
  'union-cavalry': new URL('../assets/units/union-cavalry-poses.png', import.meta.url).href,
  'union-dismounted': new URL('../assets/units/union-dismounted-poses.png', import.meta.url).href,
  'confederate-dismounted': new URL('../assets/units/confederate-dismounted-poses.png', import.meta.url).href,
  'union-artillery': new URL('../assets/units/union-artillery-poses.png', import.meta.url).href,
  'confederate-infantry': new URL('../assets/units/confederate-infantry-poses.png', import.meta.url).href,
  'confederate-cavalry': new URL('../assets/units/confederate-cavalry-poses.png', import.meta.url).href,
  'confederate-artillery': new URL('../assets/units/confederate-artillery-poses.png', import.meta.url).href,
  'union-horse': new URL('../assets/units/union-horse-poses.png', import.meta.url).href,
  'confederate-horse': new URL('../assets/units/confederate-horse-poses.png', import.meta.url).href,
  'union-sharpshooter': new URL('../assets/units/union-sharpshooter-poses.png', import.meta.url).href,
  'confederate-sharpshooter': new URL('../assets/units/confederate-sharpshooter-poses.png', import.meta.url).href,
  'union-civilian': new URL('../assets/units/union-civilian-poses.png', import.meta.url).href,
  'confederate-civilian': new URL('../assets/units/confederate-civilian-poses.png', import.meta.url).href,
  'union-engineer': new URL('../assets/units/union-engineer-poses.png', import.meta.url).href,
  'confederate-engineer': new URL('../assets/units/confederate-engineer-poses.png', import.meta.url).href,
  'union-signal': new URL('../assets/units/union-signal-poses.png', import.meta.url).href,
  'confederate-signal': new URL('../assets/units/confederate-signal-poses.png', import.meta.url).href,
  'union-ambulance': new URL('../assets/units/union-ambulance-poses.png', import.meta.url).href,
  'confederate-ambulance': new URL('../assets/units/confederate-ambulance-poses.png', import.meta.url).href,
  'union-ordnance': new URL('../assets/units/union-ordnance-poses.png', import.meta.url).href,
  'confederate-ordnance': new URL('../assets/units/confederate-ordnance-poses.png', import.meta.url).href,
  'union-ironclad': new URL('../assets/units/union-ironclad-poses.png', import.meta.url).href,
  'confederate-ironclad': new URL('../assets/units/confederate-ironclad-poses.png', import.meta.url).href,
  'union-gunboat': new URL('../assets/units/union-gunboat-poses.png', import.meta.url).href,
  'confederate-gunboat': new URL('../assets/units/confederate-gunboat-poses.png', import.meta.url).href,
  'union-mortar': new URL('../assets/units/union-mortar-poses.png', import.meta.url).href,
  'confederate-mortar': new URL('../assets/units/confederate-mortar-poses.png', import.meta.url).href,
  'union-wagon': new URL('../assets/units/union-wagon-poses.png', import.meta.url).href,
  'confederate-wagon': new URL('../assets/units/confederate-wagon-poses.png', import.meta.url).href,
};
/** The Traditional style's counters, 56x56 each: Union then Confederate, in the order of COUNTER_TYPES. */
const COUNTERS_URL = new URL('../assets/units/counters.png', import.meta.url).href;
const COUNTERS = 'unit-counters';
const COUNTER_SIZE = 56;
const COUNTER_TYPES: UnitType[] = ['infantry', 'cavalry', 'artillery', 'horse', 'sharpshooter', 'civilian', 'wagon'];

/** Whose figures a kind of unit shows until it has its own. */
const BORROWS: Partial<Record<UnitType, UnitType>> = { horse: 'artillery', sharpshooter: 'infantry', dismounted: 'infantry', engineer: 'infantry', signal: 'infantry', ambulance: 'wagon', ordnance: 'wagon' };
const SPRITE_SIZE = 32;
/** A figure is enlarged in hard-edged steps first, then shown smaller, so the pixels stay even. */
const SPRITE_STEPS = 5;

export function loadSoldiers(scene: Phaser.Scene) {
  for (const key of Object.keys(SPRITES)) if (!scene.textures.exists(key)) scene.load.image(key, SPRITES[key]);
  // horse artillery has poses only
  for (const key of Object.keys(POSES)) if (!scene.textures.exists(`${key}-poses`)) scene.load.image(`${key}-poses`, POSES[key]);
  if (!scene.textures.exists(COUNTERS)) scene.load.image(COUNTERS, COUNTERS_URL);
  const style = getUnitStyle();
  if (isArmySet(style)) void loadSet(scene.game, style);
}

/** The sheets of the sets asked for so far. Each is fetched only once it is chosen; one that failed is tried again. */
const sets = new Map<ArmySet, Promise<boolean>>();
const setKey = (set: ArmySet) => `army-${set}`;
/** A set's pictures are doubled with hard edges, for the same reason as the figures above. */
const SET_STEPS = 2;
/** How wide a set's picture is on the map, more than the tile it stands on, and the row of it that its feet are on. */
const setSize = (set: ArmySet) => (set === 'giants' ? 60 : 56);
const SET_GROUND = 61;
/** How long each frame of a moving set stays, in ms. */
const SET_BEAT = 170;

function loadSet(game: Phaser.Game, set: ArmySet): Promise<boolean> {
  let loading = sets.get(set);
  if (!loading) {
    loading = readSet(game, set).catch(() => {
      sets.delete(set);
      return false;
    });
    sets.set(set, loading);
  }
  return loading;
}

async function readSet(game: Phaser.Game, set: ArmySet): Promise<boolean> {
  const image = new Image();
  image.src = new URL(`../assets/units/sets/${set}.png`, import.meta.url).href;
  await image.decode();
  const px = SET_CELL * SET_STEPS;
  const rows = image.height / SET_CELL;
  const canvas = document.createElement('canvas');
  canvas.width = px * SET_COLUMNS;
  canvas.height = px * rows;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  const texture = game.textures.addCanvas(setKey(set), canvas);
  if (!texture) return false;
  for (let i = 0; i < rows * SET_COLUMNS; i++) texture.add(i, 0, (i % SET_COLUMNS) * px, Math.floor(i / SET_COLUMNS) * px, px, px);
  keepApart(texture, 0.5);
  const frames = rows / 2;
  if (frames > 1)
    for (let i = 0; i < 2 * SET_COLUMNS; i++) {
      const first = i < SET_COLUMNS ? i : i + (frames - 1) * SET_COLUMNS;
      game.anims.create({
        key: `${setKey(set)}-${i}`,
        frames: Array.from({ length: frames }, (_, f) => ({ key: setKey(set), frame: first + f * SET_COLUMNS })),
        frameRate: 1000 / SET_BEAT,
        repeat: -1,
      });
    }
  return true;
}

/** A unit's picture from a set that is loaded. */
function setFigure(scene: Phaser.Scene, set: ArmySet, type: UnitType, side: Side, id: string | undefined, how: FigureLook): Phaser.GameObjects.Sprite {
  const pick = id === undefined ? 1 : poseOf(id, 997);
  const column = setColumn(type, pick);
  const rows = scene.textures.get(setKey(set)).getSourceImage().height / (SET_CELL * SET_STEPS);
  const across = side === 'union' ? 0 : 1;
  const size = how.boxed ? 42 : setSize(set);
  const y = how.boxed ? -1 : 15 - (SET_GROUND / SET_CELL - 0.5) * size;
  const sprite = scene.add.sprite(0, y, setKey(set), column + ((across * rows) / 2) * SET_COLUMNS).setDisplaySize(size, size);
  const motion = `${setKey(set)}-${column + across * SET_COLUMNS}`;
  if (how.moves && getUnitMotion() && scene.anims.exists(motion)) {
    // in step with the clock, so that a unit drawn anew goes on where it was, and not with its neighbors
    sprite.play({ key: motion, startFrame: (Math.floor(performance.now() / SET_BEAT) + pick) % (rows / 2) });
  }
  return sprite;
}

/** How a figure is shown: `moves` if its set does, `boxed` in a square as large as a tile, for lists and icons, and `gray` once it has acted. */
export interface FigureLook {
  moves?: boolean;
  boxed?: boolean;
  gray?: boolean;
}

/**
 * A Traditional-style counter for a kind of unit, `size` pixels across, or null if the art did not load. Like the
 * figures, the pixel art is blown up first with hard edges, so shrinking it to the map's size stays crisp.
 */
export function counterImage(scene: Phaser.Scene, type: UnitType, side: Side, size = 42): Phaser.GameObjects.Image | null {
  const i = COUNTER_TYPES.indexOf(type);
  if (i < 0 || !scene.textures.exists(COUNTERS)) return null;
  const big = `${COUNTERS}-big`;
  const steps = 3;
  const px = COUNTER_SIZE * steps;
  if (!scene.textures.exists(big)) {
    const source = scene.textures.get(COUNTERS).getSourceImage() as HTMLImageElement;
    const count = Math.floor(source.width / COUNTER_SIZE);
    const canvas = document.createElement('canvas');
    canvas.width = px * count;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, 0, 0, px * count, px);
    const texture = scene.textures.addCanvas(big, canvas);
    for (let n = 0; n < count; n++) texture?.add(n, 0, n * px, 0, px, px);
    if (texture) keepApart(texture, 0.5);
  }
  const frame = (side === 'union' ? 0 : COUNTER_TYPES.length) + i;
  return scene.add.image(0, 0, big, frame).setDisplaySize(size, size);
}

/** The same pose for a unit every time, chosen from its id. */
function poseOf(id: string, count: number): number {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % count;
}

/** The pixel art figure of a unit, in its own pose when the row of poses is there, or null without any. */
function spriteFigure(scene: Phaser.Scene, type: UnitType, side: Side, id?: string): Phaser.GameObjects.Image | null {
  // a new kind of unit borrows the nearest kind's art until it has its own
  const plain = BORROWS[type] && !scene.textures.exists(`${side}-${type}-poses`) ? `${side}-${BORROWS[type]}` : `${side}-${type}`;
  // a unit on the map keeps its own pose; elsewhere the first pose stands in when there is no single figure
  const key = (id !== undefined || !scene.textures.exists(plain)) && scene.textures.exists(`${plain}-poses`) ? `${plain}-poses` : plain;
  if (!scene.textures.exists(key)) return null;
  const source = scene.textures.get(key).getSourceImage() as HTMLImageElement;
  const count = Math.max(1, Math.floor(source.width / SPRITE_SIZE));
  const big = `${key}-big`;
  if (!scene.textures.exists(big)) {
    const px = SPRITE_SIZE * SPRITE_STEPS;
    const canvas = document.createElement('canvas');
    canvas.width = px * count;
    canvas.height = px;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(source, 0, 0, px * count, px);
    const texture = scene.textures.addCanvas(big, canvas);
    for (let i = 0; i < count; i++) texture?.add(i, 0, i * px, 0, px, px);
  }
  return scene.add.image(0, -1, big, id === undefined ? 0 : poseOf(id, count)).setDisplaySize(40, 40);
}

interface Palette {
  coat: number;
  coatShade: number;
  trousers: number;
  cap: number;
  blanket: number;
}

const PALETTES: Record<Side, Palette> = {
  union: { coat: 0x2554b8, coatShade: 0x183a86, trousers: 0x7fabef, cap: 0x1d4596, blanket: 0x2358c4 },
  confederate: { coat: 0xa3a8b2, coatShade: 0x7d838e, trousers: 0xb98a4c, cap: 0x8b919d, blanket: 0xc23a2e },
};

const SKIN = 0xe3b78f;
const BLACK = 0x1a1a1a;
const BRASS = 0xd4a017;
const WOOD = 0x7a4a24;
const WOOD_DARK = 0x553218;
const STEEL = 0xc4c8cc;
const BRONZE = 0x9a7330;
const HORSE = 0x6b4423;
const HORSE_DARK = 0x3e2614;

/** Flat x,y list to the point array Graphics.fillPoints expects. */
const pts = (...xy: number[]): Phaser.Math.Vector2[] => {
  const out: Phaser.Math.Vector2[] = [];
  for (let i = 0; i < xy.length; i += 2) out.push(new Phaser.Math.Vector2(xy[i], xy[i + 1]));
  return out;
};

/** A soldier with feet at (x, y), `s` = scale. Rifle at right-shoulder shift. */
function soldier(g: Phaser.GameObjects.Graphics, x: number, y: number, s: number, pal: Palette, shade = false, weapon: 'rifle' | 'rammer' = 'rifle') {
  const coat = shade ? pal.coatShade : pal.coat;
  // legs, mid-stride
  g.lineStyle(3 * s, pal.trousers, 1);
  g.lineBetween(x - 1 * s, y - 10 * s, x - 4 * s, y - 1 * s);
  g.lineBetween(x + 1 * s, y - 10 * s, x + 3.5 * s, y - 1 * s);
  g.fillStyle(BLACK, 1);
  g.fillRect(x - 6 * s, y - 2 * s, 4 * s, 2 * s);
  g.fillRect(x + 2.5 * s, y - 2 * s, 4 * s, 2 * s);
  // coat (frock coat with skirt)
  g.fillStyle(coat, 1);
  g.fillRoundedRect(x - 4.5 * s, y - 21 * s, 9 * s, 12 * s, 2 * s);
  g.fillPoints(pts(x - 4.5 * s, y - 11 * s, x + 4.5 * s, y - 11 * s, x + 5.5 * s, y - 7.5 * s, x - 5.5 * s, y - 7.5 * s), true);
  // belt, buckle and white cross-belt
  g.fillStyle(BLACK, 1).fillRect(x - 4.5 * s, y - 12 * s, 9 * s, 1.6 * s);
  g.fillStyle(BRASS, 1).fillRect(x - 1 * s, y - 12.2 * s, 2 * s, 2 * s);
  g.lineStyle(1.3 * s, 0xf0ead8, 0.9).lineBetween(x - 4 * s, y - 20 * s, x + 4 * s, y - 12.5 * s);
  // head
  g.fillStyle(SKIN, 1).fillCircle(x + 0.5 * s, y - 24 * s, 3.4 * s);
  // kepi: crown slopes forward, black visor to the front (right)
  g.fillStyle(pal.cap, 1);
  g.fillPoints(pts(x - 3.2 * s, y - 25 * s, x + 3.6 * s, y - 25.5 * s, x + 2.2 * s, y - 30 * s, x - 3.6 * s, y - 29 * s), true);
  g.fillStyle(BLACK, 1).fillRect(x + 2 * s, y - 26 * s, 3.4 * s, 1.3 * s);
  // arm forward, hand on the weapon
  g.lineStyle(2.6 * s, coat, 1).lineBetween(x + 1 * s, y - 19 * s, x + 4 * s, y - 14 * s);
  g.fillStyle(SKIN, 1).fillCircle(x + 4.3 * s, y - 13.6 * s, 1.3 * s);
  if (weapon === 'rifle') {
    // musket on the shoulder, bayonet up and back
    g.lineStyle(2.2 * s, WOOD, 1).lineBetween(x + 5 * s, y - 12 * s, x + 2 * s, y - 20 * s);
    g.lineStyle(1.3 * s, 0x55585c, 1).lineBetween(x + 2 * s, y - 20 * s, x - 3 * s, y - 33 * s);
    g.lineStyle(0.9 * s, STEEL, 1).lineBetween(x - 3 * s, y - 33 * s, x - 4.6 * s, y - 38 * s);
  } else {
    // artillery rammer staff
    g.lineStyle(1.6 * s, WOOD, 1).lineBetween(x + 6 * s, y - 2 * s, x + 3 * s, y - 32 * s);
    g.fillStyle(WOOD_DARK, 1).fillRect(x + 1.6 * s, y - 35 * s, 3 * s, 4 * s);
  }
}

function drawInfantry(g: Phaser.GameObjects.Graphics, pal: Palette) {
  soldier(g, -6, 13, 0.82, pal, true);
  soldier(g, 4, 15, 0.92, pal);
}

/** A covered wagon with a family walking beside it, if the civilians' pixel art does not load. */
function drawCivilians(g: Phaser.GameObjects.Graphics) {
  // wheels
  g.lineStyle(2, WOOD_DARK, 1).strokeCircle(-8, 10, 5).strokeCircle(8, 10, 5);
  // wagon box and canvas cover
  g.fillStyle(WOOD, 1).fillRect(-14, 0, 28, 7);
  g.fillStyle(0xefe6cf, 1).fillPoints(pts(-13, 0, -12, -12, -4, -16, 4, -16, 12, -12, 13, 0), true);
  g.lineStyle(1.2, 0xb9ad8e, 1).lineBetween(-5, -15, -6, 0).lineBetween(5, -15, 6, 0);
  // a woman in a bonnet and a child walking ahead
  g.fillStyle(0x7a3b3b, 1).fillPoints(pts(15, -2, 21, -2, 22, 12, 14, 12), true);
  g.fillStyle(SKIN, 1).fillCircle(18, -5, 3);
  g.fillStyle(0xd9cfae, 1).fillCircle(17.5, -6, 3.4);
  g.fillStyle(SKIN, 1).fillCircle(19, -5, 2.2);
  g.fillStyle(0x3d5a7a, 1).fillRect(23, 4, 4, 8);
  g.fillStyle(SKIN, 1).fillCircle(25, 2, 2.2);
}

function drawCavalry(g: Phaser.GameObjects.Graphics, pal: Palette) {
  // tail
  g.lineStyle(3.5, HORSE_DARK, 1).lineBetween(-13, -2, -18, 7);
  // legs, galloping
  g.lineStyle(3, HORSE, 1);
  g.lineBetween(-9, 3, -14, 13);
  g.lineBetween(-7, 4, -5, 14);
  g.lineBetween(8, 3, 14, 11);
  g.lineBetween(10, 3, 9, 14);
  g.fillStyle(BLACK, 1);
  for (const [hx, hy] of [[-15, 13], [-6, 14], [14, 11], [8.5, 14]]) g.fillRect(hx - 1.5, hy - 1, 3.5, 2);
  // body
  g.fillStyle(HORSE, 1).fillEllipse(0, -1, 28, 13);
  g.fillStyle(HORSE_DARK, 0.35).fillEllipse(0, 3, 24, 5);
  // neck and head
  g.fillStyle(HORSE, 1);
  g.fillPoints(pts(8, -6, 13, -3, 18, -12, 13, -16), true);
  g.fillPoints(pts(13, -16, 18, -13, 24, -9, 23, -6, 17, -8), true);
  g.fillStyle(HORSE_DARK, 1);
  g.fillPoints(pts(13, -16, 15, -19, 16, -15), true); // ear
  g.lineStyle(2, HORSE_DARK, 1).lineBetween(9, -7, 13, -16); // mane
  g.fillStyle(BLACK, 1).fillCircle(18, -12, 0.9); // eye
  // saddle blanket
  g.fillStyle(pal.blanket, 1).fillRoundedRect(-5, -6, 10, 7, 1.5);
  g.lineStyle(1, BRASS, 0.9).strokeRoundedRect(-5, -6, 10, 7, 1.5);
  // rider
  g.lineStyle(3, pal.trousers, 1).lineBetween(0, -7, 3, 1);
  g.fillStyle(BLACK, 1).fillRect(2, 0, 3.5, 2.5); // boot
  g.fillStyle(pal.coat, 1).fillRoundedRect(-3.5, -18, 7, 11, 2);
  g.fillStyle(BLACK, 1).fillRect(-3.5, -9.5, 7, 1.4);
  g.fillStyle(SKIN, 1).fillCircle(0.5, -21, 3.2);
  g.fillStyle(pal.cap, 1).fillPoints(pts(-3, -22, 3.4, -22.5, 2, -27, -3.4, -26), true);
  g.fillStyle(BLACK, 1).fillRect(2, -23, 3.2, 1.2);
  // raised saber
  g.lineStyle(2.4, pal.coat, 1).lineBetween(2, -16, 6, -21);
  g.lineStyle(1.4, STEEL, 1).lineBetween(6, -21, 14, -33);
  g.fillStyle(BRASS, 1).fillRect(4.6, -22.4, 3, 2.2);
}

/** A river warship: a dark iron casemate, or for a gunboat a wooden hull, with its stacks. */
function drawBoat(g: Phaser.GameObjects.Graphics, pal: Palette, iron: boolean) {
  g.fillStyle(iron ? 0x4a5058 : WOOD, 1).fillPoints(pts(-18, 2, 18, 2, 14, 10, -15, 10), true);
  if (iron) g.fillStyle(0x5e666e, 1).fillPoints(pts(-12, 2, 10, 2, 6, -6, -8, -6), true);
  else g.fillStyle(0xe8e4d8, 1).fillRect(-11, -4, 20, 6);
  g.fillStyle(BLACK, 1).fillRect(-3, -16, 3, 11).fillRect(2, -16, 3, 11);
  g.fillStyle(pal.coat, 1).fillRect(-17, -4, 5, 3); // the flag astern
}

/** A mortar: a short fat barrel pointing up steeply from a flat wooden bed, with a gunner behind it. */
function drawMortar(g: Phaser.GameObjects.Graphics, pal: Palette) {
  soldier(g, -12, 15, 0.78, pal, false, 'rammer');
  g.fillStyle(WOOD_DARK, 1).fillRect(-6, 9, 24, 6);
  g.fillStyle(WOOD, 1).fillRect(-6, 9, 24, 3);
  g.fillStyle(WOOD, 1).fillPoints(pts(-1, 9, 13, 9, 9, 2, 3, 2), true);
  g.fillStyle(0x34383e, 1).fillPoints(pts(-1, 4, 7, 9, 17, -7, 7, -13), true);
  g.fillStyle(0x565c64, 1).fillPoints(pts(-1, 4, 2, 6, 11, -10.5, 7, -13), true); // highlight
  g.fillStyle(0x34383e, 1).fillPoints(pts(5.5, -11, 16.5, -4.5, 19, -8.5, 8, -15), true); // the muzzle's rim
  g.fillStyle(BLACK, 1).fillPoints(pts(9, -13.5, 17.5, -8.5, 18.3, -9.8, 9.8, -14.8), true);
}

function drawArtillery(g: Phaser.GameObjects.Graphics, pal: Palette) {
  // gunner behind the piece
  soldier(g, -13, 15, 0.72, pal, false, 'rammer');
  // trail
  g.lineStyle(4.5, WOOD, 1).lineBetween(1, 4, -15, 14);
  g.lineStyle(1, WOOD_DARK, 1).lineBetween(1, 2, -15, 12);
  // barrel (bronze Napoleon), slightly elevated, with muzzle swell
  g.fillStyle(BRONZE, 1);
  g.fillPoints(pts(-7, -1, 15, -7, 16, -3, -6, 4), true);
  g.fillStyle(0xc39a4c, 1).fillPoints(pts(-6, -0.5, 15, -6.5, 15.3, -5.4, -5.7, 1.2), true); // highlight
  g.fillStyle(BRONZE, 1).fillRect(14, -8, 3, 6.5);
  g.fillStyle(BLACK, 1).fillCircle(17.2, -4.8, 1.2);
  g.fillStyle(BRONZE, 1).fillCircle(-7.5, 1.5, 2.6); // cascabel
  // wheel
  const cx = 1;
  const cy = 6;
  const r = 9;
  g.lineStyle(1.4, WOOD_DARK, 1);
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 6;
    g.lineBetween(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
  }
  g.lineStyle(2.6, WOOD, 1).strokeCircle(cx, cy, r);
  g.lineStyle(1, 0x3a3a3a, 1).strokeCircle(cx, cy, r + 1.2);
  g.fillStyle(WOOD_DARK, 1).fillCircle(cx, cy, 2.2);
}

/**
 * The tile under every unit. Each side has its own shape as well as its own
 * colour, so nobody has to tell blue from red: Union square, Confederate round.
 */
export function drawUnitTile(g: Phaser.GameObjects.Graphics, side: Side, face: number) {
  const layer = (color: number, alpha: number, half: number, dx = 0, dy = 0) => {
    g.fillStyle(color, alpha);
    if (side === 'union') g.fillRoundedRect(dx - half, dy - half, half * 2, half * 2, 5);
    else g.fillCircle(dx, dy, half + 0.5);
  };
  layer(0x000000, 0.3, 20.5, 2, 3);
  layer(0xffffff, 1, 21.5);
  layer(SIDE_COLORS[side].main, 1, 20);
  layer(face, 1, 16.5);
}

/** A small U or C on a unit, for players who have turned them on. Bottom left, clear of place names and strength. */
export function addSideTag(scene: Phaser.Scene, c: Phaser.GameObjects.Container, side: Side) {
  if (!getSideLetters()) return;
  const g = scene.add.graphics();
  const color = labelColor(side, 'side', SIDE_COLORS[side].dark);
  g.fillStyle(0xffffff, 1).fillRoundedRect(-22, 8, 14, 14, 3);
  g.fillStyle(color, 1).fillRoundedRect(-21, 9, 12, 12, 2);
  const letter = scene.add
    .text(-15, 15, side === 'union' ? 'U' : 'C', { fontFamily: 'Arial, sans-serif', fontSize: '11px', color: inkOn(color), fontStyle: 'bold' })
    .setOrigin(0.5);
  c.add([g, letter]);
}

/**
 * Build a modern-style unit: the figure standing on the map with a shadow under it (or, if the art did not load,
 * a drawn figure on the side's tile). Returns the container; the caller adds the tag and strength badge.
 */
export function makeUnitFigure(scene: Phaser.Scene, type: UnitType, side: Side, id?: string, how: FigureLook = {}): Phaser.GameObjects.Container {
  const c = scene.add.container(0, 0);
  const style = getUnitStyle();
  if (isArmySet(style)) {
    const show = () => {
      const shadow = scene.add.graphics();
      if (!how.boxed) shadow.fillStyle(0x000000, 0.3).fillEllipse(0, 14, 40, 9);
      const figure = setFigure(scene, style, type, side, id, how);
      if (how.gray) turnGray(figure);
      c.add([shadow, figure]);
    };
    if (scene.textures.exists(setKey(style))) {
      show();
      return c;
    }
    // the original figure stands in until the set is there
    void loadSet(scene.game, style).then((there) => {
      if (!there || !c.active) return;
      c.removeAll(true);
      show();
    });
  }
  const sprite = spriteFigure(scene, type, side, id);
  if (sprite) {
    // the figure stands on the ground itself, with only a shadow under it
    const shadow = scene.add.graphics();
    shadow.fillStyle(0x000000, 0.35).fillEllipse(0, 14, 30, 9);
    if (how.gray) turnGray(sprite);
    c.add([shadow, sprite]);
    return c;
  }

  // the drawn figures, for when the art did not load, keep the side's tile
  const tile = scene.add.graphics();
  drawUnitTile(tile, side, side === 'union' ? 0xdceaff : 0xffe9d6);
  c.add(tile);

  const g = scene.add.graphics();
  const pal = PALETTES[side];
  if (type === 'civilian' || type === 'wagon' || type === 'ambulance' || type === 'ordnance') drawCivilians(g);
  else if (type === 'infantry' || type === 'dismounted' || type === 'sharpshooter' || type === 'engineer' || type === 'signal') drawInfantry(g, pal);
  else if (type === 'cavalry') drawCavalry(g, pal);
  else if (type === 'ironclad' || type === 'gunboat') drawBoat(g, pal, type === 'ironclad');
  else if (type === 'mortar') drawMortar(g, pal);
  else drawArtillery(g, pal);
  const k = type === 'cavalry' ? 0.81 : 1.03;
  g.setScale(side === 'union' ? -k : k, k).setY(-1);
  c.add(g);
  if (how.gray) for (const part of [tile, g]) part.setAlpha(0.65);
  return c;
}
