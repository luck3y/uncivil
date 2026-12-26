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
import { wanted } from './phoneSize';
import { makePortrait } from './portraits';
import { INK, lettering, SIDE_COLORS } from './theme';
import { sideBadge } from './warMap';
import { makeButton, makeScrollbar, pointIn } from './widgets';

const SIDES: Side[] = ['union', 'confederate'];
const GRAY = '#55607f';

interface Placed {
  row: TreeRow;
  at: number;
  lines: number;
}

/** Draws both armies into `into`, in the box from (x, y); on a phone one at a time, larger. `open` shows somebody's page, and `paused` says when the wheel is not for these lists. `ended`: the units say how they came out of the battle, and which veteran stars it won and cost. */
export function drawUnits(scene: Phaser.Scene, into: Phaser.GameObjects.Container, state: GameState, x: number, y: number, w: number, h: number, open: (p: Person) => void, paused: () => boolean, ended: VeteranNews[] | null = null): void {
  const corps = corpsOf(state).list;
  const phone = wanted();
  /** How much larger everything is than on a computer. */
  const g = phone ? 1.5 : 1;
  const px = (size: number) => Math.round(size * g);
  /** The list scrolls by lines of this height: a row takes two of them, and each note one more. */
  const LINE = phone ? 26 : 19;
  const INDENT = px(16);
  const bar = phone ? 44 : 22; // the scrollbar

  /** One army, in the column from `left`. `titled`: its name stands over it. */
  const army = (page: Phaser.GameObjects.Container, side: Side, left: number, y: number, half: number, h: number, titled: boolean, over: () => boolean) => {
    const placed: Placed[] = [];
    let total = 0;
    for (const row of armyTree(state, side, ended)) {
      const lines = 2 + (row.kind === 'unit' ? row.notes.length + (row.news ? 1 : 0) : 0);
      placed.push({ row, at: total, lines });
      total += lines;
    }
    if (titled) {
      page.add(sideBadge(scene, left + 10, y + 11, side, 18));
      page.add(scene.add.text(left + 28, y, titleOf(side), { ...lettering(19, 'bold'), color: SIDE_COLORS[side].css }));
    }
    const head = titled ? 32 : 0;
    const top = y + head;
    const visible = Math.floor((h - head) / LINE);
    const room = half - bar - 8;
    const list = scene.add.container(0, 0);
    page.add(list);
    const show = (from: number) => {
      list.removeAll(true);
      // the lines of the tree lie under everything else
      const tree = scene.add.graphics().lineStyle(1, 0x8a97bd, 0.8);
      list.add(tree);
      // the last one may have to leave out notes that don't fit
      for (const p of placed) if (p.at >= from && p.at + 2 <= from + visible) drawRow({ ...p, lines: Math.min(p.lines, from + visible - p.at) }, top + (p.at - from) * LINE, tree);
    };
    const drawRow = ({ row, lines }: Placed, ry: number, tree: Phaser.GameObjects.Graphics) => {
      const mid = ry + LINE;
      const start = left + row.depth * INDENT;
      if (row.depth) tree.lineBetween(start - INDENT / 2, ry, start - INDENT / 2, mid).lineBetween(start - INDENT / 2, mid, start, mid);
      const words = (tx: number, ty: number, s: string, size: number, color: string, most: number, style: '' | 'bold' = '') => {
        const t = scene.add.text(tx, ty, s, { ...lettering(px(size), style || undefined), color }).setOrigin(0, 0.5);
        list.add(t.setScale(Math.min(1, Math.max(1, most) / Math.max(1, t.width))));
        return t;
      };
      const end = left + room;
      const link = (t: Phaser.GameObjects.Text, id: string, at: number, length: number) => {
        const who = id && everyone().find((p) => p.character.id === id);
        if (who) linkWords(scene, list, t, at, length, `link to ${id}`, () => open(who));
      };
      if (row.kind === 'command') {
        list.add(makePortrait(scene, row.person, start + px(15), mid, px(34)));
        const entry = corps.find((e) => e.command === row.command);
        const flag = entry && makeCorpsFlag(scene, end, mid, entry, 'right');
        if (flag) list.add(flag.setScale(g));
        const tx = start + px(36);
        const most = end - tx - (flag ? flag.width * g + 6 : 0);
        const name = words(tx, mid - px(8), row.name, 15, INK, most, 'bold');
        link(name, row.person.id, 0, row.name.length);
        const stars = row.stars ? words(tx, mid + px(9), '★'.repeat(row.stars), 11, '#b07d12', most) : null;
        const skip = stars ? stars.width + 5 : 0;
        words(tx + skip, mid + px(9), row.post, 12, GRAY, most - skip);
        return;
      }
      const { unit } = row;
      const gone = row.fate === 'lost';
      const later = row.fate === 'coming';
      list.add(makeUnitIcon(scene, unit as Unit, start + px(15), mid, px(28)).setAlpha(gone ? 0.45 : 1));
      const health = scene.add.text(end, mid, row.state, { ...lettering(px(13), 'bold'), color: gone ? '#b3261e' : later ? '#8a5a12' : INK }).setOrigin(1, 0.5);
      list.add(health);
      const veteran = row.veteran ? scene.add.text(end - health.width - 6, mid, '★'.repeat(row.veteran), { ...lettering(px(13)), color: '#b07d12' }).setOrigin(1, 0.5) : null;
      if (veteran) list.add(veteran);
      let tx = start + px(34);
      if (row.person) {
        list.add(makePortrait(scene, row.person, tx + px(12), mid, px(28)).setAlpha(gone ? 0.45 : 1));
        tx += px(30);
      }
      const most = end - tx - health.width - (veteran ? veteran.width + 6 : 0) - 8;
      const men = scene.add.text(0, mid - px(8), row.men, { ...lettering(px(12)), color: GRAY }).setOrigin(0, 0.5);
      list.add(men);
      const name = words(tx, mid - px(8), unit.name, 14, gone ? '#6c7696' : INK, most - men.width - 5, 'bold');
      men.setX(tx + name.displayWidth + 5);
      const leader = words(tx, mid + px(8), unit.leader, 12, GRAY, most);
      if (row.person) link(leader, row.person.id, 0, unit.leader.length);
      const below = [...row.notes.map((text) => ({ text, good: false })), ...(row.news ? [{ ...row.news, text: `★ ${row.news.text}` }] : [])];
      below.slice(0, lines - 2).forEach(({ text, good }, i) => words(start + px(34), ry + (2 + i) * LINE + LINE / 2 - 1, text, 12, good ? '#2f6b2a' : '#8f2a1c', end - start - px(34)));
      if (lines > 2) tree.lineBetween(start + px(15), mid + px(15), start + px(15), ry + lines * LINE - LINE / 2).lineBetween(start + px(15), ry + lines * LINE - LINE / 2, start + px(28), ry + lines * LINE - LINE / 2);
    };
    show(0);
    page.add(makeScrollbar(scene, left + half - bar, top, visible * LINE, { total, visible, slim: !phone, drag: room, onScroll: show, paused: () => paused() || !over() }));
  };
  const titleOf = (side: Side) => {
    const units = armyTree(state, side, ended).filter((r) => r.kind === 'unit');
    const lost = units.filter((r) => r.fate === 'lost').length;
    return `${SIDE_COLORS[side].name}: ${units.length} unit${units.length === 1 ? '' : 's'}${ended ? `, ${lost || 'none'} eliminated` : ''}`;
  };

  if (phone) {
    // one at a time, large, with a button for each
    const page = scene.add.container(0, 0);
    into.add(page);
    const turnTo = (side: Side) => {
      page.removeAll(true);
      const wide = (w - 16) / 2;
      SIDES.forEach((s, n) => {
        const bx = x + n * (wide + 16);
        page.add(makeButton(scene, bx, y, wide, 54, titleOf(s), () => s !== side && scene.time.delayedCall(0, () => page.active && turnTo(s)), { fontSize: 22, look: s === side ? (s === 'union' ? 'blue' : 'red') : 'cream' }));
        // a line in the one that is open, for those who can't tell the colors apart
        if (s === side) page.add(scene.add.rectangle(bx + 30, y + 45, wide - 60, 3, 0xffd84a).setOrigin(0));
      });
      army(page, side, x, y + 64, w, h - 64, false, () => true);
    };
    turnTo('union');
    return;
  }
  const gap = 24;
  const half = Math.floor((w - gap) / 2);
  into.add(scene.add.rectangle(x + w / 2 - 1, y, 2, h, 0x8a97bd).setOrigin(0));
  // each side scrolls by itself, when the pointer is over it
  const right = () => pointIn(into, scene.input.activePointer).x >= x + w / 2;
  SIDES.forEach((side, n) => army(into, side, x + n * (half + gap), y, half, h, true, () => right() === !!n));
}
