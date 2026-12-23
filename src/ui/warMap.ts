// The campaign's map of the war: the eastern United States in 1861-65, with a marker for every battle.

import * as Phaser from 'phaser';
import { lettering, INK } from './theme';
import { makeButton } from './widgets';
import { inWords, onPoint, onTap, touching } from './touch';

export type Theater = 'East' | 'West';

type LatLon = [number, number];

/** Where each battle was fought, latitude and longitude. */
export const BATTLE_PLACES: Record<string, LatLon> = {
  'fort-sumter-1861': [32.75, -79.87],
  'bull-run-1861': [38.81, -77.52],
  'wilsons-creek-1861': [37.11, -93.42],
  'fort-henry-1862': [36.5, -88.06],
  'fort-donelson-1862': [36.49, -87.86],
  'pea-ridge-1862': [36.45, -94.03],
  'hampton-roads-1862': [36.98, -76.32],
  'glorieta-1862': [35.0, -98.7], // really at 35.57, -105.76: far off the map, so its marker is at the edge, with a word about it
  'island-10-1862': [36.46, -89.47],
  'shiloh-1862': [35.14, -88.34],
  'new-orleans-1862': [29.36, -89.46],
  'plum-point-1862': [35.67, -89.87],
  'winchester-1862': [39.24, -78.12],
  'seven-pines-1862': [37.52, -77.3],
  'memphis-1862': [35.17, -90.07],
  'gaines-mill-1862': [37.57, -77.28],
  'malvern-hill-1862': [37.41, -77.25],
  'second-bull-run-1862': [38.83, -77.56],
  'chantilly-1862': [38.86, -77.37],
  'antietam-1862': [39.47, -77.74],
  'iuka-1862': [34.8, -88.2],
  'corinth-1862': [34.93, -88.52],
  'perryville-1862': [37.67, -84.97],
  'fredericksburg-1862': [38.3, -77.47],
  'stones-river-1862': [35.88, -86.43],
  'galveston-1863': [29.3, -94.79],
  'chancellorsville-1863': [38.31, -77.64],
  'champion-hill-1863': [32.31, -90.51],
  'vicksburg-1863': [32.35, -90.88],
  'port-hudson-1863': [30.69, -91.28],
  'brandy-station-1863': [38.52, -77.89],
  'gettysburg-1863': [39.82, -77.23],
  'fort-wagner-1863': [32.45, -80.15], // really at 32.73, -79.87: moved down the coast to keep off Fort Sumter's marker
  'chickamauga-1863': [34.94, -85.26],
  'chattanooga-1863': [35.03, -85.29],
  'fort-sanders-1863': [35.97, -83.94],
  'olustee-1864': [30.21, -82.39],
  'wilderness-1864': [38.32, -77.75],
  'spotsylvania-1864': [38.2, -77.6],
  'new-market-1864': [38.66, -78.67],
  'cold-harbor-1864': [37.59, -77.29],
  'kennesaw-1864': [33.98, -84.58],
  'monocacy-1864': [39.37, -77.39],
  'atlanta-1864': [33.75, -84.39],
  'crater-1864': [37.22, -77.38],
  'mobile-bay-1864': [30.24, -88.03],
  'jonesborough-1864': [33.52, -84.35],
  'cedar-creek-1864': [39.02, -78.29],
  'franklin-1864': [35.92, -86.87],
  'nashville-1864': [36.16, -86.78],
  'bentonville-1865': [35.3, -78.32],
  'five-forks-1865': [37.14, -77.62],
  'sailors-creek-1865': [37.31, -78.23],
  'appomattox-1865': [37.38, -78.8],
};

// The part of the country shown. Its shape is that of a 344x192 picture, which the game shows at twice the size.
export const MAP_W = 688;
export const MAP_H = 384;
const WEST = -96;
const EAST = -71;
const NORTH = 40.5;
const SOUTH = 29;

// The coast, from New York round Florida to Texas, with the bottom of the map between the two coasts.
const COAST: LatLon[] = [
  [40.5, -74.0], [40.1, -74.05], [39.75, -74.1], [39.4, -74.4], [38.95, -74.9],
  [39.2, -75.1], [39.55, -75.5], [39.3, -75.4], [38.8, -75.1], [38.45, -75.05], [38.0, -75.25], [37.5, -75.6], [37.1, -75.95],
  [37.6, -75.9], [38.0, -76.0], [38.4, -76.25], [38.9, -76.35], [39.3, -76.2], [39.55, -76.05],
  [39.25, -76.5], [38.9, -76.5], [38.4, -76.4], [38.0, -76.3], [37.6, -76.3], [37.25, -76.4], [37.0, -76.3], [36.95, -76.0],
  [36.5, -75.9], [36.0, -75.6], [35.6, -75.5], [35.25, -75.5], [34.9, -76.1], [34.65, -76.6], [34.6, -77.2], [34.2, -77.8],
  [33.85, -78.0], [33.7, -78.8], [33.2, -79.2], [32.75, -79.9], [32.3, -80.6], [32.0, -80.9], [31.4, -81.3], [30.7, -81.45],
  [30.3, -81.4], [29.9, -81.3], [29.2, -81.0], [29.0, -80.95],
  [29.0, -82.75],
  [29.1, -82.8], [29.7, -83.4], [30.05, -84.0], [29.9, -84.4], [29.65, -85.0], [30.0, -85.5], [30.25, -86.2], [30.35, -87.2],
  [30.25, -87.8], [30.68, -88.05], [30.3, -88.1], [30.35, -88.6], [30.4, -89.1], [30.2, -89.6], [29.6, -89.6], [29.0, -89.3],
  [29.2, -89.9], [29.3, -90.5], [29.5, -91.3], [29.7, -92.2], [29.75, -93.3], [29.6, -94.0], [29.3, -94.8], [29.0, -95.15], [29.0, WEST],
];
const POTOMAC_MOUTH = COAST.findIndex(([lat, lon]) => lat === 38.0 && lon === -76.3); // where the border meets the coast

// The Confederacy's northern border: up the Potomac, along West Virginia and Kentucky, then Missouri.
const BORDER: LatLon[] = [
  [38.0, -76.3], [38.25, -76.95], [38.4, -77.2], [38.85, -77.04], [39.0, -77.25], [39.32, -77.73],
  [38.95, -78.35], [38.6, -78.95], [38.25, -79.5], [37.8, -80.0], [37.5, -80.3], [37.3, -81.2], [37.55, -82.0],
  [37.2, -82.4], [36.6, -83.7], [36.6, -88.05], [36.5, -89.5], [36.0, -89.7], [36.0, -90.4], [36.5, -90.15],
  [36.5, -94.6], [36.5, WEST],
];

const RIVERS: LatLon[][] = [
  // Mississippi
  [[40.5, -91.35], [39.9, -91.4], [38.9, -90.2], [38.6, -90.2], [37.9, -89.9], [37.3, -89.5], [37.0, -89.15],
    [36.6, -89.5], [36.0, -89.7], [35.15, -90.05], [34.5, -90.6], [33.8, -91.1], [33.2, -91.15], [32.35, -90.9], [31.55, -91.4],
    [31.0, -91.6], [30.45, -91.2], [30.05, -90.6], [29.95, -90.05], [29.5, -89.6], [29.1, -89.25]],
  // Ohio
  [[40.45, -80.0], [40.6, -80.5], [39.9, -80.8], [39.3, -81.55], [38.85, -82.1], [38.4, -82.6], [38.7, -83.7], [39.1, -84.5],
    [38.75, -85.4], [38.25, -85.75], [37.95, -86.6], [37.85, -87.6], [37.4, -88.1], [37.15, -88.45], [37.0, -89.15]],
  // Tennessee
  [[35.95, -83.9], [35.6, -84.5], [35.05, -85.3], [34.65, -86.7], [34.8, -87.65], [35.15, -88.25], [35.9, -88.1], [36.5, -88.05],
    [37.07, -88.55]],
  // Cumberland
  [[36.75, -85.6], [36.4, -86.3], [36.17, -86.78], [36.5, -87.4], [36.5, -87.85], [37.1, -88.2]],
  // Potomac
  [[39.6, -78.8], [39.6, -78.2], [39.32, -77.73], [39.0, -77.25], [38.85, -77.04], [38.4, -77.2], [38.25, -76.95], [38.0, -76.3]],
  // James
  [[37.55, -78.8], [37.6, -78.0], [37.53, -77.43], [37.3, -77.1], [37.2, -76.7], [36.97, -76.35]],
  // Rappahannock
  [[38.6, -78.2], [38.5, -77.85], [38.3, -77.46], [38.0, -76.9], [37.6, -76.3]],
];

// The Appalachian Mountains, drawn as a row of little peaks.
const RIDGE: LatLon[] = [[40.3, -78.4], [39.6, -79.1], [38.5, -79.8], [37.5, -80.8], [36.5, -81.8], [35.7, -83.3], [35.0, -84.2]];

// Washington and Richmond are left out: the battles around them would hide their names.
const CITIES: { name: string; at: LatLon; right?: boolean }[] = [
  { name: 'Charleston', at: [32.78, -79.93] },
  { name: 'New Orleans', at: [29.95, -90.07] },
  { name: 'Vicksburg', at: [32.35, -90.88] },
  { name: 'St. Louis', at: [38.63, -90.2] },
  { name: 'Memphis', at: [35.15, -90.05] },
];
/** The PixelLab picture of the map, 344x192 with a frame, shown at twice its size. */
export const WAR_MAP_KEY = 'war-map';
export const WAR_MAP_URL = new URL('../assets/campaign/war-map.png', import.meta.url).href;
/** Crossed sabers for the battles, four frames of 48x48: gold, gray, blue and red. Stars are drawn if missing. */
export const MARKERS_KEY = 'battle-markers';
export const MARKERS_URL = new URL('../assets/campaign/battle-markers.png', import.meta.url).href;
export const MARKER_FRAME = 48;
const FRAME: Record<MarkerState, number> = { next: 0, open: 0, closed: 1, union: 2, confederate: 3 };

/**
 * Places that can be found in the picture, and where: latitude and longitude, then x and y in its 344x192 pixels.
 * The picture is not drawn to an exact projection, so the battles are placed by these. For a new picture, find them
 * again with the dev server's /scripts/landmarks.html.
 */
export const LANDMARKS: [number, number, number, number][] = [
  [37.0, -89.15, 122, 75], // Cairo, where the Ohio meets the Mississippi
  [36.5, -89.5, 121, 82], // the Mississippi at the Tennessee line
  [35.0, -88.15, 139, 100], // the Tennessee River at the Mississippi line
  [36.16, -86.78, 151, 85], // Nashville, on the Cumberland
  [35.05, -85.3, 165, 100], // Chattanooga, on the Tennessee
  [33.75, -84.39, 175, 119], // Atlanta
  [32.35, -90.9, 104, 133], // Vicksburg, on the Mississippi
  [29.1, -89.2, 124, 172], // the mouth of the Mississippi
  [29.7, -93.85, 74, 165], // the mouth of the Sabine
  [37.0, -94.62, 65, 75], // the corner of Missouri, Kansas and the Indian Territory
  [36.5, -94.62, 65, 82], // the corner of Missouri, Arkansas and the Indian Territory
  [29.2, -81.05, 226, 183], // the Florida coast at the bottom edge
  [32.78, -79.93, 240, 126], // Charleston
  [33.85, -78.0, 259, 112], // Cape Fear
  [39.72, -77.5, 259, 39], // the Mason-Dixon line
  [39.55, -76.05, 276, 42], // the head of Chesapeake Bay
  [38.9, -77.04, 259, 47], // Washington, on the Potomac
  [38.0, -76.3, 268, 60], // the mouth of the Potomac
  [37.54, -77.44, 258, 66], // Richmond, on the James
  [36.97, -76.3, 276, 75], // Hampton Roads
  [36.55, -75.9, 278, 81], // the coast at the North Carolina line
  [35.25, -75.5, 282, 98], // Cape Hatteras
];

/** Where a place falls in the picture: a straight fit through the landmarks, bent to pass through each one. */
export function inPicture(lat: number, lon: number): [number, number] {
  // least squares for x = a + b*lon + c*lat, and the same for y
  const solve = (pick: (l: number[]) => number) => {
    const m = [[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]];
    for (const l of LANDMARKS) {
      const row = [1, l[1], l[0]];
      for (let i = 0; i < 3; i++) {
        for (let j = 0; j < 3; j++) m[i][j] += row[i] * row[j];
        m[i][3] += row[i] * pick(l);
      }
    }
    for (let i = 0; i < 3; i++) {
      for (let r = i + 1; r < 3; r++) {
        const f = m[r][i] / m[i][i];
        for (let c = i; c < 4; c++) m[r][c] -= f * m[i][c];
      }
    }
    const v = [0, 0, 0];
    for (let i = 2; i >= 0; i--) {
      let rest = m[i][3];
      for (let j = i + 1; j < 3; j++) rest -= m[i][j] * v[j];
      v[i] = rest / m[i][i];
    }
    return (la: number, lo: number) => v[0] + v[1] * lo + v[2] * la;
  };
  const fx = (FIT_X ??= solve((l) => l[2]));
  const fy = (FIT_Y ??= solve((l) => l[3]));
  // nudge by the landmarks' own misfits, the nearer ones counting most
  let wSum = 0;
  let dx = 0;
  let dy = 0;
  for (const l of LANDMARKS) {
    const d2 = (l[0] - lat) ** 2 + (l[1] - lon) ** 2;
    if (d2 < 1e-6) return [l[2], l[3]];
    const w = 1 / d2;
    wSum += w;
    dx += w * (l[2] - fx(l[0], l[1]));
    dy += w * (l[3] - fy(l[0], l[1]));
  }
  return [fx(lat, lon) + dx / wSum, fy(lat, lon) + dy / wSum];
}
/** Work the fit out again, after LANDMARKS has changed (scripts/landmarks.html). */
export const refit = () => void (FIT_X = FIT_Y = undefined);
let FIT_X: ((lat: number, lon: number) => number) | undefined;
let FIT_Y: ((lat: number, lon: number) => number) | undefined;

const SEA = 0x9fb4b4;
const NORTH_LAND = 0xe4dcc4;
const SOUTH_LAND = 0xe9cfae;
const WATER = 0x5f8aa6;
const EDGE = 0x5d5341;

export type MarkerState = 'next' | 'open' | 'closed' | 'union' | 'confederate';

export interface MapMarker {
  id: string;
  /** Shown on hover. */
  label: string;
  state: MarkerState;
  /** For the buttons that show one theater. */
  theater?: Theater;
  /** The battle fought last: it gets a ring, and is never put in a group. */
  last?: boolean;
  onClick?: () => void;
}

const FILL: Record<MarkerState, number> = { next: 0xf0b92c, open: 0xf0b92c, closed: 0xa8a297, union: 0x2f4e8c, confederate: 0x9a2f22 };

/** Where the map is looking, kept between visits to the campaign screen. Centre in whole-map units. */
const view = { zoom: 1, cx: MAP_W / 2, cy: MAP_H / 2 };
/** What the view was last put on by itself: a campaign, and how far it had got. */
let viewOf = '';
const MAX_ZOOM = 6;
const ROUTE = 0x5a2f1c;
/** The ring round the battle fought last. */
export const LAST = 0x26211a;
const DRAWN_KEY = 'war-map-drawn';
const R = 17; // a marker's size, the same at every zoom
/** This many battles or more, each this near the next on the screen, share one marker until the map is zoomed in. */
const CROWD = 4;
const CROWD_GAP = 24;

/** The part of the line from a to b inside a box, or null if it misses it. */
function clipLine(a: Phaser.Math.Vector2, b: Phaser.Math.Vector2, x0: number, y0: number, x1: number, y1: number): [Phaser.Math.Vector2, Phaser.Math.Vector2] | null {
  let from = 0;
  let to = 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  for (const [p, q] of [[-dx, a.x - x0], [dx, x1 - a.x], [-dy, a.y - y0], [dy, y1 - a.y]]) {
    if (p === 0 && q < 0) return null;
    if (p < 0) from = Math.max(from, q / p);
    if (p > 0) to = Math.min(to, q / p);
  }
  return from < to ? [a.clone().lerp(b, from), a.clone().lerp(b, to)] : null;
}

/** A five-pointed star around x, y. */
function star(x: number, y: number, outer: number, inner: number): Phaser.Math.Vector2[] {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return new Phaser.Math.Vector2(x + r * Math.cos(a), y + r * Math.sin(a));
  });
}

/** The two capitals: a star on a blue square for the Union's, and on a red disc for the Confederacy's, so that color isn't all that tells them apart. */
const CAPITALS: { name: string; at: LatLon; side: 'union' | 'confederate'; about: string }[] = [
  { name: 'Washington', at: [38.9, -77.04], side: 'union', about: 'Washington, D.C.\nCapital of the United States' },
  { name: 'Richmond', at: [37.54, -77.44], side: 'confederate', about: 'Richmond, Virginia\nCapital of the Confederacy from May 1861' },
];

/**
 * Draw the map, MAP_W by MAP_H, with its top left corner at x, y, and the battles' markers. The wheel zooms, a drag
 * moves the map, and buttons zoom, or show the whole map or one theater. Each of `routes` is a list of battles, by id,
 * joined by a line in that order. With `area`, the map is that of one campaign: it starts zoomed in to where its `ids`
 * were fought, and does so again when `key` changes. Returns everything it made.
 */
export function drawWarMap(scene: Phaser.Scene, x: number, y: number, markers: MapMarker[], routes: string[][] = [], lens?: Phaser.Cameras.Scene2D.Camera, area?: { key: string; ids: string[] | null }): Phaser.GameObjects.GameObject[] {
  /** Where a pointer is on the map, which a phone looks at through a camera of its own. */
  const spotted = (p: Phaser.Input.Pointer): { x: number; y: number } => (lens ? lens.getWorldPoint(p.x, p.y) : p);
  const left = x;
  const top = y;
  const picture = scene.textures.exists(WAR_MAP_KEY);
  // a place on the whole map, 0 to MAP_W across and 0 to MAP_H down
  const base = ([lat, lon]: LatLon) => {
    if (picture) {
      const [px, py] = inPicture(lat, lon);
      return new Phaser.Math.Vector2((px * MAP_W) / 344, (py * MAP_H) / 192);
    }
    return new Phaser.Math.Vector2(((lon - WEST) / (EAST - WEST)) * MAP_W, ((NORTH - lat) / (NORTH - SOUTH)) * MAP_H);
  };
  const made: Phaser.GameObjects.GameObject[] = [];
  if (!picture && !scene.textures.exists(DRAWN_KEY)) {
    const g = scene.add.graphics();
    drawOutline(g, base);
    g.generateTexture(DRAWN_KEY, MAP_W, MAP_H);
    g.destroy();
  }
  const key = picture ? WAR_MAP_KEY : DRAWN_KEY;
  const texture = scene.textures.get(key);
  texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
  const texW = texture.getSourceImage().width;
  const texH = texture.getSourceImage().height;

  made.push(scene.add.rectangle(left, top, MAP_W, MAP_H, SEA).setOrigin(0)); // the picture's sea is transparent
  const image = scene.add.image(left, top, key).setOrigin(0);
  made.push(image);
  // the background takes drags
  const pad = scene.add.zone(left, top, MAP_W, MAP_H).setOrigin(0).setInteractive({ draggable: false, cursor: 'grab' });
  made.push(pad);

  // lettering: where it goes on the whole map
  const labels: { at: Phaser.Math.Vector2; text: Phaser.GameObjects.Text }[] = [];
  const word = (lat: number, lon: number, spot: [number, number], text: string, size: number, color: string, style = 'bold') => {
    const at = picture ? new Phaser.Math.Vector2((spot[0] * MAP_W) / 344, (spot[1] * MAP_H) / 192) : base([lat, lon]);
    const t = scene.add.text(0, 0, text, { ...lettering(size, style), color }).setOrigin(0.5).setAlpha(0.75);
    labels.push({ at, text: t });
    made.push(t);
  };
  word(39.7, -87.5, [105, 45], 'UNITED STATES', 20, '#3d4a66');
  word(31.4, -87.0, [158, 150], 'CONFEDERATE STATES', 20, '#7a3324');
  word(33.5, -74.5, [300, 120], 'ATLANTIC\nOCEAN', 15, '#3f5a66', 'italic');
  word(29.5, -86.8, [160, 177], 'GULF OF MEXICO', 15, '#3f5a66', 'italic');
  if (markers.some((m) => m.id === 'glorieta-1862')) word(34.0, -94.6, [36, 119], '◄ New Mexico', 13, '#4a4134', 'italic');
  if (!picture)
    for (const c of CITIES) {
      const at = base(c.at).add(new Phaser.Math.Vector2(c.right ? 6 : -6, 0));
      const t = scene.add.text(0, 0, c.name, { ...lettering(12, 'italic'), color: '#4a4134' }).setOrigin(c.right ? 0 : 1, 0.5);
      labels.push({ at, text: t });
      made.push(t);
    }

  const frame = scene.add.graphics().setDepth(20);
  frame.lineStyle(2, EDGE, 1).strokeRect(left, top, MAP_W, MAP_H);
  made.push(frame);

  const tip = scene.add.container(0, 0).setDepth(50).setVisible(false);
  const tipBack = scene.add.graphics();
  const tipText = scene.add.text(0, 0, '', { ...lettering(15, 'bold'), color: INK, lineSpacing: 2 });
  tip.add([tipBack, tipText]);
  made.push(tip);

  const homes = markers.map((m) => base(BATTLE_PLACES[m.id] ?? [SOUTH, WEST]));
  let layer: Phaser.GameObjects.GameObject[] = [];
  /** On a touch screen, the battle whose name the last tap showed: another tap on it chooses it. */
  let named = '';

  /** The view that shows these markers as large as they fit. */
  const fit = (which: number[], mx: number, my: number, also: Phaser.Math.Vector2[] = []) => {
    const at = [...which.map((i) => homes[i]), ...also];
    const xs = at.map((p) => p.x);
    const ys = at.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    return { zoom: Phaser.Math.Clamp(Math.min(MAP_W / (x1 - x0 + mx), MAP_H / (y1 - y0 + my)), 1, MAX_ZOOM), cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  };
  const fitGroup = (which: number[]) => fit(which, 14, 14);

  /** The markers to draw: each alone, but crowds of those that can't be fought next together. */
  const grouped = (shown: number[]): number[][] => {
    const free = shown.filter((i) => !markers[i].last && markers[i].state !== 'next' && markers[i].state !== 'open');
    const groups: number[][] = [];
    const left = new Set(free);
    for (const first of free) {
      if (!left.delete(first)) continue;
      const group = [first];
      for (const i of group) {
        for (const j of left) {
          if (homes[i].distance(homes[j]) * view.zoom > CROWD_GAP) continue;
          group.push(j);
          left.delete(j);
        }
      }
      // no use grouping what a click can't take apart
      if (group.length >= CROWD && fitGroup(group).zoom > view.zoom * 1.2) groups.push(group.sort((a, b) => a - b));
    }
    const taken = new Set(groups.flat());
    return [...shown.filter((i) => !taken.has(i)).map((i) => [i]), ...groups];
  };

  const render = () => {
    for (const o of layer) {
      scene.tweens.killTweensOf(o);
      o.destroy();
    }
    layer = [];
    tip.setVisible(false);
    const z = view.zoom;
    const vw = MAP_W / z;
    const vh = MAP_H / z;
    view.cx = Phaser.Math.Clamp(view.cx, vw / 2, MAP_W - vw / 2);
    view.cy = Phaser.Math.Clamp(view.cy, vh / 2, MAP_H - vh / 2);
    const ox = view.cx - vw / 2;
    const oy = view.cy - vh / 2;
    image
      .setScale((z * MAP_W) / texW, (z * MAP_H) / texH)
      .setCrop((ox * texW) / MAP_W, (oy * texH) / MAP_H, texW / z, texH / z)
      .setPosition(left - ox * z, top - oy * z);
    const onScreen = (p: Phaser.Math.Vector2) => new Phaser.Math.Vector2(left + (p.x - ox) * z, top + (p.y - oy) * z);
    const inside = (p: Phaser.Math.Vector2, margin: number) => p.x >= left + margin && p.x <= left + MAP_W - margin && p.y >= top + margin && p.y <= top + MAP_H - margin;
    for (const l of labels) {
      const p = onScreen(l.at);
      l.text.setPosition(p.x, p.y).setVisible(inside(p, 4));
    }

    // the capitals stay where they are, with the name beside them; the battles make room for both
    const capitals = CAPITALS.map((c) => ({ ...c, p: onScreen(base(c.at)) })).filter((c) => inside(c.p, 10));
    const kept: { p: Phaser.Math.Vector2; r: number }[] = [];
    const names = capitals.map((c) => {
      const t = scene.add.text(0, c.p.y, c.name, { ...lettering(13, 'bold'), color: c.side === 'union' ? '#1f3f7d' : '#8e2323' }).setStroke('#f6eed6', 4);
      const right = c.p.x + 11 + t.width < left + MAP_W - 4;
      t.setOrigin(right ? 0 : 1, 0.5).setX(c.p.x + (right ? 11 : -11)).setDepth(1);
      kept.push({ p: c.p, r: 10 });
      for (let d = 18; d < 11 + t.width; d += 12) kept.push({ p: new Phaser.Math.Vector2(c.p.x + (right ? d : -d), c.p.y), r: 7 });
      return t;
    });

    // markers, pushed apart where battles were fought close together
    const shown = markers.map((_, i) => i).filter((i) => inside(onScreen(homes[i]), 2));
    const sets = grouped(shown);
    const anchors = sets.map((set) => {
      const mid = new Phaser.Math.Vector2();
      for (const i of set) mid.add(homes[i]);
      return onScreen(mid.scale(1 / set.length));
    });
    const spots = anchors.map((a) => a.clone());
    for (let round = 0; round < 300; round++) {
      for (let i = 0; i < spots.length; i++) {
        for (let j = i + 1; j < spots.length; j++) {
          const d = spots[j].clone().subtract(spots[i]);
          let len = d.length();
          if (len >= 2 * R + 2) continue;
          if (len < 0.01) {
            d.setTo(Math.cos(i + j), Math.sin(i + j));
            len = 1;
          }
          const push = d.scale((2 * R + 2 - len) / len / 2);
          spots[i].subtract(push);
          spots[j].add(push);
        }
        for (const { p, r } of kept) {
          const d = spots[i].clone().subtract(p);
          const len = d.length();
          const gap = R + r + (sets[i].length > 1 ? 5 : 0);
          if (len < gap) spots[i].add(len < 0.01 ? new Phaser.Math.Vector2(0, gap) : d.scale((gap - len) / len));
        }
        spots[i].lerp(anchors[i], 0.02); // stay near home
        spots[i].x = Phaser.Math.Clamp(spots[i].x, left + R + 2, left + MAP_W - R - 2);
        spots[i].y = Phaser.Math.Clamp(spots[i].y, top + R + 2, top + MAP_H - R - 2);
      }
    }
    const lines = scene.add.graphics();
    layer.push(lines);
    // the armies' way from battle to battle, with an arrow halfway
    const spotOf = (id: string) => {
      const i = markers.findIndex((m) => m.id === id);
      const k = sets.findIndex((set) => set.includes(i));
      return i < 0 ? null : k < 0 ? onScreen(homes[i]) : spots[k];
    };
    for (const route of routes) {
      const stops = route.map(spotOf).filter((p): p is Phaser.Math.Vector2 => !!p);
      for (let i = 1; i < stops.length; i++) {
        const part = stops[i] !== stops[i - 1] && clipLine(stops[i - 1], stops[i], left + 2, top + 2, left + MAP_W - 2, top + MAP_H - 2);
        if (!part) continue;
        const [a, b] = part;
        // solid, with a light edge: the picture's borders are dashed
        lines.lineStyle(5, 0xf6eed6, 0.7).lineBetween(a.x, a.y, b.x, b.y).lineStyle(2, ROUTE, 1).lineBetween(a.x, a.y, b.x, b.y);
        if (a.distance(b) < 2 * R + 24) continue; // no room between the markers
        const mid = a.clone().lerp(b, 0.5);
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        const tip3 = [0, 2.5, -2.5].map((t) => new Phaser.Math.Vector2(mid.x + 7 * Math.cos(angle + t), mid.y + 7 * Math.sin(angle + t)));
        lines.fillStyle(ROUTE, 1).fillPoints(tip3, true);
      }
    }
    const hoverable = (p: Phaser.Math.Vector2, r: number, label: string, twice: boolean, onClick?: () => void) => {
      const zone = scene.add.zone(p.x, p.y, 2 * r + (lens ? 12 : 2), 2 * r + (lens ? 12 : 2)).setInteractive({ useHandCursor: !!onClick });
      layer.push(zone);
      const tell = () => {
        tipText.setText(inWords(label));
        const tw = tipText.width + 16;
        const th = tipText.height + 10;
        tipBack.clear().fillStyle(0xf6eed6, 1).fillRect(0, 0, tw, th).lineStyle(2, 0x26211a, 1).strokeRect(0, 0, tw, th);
        tipText.setPosition(8, 5);
        const tx = Phaser.Math.Clamp(p.x - tw / 2, left, left + MAP_W - tw);
        const ty = p.y - r - th - 6 < top ? p.y + r + 6 : p.y - r - th - 6;
        tip.setPosition(tx, ty).setVisible(true);
      };
      onPoint(zone, tell, () => tip.setVisible(false));
      if (onClick)
        onTap(zone, () => {
          if (twice && touching() && named !== label) named = label;
          else onClick();
        });
    };
    capitals.forEach((c, i) => {
      const g = scene.add.graphics();
      const { x: cx, y: cy } = c.p;
      g.fillStyle(FILL[c.side], 1).lineStyle(2, 0x26211a, 1);
      if (c.side === 'union') g.fillRect(cx - 8, cy - 8, 16, 16).strokeRect(cx - 8, cy - 8, 16, 16);
      else g.fillCircle(cx, cy, 9).strokeCircle(cx, cy, 9);
      g.fillStyle(0xfff8e0, 1).fillPoints(star(cx, cy, 6.5, 2.8), true);
      layer.push(g, names[i]);
      hoverable(c.p, 9, c.about, false);
    });
    sets.forEach((set, k) => {
      if (set.length > 1) {
        // a crowd: a disc with how many, inside a ring that shows who won what share of them
        const p = spots[k];
        const count = (s: MarkerState) => set.filter((i) => markers[i].state === s).length;
        const disc = scene.add.graphics();
        disc.fillStyle(0x26211a, 1).fillCircle(p.x, p.y, R + 5);
        let from = -Math.PI / 2;
        for (const s of ['union', 'confederate', 'closed'] as const) {
          const to = from + (count(s) / set.length) * 2 * Math.PI;
          if (to > from) disc.fillStyle(FILL[s], 1).slice(p.x, p.y, R + 3, from, to).fillPath();
          from = to;
        }
        disc.fillStyle(0x26211a, 1).fillCircle(p.x, p.y, R - 3).fillStyle(0xf6eed6, 1).fillCircle(p.x, p.y, R - 5);
        const n = scene.add.text(p.x, p.y, `${set.length}`, { ...lettering(16, 'bold'), color: INK }).setOrigin(0.5);
        layer.push(disc, n);
        const parts = [
          [count('union'), 'won by the Union'],
          [count('confederate'), 'won by the Confederates'],
          [count('closed'), 'to come'],
        ].filter(([c]) => c);
        hoverable(p, R + 4, `${set.length} battles close together\n${parts.map(([c, t]) => `${c} ${t}`).join('\n')}\nClick to zoom in`, false, () => {
          Object.assign(view, fitGroup(set));
          render();
        });
        return;
      }
      const m = markers[set[0]];
      const a = anchors[k];
      const p = spots[k];
      if (Phaser.Math.Distance.BetweenPoints(a, p) > 3) {
        lines.lineStyle(1, EDGE, 0.8).lineBetween(a.x, a.y, p.x, p.y);
        lines.fillStyle(EDGE, 1).fillCircle(a.x, a.y, 1.5);
      }
      const r = m.state === 'next' ? R + 2 : R;
      if (m.state === 'next') {
        const ring = scene.add.circle(p.x, p.y, r + 3).setStrokeStyle(3, 0xf0b92c, 1);
        scene.tweens.add({ targets: ring, scale: 1.4, alpha: 0, duration: 1100, repeat: -1 });
        layer.push(ring);
      }
      if (m.last) layer.push(scene.add.circle(p.x, p.y, r + 6, 0xfff8e0, 0.7).setStrokeStyle(2, LAST, 1));
      let g: Phaser.GameObjects.GameObject;
      if (scene.textures.exists(MARKERS_KEY)) {
        g = scene.add.image(p.x, p.y, MARKERS_KEY, FRAME[m.state]).setScale(((r + 7) * 2) / MARKER_FRAME);
      } else {
        const d = scene.add.graphics();
        d.fillStyle(0x000000, 0.3).fillPoints(star(p.x + 1.5, p.y + 2, r, r * 0.55), true);
        d.fillStyle(FILL[m.state], 1).fillPoints(star(p.x, p.y, r, r * 0.55), true);
        d.lineStyle(2, m.state === 'closed' ? 0x6f6a60 : 0x26211a, 1).strokePoints(star(p.x, p.y, r, r * 0.55), true);
        g = d;
      }
      layer.push(g);
      hoverable(p, r, m.label, true, m.onClick);
    });
  };

  /** Zoom by `by`, keeping the spot under sx, sy on the screen where it is. */
  const zoomAt = (sx: number, sy: number, by: number) => {
    const z = view.zoom;
    const nz = Phaser.Math.Clamp(z * by, 1, MAX_ZOOM);
    if (nz === z) return;
    const ox = view.cx - MAP_W / z / 2 + (sx - left) / z; // the spot, on the whole map
    const oy = view.cy - MAP_H / z / 2 + (sy - top) / z;
    view.zoom = nz;
    view.cx = ox - (sx - left) / nz + MAP_W / nz / 2;
    view.cy = oy - (sy - top) / nz + MAP_H / nz / 2;
    render();
  };
  /** Show a part of the map: the battles of a theater, or all of it. */
  const show = (theater?: Theater) => {
    const which = markers.map((_, i) => i).filter((i) => markers[i].theater === theater);
    Object.assign(view, theater && which.length ? fit(which, 80, 50, theater === 'East' ? CAPITALS.map((c) => base(c.at)) : []) : { zoom: 1, cx: MAP_W / 2, cy: MAP_H / 2 });
    view.zoom = Math.min(view.zoom, 4); // a single battle needs some country around it
    render();
  };

  /** The country of the campaign: where all of it is fought, but for a battle far away from the rest, unless it is the next. */
  const showArea = () => {
    if (!area?.ids) return show();
    const at = area.ids.filter((id) => id !== 'fort-sumter-1861' && BATTLE_PLACES[id]).map((id) => base(BATTLE_PLACES[id]));
    markers.forEach((m, i) => (m.state === 'next' || m.state === 'open') && at.push(homes[i]));
    Object.assign(view, fit([], 90, 60, at));
    view.zoom = Math.min(view.zoom, 3.5); // some country around it, and the picture is coarse
    render();
  };

  const over = (p: { x: number; y: number }) => p.x >= left && p.x <= left + MAP_W && p.y >= top && p.y <= top + MAP_H;
  const onWheel = (pointer: Phaser.Input.Pointer, _over: unknown, _dx: number, dy: number) => {
    const p = spotted(pointer);
    if (over(p) && dy) zoomAt(p.x, p.y, dy < 0 ? 1.25 : 0.8);
  };
  let drag: { x: number; y: number } | null = null;
  let spread = 0; // how far apart two fingers were, while they zoom
  pad.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
    const p = spotted(pointer);
    drag = { x: p.x, y: p.y };
    named = '';
  });
  const onMove = (pointer: Phaser.Input.Pointer) => {
    const p = spotted(pointer);
    const fingers = scene.input.manager.pointers.filter((f) => f.wasTouch && f.isDown).map(spotted).filter(over);
    if (fingers.length === 2) {
      const [a, b] = fingers;
      const now = Phaser.Math.Distance.BetweenPoints(a, b);
      if (spread && Math.abs(now / spread - 1) < 0.02) return; // too little to draw it all again
      if (spread) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, now / spread);
      spread = now;
      drag = null;
      return;
    }
    if (!drag || !pointer.isDown) return;
    if (Math.abs(p.x - drag.x) + Math.abs(p.y - drag.y) < 3) return;
    view.cx -= (p.x - drag.x) / view.zoom;
    view.cy -= (p.y - drag.y) / view.zoom;
    drag = { x: p.x, y: p.y };
    render();
  };
  const onUp = () => {
    drag = null;
    spread = 0;
  };
  scene.input.on('wheel', onWheel);
  scene.input.on('pointermove', onMove);
  scene.input.on('pointerup', onUp);
  // when the map goes, by being redrawn or with the scene, its listeners and markers go too
  const done = () => {
    scene.input.off('wheel', onWheel);
    scene.input.off('pointermove', onMove);
    scene.input.off('pointerup', onUp);
    for (const o of layer) {
      scene.tweens.killTweensOf(o);
      o.destroy();
    }
    layer = [];
  };
  pad.once(Phaser.GameObjects.Events.DESTROY, done);

  // buttons: zoom in the top right corner, over the sea; views in the top left, over the plains
  const tall = lens ? 42 : 30;
  const button = (bx: number, by: number, w: number, label: string, act: () => void) => {
    const b = makeButton(scene, bx, by, w, tall, label, act, { fontSize: label.length > 2 ? 14 : 20 }).setDepth(30);
    made.push(b);
  };
  button(left + MAP_W - (lens ? 66 : 56), top + 8, lens ? 58 : 48, '+', () => zoomAt(left + MAP_W / 2, top + MAP_H / 2, 1.5));
  button(left + MAP_W - (lens ? 66 : 56), top + 14 + tall, lens ? 58 : 48, '−', () => zoomAt(left + MAP_W / 2, top + MAP_H / 2, 1 / 1.5));
  button(left + 8, top + 8, 66, 'All', () => show());
  if (area?.ids) button(left + 80, top + 8, 104, 'Campaign', showArea);
  else {
    button(left + 80, top + 8, 66, 'West', () => show('West'));
    button(left + 152, top + 8, 66, 'East', () => show('East'));
  }

  if (area && area.key !== viewOf) {
    viewOf = area.key;
    showArea();
  } else render();
  return made;
}

/** The map the game draws itself, when the picture is missing. */
function drawOutline(g: Phaser.GameObjects.Graphics, at: (p: LatLon) => Phaser.Math.Vector2) {
  g.fillStyle(SEA, 1).fillRect(0, 0, MAP_W, MAP_H);
  // land: the whole country north of the coast, then the Confederacy over it
  const land = [at([NORTH, WEST]), at([NORTH, EAST]), ...COAST.map(at), at([SOUTH, WEST])];
  g.fillStyle(NORTH_LAND, 1).fillPoints(land, true);
  const south = [...BORDER.map(at), ...COAST.slice(POTOMAC_MOUTH).reverse().map(at)];
  g.fillStyle(SOUTH_LAND, 1).fillPoints(south, true);
  g.lineStyle(2, EDGE, 0.9).strokePoints(COAST.slice(0, COAST.length).map(at), false);
  // the border, dashed
  const border = BORDER.map(at);
  g.lineStyle(2, 0x8b3a2a, 0.75);
  for (let i = 1; i < border.length; i++) {
    const a = border[i - 1];
    const b = border[i];
    const steps = Math.max(1, Math.round(Phaser.Math.Distance.BetweenPoints(a, b) / 6));
    for (let s = 0; s < steps; s += 2) {
      const p = a.clone().lerp(b, s / steps);
      const q = a.clone().lerp(b, Math.min(1, (s + 1) / steps));
      g.lineBetween(p.x, p.y, q.x, q.y);
    }
  }
  for (const river of RIVERS) g.lineStyle(2, WATER, 0.9).strokePoints(river.map(at), false);
  // mountains
  const ridge = RIDGE.map(at);
  g.lineStyle(1.5, 0x7a6a4c, 0.8);
  for (let i = 1; i < ridge.length; i++) {
    const a = ridge[i - 1];
    const b = ridge[i];
    const steps = Math.max(1, Math.round(Phaser.Math.Distance.BetweenPoints(a, b) / 12));
    for (let s = 0; s < steps; s++) {
      const p = a.clone().lerp(b, (s + 0.5) / steps);
      g.lineBetween(p.x - 4, p.y + 3, p.x, p.y - 3);
      g.lineBetween(p.x, p.y - 3, p.x + 4, p.y + 3);
    }
  }
  for (const c of CITIES) {
    const p = at(c.at);
    g.fillStyle(INK_HEX, 1).fillRect(p.x - 2, p.y - 2, 4, 4);
  }
}

const INK_HEX = 0x26211a;
