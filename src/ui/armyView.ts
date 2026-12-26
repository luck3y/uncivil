// The Units screen's two large pictures: the wall of armies, and one army on the day of a battle, with a line of its
// battles and commanders below. src/scenario/armyChart.ts says what goes where.

import * as Phaser from 'phaser';
import type { Side, Unit } from '../engine/types';
import type { Scenario } from '../engine/types';
import { kindOf, lanesOf, reigns, rowsOf, said, shortName, sizeOf } from '../scenario/armyChart';
import { menShort } from '../scenario/men';
import { leadersOf, type Day, type Formation, type Post } from '../scenario/orderOfBattle';
import { personNamed } from '../scenario/people';
import { makeUnitIcon } from './draw';
import { makePortrait } from './portraits';
import { makeStandard, STANDARD } from './standards';
import { INK, lettering, SIDE_COLORS } from './theme';
import { onTap } from './touch';
import { sideBadge } from './warMap';
import { makeScrollbar, panel } from './widgets';
import { cut, plainName, tellName, wrapName } from './wrapName';

const FAINT = '#55607f';
const HEAD = '#1d4aa8';
const PAPER = 0xeef3fd;
const LINE = 0x8a97bd;
const GOLD = 0xffc21a;

/** What the pictures borrow from the screen that they are on. */
export interface Pen {
  scene: Phaser.Scene;
  c: Phaser.GameObjects.Container;
  big: boolean;
  fits: (size: number, most: number, style?: string) => (s: string) => boolean;
  /** Whether the wheel is meant for something else. */
  busy: (x: number, w: number) => boolean;
}

interface Box { x: number; y: number; w: number; h: number }

const write = (pen: Pen, into: Phaser.GameObjects.Container, x: number, y: number, s: string, size: number, color: string, most: number, style = '') => {
  const t = pen.scene.add.text(x, y, cut(s, pen.fits(size, most, style)), { ...lettering(size, style), color }).setOrigin(0, 0.5);
  into.add(t);
  return t;
};

/** The first of these that fits, or the last, which is then cut. */
const firstFit = (fits: (s: string) => boolean, ...names: string[]) => names.find(fits) ?? names.at(-1)!;
const shorter = (name: string) => name.replace(/\bDivision\b/, 'Div.');

/** A sheet of paper to press, gold when it is the chosen one. */
function paper(pen: Pen, into: Phaser.GameObjects.Container, { x, y, w, h }: Box, on: boolean, name: string, tap: () => void, fill = PAPER) {
  const r = pen.scene.add.rectangle(x, y, w, h, on ? GOLD : fill).setOrigin(0).setStrokeStyle(on ? 3 : 1, on ? 0x101c44 : LINE).setInteractive({ useHandCursor: true }).setName(name);
  r.on('pointerover', () => on || r.setFillStyle(0xfff0a0)).on('pointerout', () => on || r.setFillStyle(fill));
  onTap(r, tap);
  into.add(r);
  return r;
}

const faces = (f: Formation, battle: Scenario, side: Side, leader: string) => ({ who: personNamed(battle, side, leader), name: plainName(leader), f });

/** All armies, a card each. */
export function drawWall(pen: Pen, box: Box, armies: Formation[], days: (f: Formation) => Day[], top: number, open: (f: Formation) => void, scrolled: (top: number) => void) {
  const { scene, c, big } = pen;
  c.add(panel(scene, box.x, box.y, box.w, box.h));
  const barW = big ? 52 : 44;
  const across = big ? 3 : 4;
  const gap = 10;
  const w = Math.floor((box.w - 32 - barW - gap * (across - 1)) / across);
  // on a phone as many whole rows as fit, and no room left over
  const h = big ? Math.floor((box.h - 18) / Math.round((box.h - 18) / 170)) - gap : 125;
  const visible = Math.floor((box.h - 18) / (h + gap));
  const total = Math.ceil(armies.length / across);
  const cards = scene.add.container(0, 0);
  c.add(cards);
  if (!armies.length) write(pen, c, box.x + 20, box.y + 40, 'Nothing fits that.', big ? 22 : 16, FAINT, box.w - 40);
  const show = (row: number) => {
    scrolled(row);
    cards.removeAll(true);
    armies.slice(row * across, (row + visible) * across).forEach((f, i) => {
      const x = box.x + 16 + (i % across) * (w + gap);
      const y = box.y + 14 + Math.floor(i / across) * (h + gap);
      paper(pen, cards, { x, y, w, h }, false, `army ${f.name}`, () => open(f));
      // a stripe and a letter tell the sides apart
      cards.add(scene.add.rectangle(x, y, 5, h, SIDE_COLORS[f.side].main).setOrigin(0));
      const scale = big ? 0.9 : 0.72;
      const flag = makeStandard(scene, f, x + 8, y + 4, scale);
      if (flag) cards.add(flag);
      const tx = x + 14 + STANDARD.w * scale;
      const most = x + w - 8 - tx;
      const [size, less] = big ? [21, 17] : [15, 12];
      const { first, more } = tellName(f.name, pen.fits(size, most, 'bold'), pen.fits(less, most));
      let ty = y + (big ? 20 : 16);
      write(pen, cards, tx, ty, first, size, SIDE_COLORS[f.side].css, most, 'bold');
      for (const line of more) write(pen, cards, tx, (ty += big ? 22 : 16), line, less, SIDE_COLORS[f.side].css, most);
      const its = days(f);
      const years = [its[0], its.at(-1)!].map((d) => d.battle.id.slice(-4));
      const when = `${kindOf(f) === 'Army' ? '' : `${kindOf(f)}, `}${years[0]}${years[1] !== years[0] ? `-${years[1].slice(2)}` : ''}`;
      const where = its.length > 1 ? `${its.length} battles` : its[0].battle.title;
      // in one line where it fits, which leaves room for the faces
      const both = `${when} · ${where}`;
      const lines = pen.fits(less, most)(both) ? [both] : [when, where];
      lines.forEach((line, k) => write(pen, cards, tx, (ty += k ? (big ? 21 : 15) : big ? 24 : 18), line, less, FAINT, most));
      // the faces of those who led it
      const led = leadersOf(f).map((l) => faces(f, l.battle, f.side, l.name)).filter((l, k, a) => l.who && a.findIndex((m) => m.who === l.who) === k);
      // two fit under the flag; more of them go on under the words, and are smaller if those come down that far
      const whole = big ? 46 : 34;
      const size2 = led.length > 2 ? Math.min(whole, y + h - 6 - (ty + less / 2 + 4)) : whole;
      led.slice(0, Math.floor((w - 20) / (size2 + 5))).forEach((l, k) => cards.add(makePortrait(scene, l.who!.character, x + 14 + size2 / 2 + k * (size2 + 5), y + h - 6 - size2 / 2, size2)));
      if (!led.length) write(pen, cards, x + 14, y + h - 16, leadersOf(f)[0].name, less, INK, w - 40);
      cards.add(sideBadge(scene, x + w - 16, y + h - 16, f.side, big ? 24 : 18));
    });
  };
  const bar = makeScrollbar(scene, box.x + box.w - (big ? 50 : 44), box.y + 14, box.h - 28, { total, visible, drag: box.w, onScroll: show, paused: () => pen.busy(box.x, box.w) });
  c.add(bar);
  const from = Phaser.Math.Clamp(top, 0, Math.max(0, total - visible));
  bar.scrollTo(from);
  show(from);
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "Jul 63", of "July 1-3, 1863". */
export const monthOf = (b: Pick<Scenario, 'date' | 'id'>): string => `${MONTHS.map((m) => m.slice(0, 3)).filter((m) => b.date.includes(m)).sort((m, n) => b.date.indexOf(m) - b.date.indexOf(n))[0] ?? ''} ${b.id.slice(-2)}`.trim();

export interface Chart {
  army: Formation;
  days: Day[];
  at: number;
  /** What the details are about: the army itself, or anything in it. */
  chosen: Formation;
  top: number;
}

/** One army on the day of a battle. */
export function drawChart(pen: Pen, box: Box, chart: Chart, on: { choose: (f: Formation) => void; day: (i: number) => void; scrolled: (top: number) => void }) {
  const { scene, c, big } = pen;
  const { army, days, at, chosen } = chart;
  const day = days[at];
  const { battle } = day;
  c.add(panel(scene, box.x, box.y, box.w, box.h));
  const left = box.x + 16;
  const wide = box.w - 32;
  const [size, less] = big ? [20, 16] : [14, 12];

  // the army and its commander that day
  const headH = big ? 78 : 62;
  paper(pen, c, { x: left, y: box.y + 12, w: wide, h: headH }, chosen === army, `chart ${army.name}`, () => on.choose(army), 0xdbe5fa);
  const scale = (headH - 4) / STANDARD.h;
  const flag = makeStandard(scene, army, left + 6, box.y + 14, scale, battle);
  if (flag) c.add(flag);
  const tx = left + 14 + STANDARD.w * scale;
  const face = faces(army, battle, army.side, day.leader);
  const faceW = headH - 10;
  const rightW = big ? 250 : 220;
  const rx = left + wide - rightW;
  write(pen, c, tx, box.y + 12 + headH * 0.24, army.name, big ? 26 : 20, SIDE_COLORS[army.side].css, rx - tx - 10, 'bold');
  // the game has only a part of a large army, so this is not the strength of the whole
  const whole = sizeOf(day.under);
  write(pen, c, tx, box.y + 12 + headH * 0.55, `${day.away ? 'Parts of it at' : 'At'} ${battle.title}, ${battle.date}`, big ? 18 : 13, INK, rx - tx - 10);
  write(pen, c, tx, box.y + 12 + headH * 0.8, `${whole.units} units in the game${whole.men ? `, ${said(whole)}` : ''}`, less, FAINT, rx - tx - 10);
  if (face.who) c.add(makePortrait(scene, face.who.character, rx + faceW / 2, box.y + 12 + headH / 2, faceW));
  const fx = rx + (face.who ? faceW + 8 : 0);
  const called = face.who?.character.name ?? face.name;
  write(pen, c, fx, box.y + 12 + headH * 0.34, firstFit(pen.fits(size, left + wide - fx - 6, 'bold'), called, called.replace(/^(\w)[a-z]+ /, '$1. ')), size, INK, left + wide - fx - 6, 'bold');
  write(pen, c, fx, box.y + 12 + headH * 0.7, day.away ? 'not on the field' : 'commanding', less, FAINT, left + wide - fx - 6);

  const lanes = lanesOf(day);
  const lineH = big ? 128 : 96; // of the battles, at the bottom
  const barY = box.y + 12 + headH + 8;
  const barH = big ? 34 : 24;
  const rowsY = barY + barH + 8;
  const rowsH = box.y + box.h - lineH - rowsY;
  const rowH = big ? 56 : 42;
  const visible = Math.floor(rowsH / rowH);
  const laneW = big ? 190 : 172;
  const groupW = big ? 170 : 142;
  const chipLeast = big ? 170 : 138;
  const lay = (barW: number, least = chipLeast) => {
    const room = wide - laneW - 8 - barW;
    const each = Math.max(1, Math.floor((room - groupW - 6) / least));
    const wideOnes = Math.max(1, Math.floor(room / least));
    return { room, each, wideOnes, rows: rowsOf(lanes, each, wideOnes) };
  };
  // a small army has room for longer names
  let laid = [2, 1.5, 1.2].map((k) => lay(0, k * chipLeast)).find((l) => l.rows.length <= visible) ?? lay(0);
  if (laid.rows.length > visible) laid = lay(big ? 50 : 42);
  const { room, each, wideOnes, rows } = laid;

  // each corps' share of the army: press one to go to it
  const weights = lanes.map((l) => sizeOf(l.groups.flatMap((g) => g.units)));
  const byMen = weights.every((s) => s.men);
  const sum = weights.reduce((n, s) => n + (byMen ? s.men! : s.units), 0);
  let bx = left;
  const goTo = (i: number) => bar.scrollTo(Math.min(rows.findIndex((r) => r.lane === i), Math.max(0, rows.length - visible)));
  lanes.forEach((l, i) => {
    const w = (wide * (byMen ? weights[i].men! : weights[i].units)) / sum;
    const f = l.post?.formation;
    const r = scene.add.rectangle(bx, barY, w - 2, barH, SIDE_COLORS[army.side].main, i % 2 ? 0.75 : 1).setOrigin(0).setInteractive({ useHandCursor: true });
    onTap(r, () => {
      goTo(i);
      if (f) on.choose(f);
    });
    c.add(r);
    const short = !l.post ? '' : l.post.formation.name.replace(/ Corps$/, w < 60 ? '' : ' Corps');
    if (pen.fits(less, w - 8, 'bold')(short)) c.add(scene.add.text(bx + w / 2 - 1, barY + barH / 2, short, { ...lettering(less, 'bold'), color: '#fff6e0' }).setOrigin(0.5));
    bx += w;
  });

  const body = scene.add.container(0, 0);
  c.add(body);
  const show = (from: number) => {
    on.scrolled(from);
    body.removeAll(true);
    const seen = rows.slice(from, from + visible);
    seen.forEach((row, i) => {
      const y = rowsY + i * rowH;
      const before = seen[i - 1];
      const lane = lanes[row.lane];
      if (before?.lane !== row.lane) {
        const n = seen.filter((r) => r.lane === row.lane).length;
        const h = n * rowH - 5;
        if (i) body.add(scene.add.rectangle(left, y - 3, room + laneW + 8, 1, LINE).setOrigin(0));
        const { post } = lane;
        if (post) {
          const f = post.formation;
          paper(pen, body, { x: left, y, w: laneW, h }, chosen === f, `chart ${f.full}`, () => on.choose(f), 0xdbe5fa);
          const who = personNamed(battle, f.side, post.leader);
          const p = big ? 42 : 32;
          if (who) body.add(makePortrait(scene, who.character, left + 5 + p / 2, y + (rowH - 5) / 2, p));
          const nx = left + (who ? p + 11 : 8);
          const most = left + laneW - 6 - nx;
          // a long name goes on in a second line where the card is high enough, and is smaller where it isn't
          const small = [size, size - 1, less].find((s) => pen.fits(s, most, 'bold')(f.name));
          const wrapped = (s: number) => ({ s, ...wrapName(f.name, pen.fits(s, most, 'bold'), pen.fits(s, most, 'bold'), 1) });
          const two = !small && n > (lane.over ? 2 : 1) ? [size, size - 1, size - 2].map(wrapped).find((t) => !t.more.some((m) => m.endsWith('…'))) ?? wrapped(less) : null;
          const drop = two ? size + 4 : 0;
          write(pen, body, nx, y + (rowH - 5) * 0.3, two?.first ?? f.name, small ?? two?.s ?? less, INK, most, 'bold');
          if (two) write(pen, body, nx, y + (rowH - 5) * 0.3 + drop, two.more[0] ?? '', two.s, INK, most, 'bold');
          write(pen, body, nx, y + (rowH - 5) * 0.72 + drop, who ? who.character.name.split(' ').at(-1)! : plainName(post.leader), less, FAINT, most);
          if (n > 1) write(pen, body, left + 8, y + rowH + 3 + drop, said(sizeOf([post])), less, FAINT, laneW - 14);
          const badge = n > 1 && makeStandard(scene, f, left + laneW - STANDARD.w * 0.36 - 4, y + h - STANDARD.h * 0.36 - 2, 0.36, battle);
          if (badge) body.add(badge);
          if (n > 1 && lane.over) write(pen, body, left + 8, y + rowH + (big ? 24 : 19) + drop, lane.over.formation.name, less, HEAD, laneW - 60);
        } else write(pen, body, left + 8, y + (rowH - 5) / 2, lanes.length > 1 ? 'Under the army itself' : 'The army', less, FAINT, laneW - 14);
      }
      const group = lane.groups[row.group];
      let x = left + laneW + 8;
      const n = group.post ? each : wideOnes;
      const w = (room - (group.post ? groupW + 6 : 0)) / n;
      if (group.post) {
        if (before?.lane !== row.lane || before.group !== row.group) {
          const f = group.post.formation;
          const h = seen.filter((r) => r.lane === row.lane && r.group === row.group).length * rowH - 5;
          paper(pen, body, { x, y, w: groupW, h }, chosen === f, `chart ${f.full}`, () => on.choose(f), 0xe4ebfb);
          write(pen, body, x + 7, y + (rowH - 5) * 0.3, firstFit(pen.fits(less + 1, groupW - 12, 'bold'), f.name, shorter(f.name)), less + 1, INK, groupW - 12, 'bold');
          write(pen, body, x + 7, y + (rowH - 5) * 0.72, plainName(group.post.leader), less, FAINT, groupW - 12);
        }
        x += groupW + 6;
      }
      row.units.forEach((post, k) => chip(pen, body, post, lane.post, group.post, { x: x + k * w, y, w: w - 5, h: rowH - 5 }, chosen === post.formation, () => on.choose(post.formation)));
    });
  };
  const bar = makeScrollbar(scene, box.x + box.w - (big ? 50 : 46), rowsY, visible * rowH - 4, { total: rows.length, visible, drag: box.w, onScroll: show, paused: () => pen.busy(box.x, box.w) });
  c.add(bar);
  const from = Phaser.Math.Clamp(chart.top, 0, Math.max(0, rows.length - visible));
  bar.scrollTo(from);
  show(from);

  drawLine(pen, { x: left, y: box.y + box.h - lineH + 4, w: wide, h: lineH - 12 }, chart, on.day);
}

/** A brigade, a battery or a ship: its picture, its name, its commander and its men. */
function chip(pen: Pen, into: Phaser.GameObjects.Container, post: Post, lane: Post | null, division: Post | null, box: Box, on: boolean, tap: () => void) {
  const { scene, big } = pen;
  const { x, y, w, h } = box;
  const u = post.units[0];
  paper(pen, into, box, on, `chart ${post.formation.full}`, tap);
  const pic = h - 10;
  into.add(makeUnitIcon(scene, u as Unit, x + 5 + pic / 2, y + h / 2, pic));
  const tx = x + pic + 10;
  const most = x + w - 4 - tx;
  write(pen, into, tx, y + h * 0.3, shortName(u.name, lane, pen.fits(big ? 16 : 12, most, 'bold'), division), big ? 16 : 12, INK, most, 'bold');
  const men = menShort(post.battle.id, u);
  // some have only a description, "Sharpshooters of two brigades"
  const last = plainName(u.leader).split(' ').at(-1)!;
  const surname = /^[A-Z]/.test(last) ? last : u.leader;
  const both = men ? `${surname}, ${men}` : surname;
  write(pen, into, tx, y + h * 0.74, both, big ? 15 : 11, FAINT, most);
}

/** Its battles from left to right, and over them who had the army. */
function drawLine(pen: Pen, { x, y, w, h }: Box, { army, days, at }: Chart, go: (i: number) => void) {
  const { scene, c, big } = pen;
  const less = big ? 16 : 12;
  const step = w / days.length;
  const mid = (i: number) => x + (i + 0.5) * step;
  const bandH = big ? 34 : 26;
  const person = (i: number) => personNamed(days[i].battle, army.side, days[i].leader);
  // "Lee" and "R. E. Lee" are one commander
  const runs = reigns(days.map((d, i) => ({ leader: person(i)?.character.name ?? plainName(d.leader) })));
  runs.forEach(({ leader, from, to }, k) => {
    const rx = x + from * step + 1;
    const rw = (to - from + 1) * step - 2;
    c.add(scene.add.rectangle(rx, y, rw, bandH, k % 2 ? 0xc9d7f5 : 0xdbe5fa).setOrigin(0).setStrokeStyle(1, LINE));
    const who = person(from);
    const p = bandH - 4;
    const face = who && rw >= p + 6;
    if (face) c.add(makePortrait(scene, who.character, rx + 3 + p / 2, y + bandH / 2, p));
    const nx = rx + (face ? p + 8 : 6);
    const last = leader.split(' ').at(-1)!;
    const most = rx + rw - 4 - nx;
    const name = pen.fits(less, most, 'bold')(leader) ? leader : last;
    if (pen.fits(less, most, 'bold')(name)) write(pen, c, nx, y + bandH / 2, name, less, INK, most, 'bold');
  });
  const ly = y + bandH + (big ? 24 : 16);
  if (days.length > 1) c.add(scene.add.rectangle(mid(0), ly - 1, mid(days.length - 1) - mid(0), 3, LINE).setOrigin(0));
  // where the months would run into each other every second one is left out, or more, but never that of the day itself
  const every = [1, 2, 3, 4].find((n) => pen.fits(less, n * step - 10, 'bold')('May 63')) ?? 5;
  days.forEach(({ battle }, i) => {
    const on = i === at;
    const r = on ? 9 : 6;
    const dot = scene.add.rectangle(mid(i), ly, r * 2, r * 2, on ? GOLD : SIDE_COLORS[army.side].main).setAngle(45).setStrokeStyle(2, 0x101c44);
    const area = scene.add.rectangle(x + i * step, y + bandH, step, h - bandH, 0xffffff, 0.001).setOrigin(0).setInteractive({ useHandCursor: true }).setName(`day ${battle.title}`);
    area.on('pointerover', () => on || dot.setScale(1.3)).on('pointerout', () => dot.setScale(1));
    onTap(area, () => go(i));
    c.add([area, dot]);
    if ((i - at) % every === 0) c.add(scene.add.text(mid(i), ly + (big ? 24 : 17), monthOf(battle), { ...lettering(less, on ? 'bold' : ''), color: on ? INK : FAINT }).setOrigin(0.5));
  });
  const name = scene.add.text(mid(at), ly + (big ? 46 : 33), days[at].battle.title, { ...lettering(less + 1, 'bold'), color: HEAD }).setOrigin(0.5);
  name.x = Phaser.Math.Clamp(name.x, x + name.width / 2, x + w - name.width / 2);
  c.add(name);
}
