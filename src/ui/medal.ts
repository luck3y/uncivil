// Campaign medals and stars, drawn pixel by pixel.

import * as Phaser from 'phaser';
import { MEDAL_BATTLES } from '../medals';

const W = 32;
const H = 42;
/** Dark edge, shadow, metal, shine and the emblem for one, two and three stars: bronze, silver and gold. */
const METALS = [
  ['#3a1d0e', '#8a4a22', '#c27a3e', '#eab27a', '#4a240f'],
  ['#2a2f38', '#7d8794', '#b9c2cc', '#f2f6fa', '#3a424e'],
  ['#4a2c05', '#b87a12', '#f0b92c', '#ffec9a', '#6a3f06'],
];
/** A medal not won yet. */
const MISSING = ['#8b7d5a', '#c6b78e', '#cfc19a', '#d6c9a5', '#a8996f'];

/** Ribbon colours, from the edge to the middle. */
const RIBBONS = [
  ['#1f3a7a', '#f4ead0', '#a8242c'], ['#2f5c34', '#f0b92c', '#2f5c34'], ['#8fb7d8', '#ffffff', '#2c4f86'], ['#7a1f2b', '#f4ead0', '#2f5c34'],
  ['#2c4f86', '#f0b92c', '#2c4f86'], ['#a8242c', '#2b2419', '#f4ead0'], ['#d9a520', '#2f5c34', '#a8242c'], ['#4f7fb5', '#f4ead0', '#4f7fb5'],
  ['#5a6472', '#a8242c', '#5a6472'], ['#1f3a7a', '#c9d3dc', '#1f3a7a'], ['#3b2a5c', '#f4ead0', '#3b2a5c'], ['#2f5c34', '#f4ead0', '#a8242c'],
];

/** One small picture for each battle, 11 by 9, in the order of MEDAL_BATTLES. */
const EMBLEMS = [
  // Sumter: the fort under its flag
  '.....###...|.....###...|.....#.....|.....#.....|#.#.#.#.#.#|###########|##.##.##.##|###########|###########',
  // Bull Run: the stone wall
  '...........|###.####.##|###.####.##|...........|#.####.####|#.####.####|...........|####.###.##|####.###.##',
  // Wilson's Creek: an oak
  '...#####...|..#######..|.#########.|.#########.|..#######..|....###....|....###....|....###....|..#######..',
  // Fort Donelson: a snowflake
  '.....#.....|..#.###.#..|...#.#.#...|.#..###..#.|###########|.#..###..#.|...#.#.#...|..#.###.#..|.....#.....',
  // Shiloh: the log church
  '.....#.....|....###....|.....#.....|....###....|..#######..|.#########.|.###...###.|.###...###.|.###...###.',
  // Gaines's Mill: the mill wheel
  '...#####...|..#..#..#..|.#.#.#.#.#.|.#..###..#.|.#########.|.#..###..#.|.#.#.#.#.#.|..#..#..#..|...#####...',
  // Second Bull Run: the unfinished railroad
  '..#.....#..|.#########.|..#.....#..|.#########.|..#.....#..|.#########.|..#.....#..|.#########.|..#.....#..',
  // Antietam: the stone bridge
  '...........|...........|.#########.|###########|###########|##..###..##|#....#....#|#....#....#|#....#....#',
  // Perryville: water
  '.....#.....|....###....|....###....|...#####...|..#######..|..##.####..|..##.####..|..###.###..|...#####...',
  // Fredericksburg: boats and planks
  '...........|...........|###########|...........|###########|.###...###.|.###...###.|..#.....#..|...........',
  // Stones River: crossed cannon
  '##.......##|###.....###|.###...###.|..###.###..|...#####...|...#####...|..###.###..|.###...###.|##.......##',
  // Chancellorsville: the moon
  '....####...|...###.....|..###......|..###......|..###......|..###......|..####.....|...######..|....####...',
  // Champion Hill: the hill
  '...........|.....##....|.....###...|.....#.....|....###....|...#####...|..#######..|.#########.|###########',
  // Gettysburg: the clump of trees
  '...##.##...|.####.####.|.####.####.|#####.#####|#####.#####|..#.....#..|..#..#..#..|..#.###.#..|###########',
  // Chickamauga: the rock
  '...........|....####...|...######..|..###.####.|.####.####.|.###.######|####.######|###########|###########',
  // Chattanooga: a mountain above the clouds
  '.....#.....|....###....|...#####...|..###.###..|.###...###.|...........|.###..####.|#####.#####|...........',
  // The Wilderness: fire
  '.....#.....|.....##....|..#.###....|..#####.#..|.#######.#.|.###.#####.|.##...####.|.###...##..|..#######..',
  // Spotsylvania: the angle in the works
  '.....#.....|....###....|...##.##...|..##...##..|.##..#..##.|##..###..##|...##.##...|..##...##..|.##.....##.',
  // Cold Harbor: a spade
  '....###....|....#.#....|.....#.....|.....#.....|...#####...|...#####...|...#####...|...#####...|....###....',
  // Atlanta: a locomotive
  '.#.....###.|.#.....#.#.|###.##.#.#.|##########.|##########.|###########|###########|.##..##.##.|.##..##.##.',
  // Cedar Creek: sunrise
  '.....#.....|.#...#...#.|..#.....#..|....###....|...#####...|##.#####.##|...........|###########|..#######..',
  // Franklin: the farmhouse
  '.......##..|.....#.##..|....#####..|...#######.|..#########|..#.###.#..|..#######..|..###.###..|..###.###..',
  // Nashville: the capitol
  '.....#.....|....###....|...#####...|###########|...........|#.#.#.#.#.#|#.#.#.#.#.#|#.#.#.#.#.#|###########',
  // Five Forks: five roads
  '.....#.....|.....#.....|#....#....#|.##..#..##.|...#####...|....###....|...##.##...|..##...##..|.##.....##.',
];

type Shape = (dx: number, dy: number) => boolean;
const polygon = (n: number, r: number, inner: number): Shape => {
  const points: [number, number][] = [];
  for (let i = 0; i < n * 2; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / n;
    const d = i % 2 ? inner : r;
    points.push([Math.cos(a) * d, Math.sin(a) * d]);
  }
  return (x, y) => {
    let inside = false;
    points.forEach(([ax, ay], i) => {
      const [bx, by] = points[(i + points.length - 1) % points.length];
      if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) inside = !inside;
    });
    return inside;
  };
};
const disc = (r: number): Shape => (x, y) => x * x + y * y <= r * r;
/** The outline of the medal, apart from the disc in its middle that carries the picture. */
const SHAPES: Shape[] = [
  disc(12),
  polygon(5, 14, 8),
  (x, y) => (Math.abs(x) <= 12 && Math.abs(y) <= 3 + Math.abs(x) * 0.4) || (Math.abs(y) <= 12 && Math.abs(x) <= 3 + Math.abs(y) * 0.4),
  polygon(8, 13.5, 10),
  (x, y) => y >= -11 && (y < 2 ? Math.abs(x) <= 11 : Math.abs(x) <= 11 - ((y - 2) * (y - 2)) / 10),
  polygon(6, 14, 9.5),
];

/** The medal for a battle, with its centre at (x, y): bronze, silver or gold for 1 to 3 stars, or an empty place for 0. */
export function makeMedal(scene: Phaser.Scene, battle: string, stars: number, x: number, y: number, scale: number): Phaser.GameObjects.Image {
  const key = `medal-${battle}-${stars}`;
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, W, H)!;
    const i = Math.max(0, MEDAL_BATTLES.findIndex((b) => b.id === battle));
    paint(texture.getContext(), i, stars);
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  return scene.add.image(Math.round(x), Math.round(y), key).setScale(scale);
}

function paint(g: CanvasRenderingContext2D, index: number, stars: number) {
  const metal = stars ? METALS[stars - 1] : MISSING;
  const [edge, shadow, base, shine, dark] = metal;
  const dot = (x: number, y: number, w = 1, h = 1, c = base) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  };
  // the ribbon hangs from a bar and narrows to the ring
  const [outer, stripe, middle] = stars ? RIBBONS[index % RIBBONS.length] : [shadow, shine, shadow];
  for (let y = 3; y < 17; y++) {
    const half = y < 11 ? 9 : 9 - (y - 10);
    for (let dx = -half; dx < half; dx++) {
      const d = Math.abs(dx + 0.5);
      const c = d > half - 1 ? edge : d > 5 ? outer : d > 3 ? stripe : middle;
      dot(16 + dx, y, 1, 1, c);
    }
  }
  dot(5, 0, 22, 5, edge);
  dot(6, 1, 20, 3, base);
  dot(6, 1, 20, 1, shine);
  // the medal itself
  const cx = 16;
  const cy = 28;
  const shape = SHAPES[index % SHAPES.length];
  const solid = (x: number, y: number) => shape(x - cx + 0.5, y - cy + 0.5) || disc(9.6)(x - cx + 0.5, y - cy + 0.5);
  dot(14, 13, 4, 4, edge);
  for (let y = 13; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!solid(x, y)) continue;
      const rim = !solid(x - 1, y) || !solid(x + 1, y) || !solid(x, y - 1) || !solid(x, y + 1);
      const dx = x - cx + 0.5;
      const dy = y - cy + 0.5;
      const r = Math.hypot(dx, dy);
      const lit = dx + dy < 0;
      dot(x, y, 1, 1, rim ? edge : r > 8 && r <= 9 ? (lit ? shadow : shine) : r > 9 ? (lit ? shine : shadow) : base);
    }
  if (!stars) return;
  EMBLEMS[index]?.split('|').forEach((row, j) => [...row].forEach((c, i) => c === '#' && dot(cx - 5 + i - 1, cy - 5 + j, 1, 1, dark)));
}

const STAR = '.....#.....|.....#.....|....###....|....###....|###########|.#########.|..#######..|...#####...|..#######..|..###.###..|.##.....##.';

/** A single star, earned or still to earn, centred on (x, y). */
export function makeStar(scene: Phaser.Scene, earned: boolean, x: number, y: number, scale: number): Phaser.GameObjects.Image {
  const key = earned ? 'star-on' : 'star-off';
  if (!scene.textures.exists(key)) {
    const texture = scene.textures.createCanvas(key, 13, 13)!;
    const g = texture.getContext();
    const rows = STAR.split('|');
    const at = (x: number, y: number) => rows[y]?.[x] === '#';
    for (let y = -1; y < 12; y++)
      for (let x = -1; x < 12; x++) {
        const on = at(x, y);
        if (!on && !at(x - 1, y) && !at(x + 1, y) && !at(x, y - 1) && !at(x, y + 1)) continue;
        g.fillStyle = !on ? (earned ? '#5a3604' : '#8b7d5a') : !earned ? '#d8caa4' : x + y < 10 ? '#ffe680' : '#f0b92c';
        g.fillRect(x + 1, y + 1, 1, 1);
      }
    texture.refresh();
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  return scene.add.image(Math.round(x), Math.round(y), key).setScale(scale);
}

/** A row of three stars, `earned` of them bright, centred on (x, y). */
export function makeStars(scene: Phaser.Scene, earned: number, x: number, y: number, scale: number): Phaser.GameObjects.Image[] {
  return [0, 1, 2].map((i) => makeStar(scene, i < earned, x + (i - 1) * 14 * scale, y, scale));
}
