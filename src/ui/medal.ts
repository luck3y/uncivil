// Campaign medals and stars.

import * as Phaser from 'phaser';
import { TUTORIAL } from '../scenario/index';

const SHEET = new URL('../assets/medals/medals.png', import.meta.url).href;
const KEY = 'medals';
const FRAME = { frameWidth: 44, frameHeight: 64 };
/**
 * The battle on each column of the sheet, and the gray medal after them. Bronze, silver and gold are the rows.
 * A battle added later goes at the end, whatever its date, as in EXTRA in art/pixellab/build_medals.py.
 */
const ORDER = [
  TUTORIAL.id, 'bull-run-1861', 'wilsons-creek-1861', 'fort-donelson-1862', 'shiloh-1862', 'gaines-mill-1862', 'second-bull-run-1862', 'antietam-1862',
  'perryville-1862', 'fredericksburg-1862', 'stones-river-1862', 'chancellorsville-1863', 'champion-hill-1863', 'brandy-station-1863', 'gettysburg-1863',
  'chickamauga-1863', 'chattanooga-1863', 'wilderness-1864', 'spotsylvania-1864', 'cold-harbor-1864', 'atlanta-1864', 'cedar-creek-1864', 'franklin-1864',
  'nashville-1864', 'five-forks-1865', 'galveston-1863', 'mobile-bay-1864', 'hampton-roads-1862', 'memphis-1862', 'crater-1864', 'new-orleans-1862', 'port-hudson-1863', 'island-10-1862', 'corinth-1862', 'seven-pines-1862', 'pea-ridge-1862', 'iuka-1862', 'olustee-1864', 'chantilly-1862', 'malvern-hill-1862', 'sailors-creek-1865', 'bentonville-1865', 'fort-sumter-1861', 'fort-henry-1862', 'plum-point-1862', 'vicksburg-1863', 'kennesaw-1864', 'glorieta-1862', 'fort-wagner-1863', 'fort-sanders-1863', 'new-market-1864', 'monocacy-1864', 'winchester-1862', 'appomattox-1865', 'jonesborough-1864', 'resaca-1864', 'petersburg-1864', 'third-winchester-1864', 'westport-1864', 'prairie-grove-1862', 'fort-fisher-1865',
];
const COLUMNS = ORDER.length + 1;

const HONORS = new URL('../assets/medals/honors.png', import.meta.url).href;
/** Frames of the honors sheet. */
const CAMPAIGN_MEDAL = { union: 0, confederate: 1 };
const WREATH = 2;
const BOX = 3;

export function loadMedals(scene: Phaser.Scene) {
  loadStars(scene);
  if (!scene.textures.exists(KEY)) scene.load.spritesheet(KEY, SHEET, FRAME);
  if (!scene.textures.exists('honors')) scene.load.spritesheet('honors', HONORS, { frameWidth: 64, frameHeight: 64 });
}

function honor(scene: Phaser.Scene, frame: number, x: number, y: number, scale: number) {
  const loaded = scene.textures.exists('honors');
  if (loaded) scene.textures.get('honors').setFilter(Phaser.Textures.FilterMode.NEAREST);
  return scene.add.image(Math.round(x), Math.round(y), 'honors', frame).setScale(scale).setVisible(loaded);
}

/** The medal for winning a campaign as `side`, centred on (x, y). One not won yet is a dark shape. */
export function makeCampaignMedal(scene: Phaser.Scene, side: 'union' | 'confederate', won: boolean, x: number, y: number, scale: number): Phaser.GameObjects.Container {
  const c = scene.add.container(Math.round(x), Math.round(y));
  if (won) c.add(honor(scene, WREATH, 0, 13 * scale, scale + 1));
  const medal = honor(scene, CAMPAIGN_MEDAL[side], 0, 0, scale);
  if (!won) medal.setTint(0x8b7d5a).setAlpha(0.45);
  c.add(medal);
  return c;
}

/** The open medal box, centred on (x, y). */
export const makeMedalBox = (scene: Phaser.Scene, x: number, y: number, scale: number) => honor(scene, BOX, x, y, scale);

/** The medal for a battle, with its centre at (x, y): bronze, silver or gold for 1 to 3 stars, or a plain gray one for 0. */
export function makeMedal(scene: Phaser.Scene, battle: string, stars: number, x: number, y: number, scale: number): Phaser.GameObjects.Image {
  const column = ORDER.indexOf(battle);
  const loaded = scene.textures.exists(KEY);
  if (loaded) scene.textures.get(KEY).setFilter(Phaser.Textures.FilterMode.NEAREST);
  return scene.add
    .image(Math.round(x), Math.round(y), KEY, stars && column >= 0 ? (stars - 1) * COLUMNS + column : COLUMNS - 1)
    .setScale(scale)
    .setVisible(loaded);
}

/** Gold and gray stars, from the medal sheets. Each row has them 46, 26 and 20 pixels wide, side by side. */
const STARS = new URL('../assets/medals/stars.png', import.meta.url).href;
const STAR_SIZES = [46, 26, 20];

export function loadStars(scene: Phaser.Scene) {
  if (!scene.textures.exists('stars')) scene.load.image('stars', STARS);
}

/** The star picture for a size of about 13 * scale pixels. */
function starFrame(scene: Phaser.Scene, earned: boolean, scale: number): string {
  const size = scale >= 3 ? 46 : scale >= 2 ? 26 : 20;
  const name = `${earned ? 'on' : 'off'}-${size}`;
  const texture = scene.textures.get('stars');
  if (!texture.has(name)) {
    const x = STAR_SIZES.slice(0, STAR_SIZES.indexOf(size)).reduce((a, b) => a + b, 0);
    texture.add(name, 0, x, earned ? 0 : 46, size, size);
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  }
  return name;
}

/** A single star, earned or still to earn, centred on (x, y), about 13 * scale pixels across. */
export function makeStar(scene: Phaser.Scene, earned: boolean, x: number, y: number, scale: number): Phaser.GameObjects.Image {
  const loaded = scene.textures.exists('stars');
  return scene.add.image(Math.round(x), Math.round(y), 'stars', loaded ? starFrame(scene, earned, scale) : undefined)
    .setAlpha(earned ? 1 : 0.5) // so that a star still to earn is not taken for silver
    .setVisible(loaded);
}

/** A row of three stars, `earned` of them bright, centred on (x, y). */
export function makeStars(scene: Phaser.Scene, earned: number, x: number, y: number, scale: number): Phaser.GameObjects.Image[] {
  const step = scale >= 3 ? 50 : scale >= 2 ? 30 : 23;
  return [0, 1, 2].map((i) => makeStar(scene, i < earned, x + (i - 1) * step, y, scale));
}
