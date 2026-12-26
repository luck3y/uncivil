// The campaign's map of the war: the eastern United States in 1861-65, with a marker for every battle.

import * as Phaser from 'phaser';
import type { Side } from '../engine/types';
import { BATTLE_PLACES } from '../scenario/where';
import { getSideLetters } from './settings';
import { lettering, INK } from './theme';
import { makeButton } from './widgets';
import { COUNTRY, REGIONS, type RegionId } from './regions';
import { inWords, onPoint, onTap, touching } from './touch';

export type Theater = 'East' | 'West';

type LatLon = [number, number];
/** The size of a map on the screen. The pictures are half as large, 344x192. */
export const MAP_W = 688;
export const MAP_H = 384;

const mapKey = (id: RegionId) => `map-${id}`;
const COUNTRY_KEY = 'map-country';
/** Load the maps, in a scene's preload. */
export function loadMaps(scene: Phaser.Scene) {
  for (const id of Object.keys(REGIONS) as RegionId[]) if (!scene.textures.exists(mapKey(id))) scene.load.image(mapKey(id), REGIONS[id].url);
  if (!scene.textures.exists(COUNTRY_KEY)) scene.load.image(COUNTRY_KEY, COUNTRY.url);
}

/** Where the battles beyond a map's edge are. */
const BEYOND: Record<string, string> = { 'glorieta-1862': 'New Mexico', 'fort-sumter-1861': 'Charleston' };

/** Names on the maps. `wide`: only on maps that show no more than so many degrees. */
const TOWNS: [name: string, lat: number, lon: number, wide?: number][] = [
  ['Baltimore', 39.29, -76.61, 12], ['Harrisburg', 40.27, -76.88, 12], ['Frederick', 39.42, -77.41, 4.5], ['Hagerstown', 39.64, -77.72, 4.5], ['Cumberland', 39.65, -78.76, 6],
  ['Winchester', 39.18, -78.16, 6], ['Staunton', 38.15, -79.07, 6], ['Fredericksburg', 38.3, -77.46, 6], ['Charlottesville', 38.03, -78.48, 6], ['Culpeper', 38.47, -78.0, 4.5],
  ['Lynchburg', 37.41, -79.14, 12], ['Petersburg', 37.23, -77.4, 6], ['Norfolk', 36.85, -76.29, 12], ['Danville', 36.59, -79.4, 12], ['Annapolis', 38.97, -76.5, 6], ['Harpers Ferry', 39.32, -77.74, 4.5],
  ['Louisville', 38.25, -85.76], ['Lexington', 38.04, -84.5, 12], ['Bowling Green', 36.99, -86.44, 9], ['Nashville', 36.16, -86.78], ['Knoxville', 35.96, -83.92, 12], ['Chattanooga', 35.05, -85.31, 12],
  ['Memphis', 35.15, -90.05], ['Cairo', 37.0, -89.18, 12], ['Paducah', 37.08, -88.6, 6], ['Jackson', 35.61, -88.81, 6], ['Corinth', 34.93, -88.52, 12], ['Decatur', 34.6, -86.98, 12], ['Dalton', 34.77, -84.97, 6],
  ['Atlanta', 33.75, -84.39], ['Macon', 32.84, -83.63, 12], ['Augusta', 33.47, -81.97, 12], ['Savannah', 32.08, -81.1], ['Charleston', 32.78, -79.93], ['Columbia', 34.0, -81.03, 12], ['Wilmington', 34.23, -77.94],
  ['Raleigh', 35.78, -78.64], ['Charlotte', 35.23, -80.84, 12], ['Montgomery', 32.37, -86.3], ['Mobile', 30.69, -88.04], ['Pensacola', 30.42, -87.22, 23], ['Meridian', 32.36, -88.7, 12],
  ['Vicksburg', 32.35, -90.88], ['Jackson', 32.3, -90.18, 12], ['Natchez', 31.56, -91.4, 12], ['Baton Rouge', 30.45, -91.18, 12], ['New Orleans', 29.95, -90.07], ['Little Rock', 34.75, -92.29],
  ['Shreveport', 32.51, -93.75, 12], ['Galveston', 29.3, -94.8], ['Jacksonville', 30.33, -81.66], ['Tallahassee', 30.44, -84.28, 23], ['St. Louis', 38.63, -90.2], ['Kansas City', 39.1, -94.58], ['Springfield', 37.21, -93.3, 12],
  ['Fort Smith', 35.39, -94.4, 12], ['Fort Scott', 37.84, -94.7, 12], ['Jefferson City', 38.58, -92.17, 12], ['Rolla', 37.95, -91.77, 12],
];
/** States and waters, in larger letters. `from`, `to`: on maps that show this many degrees. */
const LANDS: [name: string, lat: number, lon: number, from: number, to: number, water?: boolean][] = [
  ['UNITED STATES', 39.75, -87.6, 20, 30], ['CONFEDERATE STATES', 32.9, -86.6, 20, 30], ['ATLANTIC OCEAN', 32.6, -76.4, 8, 30, true], ['GULF OF MEXICO', 29.0, -88.0, 8, 30, true], ['CHESAPEAKE BAY', 37.75, -76.12, 0, 6, true],
  ['VIRGINIA', 37.85, -77.95, 0, 6], ['VIRGINIA', 37.15, -79.0, 6, 13], ['MARYLAND', 39.52, -77.0, 0, 6], ['PENNSYLVANIA', 39.86, -78.2, 0, 6], ['WEST VIRGINIA', 38.75, -79.6, 0, 6],
  ['KENTUCKY', 37.45, -86.2, 0, 13], ['KENTUCKY', 36.8, -87.35, 0, 5.5], ['TENNESSEE', 35.6, -87.6, 0, 13], ['MISSISSIPPI', 33.3, -89.4, 0, 13], ['ALABAMA', 33.3, -86.9, 0, 13], ['GEORGIA', 33.25, -83.4, 0, 13],
  ['SOUTH CAROLINA', 34.25, -80.6, 0, 13], ['NORTH CAROLINA', 35.75, -80.0, 0, 13], ['ARKANSAS', 35.2, -92.9, 0, 13], ['LOUISIANA', 31.3, -92.7, 0, 13], ['MISSOURI', 38.2, -93.0, 0, 13], ['KANSAS', 38.35, -96.7, 0, 13],
  ['INDIAN TERRITORY', 35.75, -96.6, 0, 13], ['ILLINOIS', 37.35, -88.95, 0, 5.5],
];

/** Crossed sabers for the battles, four frames of 48x48: gold, gray, blue and red. Stars are drawn if missing. */
export const MARKERS_KEY = 'battle-markers';
export const MARKERS_URL = new URL('../assets/campaign/battle-markers.png', import.meta.url).href;
export const MARKER_FRAME = 48;
const FRAME: Record<MarkerState, number> = { next: 0, open: 0, closed: 1, union: 2, confederate: 3 };

const SEA = 0x5b8b9d;
const EDGE = 0x101c44;

/** Who won, by more than a color: a square for the Union or a circle for the Confederacy, with a U or a C if the player has the letters on. */
export function sideBadge(scene: Phaser.Scene, x: number, y: number, side: Side, size = 15): Phaser.GameObjects.Container {
  const g = scene.add.graphics().fillStyle(FILL[side], 1).lineStyle(1.5, 0xfff8e0, 1);
  const h = size / 2;
  if (side === 'union') g.fillRect(-h, -h, size, size).strokeRect(-h, -h, size, size);
  else g.fillCircle(0, 0, h + 0.5).strokeCircle(0, 0, h + 0.5);
  if (!getSideLetters()) return scene.add.container(x, y, [g]);
  const letter = scene.add.text(0, 0, side === 'union' ? 'U' : 'C', { ...lettering(Math.max(10, size - 3), 'bold'), color: '#fff8e0' }).setOrigin(0.5);
  return scene.add.container(x, y, [g, letter]);
}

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
  /** The stars it was won with, of three, shown over it. */
  stars?: number;
  onClick?: () => void;
}

const FILL: Record<MarkerState, number> = { next: 0xffc21a, open: 0xffc21a, closed: 0xa5abbd, union: 0x2f4e8c, confederate: 0x9a2f22 };

/** Where the map is looking, kept between visits to the campaign screen. Centre in whole-map units. */
const view = { zoom: 1, cx: MAP_W / 2, cy: MAP_H / 2 };
/** Which map is shown. It stays when the scene is drawn again. */
let region: RegionId = 'war';
/** What the view was last put on by itself: a campaign, and how far it had got. */
let viewOf = '';
const MAX_ZOOM = 6;
const ROUTE = 0x5a2f1c;
/** The ring round the battle fought last. */
export const LAST = 0x101c44;
const MARKER = 17; // a marker's size, the same at every zoom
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
 * Draw the map, MAP_W by `high`, with its top left corner at x, y, and the battles' markers. The wheel zooms, a drag
 * moves the map, and buttons zoom, or show the whole map or one theater. Each of `routes` is a list of battles, by id,
 * joined by a line in that order. With `area`, it is that of one campaign: it starts with the `map` of its own country,
 * and goes back to it when `key` changes. A map higher than MAP_H shows less from side to side. Returns everything it made.
 */
export function drawWarMap(scene: Phaser.Scene, x: number, y: number, markers: MapMarker[], routes: string[][] = [], lens?: Phaser.Cameras.Scene2D.Camera, area?: { key: string; ids: string[] | null; map: RegionId }, high = MAP_H): Phaser.GameObjects.GameObject[] {
  /** The zoom at which the picture still fills the window. */
  const least = Math.max(1, high / MAP_H);
  /** Where a pointer is on the map, which a phone looks at through a camera of its own. */
  const spotted = (p: Phaser.Input.Pointer): { x: number; y: number } => (lens ? lens.getWorldPoint(p.x, p.y) : p);
  const R = lens ? 24 : MARKER; // a phone's screen is small
  const left = x;
  const top = y;
  if (area && area.key !== viewOf) region = area.map;
  else if (!area) region = 'war';
  const here = () => REGIONS[region];
  const degrees = () => here().east - here().west;
  // a place on the whole map, 0 to MAP_W across and 0 to MAP_H down
  const base = ([lat, lon]: LatLon) => {
    const r = here();
    return new Phaser.Math.Vector2(((lon - r.west) / (r.east - r.west)) * MAP_W, ((r.north - lat) / (r.north - r.south)) * MAP_H);
  };
  const made: Phaser.GameObjects.GameObject[] = [];
  for (const id of [...(Object.keys(REGIONS) as RegionId[]).map(mapKey), COUNTRY_KEY]) if (scene.textures.exists(id)) scene.textures.get(id).setFilter(Phaser.Textures.FilterMode.NEAREST);

  made.push(scene.add.rectangle(left, top, MAP_W, high, SEA).setOrigin(0));
  const image = scene.add.image(left, top, mapKey(region)).setOrigin(0);
  made.push(image);
  // the background takes drags
  const pad = scene.add.zone(left, top, MAP_W, high).setOrigin(0).setInteractive({ draggable: false, cursor: 'grab' });
  made.push(pad);

  // the whole country in the corner, with a red box around what the map shows
  const small = scene.add.image(left + MAP_W - 6, top + 6, COUNTRY_KEY).setOrigin(1, 0).setScale(2).setDepth(21).setInteractive({ useHandCursor: true });
  const box = scene.add.graphics().setDepth(22);
  onTap(small, () => show());
  made.push(small, box);
  const corner = { x: left + MAP_W - 6 - small.displayWidth, y: top + 6 + small.displayHeight };

  const frame = scene.add.graphics().setDepth(20);
  frame.lineStyle(2, EDGE, 1).strokeRect(left, top, MAP_W, high);
  made.push(frame);

  const tip = scene.add.container(0, 0).setDepth(50).setVisible(false);
  const tipBack = scene.add.graphics();
  const tipText = scene.add.text(0, 0, '', { ...lettering(15, 'bold'), color: INK, lineSpacing: 2 });
  tip.add([tipBack, tipText]);
  made.push(tip);

  let homes: Phaser.Math.Vector2[] = [];
  /** Those beyond the edge of the map, with where they are and which way. Their markers stay at the edge. */
  let beyond: Record<number, { name: string; dx: number; dy: number }> = {};
  const place = () => {
    beyond = {};
    homes = markers.map((m, i) => {
      const p = base(BATTLE_PLACES[m.id]);
      const q = new Phaser.Math.Vector2(Phaser.Math.Clamp(p.x, R + 4, MAP_W - R - 4), Phaser.Math.Clamp(p.y, R + 4, MAP_H - R - 4));
      if (p.x < 0 || p.x > MAP_W || p.y < 0 || p.y > MAP_H) beyond[i] = { name: BEYOND[m.id] ?? '', dx: p.x < 0 ? -1 : p.x > MAP_W ? 1 : 0, dy: p.y < 0 ? -1 : p.y > MAP_H ? 1 : 0 };
      else return p;
      return q;
    });
  };
  let layer: Phaser.GameObjects.GameObject[] = [];
  const tall = lens ? Math.round(Math.min(70, 70 / lens.zoom)) : 30; // the buttons: on a phone, a fingertip
  const zoomWide = lens ? tall + 6 : 48;
  /** On a touch screen, the battle whose name the last tap showed: another tap on it chooses it. */
  let named = '';

  /** The view that shows these markers as large as they fit. */
  const fit = (which: number[], mx: number, my: number, also: Phaser.Math.Vector2[] = []) => {
    const at = [...which.map((i) => homes[i]), ...also];
    const xs = at.map((p) => p.x);
    const ys = at.map((p) => p.y);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    return { zoom: Phaser.Math.Clamp(Math.min(MAP_W / (x1 - x0 + mx), high / (y1 - y0 + my)), least, MAX_ZOOM), cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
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
    const z = (view.zoom = Math.max(least, view.zoom));
    const vw = MAP_W / z;
    const vh = high / z;
    view.cx = Phaser.Math.Clamp(view.cx, vw / 2, MAP_W - vw / 2);
    view.cy = Phaser.Math.Clamp(view.cy, vh / 2, MAP_H - vh / 2);
    const ox = view.cx - vw / 2;
    const oy = view.cy - vh / 2;
    const { width: texW, height: texH } = scene.textures.get(mapKey(region)).getSourceImage();
    image
      .setTexture(mapKey(region))
      .setScale((z * MAP_W) / texW, (z * MAP_H) / texH)
      .setCrop((ox * texW) / MAP_W, (oy * texH) / MAP_H, texW / z, (vh * texH) / MAP_H)
      .setPosition(left - ox * z, top - oy * z);
    const onScreen = (p: Phaser.Math.Vector2) => new Phaser.Math.Vector2(left + (p.x - ox) * z, top + (p.y - oy) * z);
    const inside = (p: Phaser.Math.Vector2, margin: number) => p.x >= left + margin && p.x <= left + MAP_W - margin && p.y >= top + margin && p.y <= top + high - margin;
    small.setVisible(region !== 'war' || z > least);
    box.clear().setVisible(small.visible);
    if (small.visible) {
      // over the wooden frame of the picture
      box.lineStyle(6, EDGE, 1).strokeRect(corner.x + 3, top + 9, small.displayWidth - 6, small.displayHeight - 6);
      const r = here();
      const lon = (v: number) => r.west + (v / MAP_W) * (r.east - r.west);
      const lat = (v: number) => r.north - (v / MAP_H) * (r.north - r.south);
      const bx = (v: number) => corner.x + ((v - COUNTRY.west) / (COUNTRY.east - COUNTRY.west)) * small.displayWidth;
      const by = (v: number) => top + 6 + ((COUNTRY.north - v) / (COUNTRY.north - COUNTRY.south)) * small.displayHeight;
      const [x0, y0, x1, y1] = [bx(lon(ox)), by(lat(oy)), bx(lon(ox + vw)), by(lat(oy + vh))].map(Math.round);
      box.fillStyle(0xc0281c, 0.22).fillRect(x0, y0, x1 - x0, y1 - y0).lineStyle(2, 0xc0281c, 1).strokeRect(x0, y0, x1 - x0, y1 - y0);
    }
    const covered = (p: Phaser.Math.Vector2, m = 0) => small.visible && p.x > corner.x - m && p.y < corner.y + m;

    // the capitals stay where they are, with the name beside them; the battles make room for both
    const capitals = CAPITALS.map((c) => ({ ...c, p: onScreen(base(c.at)) })).filter((c) => inside(c.p, 10) && !covered(c.p, 10));
    const kept: { p: Phaser.Math.Vector2; r: number }[] = [];
    const names = capitals.map((c) => {
      const t = scene.add.text(0, c.p.y, c.name, { ...lettering(13, 'bold'), color: c.side === 'union' ? '#1f3f7d' : '#8e2323' }).setStroke('#fffdf0', 4);
      const end = c.p.x + 11 + t.width;
      const right = end < left + MAP_W - 4 && !(small.visible && end > corner.x - 2 && c.p.y < corner.y + 10); // nor under the small map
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
        spots[i].y = Phaser.Math.Clamp(spots[i].y, top + R + 2, top + high - R - 2);
        if (covered(spots[i], R + 2)) {
          // out from under the small map, the shorter way
          if (spots[i].x - corner.x < corner.y - spots[i].y) spots[i].x = corner.x - R - 2;
          else spots[i].y = corner.y + R + 2;
        }
      }
    }
    // the stars go over a battle, or under it at the top of the map, beside the small one and where a capital's name is
    const written = names.map((n) => n.getBounds());
    const onName = (p: Phaser.Math.Vector2) => written.some((b) => p.x + 21 > b.left && p.x - 21 < b.right && p.y - R - 6 > b.top && p.y - R - 22 < b.bottom);
    const starsAt = (p: Phaser.Math.Vector2) => p.y + (p.y - R - 22 < top || onName(p) || covered(new Phaser.Math.Vector2(p.x + 21, p.y - R - 22), 2) ? 1 : -1) * (R + 14);
    // names of states, waters and towns, wherever no battle is in the way
    const taken: { x0: number; y0: number; x1: number; y1: number }[] = [
      ...spots.map((p) => ({ x0: p.x - R, y0: p.y - R, x1: p.x + R, y1: p.y + R })),
      ...spots.filter((_, k) => sets[k].length === 1 && markers[sets[k][0]].stars).map((p) => ({ x0: p.x - 21, y0: starsAt(p) - 8, x1: p.x + 21, y1: starsAt(p) + 8 })),
      ...names.map((n) => n.getBounds()).map((b) => ({ x0: b.left - 12, y0: b.top, x1: b.right + 12, y1: b.bottom })),
      { x0: left, y0: top, x1: left + (area?.ids ? 190 : 224) * (lens ? 1.25 : 1), y1: top + 14 + tall },
      { x0: left + MAP_W - zoomWide - 12, y0: top + high - 2 * tall - 20, x1: left + MAP_W, y1: top + high },
    ];
    const write = (t: Phaser.GameObjects.Text): boolean => {
      const b = t.getBounds();
      const free = b.left > left + 3 && b.right < left + MAP_W - 3 && b.top > top + 3 && b.bottom < top + high - 3 && !covered(new Phaser.Math.Vector2(b.right, b.top), 4) && !taken.some((k) => b.left < k.x1 && b.right > k.x0 && b.top < k.y1 && b.bottom > k.y0);
      if (!free) {
        t.destroy();
        return false;
      }
      taken.push({ x0: b.left - 2, y0: b.top, x1: b.right + 2, y1: b.bottom });
      layer.push(t);
      return true;
    };
    for (const k of Object.keys(beyond).map(Number)) {
      const i = sets.findIndex((set) => set.includes(k));
      const { name, dx, dy } = beyond[k];
      if (i < 0 || !name) continue;
      const p = spots[i];
      const t = scene.add.text(p.x, p.y, `${dx < 0 ? '◄ ' : ''}${dy > 0 ? '▼ ' : dy < 0 ? '▲ ' : ''}${name}${dx > 0 ? ' ►' : ''}`, { ...lettering(14, 'bold'), color: INK }).setStroke('#fffdf0', 4);
      const onLeft = dx > 0 || (!dx && p.x + R + 12 + t.width > left + MAP_W);
      t.setOrigin(onLeft ? 1 : 0, 0.5).setX(p.x + (onLeft ? -1 : 1) * (R + 6));
      write(t);
    }
    for (const [name, lat, lon, wide] of TOWNS) {
      if (wide && degrees() / z > wide) continue;
      const p = onScreen(base([lat, lon]));
      if (!inside(p, 4)) continue;
      const t = scene.add.text(p.x + 6, p.y, name, { ...lettering(12, 'bold'), color: '#101c44' }).setOrigin(0, 0.5).setStroke('#e9dfbd', 3);
      if (!write(t)) continue;
      layer.push(scene.add.rectangle(p.x, p.y, 6, 6, 0xfffdf0).setStrokeStyle(2, 0x101c44));
    }
    for (const [name, lat, lon, from, to, water] of LANDS) {
      if (degrees() < from || degrees() >= to) continue;
      const p = onScreen(base([lat, lon]));
      write(scene.add.text(p.x, p.y, name, { ...lettering(degrees() > 20 ? 18 : 15, water ? 'italic' : 'bold'), color: water ? '#dcebec' : '#4a2f1d' }).setOrigin(0.5).setAlpha(0.85).setLetterSpacing(3).setStroke(water ? '#3f6f82' : '#d9cc9a', 4));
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
        const part = stops[i] !== stops[i - 1] && clipLine(stops[i - 1], stops[i], left + 2, top + 2, left + MAP_W - 2, top + high - 2);
        if (!part) continue;
        const [a, b] = part;
        // solid, with a light edge: the picture's borders are dashed
        lines.lineStyle(5, 0xfffdf0, 0.7).lineBetween(a.x, a.y, b.x, b.y).lineStyle(2, ROUTE, 1).lineBetween(a.x, a.y, b.x, b.y);
        if (a.distance(b) < 2 * R + 24) continue; // no room between the markers
        const mid = a.clone().lerp(b, 0.5);
        const angle = Math.atan2(b.y - a.y, b.x - a.x);
        const tip3 = [0, 2.5, -2.5].map((t) => new Phaser.Math.Vector2(mid.x + 7 * Math.cos(angle + t), mid.y + 7 * Math.sin(angle + t)));
        lines.fillStyle(ROUTE, 1).fillPoints(tip3, true);
      }
    }
    const hoverable = (p: Phaser.Math.Vector2, r: number, label: string, twice: boolean, onClick?: () => void, name = '') => {
      const zone = scene.add.zone(p.x, p.y, 2 * r + (lens ? 12 : 2), 2 * r + (lens ? 12 : 2)).setInteractive({ useHandCursor: !!onClick }).setName(name);
      layer.push(zone);
      const tell = () => {
        tipText.setText(inWords(label));
        const tw = tipText.width + 16;
        const th = tipText.height + 10;
        tipBack.clear().fillStyle(0xfffdf0, 1).fillRect(0, 0, tw, th).lineStyle(2, 0x101c44, 1).strokeRect(0, 0, tw, th);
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
      g.fillStyle(FILL[c.side], 1).lineStyle(2, 0x101c44, 1);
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
        disc.fillStyle(0x101c44, 1).fillCircle(p.x, p.y, R + 5);
        let from = -Math.PI / 2;
        for (const s of ['union', 'confederate', 'closed'] as const) {
          const to = from + (count(s) / set.length) * 2 * Math.PI;
          if (to > from) disc.fillStyle(FILL[s], 1).slice(p.x, p.y, R + 3, from, to).fillPath();
          from = to;
        }
        disc.fillStyle(0x101c44, 1).fillCircle(p.x, p.y, R - 3).fillStyle(0xfffdf0, 1).fillCircle(p.x, p.y, R - 5);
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
        const ring = scene.add.circle(p.x, p.y, r + 3).setStrokeStyle(3, 0xffc21a, 1);
        scene.tweens.add({ targets: ring, scale: 1.4, alpha: 0, duration: 2200, repeat: -1 });
        layer.push(ring);
      }
      // gold swords are lost on brown mountains without something dark behind them
      if (m.state === 'next' || m.state === 'open') layer.push(scene.add.circle(p.x, p.y, r + 3, 0x101c44, 0.85).setStrokeStyle(2, 0xffc21a, 1));
      if (m.last) layer.push(scene.add.circle(p.x, p.y, r + 6, 0xfff8e0, 0.7).setStrokeStyle(2, LAST, 1));
      let g: Phaser.GameObjects.GameObject;
      if (scene.textures.exists(MARKERS_KEY)) {
        g = scene.add.image(p.x, p.y, MARKERS_KEY, FRAME[m.state]).setScale(((r + 7) * 2) / MARKER_FRAME);
      } else {
        const d = scene.add.graphics();
        d.fillStyle(0x000000, 0.3).fillPoints(star(p.x + 1.5, p.y + 2, r, r * 0.55), true);
        d.fillStyle(FILL[m.state], 1).fillPoints(star(p.x, p.y, r, r * 0.55), true);
        d.lineStyle(2, m.state === 'closed' ? 0x6f6a60 : 0x101c44, 1).strokePoints(star(p.x, p.y, r, r * 0.55), true);
        g = d;
      }
      layer.push(g);
      if (m.state === 'union' || m.state === 'confederate') layer.push(sideBadge(scene, p.x + r, p.y + r - 3, m.state));
      if (m.stars) {
        const row = scene.add.graphics().setName(`stars ${m.stars} ${m.id}`);
        for (let i = 0; i < 3; i++) {
          // one not earned is smaller as well as dark, so that color alone doesn't tell
          const earned = i < m.stars;
          const points = star(p.x + (i - 1) * 14, starsAt(p), earned ? 8 : 5, earned ? 3.6 : 2.2);
          row.fillStyle(earned ? 0xffc21a : 0x6f6a60, 1).fillPoints(points, true).lineStyle(1.5, 0x101c44, 1).strokePoints(points, true);
        }
        layer.push(row);
      }
      hoverable(p, r, m.label, true, m.onClick, `marker ${m.id}`);
    });
  };

  /** Zoom by `by`, keeping the spot under sx, sy on the screen where it is. */
  const zoomAt = (sx: number, sy: number, by: number) => {
    const z = view.zoom;
    const nz = Phaser.Math.Clamp(z * by, least, MAX_ZOOM);
    if (nz === z) return;
    const ox = view.cx - MAP_W / z / 2 + (sx - left) / z; // the spot, on the whole map
    const oy = view.cy - high / z / 2 + (sy - top) / z;
    view.zoom = nz;
    view.cx = ox - (sx - left) / nz + MAP_W / nz / 2;
    view.cy = oy - (sy - top) / nz + high / nz / 2;
    render();
  };
  /** Turn to another map, or back to all of this one. */
  const turnTo = (id: RegionId) => {
    region = id;
    Object.assign(view, { zoom: least, cx: MAP_W / 2, cy: MAP_H / 2 });
    place();
  };
  /** The whole war, or the battles of one theater. */
  const show = (theater?: Theater) => {
    turnTo('war');
    const which = markers.map((_, i) => i).filter((i) => markers[i].theater === theater);
    if (theater && which.length) Object.assign(view, fit(which, 80, 50, theater === 'East' ? CAPITALS.map((c) => base(c.at)) : []));
    view.zoom = Math.max(least, Math.min(view.zoom, 4)); // a single battle needs some country around it
    render();
  };
  /** The map of the campaign's own country. */
  const showArea = () => {
    turnTo(area?.map ?? 'war');
    // a high map doesn't show all of it: what can be fought next has to be in it
    const next = homes[markers.findIndex((m) => m.state === 'next')];
    const half = MAP_W / view.zoom / 2 - R - 8;
    if (next) view.cx = Phaser.Math.Clamp(view.cx, next.x - half, next.x + half);
    render();
  };

  const over = (p: { x: number; y: number }) => p.x >= left && p.x <= left + MAP_W && p.y >= top && p.y <= top + high;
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

  // buttons: zoom in the bottom right corner, views in the top left
  const button = (bx: number, by: number, w: number, label: string, act: () => void) => {
    const b = makeButton(scene, bx, by, w, tall, label, act, { fontSize: lens ? (label.length > 2 ? 18 : 28) : label.length > 2 ? 14 : 20 }).setDepth(30);
    made.push(b);
  };
  const right = left + MAP_W - zoomWide - 8;
  button(right, top + high - 2 * tall - 14, zoomWide, '+', () => zoomAt(left + MAP_W / 2, top + high / 2, 1.5));
  button(right, top + high - tall - 8, zoomWide, '−', () => zoomAt(left + MAP_W / 2, top + high / 2, 1 / 1.5));
  const views: [string, number, () => void][] = [['All', 66, () => show()]];
  if (area?.ids) views.push(['Campaign', 104, showArea]);
  else views.push(['West', 66, () => show('West')], ['East', 66, () => show('East')]);
  let vx = left + 8;
  for (const [label, usual, act] of views) {
    const w = Math.round(usual * (lens ? 1.25 : 1));
    button(vx, top + 8, w, label, act);
    vx += w + 6;
  }

  if (area && area.key !== viewOf) {
    viewOf = area.key;
    showArea();
  } else {
    place();
    render();
  }
  return made;
}
