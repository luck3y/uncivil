// The flag of an army, a corps, a division or a brigade, for the Units screen: a famous one of its own, the badge of a
// Union corps on a headquarters flag, or else the national flag of its side.

import * as Phaser from 'phaser';
import { badgeOf, type Badge } from '../scenario/formationFacts';
import type { Formation } from '../scenario/orderOfBattle';

const KEY = 'standards';
const URL_ = new URL('../assets/flags/standards.png', import.meta.url).href;
const FRAMES = ['union', 'confederate', 'irish', 'texas', 'blank', 'hardee', 'polk', 'vandorn', 'potomac', 'palmetto'] as const;
export const STANDARD = { w: 128, h: 96 };

export function loadStandards(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.image(KEY, URL_);
}

/** The first division of a corps wore its badge in red, the second in white, the third in blue, and a fourth in green. */
const COLORS = [0xc23a2b, 0xc23a2b, 0xf6f2e6, 0x2f56a8, 0x2f8a3c];
export const SAID: Record<Badge, string> = {
  sphere: 'a sphere', trefoil: 'a trefoil', diamond: 'a diamond', triangle: 'a triangle', maltese: 'a Maltese cross', cross: 'a Greek cross', shield: 'a shield', crescent: 'a crescent',
  star: 'a star', acorn: 'an acorn', box: 'a cartridge box', arrow: 'an arrow', heart: 'a heart', square: 'a square',
};
const COLOR_SAID = ['', 'red', 'white', 'blue', 'green'];
/** "Its badge was a trefoil", or for a division with the color: "Its badge was a white trefoil". */
export const badgeSaid = (f: Formation): string | null => {
  const b = badgeOf(f);
  return b && `Badge: ${b.division && COLOR_SAID[b.division] ? SAID[b.badge].replace(/^an? /, `a ${COLOR_SAID[b.division]} `) : SAID[b.badge]}, worn on the cap from 1863 on.`;
};

/** Formations with a flag of their own, by side and name. Only those whose pattern is known: the others have the flag of their side. */
const OWN: [frame: (typeof FRAMES)[number], side: Formation['side'], name: RegExp, said: string][] = [
  ['potomac', 'union', /^Army of the Potomac$/, "the headquarters flag that Meade chose in 1864, with a golden eagle in a silver wreath. Grant is said to have asked if Imperial Caesar was about."],
  ['irish', 'union', /Irish Brigade/, 'a golden harp on green, carried beside the national flag.'],
  ['texas', 'confederate', /Texas Brigade/, 'the Lone Star of Texas.'],
  ['hardee', 'confederate', /^(Hardee's Corps|Cleburne's (old )?Division)/, "the blue flag with a white moon of Hardee's troops. When the others had to change to a new pattern in 1864, Cleburne's division was allowed to keep it."],
  ['polk', 'confederate', /^(Polk's Corps|Cheatham's Division)$/, "the flag of Polk's corps, with the red cross of Saint George. Polk was a bishop."],
  ['vandorn', 'confederate', /^(Army of the West|Army of West Tennessee|Price's (Corps|Division|Wing))$/, "the pattern that Van Dorn gave his troops in 1862, with a crescent and thirteen stars."],
  ['palmetto', 'confederate', /South Carolinians|^(Kershaw|McGowan)'s Brigade$/, 'the palmetto flag of South Carolina, which many of its regiments carried early in the war.'],
];
const ownOf = (f: Formation) => OWN.find(([, side, name]) => f.side === side && name.test(f.name));
/** What the flag of a formation is, where it has one of its own. */
export const flagSaid = (f: Formation): string | null => {
  const own = badgeOf(f) ? undefined : ownOf(f);
  return own ? `Flag: ${own[3]}` : null;
};

function frameOf(f: Formation): (typeof FRAMES)[number] {
  if (badgeOf(f)) return 'blank';
  return ownOf(f)?.[0] ?? f.side;
}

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
      square: () => poly([{ x: 0, y: -19 }, { x: 19, y: 0 }, { x: 0, y: 19 }, { x: -19, y: 0 }]),
    };
    shapes[badge]();
  };
  pass(0x2b2419, 1.14);
  pass(color, 1);
}

/** The flag with its upper left corner at (x, y), or nothing while the picture is not there. */
export function makeStandard(scene: Phaser.Scene, f: Formation, x: number, y: number, scale = 1): Phaser.GameObjects.Container | null {
  if (!scene.textures.exists(KEY)) return null;
  const texture = scene.textures.get(KEY);
  if (!texture.has('blank')) {
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    FRAMES.forEach((name, i) => texture.add(name, 0, i * STANDARD.w, 0, STANDARD.w, STANDARD.h));
  }
  const image = scene.add.image(0, 0, KEY, frameOf(f)).setOrigin(0);
  const c = scene.add.container(x, y, [image]).setScale(scale);
  const b = badgeOf(f);
  if (b) {
    // a white badge needs a colored flag, as the second divisions had
    if (b.division === 2) image.setTint(0x6f8fd0);
    // the middle of the cloth, which is from 22 to 77 high there, so that the whole badge is on it
    const g = scene.add.graphics({ x: 68, y: 49 }).setScale(0.88);
    drawBadge(g, b.badge, COLORS[b.division] ?? COLORS[0]);
    c.add(g);
  }
  return c;
}
