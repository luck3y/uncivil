import * as Phaser from 'phaser';
import { ALL_TUNES, music, tuneLength } from '../audio/music';
import { BREVET_TUNE } from '../audio/brevet';
import { CRAB_TUNE } from '../audio/crabTune';
import { brevetSong } from '../ui/brevetSong';
import type { TuneDef } from '../audio/tunes';
import { sfx } from '../audio/sfx';
import { everyone, type Person, type Tab } from '../scenario/people';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { enlarge, phoneScreen, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { addAudioControls } from '../ui/musicToggle';
import { isDrawn, makePortrait, portraitIds } from '../ui/portraits';
import { loadCrab, CRAB_SPEAKER } from '../ui/crab';
import { CARD_MIDDLE, crabPerson, drawnTag, personCard } from '../ui/personCard';
import { crabSeen, getVolume } from '../ui/settings';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { makeSearchBox, search, type SearchBox } from '../ui/search';
import { makeButton, makeScrollbar, panel, picture, type Scrollbar } from '../ui/widgets';
import { onTap } from '../ui/touch';
import { onAction } from '../ui/controls';

const FAINT = '#6b5d42';

/** Where the portraits and the list of tunes go: how many, how large, and `k` times the size of the desktop's. */
interface Layout {
  cols: number;
  rows: number;
  cellW: number;
  cellH: number;
  left: number;
  top: number;
  k: number;
  tuneW: number;
  tuneH: number;
  tuneRows: number;
}
const DESKTOP: Layout = { cols: 8, rows: 3, cellW: 145, cellH: 182, left: 48, top: 88, k: 1, tuneW: 1140, tuneH: 68, tuneRows: 8 };
/** As many portraits to a row as the phone is wide enough for, a little larger. */
function phoneLayout(phone: PhoneScreen): Layout {
  const w = phone.w - 100;
  const cols = Math.floor(w / 172);
  return { cols, rows: 3, cellW: w / cols, cellH: 203, left: phone.left + 24, top: PHONE_TOP + 8, k: 1.13, tuneW: w, tuneH: 100, tuneRows: 6 };
}
const WHERE = { menus: 'Menus', idle: 'Main menu', campaign: 'Campaign map', battle: 'Battles', defeat: 'After a defeat', costly: 'After a costly battle' };

const TABS: [Tab | 'all' | 'music', string][] = [
  ['all', 'All'],
  ['union', 'Union'],
  ['confederate', 'Confederate'],
  ['politicians', 'Politicians'],
  ['people', 'People'],
  ['music', 'Music'],
];

/** Everyone in the game, with a closer look at each, and all the music to listen to. A portrait that is still drawn in code is marked, so it is plain which are left to make. */
export class GalleryScene extends Phaser.Scene {
  private phone: PhoneScreen | null = null;
  private at: Layout = DESKTOP;
  private tab: Tab | 'all' | 'music' = 'all';
  /** The box to type a name in, while it is open, and what has been typed. */
  private finder: SearchBox | null = null;
  private typed = '';
  private heading: Phaser.GameObjects.Text | null = null;
  /** Where the box goes. */
  private finderAt = { x: 0, y: 0, w: 0, h: 0 };
  /** The first row of portraits on the screen. */
  private row = 0;
  /** Fills along the row of the tune now playing. */
  private progress: Phaser.GameObjects.Rectangle | null = null;
  private foot: Phaser.GameObjects.Text | null = null;
  private bar!: Scrollbar;
  private tuneBar!: Scrollbar;
  /** The first tune on the screen. */
  private tuneRow = 0;
  private people: Person[] = [];
  private grid: Phaser.GameObjects.Container | null = null;
  private detail: Phaser.GameObjects.Container | null = null;
  /** Chamberlain singing, over his page. */
  private song: Phaser.GameObjects.Container | null = null;

  constructor() {
    super('gallery');
  }

  preload() {
    loadCrab(this);
  }

  create() {
    this.grid = null;
    this.detail = null;
    this.song = null;
    this.progress = null;
    this.foot = null;
    this.tab = 'all';
    this.finder = null;
    this.typed = '';
    this.row = 0;
    this.people = everyone();
    // a portrait nobody has written up in scenario/people.ts still shows, under its id
    const known = new Set(this.people.map((p) => p.character.id));
    for (const id of portraitIds())
      if (!known.has(id)) this.people.push({ character: { id, name: id, title: '', side: 'neutral' }, tab: 'people', years: '', wikipedia: null, about: ['Their story is still to be written.'], story: null, waiting: true });
    // the crab, once Get crabby has been pressed in this session
    if (crabSeen())
      this.people.push(crabPerson());
    const phone = (this.phone = phoneScreen(this));
    this.at = phone ? phoneLayout(phone) : DESKTOP;
    drawBackdrop(this, phone);
    this.heading = phone ? null : drawHeading(this, 'Gallery');
    music.play('title');
    const options = addAudioControls(this, GAME_W - 134, 14, 206, GAME_H - 52, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { button: !phone });
    const off = music.onChange(() => {
      if (music.current?.id !== BREVET_TUNE.id) sfx.hush(); // nobody sings on after the band has stopped
      if (this.tab === 'music') this.followTune();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      sfx.hush();
      this.finder?.remove();
      this.finder = null;
    });
    // the row of tabs, with the magnifying glass after them; on a phone between the way back and the options
    const glass = phone ? 78 : 52;
    const bar = phone ? { x: phone.left + 172, y: 7, step: (phone.w - 172 - 180 - glass) / TABS.length, h: 70 } : { x: 222, y: 18, step: (1138 - 222 - glass) / TABS.length, h: 44 };
    const tabW = bar.step - 8;
    if (phone) {
      panel(this, phone.left + 10, PHONE_TOP, phone.w - 20, PHONE_BOTTOM - PHONE_TOP);
      makeButton(this, phone.left + 10, 7, 150, 70, 'Menu', () => this.scene.start('title'), { fontSize: 23 });
      makeButton(this, phone.right - 170, 7, 160, 70, 'Options', () => options.toggle(0, 0), { fontSize: 23 });
    } else panel(this, 30, 76, 1220, 568);

    const marks = this.add.graphics().setDepth(1);
    const choose = (i: number) => {
      this.tab = TABS[i][0];
      if (this.tab !== 'music') music.play('title'); // whatever was picked on the Music tab stops
      marks.clear().lineStyle(4, 0xf0b92c, 1).strokeRect(bar.x + i * bar.step, bar.y, tabW, bar.h);
      this.fromTheTop();
    };
    TABS.forEach(([tab, name], i) => {
      const count = tab === 'music' ? this.allTunes().length : tab === 'all' ? this.people.length : this.people.filter((p) => p.tab === tab).length;
      makeButton(this, bar.x + i * bar.step, bar.y, tabW, bar.h, `${name} (${count})`, () => choose(i), { look: tab === 'union' ? 'blue' : tab === 'confederate' ? 'red' : 'cream', fontSize: phone ? 21 : 15 });
    });
    // in the place of the heading, or on a phone over the tabs
    this.finderAt = phone ? { x: bar.x, y: bar.y + 6, w: bar.step * TABS.length - 10, h: bar.h - 12 } : { x: 32, y: bar.y, w: 176, h: bar.h };
    const gx = bar.x + TABS.length * bar.step;
    makeButton(this, gx, bar.y, glass - 8, bar.h, phone || picture(this, 'magnifier', gx + (glass - 8) / 2, bar.y + bar.h / 2, 1) ? '' : '?', () => this.toggleFinder());
    picture(this, 'magnifier', gx + (glass - 8) / 2, bar.y + bar.h / 2, phone ? 2 : 1)?.setDepth(1);
    if (!phone) makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));

    const [sx, sy, sh, drag] = phone ? [phone.right - 58, PHONE_TOP + 12, PHONE_BOTTOM - PHONE_TOP - 24, phone.w - 80] : [1204, 92, 536, 1180];
    this.bar = makeScrollbar(this, sx, sy, sh, {
      total: 1,
      visible: this.at.rows,
      onScroll: (row) => {
        this.row = row;
        this.showRows();
      },
      paused: () => !!this.detail,
      drag,
    });
    this.tuneBar = makeScrollbar(this, sx, sy, sh, {
      total: 1,
      visible: this.at.tuneRows,
      onScroll: (row) => {
        this.tuneRow = row;
        if (this.tab === 'music') this.showRows();
      },
      drag,
    });
    const step = (people: number, rows: number) => (this.song ? undefined : this.detail ? this.turnDetail(people) : this.tab === 'music' ? this.tuneBar.scrollTo(this.tuneRow + rows) : this.bar.scrollTo(this.row + rows));
    onAction(this, 'left', () => step(-1, -this.at.rows));
    onAction(this, 'right', () => step(1, this.at.rows));
    onAction(this, 'up', () => step(-1, -1));
    onAction(this, 'down', () => step(1, 1));
    onAction(this, 'back', () => (this.song ? this.closeSong() : this.detail ? this.closeDetail() : this.finder ? this.toggleFinder() : this.scene.start('title')));
    choose(0);
  }

  /** Open the box to search with, or put it away, and everyone is back. */
  private toggleFinder() {
    if (this.detail || this.song) return;
    if (this.finder) {
      this.finder.remove();
      this.finder = null;
      this.typed = '';
      return this.fromTheTop();
    }
    this.finder = makeSearchBox((typed) => {
      this.typed = typed;
      this.fromTheTop();
    }, () => this.toggleFinder());
    this.placeFinder();
  }

  /** Keep the box where it belongs on the canvas, whatever size that is on the page. It is out of sight behind somebody's page. */
  private placeFinder() {
    this.heading?.setVisible(!this.finder);
    if (!this.finder) return;
    if (this.detail || this.song) return this.finder.place(null);
    const r = this.game.canvas.getBoundingClientRect();
    const k = r.width / this.scale.width;
    const { x, y, w, h } = this.finderAt;
    this.finder.place({ x: r.left + (x - this.cameras.main.scrollX) * k, y: r.top + y * k, w: w * k, h: h * k });
  }

  /** Show what is on this tab from its first row on. */
  private fromTheTop() {
    const listening = this.tab === 'music';
    this.tuneBar.reset(listening ? this.tunes().length : 1);
    this.bar.reset(listening ? 1 : Math.ceil(this.shown().length / this.at.cols));
  }

  private on(tab: Tab | 'all' | 'music'): Person[] {
    const people = tab === 'all' ? this.people : this.people.filter((p) => p.tab === tab);
    return search(people, this.typed, (p) => p.character.name, (p) => [p.character.title, p.years, ...p.about].join(' '));
  }

  private shown(): Person[] {
    return this.on(this.tab);
  }

  /** The crab's boss music is a surprise, like the crab, until it has been called up. */
  private allTunes(): TuneDef[] {
    return ALL_TUNES.filter((t) => t !== CRAB_TUNE || crabSeen());
  }

  private tunes(): TuneDef[] {
    return search(this.allTunes(), this.typed, (t) => t.title, (t) => t.note);
  }

  /** In the place of a list with nothing in it. */
  private nothing(grid: Phaser.GameObjects.Container) {
    const elsewhere = this.tab === 'all' ? 0 : this.on('all').length;
    const says = `Nothing here for "${this.typed.trim()}".${elsewhere ? `\nThere ${elsewhere === 1 ? 'is 1 person' : `are ${elsewhere} people`} under All.` : ''}`;
    grid.add(this.add.text(GAME_W / 2, 320, says, { ...lettering(26, 'bold'), color: FAINT, align: 'center' }).setOrigin(0.5));
  }

  /** The music has changed: show it, with the tune now playing in view. */
  private followTune() {
    const at = this.tunes().findIndex((t) => t.id === music.current?.id);
    if (at >= 0 && at < this.tuneRow) this.tuneBar.scrollTo(at);
    else if (at >= this.tuneRow + this.at.tuneRows) this.tuneBar.scrollTo(at - this.at.tuneRows + 1);
    this.showRows();
  }

  private showTunes(grid: Phaser.GameObjects.Container) {
    const tunes = this.tunes();
    const every = this.allTunes(); // after the one chosen come all the others, whatever was searched for
    if (!tunes.length) this.nothing(grid);
    const now = music.current?.id;
    const { left, top, tuneW, tuneH, tuneRows } = this.at;
    const big = !!this.phone;
    const [bw, bh] = big ? [140, 76] : [96, 42]; // the Play button
    const [y1, y2, s1, s2] = big ? [14, 54, 26, 19] : [8, 34, 20, 15];
    tunes.slice(this.tuneRow, this.tuneRow + tuneRows).forEach((t, n) => {
      const y = top + n * tuneH;
      const on = t.id === now;
      if (on) {
        grid.add(this.add.rectangle(left, y, tuneW, tuneH - 6, 0xf0b92c, 0.28).setOrigin(0));
        grid.add((this.progress = this.add.rectangle(left, y + tuneH - 10, tuneW, 4, 0xb8860b).setOrigin(0).setScale(0, 1)));
      }
      const seconds = Math.round(tuneLength(t));
      const where = t === CRAB_TUNE ? 'The giant crab' : t === BREVET_TUNE ? "Chamberlain's page" : (t.heard ?? WHERE[t.where ?? 'battle']) + (t.side ? `  ·  ${SIDE_COLORS[t.side].name}` : '');
      grid.add([
        makeButton(this, left + 10, y + 9, bw, bh, on ? 'Stop' : 'Play', () => (on ? music.stop() : music.playChosen([...every.slice(every.indexOf(t)), ...every.slice(0, every.indexOf(t))])), { look: on ? 'gold' : 'cream', fontSize: big ? 24 : 17 }),
        this.add.text(left + bw + 30, y + y1, t.title, { ...lettering(s1, 'bold'), color: INK }),
        this.add.text(left + bw + 30, y + y2, t.note, { ...lettering(s2), color: FAINT }),
        this.add.text(left + tuneW - 20, y + y1, where, { ...lettering(big ? 21 : 17, 'bold'), color: INK }).setOrigin(1, 0),
        this.add.text(left + tuneW - 20, y + y2, `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, { ...lettering(s2), color: FAINT }).setOrigin(1, 0),
      ]);
    });
    if (big) return;
    grid.add((this.foot = this.add.text(GAME_W / 2, GAME_H - 41, this.footText(), { ...lettering(18, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#1b1712', 5)));
  }

  private footText() {
    if (!music.isEnabled || !getVolume('music')) return 'The music is off. Turn it on in Options to listen.';
    return music.current?.id === CRAB_TUNE.id ? 'This one goes round until you stop it' : 'When a tune ends, the next one plays';
  }

  update() {
    this.placeFinder();
    this.foot?.setText(this.footText()); // Options can be open over the list, and turn the music off
    if (this.progress) this.progress.scaleX = music.current?.done ?? 0;
  }

  private showRows() {
    this.progress = null;
    this.foot = null;
    this.grid?.destroy();
    const grid = (this.grid = this.add.container(0, 0));
    if (this.tab === 'music') return this.showTunes(grid);
    const { cols, rows, cellW, cellH, left, top, k } = this.at;
    const all = this.shown();
    if (!all.length) this.nothing(grid);
    const from = this.row * cols;
    const people = all.slice(from, from + rows * cols);
    people.forEach((p, i) => {
      const x = left + (i % cols) * cellW + cellW / 2;
      const y = top + Math.floor(i / cols) * cellH;
      const mark = this.add.graphics().lineStyle(4, 0xf0b92c, 1).strokeRect(x - 55 * k, y + 1, 110 * k, 138 * k).setVisible(false);
      const name = this.add
        .text(x, y + 143 * k, p.character.name, { ...lettering(this.phone ? 17 : 13, 'bold'), color: INK, align: 'center' })
        .setOrigin(0.5, 0)
        .setWordWrapWidth(this.phone ? 0 : cellW - 6);
      if (this.phone) name.setScale(Math.min(1, (cellW - 8) / name.width));
      const zone = this.add.zone(x, y + cellH / 2, cellW - 6, cellH - 4).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => mark.setVisible(true));
      zone.on('pointerout', () => mark.setVisible(false));
      onTap(zone, () => {
        music.unlock();
        sfx.play((s, t) => s.beep(t));
        this.showDetail(p);
      });
      grid.add([makePortrait(this, p.character, x, y + 70 * k, 132 * k), mark, name, zone]);
      if (isDrawn(p.character)) grid.add(drawnTag(this, x, y + 124 * k));
    });
    if (this.phone) return;
    const drawn = all.filter((p) => isDrawn(p.character)).length;
    const count = (people.length < all.length ? `${from + 1}-${from + people.length} of ${all.length}` : all.length === 1 ? '1 person' : `${all.length} people`) + (drawn ? `  ·  ${drawn} still drawn` : '');
    grid.add(this.add.text(GAME_W / 2, GAME_H - 41, count, { ...lettering(18, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#1b1712', 5));
  }

  private closeSong() {
    this.song?.destroy();
    this.song = null;
    sfx.hush();
    music.play('title');
  }

  private closeDetail() {
    this.detail?.destroy();
    this.detail = null;
    music.play('title'); // the crab's boss music stops when its page is put away
  }

  /** Everyone on this tab in turn, round and round. */
  private turnDetail(by: number) {
    const all = this.shown();
    const at = all.findIndex((p) => p.character.id === this.detail?.name);
    const next = (at + by + all.length) % all.length;
    // keep whoever it is in view behind the panel
    const row = Math.floor(next / this.at.cols);
    if (row < this.row) this.bar.scrollTo(row);
    else if (row >= this.row + this.at.rows) this.bar.scrollTo(row - this.at.rows + 1);
    this.showDetail(all[next]);
  }

  private showDetail(p: Person) {
    this.closeDetail();
    this.finder?.leave();
    // the crab's page brings its boss music
    if (p.character.id === CRAB_SPEAKER) music.play('crab');
    this.detail = personCard(this, p, {
      close: () => this.closeDetail(),
      turn: (by) => this.turnDetail(by),
      sing: () => {
        this.song = brevetSong(this, p.character, () => this.closeSong());
        if (this.phone) enlarge(this.song, 1.19, CARD_MIDDLE);
      },
    });
    if (this.phone) enlarge(this.detail, 1.25, CARD_MIDDLE);
  }
}
