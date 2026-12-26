// The battle screen on a phone held sideways, or a tablet. Everything is still drawn where the desktop has it; what changes is
// how it is looked at. One camera fills the screen with the map, and can be dragged and zoomed. Smaller ones look at
// parts of the side panel, enlarged, and slide up from the bottom when there is something to show. Two more look at
// the dialog box and at whatever lies over the whole screen (orders, newspapers, the options). Only this view has a
// thin bar on top, which says how things stand, and the buttons at the bottom right, where the thumb is: what can be
// done just now, and nothing else.

import * as Phaser from 'phaser';
import { BG, GAME_H, GAME_W, INK, lettering, MAP_X, MAP_Y, PANEL_W, PANEL_X, SIDE_COLORS, TILE } from './theme';
import { TimeDial } from './timeDial';
import { unbroken } from './logLines';
import { PlayBar, TALL_FULL, type Played } from './playBar';
import { WeatherTile } from './weatherTile';
import { drawBar, drawInfoPlate } from './topBar';
import { momentInWords, type Moment } from '../engine/clock';
import type { GameState, Side } from '../engine/types';
import { makeCorpsFlag } from './corps';
import { enlargement } from './screenSize';
import { cssScale, deskScale, phoneSize, wanted } from './phoneSize';
import { bestCorner, type Needed } from './cardPlace';
import { shortGoal } from './goalLine';
import { ROOM } from './phoneMenu';
import { getSideLetters, inTime, onPhoneLayout } from './settings';
import { menuCells } from './orderMenu';
import { acrossMap, inStrip, leastMove, mostOf, uncovering, wholeMap, type Pane } from './turnView';
import { inWords } from './touch';
import { makeButton, makeScrollbar, markButton, panel, picture, type Picture } from './widgets';

/** The size of the screen in the game's pixels, which goes by the phone's shape (phoneSize.ts). */
let H = GAME_H;
const BAR = 76;
const DIAL_ZOOM = 1.6;
const PLAY_ZOOM = 1.6;
/** Where the bar and the cards' frames are drawn, far from everything else. */
const CHROME_Y = 3000;
/** From this depth up, things lie over the whole screen and not on the map. */
const OVERLAY = 80;
/** The desktop's Save and Options buttons and the name of the tune, which the phone does without. */
const isTopBar = (depth: number) => depth === 95 || (depth >= 110 && depth <= 112);
const MAX_ZOOM = 3.4;
/** How large a tile is at first, at least, in the browser's pixels: a fingertip covers about 44, and taps that just miss are helped (`snap`). */
const TILE_CSS = 40;
/** The same for a tablet, where the whole map can be seen like that, clear of the buttons. */
const WHOLE_CSS = 36;
/** The buttons at the bottom right: their height, and the room between and around them. */
const KEY = 80;
const GAP = 12;
/** How much of the screen's right side those of a turn take: End Turn, the arrows and the field glasses. */
const BUTTONS = 14 + 214 + 104 + 78 + 88 + 4 * GAP;
/** How far the ! of a unit in the first column reaches past the left edge of the map. */
const PIN = 16;
/** How far the soldiers in the map's top row reach above it, with some room. */
const HEAD = 16;
/** How far the player has zoomed in, from the width of the map: kept from one battle to the next. */
let lastZoom: number | 'whole' = 0;
/** Small boxes over the whole screen that have room to be larger, by their depth: this view's menu, somebody's page from the People screen and the song over it, the question before leaving. */
const ENLARGED: Record<number, number> = { 240: 1.25, 245: 1.25, 246: 1.19, 250: 1.8 };
const NONE = 0;
const ALL = ~0;

interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** What the view needs from the battle. */
export interface PhoneHost {
  size: { width: number; height: number };
  /** A strip of the desktop's screen to show under the bar, right across, while there is one: the giant crab's eval bar. */
  banner(): Box | null;
  dialogLayer: Phaser.GameObjects.Container;
  /** The dialog box, while somebody is talking, and what in its layer belongs on the map or nowhere. */
  dialog(): { box: Box; onMap: Set<Phaser.GameObjects.GameObject>; hidden: Set<Phaser.GameObjects.GameObject> } | null;
  /** How much of the unit details to show, from the top of their part of the panel: 0 for none. */
  detailsHeight(): number;
  /** The part of them that says enough while the map matters more: the unit itself, without its commander and the small print. */
  brief(): { y: number; h: number } | null;
  /** The tile the details are about, so that the card keeps clear of it. */
  focus(): { x: number; y: number } | null;
  /**
   * What must not be lost from sight, the most important first, such as the unit a lesson is about or the one with
   * orders to get (with `one`, any one of them will do); and what should at least be pointed to when a card hides it, such as units still waiting for orders.
   */
  watch(): { keep: { x: number; y: number }[]; point: { x: number; y: number }[]; one?: boolean };
  /** The tiles that the card about a unit should not lie on, and how much each matters: the unit, where it can go, whom it can strike. */
  needed(): Needed[];
  /** The part of the panel to keep in view: a lesson's instructions, a historical note, or a warning, which has buttons and takes the place of the others. */
  note(): (Box & { asks?: boolean; left?: boolean }) | null;
  /** The words in the bar. */
  headline(): { title: string; color: string; goal: string; time: Moment | null; state: GameState };
  canEndTurn(): boolean;
  canGoBack(): boolean;
  /** Whether the last order can be taken back. Undo asks first. */
  canUndo(): boolean;
  undo(): void;
  /** What the unit can be told to do where it now stands, the likeliest first, while the player is choosing. */
  actions(): Deed[] | null;
  /** What a second tap on the target would do. */
  confirm(): { label: string; go: () => void } | null;
  /** The question before the turn ends while units can still act, for where it is put under the map: elsewhere it is a card (`note`). */
  asks(): { title: string; text: string; yes: { label: string; go: () => void }; no: { label: string; go: () => void } } | null;
  /** How many units still wait for orders. */
  waiting(): number;
  /** While the computer moves its units: how fast, and to change that. */
  pace(): { label: string; go: () => void } | null;
  /** The corps on the field, whether the units of each are marked on the map, and to change that. */
  corps(): { side: Side; name: string; mark: string; color: number; on: boolean; go: () => void }[];
  /** The tiles that a tap is most likely meant for, and how far beside one it may fall, in tiles. */
  likely(): { tiles: { x: number; y: number }[]; reach: number };
  /** Whether the arrows can go to the next of the player's units, or the one before. */
  canStep(): boolean;
  step(by: 1 | -1): void;
  /** Whether a lesson waits for End Turn. */
  pressEnd(): boolean;
  myTurn(): boolean;
  /** Where the player's units stand. */
  army(): { x: number; y: number }[];
  /** The objectives' tiles, but for a lesson, which shows what it is about itself. */
  objectives(): { x: number; y: number }[];
  /** What a computer has over the map, which the phone's own bar replaces. */
  topBar: Set<Phaser.GameObjects.GameObject>;
  endTurn(): void;
  back(): void;
  hurry(): void;
  tap(tile: { x: number; y: number } | null): void;
  /** Whether a finger that slides over the map draws a line on it, instead of moving the map. */
  draws(): boolean;
  draw(tile: { x: number; y: number } | null, from: { x: number; y: number } | null): void;
  /** The finger has lifted, or a second one has come down and the line is dropped. */
  drawn(done: boolean): void;
  dismiss(): void;
  options(right: number, top: number): void;
  /** Whether the ground that the enemy can strike is shown, and to change that. */
  threats(): { on: boolean; go: () => void } | null;
  leave(): void;
  /** Everything that has happened, the latest last. */
  log(): string[];
  /** What the bar along the bottom shows in a replay. */
  played(): Played | null;
  /** While a replay is shown: what End Turn says and does instead, its speed, and whether it has the dialog. */
  replay(): { button: string; speed: string; faster(): void; dialog: string; talk(): void } | null;
}

/** One thing a unit can be told to do. */
export interface Deed {
  label: string;
  fn: () => void;
  help: string;
  picture?: Picture;
}

/** A piece of the side panel, enlarged, that slides in from the bottom of the screen. */
interface Card {
  camera: Phaser.Cameras.Scene2D.Camera;
  /** Where it is on the screen, and how far up it has come: 0 is below the edge, 1 in place. */
  up: number;
  want: boolean;
  from: Box;
  zoom: number;
  x: number;
  /** Its foot, from the top of the screen. */
  foot: number;
  /** Whether it hangs from the top, and slides in from the side. */
  high?: boolean;
}

export class PhoneView {
  private on = false;
  private W = GAME_W;
  /** What a notch covers at the sides. */
  private left = 0;
  private right = 0;
  private cx = 0;
  private cy = 0;
  private zoom = 1;
  /** Where the map begins: under the bar, and the banner when there is one. */
  private top = BAR;
  private goal: { x: number; y: number } | null = null;
  /** The objectives that the bar has now, and the room they had. */
  private goalSaid = '';
  /** What the map is moving to show, and for how many more frames that may still change where it goes. What a lesson points at comes before the player's own view. */
  private seek: { box: Box; frames: number; lesson: boolean; whole?: boolean } | null = null;
  private saved: { x: number; y: number } | null = null;
  private wasMine = false;
  /** The player's turn has just begun, and it is still to be seen whether the buttons lie on an objective. */
  private checkObjectives = false;
  /** Whether the player has touched the map yet: until then the view is not theirs to keep. */
  private used = false;
  private overlaid = false;
  private showGoals = false;
  private chrome!: Phaser.Cameras.Scene2D.Camera;
  private talk!: Phaser.Cameras.Scene2D.Camera;
  private full!: Phaser.Cameras.Scene2D.Camera;
  private strip!: Phaser.Cameras.Scene2D.Camera;
  private cards!: { details: Card; note: Card; goals: Card; log: Card };
  private bar!: Phaser.GameObjects.Container;
  private dial!: TimeDial;
  /** Under the words of the bar, and the place and size it was drawn at. */
  private plate!: Phaser.GameObjects.Graphics;
  private plated = '';
  private weather!: WeatherTile;
  private frames!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private aim!: Phaser.GameObjects.Text;
  /** The buttons at the bottom right, where they are, and what they were made for. */
  private dock!: Phaser.GameObjects.Container;
  private dockBox: (Box & { deeds: boolean }) | null = null;
  private dockKey = '';
  /** Round End Turn, when a lesson waits for it. */
  private glow: Phaser.GameObjects.Graphics | null = null;
  /** What a button does, while a finger holds it and until the next tap. */
  private tip: Phaser.GameObjects.Container | null = null;
  /** Along the bottom in a replay, and the room it takes there. */
  private playBar: PlayBar | null = null;
  private foot = 0;
  private menu: Phaser.GameObjects.Container | null = null;
  private held: { id: number; x: number; y: number; cx: number; cy: number; moved: boolean; line?: boolean } | null = null;
  private spread = 0;
  private at = { x: 0, y: 0 };
  /** How fast the finger moved the map, in the screen's pixels a second, and how fast it glides on after. */
  private flick = { x: 0, y: 0, when: 0 };
  private glide: { x: number; y: number } | null = null;
  private mid: { x: number; y: number } | null = null;
  /** Arrows to things that can't be seen. A tap on one goes there. */
  private arrows: { x: number; y: number; reach: number; tile: { x: number; y: number } }[] = [];
  /** The corner that the details are in: the bottom left, the top left or the top right. */
  private corner = 0;
  /** What was kept in sight last, and from which cards. */
  private kept = '';
  /** Darkens the screen on both sides of the orders and other things made for the desktop's shape. */
  private wings!: Phaser.GameObjects.Graphics;

  constructor(
    private scene: Phaser.Scene,
    private host: PhoneHost,
  ) {
    const layout = () => this.layout();
    // the browser gives the new size a moment after a phone is turned
    let later = 0;
    const resized = () => {
      window.clearTimeout(later);
      later = window.setTimeout(layout, 150);
    };
    window.addEventListener('resize', resized);
    const off = onPhoneLayout(layout);
    const { SLEEP, WAKE, SHUTDOWN, POST_UPDATE } = Phaser.Scenes.Events;
    const sleep = () => this.stop();
    scene.events.on(POST_UPDATE, this.update, this);
    scene.events.on(SLEEP, sleep);
    scene.events.on(WAKE, layout);
    scene.events.once(SHUTDOWN, () => {
      window.clearTimeout(later);
      window.removeEventListener('resize', resized);
      off();
      scene.events.off(POST_UPDATE, this.update, this).off(SLEEP, sleep).off(WAKE, layout);
      this.stop();
    });
    this.layout();
  }

  get active(): boolean {
    return this.on;
  }

  /** How many of the browser's pixels one of the screen's is. */
  private scale = 1;

  /** Take up or put away the phone's view, or fit it to the screen's new shape. */
  private layout() {
    if (!wanted()) return this.stop();
    if (this.scene.sys.settings.status >= Phaser.Scenes.SLEEPING) return; // the menu is up
    const size = phoneSize();
    if (this.on && size.w === this.W && size.h === H && size.left === this.left) return;
    const first = !this.on;
    if (this.on) this.keepZoom();
    this.clear();
    this.W = size.w;
    H = size.h;
    this.left = size.left;
    this.right = size.right;
    this.scale = cssScale(size);
    this.on = true;
    this.scene.scale.setGameSize(size.w, H);
    this.scene.cameras.main.setBackgroundColor(0x0b1433); // as beside it, or its end would show
    this.build();
    const whole = this.whole();
    if (lastZoom === 'whole' || (!lastZoom && whole.clear)) this.zoom = whole.zoom;
    else this.zoom = lastZoom ? this.fit() * lastZoom : Math.max(this.fit(), TILE_CSS / (TILE * this.scale));
    if (first) {
      this.cx = MAP_X + (this.host.size.width * TILE) / 2;
      this.cy = MAP_Y + (this.host.size.height * TILE) / 2;
    }
    this.update();
  }

  /** Back to the way the desktop has it. */
  private stop() {
    if (!this.on) return;
    this.keepZoom();
    this.clear();
    this.on = false;
    const { scene } = this;
    scene.scale.setGameSize(GAME_W, GAME_H);
    const main = scene.cameras?.main;
    if (main) main.inputEnabled = true;
    main?.setViewport(0, 0, GAME_W, GAME_H).setZoom(1).setScroll(0, 0).setBackgroundColor(BG);
    for (const o of scene.children?.list ?? []) (o as Phaser.GameObjects.Graphics).cameraFilter = NONE;
    for (const o of this.host.dialogLayer.list ?? []) (o as Phaser.GameObjects.Graphics).cameraFilter = NONE;
  }

  private clear() {
    if (!this.on) return;
    const { cameras } = this.scene;
    for (const c of [this.chrome, this.strip, this.talk, this.full, ...Object.values(this.cards).map((k) => k.camera)]) cameras?.remove(c);
    this.closeMenu();
    this.putTipAway();
    this.dock.destroy();
    this.dockBox = null;
    this.dockKey = '';
    this.glow = this.glide = null;
    this.bar.destroy();
    this.frames.destroy();
    this.wings.destroy();
    this.held = this.seek = this.goal = null;
    this.arrows = [];
    this.kept = '';
  }

  /** The zoom at which the map is as wide as the screen. */
  private fit = () => this.W / (this.host.size.width * TILE + PIN + 8);
  private whole() {
    const { width, height } = this.host.size;
    const map = { w: width * TILE + PIN + 8, h: height * TILE + 16 + HEAD };
    return wholeMap(map, { w: this.W, h: H - this.top }, { w: BUTTONS + this.right, h: KEY + GAP + 14 }, WHOLE_CSS / (TILE * this.scale));
  }
  /** Whether there is a strip under the whole map, as on a tablet, for the orders and a question. */
  get hasStrip() {
    return this.on && this.whole().above;
  }
  private leastZoom = () => this.whole().zoom;

  /** What to begin the next battle with: the whole map again, or as close as the player went. */
  private keepZoom() {
    lastZoom = this.zoom <= this.leastZoom() * 1.001 ? 'whole' : this.zoom / this.fit();
  }

  private build() {
    const { scene, host, W } = this;
    const camera = () => scene.cameras.add(0, 0, 10, 10).setVisible(false);
    this.chrome = scene.cameras.add(0, 0, W, H).setScroll(0, CHROME_Y);
    const card = (): Card => ({ camera: camera(), up: 0, want: false, from: { x: 0, y: 0, w: 10, h: 10 }, zoom: 1.6, x: 0, foot: H });
    this.cards = { details: card(), note: card(), goals: card(), log: card() };
    this.strip = camera();
    this.talk = camera();
    this.full = scene.cameras.add(0, 0, W, H).setVisible(false);
    this.full.centerOn(GAME_W / 2, GAME_H / 2);

    this.frames = scene.add.graphics();
    this.wings = scene.add.graphics().setDepth(OVERLAY).setVisible(false);
    this.wings.fillStyle(0x000000, 0.55).fillRect(-400, 0, 400, GAME_H).fillRect(GAME_W, 0, 400, GAME_H).fillRect(-400, -400, GAME_W + 800, 400).fillRect(-400, GAME_H, GAME_W + 800, 400);
    const bar = (this.bar = scene.add.container(0, CHROME_Y));
    // it takes the taps between its buttons, so they don't fall through to the map
    const back = scene.add.zone(0, 0, W, BAR).setOrigin(0).setInteractive();
    const ground = scene.add.graphics();
    drawBar(ground, W, BAR);
    this.plate = scene.add.graphics();
    this.plated = '';
    back.on('pointerdown', () => (this.showGoals = !this.showGoals));
    const h = BAR - 12;
    const from = this.left + 10;
    this.title = scene.add.text(0, 6, '', { ...lettering(25, 'bold'), color: '#fffdf0' });
    this.goalSaid = '';
    this.aim = scene.add.text(0, 41, '', { ...lettering(21), color: '#b4c3ea' });
    this.dial = new TimeDial(scene, 0, 4).setScale(DIAL_ZOOM);
    this.weather = new WeatherTile(scene, 0, 5, true).setScale(DIAL_ZOOM);
    bar.add([ground, back, this.plate, this.dial, this.weather, this.title, this.aim, makeButton(scene, from, 5, 150, h, 'Menu', () => this.openMenu(), { fontSize: 24 })]);
    this.dock = scene.add.container(0, CHROME_Y);
    const played = host.played();
    this.playBar = played && new PlayBar(scene, 0, H, W / PLAY_ZOOM, played, true, { paused: () => host.replay()?.button === 'Play', toggle: () => host.endTurn(), speed: () => host.replay()?.speed.replace('Speed: ', '') ?? '', faster: () => host.replay()?.faster() }).setScale(PLAY_ZOOM);
    this.foot = played ? TALL_FULL * PLAY_ZOOM : 0;
    if (this.playBar) bar.add(this.playBar);
    // the panel takes taps too: one on the unit details puts them away
    if (!this.pad?.active) {
      this.pad = scene.add.zone(PANEL_X, 0, PANEL_W, GAME_H).setOrigin(0).setDepth(-5).setInteractive();
      this.pad.on('pointerdown', (p: Phaser.Input.Pointer) => {
        const on = ({ camera: c }: Card) => this.on && c.visible && Phaser.Geom.Rectangle.Contains(new Phaser.Geom.Rectangle(c.x, c.y, c.width, c.height), p.x, p.y);
        if (on(this.cards.details)) this.unfold();
        else if (on(this.cards.log)) this.openLog();
      });
    }
  }
  private pad: Phaser.GameObjects.Zone | null = null;

  /** Whether the details of a unit are shown whole. */
  private wide = false;

  /** A tap on the details: unfold them, or fold them up. What has no short form is put away. */
  private unfold() {
    if (this.host.brief()) this.wide = !this.wide;
    else this.host.dismiss();
  }

  private closeMenu() {
    this.menu?.destroy();
    this.menu = null;
  }

  /** What the desktop's buttons do, in large. */
  private openMenu() {
    const { scene, host } = this;
    if (this.menu || this.overlaid) return;
    const replay = host.replay();
    const items: [string, Picture, () => void][] = [
      ['Objectives', 'flag', () => (this.showGoals = true)],
      ['Battle log', 'quill', () => this.openLog()],
      ['Options', 'gear', () => host.options(GAME_W / 2 + 214, 24)],
      ...(replay ? ([[replay.speed, 'spyglass', () => replay.faster()], [replay.dialog, 'quill', () => replay.talk()]] as [string, Picture, () => void][]) : []),
      [replay ? 'Leave the replay' : 'Main menu', 'back', () => host.leave()],
      [replay ? 'Back to the replay' : 'Back to the battle', 'cannon', () => {}],
    ];
    const w = 420;
    // a replay has too many for one column under the plate; the way back is as wide as both
    const columns = items.length > 5 ? 2 : 1;
    const rows = Math.ceil((items.length - 1) / columns) + 1;
    const row = 88;
    const h = rows * row - 12;
    const wide = columns * (w + 16) - 16;
    const x = (GAME_W - wide) / 2;
    // the bar has no room for what battle this is and when, so it is said over the buttons
    const [pw, ph] = [640, 84];
    const y = (GAME_H - h + ph + 16) / 2;
    const about = y - ph - 16;
    const shade = scene.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x000000, 0.4).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.closeMenu());
    const plate = scene.add.graphics();
    drawInfoPlate(plate, (GAME_W - pw) / 2, about, pw, ph);
    const { state } = host.headline();
    const words = (dy: number, said: string, size: number, color: string, bold = false) => {
      const t = scene.add.text(GAME_W / 2, about + dy, said, { ...lettering(size, bold ? 'bold' : ''), color }).setOrigin(0.5);
      return t.setScale(Math.min(1, (pw - 60) / t.width));
    };
    this.menu = scene.add.container(0, 0, [shade, plate, words(29, state.scenario.title, 30, '#ffe27a', true), words(60, inTime(momentInWords(state).filter(Boolean).join(', ')), 20, '#b4c3ea')]).setDepth(240);
    items.forEach(([label, pic, act], i) => {
      const last = i === items.length - 1;
      const at = last ? { x, y: y + (rows - 1) * row } : { x: x + (i % columns) * (w + 16), y: y + Math.floor(i / columns) * row };
      this.menu!.add(
        makeButton(scene, at.x, at.y, last ? wide : w, row - 12, label, () => {
          this.closeMenu();
          act();
        }, { fontSize: 25, picture: pic, left: true, look: last ? 'gold' : undefined }),
      );
    });
  }

  /** The whole battle log, large enough to read, open at its end. A stripe behind every other message tells them apart. */
  openLog() {
    const { scene, host } = this;
    const [w, h] = [1000, 560];
    const [x, y] = [(GAME_W - w) / 2, (GAME_H - h) / 2];
    const shade = scene.add.rectangle(-400, -400, GAME_W + 800, GAME_H + 800, 0x000000, 0.4).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.closeMenu());
    const board = panel(scene, x, y, w, h);
    const page = (this.menu = scene.add.container(0, 0, [shade, board, scene.add.zone(x, y, w, h).setOrigin(0).setInteractive()]).setDepth(240).setName('phone log'));
    page.setData(ROOM, { w, h });
    page.add(scene.add.text(x + 28, y + 40, 'Battle log', { ...lettering(30, 'bold'), color: INK }).setOrigin(0, 0.5));
    page.add(makeButton(scene, x + w - 250, y + 14, 230, 62, 'Close', () => this.closeMenu(), { fontSize: 24, look: 'gold' }));
    const top = y + 92;
    const line = 32;
    const room = Math.floor((h - 92 - 20) / line);
    const stripes = scene.add.graphics();
    const text = scene.add.text(0, 0, '', { ...lettering(21), color: INK }).setWordWrapWidth(w - 120);
    const rows = host.log().flatMap((m, i) => text.getWrappedText(unbroken(inWords(m))).map((s) => ({ s, odd: i % 2 === 1 })));
    text.destroy();
    const lines = Array.from({ length: room }, (_, i) => scene.add.text(x + 28, top + (i + 0.5) * line, '', { ...lettering(21), color: INK }).setOrigin(0, 0.5));
    page.add([stripes, ...lines]);
    if (!rows.length) lines[0].setText('Nothing has happened yet.');
    const show = (from: number) => {
      stripes.clear().fillStyle(0xe3eafa, 1);
      if (rows.length) lines.forEach((t, i) => t.setText(rows[from + i]?.s ?? ''));
      lines.forEach((_, i) => rows[from + i]?.odd && stripes.fillRect(x + 18, top + i * line, w - 100, line));
    };
    show(0);
    const bar = makeScrollbar(scene, x + w - 66, top, room * line, { total: rows.length, visible: room, drag: w - 80, onScroll: show });
    page.add(bar);
    bar.scrollTo(rows.length);
  }

  // ---------------------------------------------------------------------------
  // Each frame
  // ---------------------------------------------------------------------------

  private update = () => {
    if (!this.on) return;
    const { scene, host, W } = this;
    const main = scene.cameras.main;
    const talk = host.dialog();

    // who sees what
    const only = (...cams: Phaser.Cameras.Scene2D.Camera[]) => ~cams.reduce((ids, c) => ids | c.id, 0);
    let overlaid = false;
    let shaded = false;
    let top = 0;
    let sized: { w: number; h: number } | undefined;
    for (const o of scene.children.list as (Phaser.GameObjects.Graphics & { visible: boolean })[]) {
      const d = o.depth;
      if (o === this.wings) o.cameraFilter = only(this.full);
      else if (o === (host.dialogLayer as unknown)) o.cameraFilter = only(main, this.talk);
      else if (isTopBar(d) || host.topBar.has(o)) o.cameraFilter = ALL;
      else if (d >= OVERLAY) {
        o.cameraFilter = only(this.full);
        overlaid ||= o.visible;
        if (o.visible && d >= top) {
          top = d;
          sized = o.getData(ROOM);
        }
        shaded ||= o.visible && d >= 150 && o !== (this.menu as unknown);
      } else o.cameraFilter = this.full.id | this.talk.id;
    }
    for (const o of host.dialogLayer.list as Phaser.GameObjects.Graphics[]) {
      o.cameraFilter = talk?.hidden.has(o) ? ALL : talk?.onMap.has(o) ? only(main) : only(this.talk);
    }
    this.overlaid = overlaid;
    this.full.setVisible(overlaid).setZoom(sized ? enlargement({ w: W, h: H }, sized) : (ENLARGED[top] ?? 1) * deskScale(H));
    this.wings.setVisible(shaded);
    // nothing beneath takes taps meant for it
    for (const c of [main, this.chrome, this.strip, this.talk, ...Object.values(this.cards).map((k) => k.camera)]) c.inputEnabled = !overlaid;

    // the player's own view comes back after the enemy's turn
    const mine = host.myTurn();
    // what was asked for as the player's turn came back, such as a unit that has just arrived with its orders, stays
    if (this.wasMine !== mine && !this.seek?.lesson && !(mine && this.seek?.whole)) this.seek = null;
    if (this.wasMine && !mine && this.used) this.saved = { x: this.cx, y: this.cy };
    else if (!this.wasMine && mine && !this.seek) {
      if (this.saved) this.goal = this.saved;
      else this.revealTiles(mostOf(host.army(), W / this.zoom / TILE - 3, (H - this.top - 100) / this.zoom / TILE - 2));
    }
    if (this.wasMine !== mine) this.checkObjectives = mine;
    this.wasMine = mine;

    // the banner, as wide as the screen
    const banner = host.banner();
    this.strip.setVisible(!!banner);
    // a map that was seen whole stays so when the banner comes or goes, and takes room from it
    const wasWhole = this.zoom <= this.leastZoom() * 1.001;
    const topWas = this.top;
    this.top = BAR;
    if (banner) {
      const z = W / banner.w;
      this.top += Math.round(banner.h * z);
      this.strip.setViewport(0, BAR, W, this.top - BAR).setZoom(z);
      this.strip.centerOn(banner.x + banner.w / 2, banner.y + banner.h / 2);
    }
    if (wasWhole && this.top !== topWas) this.zoom = this.leastZoom();

    // the map
    if (this.seek) {
      this.goal = this.aimAt(this.seek.box, this.seek.whole); // again each time, as the cards come and go
      if (--this.seek.frames <= 0) this.seek = null;
    }
    if (this.goal) {
      this.cx += (this.goal.x - this.cx) * 0.2;
      this.cy += (this.goal.y - this.cy) * 0.2;
      if (Math.abs(this.goal.x - this.cx) + Math.abs(this.goal.y - this.cy) < 1) this.goal = null;
    }
    if (this.glide) {
      const ms = Math.min(50, scene.game.loop.delta);
      this.cx -= (this.glide.x * ms) / 1000 / this.zoom;
      this.cy -= (this.glide.y * ms) / 1000 / this.zoom;
      const less = Math.exp(-ms / 300);
      this.glide = Math.hypot(this.glide.x, this.glide.y) < 30 ? null : { x: this.glide.x * less, y: this.glide.y * less };
    }
    // it can be drawn up from under the cards, or what is in its last rows could not be reached
    const beside = this.dockBox && this.mapEnd() <= this.dockBox.x;
    this.place(main, talk ? this.talkHeight(talk.box) : Math.max(this.foot, this.dockBox && !beside ? H - this.dockBox.y : 0, ...Object.values(this.cards).map((c) => (this.isTall(c) ? 0 : c.up * this.cardHeight(c)))));

    // the dialog box, along the bottom, over the bar of a replay
    this.talk.setVisible(!!talk);
    if (talk) {
      const b = this.around(talk.box);
      const z = this.talkZoom(b);
      this.talk.setViewport((W - b.w * z) / 2, H - this.foot - b.h * z - 4, b.w * z, b.h * z).setZoom(z);
      this.talk.centerOn(b.x + b.w / 2, b.y + b.h / 2);
    }

    // the bar
    const { title, color, goal, time, state } = host.headline();
    this.dial.show(time);
    this.playBar?.refresh();
    this.weather.show(state);
    let x = this.left + 172;
    this.dial.setX(x + (TimeDial.WIDTH * DIAL_ZOOM) / 2);
    if (time) x += TimeDial.WIDTH * DIAL_ZOOM + 8;
    this.weather.setX(x);
    if (state.sky) x += this.weather.width * DIAL_ZOOM + 8;
    const end = W - this.right - 10;
    if (this.plated !== `${x} ${end}`) {
      this.plated = `${x} ${end}`;
      drawInfoPlate(this.plate.clear(), x, 5, end - x, BAR - 14);
    }
    x += 20;
    if (this.title.text !== title) this.title.setText(title);
    this.title.setColor(color);
    const room = end - 18 - x;
    if (this.goalSaid !== `${goal} ${room}`) {
      this.goalSaid = `${goal} ${room}`;
      if (this.aim.setText(goal).width > room) this.aim.setText(shortGoal(goal, getSideLetters()));
    }
    for (const t of [this.title, this.aim]) t.setX(x).setScale(Math.min(1, room / Math.max(1, t.width)));

    this.setDock(!!talk);
    this.clearObjectives();
    this.slideCards(!!talk);
    this.keepInSight(mine && !talk && !overlaid && !this.menu);
  };

  private slideCards(talking: boolean) {
    const { host, W } = this;
    const { details, note, goals, log } = this.cards;
    const Z = 1.6;
    const left = this.left + 14;

    // instructions are at the top right, over the buttons, and a question in the place of those
    const n = talking ? null : host.note();
    note.want = !!n;
    if (n) {
      note.from = n;
      const over = n.asks || !this.dockBox ? H - 14 - this.foot : this.dockBox.y - GAP - 8;
      note.zoom = Math.min(Z, (over - this.top - 14) / n.h);
      const right = W - this.right - 14 - n.w * note.zoom;
      // on the left only if the map is under the other place
      note.x = n.left && this.mapEnd() > right - 8 ? left : right;
      note.foot = n.asks ? over : this.top + 14 + n.h * note.zoom;
    }

    this.showGoals &&= !talking && !this.overlaid;
    goals.want = this.showGoals;
    log.want = this.showGoals && !n; // the note lies over the casualties in the panel, and over the foot of the details
    log.from = { x: PANEL_X + 8, y: MAP_Y + 485, w: PANEL_W - 16, h: 72 };
    goals.from = { x: PANEL_X + 8, y: MAP_Y + 10, w: PANEL_W - 16, h: 201 };
    const room = H - this.top - this.foot - 14;
    goals.zoom = log.zoom = Math.min(Z, (room - (n ? 14 : 28)) / (goals.from.h + (n ? 0 : log.from.h)));
    goals.x = log.x = left;
    log.foot = H - 14 - this.foot;
    goals.foot = n ? log.foot : log.foot - log.from.h * log.zoom - 14;

    const tall = talking || this.showGoals ? 0 : host.detailsHeight();
    const most = Math.min((room - 14) / Z, n ? n.y - (MAP_Y + 215) - 2 : Infinity);
    details.want = tall > 0;
    if (tall) {
      const brief = this.wide ? null : host.brief();
      details.from = { x: PANEL_X + 8, y: MAP_Y + 215, w: PANEL_W - 16, h: Math.min(tall, most), ...brief };
      details.zoom = brief ? 1.4 : Z;
      this.placeDetails(details, left, !!n);
    }

    this.frames.clear();
    for (const c of [goals, log, details, note]) {
      c.up += ((c.want ? 1 : 0) - c.up) * 0.35;
      if (Math.abs(c.up - (c.want ? 1 : 0)) < 0.01) c.up = c.want ? 1 : 0;
      c.camera.setVisible(c.up > 0);
      if (!c.up) continue;
      const w = c.from.w * c.zoom;
      const h = c.from.h * c.zoom;
      const y = c.foot - h + (c.high ? 0 : (1 - c.up) * (H - c.foot + h + 10));
      const x = c.x + (c.high ? (1 - c.up) * (c.x < W / 2 ? -(c.x + w + 20) : W - c.x + 20) : 0);
      c.camera.setViewport(x, y, w, h).setZoom(c.zoom);
      c.camera.centerOn(c.from.x + c.from.w / 2, c.from.y + c.from.h / 2);
      const top = CHROME_Y + y;
      this.frames.fillStyle(0x000000, 0.35).fillRect(x - 4, top - 4, w + 14, h + 14);
      this.frames.fillStyle(0x101c44, 1).fillRect(x - 8, top - 8, w + 16, h + 16);
      this.frames.fillStyle(0x2f4f9e, 1).fillRect(x - 5, top - 5, w + 10, h + 10);
      if (c === log) {
        // a tab beside it, to open the whole log
        this.frames.fillStyle(0x101c44, 1).fillRect(x + w + 8, top - 8, 40, h + 16).fillStyle(0xffd21f, 1);
        const [mx, my] = [x + w + 26, top + h / 2];
        this.frames.fillTriangle(mx, my - 9, mx - 14, my + 9, mx + 14, my + 9);
      }
      if (c !== details || !host.brief()) continue;
      // a tab on it, to unfold the rest or fold it up again
      const [tx, tw, th] = [x + w - 70, 78, 34];
      const ty = c.high ? top + h + 8 : top - 8 - th;
      this.frames.fillStyle(0x101c44, 1).fillRect(tx, ty, tw, th).fillStyle(0xffd21f, 1);
      const [mx, my, d] = [tx + tw / 2, ty + th / 2 + (c.high ? -2 : 2), this.wide || c.high ? -9 : 9];
      this.frames.fillTriangle(mx, my - d, mx - 14, my + d, mx + 14, my + d);
    }
  }

  /** The short card goes in the corner where it hides least; one that is unfolded, and takes most of the height, stays at the left. */
  private placeDetails(c: Card, left: number, noted: boolean) {
    const w = c.from.w * c.zoom;
    const h = c.from.h * c.zoom;
    const low = H - 14 - this.foot;
    const top = this.top + 14;
    const corners = [
      { x: left, y: low - h - 42, w, h: h + 50 },
      { x: left, y: top - 8, w, h: h + 50 },
      ...(noted ? [] : [{ x: this.W - this.right - 14 - w, y: top - 8, w, h: h + 50 }]),
    ];
    const was = this.corner;
    if ((this.wide && this.host.brief()) || h > 0.6 * (low - this.top)) this.corner = 0;
    else if (!this.held?.moved && !this.glide) {
      // as they will be once the map stands still
      const at = this.goal ?? { x: this.cx, y: this.cy };
      const [dx, dy] = [(this.cx - at.x) * this.zoom, (this.cy - at.y) * this.zoom];
      const on = (x: number, y: number) => {
        const p = this.toScreen(x, y);
        return { x: p.x + dx, y: p.y + dy };
      };
      const needed = this.host.needed().map((t) => ({ ...on(MAP_X + (t.x + 0.5) * TILE, MAP_Y + (t.y + 0.5) * TILE), worth: t.worth }));
      // what is off the screen is hidden by no card
      const seen = needed.filter((p) => p.x > 0 && p.x < this.W && p.y > this.top && p.y < H);
      this.corner = bestCorner(corners, seen, 0.4 * TILE * this.zoom, c.up ? this.corner : 0);
    }
    if (this.corner >= corners.length) this.corner = 0;
    c.high = this.corner > 0;
    if (was !== this.corner) c.up = 0; // it slides in anew
    c.x = corners[this.corner].x;
    c.foot = c.high ? top + h : low;
  }

  // ---------------------------------------------------------------------------
  // The map
  // ---------------------------------------------------------------------------

  /** Keep the map on the screen, and point its camera. `covered` is how much of the foot of the screen the dialog or the cards take. */
  private place(main: Phaser.Cameras.Scene2D.Camera, covered: number) {
    const was = { x: this.cx, y: this.cy };
    const { size } = this.host;
    const z = (this.zoom = Phaser.Math.Clamp(this.zoom, this.leastZoom(), MAX_ZOOM));
    const left = MAP_X - PIN;
    const right = MAP_X + size.width * TILE + 8;
    const top = MAP_Y - 8 - HEAD;
    const bottom = MAP_Y + size.height * TILE + 8;
    const h = H - this.top;
    const hh = h / 2 / z;
    // and far enough to the left to bring its right edge out from under the note or the orders
    const over = Math.max(this.cards.note.want && !this.isAsking ? this.W - this.cards.note.x : 0, this.dockBox?.deeds ? this.W - this.dockBox.x : 0) / z;
    const across = acrossMap(left, right, z, this.W, this.whole().above ? 0 : BUTTONS + this.right, over);
    this.cx = Phaser.Math.Clamp(this.cx, across.from, across.to);
    // whole if it fits: in the middle, or as much higher as it takes to clear what covers the foot
    this.cy = bottom - top + covered / z <= 2 * hh + 1 ? Math.max((top + bottom) / 2, bottom - hh + covered / z) : Phaser.Math.Clamp(this.cy, top + hh, bottom - hh + covered / z);
    // at the map's edge there is no going further
    if (this.goal && !this.seek && Math.abs(was.x - this.cx) + Math.abs(was.y - this.cy) > 0.5) this.goal = null;
    // it ends at the map's edges: the side panel is beside it, and would show there and take the taps
    const from = Math.max(0, Math.floor(this.toScreen(left, 0).x));
    const to = Math.min(this.W, Math.ceil(this.toScreen(right, 0).x));
    main.setViewport(from, this.top, to - from, h).setZoom(z);
    main.centerOn(this.cx + ((from + to) / 2 - this.W / 2) / z, this.cy);
  }

  private get isAsking() {
    return !!this.host.note()?.asks;
  }

  /** Where the map's right edge is on the screen. */
  private mapEnd = () => this.toScreen(MAP_X + this.host.size.width * TILE, 0).x;

  private toScreen(x: number, y: number) {
    return { x: this.W / 2 + (x - this.cx) * this.zoom, y: this.top + (H - this.top) / 2 + (y - this.cy) * this.zoom };
  }

  private toWorld(x: number, y: number) {
    return { x: this.cx + (x - this.W / 2) / this.zoom, y: this.cy + (y - this.top - (H - this.top) / 2) / this.zoom };
  }

  private tileAt(x: number, y: number) {
    const p = this.toWorld(x, y);
    const t = { x: Math.floor((p.x - MAP_X) / TILE), y: Math.floor((p.y - MAP_Y) / TILE) };
    const { width, height } = this.host.size;
    return t.x < 0 || t.y < 0 || t.x >= width || t.y >= height ? null : t;
  }

  /** Move the map, no more than it takes, until a part of it is in view and clear of the dialog and the cards. */
  reveal(b: Box, lesson = false) {
    if (!this.on) return;
    this.goal = this.aimAt(b);
    this.seek = { box: b, frames: 30, lesson };
  }

  /** All that a unit just chosen can do: bring it into view, clear of the buttons. The card about the unit then finds a corner of its own. */
  revealChoice(tiles: { x: number; y: number }[]) {
    if (!this.on || !tiles.length || this.held?.moved) return;
    const [xs, ys] = [tiles.map((t) => t.x), tiles.map((t) => t.y)];
    const [l, t] = [Math.min(...xs), Math.min(...ys)];
    const rim = 0.25 * TILE;
    const head = t ? rim : HEAD + 8; // from the top row up to the map's very edge, for the stars of its commanders
    const side = l ? rim : PIN;
    const box = { x: MAP_X + l * TILE - side, y: MAP_Y + t * TILE - head, w: (Math.max(...xs) - l + 1) * TILE + rim + side, h: (Math.max(...ys) - t + 1) * TILE + rim + head };
    this.goal = this.aimAt(box, true);
    this.seek = { box, frames: 30, lesson: false, whole: true };
  }

  /** How much of the foot of the screen a card takes when it is up. */
  private cardHeight = (c: { from: Box; zoom: number; foot: number }) => H - c.foot + c.from.h * c.zoom + 10;

  /** Whether a card is so tall that there is no room above it, only beside it. */
  private isTall = (c: Card) => H - this.cardHeight(c) < this.top + 0.3 * (H - this.top);

  /** `whole`: it matters more than the card about the unit, which can go elsewhere, but no button may lie on it. */
  private aimAt = (b: Box, whole = false) => this.moveInto(b, this.panesFor(b, whole));

  /** From where the map is going already. */
  private moveInto = (b: Box, panes: Pane[]) => leastMove(b, panes, this.goal ?? { x: this.cx, y: this.cy }, { x: this.W / 2, y: (this.top + H) / 2 }, this.zoom);

  /** The parts of the screen that nothing covers. */
  private panesFor(b: Box, whole: boolean): Pane[] {
    const talk = this.host.dialog();
    const cards = talk ? [] : Object.values(this.cards).filter((c) => c.want && !(whole && c === this.cards.details));
    // the details at the top cover only their own corner, and were put where they hide least
    const beside = cards.filter((c) => this.isTall(c) && !(c.high && this.corner));
    // clear of the buttons: beside them or above them
    const dock = talk ? null : this.dockBox;
    // where the map ends before the buttons begin, all of it is beside them
    const apart = !!dock && this.mapEnd() <= dock.x;
    const under = (low: Card[]) => H - (talk ? this.talkHeight(talk.box) : Math.max(whole && dock && !dock.deeds && !apart ? H - dock.y : 0, ...low.map((c) => this.cardHeight(c))));
    const low = cards.filter((c) => !this.isTall(c));
    const foot = under(low);
    let [left, right] = [0, this.W];
    for (const c of beside) {
      const w = c.from.w * c.zoom;
      if (c.x + w / 2 < this.W / 2) left = Math.max(left, c.x + w + 10);
      else right = Math.min(right, c.x - 10);
    }
    // the map goes on past its right edge for the orders only, so what is near that edge has to go above the other buttons
    const edge = MAP_X + this.host.size.width * TILE + 8;
    const clear = (pane: Pane): Pane[] => [
      ...(dock && (dock.deeds || apart || this.W - (edge - b.x - b.w) * this.zoom <= dock.x - 10) ? [{ ...pane, right: Math.min(pane.right, dock.x - 10) }] : []),
      dock ? { ...pane, foot: Math.min(pane.foot, dock.y) } : pane,
    ];
    const panes = clear({ left, right, top: this.top, foot });
    // the short card about a unit lies in the lower left corner only: what is beside it need not go above it
    const d = this.cards.details;
    if (low.includes(d) && !d.high) panes.push(...clear({ left: Math.max(left, d.x + d.from.w * d.zoom + 10), right, top: this.top, foot: under(low.filter((c) => c !== d)) }));
    return panes;
  }

  /** Once at the start of the player's turn: an objective that the buttons lie on comes out from under them, if nothing else goes out of view for it. */
  private clearObjectives() {
    if (!this.checkObjectives || !this.dockBox || this.seek || this.goal || this.host.dialog()) return;
    this.checkObjectives = false;
    if (this.held) return;
    const goals = this.host.objectives();
    const here = { x: this.cx, y: this.cy };
    const seen = (t: { x: number; y: number }, at: { x: number; y: number }) => {
      [this.cx, this.cy] = [at.x, at.y];
      const clear = !this.hiding(t);
      [this.cx, this.cy] = [here.x, here.y];
      return clear;
    };
    const covered = goals.filter((t) => this.hiding(t, true) === 'card');
    // with its badge, and a little of what is around it
    const movesFor = (t: { x: number; y: number }) => {
      const box = { x: MAP_X + (t.x - 0.25) * TILE, y: MAP_Y + (t.y - 0.75) * TILE, w: 1.5 * TILE, h: 2 * TILE };
      return this.panesFor(box, false).map((p) => this.moveInto(box, [p]));
    };
    this.goal = uncovering(covered, [...this.host.army(), ...goals], here, movesFor, seen);
  }

  /** Whether all these tiles can be seen at once, clear of the dialog. */
  hasRoomFor(tiles: { x: number; y: number }[]) {
    const [w, h] = [tiles.map((t) => t.x), tiles.map((t) => t.y)].map((v) => (Math.max(...v) - Math.min(...v) + 1) * TILE * this.zoom);
    const talk = this.host.dialog();
    return tiles.length > 0 && w <= this.W && h <= H - this.top - (talk ? this.talkHeight(talk.box) : 0);
  }

  /** Bring tiles into view, with a little of what is around them. */
  revealTiles(tiles: { x: number; y: number }[], margin = 1, lesson = false) {
    if (!this.on || !tiles.length) return;
    const xs = tiles.map((t) => t.x);
    const ys = tiles.map((t) => t.y);
    const [x0, x1, y0, y1] = [Math.min(...xs) - margin, Math.max(...xs) + 1 + margin, Math.min(...ys) - margin, Math.max(...ys) + 1 + margin];
    const { width, height } = this.host.size;
    const clamp = (v: number, max: number) => Phaser.Math.Clamp(v, 0, max);
    const [l, r, t, b] = [clamp(x0, width), clamp(x1, width), clamp(y0, height), clamp(y1, height)];
    const side = l ? 0 : PIN;
    this.reveal({ x: MAP_X + l * TILE - side, y: MAP_Y + t * TILE - HEAD, w: (r - l) * TILE + side, h: (b - t) * TILE + HEAD }, lesson);
  }

  /** Whether a tile is under a card that is up or on its way, or off the screen: most of it, or with `any` a part. */
  private hiding(t: { x: number; y: number }, any = false): 'card' | 'edge' | null {
    const p = this.toScreen(MAP_X + (t.x + 0.5) * TILE, MAP_Y + (t.y + 0.5) * TILE);
    const m = (any ? 0.48 : 0.3) * TILE * this.zoom;
    if (p.x < m || p.x > this.W - m || p.y < this.top + m || p.y > H - m) return 'edge';
    const under = Object.values(this.cards).some((c) => c.want && p.x > c.x - 8 - m && p.x < c.x + c.from.w * c.zoom + 8 + m && p.y > H - this.cardHeight(c) - m && p.y < c.foot + 8 + m);
    const d = this.dockBox;
    return under || (d && p.x > d.x - m && p.y > d.y - m) ? 'card' : null;
  }

  /**
   * When a card comes up over something that matters, or something new matters, move the map until it can be seen.
   * After that the player may drag the map as they like: an arrow points to what they can no longer see.
   */
  private keepInSight(watching: boolean) {
    this.arrows = [];
    if (!watching) return;
    const { keep, point, one } = this.host.watch();
    const cards = Object.entries(this.cards).filter(([, c]) => c.want).map(([k, c]) => `${k}${c.high ? 'high' : ''}${Math.round(this.cardHeight(c))}${c.x + (c.from.w * c.zoom) / 2 < this.W / 2 ? 'l' : 'r'}`);
    if (this.dockBox?.deeds) cards.push(`dock${this.dockBox.x},${this.dockBox.y}`);
    const now = [...keep.map((t) => `${t.x},${t.y}`), ...cards].join(' ');
    if (this.seek || this.goal || this.held?.moved || this.glide) return;
    if (now !== this.kept) {
      this.kept = now;
      const lost = keep.find((t) => this.hiding(t, one));
      if (lost) {
        // all of it if there is room, or the first that is hidden; where one in sight will do, nothing more
        const [w, h] = [keep.map((t) => t.x), keep.map((t) => t.y)].map((v) => Math.max(...v) - Math.min(...v) + 1);
        const fits = w * TILE * this.zoom < 0.55 * this.W && h * TILE * this.zoom < 0.4 * (H - this.top);
        if (fits || !one || keep.every((t) => this.hiding(t))) return this.revealTiles(fits ? keep : [lost], fits ? 0 : 1);
      }
    }
    const g = this.frames;
    const beat = Math.sin(this.scene.time.now / 180);
    // a large arrow to what has to be seen. To the rest a small one at the edge of what hides it, off the soldiers beside it
    const hidden = [...keep.filter((k) => this.hiding(k)).map((t) => ({ t, size: 34 })), ...point.filter((k) => this.hiding(k) === 'card').map((t) => ({ t, size: 19 }))];
    for (const { t, size } of hidden) {
      const bob = (size / 7) * beat;
      const off = size === 34 ? 34 : 6;
      const p = this.toScreen(MAP_X + (t.x + 0.5) * TILE, MAP_Y + (t.y + 0.5) * TILE);
      const x = Phaser.Math.Clamp(p.x, 40, this.W - 40);
      let y = Phaser.Math.Clamp(p.y, this.top + 40, H - 40);
      for (const c of Object.values(this.cards)) if (c.want && !this.isTall(c) && x > c.x - 30 && x < c.x + c.from.w * c.zoom + 30) y = Math.min(y, H - this.cardHeight(c) - off);
      if (this.dockBox && x > this.dockBox.x - 30) y = Math.min(y, this.dockBox.y - off);
      if (this.arrows.some((a) => Math.hypot(a.x - x, a.y - y) < 50)) continue; // one arrow will do for neighbours
      this.arrows.push({ x, y, reach: size === 34 ? 40 : 24, tile: t });
      const turn = Math.atan2(p.y - y, p.x - x);
      const at = (r: number, a: number) => ({ x: x + Math.cos(turn) * bob + Math.cos(turn + a) * r, y: CHROME_Y + y + Math.sin(turn) * bob + Math.sin(turn + a) * r });
      for (const [r, color] of [[size, 0x101c44], [size * 0.7, 0xffd84a]]) {
        const [a, b, c] = [at(r, 0), at(r, 2.3), at(r, -2.3)];
        g.fillStyle(color, 1).fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
      }
    }
  }

  /** How large a box over the whole screen can be, if its words are to be drawn `k` times as large as on a computer. */
  room = (k: number) => ({ w: (this.W - 20) / k, h: (H - 16) / k });

  /** A line of news across the screen, for the moment. */
  news(label: string, color: number, high: number): Phaser.GameObjects.GameObject[] {
    const y = CHROME_Y + this.top + 0.32 * (H - this.top);
    const text = this.scene.add.text(this.W / 2, y, label, { ...lettering(34, 'bold'), color: '#ffffff', align: 'center' }).setOrigin(0.5).setDepth(81);
    text.setScale(Math.min(1, (this.W - 60) / text.width));
    return [this.scene.add.rectangle(this.W / 2, y, this.W, high * 1.15, color, 0.85).setDepth(80), text];
  }

  /** The middle of what is in view, for messages that belong to no place on the map. */
  middle() {
    return this.toWorld(this.W / 2, this.top + 90);
  }

  private around = (b: Box): Box => ({ x: b.x - 4, y: b.y - 22, w: b.w + 10, h: b.h + 40 });
  private talkZoom = (b: Box) => Math.min((this.W - 16) / b.w, (0.44 * H) / b.h);
  private talkHeight(box: Box) {
    const b = this.around(box);
    return b.h * this.talkZoom(b) + 8 + this.foot;
  }

  // ---------------------------------------------------------------------------
  // Fingers (and the mouse, when this view is turned on for a computer)
  // ---------------------------------------------------------------------------

  press(p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) {
    const others = this.scene.input.manager.pointers.filter((f) => f !== p && f.isDown);
    this.held = null;
    this.spread = 0;
    this.glide = this.mid = null;
    if (this.putTipAway()) return;
    if (this.overlaid || this.menu || over.length) return;
    if (this.host.dialog()) return this.host.hurry();
    if (others.length) return; // the start of a pinch
    const d = this.cards.details;
    if (d.want && this.host.brief() && p.x > d.x + d.from.w * d.zoom - 90 && p.x < d.x + d.from.w * d.zoom + 20 && Math.abs(p.y - (d.high ? d.foot + 25 : d.foot - d.from.h * d.zoom - 25)) < 35) return this.unfold();
    const g = this.cards.log;
    const beside = p.x - g.x - g.from.w * g.zoom;
    if (g.want && beside > 0 && beside < 60 && p.y > g.foot - g.from.h * g.zoom - 12) return this.openLog();
    const arrow = this.arrows.find((a) => Math.hypot(a.x - p.x, a.y - p.y) < a.reach);
    if (arrow) return this.revealTiles([arrow.tile], 1);
    this.used = true;
    this.held = { id: p.id, x: p.x, y: p.y, cx: this.cx, cy: this.cy, moved: false };
  }

  move(p: Phaser.Input.Pointer) {
    const down = this.scene.input.manager.pointers.filter((f) => f.wasTouch && f.isDown);
    if (down.length === 2 && !this.overlaid && !this.menu) {
      const [a, b] = down;
      const now = Phaser.Math.Distance.BetweenPoints(a, b);
      const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      if (this.held?.line) this.host.drawn(false);
      this.held = null;
      if (this.spread) this.zoomAt(mid.x, mid.y, now / this.spread);
      // two fingers that move together move the map
      if (this.mid) {
        this.cx -= (mid.x - this.mid.x) / this.zoom;
        this.cy -= (mid.y - this.mid.y) / this.zoom;
      }
      this.mid = mid;
      this.spread = now;
      return;
    }
    const h = this.held;
    if (!h || h.id !== p.id || !p.isDown) return;
    if (!h.moved && Math.hypot(p.x - h.x, p.y - h.y) < 18) return;
    if (h.line || (!h.moved && this.host.draws())) {
      h.moved = h.line = true;
      return this.host.draw(this.tileAt(p.x, p.y), this.tileAt(h.x, h.y));
    }
    if (!h.moved) {
      Object.assign(h, { moved: true, x: p.x, y: p.y, cx: this.cx, cy: this.cy }); // so that it doesn't jump
      this.flick = { x: 0, y: 0, when: 0 };
    }
    const now = performance.now();
    const ms = now - this.flick.when;
    if (ms > 0) {
      const part = ms > 120 ? 0 : 0.5;
      const v = (d: number, was: number) => part * was + (ms > 120 ? 0 : (0.5 * d * 1000) / ms);
      this.flick = { x: v(p.x - this.at.x, this.flick.x), y: v(p.y - this.at.y, this.flick.y), when: now };
    }
    this.at = { x: p.x, y: p.y };
    this.goal = this.seek = null;
    this.cx = h.cx - (p.x - h.x) / this.zoom;
    this.cy = h.cy - (p.y - h.y) / this.zoom;
  }

  lift(p: Phaser.Input.Pointer) {
    const h = this.held;
    this.held = null;
    this.spread = 0;
    if (h?.line && h.id === p.id) return this.host.drawn(!p.wasCanceled);
    // the map goes on a little, as if it had weight
    if (h?.moved && h.id === p.id && p.wasTouch && performance.now() - this.flick.when < 80 && Math.hypot(this.flick.x, this.flick.y) > 200) this.glide = this.flick;
    if (!h || h.id !== p.id || h.moved || p.wasCanceled) return;
    this.showGoals = false;
    this.host.tap(this.snap(h.x, h.y));
  }

  /** The tile that a tap is meant for: the one under it, or one beside it that is far more likely, if it only just missed that. */
  private snap(x: number, y: number) {
    const on = this.tileAt(x, y);
    const { tiles, reach } = this.host.likely();
    if (on && tiles.some((t) => t.x === on.x && t.y === on.y)) return on;
    const p = this.toWorld(x, y);
    const off = (t: { x: number; y: number }) => {
      const beside = (v: number, at: number) => Math.max(0, at - v, v - at - TILE);
      return Math.hypot(beside(p.x, MAP_X + t.x * TILE), beside(p.y, MAP_Y + t.y * TILE)) / TILE;
    };
    let best = on;
    let least = reach;
    for (const t of tiles) {
      const d = off(t);
      if (d < least) [best, least] = [{ x: t.x, y: t.y }, d];
    }
    return best;
  }

  // ---------------------------------------------------------------------------
  // The buttons at the bottom right
  // ---------------------------------------------------------------------------

  /** Make the buttons for what can be done now, if that has changed. */
  private setDock(talking: boolean) {
    const { host, scene } = this;
    const hidden = talking || this.overlaid || !!this.menu || !!host.note()?.asks;
    const replay = host.replay();
    const deeds = hidden ? null : host.actions();
    const sure = hidden ? null : host.confirm();
    const pace = hidden || replay ? null : host.pace();
    const back = !hidden && host.canGoBack();
    const undo = !hidden && !back && host.canUndo();
    const step = !hidden && host.canStep();
    const end = !hidden && !back && host.canEndTurn();
    const press = end && host.pressEnd();
    const left = step || end ? host.waiting() : 0;
    const threats = step || end ? host.threats() : null;
    const ask = hidden || !this.hasStrip ? null : host.asks();
    const corps = !hidden && this.showGoals ? host.corps() : [];
    const says = hidden ? 'hidden' : [corps.map((c) => `${c.name}${c.on}`).join(),threats?.on,deeds?.map((d) => d.label), ask?.title, sure?.label, pace?.label, back, undo, step, end, press, left, replay && [replay.button, replay.speed], this.foot].join('|');
    if (says !== this.dockKey) {
      this.dockKey = says;
      this.putTipAway();
      this.dock.removeAll(true);
      this.glow = null;
      this.dockBox = null;
      const right = this.W - this.right - 14;
      const foot = H - 14 - this.foot;
      // behind the buttons, so that a tap between two of them does nothing
      const behind = (x: number, y: number, dark: boolean) => {
        this.dockBox = { x, y, w: this.W - x, h: H - y, deeds: dark };
        this.dock.addAt(scene.add.rectangle(x, y, this.W - x, H - this.foot - y, 0x101c44, dark ? 0.72 : 0.001).setOrigin(0).setInteractive(), 0);
      };
      const key = (x: number, y: number, w: number, label: string, go: () => void, look?: 'gold' | 'blue' | 'red', help?: string, pic?: Picture) => {
        const b = makeButton(scene, x, y, w, KEY, label, go, { fontSize: 25, look, picture: pic, left: !!pic, onHold: help ? () => this.explain(label, help) : undefined });
        this.dock.add(b);
        return b;
      };
      // along the foot, over what there is of the map there
      const strip = (y: number) => {
        this.dock.addAt(scene.add.rectangle(0, y, this.W, H - this.foot - y, 0x0b1433, 0.85).setOrigin(0), 0);
        behind(0, y, false);
      };
      if (ask) {
        const y = foot - KEY;
        key(right - 214, y, 214, ask.no.label, ask.no.go); // where End Turn was, so that a second tap there does not end the turn
        key(right - 214 - GAP - 270, y, 270, ask.yes.label, ask.yes.go);
        const x = this.left + 24;
        this.dock.add(scene.add.text(x, y + 6, ask.title, { ...lettering(26, 'bold'), color: '#ffd84a' }));
        const more = scene.add.text(x, y + 44, inWords(ask.text), { ...lettering(20), color: '#fffdf0' });
        this.dock.add(more.setScale(Math.min(1, (right - 214 - 270 - 3 * GAP - x) / more.width)));
        strip(y - GAP);
      } else if (deeds && this.hasStrip) {
        const { perRow, w } = inStrip(deeds.length, right - this.left - 14, GAP, 190, 232);
        const rows = Math.ceil(deeds.length / perRow);
        const x0 = right - perRow * (w + GAP) + GAP;
        const y0 = foot - rows * (KEY + GAP) + GAP;
        deeds.forEach((d, i) => key(x0 + (i % perRow) * (w + GAP), y0 + Math.floor(i / perRow) * (KEY + GAP), w, d.label, d.fn, !i && ['Attack', 'Capture', 'March'].includes(d.label) ? 'gold' : undefined, d.help, d.picture));
        const hint = scene.add.text(x0 - 16, foot - KEY / 2, 'Hold one to see\nwhat it does', { ...lettering(18), color: '#fffdf0', align: 'right' }).setOrigin(1, 0.5);
        if (hint.x - hint.width > this.left + 14) this.dock.add(hint);
        else hint.destroy();
        strip(y0 - GAP);
      } else if (deeds) {
        const w = 232;
        const cells = menuCells(deeds);
        const rows = Math.max(...cells.map((c) => c.row)) + 1;
        const x0 = right - 2 * w - GAP;
        const y0 = foot - rows * (KEY + GAP) + GAP;
        cells.forEach(({ item: d, row, col, wide }) => {
          const first = d === deeds[0] && ['Attack', 'Capture', 'March'].includes(d.label);
          key(x0 + col * (w + GAP), y0 + row * (KEY + GAP), wide ? 2 * w + GAP : w, d.label, d.fn, first ? 'gold' : undefined, d.help, d.picture);
        });
        const hint = scene.add.text(right, y0 - 6, 'Hold one to see what it does', { ...lettering(18), color: '#fffdf0' }).setOrigin(1, 1);
        this.dock.add(hint);
        behind(x0 - GAP, y0 - 34, true);
      } else {
        // from the right
        const y = foot - KEY;
        let x = right;
        const put = (w: number, label: string, go: () => void, look?: 'gold' | 'blue') => {
          x -= w;
          const b = key(x, y, w, label, go, look);
          x -= GAP;
          return b;
        };
        // a replay has Play and its speed in the bar under the map
        if (!replay) {
          if (sure) put(250, sure.label, sure.go, 'gold');
          if (end) {
            put(214, 'End Turn', () => host.endTurn(), left ? undefined : 'gold');
            if (press) this.dock.add((this.glow = markButton(scene.add.graphics(), right - 214, y, 214, KEY)));
          }
          if (step) {
            this.arrowKey((x -= 104), y, 104, 1, left);
            this.arrowKey((x -= 78 + GAP), y, 78, -1, 0);
            x -= GAP;
          }
          if (threats) {
            // the ground that the enemy can strike: gold while it is shown
            const help = 'Shows the ground that the enemy could strike on its next turn, in red with stripes. Another tap hides it.';
            x -= 88;
            this.dock.add(makeButton(scene, x, y, 88, KEY, '', () => host.threats()?.go(), { icon: picture(scene, 'glasses', 0, 0, 2) ?? undefined, look: threats.on ? 'gold' : undefined, onHold: () => this.explain('The enemy\'s reach', help) }));
            x -= GAP;
          }
          if (back) put(150, 'Back', () => host.back());
          if (undo) put(150, 'Undo', () => host.undo());
          if (pace) put(250, pace.label, pace.go);
        }
        if (x < right) behind(x, y - GAP, false);
      }
      if (corps.length) this.corpsKeys(corps, right, foot - KEY - 2 * GAP);
    }
    this.glow?.setAlpha(0.7 + 0.3 * Math.sin(scene.time.now / 320));
  }

  /** Beside the objectives: a button for each corps, the Union's on the left, that marks its units on the map. `right` and `foot` are where they end. */
  private corpsKeys(corps: ReturnType<PhoneHost['corps']>, right: number, foot: number) {
    const { scene } = this;
    const each = KEY + GAP;
    const head = 40;
    const most = Math.max(1, Math.floor((foot - this.top - head - 2 * GAP) / each));
    const sides = (['union', 'confederate'] as Side[]).map((side) => corps.filter((c) => c.side === side)).filter((l) => l.length);
    const columns = sides.flatMap((l) => Array.from({ length: Math.ceil(l.length / most) }, (_, i) => l.slice(i * most, (i + 1) * most)));
    const { goals } = this.cards;
    const w = Math.min(250, (right - (goals.x + goals.from.w * goals.zoom + 3 * GAP)) / columns.length - GAP);
    const h = Math.max(...columns.map((l) => l.length)) * each - GAP;
    const x0 = right - columns.length * (w + GAP) + GAP;
    this.dock.add(scene.add.rectangle(x0 - GAP, foot - h - head - GAP, right - x0 + 2 * GAP, h + head + 2 * GAP, 0x101c44, 0.8).setOrigin(0).setInteractive());
    columns.forEach((list, i) => {
      if (list[0].side === columns[i - 1]?.[0].side) return;
      this.dock.add(scene.add.text(x0 + i * (w + GAP) + 6, foot - h - head, `${SIDE_COLORS[list[0].side].name} corps`, { ...lettering(22, 'bold'), color: '#fffdf0' }));
    });
    columns.forEach((list, i) => list.forEach((c, j) => {
      const b = makeButton(scene, x0 + i * (w + GAP), foot - h + j * each, w, KEY, '', () => {
        this.showGoals = false; // to see them
        c.go();
      }, { look: c.on ? 'gold' : undefined });
      const flag = makeCorpsFlag(scene, 0, 0, c);
      flag.setScale(1.9).setPosition(20 + (flag.width * 1.9) / 2, KEY / 2);
      const from = 30 + flag.width * 1.9;
      const name = scene.add.text(from, KEY / 2, c.name, { ...lettering(23, 'bold'), color: '#101c44' }).setOrigin(0, 0.5);
      b.add([flag, name.setScale(Math.min(1, (w - from - 16) / name.width))]);
      this.dock.add(b);
    }));
  }

  /** The button to the next unit, with how many still wait for orders, or to the one before. */
  private arrowKey(x: number, y: number, w: number, by: 1 | -1, count: number) {
    const { scene } = this;
    const b = makeButton(scene, x, y, w, KEY, '', () => this.host.step(by));
    const g = scene.add.graphics();
    const cx = count ? w / 2 + 16 : w / 2;
    const r = 17;
    g.fillStyle(0x101c44, 1).fillTriangle(cx + by * r, KEY / 2, cx - by * r * 0.7, KEY / 2 - r, cx - by * r * 0.7, KEY / 2 + r);
    b.add(g);
    if (count) b.add(scene.add.text(cx - 20, KEY / 2, String(count), { ...lettering(28, 'bold'), color: '#101c44' }).setOrigin(1, 0.5));
    this.dock.add(b);
  }

  /** Say what a button does, over the buttons, until the next tap. */
  private explain(label: string, text: string) {
    this.putTipAway();
    const { scene } = this;
    const w = 520;
    const head = scene.add.text(24, 18, label, { ...lettering(24, 'bold'), color: '#101c44' });
    const words = scene.add.text(24, 56, inWords(text), { ...lettering(21), color: '#101c44', lineSpacing: 2 }).setWordWrapWidth(w - 48);
    const h = words.y + words.height + 20;
    const x = Math.max(this.left + 14, (this.dockBox?.x ?? this.W) - w - 20);
    this.tip = scene.add.container(x, CHROME_Y + Math.max(this.top + 14, H - 14 - this.foot - h), [panel(scene, 0, 0, w, h), head, words]);
  }

  private putTipAway(): boolean {
    const was = !!this.tip;
    this.tip?.destroy();
    this.tip = null;
    return was;
  }

  /** Zoom by `by`, keeping the spot at x, y on the screen where it is. */
  zoomAt(x: number, y: number, by: number) {
    const spot = this.toWorld(x, y);
    this.zoom = Phaser.Math.Clamp(this.zoom * by, this.leastZoom(), MAX_ZOOM);
    this.goal = this.seek = null;
    const now = this.toWorld(x, y);
    this.cx += spot.x - now.x;
    this.cy += spot.y - now.y;
  }
}
