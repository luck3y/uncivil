// The campaign's map of the war: the eastern United States in 1861-65, with a marker for every battle.

import * as Phaser from 'phaser';
import { lettering, INK } from './theme';
import { makeButton } from './widgets';

export type Theater = 'East' | 'West';

type LatLon = [number, number];

/** Where each battle was fought, latitude and longitude. */
export const BATTLE_PLACES: Record<string, LatLon> = {
  'bull-run-1861': [38.81, -77.52],
  'wilsons-creek-1861': [37.11, -93.42],
  'fort-donelson-1862': [36.49, -87.86],
  'hampton-roads-1862': [36.98, -76.32],
  'shiloh-1862': [35.14, -88.34],
  'memphis-1862': [35.17, -90.07],
  'gaines-mill-1862': [37.57, -77.28],
  'second-bull-run-1862': [38.83, -77.56],
  'antietam-1862': [39.47, -77.74],
  'perryville-1862': [37.67, -84.97],
  'fredericksburg-1862': [38.3, -77.47],
  'stones-river-1862': [35.88, -86.43],
  'galveston-1863': [29.3, -94.79],
  'chancellorsville-1863': [38.31, -77.64],
  'champion-hill-1863': [32.31, -90.51],
  'brandy-station-1863': [38.52, -77.89],
  'gettysburg-1863': [39.82, -77.23],
  'chickamauga-1863': [34.94, -85.26],
  'chattanooga-1863': [35.03, -85.29],
  'wilderness-1864': [38.32, -77.75],
  'spotsylvania-1864': [38.2, -77.6],
  'cold-harbor-1864': [37.59, -77.29],
  'atlanta-1864': [33.75, -84.39],
  'mobile-bay-1864': [30.24, -88.03],
  'cedar-creek-1864': [39.02, -78.29],
  'franklin-1864': [35.92, -86.87],
  'nashville-1864': [36.16, -86.78],
  'five-forks-1865': [37.14, -77.62],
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
 * The picture is not drawn to an exact projection, so the battles are placed by these.
 */
const LANDMARKS: [number, number, number, number][] = [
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
  onClick?: () => void;
}

const FILL: Record<MarkerState, number> = { next: 0xf0b92c, open: 0xf0b92c, closed: 0xa8a297, union: 0x2f4e8c, confederate: 0x9a2f22 };

/** Where the map is looking, kept between visits to the campaign screen. Centre in whole-map units. */
const view = { zoom: 1, cx: MAP_W / 2, cy: MAP_H / 2 };
const MAX_ZOOM = 6;
const DRAWN_KEY = 'war-map-drawn';
const R = 17; // a marker's size, the same at every zoom

/** A five-pointed star around x, y. */
function star(x: number, y: number, outer: number, inner: number): Phaser.Math.Vector2[] {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? inner : outer;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    return new Phaser.Math.Vector2(x + r * Math.cos(a), y + r * Math.sin(a));
  });
}

/**
 * Draw the map, MAP_W by MAP_H, with its top left corner at x, y, and the battles' markers. The wheel zooms, a drag
 * moves the map, and buttons zoom, or show the whole map or one theater. Returns everything it made.
 */
export function drawWarMap(scene: Phaser.Scene, x: number, y: number, markers: MapMarker[]): Phaser.GameObjects.GameObject[] {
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

    // markers, pushed apart where battles were fought close together
    const shown = markers.map((_, i) => i).filter((i) => inside(onScreen(homes[i]), 2));
    const anchors = shown.map((i) => onScreen(homes[i]));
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
        spots[i].lerp(anchors[i], 0.02); // stay near home
        spots[i].x = Phaser.Math.Clamp(spots[i].x, left + R + 2, left + MAP_W - R - 2);
        spots[i].y = Phaser.Math.Clamp(spots[i].y, top + R + 2, top + MAP_H - R - 2);
      }
    }
    const lines = scene.add.graphics();
    layer.push(lines);
    shown.forEach((mi, k) => {
      const m = markers[mi];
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
      const zone = scene.add.zone(p.x, p.y, 2 * r + 2, 2 * r + 2).setInteractive({ useHandCursor: !!m.onClick });
      layer.push(g, zone);
      zone.on('pointerover', () => {
        tipText.setText(m.label);
        const tw = tipText.width + 16;
        const th = tipText.height + 10;
        tipBack.clear().fillStyle(0xf6eed6, 1).fillRect(0, 0, tw, th).lineStyle(2, 0x26211a, 1).strokeRect(0, 0, tw, th);
        tipText.setPosition(8, 5);
        const tx = Phaser.Math.Clamp(p.x - tw / 2, left, left + MAP_W - tw);
        const ty = p.y - r - th - 6 < top ? p.y + r + 6 : p.y - r - th - 6;
        tip.setPosition(tx, ty).setVisible(true);
      });
      zone.on('pointerout', () => tip.setVisible(false));
      if (m.onClick) zone.on('pointerdown', () => m.onClick!());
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
    const spots = markers.map((m, i) => (!theater || m.theater === theater ? homes[i] : null)).filter((p): p is Phaser.Math.Vector2 => !!p);
    if (!theater || !spots.length) {
      view.zoom = 1;
      view.cx = MAP_W / 2;
      view.cy = MAP_H / 2;
    } else {
      const xs = spots.map((p) => p.x);
      const ys = spots.map((p) => p.y);
      const w = Math.max(...xs) - Math.min(...xs) + 80;
      const h = Math.max(...ys) - Math.min(...ys) + 50;
      view.zoom = Phaser.Math.Clamp(Math.min(MAP_W / w, MAP_H / h), 1, MAX_ZOOM);
      view.cx = (Math.max(...xs) + Math.min(...xs)) / 2;
      view.cy = (Math.max(...ys) + Math.min(...ys)) / 2;
    }
    render();
  };

  const over = (p: Phaser.Input.Pointer) => p.x >= left && p.x <= left + MAP_W && p.y >= top && p.y <= top + MAP_H;
  const onWheel = (p: Phaser.Input.Pointer, _over: unknown, _dx: number, dy: number) => {
    if (over(p) && dy) zoomAt(p.x, p.y, dy < 0 ? 1.25 : 0.8);
  };
  let drag: { x: number; y: number } | null = null;
  pad.on('pointerdown', (p: Phaser.Input.Pointer) => (drag = { x: p.x, y: p.y }));
  const onMove = (p: Phaser.Input.Pointer) => {
    if (!drag || !p.isDown) return;
    if (Math.abs(p.x - drag.x) + Math.abs(p.y - drag.y) < 3) return;
    view.cx -= (p.x - drag.x) / view.zoom;
    view.cy -= (p.y - drag.y) / view.zoom;
    drag = { x: p.x, y: p.y };
    render();
  };
  const onUp = () => (drag = null);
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

  // buttons: zoom in the top right corner, over the sea; views in the bottom left, over Texas
  const button = (bx: number, by: number, w: number, label: string, act: () => void) => {
    const b = makeButton(scene, bx, by, w, 30, label, act, { fontSize: label.length > 2 ? 14 : 20 }).setDepth(30);
    made.push(b);
  };
  button(left + MAP_W - 44, top + 8, 36, '+', () => zoomAt(left + MAP_W / 2, top + MAP_H / 2, 1.5));
  button(left + MAP_W - 44, top + 44, 36, '−', () => zoomAt(left + MAP_W / 2, top + MAP_H / 2, 1 / 1.5));
  button(left + 8, top + MAP_H - 38, 66, 'All', () => show());
  button(left + 80, top + MAP_H - 38, 66, 'West', () => show('West'));
  button(left + 152, top + MAP_H - 38, 66, 'East', () => show('East'));

  render();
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
