// The details of an army, a corps, a brigade or a unit: its flag, its commander, and everything there is to say about it, in
// lines that scroll. The Units screen has them beside its lists, and a link opens them on a card (formationCard.ts).

import type * as Phaser from 'phaser';
import { UNIT_STATS } from '../engine/data';
import type { Scenario, Side } from '../engine/types';
import { lineageOf } from '../engine/veterans';
import { factsOf, honorsOf } from '../scenario/formationFacts';
import { withChoices } from '../scenario/formationNames';
import { pageOf } from '../scenario/formationPages';
import { menOf, menSaid, totalSaid } from '../scenario/men';
import { below, leadersOf, LEVELS, strengthOf, type Formation } from '../scenario/orderOfBattle';
import { personNamed } from '../scenario/people';
import { linksIn, type Page } from '../scenario/placeNames';
import { idOf, linkWords } from './links';
import { openPage } from './newspaper';
import { makePortrait } from './portraits';
import { badgeSaid, flagSaid, makeStandard, STANDARD, whenStandards } from './standards';
import { INK, lettering, SIDE_COLORS } from './theme';
import { makeScrollbar } from './widgets';
import { cut, plainName, titleName, wrapName } from './wrapName';

const FAINT = '#55607f';
const HEAD = '#1d4aa8';

const ruler = document.createElement('canvas').getContext('2d')!;

/** Whether words of this size are no wider than `most`. */
export function fits(size: number, most: number, style = '') {
  const l = lettering(size, style);
  return (s: string) => {
    ruler.font = `${l.fontStyle} ${l.fontSize} ${l.fontFamily}`;
    return ruler.measureText(s).width <= most;
  };
}

/** A line that always has the size it is given: too long, it is cut short. */
export function oneLine(scene: Phaser.Scene, c: Phaser.GameObjects.Container, x: number, y: number, s: string, size: number, color: string, most: number, style = '') {
  const t = scene.add.text(x, y, cut(s, fits(size, most, style)), { ...lettering(size, style), color }).setOrigin(0, 0.5);
  c.add(t);
  return t;
}

/** A line of the details: its words, how they look, and whom they may name. */
interface Line {
  text: string;
  head?: boolean;
  /** The battle that settles which Hill or Johnston is meant; null for any. */
  battle?: Scenario | null;
  side?: Side;
  leader?: string;
  /** The page that the whole line opens. */
  url?: string;
}

/** Everything there is to say about it, a paragraph each. */
function linesOf(f: Formation, now?: Scenario): Line[] {
  const out: Line[] = [];
  const facts = factsOf(f);
  const badge = facts.some((t) => t.includes('badge')) ? null : badgeSaid(f);
  const flag = facts.some((t) => /\bflags?\b/.test(t)) ? null : flagSaid(f, now);
  const url = pageOf(f);
  if (facts.length || badge || flag || url) out.push({ text: 'History', head: true }, ...facts.map((text) => ({ text })));
  if (badge) out.push({ text: badge });
  if (flag) out.push({ text: flag });
  if (url) out.push({ text: 'Find out more on Wikipedia', url });
  const honors = honorsOf(f);
  if (honors.length) out.push({ text: 'Honors', head: true }, ...honors.map((text) => ({ text })));
  const { unit } = f;
  if (unit) {
    const s = UNIT_STATS[unit.type];
    const range = s.maxRange > 1 ? `${s.minRange}-${s.maxRange}` : `${s.maxRange}`;
    out.push({ text: 'In the game', head: true }, { text: `${s.label}: moves ${s.move}, range ${s.maxRange ? range : 'none'}. ${s.description}` });
    if (lineageOf(unit) && f.outings.length > 1) out.push({ text: 'It fights in more than one battle, so it can earn veteran stars in a campaign.' });
  } else {
    const most = [...f.outings].sort((a, b) => b.units.length - a.units.length)[0];
    const parts = LEVELS.flatMap((level) => {
      const n = below(f).filter((b) => b.level === level).length;
      const name = level === 'Fleets and ships' ? 'ships' : level.toLowerCase();
      return n ? [`${n} ${n > 1 ? name : name.replace(/ies$/, n === 1 && name !== 'others' ? 'y' : 'ies').replace(/(?<!p)s$/, '')}`] : [];
    });
    out.push({ text: 'In the game', head: true });
    if (parts.length) out.push({ text: `Directly under it, over all its battles: ${parts.join(', ')}.` });
    out.push({ text: `Largest at ${most.battle.title}: ${most.units.length} unit${most.units.length === 1 ? '' : 's'}.`, battle: most.battle });
    const men = strengthOf(f);
    if (men) out.push({ text: `${men.rough ? 'Perhaps' : 'About'} ${(Math.round(men.men / 100) * 100 || men.men).toLocaleString('en-US')} men at ${men.battle.title}${men.known < men.of ? `, counting the ${men.known} of its ${men.of} fighting units there whose numbers are known` : ''}.`, battle: men.battle });
  }
  const leaders = leadersOf(f);
  out.push({ text: leaders.length > 1 ? 'Commanders' : 'Commander', head: true }, ...leaders.map(({ name, battle }) => ({ text: `${personNamed(battle, f.side, name)?.character.name ?? name}, from ${battle.title}`, leader: name, battle, side: f.side })));
  out.push({ text: f.outings.length > 1 ? `${f.outings.length} battles` : 'Battle', head: true });
  for (const { battle, units } of f.outings) {
    const u = units[0];
    const more = !unit ? `${units.length} unit${units.length === 1 ? '' : 's'}` : [menOf(battle.id, u) ? menSaid(battle.id, u).slice(1, -1) : 'number of men unknown', (u.hp ?? 100) < 100 ? `starts at ${Math.max(1, Math.round((u.hp ?? 100) / 10))}/10${u.under ? `: ${u.under}` : ''}` : ''].filter(Boolean).join(', ');
    const total = f.level === 'Armies' ? totalSaid(battle.id, f.side) : null;
    out.push({ text: `${battle.title}, ${battle.date}: ${more}.${total ? ` The whole side had ${total}.` : ''}`, battle });
  }
  return out;
}

export interface Details {
  /** On a phone. */
  big: boolean;
  /** The battle on whose day it is shown, for its flag and its commander then. */
  battle?: Scenario;
  /** Who had it that day, where its own list of battles does not say. */
  leader?: string;
  flag?: boolean;
  /** Room to leave at the upper right. */
  corner?: number;
  /** When the wheel is meant for something else. */
  paused?: () => boolean;
  /** A click on a name in it. */
  open: (who: Page) => void;
}

export function formationDetails(scene: Phaser.Scene, c: Phaser.GameObjects.Container, box: { x: number; y: number; w: number; h: number }, f: Formation, o: Details) {
  const { x, y, w, h } = box;
  const { big, open } = o;
  const there = o.battle && f.outings.find((d) => d.battle === o.battle);
  const now = there || o.leader ? o.battle : undefined;
  const left = x + 20;
  let top = y + 18;
  const words = (tx: number, ty: number, s: string, size: number, color: string, most: number, style = '') => oneLine(scene, c, tx, ty, s, size, color, most, style);
  if (o.flag !== false) {
    const at = top;
    whenStandards(scene, () => {
      const flag = c.scene && makeStandard(scene, f, left - 4, at, 1, now);
      if (flag) c.add(flag);
    });
  }
  const tx = left + (o.flag !== false ? STANDARD.w + 12 : 0);
  const most = x + w - 20 - tx - (o.corner ?? 0);
  // the same sizes for every name, as in the lists: large, and small for what is wrapped
  const [large, less, largeH, lessH] = big ? [26, 19, 32, 24] : [20, 14, 25, 18];
  const { first: named, more } = titleName(f.full, fits(large, most, 'bold'), fits(less, most));
  words(tx, top + largeH / 2, named, large, SIDE_COLORS[f.side].css, most, 'bold');
  more.forEach((line, i) => words(tx, top + largeH + (i + 0.5) * lessH, line, less, SIDE_COLORS[f.side].css, most));
  let under = top + largeH + more.length * lessH;
  const kind = f.unit ? UNIT_STATS[f.unit.type].label : f.level === 'Corps' ? 'Corps' : f.level === 'Armies' ? 'Army' : f.level === 'Fleets and ships' ? 'Fleet' : f.level.slice(0, -1);
  const about = wrapName(`${SIDE_COLORS[f.side].name} · ${kind}${f.army && f.army !== f.name ? ` · ${f.army}` : ''}`, fits(big ? 18 : 14, most), fits(big ? 18 : 14, most));
  for (const line of [about.first, ...about.more]) {
    words(tx, under + 9, line, big ? 18 : 14, FAINT, most);
    under += big ? 22 : 17;
  }
  // its commander's face, or the first of them
  const first = o.battle && o.leader ? { name: o.leader, battle: o.battle } : there ? { name: there.leader, battle: there.battle } : leadersOf(f)[0];
  const who = personNamed(first.battle, f.side, first.name);
  if (who) {
    const size = 44;
    const py = under + 5 + size / 2;
    const face = makePortrait(scene, who.character, tx + size / 2, py, size);
    c.add(face);
    const name = words(tx + size + 8, py, fits(big ? 20 : 15, most - size - 8, 'bold')(who.character.name) ? who.character.name : plainName(first.name), big ? 20 : 15, INK, most - size - 8, 'bold');
    linkWords(scene, c, name, 0, name.text.length, `link to ${who.character.id}`, () => open(who));
  }
  top += Math.max(STANDARD.h, under - top + (who ? 52 : 0)) + 10;
  c.add(scene.add.rectangle(left, top - 4, w - 40, 1, 0x8a97bd).setOrigin(0));

  // the rest in lines of one height, so that it can scroll
  const measure = scene.add.text(0, 0, '').setVisible(false);
  interface Row { text: string; line: Line; start: boolean; links: { at: number; length: number; name: string; act: () => void }[] }
  const lines = linesOf(f, now);
  const lay = (size: number, bar = 0) => {
    const width = w - 40 - bar;
    const rows: Row[] = [];
    lines.forEach((line, i) => {
      if (line.head && i) rows.push({ text: '', line, start: false, links: [] });
      measure.setStyle(lettering(size, line.head ? 'bold' : '')).setWordWrapWidth(width - (line.head ? 0 : 14));
      const about = { side: f.side, self: f };
      const plain = !!(line.head || line.url || line.leader);
      const full = plain ? line.text : withChoices(line.text, line.battle ?? null, about);
      const leader = line.leader ? personNamed(line.battle!, line.side!, line.leader) : null;
      // over the whole paragraph, so that a name can run on into the next line
      const links = line.url ? [{ from: 0, to: full.length, name: `page of ${f.full}`, act: () => openPage(line.url!) }]
        : leader && full.startsWith(leader.character.name) ? [{ from: 0, to: leader.character.name.length, name: `link to ${leader.character.id}`, act: () => open(leader) }]
        : plain ? [] : linksIn(full, line.battle ?? null, about).map((l) => ({ from: l.from, to: l.to, name: `link to ${idOf(l.who)}`, act: () => open(l.who) }));
      let end = 0;
      measure.getWrappedText(full).forEach((piece, k) => {
        const text = piece.trim();
        const from = full.indexOf(text, end);
        end = from + text.length;
        rows.push({ text, line, start: !k, links: links.filter((l) => l.from < end && l.to > from).map((l) => ({ at: Math.max(l.from, from) - from, length: Math.min(l.to, end) - Math.max(l.from, from), name: l.name, act: l.act })) });
      });
    });
    const lineH = Math.round(size * 1.3);
    return { size, rows, lineH, visible: Math.floor((y + h - 14 - top) / lineH) };
  };
  // as large as it can be without having to scroll
  const sizes = big ? [24, 22, 20] : [20, 19, 18, 17, 16];
  let laid = lay(sizes[0]);
  for (const s of sizes.slice(1)) if (laid.rows.length > laid.visible) laid = lay(s);
  if (laid.rows.length > laid.visible) laid = lay(laid.size, big ? 52 : 44);
  const { size, rows, lineH, visible } = laid;
  measure.destroy();
  const body = scene.add.container(0, 0);
  c.add(body);
  const show = (from: number) => {
    body.removeAll(true);
    rows.slice(from, from + visible).forEach(({ text, line, start, links }, i) => {
      if (!text) return;
      const ry = top + 4 + i * lineH;
      if (!line.head && start) body.add(scene.add.text(left, ry, '•', { ...lettering(size), color: FAINT }));
      const t = scene.add.text(left + (line.head ? 0 : 14), ry, text, { ...lettering(size, line.head ? 'bold' : ''), color: line.head ? HEAD : INK });
      body.add(t);
      for (const l of links) linkWords(scene, body, t, l.at, l.length, l.name, l.act);
    });
  };
  show(0);
  c.add(makeScrollbar(scene, x + w - (big ? 50 : 42), top + 2, visible * lineH, { total: rows.length, visible, drag: w, onScroll: show, paused: o.paused }));
}
