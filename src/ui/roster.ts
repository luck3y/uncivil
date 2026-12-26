// The player's units in the side panel, by kind, the guns first: which there are, and which have orders still to get.
// Pointing at one shows where it stands, however deep in the woods.

import * as Phaser from 'phaser';
import { UNIT_STATS } from '../engine/data';
import type { Unit, UnitType } from '../engine/types';
import { makeUnitIcon } from './draw';
import { hasSilhouettes, makeSilhouette, silhouetteWidth } from './silhouettes';
import { INK, lettering } from './theme';
import { onPoint } from './touch';

/** The few that are easily lost come before the many. */
const ORDER: UnitType[] = ['artillery', 'horse', 'mortar', 'ironclad', 'gunboat', 'cavalry', 'dismounted', 'sharpshooter', 'engineer', 'signal', 'ambulance', 'ordnance', 'wagon', 'civilian', 'infantry'];

export const inOrder = (units: Unit[]): Unit[] => ORDER.flatMap((t) => units.filter((u) => u.type === t));

/** Between two units: less where they are small, so that they can be larger. */
const gapAt = (size: number) => (size < 24 ? 2 : 3);
/** The box round a kind's silhouette is as high as its units, but never lower than this, and the silhouette has this much room in it on every side. */
const LOWEST_BOX = 22;
const boxAt = (size: number) => Math.max(LOWEST_BOX, size);
const ROOM = 2.5;
const LARGEST = 30;
const SMALLEST = 15;

export interface Roster {
  layer: Phaser.GameObjects.Container;
  height: number;
}

/**
 * The units of one side, no more than `w` wide and as large as fit in `h`. One that has acted (`done`) is faded and ticked off.
 * A silhouette in a dark box heads the units of a kind. `point` gets the units pointed at, or none, and what they are together; `pickKind` the kind whose silhouette is clicked.
 */
export function makeRoster(scene: Phaser.Scene, x: number, y: number, w: number, h: number, units: Unit[], done: (u: Unit) => boolean, point: (units: Unit[], what?: string) => void, pick: (u: Unit) => void, pickKind: (type: UnitType) => void): Roster {
  const layer = scene.add.container(0, 0);
  const groups = ORDER.map((t) => units.filter((u) => u.type === t)).filter((g) => g.length);
  const color = parseInt(INK.slice(1), 16);
  // the name of the kind in words, if there is no picture of it
  const words = groups.map((g) => (hasSilhouettes(scene) ? null : scene.add.text(0, 0, UNIT_STATS[g[0].type].label, { ...lettering(12, 'bold'), color: INK })));
  // a square, but for the kinds that are too wide for one
  const boxWidth = (i: number, box: number) => Math.max(box, Math.ceil(words[i]?.width ?? silhouetteWidth(groups[i][0].type, box - 2 * ROOM)) + 2 * ROOM);
  const makeLabel = (g: Unit[], i: number, bx: number, by: number, box: number) => {
    const { label } = UNIT_STATS[g[0].type];
    const bw = boxWidth(i, box);
    const image = makeSilhouette(scene, g[0].type, box - 2 * ROOM, color);
    const inside = image ?? words[i]!;
    const [iw, ih] = [image?.shownWidth ?? words[i]!.width, image?.displayHeight ?? words[i]!.height];
    inside.setPosition(bx + (bw - iw) / 2, by + (box - ih) / 2);
    const frame = scene.add.rectangle(bx + 0.75, by + 0.75, bw - 1.5, box - 1.5, 0xfffdf0).setOrigin(0).setStrokeStyle(1.5, color);
    const paint = (c: number, on: boolean) => (frame.setStrokeStyle(1.5, c), image?.setTint(c), words[i]?.setTint(on ? c : 0xffffff));
    const zone = scene.add.zone(bx, by, bw, box).setOrigin(0).setInteractive({ useHandCursor: true });
    onPoint(zone, () => (paint(0xb4500a, true), point(g, label)), () => (paint(color, false), point([])));
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      pickKind(g[0].type);
    });
    return [frame, inside, zone];
  };
  // kinds follow each other on a line, and a label is never parted from its first unit
  const place = (size: number) => {
    const gap = gapAt(size);
    const box = boxAt(size);
    const at: { label: { x: number; y: number }; units: { x: number; y: number }[] }[] = [];
    let cx = 0;
    let cy = 0;
    const line = () => ((cx = 0), (cy += box + gap));
    groups.forEach((g, i) => {
      const lw = boxWidth(i, box) + 4;
      if (cx && cx + lw + Math.min(g.length, 3) * (size + gap) - gap > w) line();
      const label = { x: cx, y: cy };
      cx += lw;
      const spots = g.map(() => {
        if (cx + size > w) line();
        const spot = { x: cx, y: cy };
        cx += size + gap;
        return spot;
      });
      at.push({ label, units: spots });
      cx += 7;
    });
    return { at, height: cy + box };
  };
  let size = LARGEST;
  while (size > SMALLEST && place(size).height > h) size--;
  const { at, height } = place(size);
  const gap = gapAt(size);
  const box = boxAt(size);
  groups.forEach((g, i) => {
    layer.add(makeLabel(g, i, x + at[i].label.x, y + at[i].label.y, box));
    g.forEach((u, k) => {
      const cx = x + at[i].units[k].x + size / 2;
      const cy = y + at[i].units[k].y + box / 2;
      const ring = scene.add.rectangle(cx, cy, size + 4, size + 4, 0xb4500a).setVisible(false);
      const over = done(u);
      layer.add([ring, makeUnitIcon(scene, u, cx, cy, size).setAlpha(over ? 0.4 : 1)]);
      if (over) {
        const r = size / 2;
        const tick = scene.add.graphics();
        for (const [width, color] of [[5, 0xfffdf0], [2.5, 0x101c44]]) tick.lineStyle(width, color, 1).beginPath().moveTo(cx - r * 0.1, cy + r * 0.45).lineTo(cx + r * 0.25, cy + r * 0.8).lineTo(cx + r * 0.95, cy - r * 0.05).strokePath();
        layer.add(tick);
      }
      const zone = scene.add.zone(cx, cy, size + gap, size + gap).setInteractive({ useHandCursor: true });
      onPoint(zone, () => (ring.setVisible(true), point([u])), () => (ring.setVisible(false), point([])));
      zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
        ev.stopPropagation();
        pick(u);
      });
      layer.add(zone);
    });
  });
  return { layer, height };
}
