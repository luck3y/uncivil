import * as Phaser from 'phaser';
import { ALL_TUNES, music, tuneLength } from '../audio/music';
import { BREVET_TUNE } from '../audio/brevet';
import { CRAB_TUNE } from '../audio/crabTune';
import { brevetSong } from '../ui/brevetSong';
import type { TuneDef } from '../audio/tunes';
import { sfx } from '../audio/sfx';
import { leadsInBattle } from '../scenario/forces';
import { everyone, type Person, type Tab } from '../scenario/people';
import type { Story } from '../scenario/stories';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { enlarge, phoneScreen, PHONE_BOTTOM, PHONE_TOP, type PhoneScreen } from '../ui/phoneMenu';
import { addAudioControls } from '../ui/musicToggle';
import { openPage } from '../ui/newspaper';
import { BONUS_EFFECT, bonusOfCharacter } from '../engine/bonus';
import { isDrawn, makePortrait, portraitIds } from '../ui/portraits';
import { loadCrab, CRAB_BIOS, CRAB_FACE, CRAB_HEARTS, CRAB_SAYINGS, CRAB_SPEAKER } from '../ui/crab';
import { crabSeen, getVolume } from '../ui/settings';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';
import { onTap } from '../ui/touch';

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
  private phone: PhoneScreen | null = null;
  private at: Layout = DESKTOP;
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
    const phone = (this.phone = phoneScreen(this));
    this.at = phone ? phoneLayout(phone) : DESKTOP;
    drawBackdrop(this, phone);
    if (!phone) drawHeading(this, 'Gallery');
    music.play('title');
    const options = addAudioControls(this, GAME_W - 134, 14, 206, GAME_H - 52, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }), undefined, { button: !phone });
    const off = music.onChange(() => {
      if (music.current?.id !== BREVET_TUNE.id) sfx.hush(); // nobody sings on after the band has stopped
      if (this.tab === 'music') this.followTune();
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      off();
      sfx.hush();
    });
    // the row of tabs; on a phone between the way back and the options
    const bar = phone ? { x: phone.left + 172, y: 7, step: (phone.w - 172 - 180) / TABS.length, h: 70 } : { x: 222, y: 18, step: 166, h: 44 };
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
      const listening = this.tab === 'music';
      this.tuneBar.reset(listening ? this.tunes().length : 1);
      this.bar.reset(listening ? 1 : Math.ceil(this.shown().length / this.at.cols));
    };
    TABS.forEach(([tab, name], i) => {
      const count = tab === 'music' ? this.tunes().length : this.people.filter((p) => p.tab === tab).length;
      makeButton(this, bar.x + i * bar.step, bar.y, tabW, bar.h, `${name} (${count})`, () => choose(i), { look: tab === 'union' ? 'blue' : tab === 'confederate' ? 'red' : 'cream', fontSize: phone ? 21 : 15 });
    });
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
    this.input.keyboard?.on('keydown-LEFT', () => step(-1, -this.at.rows));
    this.input.keyboard?.on('keydown-RIGHT', () => step(1, this.at.rows));
    this.input.keyboard?.on('keydown-UP', () => step(-1, -1));
    this.input.keyboard?.on('keydown-DOWN', () => step(1, 1));
    this.input.keyboard?.on('keydown-ESC', () => (this.song ? this.closeSong() : this.detail ? this.closeDetail() : this.scene.start('title')));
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
    else if (at >= this.tuneRow + this.at.tuneRows) this.tuneBar.scrollTo(at - this.at.tuneRows + 1);
    this.showRows();
  }

  private showTunes(grid: Phaser.GameObjects.Container) {
    const tunes = this.tunes();
    const now = music.current?.id;
    const { left, top, tuneW, tuneH, tuneRows } = this.at;
    const big = !!this.phone;
    const [bw, bh] = big ? [140, 76] : [96, 42]; // the Play button
    const [y1, y2, s1, s2] = big ? [14, 54, 26, 19] : [8, 34, 20, 15];
    tunes.slice(this.tuneRow, this.tuneRow + tuneRows).forEach((t, n) => {
      const i = this.tuneRow + n;
      const y = top + n * tuneH;
      const on = t.id === now;
      if (on) {
        grid.add(this.add.rectangle(left, y, tuneW, tuneH - 6, 0xf0b92c, 0.28).setOrigin(0));
        grid.add((this.progress = this.add.rectangle(left, y + tuneH - 10, tuneW, 4, 0xb8860b).setOrigin(0).setScale(0, 1)));
      }
      const seconds = Math.round(tuneLength(t));
      const where = t === CRAB_TUNE ? 'The giant crab' : t === BREVET_TUNE ? "Chamberlain's page" : WHERE[t.where ?? 'battle'] + (t.side ? `  ·  ${SIDE_COLORS[t.side].name}` : '');
      grid.add([
        makeButton(this, left + 10, y + 9, bw, bh, on ? 'Stop' : 'Play', () => (on ? music.stop() : music.playChosen([...tunes.slice(i), ...tunes.slice(0, i)])), { look: on ? 'gold' : 'cream', fontSize: big ? 24 : 17 }),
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
      if (isDrawn(p.character)) grid.add(this.drawnTag(x, y + 124 * k));
    });
    if (this.phone) return;
    const drawn = all.filter((p) => isDrawn(p.character)).length;
    const count = (people.length < all.length ? `${from + 1}-${from + people.length} of ${all.length}` : `${all.length} people`) + (drawn ? `  ·  ${drawn} still drawn` : '');
    grid.add(this.add.text(GAME_W / 2, GAME_H - 41, count, { ...lettering(18, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#1b1712', 5));
  }

  /** Marks a portrait that has not been generated yet. */
  private drawnTag(x: number, y: number) {
    const text = this.add.text(0, 0, 'Drawn', { ...lettering(12, 'bold'), color: '#fff8e0' }).setOrigin(0.5);
    return this.add.container(x, y, [this.add.rectangle(0, 0, 56, 18, 0x7a2f22).setStrokeStyle(1, 0x2b2419), text]);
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
    const row = Math.floor(next / this.at.cols);
    if (row < this.row) this.bar.scrollTo(row);
    else if (row >= this.row + this.at.rows) this.bar.scrollTo(row - this.at.rows + 1);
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
    const shade = this.add.rectangle(-400, 0, GAME_W + 800, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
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
      if (bonus) ty += wrap(text(ty, `★ Battle bonus: ${bonus.name}, ${BONUS_EFFECT[bonus.kind]}${bonus.kind === 'guns' ? '' : ' for the units they lead'}, while on the field${bonus.firm ? '. Stands firm: with the rule One reprisal a turn, they still fire back at every attacker' : ''}`, 16, '#8a5a00', 'bold')).height + 8;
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
    const sings = ch.id === 'chamberlain';
    if (page) layer.add(makeButton(this, x + 294, by, sings ? 170 : 364, 48, sings ? 'Wikipedia' : 'Find out more on Wikipedia', () => openPage(page), { look: 'gold', fontSize: 18 }));
    if (sings)
      layer.add(
        makeButton(this, x + 476, by, 182, 48, 'Give us a song!', () => {
          this.song = brevetSong(this, ch, () => this.closeSong());
          if (this.phone) enlarge(this.song, 1.19, y + h / 2);
        }, { look: 'blue', fontSize: 18 }),
      );
    if (this.phone) enlarge(layer, 1.25, y + h / 2);
  }
}
