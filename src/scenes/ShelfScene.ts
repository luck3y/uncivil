import * as Phaser from 'phaser';
import { ALL_TUNES, music, tuneLength } from '../audio/music';
import { BREVET_TUNE } from '../audio/brevet';
import { CRAB_TUNE } from '../audio/crabTune';
import { brevetSong } from '../ui/brevetSong';
import type { TuneDef } from '../audio/tunes';
import { sfx } from '../audio/sfx';
import { everyone, type Person, type Tab } from '../scenario/people';
import { everyPlace, type Place, captionOf } from '../scenario/places';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { enlarge, PHONE_END, phoneEnds, phoneScreen, PHONE_BOTTOM, PHONE_TOP, phoneBar, type PhoneScreen } from '../ui/phoneMenu';
import { addAudioControls, MENU_OPTIONS } from '../ui/musicToggle';
import { isDrawn, makePortrait, portraitIds } from '../ui/portraits';
import { loadCrab, CRAB_SPEAKER } from '../ui/crab';
import { CARD_MIDDLE, crabPerson, drawnTag, personCard } from '../ui/personCard';
import { popPage } from '../ui/personPopup';
import { placeCard } from '../ui/placeCard';
import { PICTURE, placePicture } from '../ui/placePictures';
import { crabSeen, getVolume } from '../ui/settings';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { Finder } from '../ui/finder';
import { search } from '../ui/search';
import { buttonEnds, makeButton, markButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';
import { onTap } from '../ui/touch';
import { onAction } from '../ui/controls';

const FAINT = '#55607f';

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
  /** Pictures of places in a row. */
  placeCols: number;
}
const DESKTOP: Layout = { cols: 8, rows: 3, cellW: 145, cellH: 180, left: 36, top: 88, k: 1, tuneW: 1140, tuneH: 68, tuneRows: 8, placeCols: 5 };
/** As many portraits to a row as the phone is wide enough for, a little larger. */
function phoneLayout(phone: PhoneScreen): Layout {
  const w = phone.w - 100;
  const h = PHONE_BOTTOM - PHONE_TOP - 16;
  const rows = Math.round(h / 185); // whole rows, as high as the screen allows
  const cellH = h / rows;
  const k = (cellH - 36) / 140;
  const cols = Math.floor(w / Math.max(150, 145 * k));
  const tuneRows = Math.floor(h / 96);
  return { cols, rows, cellW: w / cols, cellH, left: phone.left + 24, top: PHONE_TOP + 8, k, tuneW: w, tuneH: h / tuneRows, tuneRows, placeCols: Math.floor(w / (212 * k)) };
}
const WHERE = { menus: 'Menus', idle: 'Main menu', campaign: 'Campaign map', battle: 'Battles', defeat: 'After a defeat', costly: 'After a costly battle' };

/** What is on the screen: a tab of the people, or the places or the music, which have screens of their own without tabs. */
type Shelf = Tab | 'all' | 'places' | 'music';
const TABS: [Tab | 'all', string][] = [
  ['all', 'All'],
  ['union', 'Union'],
  ['confederate', 'Confederate'],
  ['politicians', 'Politicians'],
  ['people', 'Others'],
];

/** Three screens of the Intel menu that are laid out alike: everyone in the game or the places they fought at, with a closer look at each, or all the music to listen to. A portrait that is still drawn in code is marked, so it is plain which are left to make. */
class ShelfScene extends Phaser.Scene {
  private phone: PhoneScreen | null = null;
  private at: Layout = DESKTOP;
  private tab: Shelf = 'all';
  /** The box to type a name in. */
  private finder!: Finder;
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
  private places: Place[] = [];
  private grid: Phaser.GameObjects.Container | null = null;
  private detail: Phaser.GameObjects.Container | null = null;
  /** Chamberlain singing, over his page. */
  private song: Phaser.GameObjects.Container | null = null;

  constructor(private kind: 'people' | 'places' | 'music') {
    super(kind);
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
    this.tab = this.kind === 'people' ? 'all' : this.kind;
    this.row = this.tuneRow = 0;
    this.people = everyone();
    this.places = everyPlace();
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
    this.heading = phone ? null : drawHeading(this, { people: 'People', places: 'Places', music: 'Music' }[this.kind]);
    music.play('title');
    const options = addAudioControls(this, MENU_OPTIONS.x, MENU_OPTIONS.y, 206, GAME_H - 52, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { size: MENU_OPTIONS, button: !phone });
    const off = music.onChange(() => {
      if (music.current?.id !== BREVET_TUNE.id) sfx.hush(); // nobody sings on after the band has stopped
      if (this.tab === 'music') this.followTune();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      sfx.hush();
    });
    this.finder = new Finder(this, {
      at: () => this.finderAt,
      hidden: () => !!this.detail || !!this.song || (!!phone && options()),
      heading: () => this.heading,
      changed: () => this.fromTheTop(),
    });
    if (this.kind === 'people') this.drawTabs(phone, options);
    else {
      const back = () => this.scene.start('title');
      if (phone) {
        this.finderAt = { x: phone.left + 220, y: 13, w: phone.w - 220 - 10 - 232 - 78 - 2 * 12, h: 58 };
        this.heading = phoneBar(this, phone, this.kind === 'places' ? 'Places' : 'Music', { label: 'Menu', w: 196, picture: 'back', go: back }, [
          { label: '', w: 78, picture: 'magnifier', go: () => this.finder.toggle() },
          { label: 'Options', w: 232, picture: 'gear', go: () => options.toggle(0, 0) },
        ]);
      } else {
        this.finderAt = { x: 32, y: 18, w: 210, h: 44 };
        this.finder.button(256, 18, 44, 44);
        makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', back);
      }
    }
    if (phone) panel(this, phone.left + 10, PHONE_TOP, phone.w - 20, PHONE_BOTTOM - PHONE_TOP);
    else panel(this, 30, 76, 1220, 568);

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
    onAction(this, 'back', () => (this.song ? this.closeSong() : this.detail ? this.closeDetail() : this.finder.open ? this.finder.close() : this.scene.start('title')));
    this.fromTheTop();
  }

  /** The groups of people, and the magnifying glass after them. */
  private drawTabs(phone: PhoneScreen | null, options: ReturnType<typeof addAudioControls>) {
    // the row of tabs, with the magnifying glass after them; on a phone between the way back and the options
    const glass = phone ? 78 : 52;
    const bar = phone ? { x: phone.left + PHONE_END, y: 7, w: phone.w - 2 * PHONE_END - glass, h: 70 } : { x: 222, y: 18, w: MENU_OPTIONS.x - 4 - 222 - glass, h: 44 };
    let labels = TABS.map(([tab, name]) => `${name} (${tab === 'all' ? this.people.length : this.people.filter((p) => p.tab === tab).length})`);
    // All in letters of one size, the largest that lets every label fit, and each tab as wide as its words need.
    const ruler = this.add.text(0, 0, '').setVisible(false);
    let size = phone ? 23 : 15;
    let tabs: { label: string; x: number; w: number }[] = [];
    for (; ; size--) {
      // where the numbers would make the names too small to read on a phone, they go
      if (phone && size < 17 && labels[0] !== TABS[0][1]) [labels, size] = [TABS.map(([, name]) => name), 21];
      const words = labels.map((l) => ruler.setStyle(lettering(size, 'bold')).setText(l).width);
      const spare = (bar.w - words.reduce((a, b) => a + b, 0)) / TABS.length;
      let x = bar.x;
      tabs = labels.map((label, i) => {
        const w = words[i] + spare - 8;
        x += w + 8;
        return { label, x: x - w - 8, w };
      });
      if (size <= 9 || tabs.every((t, i) => words[i] <= t.w - buttonEnds(t.w, bar.h))) break;
    }
    ruler.destroy();
    if (phone) phoneEnds(this, phone, () => this.scene.start('title'), () => options.toggle(0, 0));

    const marks = this.add.graphics().setDepth(1);
    const mark = (i: number) => {
      this.tab = TABS[i][0];
      markButton(marks.clear(), tabs[i].x, bar.y, tabs[i].w, bar.h);
    };
    TABS.forEach(([tab], i) => {
      makeButton(this, tabs[i].x, bar.y, tabs[i].w, bar.h, tabs[i].label, () => {
        mark(i);
        this.fromTheTop();
      }, { look: tab === 'union' ? 'blue' : tab === 'confederate' ? 'red' : 'cream', fontSize: size });
    });
    // in the place of the heading, or on a phone over the tabs
    this.finderAt = phone ? { x: bar.x, y: bar.y + 6, w: bar.w - 10, h: bar.h - 12 } : { x: 32, y: bar.y, w: 176, h: bar.h };
    const gx = bar.x + bar.w;
    this.finder.button(gx, bar.y, glass - 8, bar.h, phone ? 2 : 1);
    if (!phone) makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));

    mark(0);
  }

  /** Show what is on this tab from its first row on. */
  private fromTheTop() {
    const listening = this.tab === 'music';
    this.tuneBar.reset(listening ? this.tunes().length : 1);
    this.bar.reset(listening ? 1 : Math.ceil((this.tab === 'places' ? this.shownPlaces().length / this.at.placeCols : this.shown().length / this.at.cols)));
  }

  private on(tab: Shelf): Person[] {
    const people = tab === 'all' ? this.people : this.people.filter((p) => p.tab === tab);
    return search(people, this.finder.typed, (p) => p.character.name, (p) => [p.character.title, p.years, ...p.about].join(' '));
  }

  private shown(): Person[] {
    return this.on(this.tab);
  }

  private shownPlaces(): Place[] {
    return search(this.places, this.finder.typed, (p) => p.name, (p) => [p.where, p.about, ...p.battles.map((b) => b.title)].join(' '));
  }

  /** The crab's boss music is a surprise, like the crab, until it has been called up. */
  private allTunes(): TuneDef[] {
    return ALL_TUNES.filter((t) => t !== CRAB_TUNE || crabSeen());
  }

  private tunes(): TuneDef[] {
    return search(this.allTunes(), this.finder.typed, (t) => t.title, (t) => t.note);
  }

  /** In the place of a list with nothing in it. */
  private nothing(grid: Phaser.GameObjects.Container) {
    const elsewhere = this.kind !== 'people' || this.tab === 'all' ? 0 : this.on('all').length;
    const says = `Nothing here for "${this.finder.typed.trim()}".${elsewhere ? `\nThere ${elsewhere === 1 ? 'is 1 person' : `are ${elsewhere} people`} under All.` : ''}`;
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
    const [y1, y2, s1, s2] = big ? [14, 54, 26, 19] : [7, 34, 21, 17];
    tunes.slice(this.tuneRow, this.tuneRow + tuneRows).forEach((t, n) => {
      const y = top + n * tuneH;
      const on = t.id === now;
      if (on) {
        grid.add(this.add.rectangle(left, y, tuneW, tuneH - 6, 0xffc21a, 0.28).setOrigin(0));
        grid.add((this.progress = this.add.rectangle(left, y + tuneH - 10, tuneW, 4, 0xb8860b).setOrigin(0).setScale(0, 1)));
      }
      const seconds = Math.round(tuneLength(t));
      const where = t === CRAB_TUNE ? 'The giant crab' : t === BREVET_TUNE ? "Chamberlain's page" : (t.heard ?? WHERE[t.where ?? 'battle']) + (t.side ? `  ·  ${SIDE_COLORS[t.side].name}` : '');
      const note = this.add.text(left + bw + 30, y + y2, t.note, { ...lettering(s2), color: FAINT });
      note.setScale(Math.min(1, (tuneW - bw - 120) / note.width));
      grid.add([
        makeButton(this, left + 10, y + 9, bw, bh, on ? 'Stop' : 'Play', () => (on ? music.stop() : music.playChosen([...every.slice(every.indexOf(t)), ...every.slice(0, every.indexOf(t))])), { look: on ? 'gold' : 'cream', fontSize: big ? 24 : 17 }),
        this.add.text(left + bw + 30, y + y1, t.title, { ...lettering(s1, 'bold'), color: INK }),
        note,
        this.add.text(left + tuneW - 20, y + y1, where, { ...lettering(big ? 21 : 17, 'bold'), color: INK }).setOrigin(1, 0),
        this.add.text(left + tuneW - 20, y + y2, `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, { ...lettering(s2), color: FAINT }).setOrigin(1, 0),
      ]);
    });
    if (big) return;
    grid.add((this.foot = this.add.text(GAME_W / 2, GAME_H - 41, this.footText(), { ...lettering(18, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#101c44', 5)));
  }

  private footText() {
    if (!music.isEnabled || !getVolume('music')) return 'The music is off. Turn it on in Options to listen.';
    return music.current?.id === CRAB_TUNE.id ? 'This one goes round until you stop it' : 'When a tune ends, the next one plays';
  }

  update() {
    this.foot?.setText(this.footText()); // Options can be open over the list, and turn the music off
    if (this.progress) this.progress.scaleX = music.current?.done ?? 0;
  }

  private showRows() {
    this.progress = null;
    this.foot = null;
    this.grid?.destroy();
    const grid = (this.grid = this.add.container(0, 0));
    if (this.tab === 'music') return this.showTunes(grid);
    if (this.tab === 'places') return this.showPlaces(grid);
    const { cols, rows, cellW, cellH, left, top, k } = this.at;
    const all = this.shown();
    if (!all.length) this.nothing(grid);
    const from = this.row * cols;
    const people = all.slice(from, from + rows * cols);
    people.forEach((p, i) => {
      const x = left + (i % cols) * cellW + cellW / 2;
      const y = top + Math.floor(i / cols) * cellH;
      const mark = this.add.graphics().lineStyle(4, 0xffc21a, 1).strokeRect(x - 55 * k, y + 1, 110 * k, 138 * k).setVisible(false);
      const name = this.add
        .text(x, y + 143 * k, p.character.name, { ...lettering(this.phone ? 17 : 15, 'bold'), color: INK, align: 'center' })
        .setOrigin(0.5, 0)
        .setWordWrapWidth(this.phone ? 0 : cellW - 12);
      if (this.phone) name.setScale(Math.min(1, (cellW - 18) / name.width));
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
    this.count(grid, (people.length < all.length ? `${from + 1}-${from + people.length} of ${all.length}` : all.length === 1 ? '1 person' : `${all.length} people`) + (drawn ? `  ·  ${drawn} still drawn` : ''));
  }

  private count(grid: Phaser.GameObjects.Container, says: string) {
    grid.add(this.add.text(GAME_W / 2, GAME_H - 41, says, { ...lettering(18, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#101c44', 5));
  }

  private showPlaces(grid: Phaser.GameObjects.Container) {
    const { rows, cellH, left, top, placeCols: cols, cellW, cols: portraits } = this.at;
    const w = (cellW * portraits) / cols;
    const k = this.phone ? this.at.k * 0.94 : 1;
    const [pw, ph] = [PICTURE.w * k, PICTURE.h * k];
    const all = this.shownPlaces();
    if (!all.length) this.nothing(grid);
    const from = this.row * cols;
    const places = all.slice(from, from + rows * cols);
    places.forEach((p, i) => {
      const x = left + (i % cols) * w + w / 2;
      const y = top + Math.floor(i / cols) * cellH;
      const mark = this.add.graphics().lineStyle(4, 0xffc21a, 1).strokeRect(x - pw / 2 - 4, y + 2, pw + 8, ph + 8).setVisible(false);
      const name = this.add.text(x, y + ph + 13, captionOf(p), { ...lettering(this.phone ? 19 : 15, 'bold'), color: INK }).setOrigin(0.5, 0);
      // a long one takes two lines, and doesn't shrink until nobody can read it
      if (name.width > (w - 22) * 1.15) name.setText(captionOf(p).replace(' (', '\n(')).setFontSize(lettering(this.phone ? 17 : 14, 'bold').fontSize).setAlign('center').setWordWrapWidth(w - 14).setLineSpacing(-5).setY(y + ph + 6);
      name.setScale(Math.min(1, (w - 14) / name.width));
      const zone = this.add.zone(x, y + cellH / 2, w - 6, cellH - 4).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => mark.setVisible(true));
      zone.on('pointerout', () => mark.setVisible(false));
      onTap(zone, () => {
        music.unlock();
        sfx.play((s, t) => s.beep(t));
        this.showDetail(p);
      });
      grid.add([placePicture(this, p, x, y + ph / 2 + 6, k), mark, name, zone]);
    });
    if (!this.phone) this.count(grid, places.length < all.length ? `${from + 1}-${from + places.length} of ${all.length}` : all.length === 1 ? '1 place' : `${all.length} places`);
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

  /** Everyone on this tab, or every place, in turn, round and round. */
  private turnDetail(by: number) {
    const places = this.tab === 'places';
    const all = places ? this.shownPlaces() : this.shown();
    const at = all.findIndex((p) => ('character' in p ? p.character.id : p.id) === this.detail?.name);
    const next = (at + by + all.length) % all.length;
    // keep whoever it is in view behind the panel
    const row = Math.floor(next / (places ? this.at.placeCols : this.at.cols));
    if (row < this.row) this.bar.scrollTo(row);
    else if (row >= this.row + this.at.rows) this.bar.scrollTo(row - this.at.rows + 1);
    this.showDetail(all[next]);
  }

  private showDetail(p: Person | Place) {
    this.closeDetail();
    this.finder.leave();
    if (!('character' in p)) {
      this.detail = placeCard(this, p, { close: () => this.closeDetail(), open: (who) => popPage(this, who), turn: (by) => this.turnDetail(by) });
      if (this.phone) enlarge(this.detail, 1.25, CARD_MIDDLE);
      return;
    }
    // the crab's page brings its boss music
    if (p.character.id === CRAB_SPEAKER) music.play('crab');
    this.detail = personCard(this, p, {
      close: () => this.closeDetail(),
      open: (who) => popPage(this, who),
      turn: (by) => this.turnDetail(by),
      sing: () => {
        this.song = brevetSong(this, p.character, () => this.closeSong());
        if (this.phone) enlarge(this.song, 1.19, CARD_MIDDLE);
      },
    });
    if (this.phone) enlarge(this.detail, 1.25, CARD_MIDDLE);
  }
}

export class PeopleScene extends ShelfScene {
  constructor() {
    super('people');
  }
}

export class PlacesScene extends ShelfScene {
  constructor() {
    super('places');
  }
}

export class MusicScene extends ShelfScene {
  constructor() {
    super('music');
  }
}
