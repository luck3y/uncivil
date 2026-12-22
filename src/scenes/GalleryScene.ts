import * as Phaser from 'phaser';
import { music } from '../audio/music';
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
import { crabSeen } from '../ui/settings';
import { showVideo } from '../ui/video';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';

const COLS = 8;
const ROWS = 3;
const CELL_W = 145;
const CELL_H = 182;
const LEFT = 48;
const TOP = 88;
const FAINT = '#6b5d42';
/** Videos on YouTube that play on someone's page, by who it is: with more than one, a random one each time. */
const VIDEOS: Record<string, { id: string; title: string }[]> = {
  picard: [{ id: 'gXB84fpWzg8', title: 'The Picard Song, by DarkMateria' }],
  kirk: [
    { id: 'wRnSnfiUI54', title: 'KHAAAAAAN! From Star Trek II: The Wrath of Khan' },
    { id: 'hdjL8WXjlGI', title: 'The opening of Star Trek, 1966: to boldly go' },
  ],
  spock: [{ id: '2GHoW_x86eU', title: "Spock's farewell, from Star Trek II: The Wrath of Khan" }],
  // Generals played in the film Gettysburg (1993). RON: on the page of its director, Ron Maxwell, who introduces the scene.
  // Early, Rodes, A. P. Hill and Gibbon are in it too, but no clip of them was found.
  relee: [
    { id: 'NEx9ncWcYjc', title: 'Gettysburg (1993): Lee orders the attack' },
    { id: '6dkkC7YzgXc', title: 'Gettysburg (1993): Lee reprimands Stuart' },
  ],
  stuart: [{ id: '6dkkC7YzgXc', title: 'Gettysburg (1993): Lee reprimands Stuart' }],
  longstreet: [
    { id: '_kP402-EoRo', title: 'Gettysburg (1993): Longstreet sends in Hood' },
    { id: 't0Ni_TqhT6U', title: "Gettysburg (1993): the cannonade before Pickett's Charge" }, // RON
  ],
  hood: [{ id: '_kP402-EoRo', title: 'Gettysburg (1993): Hood protests his orders' }],
  alexander: [{ id: 't0Ni_TqhT6U', title: "Gettysburg (1993): the cannonade before Pickett's Charge" }], // RON
  pickett: [{ id: 'Rq_3qSwegu8', title: "Gettysburg (1993): Pickett's division is destroyed" }], // RON
  armistead: [
    { id: 'JUHnL6R39VM', title: 'Gettysburg (1993): Armistead rallies the division' },
    { id: 'fVBsmgRMJG0', title: 'Gettysburg (1993): Armistead is mortally wounded' }, // RON
  ],
  heth: [{ id: 'yblwrMJ0OUM', title: 'Gettysburg (1993): Heth reports to Lee' }],
  ewell: [{ id: 'HCLYrMCVODk', title: 'Gettysburg (1993): General Trimble tells Lee about Ewell' }],
  chamberlain: [
    { id: 'KBowND4qACI', title: "Gettysburg (1993): Chamberlain's charge on Little Round Top" },
    { id: 'rjPdIwCD5_g', title: 'Gettysburg (1993): Bayonets!' },
  ],
  buford: [
    { id: 'MmeYgoE_ZH4', title: 'Gettysburg (1993): Buford takes a stand' }, // RON
    { id: 'qnIRFdtWKXk', title: 'Gettysburg (1993): Buford in the cupola, waiting for Reynolds' }, // RON
  ],
  reynolds: [
    { id: '_j3XR2xHOtc', title: 'Gettysburg (1993): Reynolds and the I Corps arrive' },
    { id: 'ScDpaUrNQ_I', title: 'Gettysburg (1993): Reynolds is shot' }, // RON
  ],
  hancock: [{ id: 'NyFy-wLdNZ0', title: "Gettysburg (1993): Hancock rides the line at Pickett's Charge" }], // RON
  meade: [{ id: 'WE75h9ywURU', title: 'Gettysburg (1993): Meade arrives' }],
};
/** "Battle: post" lines, with the battles in the same post on one line. */
function byPost(about: string[]): string[] {
  const posts = new Map<string, string[]>();
  for (const s of about) {
    const i = s.indexOf(': ');
    const post = i < 0 ? s : s.slice(i + 2);
    posts.set(post, [...(posts.get(post) ?? []), ...(i < 0 ? [] : [s.slice(0, i)])]);
  }
  return [...posts].map(([post, battles]) => (battles.length ? `${battles.join(', ')}: ${post}` : post));
}

const VIDEO_W = 440;
const VIDEO_H = 248;

const TABS: [Tab, string][] = [
  ['union', 'Union'],
  ['confederate', 'Confederate'],
  ['politicians', 'Politicians'],
  ['people', 'People'],
];

/** Everyone in the game, with a closer look at each. A portrait that is still drawn in code is marked, so it is plain which are left to make. */
export class GalleryScene extends Phaser.Scene {
  private tab: Tab = 'union';
  /** The first row of portraits on the screen. */
  private row = 0;
  private lastBio = -1;
  private bar!: Scrollbar;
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
    this.optionsOpen = addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      sfx.hush();
      this.stopVideo();
    });
    panel(this, 30, 76, 1220, 568);

    const marks = this.add.graphics().setDepth(1);
    const choose = (i: number) => {
      this.tab = TABS[i][0];
      marks.clear().lineStyle(4, 0xf0b92c, 1).strokeRect(222 + i * 166, 18, 158, 44);
      this.bar.reset(Math.ceil(this.shown().length / COLS));
    };
    TABS.forEach(([tab, name], i) => {
      const count = this.people.filter((p) => p.tab === tab).length;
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
    });
    const step = (people: number, rows: number) => (this.detail ? this.turnDetail(people) : this.bar.scrollTo(this.row + rows));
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

  private showRows() {
    this.grid?.destroy();
    const grid = (this.grid = this.add.container(0, 0));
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
      zone.on('pointerdown', () => {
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

  private optionsOpen: () => boolean = () => false;
  private video: ReturnType<typeof showVideo> | null = null;

  /** The player lies over the whole game, so it makes way for the options. */
  update() {
    this.video?.cover(this.optionsOpen());
  }

  private stopVideo() {
    if (!this.video) return;
    this.video.remove();
    this.video = null;
    music.setQuiet(false);
  }

  private closeDetail() {
    this.stopVideo();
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
    const videos = VIDEOS[ch.id];
    const video = videos && Phaser.Utils.Array.GetRandom(videos);
    const h = video ? 660 : 560; // taller, for the player under the portrait
    const x = (GAME_W - w) / 2;
    const y = video ? 30 : 80;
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
    // and a few others bring a video, which waits to be pressed if the player has the music off
    if (video) {
      this.video = showVideo(this.game.canvas, video.id, video.title, { x: x + 34, y: y + 318, w: VIDEO_W, h: VIDEO_H }, music.isEnabled);
      music.setQuiet(true);
    }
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
      if (video) {
        // the list has to end above the player: battles in the same post go together, in smaller letters if need be
        const list = wrap(text(ty, (commander && about.length > 3 ? byPost(about) : about).join('\n'), 16, INK)).setLineSpacing(5);
        for (let size = 15; size >= 11 && list.y + list.height > y + 308; size--) list.setFontSize(size).setLineSpacing(3);
        ty += list.height + 6;
      } else for (const s of about) ty += wrap(text(ty, s, 16, INK)).height + 6;
      const beside = video ? VIDEO_W + 20 : 0; // the story goes beside the player
      if (story) items.push(...this.addStory(story, x + 34 + beside, Math.max(y + 312, ty), w - 68 - beside - narrow, bottom));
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
      layer.add(makeScrollbar(this, x + w - 62, top, bottom - top, { total: visible + Math.ceil((body.end - bottom) / STEP), visible, onScroll: scrollTo }));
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
