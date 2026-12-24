// The table of what a unit can do, in the side panel: strength, movement, range, moving and attacking in one
// turn, veteran stars, ammunition, notes.

import type * as Phaser from 'phaser';
import type { UnitRow } from './unitRow';
import { INK, INK_NUM, lettering } from './theme';

const URL_ = new URL('../assets/units/attributes.png', import.meta.url).href;
const KEY = 'unit-attributes';
const ICON = { w: 56, h: 32 };
const HEAD = 24;
const LINE = 0x8a7650;

type Column = 'strength' | 'move' | 'range' | 'both' | 'veteran' | 'supply';
/** What each heading means, its letter if the pictures are missing, and how wide it is, of 256. The order is that of the pictures. */
const COLUMNS: { of: Column; letter: string; means: string; w: number }[] = [
  { of: 'strength', letter: '+', means: 'Strength: its current health, out of 10. With less of it, a unit also hits less hard', w: 48 },
  { of: 'move', letter: 'M', means: 'Movement: how far it can go in a turn. Rough ground costs more', w: 32 },
  { of: 'range', letter: 'R', means: 'Range: how many tiles away it can attack', w: 40 },
  { of: 'both', letter: 'A+', means: 'Attack move: whether it can move and then attack in the same turn', w: 48 },
  { of: 'veteran', letter: '★', means: 'Veterans: a star for each earned in earlier battles of a campaign, and more damage with each', w: 42 },
  { of: 'supply', letter: 'A', means: 'Ammunition left. ∞ means it cannot run out in this battle', w: 46 },
];
const MEDICAL = 'Medical supplies: how often it can still tend a unit beside it';

export function loadAttributes(scene: Phaser.Scene) {
  if (!scene.textures.exists(KEY)) scene.load.spritesheet(KEY, URL_, { frameWidth: ICON.w, frameHeight: ICON.h });
}

/** Draws the table into `into`, `w` wide, by its top left corner, and returns its height. Pointing at a heading says what it means. */
export function drawUnitTable(scene: Phaser.Scene, into: Phaser.GameObjects.Container, row: UnitRow, x: number, y: number, w: number): number {
  const text = (tx: number, ty: number, s: string, size: number, style: '' | 'bold' = '') => scene.add.text(tx, ty, s, { ...lettering(size, style || undefined), color: INK });
  // the notes have a line of their own: beside six columns they would be a word wide
  const under = HEAD + 26;
  const title = text(x + 6, y + under + 3, 'Note', 13, 'bold');
  const note = text(x + 14 + title.width, y + under + 4, row.notes.join(' · '), 13).setWordWrapWidth(w - title.width - 20).setName('unit notes');
  title.setVisible(!!row.notes.length);
  const h = row.notes.length ? under + note.height + 8 : under;
  const g = scene.add.graphics();
  g.fillStyle(LINE, 0.22).fillRect(x, y, w, HEAD);
  g.lineStyle(1, LINE).strokeRect(x + 0.5, y + 0.5, w - 1, h - 1).lineBetween(x, y + HEAD + 0.5, x + w, y + HEAD + 0.5);
  if (row.notes.length) g.lineBetween(x, y + under + 0.5, x + w, y + under + 0.5);
  const tip = scene.add.container(0, 0).setVisible(false);
  into.add([g, title, note]);
  let cx = x;
  COLUMNS.forEach((c, i) => {
    const medical = c.of === 'supply' && row.medical;
    const cw = Math.round((c.w * w) / 256);
    const mid = cx + cw / 2;
    const picture = scene.textures.exists(KEY)
      ? scene.add.image(Math.round(mid), y + HEAD / 2, KEY, medical ? COLUMNS.length : i).setScale(0.62).setTint(INK_NUM)
      : text(mid, y + HEAD / 2, c.letter, 14, 'bold').setOrigin(0.5);
    const value = text(mid, y + HEAD + 4, row[c.of], 15, 'bold').setOrigin(0.5, 0).setName(`unit ${c.of}`);
    if (row[c.of] === '∞') value.setFontFamily('sans-serif').setFontSize(24).setY(y + HEAD - 2); // the pixel letters have only a dot for it
    value.setScale(Math.min(1, (cw - 6) / Math.max(1, value.width)));
    const zone = scene.add.zone(cx, y, cw, under).setOrigin(0).setInteractive().setName(`heading ${c.of}`);
    zone.on('pointerover', () => {
      tip.removeAll(true);
      const says = text(x + 8, y + HEAD + 7, medical ? MEDICAL : c.means, 14).setWordWrapWidth(w - 16).setName('heading means');
      const box = scene.add.rectangle(x, y + HEAD + 1, w, says.height + 13, 0xfff6dc).setOrigin(0).setStrokeStyle(2, INK_NUM);
      tip.add([box, says]).setVisible(true);
    });
    zone.on('pointerout', () => tip.setVisible(false));
    into.add([picture, value, zone]);
    cx += cw;
    if (i < COLUMNS.length - 1) g.lineBetween(cx + 0.5, y, cx + 0.5, y + under);
  });
  into.add(tip);
  return h;
}
