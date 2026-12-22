import * as Phaser from 'phaser';
import { music } from '../audio/music';
import { sfx } from '../audio/sfx';
import { everyone, type Person, type Tab } from '../scenario/people';
import type { Story } from '../scenario/stories';
import { drawBackdrop, drawHeading } from '../ui/menu';
import { addAudioControls } from '../ui/musicToggle';
import { openPage } from '../ui/newspaper';
import { BONUS_EFFECT, bonusOfCharacter } from '../engine/bonus';
import { makePortrait } from '../ui/portraits';
import { loadCrab, CRAB_FACE, CRAB_SPEAKER } from '../ui/crab';
import { crabSeen } from '../ui/settings';
import { lettering, GAME_H, GAME_W, INK, SIDE_COLORS } from '../ui/theme';
import { makeButton, makeScrollbar, panel, type Scrollbar } from '../ui/widgets';

const COLS = 8;
const ROWS = 3;
const CELL_W = 145;
const CELL_H = 182;
const LEFT = 48;
const TOP = 88;
const FAINT = '#6b5d42';

const TABS: [Tab, string][] = [
  ['union', 'Union'],
  ['confederate', 'Confederate'],
  ['politicians', 'Politicians'],
  ['people', 'People'],
];

/** Every portrait in the game, with a closer look at each. */
export class GalleryScene extends Phaser.Scene {
  private tab: Tab = 'union';
  /** The first row of portraits on the screen. */
  private row = 0;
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
    // the crab, once Get crabby has been pressed
    if (crabSeen())
      this.people.push({
        character: { id: CRAB_SPEAKER, name: 'The Giant Enemy Crab', title: 'Hostile to all', side: 'neutral', face: CRAB_FACE },
        tab: 'people',
        years: 'Risen from the deep',
        wikipedia: null,
        about: [
          'Called up by Get crabby, under Advanced in Options. Neither side, and hostile to both.',
          '1,000 strength, 4x4 tiles. It pinches, smashes the ground, fires a missile from its mouth, breathes fire and shoots lasers from its eyes.',
          'While it lives the armies stop fighting each other and must fight it.',
        ],
        story: { quote: 'Somewhere out there is a field with your name on it. And my claw on it.', note: 'Not in any history book. The history books were badly researched.' },
      });
    drawBackdrop(this);
    drawHeading(this, 'Gallery');
    music.play('title');
    addAudioControls(this, GAME_W - 134, 14, 16, GAME_H - 64, () => sfx.speak('Form line of battle!', { pitch: 120, size: 1, speed: 1.1, rough: 0.3, seed: 0 }));
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => sfx.hush());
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
    });
    const count = people.length < all.length ? `${from + 1}-${from + people.length} of ${all.length}` : `${all.length} people`;
    grid.add(this.add.text(GAME_W / 2, GAME_H - 41, count, { ...lettering(18, 'bold'), color: '#fff8e0' }).setOrigin(0.5).setStroke('#1b1712', 5));
  }

  private closeDetail() {
    this.detail?.destroy();
    this.detail = null;
  }

  /** Something they said, or a story about them, in the space between their picture and the buttons. */
  private addStory(layer: Phaser.GameObjects.Container, story: Story, x: number, y: number, w: number, bottom: number) {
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
    layer.add([this.add.rectangle(x, y, w, 2, 0x8b7d5a).setOrigin(0), ...texts]);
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

    const tx = x + 268;
    const tw = w - 268 - 30;
    const side = ch.side === 'neutral' ? null : SIDE_COLORS[ch.side];
    const crab = ch.id === CRAB_SPEAKER;
    const commander = p.tab === 'union' || p.tab === 'confederate';
    const text = (ty: number, s: string, size: number, color: string, style = '') =>
      this.add.text(tx, ty, s, { ...lettering(size, style), color, lineSpacing: 2 }).setWordWrapWidth(tw);
    const name = text(y + 26, ch.name, 30, side?.css ?? INK, 'bold');
    name.setScale(Math.min(1, tw / name.width));
    layer.add([
      name,
      text(y + 68, [side?.name ?? (crab ? 'Neither side' : 'Either side'), p.years].filter(Boolean).join('  ·  '), 17, FAINT, 'italic'),
      text(y + 104, crab ? 'In any battle you like' : !commander ? (p.tab === 'politicians' ? 'In the war years' : 'In the war') : p.about.length > 1 ? `In ${p.about.length} battles` : 'In one battle', 17, INK, 'bold'),
    ]);
    // a long career gets smaller lines, so that it stays above the buttons
    const size = p.about.length > 6 ? 14 : 16;
    let ty = y + 132;
    const bonus = commander ? bonusOfCharacter(ch) : undefined;
    if (bonus) {
      const line = text(ty, `★ Battle bonus: ${bonus.name}, ${BONUS_EFFECT[bonus.kind]}${bonus.kind === 'guns' ? '' : ' for the units they lead'}, while on the field`, size, '#8a5a00', 'bold');
      layer.add(line);
      ty += line.height + 8;
    }
    for (const s of p.about) {
      const line = text(ty, s, size, INK);
      layer.add(line);
      ty += line.height + (size === 16 ? 6 : 3);
    }

    const by = y + h - 72;
    if (p.story) this.addStory(layer, p.story, x + 34, Math.max(y + 312, ty + 6), w - 68, by - 14);
    layer.add([
      makeButton(this, x + 30, by, 120, 48, 'Previous', () => this.turnDetail(-1)),
      makeButton(this, x + 162, by, 120, 48, 'Next', () => this.turnDetail(1)),
      makeButton(this, x + w - 150, by, 120, 48, 'Close', () => this.closeDetail()),
    ]);
    const page = p.wikipedia;
    if (page) layer.add(makeButton(this, x + 294, by, 364, 48, 'Find out more on Wikipedia', () => openPage(page), { look: 'gold', fontSize: 18 }));
  }
}
