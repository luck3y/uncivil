// The player's units in the side panel, by kind, the guns first: which there are, and which have orders still to get.
// Pointing at one shows where it stands, however deep in the woods.

import * as Phaser from 'phaser';
import { UNIT_STATS } from '../engine/data';
import type { Unit, UnitType } from '../engine/types';
import { makeUnitIcon } from './draw';
import { makeSilhouette } from './silhouettes';
import { INK, lettering } from './theme';
import { onPoint } from './touch';

/** The few that are easily lost come before the many. */
const ORDER: UnitType[] = ['artillery', 'horse', 'mortar', 'ironclad', 'gunboat', 'cavalry', 'dismounted', 'sharpshooter', 'engineer', 'signal', 'ambulance', 'ordnance', 'wagon', 'civilian', 'infantry'];

export const inOrder = (units: Unit[]): Unit[] => ORDER.flatMap((t) => units.filter((u) => u.type === t));

/** Between two units: less where they are small, so that they can be larger. */
const gapAt = (size: number) => (size < 24 ? 2 : 3);
/** The height of a kind's silhouette: at its smallest, a unit is no lower than most of them. */
const SILHOUETTE = 24;
const LARGEST = 30;
const SMALLEST = 15;

export interface Roster {
  layer: Phaser.GameObjects.Container;
  height: number;
}

/**
 * The units of one side, no more than `w` wide and as large as fit in `h`. One that has acted (`done`) is faded and ticked off.
 * A silhouette before the units of a kind says which it is. `point` gets the units pointed at, or none, and what they are together; `pickKind` the kind whose silhouette is clicked.
 */
export function makeRoster(scene: Phaser.Scene, x: number, y: number, w: number, h: number, units: Unit[], done: (u: Unit) => boolean, point: (units: Unit[], what?: string) => void, pick: (u: Unit) => void, pickKind: (type: UnitType) => void): Roster {
  const layer = scene.add.container(0, 0);
  const groups = ORDER.map((t) => units.filter((u) => u.type === t)).filter((g) => g.length);
  const color = parseInt(INK.slice(1), 16);
  // the name of the kind in words, if there is no picture of it
  const labels = groups.map((g) => {
    const { label } = UNIT_STATS[g[0].type];
    const image = makeSilhouette(scene, g[0].type, SILHOUETTE, color);
    const text = image ? null : scene.add.text(0, 0, label, { ...lettering(12, 'bold'), color: INK });
    const width = image?.shownWidth ?? text!.width;
    const height = image?.displayHeight ?? text!.height;
    const paint = (c: number) => (image?.setTint(c), text?.setTint(c));
    // over the whole of it, and not only its dark parts
    const zone = scene.add.zone(0, 0, width, height).setOrigin(0).setInteractive({ useHandCursor: true });
    onPoint(zone, () => (paint(0xb4500a), point(g, label)), () => (paint(image ? color : 0xffffff), point([])));
    zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
      ev.stopPropagation();
      pickKind(g[0].type);
    });
    return { parts: [image ?? text!, zone], width, height };
  });
  // kinds follow each other on a line, and a label is never parted from its first unit
  const place = (size: number) => {
    const gap = gapAt(size);
    const at: { label: { x: number; y: number }; units: { x: number; y: number }[] }[] = [];
    let cx = 0;
    let cy = 0;
    const line = () => ((cx = 0), (cy += size + gap));
    groups.forEach((g, i) => {
      const lw = labels[i].width + 5;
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
    return { at, height: cy + size };
  };
  let size = LARGEST;
  while (size > SMALLEST && place(size).height > h) size--;
  const { at, height } = place(size);
  const gap = gapAt(size);
  groups.forEach((g, i) => {
    layer.add(labels[i].parts.map((o) => o.setPosition(x + at[i].label.x, y + at[i].label.y + (size - labels[i].height) / 2)));
    g.forEach((u, k) => {
      const cx = x + at[i].units[k].x + size / 2;
      const cy = y + at[i].units[k].y + size / 2;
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
