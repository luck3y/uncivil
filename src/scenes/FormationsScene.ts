import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { UNIT_STATS } from '../engine/data';
import { lineageOf } from '../engine/veterans';
import type { Scenario, Side, Unit } from '../engine/types';
import { commandsOf, type UnitsShown } from '../scenario/commands';
import { factsOf, honorsOf } from '../scenario/formationFacts';
import { pageOf } from '../scenario/formationPages';
import { menOf, menSaid, totalSaid } from '../scenario/men';
import { wallOf } from '../scenario/armyChart';
import { below, daysOf, leadersOf, LEVELS, ofLevel, strengthOf, type Day, type Formation, type Level } from '../scenario/orderOfBattle';
import { personNamed } from '../scenario/people';
import { onAction, type Heard } from '../ui/controls';
import { drawChart, drawWall } from '../ui/armyView';
import { openPage } from '../ui/newspaper';
import { makeUnitIcon } from '../ui/draw';
import { Finder } from '../ui/finder';
import { linkNames, linkWords } from '../ui/links';
import { drawBackdrop } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { popPage, popPerson, popupOpen } from '../ui/personPopup';
import { phoneScreen, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { makePortrait } from '../ui/portraits';
import { badgeSaid, flagSaid, loadStandards, makeStandard, STANDARD } from '../ui/standards';
import { GAME_H, GAME_W, INK, lettering, SIDE_COLORS } from '../ui/theme';
import { onTap } from '../ui/touch';
import { sideBadge } from '../ui/warMap';
import { makeButton, makeScrollbar, panel, pointIn, type Scrollbar } from '../ui/widgets';
import { cut, plainName, tellName, wrapName } from '../ui/wrapName';

const FAINT = '#6b5d42';
const HEAD = '#8f2a1c';
const SIDES: [Side | null, string][] = [[null, 'All'], ['union', 'Union'], ['confederate', 'Confederate']];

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

/** The days of each army, found once. */
const found = new Map<Formation, Day[]>();
const days = (f: Formation): Day[] => {
  const its = found.get(f) ?? daysOf(f);
  found.set(f, its);
  return its;
};

/** Every army, corps, division, brigade and unit in the game. It opens on a wall of armies, and each army is shown as it stood at each of its battles. The other levels are lists: a choice opens what it was made up of in a list beside it, down to the single unit, with details about the last one chosen on the right. */
export class FormationsScene extends Phaser.Scene {
  private phone: PhoneScreen | null = null;
  /** These are kept while the game is open, so the screen comes back where it was left. */
  private level: Level = 'Armies';
  private side: Side | null = null;
  /** The army that is open, the battle it is shown at, and what is chosen in it. */
  private chart: { army: Formation; at: number; chosen: Formation; top: number } | null = null;
  private wallTop = 0;
  /** Whose commands the first list has, where a person's page led here. */
  private led: { id: string; name: string } | null = null;
  private wanted: UnitsShown | null = null;
  /** What is chosen in each list, from the left. */
  private path: Formation[] = [];
  /** The first row on the screen of each list. */
  private tops: number[] = [];
  private finder!: Finder;
  private tabs!: Phaser.GameObjects.Container;
  private shown: Phaser.GameObjects.Container | null = null;
  private menu: Phaser.GameObjects.Container | null = null;
  /** How many rows each list has room for. */
  private room: number[] = [];
  private bars: Scrollbar[] = [];
  private box = { x: 30, y: 76, w: 1220, h: 568 };

  constructor() {
    super('formations');
  }

  init(data: { show?: UnitsShown }) {
    this.wanted = data.show ?? null;
    // Phaser keeps it for the next start, from the main menu
    this.sys.settings.data = {};
  }

  preload() {
    loadStandards(this);
  }

  create() {
    this.shown = this.menu = null;
    this.bars = [];
    const phone = (this.phone = phoneScreen(this));
    this.box = phone ? { x: phone.left + 10, y: PHONE_TOP, w: phone.w - 20, h: PHONE_BOTTOM - PHONE_TOP } : { x: 30, y: 76, w: 1220, h: 568 };
    drawBackdrop(this, phone);
    music.play('title');
    const options = addAudioControls(this, GAME_W - 134, 14, GAME_W - 150, 18, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { button: !phone });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
    const home = () => this.scene.start('title');
    if (phone) {
      makeButton(this, phone.left + 10, 7, 150, 70, 'Menu', home, { fontSize: 23 });
      makeButton(this, phone.right - 170, 7, 160, 70, 'Options', () => options.toggle(0, 0), { fontSize: 23 });
    } else makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', home);
    this.tabs = this.add.container(0, 0);
    const bar = this.topBar();
    this.finder = new Finder(this, {
      at: () => ({ x: bar.x, y: bar.y, w: bar.w, h: bar.h }),
      hidden: () => !!this.menu || popupOpen() || (!!phone && options()),
      heading: () => this.tabs,
      changed: () => this.fromTheTop(),
    });
    this.finder.button(bar.x + bar.w + 8, bar.y, phone ? 70 : 44, bar.h);
    this.show();
    this.drawTop();
    onAction(this, 'back', () => {
      if (this.menu) this.closeMenu();
      else if (this.finder.open) this.finder.close();
      else if (!this.leave()) home();
    });
    const step = (by: number) => (ev: Heard) => {
      ev.preventDefault(); // or the page scrolls as well
      this.step(by);
    };
    onAction(this, 'up', step(-1));
    onAction(this, 'down', step(1));
    onAction(this, 'left', () => (this.chart ? this.day(this.chart.at - 1) : this.path.length > 1 && this.goUp()));
    onAction(this, 'right', () => {
      if (this.chart) return this.day(this.chart.at + 1);
      if (this.wall()) return;
      const last = this.path.at(-1);
      const list = last ? below(last) : this.first();
      if (list.length) this.choose(this.path.length, list[0]);
    });
    this.draw();
  }

  /** What the page of a person or a place asked for. */
  private show() {
    const { wanted } = this;
    if (!wanted) return;
    this.path = [];
    this.tops = [];
    this.chart = this.led = this.side = null;
    this.level = 'Armies';
    if ('led' in wanted) {
      this.led = { id: wanted.led, name: wanted.name };
      this.path = commandsOf(wanted.led).slice(0, 1);
      return;
    }
    // the army that had the most units there
    const [army] = wallOf(days).flatMap((f) => {
      const at = days(f).findIndex((d) => d.battle.id === wanted.battle);
      return at < 0 ? [] : [{ f, at, n: days(f)[at].units.length }];
    }).sort((a, b) => b.n - a.n);
    if (army) this.chart = { army: army.f, at: army.at, chosen: army.f, top: 0 };
  }

  /** Where the tabs for the sides go, after the select box. */
  private topBar() {
    const p = this.phone;
    return p ? { x: p.left + 172 + 290, y: 7, w: p.w - 172 - 290 - 180 - 86, h: 70 } : { x: 290, y: 18, w: 760, h: 44 };
  }

  private drawTop() {
    this.tabs.removeAll(true);
    const p = this.phone;
    const size = p ? 21 : 17;
    const [sx, sw] = p ? [p.left + 172, 280] : [30, 250];
    this.tabs.add(makeButton(this, sx, this.topBar().y, sw, this.topBar().h, `${this.level}  ▼`, () => (this.menu ? this.closeMenu() : this.openMenu(sx, sw)), { fontSize: size }));
    const bar = this.topBar();
    const w = bar.w / SIDES.length;
    SIDES.forEach(([side, name], i) => {
      const on = side === this.side;
      const n = this.level === 'Armies' ? wallOf(days).filter((f) => !side || f.side === side).length : ofLevel(this.level, side).length;
      this.tabs.add(makeButton(this, bar.x + i * w, bar.y, w - 8, bar.h, `${name} (${n})`, () => {
        this.side = side;
        this.fromTheTop();
        this.later(() => this.drawTop());
      }, { look: on ? 'gold' : 'cream', fontSize: size }));
      // and a line under the one that is open, for those who can't tell the colors apart
      if (on) this.tabs.add(this.add.rectangle(bar.x + i * w + 8, bar.y + bar.h + 1, w - 24, 4, 0xf0b92c).setOrigin(0));
    });
  }

  /** Not until the click that asked for it is over. */
  private later(what: () => void) {
    this.time.delayedCall(0, what);
  }

  private openMenu(x: number, w: number) {
    const rowH = this.phone ? 62 : 38;
    const y = this.topBar().y + this.topBar().h + 4;
    const c = (this.menu = this.add.container(0, 0).setDepth(50));
    const shade = this.add.rectangle(0, 0, GAME_W * 2, GAME_H * 2, 0x000000, 0.001).setInteractive();
    shade.on('pointerup', () => this.closeMenu());
    c.add([shade, panel(this, x, y, w, LEVELS.length * rowH + 20)]);
    LEVELS.forEach((level, i) => {
      const on = level === this.level;
      const back = this.add.rectangle(x + 10, y + 10 + i * rowH, w - 20, rowH - 2, 0xf0b92c, 1).setOrigin(0).setAlpha(on ? 0.75 : 0.001).setInteractive({ useHandCursor: true });
      back.on('pointerover', () => on || back.setAlpha(0.3)).on('pointerout', () => on || back.setAlpha(0.001));
      onTap(back, () => {
        sfx.play((s, t) => s.beep(t));
        this.level = level;
        this.closeMenu();
        this.fromTheTop();
        this.later(() => this.drawTop());
      });
      c.add([back, this.add.text(x + 24, y + 9 + (i + 0.5) * rowH, level, { ...lettering(this.phone ? 24 : 18, on ? 'bold' : ''), color: INK }).setOrigin(0, 0.5)]);
    });
  }

  private closeMenu() {
    const c = this.menu;
    this.later(() => {
      c?.destroy();
      if (this.menu === c) this.menu = null;
    });
  }

  /** The first list: all of the level, or those that the search finds. */
  private first(): Formation[] {
    if (this.led) return commandsOf(this.led.id);
    const typed = this.finder.typed.trim().toLowerCase();
    // from the wall of armies the search goes through everything
    const list = this.level === 'Armies' ? LEVELS.flatMap((level) => ofLevel(level, this.side)) : ofLevel(this.level, this.side);
    return typed ? list.filter((f) => [f.full, f.army, ...f.outings.flatMap((o) => [o.leader, o.battle.title])].some((s) => s.toLowerCase().includes(typed))) : list;
  }

  private fromTheTop() {
    this.path = [];
    this.tops = [];
    this.chart = this.led = null;
    this.wallTop = 0;
    this.draw();
  }

  /** Whether the wall of armies is what is open. */
  private wall() {
    return this.level === 'Armies' && !this.led && !this.chart && !this.path.length && !this.finder.typed.trim();
  }

  /** One step back, if there is anywhere to go: from a part of an army to the army, and from there to the wall. */
  private leave(): boolean {
    const { chart } = this;
    if (chart && chart.chosen !== chart.army) this.pick(chart.army);
    else if (chart) {
      this.chart = null;
      this.draw();
    } else if (this.led && this.path.length < 2) this.fromTheTop();
    else if (this.path.length) this.goUp();
    else return false;
    return true;
  }

  /** An army at one of its battles; the first where nothing else is asked for. */
  private open(army: Formation, at = 0, chosen = army) {
    sfx.play((s, t) => s.beep(t));
    this.chart = { army, at, chosen, top: 0 };
    this.later(() => this.draw());
  }

  private pick(f: Formation) {
    if (!this.chart) return;
    sfx.play((s, t) => s.beep(t));
    this.chart.chosen = f;
    this.later(() => this.draw());
  }

  private day(at: number) {
    const { chart } = this;
    if (!chart || at < 0 || at >= days(chart.army).length || this.menu || popupOpen()) return;
    // what was chosen stays so while it is still in the army
    const there = chart.chosen === chart.army || chart.chosen.outings.some((o) => o.battle === days(chart.army)[at].battle);
    this.open(chart.army, at, there ? chart.chosen : chart.army);
  }

  /** Where a formation can be seen in its army: the first army and battle that have it. */
  private placeOf(f: Formation): { army: Formation; at: number } | null {
    const its = wallOf(days).filter((a) => a.side === f.side).sort((a, b) => Number(b.name === f.army) - Number(a.name === f.army));
    for (const army of its) {
      const at = days(army).findIndex((d) => army === f || f.outings.some((o) => o.battle === d.battle && o.units.every((u) => d.units.includes(u))));
      if (at >= 0) return { army, at };
    }
    return null;
  }

  private choose(list: number, f: Formation) {
    sfx.play((s, t) => s.beep(t));
    this.path = [...this.path.slice(0, list), f];
    this.tops = this.tops.slice(0, list + 1);
    this.draw();
  }

  private goUp() {
    this.path = this.path.slice(0, -1);
    this.tops = this.tops.slice(0, this.path.length + 1);
    this.draw();
  }

  /** The next one in the list where the last choice was made. */
  private step(by: number) {
    if (this.menu || popupOpen() || this.chart || this.wall()) return;
    const n = Math.max(0, this.path.length - 1);
    const list = n ? below(this.path[n - 1]) : this.first();
    if (!list.length) return;
    const at = this.path[n] ? list.indexOf(this.path[n]) + by : 0;
    const next = Phaser.Math.Clamp(at, 0, list.length - 1);
    const visible = this.room[n] ?? 1;
    const top = this.tops[n] ?? 0;
    this.tops[n] = next < top ? next : next >= top + visible ? next - visible + 1 : top;
    this.choose(n, list[next]);
  }

  private draw() {
    this.shown?.destroy();
    this.bars = [];
    const c = (this.shown = this.add.container(0, 0));
    const big = !!this.phone;
    const pen = { scene: this, c, big, fits: this.fits.bind(this), busy: (x: number, w: number) => !!this.menu || popupOpen() || !this.over(c, x, w) };
    if (this.wall()) {
      drawWall(pen, this.box, wallOf(days).filter((f) => !this.side || f.side === this.side), days, this.wallTop, (f) => this.open(f), (top) => (this.wallTop = top));
      return;
    }
    if (this.chart) {
      const { chart } = this;
      const detailsW = big ? 420 : 372;
      const { x, y, w, h } = this.box;
      drawChart(pen, { x, y, w: w - detailsW - 8, h }, { ...chart, days: days(chart.army) }, { choose: (f) => this.pick(f), day: (i) => this.day(i), scrolled: (top) => (chart.top = top) });
      c.add(panel(this, x + w - detailsW, y, detailsW, h));
      this.drawDetails(c, x + w - detailsW, detailsW, chart.chosen, () => this.leave());
      return;
    }
    // a list for each step, and the one below the last choice if there is anything in it
    const lists = [this.first(), ...this.path.map(below)].filter((l, i) => !i || l.length);
    // there is room for three, and on a phone for two: the first ones make way, and Back brings them again
    const from = Math.max(0, lists.length - (this.phone ? 2 : 3));
    const n = lists.length - from;
    const { x, y, w, h } = this.box;
    const gap = 8;
    const least = this.phone ? 440 : 380;
    const each = Math.min(this.phone ? 380 : 300, Math.floor((w - least) / n) - gap);
    for (let i = from; i < lists.length; i++) this.drawList(c, i, lists[i], x + (i - from) * (each + gap), each);
    const left = x + n * (each + gap);
    c.add(panel(this, left, y, x + w - left, h));
    this.drawDetails(c, left, x + w - left, this.path.at(-1), from > 0 ? () => this.goUp() : null);
  }

  /** A line that always has the size it is given: too long, it is cut short. */
  private words(c: Phaser.GameObjects.Container, x: number, y: number, s: string, size: number, color: string, most: number, style = '') {
    const t = this.add.text(x, y, cut(s, this.fits(size, most, style)), { ...lettering(size, style), color }).setOrigin(0, 0.5);
    c.add(t);
    return t;
  }

  private ruler = document.createElement('canvas').getContext('2d')!;

  /** Whether words of this size are no wider than `most`. */
  private fits(size: number, most: number, style = '') {
    const l = lettering(size, style);
    return (s: string) => {
      this.ruler.font = `${l.fontStyle} ${l.fontSize} ${l.fontFamily}`;
      return this.ruler.measureText(s).width <= most;
    };
  }

  private over(c: Phaser.GameObjects.Container, x: number, w: number) {
    const p = pointIn(c, this.input.activePointer).x;
    return p >= x && p < x + w;
  }

  private drawList(c: Phaser.GameObjects.Container, n: number, list: Formation[], x: number, w: number) {
    const { y, h } = this.box;
    const big = !!this.phone;
    c.add(panel(this, x, y, w, h));
    // every first line has one size, and every line under it a smaller one. The rows of a list are as high as its longest name needs
    const [size, small, sizeH, smallH] = big ? [21, 17, 26, 21] : [15, 12, 19, 15];
    const pic = big ? 40 : 28;
    const twins = new Map<string, number>();
    if (!n) for (const f of list) twins.set(f.full, (twins.get(f.full) ?? 0) + 1);
    const lay = (bar: number) => {
      const most = w - 24 - bar - pic - 34; // up to the "›"
      const [fits, fitsSmall] = [this.fits(size, most, 'bold'), this.fits(small, most)];
      const names = list.map((f) => {
        const name = n ? wrapName(f.name, fits, fitsSmall) : tellName(f.full, fits, fitsSmall);
        // three armies had a I Corps
        return (twins.get(f.full) ?? 0) > 1 && f.army !== f.name && !name.more.length ? { ...name, more: wrapName(f.army, fitsSmall, fitsSmall, 1) } : name;
      }).map(({ first, more }) => ({ first, more: Array.isArray(more) ? more : [more.first, ...more.more] }));
      const lines = names.reduce((k, name) => Math.max(k, name.more.length), 0) + 1;
      const rowH = sizeH + lines * smallH + (big ? 12 : 8);
      return { most, names, rowH, visible: Math.floor((h - 54) / rowH) };
    };
    let laid = lay(0);
    const width = list.length > laid.visible ? (big ? 52 : 40) : 0;
    if (width) laid = lay(width);
    const { most, names, rowH, visible } = laid;
    const before = this.room[n] ?? visible;
    this.room[n] = visible;
    const parent = n ? this.path[n - 1] : null;
    this.words(c, x + 16, y + 23, parent ? `In ${parent.name}` : this.led ? `Led by ${this.led.name}` : `${this.level} (${list.length})`, big ? 19 : 15, HEAD, w - 32, 'bold');
    if (!list.length) this.words(c, x + 16, y + 60, 'Nothing fits that.', big ? 20 : 16, FAINT, w - 32);
    const rows = this.add.container(0, 0);
    c.add(rows);
    const show = (top: number) => {
      this.tops[n] = top;
      rows.removeAll(true);
      list.slice(top, top + visible).forEach((f, i) => {
        const ry = y + 40 + i * rowH;
        const on = this.path[n] === f;
        const rw = w - 24 - width;
        const back = this.add.rectangle(x + 12, ry, rw, rowH - 3, 0xf0b92c, 1).setOrigin(0).setAlpha(on ? 0.75 : 0.001).setInteractive({ useHandCursor: true }).setName(`row ${f.full}`);
        back.on('pointerover', () => on || back.setAlpha(0.25)).on('pointerout', () => on || back.setAlpha(0.001));
        onTap(back, () => this.choose(n, f));
        rows.add(back);
        const mid = ry + rowH / 2 - 1;
        rows.add(f.unit ? makeUnitIcon(this, f.unit as Unit, x + 18 + pic / 2, mid, pic) : sideBadge(this, x + 18 + pic / 2, mid, f.side, big ? 28 : 20));
        const tx = x + 26 + pic;
        const deeper = below(f).length > 0;
        const { first, more } = names[top + i];
        const leaders = leadersOf(f);
        const leader = plainName(leaders[0].name) + (leaders.length > 1 ? ` and ${leaders.length - 1} more` : '');
        let ly = mid - (sizeH + (more.length + 1) * smallH) / 2 + sizeH / 2;
        this.words(rows, tx, ly, first, size, INK, most, 'bold');
        ly += (sizeH + smallH) / 2;
        for (const line of more) {
          this.words(rows, tx, ly, line, small, INK, most);
          ly += smallH;
        }
        this.words(rows, tx, ly, leader, small, FAINT, most);
        if (deeper) rows.add(this.add.text(x + 8 + rw, mid, '›', { ...lettering(big ? 28 : 20, 'bold'), color: FAINT }).setOrigin(1, 0.5));
      });
    };
    const bar = makeScrollbar(this, x + w - (big ? 48 : 42), y + 38, h - 52, { total: list.length, visible, drag: w, onScroll: show, paused: () => !!this.menu || popupOpen() || !this.over(c, x, w) });
    c.add(bar);
    this.bars.push(bar);
    // with less room than before, the chosen one must not drop out of sight
    const at = this.path[n] ? list.indexOf(this.path[n]) : -1;
    let top = this.tops[n] ?? 0;
    if (at >= top + visible && at < top + before) top = at - visible + 1;
    top = Phaser.Math.Clamp(top, 0, Math.max(0, list.length - visible));
    bar.scrollTo(top);
    show(top);
  }

  /** Everything there is to say about it, a paragraph each. */
  private lines(f: Formation): Line[] {
    const out: Line[] = [];
    const facts = factsOf(f);
    const badge = facts.some((t) => t.includes('badge')) ? null : badgeSaid(f);
    const flag = facts.some((t) => /\bflags?\b/.test(t)) ? null : flagSaid(f);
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

  private drawDetails(c: Phaser.GameObjects.Container, x: number, w: number, f: Formation | undefined, back: (() => void) | null) {
    const { y, h } = this.box;
    const big = !!this.phone;
    const hidden = !!back;
    const left = x + 20;
    if (!f) {
      const hint = this.add.text(x + w / 2, y + h / 2, 'Choose one on the left to see what it was made up of, and to read about it here.', { ...lettering(big ? 24 : 18), color: FAINT, align: 'center' }).setOrigin(0.5).setWordWrapWidth(w - 80);
      c.add(hint);
      return;
    }
    let top = y + 18;
    const place = !this.chart && !big ? this.placeOf(f) : null;
    if (place) c.add(makeButton(this, 320, GAME_H - 64, 250, 46, 'See it in its army', () => this.open(place.army, place.at, f), { fontSize: 18 }));
    const backW = 110;
    if (back) {
      c.add(makeButton(this, big ? x + w - 20 - backW : 200, big ? top : GAME_H - 64, backW, big ? 56 : 46, 'Back', () => this.later(() => back()), { fontSize: big ? 21 : 18 }));
    }
    // on a phone Back needs the room, and the chart beside it has the flag
    const flag = big && hidden ? null : makeStandard(this, f, left - 4, top, 1);
    if (flag) c.add(flag);
    const tx = left + (flag ? STANDARD.w + 12 : 0);
    const most = x + w - 20 - tx - (hidden && big ? backW + 10 : 0);
    // the same sizes for every name, as in the lists: large, and small for what is wrapped
    const [large, less, largeH, lessH] = big ? [26, 19, 32, 24] : [20, 14, 25, 18];
    const { first: named, more } = wrapName(f.full, this.fits(large, most, 'bold'), this.fits(less, most));
    this.words(c, tx, top + largeH / 2, named, large, SIDE_COLORS[f.side].css, most, 'bold');
    more.forEach((line, i) => this.words(c, tx, top + largeH + (i + 0.5) * lessH, line, less, SIDE_COLORS[f.side].css, most));
    let under = top + largeH + more.length * lessH;
    const kind = f.unit ? UNIT_STATS[f.unit.type].label : f.level === 'Corps' ? 'Corps' : f.level === 'Armies' ? 'Army' : f.level === 'Fleets and ships' ? 'Fleet' : f.level.slice(0, -1);
    const about = wrapName(`${SIDE_COLORS[f.side].name} · ${kind}${f.army && f.army !== f.name ? ` · ${f.army}` : ''}`, this.fits(big ? 18 : 13, most), this.fits(big ? 18 : 13, most));
    for (const line of [about.first, ...about.more]) {
      this.words(c, tx, under + 9, line, big ? 18 : 13, FAINT, most);
      under += big ? 22 : 17;
    }
    // its commander's face, or the first of them
    const now = this.chart && days(this.chart.army)[this.chart.at];
    const that = now && (f === this.chart?.army ? now : f.outings.find((o) => o.battle === now.battle));
    const first = that ? { name: that.leader, battle: that.battle } : leadersOf(f)[0];
    const who = personNamed(first.battle, f.side, first.name);
    if (who) {
      const size = 44;
      const py = under + 5 + size / 2;
      const face = makePortrait(this, who.character, tx + size / 2, py, size);
      c.add(face);
      const name = this.words(c, tx + size + 8, py, this.fits(big ? 20 : 15, most - size - 8, 'bold')(who.character.name) ? who.character.name : plainName(first.name), big ? 20 : 15, INK, most - size - 8, 'bold');
      linkWords(this, c, name, 0, name.text.length, `link to ${who.character.id}`, () => popPerson(this, who));
    }
    top += Math.max(STANDARD.h, under - top + (who ? 52 : 0)) + 10;
    c.add(this.add.rectangle(left, top - 4, w - 40, 1, 0x8b7d5a).setOrigin(0));

    // the rest in lines of one height, so that it can scroll
    const size = big ? 20 : 15;
    const lineH = big ? 26 : 20;
    const visible = Math.floor((y + h - 14 - top) / lineH);
    const ruler = this.add.text(0, 0, '', lettering(size)).setVisible(false);
    const width = w - 40 - (big ? 52 : 44);
    const rows: { text: string; line: Line; start: boolean }[] = [];
    this.lines(f).forEach((line, i) => {
      if (line.head && i) rows.push({ text: '', line, start: false });
      ruler.setStyle(lettering(size, line.head ? 'bold' : '')).setWordWrapWidth(width - (line.head ? 0 : 14));
      ruler.getWrappedText(line.text).forEach((text, k) => rows.push({ text: text.trim(), line, start: !k }));
    });
    ruler.destroy();
    const body = this.add.container(0, 0);
    c.add(body);
    const show = (from: number) => {
      body.removeAll(true);
      rows.slice(from, from + visible).forEach(({ text, line, start }, i) => {
        if (!text) return;
        const ry = top + 4 + i * lineH;
        if (!line.head && start) body.add(this.add.text(left, ry, '•', { ...lettering(size), color: FAINT }));
        const t = this.add.text(left + (line.head ? 0 : 14), ry, text, { ...lettering(size, line.head ? 'bold' : ''), color: line.head ? HEAD : INK });
        body.add(t);
        if (line.head) return;
        if (line.url) {
          linkWords(this, body, t, 0, text.length, `page of ${f.full}`, () => openPage(line.url!));
          return;
        }
        const leader = line.leader && start ? personNamed(line.battle!, line.side!, line.leader) : null;
        if (leader && text.startsWith(leader.character.name)) linkWords(this, body, t, 0, leader.character.name.length, `link to ${leader.character.id}`, () => popPerson(this, leader));
        else if (!line.leader) linkNames(this, body, t, line.battle ?? null, (p) => popPage(this, p));
      });
    };
    show(0);
    const bar = makeScrollbar(this, x + w - (big ? 50 : 42), top + 2, visible * lineH, { total: rows.length, visible, drag: w, onScroll: show, paused: () => !!this.menu || popupOpen() || !this.over(c, x, w) });
    c.add(bar);
  }
}
