import * as Phaser from 'phaser';
import { ALL_TUNES, music, tuneLength } from '../audio/music';
import { CRAB_TUNE } from '../audio/crabTune';
import type { TuneDef } from '../audio/tunes';
import { sfx } from '../audio/sfx';
import { leadsInBattle } from '../scenario/forces';
import { everyone, type Person, type Tab } from '../scenario/people';
import type { Story } from '../scenario/stories';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { openPage } from '../ui/newspaper';
import { BONUS_EFFECT, bonusOfCharacter } from '../engine/bonus';
import { isDrawn, makePortrait, portraitIds } from '../ui/portraits';
import { loadCrab, CRAB_BIOS, CRAB_FACE, CRAB_HEARTS, CRAB_SAYINGS, CRAB_SPEAKER } from '../ui/crab';
import { crabSeen, getVolume } from '../ui/settings';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';
import { onTap } from '../ui/touch';

const COLS = 8;
const ROWS = 3;
const CELL_W = 145;
const CELL_H = 182;
const LEFT = 48;
const TOP = 88;
const FAINT = '#6b5d42';

const TUNE_H = 68;
const TUNE_ROWS = 8;
const WHERE = { menus: 'Menus', campaign: 'Campaign map', battle: 'Battles', defeat: 'After a defeat', costly: 'After a costly battle' };

const TABS: [Tab | 'music', string][] = [
  ['union', 'Union'],
  ['confederate', 'Confederate'],
  ['politicians', 'Politicians'],
  ['people', 'People'],
  ['music', 'Music'],
];

/** Everyone in the game, with a closer look at each, and all the music to listen to. A portrait that is still drawn in code is marked, so it is plain which are left to make. */
export class GalleryScene extends Phaser.Scene {
  private tab: Tab | 'music' = 'union';
  /** The first row of portraits on the screen. */
  private row = 0;
  private lastBio = -1;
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

  constructor() {
    super('gallery');
  }

  preload() {
    loadCrab(this);
  }

  create() {
    this.grid = null;
    this.detail = null;
    this.progress = null;
    this.foot = null;
    this.tab = 'union';
    this.row = 0;
    this.people = everyone();
    // a portrait nobody has written up in scenario/people.ts still shows, under its id
    const known = new Set(this.people.map((p) => p.character.id));
    for (const id of portraitIds())
      if (!known.has(id)) this.people.push({ character: { id, name: id, title: '', side: 'neutral' }, tab: 'people', years: '', wikipedia: null, about: ['Their story is still to be written.'], story: null, waiting: true });
    // the crab, once Get crabby has been pressed in this session
    if (crabSeen())
      this.people.push({
        character: { id: CRAB_SPEAKER, name: 'The Giant Enemy Crab', title: 'Hostile to all', side: 'neutral', face: CRAB_FACE },
        tab: 'people',
        years: 'Risen from the deep',
        wikipedia: null,
        about: [
          'Called up by Get crabby, under Advanced in Options. It sides with no one, because only melted butter is on its side.',
          '1,000 strength, 4x4 tiles. It pinches, smashes the ground, fires a missile from its mouth, breathes fire and shoots lasers from its eyes.',
          'While it lives the armies stop fighting each other and must fight it.',
        ],
        story: { quote: 'Somewhere out there is a field with your name on it. And my claw on it.', note: 'Not in any history book. The history books were badly researched.' },
      });
    drawBackdrop(this);
    drawHeading(this, 'Gallery');
    music.play('title');
    addAudioControls(this, GAME_W - 134, 14, 206, GAME_H - 52, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }));
    const off = music.onChange(() => this.tab === 'music' && this.followTune());
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      sfx.hush();
    });
    panel(this, 30, 76, 1220, 568);

    const marks = this.add.graphics().setDepth(1);
    const choose = (i: number) => {
      this.tab = TABS[i][0];
      if (this.tab !== 'music') music.play('title'); // whatever was picked on the Music tab stops
      marks.clear().lineStyle(4, 0xf0b92c, 1).strokeRect(222 + i * 166, 18, 158, 44);
      const listening = this.tab === 'music';
      this.tuneBar.reset(listening ? this.tunes().length : 1);
      this.bar.reset(listening ? 1 : Math.ceil(this.shown().length / COLS));
    };
    TABS.forEach(([tab, name], i) => {
      const count = tab === 'music' ? this.tunes().length : this.people.filter((p) => p.tab === tab).length;
      makeButton(this, 222 + i * 166, 18, 158, 44, `${name} (${count})`, () => choose(i), { look: tab === 'union' ? 'blue' : tab === 'confederate' ? 'red' : 'cream', fontSize: 15 });
    });
    makeButton(this, 30, GAME_H - 64, 160, 46, 'Main menu', () => this.scene.start('title'));

    this.bar = makeScrollbar(this, 1204, 92, 536, {
      total: 1,
      visible: ROWS,
      onScroll: (row) => {
        this.row = row;
        this.showRows();
      },
      paused: () => !!this.detail,
      drag: 1180,
    });
    this.tuneBar = makeScrollbar(this, 1204, 92, 536, {
      total: 1,
      visible: TUNE_ROWS,
      onScroll: (row) => {
        this.tuneRow = row;
        if (this.tab === 'music') this.showRows();
      },
      drag: 1180,
    });
    const step = (people: number, rows: number) => (this.detail ? this.turnDetail(people) : this.tab === 'music' ? this.tuneBar.scrollTo(this.tuneRow + rows) : this.bar.scrollTo(this.row + rows));
    this.input.keyboard?.on('keydown-LEFT', () => step(-1, -ROWS));
    this.input.keyboard?.on('keydown-RIGHT', () => step(1, ROWS));
    this.input.keyboard?.on('keydown-UP', () => step(-1, -1));
    this.input.keyboard?.on('keydown-DOWN', () => step(1, 1));
    this.input.keyboard?.on('keydown-ESC', () => (this.detail ? this.closeDetail() : this.scene.start('title')));
    choose(0);
  }

  private shown(): Person[] {
    return this.people.filter((p) => p.tab === this.tab);
  }

  /** The crab's boss music is a surprise, like the crab, until it has been called up. */
  private tunes(): TuneDef[] {
    return ALL_TUNES.filter((t) => t !== CRAB_TUNE || crabSeen());
  }

  /** The music has changed: show it, with the tune now playing in view. */
  private followTune() {
    const at = this.tunes().findIndex((t) => t.id === music.current?.id);
    if (at >= 0 && at < this.tuneRow) this.tuneBar.scrollTo(at);
    else if (at >= this.tuneRow + TUNE_ROWS) this.tuneBar.scrollTo(at - TUNE_ROWS + 1);
    this.showRows();
  }

  private showTunes(grid: Phaser.GameObjects.Container) {
    const tunes = this.tunes();
    const now = music.current?.id;
    tunes.slice(this.tuneRow, this.tuneRow + TUNE_ROWS).forEach((t, n) => {
      const i = this.tuneRow + n;
      const y = TOP + n * TUNE_H;
      const on = t.id === now;
      if (on) {
        grid.add(this.add.rectangle(LEFT, y, 1140, TUNE_H - 6, 0xf0b92c, 0.28).setOrigin(0));
        grid.add((this.progress = this.add.rectangle(LEFT, y + TUNE_H - 10, 1140, 4, 0xb8860b).setOrigin(0).setScale(0, 1)));
      }
      const seconds = Math.round(tuneLength(t));
      const where = t === CRAB_TUNE ? 'The giant crab' : WHERE[t.where ?? 'battle'] + (t.side ? `  ·  ${SIDE_COLORS[t.side].name}` : '');
      grid.add([
        makeButton(this, LEFT + 10, y + 9, 96, 42, on ? 'Stop' : 'Play', () => (on ? music.stop() : music.playChosen([...tunes.slice(i), ...tunes.slice(0, i)])), { look: on ? 'gold' : 'cream', fontSize: 17 }),
        this.add.text(LEFT + 126, y + 8, t.title, { ...lettering(20, 'bold'), color: INK }),
        this.add.text(LEFT + 126, y + 34, t.note, { ...lettering(15), color: FAINT }),
        this.add.text(LEFT + 1120, y + 8, where, { ...lettering(17, 'bold'), color: INK }).setOrigin(1, 0),
        this.add.text(LEFT + 1120, y + 34, `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`, { ...lettering(15), color: FAINT }).setOrigin(1, 0),
      ]);
    });
    grid.add((this.foot = this.add.text(GAME_W / 2, GAME_H - 41, this.footText(), { ...lettering(18, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#1b1712', 5)));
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
    const all = this.shown();
    const from = this.row * COLS;
    const people = all.slice(from, from + ROWS * COLS);
    people.forEach((p, i) => {
      const x = LEFT + (i % COLS) * CELL_W + CELL_W / 2;
      const y = TOP + Math.floor(i / COLS) * CELL_H;
      const mark = this.add.graphics().lineStyle(4, 0xf0b92c, 1).strokeRect(x - 55, y + 1, 110, 138).setVisible(false);
      const name = this.add
        .text(x, y + 143, p.character.name, { ...lettering(13, 'bold'), color: INK, align: 'center' })
        .setOrigin(0.5, 0)
        .setWordWrapWidth(CELL_W - 6);
      const zone = this.add.zone(x, y + CELL_H / 2, CELL_W - 6, CELL_H - 4).setInteractive({ useHandCursor: true });
      zone.on('pointerover', () => mark.setVisible(true));
      zone.on('pointerout', () => mark.setVisible(false));
      onTap(zone, () => {
        music.unlock();
        sfx.play((s, t) => s.beep(t));
        this.showDetail(p);
      });
      grid.add([makePortrait(this, p.character, x, y + 70, 132), mark, name, zone]);
      if (isDrawn(p.character)) grid.add(this.drawnTag(x, y + 124));
    });
    const drawn = all.filter((p) => isDrawn(p.character)).length;
    const count = (people.length < all.length ? `${from + 1}-${from + people.length} of ${all.length}` : `${all.length} people`) + (drawn ? `  ·  ${drawn} still drawn` : '');
    grid.add(this.add.text(GAME_W / 2, GAME_H - 41, count, { ...lettering(18, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#1b1712', 5));
  }

  /** Marks a portrait that has not been generated yet. */
  private drawnTag(x: number, y: number) {
    const text = this.add.text(0, 0, 'Drawn', { ...lettering(12, 'bold'), color: '#fff8e0' }).setOrigin(0.5);
    return this.add.container(x, y, [this.add.rectangle(0, 0, 56, 18, 0x7a2f22).setStrokeStyle(1, 0x2b2419), text]);
  }

  private closeDetail() {
    this.detail?.destroy();
    this.detail = null;
    music.play('title'); // the crab's boss music stops when its page is put away
  }

  /** Something they said, or a story about them, in the space between their picture and the buttons. */
  private addStory(story: Story, x: number, y: number, w: number, bottom: number): Phaser.GameObjects.GameObject[] {
    const texts = [story.quote ? `“${story.quote}”` : '', story.note].map((s, i) =>
      this.add.text(x, y + 14, s, { ...lettering(19), color: i === 0 ? INK : FAINT, lineSpacing: 2 }).setWordWrapWidth(w),
    );
    const [quote, note] = texts;
    for (const size of [23, 22, 21, 20, 19, 18]) {
      texts.forEach((t) => t.setFontSize(size));
      if (story.quote) note.setY(quote.y + quote.height + 8);
      if (note.y + note.height <= bottom) break;
    }
    if (!story.quote) note.setColor(INK);
    return [this.add.rectangle(x, y, w, 2, 0x8b7d5a).setOrigin(0), ...texts];
  }

  /** Everyone on this tab in turn, round and round. */
  private turnDetail(by: number) {
    const all = this.shown();
    const at = all.findIndex((p) => p.character.id === this.detail?.name);
    const next = (at + by + all.length) % all.length;
    // keep whoever it is in view behind the panel
    const row = Math.floor(next / COLS);
    if (row < this.row) this.bar.scrollTo(row);
    else if (row >= this.row + ROWS) this.bar.scrollTo(row - ROWS + 1);
    this.showDetail(all[next]);
  }

  private showDetail(p: Person) {
    this.closeDetail();
    const ch = p.character;
    const layer = (this.detail = this.add.container(0, 0).setDepth(50).setName(ch.id));
    const w = 820;
    const h = 560;
    const x = (GAME_W - w) / 2;
    const y = 80;
    const shade = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.closeDetail());
    const paper = this.add.zone(x, y, w, h).setOrigin(0).setInteractive();
    layer.add([shade, paper, panel(this, x, y, w, h), makePortrait(this, ch, x + 134, y + 164, 264)]);
    if (isDrawn(ch)) layer.add(this.drawnTag(x + 134, y + 274));

    const tx = x + 268;
    const tw = w - 268 - 30;
    const side = ch.side === 'neutral' ? null : SIDE_COLORS[ch.side];
    const crab = ch.id === CRAB_SPEAKER;
    // the crab's page brings its boss music
    if (crab) music.play('crab');
    const commander = p.tab === 'union' || p.tab === 'confederate';
    const text = (ty: number, s: string, size: number, color: string, style = '') =>
      this.add.text(tx, ty, s, { ...lettering(size, style), color, lineSpacing: 2 }).setWordWrapWidth(tw);
    const name = text(y + 26, ch.name, 30, side?.css ?? INK, 'bold');
    name.setScale(Math.min(1, tw / name.width));
    layer.add([
      name,
      text(y + 68, [side?.name ?? (crab ? "No one's side" : 'Either side'), p.years].filter(Boolean).join('  ·  '), 17, FAINT, 'italic'),
      text(y + 104, crab ? 'In any battle you like' : p.waiting ? (leadsInBattle(ch.id) ? 'In the war' : 'Waiting for a battle') : !commander ? (p.tab === 'politicians' ? 'In the war years' : 'In the war') : p.about.length > 1 ? `In ${p.about.length} battles` : 'In one battle', 17, INK, 'bold'),
    ]);
    // the crab tells a different life story each time its page is opened
    let about = p.about;
    let story = p.story;
    if (crab) {
      let pick = Phaser.Math.Between(0, CRAB_BIOS.length - 1);
      if (pick === this.lastBio) pick = (pick + 1) % CRAB_BIOS.length;
      this.lastBio = pick;
      about = [p.about[0], ...CRAB_BIOS[pick], Phaser.Utils.Array.GetRandom(CRAB_HEARTS), ...p.about.slice(1)];
      // and something it once said, where the rest of the Gallery has a quote
      if (story) story = { ...story, quote: Phaser.Utils.Array.GetRandom(CRAB_SAYINGS) };
    }
    const by = y + h - 72;
    const top = y + 132;
    const bottom = by - 12;
    // everything below the headings scrolls, if it runs past the buttons
    const lay = (narrow: number) => {
      const items: Phaser.GameObjects.GameObject[] = [];
      const wrap = (t: Phaser.GameObjects.Text) => (items.push(t.setWordWrapWidth(tw - narrow)), t);
      let ty = top;
      const bonus = commander ? bonusOfCharacter(ch) : undefined;
      if (bonus) ty += wrap(text(ty, `★ Battle bonus: ${bonus.name}, ${BONUS_EFFECT[bonus.kind]}${bonus.kind === 'guns' ? '' : ' for the units they lead'}, while on the field`, 16, '#8a5a00', 'bold')).height + 8;
      for (const s of about) ty += wrap(text(ty, s, 16, INK)).height + 6;
      if (story) items.push(...this.addStory(story, x + 34, Math.max(y + 312, ty), w - 68 - narrow, bottom));
      const end = Math.max(...items.map((o) => (o as Phaser.GameObjects.Text).y + (o as Phaser.GameObjects.Text).height));
      return { items, end };
    };
    let body = lay(0);
    if (body.end > bottom) {
      body.items.forEach((o) => o.destroy());
      body = lay(44);
    }
    layer.add(body.items);
    const start = body.items.map((o) => (o as Phaser.GameObjects.Text).y);
    const STEP = 40;
    const scrollTo = (row: number) =>
      body.items.forEach((o, i) => {
        const at = start[i] - row * STEP;
        if (o instanceof Phaser.GameObjects.Text) {
          o.setY(at);
          const from = Math.max(0, top - at);
          const to = Math.min(o.height, bottom - at);
          o.setVisible(to > from);
          if (to > from) o.setCrop(0, from, o.width, to - from);
        } else (o as Phaser.GameObjects.Rectangle).setY(at).setVisible(at >= top && at <= bottom);
      });
    if (body.end > bottom) {
      const visible = Math.floor((bottom - top) / STEP);
      scrollTo(0);
      layer.add(makeScrollbar(this, x + w - 62, top, bottom - top, { total: visible + Math.ceil((body.end - bottom) / STEP), visible, onScroll: scrollTo, drag: w - 80 }));
    }

    layer.add([
      makeButton(this, x + 30, by, 120, 48, 'Previous', () => this.turnDetail(-1)),
      makeButton(this, x + 162, by, 120, 48, 'Next', () => this.turnDetail(1)),
      makeButton(this, x + w - 150, by, 120, 48, 'Close', () => this.closeDetail()),
    ]);
    const page = p.wikipedia;
    if (page) layer.add(makeButton(this, x + 294, by, 364, 48, 'Find out more on Wikipedia', () => openPage(page), { look: 'gold', fontSize: 18 }));
  }
}
