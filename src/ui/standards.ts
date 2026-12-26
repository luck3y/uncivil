// The flag of an army, a corps, a division, a brigade or a unit, for the Units screen. src/scenario/flags.ts knows which; the
// pictures are made in art/pixellab, and the badges of the Union corps are drawn on them here.

import * as Phaser from 'phaser';
import type { Scenario } from '../engine/types';
import { FRAMES, flagOf, type Tint } from '../scenario/flags';
import { badgeOf, type Badge } from '../scenario/formationFacts';
import type { Formation } from '../scenario/orderOfBattle';

const KEY = 'standards';
const URL_ = new URL('../assets/flags/standards.png', import.meta.url).href;
const ACROSS = 10;
const GAP = 2; // clear round each picture, or the next one shows at the edge of a flag drawn small
export const STANDARD = { w: 128, h: 96 };

export function loadStandards(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.image(KEY, URL_);
}

/** At once where the pictures are there, and else as soon as they are: only the Units screen has them from the start. */
export function whenStandards(scene: Phaser.Scene, act: () => void) {
  if (scene.textures.exists(KEY)) return act();
  scene.load.once(`filecomplete-image-${KEY}`, act);
  loadStandards(scene);
  scene.load.start();
}

const TINTS: Record<Tint, number> = { red: 0xc23a2b, white: 0xf6f2e6, blue: 0x2f56a8, green: 0x2f8a3c, black: 0x2c201a };
const SAID: Record<Badge, string> = {
  sphere: 'a sphere', trefoil: 'a trefoil', diamond: 'a diamond', triangle: 'a triangle', maltese: 'a Maltese cross', cross: 'a Greek cross', shield: 'a shield', crescent: 'a crescent',
  star: 'a star', acorn: 'an acorn', box: 'a cartridge box', arrow: 'an arrow', heart: 'a heart', square: 'a square on its point', sixstar: 'a star with six points', wheel: 'a round cross',
  leaves: 'a cross with leaves', fan: 'a cross like four fans', sabers: 'crossed sabers',
};
/** "Badge: a trefoil", or for a division with the color: "Badge: a white trefoil". */
export const badgeSaid = (f: Formation): string | null => {
  const b = badgeOf(f);
  if (!b) return null;
  const color = ['', 'red', b.corps === 'XIX' ? 'blue' : 'white', b.corps === 'XIX' ? 'white' : 'blue', b.corps === 'XV' ? 'yellow' : 'green'][b.division];
  return `Badge: ${color ? SAID[b.badge].replace(/^an? /, `a ${color} `) : SAID[b.badge]}, worn on the cap ${b.from < 1864 ? 'from 1863 on' : 'late in the war'}.`;
};

/** What its flag was, where it is not only the national one. */
export const flagSaid = (f: Formation, battle?: Scenario): string | null => {
  const { said } = flagOf(f, battle);
  return said && `Flag: ${said}`;
};

const ring = (n: number, r: (i: number) => number, turn = -Math.PI / 2) => Array.from({ length: n }, (_, i) => ({ x: r(i) * Math.cos(turn + (i * 2 * Math.PI) / n), y: r(i) * Math.sin(turn + (i * 2 * Math.PI) / n) }));

/** The badge around (0, 0), about 40 across. */
function drawBadge(g: Phaser.GameObjects.Graphics, badge: Badge, color: number) {
  const pass = (fill: number, k: number) => {
    g.fillStyle(fill, 1);
    const poly = (points: { x: number; y: number }[]) => g.fillPoints(points.map((p) => new Phaser.Math.Vector2(p.x * k, p.y * k)), true);
    const dot = (x: number, y: number, r: number) => g.fillCircle(x * k, y * k, r * k);
    const box = (x: number, y: number, w: number, h: number) => g.fillRect(x * k, y * k, w * k, h * k);
    const shapes: Record<Badge, () => void> = {
      sphere: () => dot(0, 0, 18),
      trefoil: () => { dot(0, -9, 9); dot(-9, 4, 9); dot(9, 4, 9); poly([{ x: -2, y: 0 }, { x: 2, y: 0 }, { x: 5, y: 20 }, { x: -5, y: 20 }]); },
      diamond: () => poly([{ x: 0, y: -21 }, { x: 14, y: 0 }, { x: 0, y: 21 }, { x: -14, y: 0 }]),
      triangle: () => poly([{ x: 0, y: -18 }, { x: 20, y: 16 }, { x: -20, y: 16 }]),
      maltese: () => [0, 1, 2, 3].forEach((i) => poly([[0, 0], [-10, -20], [0, -14], [10, -20]].map(([x, y]) => ({ x: x * [1, 0, -1, 0][i] - y * [0, 1, 0, -1][i], y: x * [0, 1, 0, -1][i] + y * [1, 0, -1, 0][i] })))),
      cross: () => { box(-7, -20, 14, 40); box(-20, -7, 40, 14); },
      shield: () => poly([{ x: -16, y: -18 }, { x: 16, y: -18 }, { x: 16, y: 2 }, { x: 10, y: 13 }, { x: 0, y: 20 }, { x: -10, y: 13 }, { x: -16, y: 2 }]),
      crescent: () => { const out = Array.from({ length: 17 }, (_, i) => Math.PI * (0.25 + (1.5 * i) / 16)); poly([...out.map((a) => ({ x: 18 * Math.cos(a), y: 18 * Math.sin(a) })), ...out.reverse().map((a) => ({ x: 7 + 13.5 * Math.cos(a), y: 13.5 * Math.sin(a) }))]); },
      star: () => poly(ring(10, (i) => (i % 2 ? 8 : 20))),
      acorn: () => { box(-2, -20, 4, 6); poly([{ x: -14, y: -6 }, { x: -10, y: -14 }, { x: 10, y: -14 }, { x: 14, y: -6 }]); poly([{ x: -11, y: -4 }, { x: 11, y: -4 }, { x: 9, y: 9 }, { x: 0, y: 20 }, { x: -9, y: 9 }]); },
      box: () => box(-18, -13, 36, 26),
      arrow: () => { poly([{ x: 0, y: -21 }, { x: 9, y: -7 }, { x: -9, y: -7 }]); box(-2.5, -8, 5, 20); poly([{ x: -8, y: 20 }, { x: -8, y: 13 }, { x: 0, y: 6 }, { x: 8, y: 13 }, { x: 8, y: 20 }, { x: 0, y: 14 }]); },
      heart: () => { dot(-8, -6, 9); dot(8, -6, 9); poly([{ x: -16.5, y: -2 }, { x: 16.5, y: -2 }, { x: 0, y: 19 }]); },
      sixstar: () => { poly(ring(3, () => 21)); poly(ring(3, () => 21, Math.PI / 2)); },
      wheel: () => [0, 1, 2, 3].forEach((i) => poly([{ x: 0, y: 0 }, ...Array.from({ length: 7 }, (_, n) => (i * Math.PI) / 2 + ((n - 3) / 3) * 0.62).map((a) => ({ x: 20 * Math.sin(a), y: -20 * Math.cos(a) }))])),
      leaves: () => { box(-5, -14, 10, 28); box(-14, -5, 28, 10); for (const [x, y] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) { dot(x * 15, y * 15, 5.5); dot(x * 9 + y * 6, y * 9 + x * 6, 5.5); dot(x * 9 - y * 6, y * 9 - x * 6, 5.5); } },
      fan: () => { [0, 1, 2, 3].forEach((i) => poly([[0, 0], [-15, -20], [15, -20]].map(([x, y]) => ({ x: x * [1, 0, -1, 0][i] - y * [0, 1, 0, -1][i], y: x * [0, 1, 0, -1][i] + y * [1, 0, -1, 0][i] })))); dot(0, 0, 7); },
      sabers: () => [1, -1].forEach((m) => { poly([[-17, 15], [-14, 18], [6, 2], [16, -10], [20, -21], [10, -10], [0, 0]].map(([x, y]) => ({ x: x * m, y }))); poly([[-16, 6], [-13, 4], [-5, 14], [-8, 16]].map(([x, y]) => ({ x: x * m, y }))); }),
      square: () => poly([{ x: 0, y: -19 }, { x: 19, y: 0 }, { x: 0, y: 19 }, { x: -19, y: 0 }]),
    };
    shapes[badge]();
  };
  pass(0x2b2419, 1.14);
  pass(color, 1);
}

/** The flag with its upper left corner at (x, y), on the day of `battle` if there is one, or nothing while the picture is not there. */
export function makeStandard(scene: Phaser.Scene, f: Formation, x: number, y: number, scale = 1, battle?: Scenario): Phaser.GameObjects.Container | null {
  if (!scene.textures.exists(KEY)) return null;
  const texture = scene.textures.get(KEY);
  if (!texture.has('blank')) {
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    FRAMES.forEach((name, i) => texture.add(name, 0, (i % ACROSS) * (STANDARD.w + 2 * GAP) + GAP, Math.floor(i / ACROSS) * (STANDARD.h + 2 * GAP) + GAP, STANDARD.w, STANDARD.h));
  }
  const { frame, badge, color } = flagOf(f, battle);
  const c = scene.add.container(x, y, [scene.add.image(0, 0, KEY, frame).setOrigin(0)]).setScale(scale);
  if (badge) {
    // the middle of the cloth, which is from 22 to 77 high there, so that the whole badge is on it; a three-cornered one is widest at the pole
    const pennant = /-[1-4]$/.test(frame);
    const g = scene.add.graphics({ x: pennant ? 45 : frame === 'headquarters' ? 60 : 68, y: pennant ? 47 : 49 }).setScale(pennant ? 0.62 : 0.88);
    drawBadge(g, badge, TINTS[color ?? 'red']);
    c.add(g);
  }
  return c;
}
