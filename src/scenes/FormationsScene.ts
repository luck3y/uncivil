import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import type { Side, Unit } from '../engine/types';
import { commandsOf, type UnitsShown } from '../scenario/commands';
import { wallOf } from '../scenario/armyChart';
import { below, daysOf, formations, leadersOf, LEVELS, ofLevel, type Day, type Formation, type Level } from '../scenario/orderOfBattle';
import { isFormation } from '../scenario/placeNames';
import { onAction, type Heard } from '../ui/controls';
import { drawChart, drawWall } from '../ui/armyView';
import { makeUnitIcon } from '../ui/draw';
import { Finder } from '../ui/finder';
import { fits, formationDetails, oneLine } from '../ui/formationDetails';
import { drawBackdrop } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { popPage, popupOpen } from '../ui/personPopup';
import { phoneScreen, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { loadStandards } from '../ui/standards';
import { GAME_H, GAME_W, INK, lettering } from '../ui/theme';
import { onTap } from '../ui/touch';
import { sideBadge } from '../ui/warMap';
import { makeButton, makeScrollbar, panel, pointIn, type Scrollbar } from '../ui/widgets';
import { plainName, tell, tellName, wrapName } from '../ui/wrapName';

const FAINT = '#6b5d42';
const HEAD = '#8f2a1c';
const SIDES: [Side | null, string][] = [[null, 'All'], ['union', 'Union'], ['confederate', 'Confederate']];

/** The days of each army, found once. */
const found = new Map<Formation, Day[]>();
const days = (f: Formation): Day[] => {
  const its = found.get(f) ?? daysOf(f);
  found.set(f, its);
  return its;
};

/** By the name as it is shown, "Mississippi" for the Army of the Mississippi. */
const byName = (list: Formation[]): Formation[] => [...list].sort((a, b) => tell(a.name).main.localeCompare(tell(b.name).main, 'en', { numeric: true }) || a.side.localeCompare(b.side));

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
    const options = addAudioControls(this, GAME_W - 134, 14, GAME_W - 40, GAME_H - 52, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { button: !phone });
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
    if ('formation' in wanted) {
      const f = formations().find((g) => g.key === wanted.formation);
      const place = f && this.placeOf(f);
      if (place) this.chart = { ...place, chosen: f, top: 0 };
      else if (f) this.find(f);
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
    const tabs = SIDES.map(([side, name]) => {
      const n = this.level === 'Armies' ? wallOf(days).filter((f) => !side || f.side === side).length : ofLevel(this.level, side).length;
      return { side, label: p ? `${name} ${n}` : `${name} (${n})` };
    });
    // a phone gives each as much as its words need, so that all three have one size of lettering
    const weights = tabs.map(({ label }) => (p ? label.length + 5 : 1));
    const sum = weights.reduce((a, b) => a + b, 0);
    let x = bar.x;
    tabs.forEach(({ side, label }, i) => {
      const w = (bar.w * weights[i]) / sum;
      const on = side === this.side;
      this.tabs.add(makeButton(this, x, bar.y, w - 8, bar.h, label, () => {
        this.side = side;
        this.fromTheTop();
        this.later(() => this.drawTop());
      }, { look: on ? 'gold' : 'cream', fontSize: size }));
      // and a line in the one that is open, for those who can't tell the colors apart
      if (on) this.tabs.add(this.add.rectangle(x + 24, bar.y + bar.h - 10, w - 56, 3, 0x8f2a1c).setOrigin(0));
      x += w;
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
    // not when the mouse lifts: that would be the end of the click that opened it
    onTap(shade, () => this.closeMenu());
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
    const list = this.level === 'Armies' ? LEVELS.flatMap((level) => (level === 'Armies' ? byName(ofLevel(level, this.side)) : ofLevel(level, this.side))) : ofLevel(this.level, this.side);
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

  /** To one that a text names: on the day that is open if it was there, and else where it is first seen in its army. */
  private visit(f: Formation) {
    const { chart } = this;
    if (chart && f.outings.some((o) => o.battle === days(chart.army)[chart.at].battle && o.units.every((u) => days(chart.army)[chart.at].units.includes(u)))) return this.pick(f);
    const place = this.placeOf(f);
    if (place) return this.open(place.army, place.at, f);
    sfx.play((snd, t) => snd.beep(t));
    this.find(f);
    this.later(() => this.draw());
  }

  /** One that is in no army, in the list of its level. */
  private find(f: Formation) {
    this.chart = this.led = this.side = null;
    this.level = f.level;
    this.path = [f];
    this.tops = [Math.max(0, ofLevel(f.level, null).indexOf(f) - 2)];
    this.later(() => this.drawTop());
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
    const pen = { scene: this, c, big, fits, busy: (x: number, w: number) => !!this.menu || popupOpen() || !this.over(c, x, w) };
    if (this.wall()) {
      drawWall(pen, this.box, byName(wallOf(days).filter((f) => !this.side || f.side === this.side)), days, this.wallTop, (f) => this.open(f), (top) => (this.wallTop = top));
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

  private words(c: Phaser.GameObjects.Container, x: number, y: number, s: string, size: number, color: string, most: number, style = '') {
    return oneLine(this, c, x, y, s, size, color, most, style);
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
      const [large, less] = [fits(size, most, 'bold'), fits(small, most)];
      const names = list.map((f) => {
        const name = n ? wrapName(f.name, large, less) : tellName(f.full, large, less);
        // three armies had a I Corps
        return (twins.get(f.full) ?? 0) > 1 && f.army !== f.name && !name.more.length ? { ...name, more: wrapName(f.army, less, less, 1) } : name;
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

  private drawDetails(c: Phaser.GameObjects.Container, x: number, w: number, f: Formation | undefined, back: (() => void) | null) {
    const { y, h } = this.box;
    const big = !!this.phone;
    if (!f) {
      const hint = this.add.text(x + w / 2, y + h / 2, 'Choose one on the left to see what it was made up of, and to read about it here.', { ...lettering(big ? 24 : 18), color: FAINT, align: 'center' }).setOrigin(0.5).setWordWrapWidth(w - 80);
      c.add(hint);
      return;
    }
    const place = !this.chart && !big ? this.placeOf(f) : null;
    if (place) c.add(makeButton(this, 320, GAME_H - 64, 250, 46, 'See it in its army', () => this.open(place.army, place.at, f), { fontSize: 18 }));
    const backW = 110;
    if (back) c.add(makeButton(this, big ? x + w - 20 - backW : 200, big ? y + 18 : GAME_H - 64, backW, big ? 56 : 46, 'Back', () => this.later(() => back()), { fontSize: big ? 21 : 18 }));
    const now = this.chart && days(this.chart.army)[this.chart.at];
    formationDetails(this, c, { x, y, w, h }, f, {
      big,
      battle: now?.battle,
      leader: now && f === this.chart?.army ? now.leader : undefined,
      // on a phone Back needs the room, and the chart beside it has the flag
      flag: !(big && back),
      corner: back && big ? backW + 10 : 0,
      paused: () => !!this.menu || popupOpen() || !this.over(c, x, w),
      open: (who) => (isFormation(who) ? this.visit(who) : popPage(this, who)),
    });
  }
}
