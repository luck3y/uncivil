// The Units tab of a battle's box: the Union on the left and the Confederates on the right, each a tree of commanders and
// their units, with faces, stars of rank, corps flags, veteran stars, and what is special about a unit.

import * as Phaser from 'phaser';
import type { VeteranNews } from '../campaign';
import type { GameState, Side, Unit } from '../engine/types';
import { armyTree, type TreeRow } from '../scenario/armyTree';
import { everyone, type Person } from '../scenario/people';
import { corpsOf, makeCorpsFlag } from './corps';
import { makeUnitIcon } from './draw';
import { linkWords } from './links';
import { makePortrait } from './portraits';
import { INK, lettering, SIDE_COLORS } from './theme';
import { sideBadge } from './warMap';
import { makeScrollbar, pointIn } from './widgets';

/** The list scrolls by lines of this height: a row takes two of them, and each note one more. */
const LINE = 19;
const INDENT = 16;
const BAR = 22;
const GRAY = '#6b5d42';

interface Placed {
  row: TreeRow;
  at: number;
  lines: number;
}

/** Draws both armies into `into`, in the box from (x, y). `open` shows somebody's page, and `paused` says when the wheel is not for these lists. `ended`: the units say how they came out of the battle, and which veteran stars it won and cost. */
export function drawUnits(scene: Phaser.Scene, into: Phaser.GameObjects.Container, state: GameState, x: number, y: number, w: number, h: number, open: (p: Person) => void, paused: () => boolean, ended: VeteranNews[] | null = null): void {
  const gap = 24;
  const half = Math.floor((w - gap) / 2);
  into.add(scene.add.rectangle(x + w / 2 - 1, y, 2, h, 0x8b7d5a).setOrigin(0));
  const corps = corpsOf(state).list;
  (['union', 'confederate'] as Side[]).forEach((side, n) => {
    const left = x + n * (half + gap);
    const placed: Placed[] = [];
    let total = 0;
    for (const row of armyTree(state, side, ended)) {
      const lines = 2 + (row.kind === 'unit' ? row.notes.length + (row.news ? 1 : 0) : 0);
      placed.push({ row, at: total, lines });
      total += lines;
    }
    const units = placed.filter((p) => p.row.kind === 'unit').length;
    const lost = placed.filter((p) => p.row.kind === 'unit' && p.row.fate === 'lost').length;
    into.add(sideBadge(scene, left + 10, y + 11, side, 18));
    into.add(scene.add.text(left + 28, y, `${SIDE_COLORS[side].name}: ${units} unit${units === 1 ? '' : 's'}${ended ? `, ${lost || 'none'} eliminated` : ''}`, { ...lettering(19, 'bold'), color: SIDE_COLORS[side].css }));
    const top = y + 32;
    const visible = Math.floor((h - 32) / LINE);
    const room = half - BAR - 8;
    const list = scene.add.container(0, 0);
    into.add(list);
    const show = (from: number) => {
      list.removeAll(true);
      // the lines of the tree lie under everything else
      const g = scene.add.graphics().lineStyle(1, 0x8b7d5a, 0.8);
      list.add(g);
      for (const p of placed) if (p.at >= from && p.at + p.lines <= from + visible) drawRow(p, top + (p.at - from) * LINE, g);
    };
    const drawRow = ({ row, lines }: Placed, ry: number, g: Phaser.GameObjects.Graphics) => {
      const mid = ry + LINE;
      const start = left + row.depth * INDENT;
      if (row.depth) g.lineBetween(start - INDENT / 2, ry, start - INDENT / 2, mid).lineBetween(start - INDENT / 2, mid, start, mid);
      const words = (tx: number, ty: number, s: string, size: number, color: string, most: number, style: '' | 'bold' = '') => {
        const t = scene.add.text(tx, ty, s, { ...lettering(size, style || undefined), color }).setOrigin(0, 0.5);
        list.add(t.setScale(Math.min(1, Math.max(1, most) / Math.max(1, t.width))));
        return t;
      };
      const end = left + room;
      const link = (t: Phaser.GameObjects.Text, id: string, at: number, length: number) => {
        const who = id && everyone().find((p) => p.character.id === id);
        if (who) linkWords(scene, list, t, at, length, `link to ${id}`, () => open(who));
      };
      if (row.kind === 'command') {
        list.add(makePortrait(scene, row.person, start + 15, mid, 34));
        const entry = corps.find((e) => e.command === row.command);
        const flag = entry && makeCorpsFlag(scene, end, mid, entry, 'right');
        if (flag) list.add(flag);
        const tx = start + 36;
        const most = end - tx - (flag ? flag.width + 6 : 0);
        const name = words(tx, mid - 8, row.name, 15, INK, most, 'bold');
        link(name, row.person.id, 0, row.name.length);
        const stars = row.stars ? words(tx, mid + 9, '★'.repeat(row.stars), 11, '#b07d12', most) : null;
        const skip = stars ? stars.width + 5 : 0;
        words(tx + skip, mid + 9, row.post, 12, GRAY, most - skip);
        return;
      }
      const { unit } = row;
      const gone = row.fate === 'lost';
      const later = row.fate === 'coming';
      list.add(makeUnitIcon(scene, unit as Unit, start + 15, mid, 28).setAlpha(gone ? 0.45 : 1));
      const health = scene.add.text(end, mid, row.state, { ...lettering(13, 'bold'), color: gone ? '#b3261e' : later ? '#8a5a12' : INK }).setOrigin(1, 0.5);
      list.add(health);
      const veteran = row.veteran ? scene.add.text(end - health.width - 6, mid, '★'.repeat(row.veteran), { ...lettering(13), color: '#b07d12' }).setOrigin(1, 0.5) : null;
      if (veteran) list.add(veteran);
      let tx = start + 34;
      if (row.person) {
        list.add(makePortrait(scene, row.person, tx + 12, mid, 28).setAlpha(gone ? 0.45 : 1));
        tx += 30;
      }
      const most = end - tx - health.width - (veteran ? veteran.width + 6 : 0) - 8;
      const men = scene.add.text(0, mid - 8, row.men, { ...lettering(12), color: GRAY }).setOrigin(0, 0.5);
      list.add(men);
      const name = words(tx, mid - 8, unit.name, 14, gone ? '#8a8069' : INK, most - men.width - 5, 'bold');
      men.setX(tx + name.displayWidth + 5);
      const leader = words(tx, mid + 8, unit.leader, 12, GRAY, most);
      if (row.person) link(leader, row.person.id, 0, unit.leader.length);
      const below = [...row.notes.map((text) => ({ text, good: false })), ...(row.news ? [{ ...row.news, text: `★ ${row.news.text}` }] : [])];
      below.forEach(({ text, good }, i) => words(start + 34, ry + (2 + i) * LINE + LINE / 2 - 1, text, 12, good ? '#2f6b2a' : '#8f2a1c', end - start - 34));
      if (lines > 2) g.lineBetween(start + 15, mid + 15, start + 15, ry + lines * LINE - LINE / 2).lineBetween(start + 15, ry + lines * LINE - LINE / 2, start + 28, ry + lines * LINE - LINE / 2);
    };
    show(0);
    // each side scrolls by itself, when the pointer is over it
    const over = () => {
      const p = pointIn(into, scene.input.activePointer).x;
      return n ? p >= x + w / 2 : p < x + w / 2;
    };
    into.add(makeScrollbar(scene, left + half - BAR, top, visible * LINE, { total, visible, slim: true, drag: room, onScroll: show, paused: () => paused() || !over() }));
  });
}
