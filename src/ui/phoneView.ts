// The battle screen on a phone held sideways. Everything is still drawn where the desktop has it; what changes is
// how it is looked at. One camera fills the screen with the map, and can be dragged and zoomed. Smaller ones look at
// parts of the side panel, enlarged, and slide up from the bottom when there is something to show. Two more look at
// the dialog box and at whatever lies over the whole screen (orders, newspapers, the options). A thin bar on top,
// which only this view has, stands in for the rest.

import * as Phaser from 'phaser';
import { GAME_H, GAME_W, lettering, MAP_X, MAP_Y, PANEL_W, PANEL_X, TILE } from './theme';
import { TimeDial } from './timeDial';
import { PlayBar, type Played } from './playBar';
import { WeatherTile } from './weatherTile';
import type { Moment } from '../engine/clock';
import type { GameState } from '../engine/types';
import { onPhoneLayout, usePhoneLayout } from './settings';
import { touching } from './touch';
import { makeButton, type Button, type Picture } from './widgets';

/** The height of the screen, in the game's pixels. Its width follows from the phone's shape. */
const H = GAME_H;
const BAR = 78;
const DIAL_ZOOM = 1.6;
const PLAY_ZOOM = 1.6;
/** Where the bar and the cards' frames are drawn, far from everything else. */
const CHROME_Y = 3000;
/** From this depth up, things lie over the whole screen and not on the map. */
const OVERLAY = 80;
/** The desktop's Save and Options buttons and the name of the tune, which the phone does without. */
const isTopBar = (depth: number) => depth === 95 || (depth >= 110 && depth <= 112);
const MAX_ZOOM = 3;
/** Small boxes over the whole screen that have room to be larger, by their depth: the orders, this view's menu, somebody's page from the People screen and the song over it, the question before leaving. */
const ENLARGED: Record<number, number> = { 150: 1.15, 240: 1.25, 245: 1.25, 246: 1.19, 250: 1.8 };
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
  /** The tile the details are about, so that the card keeps clear of it. */
  focus(): { x: number; y: number } | null;
  /**
   * What must not be lost from sight, the most important first, such as the unit a lesson is about or the one with
   * orders to get (with `one`, any one of them will do); and what should at least be pointed to when a card hides it, such as units still waiting for orders.
   */
  watch(): { keep: { x: number; y: number }[]; point: { x: number; y: number }[]; one?: boolean };
  /** The part of the panel to keep in view: a lesson's instructions, a warning, a historical note. */
  note(): Box | null;
  /** The words in the bar. */
  headline(): { title: string; color: string; goal: string; time: Moment | null; state: GameState };
  canEndTurn(): boolean;
  canGoBack(): boolean;
  /** Whether the last order can be taken back. Undo asks first. */
  canUndo(): boolean;
  undo(): void;
  /** Whether the arrows can go to the next of the player's units, or the one before. */
  canStep(): boolean;
  step(by: 1 | -1): void;
  /** Whether a lesson waits for End Turn. */
  pressEnd(): boolean;
  myTurn(): boolean;
  /** Where the player's units stand. */
  army(): { x: number; y: number }[];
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
  leave(): void;
  /** What the bar along the bottom shows in a replay. */
  played(): Played | null;
  /** While a replay is shown: what End Turn says and does instead, its speed, and whether it has the dialog. */
  replay(): { button: string; speed: string; faster(): void; dialog: string; talk(): void } | null;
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
}

/** Whether the player holds a phone: a touch screen, and a small one. */
const isPhone = () => touching() && Math.min(window.innerWidth, window.innerHeight) < 520;

/** Whether battles are shown this way now: on a phone, unless the player would rather not. */
export const wanted = () => usePhoneLayout(isPhone());

export class PhoneView {
  private on = false;
  private W = GAME_W;
  private cx = 0;
  private cy = 0;
  private zoom = 1;
  /** Where the map begins: under the bar, and the banner when there is one. */
  private top = BAR;
  private goal: { x: number; y: number } | null = null;
  /** What the map is moving to show, and for how many more frames that may still change where it goes. What a lesson points at comes before the player's own view. */
  private seek: { box: Box; frames: number; lesson: boolean } | null = null;
  private saved: { x: number; y: number } | null = null;
  private wasMine = false;
  private overlaid = false;
  private showGoals = false;
  private chrome!: Phaser.Cameras.Scene2D.Camera;
  private talk!: Phaser.Cameras.Scene2D.Camera;
  private full!: Phaser.Cameras.Scene2D.Camera;
  private strip!: Phaser.Cameras.Scene2D.Camera;
  private cards!: { details: Card; note: Card; goals: Card; log: Card };
  private bar!: Phaser.GameObjects.Container;
  private dial!: TimeDial;
  private weather!: WeatherTile;
  private frames!: Phaser.GameObjects.Graphics;
  private title!: Phaser.GameObjects.Text;
  private aim!: Phaser.GameObjects.Text;
  private endBtn!: Button;
  private backBtn!: Button;
  /** In the place of Back, when there is nothing to go back from. */
  private undoBtn!: Button;
  /** To the unit before, and to the next. */
  private stepBtns!: Button[];
  private glow!: Phaser.GameObjects.Graphics;
  /** Along the bottom in a replay, and the room it takes there. */
  private playBar: PlayBar | null = null;
  private foot = 0;
  private menu: Phaser.GameObjects.Container | null = null;
  private held: { id: number; x: number; y: number; cx: number; cy: number; moved: boolean; line?: boolean } | null = null;
  private spread = 0;
  /** The note is in the right corner, unless the player has moved it to the left. */
  private noteLeft = false;
  private carry: { id: number; x: number; from: number } | null = null;
  /** Arrows to things that can't be seen. A tap on one goes there. */
  private arrows: { x: number; y: number; tile: { x: number; y: number } }[] = [];
  /** What was kept in sight last, and from which cards. */
  private kept = '';
  /** Darkens the screen on both sides of the orders and other things made for the desktop's shape. */
  private wings!: Phaser.GameObjects.Graphics;
  private endOn: boolean | null = null;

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

  /** Take up or put away the phone's view, or fit it to the screen's new shape. */
  private layout() {
    if (!wanted()) return this.stop();
    if (this.scene.sys.settings.status >= Phaser.Scenes.SLEEPING) return; // the menu is up
    const shape = window.innerWidth / Math.max(1, window.innerHeight);
    const W = Math.round(H * Phaser.Math.Clamp(shape, GAME_W / GAME_H, 2.4));
    if (this.on && W === this.W) return;
    const keep = this.on ? this.zoom / this.fit() : 1;
    const first = !this.on;
    this.clear();
    this.W = W;
    this.on = true;
    this.scene.scale.setGameSize(W, H);
    this.build();
    this.zoom = this.fit() * keep;
    if (first) {
      this.cx = MAP_X + (this.host.size.width * TILE) / 2;
      this.cy = MAP_Y + (this.host.size.height * TILE) / 2;
    }
    this.update();
  }

  /** Back to the way the desktop has it. */
  private stop() {
    if (!this.on) return;
    this.clear();
    this.on = false;
    const { scene } = this;
    scene.scale.setGameSize(GAME_W, GAME_H);
    const main = scene.cameras?.main;
    if (main) main.inputEnabled = true;
    main?.setViewport(0, 0, GAME_W, GAME_H).setZoom(1).setScroll(0, 0);
    for (const o of scene.children?.list ?? []) (o as Phaser.GameObjects.Graphics).cameraFilter = NONE;
    for (const o of this.host.dialogLayer.list ?? []) (o as Phaser.GameObjects.Graphics).cameraFilter = NONE;
  }

  private clear() {
    if (!this.on) return;
    const { cameras } = this.scene;
    for (const c of [this.chrome, this.strip, this.talk, this.full, ...Object.values(this.cards).map((k) => k.camera)]) cameras?.remove(c);
    this.closeMenu();
    this.bar.destroy();
    this.frames.destroy();
    this.wings.destroy();
    this.held = this.carry = this.seek = this.goal = null;
    this.arrows = [];
    this.kept = '';
  }

  /** The zoom at which the map is as wide as the screen. */
  private fit = () => this.W / (this.host.size.width * TILE + 16);
  private leastZoom = () => Math.min(this.fit(), (H - this.top) / (this.host.size.height * TILE + 16));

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
    this.wings.fillStyle(0x000000, 0.55).fillRect(-400, 0, 400, GAME_H).fillRect(GAME_W, 0, 400, GAME_H);
    const bar = (this.bar = scene.add.container(0, CHROME_Y));
    // it takes the taps between its buttons, so they don't fall through to the map
    const back = scene.add.rectangle(0, 0, W, BAR, 0x2b2419, 1).setOrigin(0).setInteractive();
    back.on('pointerdown', () => (this.showGoals = !this.showGoals));
    const h = BAR - 14;
    const end = 210;
    this.title = scene.add.text(176, 7, '', { ...lettering(24, 'bold'), color: '#efe3c2' });
    this.aim = scene.add.text(176, 42, '', { ...lettering(20), color: '#cdbf98' });
    this.endBtn = makeButton(scene, W - end - 10, 6, end, h, 'End Turn', () => host.endTurn(), { fontSize: 24 });
    this.endOn = null;
    this.endSays = 'End Turn';
    this.backBtn = makeButton(scene, W - end - 160, 6, 140, h, 'Back', () => host.back(), { fontSize: 24 });
    this.undoBtn = makeButton(scene, W - end - 160, 6, 140, h, 'Undo', () => host.undo(), { fontSize: 24 });
    this.stepBtns = ([-1, 1] as const).map((by) => {
      const b = makeButton(scene, W - end - (by < 0 ? 320 : 240), 6, 74, h, '', () => host.step(by));
      const g = scene.add.graphics();
      for (const [r, color] of [[18, 0x24170d], [13, 0xfff8e0]]) g.fillStyle(color, 1).fillTriangle(37 + by * r, h / 2, 37 - by * r * 0.7, h / 2 - r, 37 - by * r * 0.7, h / 2 + r);
      b.add(g);
      return b;
    });
    this.glow = scene.add.graphics().lineStyle(6, 0xffd84a, 1).strokeRect(W - end - 12, 4, end + 4, h + 4);
    this.dial = new TimeDial(scene, 170 + (TimeDial.WIDTH * DIAL_ZOOM) / 2, 5).setScale(DIAL_ZOOM);
    this.weather = new WeatherTile(scene, 170 + TimeDial.WIDTH * DIAL_ZOOM + 8, 6, true).setScale(DIAL_ZOOM);
    bar.add([back, this.dial, this.weather, this.title, this.aim, makeButton(scene, 10, 6, 146, h, 'Menu', () => this.openMenu(), { fontSize: 24 }), this.endBtn, this.backBtn, this.undoBtn, ...this.stepBtns, this.glow]);
    const played = host.played();
    this.playBar = played && new PlayBar(scene, 0, H, W / PLAY_ZOOM, played, true).setScale(PLAY_ZOOM);
    this.foot = played ? 40 * PLAY_ZOOM : 0;
    if (this.playBar) bar.add(this.playBar);
    // the panel takes taps too: one on the unit details puts them away
    if (!this.pad?.active) {
      this.pad = scene.add.zone(PANEL_X, 0, PANEL_W, GAME_H).setOrigin(0).setDepth(-5).setInteractive();
      this.pad.on('pointerdown', (p: Phaser.Input.Pointer) => {
        const c = this.cards.details.camera;
        if (this.on && c.visible && Phaser.Geom.Rectangle.Contains(new Phaser.Geom.Rectangle(c.x, c.y, c.width, c.height), p.x, p.y)) host.dismiss();
      });
    }
  }
  private pad: Phaser.GameObjects.Zone | null = null;
  private endSays = 'End Turn';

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
      ['Options', 'gear', () => host.options(GAME_W / 2 + 214, 24)],
      ...(replay ? ([[replay.speed, 'spyglass', () => replay.faster()], [replay.dialog, 'quill', () => replay.talk()]] as [string, Picture, () => void][]) : []),
      [replay ? 'Leave the replay' : 'Main menu', 'back', () => host.leave()],
      [replay ? 'Back to the replay' : 'Back to the battle', 'cannon', () => {}],
    ];
    const w = 380;
    const row = 80;
    const h = items.length * row - 12;
    const x = (GAME_W - w) / 2;
    const y = (GAME_H - h) / 2;
    const shade = scene.add.rectangle(-400, 0, GAME_W + 800, GAME_H, 0x000000, 0.4).setOrigin(0).setInteractive();
    shade.on('pointerdown', () => this.closeMenu());
    this.menu = scene.add.container(0, 0, [shade]).setDepth(240);
    items.forEach(([label, pic, act], i) =>
      this.menu!.add(
        makeButton(scene, x, y + i * row, w, 68, label, () => {
          this.closeMenu();
          act();
        }, { fontSize: 25, picture: pic, look: i === items.length - 1 ? 'gold' : undefined }),
      ),
    );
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
    for (const o of scene.children.list as (Phaser.GameObjects.Graphics & { visible: boolean })[]) {
      const d = o.depth;
      if (o === this.wings) o.cameraFilter = only(this.full);
      else if (o === (host.dialogLayer as unknown)) o.cameraFilter = only(main, this.talk);
      else if (isTopBar(d)) o.cameraFilter = ALL;
      else if (d >= OVERLAY) {
        o.cameraFilter = only(this.full);
        overlaid ||= o.visible;
        if (o.visible) top = Math.max(top, d);
        shaded ||= o.visible && d >= 150 && o !== (this.menu as unknown);
      } else o.cameraFilter = this.full.id | this.talk.id;
    }
    for (const o of host.dialogLayer.list as Phaser.GameObjects.Graphics[]) {
      o.cameraFilter = talk?.hidden.has(o) ? ALL : talk?.onMap.has(o) ? only(main) : only(this.talk);
    }
    this.overlaid = overlaid;
    this.full.setVisible(overlaid).setZoom(ENLARGED[top] ?? 1);
    this.wings.setVisible(shaded);
    // nothing beneath takes taps meant for it
    for (const c of [main, this.chrome, this.strip, this.talk, ...Object.values(this.cards).map((k) => k.camera)]) c.inputEnabled = !overlaid;

    // the player's own view comes back after the enemy's turn
    const mine = host.myTurn();
    if (this.wasMine !== mine && !this.seek?.lesson) this.seek = null;
    if (this.wasMine && !mine) this.saved = { x: this.cx, y: this.cy };
    else if (!this.wasMine && mine && !this.seek) {
      if (this.saved) this.goal = this.saved;
      else this.revealTiles(host.army());
    }
    this.wasMine = mine;

    // the banner, as wide as the screen
    const banner = host.banner();
    this.strip.setVisible(!!banner);
    this.top = BAR;
    if (banner) {
      const z = W / banner.w;
      this.top += Math.round(banner.h * z);
      this.strip.setViewport(0, BAR, W, this.top - BAR).setZoom(z);
      this.strip.centerOn(banner.x + banner.w / 2, banner.y + banner.h / 2);
    }

    // the map
    if (this.seek) {
      this.goal = this.aimAt(this.seek.box); // again each time, as the cards come and go
      if (--this.seek.frames <= 0) this.seek = null;
    }
    if (this.goal) {
      this.cx += (this.goal.x - this.cx) * 0.2;
      this.cy += (this.goal.y - this.cy) * 0.2;
      if (Math.abs(this.goal.x - this.cx) + Math.abs(this.goal.y - this.cy) < 1) this.goal = null;
    }
    // it can be drawn up from under the cards, or what is in its last rows could not be reached
    this.place(main, talk ? this.talkHeight(talk.box) : Math.max(this.foot, ...Object.values(this.cards).map((c) => (this.isTall(c) ? 0 : c.up * this.cardHeight(c)))));

    // the dialog box, along the bottom
    this.talk.setVisible(!!talk);
    if (talk) {
      const b = this.around(talk.box);
      const z = this.talkZoom(b);
      this.talk.setViewport((W - b.w * z) / 2, H - b.h * z - 4, b.w * z, b.h * z).setZoom(z);
      this.talk.centerOn(b.x + b.w / 2, b.y + b.h / 2);
    }

    // the bar
    const { title, color, goal, time, state } = host.headline();
    this.dial.show(time);
    this.playBar?.refresh();
    this.weather.show(state);
    this.weather.setX(170 + (time ? TimeDial.WIDTH * DIAL_ZOOM + 8 : 0));
    const dialW = (time ? TimeDial.WIDTH * DIAL_ZOOM + 10 : 0) + (state.sky ? this.weather.width * DIAL_ZOOM + 10 : 0);
    for (const t of [this.title, this.aim]) t.setX(176 + dialW);
    if (this.title.text !== title) this.title.setText(title);
    this.title.setColor(color);
    if (this.aim.text !== goal) this.aim.setText(goal);
    const canGoBack = host.canGoBack();
    const canUndo = !canGoBack && host.canUndo();
    const canStep = host.canStep();
    const room = W - 370 - (canStep ? 316 : canGoBack || canUndo ? 156 : 0) - 40 - dialW;
    for (const t of [this.title, this.aim]) t.setScale(Math.min(1, room / Math.max(1, t.width)));
    this.backBtn.setVisible(canGoBack);
    this.undoBtn.setVisible(canUndo);
    for (const b of this.stepBtns) b.setVisible(canStep);
    const says = host.replay()?.button ?? 'End Turn';
    if (says !== this.endSays) {
      this.endSays = says;
      this.endBtn.destroy();
      this.endBtn = makeButton(scene, W - 220, 6, 210, BAR - 14, says, () => host.endTurn(), { fontSize: 24 });
      this.bar.add(this.endBtn);
      this.endOn = null;
    }
    const canEnd = host.canEndTurn();
    if (canEnd !== this.endOn) this.endBtn.setEnabled((this.endOn = canEnd));
    this.glow.setVisible(host.pressEnd()).setAlpha(0.6 + 0.4 * Math.sin(scene.time.now / 200));

    this.slideCards(!!talk);
    this.keepInSight(mine && !talk && !overlaid && !this.menu);
  };

  private slideCards(talking: boolean) {
    const { host, W } = this;
    const { details, note, goals, log } = this.cards;
    const Z = 1.6;
    const GAP = 14;

    const n = talking ? null : host.note();
    note.want = !!n;
    if (n) {
      note.from = n;
      note.zoom = Math.min(Z, (H - this.top - 2 * GAP) / n.h);
      const x = this.noteLeft ? GAP : W - n.w * note.zoom - GAP;
      if (!note.up) note.x = x;
      else if (!this.carry) note.x += (x - note.x) * 0.35;
      note.foot = H - GAP - this.foot;
    }

    this.showGoals &&= !talking && !this.overlaid;
    goals.want = this.showGoals;
    log.want = this.showGoals && !n; // the note lies over the casualties in the panel, and over the foot of the details
    goals.zoom = log.zoom = Z;
    log.from = { x: PANEL_X + 8, y: MAP_Y + 485, w: PANEL_W - 16, h: 72 };
    goals.from = { x: PANEL_X + 8, y: MAP_Y + 10, w: PANEL_W - 16, h: 201 };
    // the other cards take the side the note leaves free
    const beside = (w: number) => (this.noteLeft ? W - w - GAP : GAP);
    goals.x = log.x = n ? beside(goals.from.w * Z) : GAP;
    log.foot = H - GAP - this.foot;
    goals.foot = n ? log.foot : log.foot - log.from.h * Z - GAP;

    const tall = talking || this.showGoals ? 0 : host.detailsHeight();
    const most = Math.min((H - this.top - 2 * GAP) / Z, n ? n.y - (MAP_Y + 215) - 2 : Infinity);
    details.want = tall > 0;
    if (tall) {
      details.from = { x: PANEL_X + 8, y: MAP_Y + 215, w: PANEL_W - 16, h: Math.min(tall, most) };
      details.zoom = Z;
      const w = details.from.w * Z;
      // on the left, unless that would hide what it is about; the note has the right
      const at = host.focus();
      const sx = at ? this.toScreen(MAP_X + (at.x + 0.5) * TILE, 0).x : W;
      details.x = n ? beside(w) : sx < w + 90 ? W - w - GAP : GAP;
      details.foot = H - GAP - this.foot;
    }

    this.frames.clear();
    for (const c of [goals, log, details, note]) {
      c.up += ((c.want ? 1 : 0) - c.up) * 0.35;
      if (Math.abs(c.up - (c.want ? 1 : 0)) < 0.01) c.up = c.want ? 1 : 0;
      c.camera.setVisible(c.up > 0);
      if (!c.up) continue;
      const w = c.from.w * c.zoom;
      const h = c.from.h * c.zoom;
      const y = c.foot - h + (1 - c.up) * (H - c.foot + h + 10);
      c.camera.setViewport(c.x, y, w, h).setZoom(c.zoom);
      c.camera.centerOn(c.from.x + c.from.w / 2, c.from.y + c.from.h / 2);
      const top = CHROME_Y + y;
      this.frames.fillStyle(0x000000, 0.35).fillRect(c.x - 4, top - 4, w + 14, h + 14);
      this.frames.fillStyle(0x2b2419, 1).fillRect(c.x - 8, top - 8, w + 16, h + 16);
      this.frames.fillStyle(0x6b4a2b, 1).fillRect(c.x - 5, top - 5, w + 10, h + 10);
    }
  }

  // ---------------------------------------------------------------------------
  // The map
  // ---------------------------------------------------------------------------

  /** Keep the map on the screen, and point its camera. `covered` is how much of the foot of the screen the dialog or the cards take. */
  private place(main: Phaser.Cameras.Scene2D.Camera, covered: number) {
    const was = { x: this.cx, y: this.cy };
    const { size } = this.host;
    const z = (this.zoom = Phaser.Math.Clamp(this.zoom, this.leastZoom(), MAX_ZOOM));
    const left = MAP_X - 8;
    const right = MAP_X + size.width * TILE + 8;
    const top = MAP_Y - 8;
    const bottom = MAP_Y + size.height * TILE + 8;
    // no wider than the map, or the side panel would show beside it
    const w = Math.min(this.W, Math.floor((right - left) * z));
    const h = H - this.top;
    const hw = w / 2 / z;
    const hh = h / 2 / z;
    this.cx = right - left <= 2 * hw + 1 ? (left + right) / 2 : Phaser.Math.Clamp(this.cx, left + hw, right - hw);
    this.cy = bottom - top + covered / z <= 2 * hh ? (top + bottom) / 2 : Phaser.Math.Clamp(this.cy, top + hh, bottom - hh + covered / z);
    // at the map's edge there is no going further
    if (this.goal && !this.seek && Math.abs(was.x - this.cx) + Math.abs(was.y - this.cy) > 0.5) this.goal = null;
    main.setViewport((this.W - w) / 2, this.top, w, h).setZoom(z);
    main.centerOn(this.cx, this.cy);
  }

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

  /** How much of the foot of the screen a card takes when it is up. */
  private cardHeight = (c: { from: Box; zoom: number; foot: number }) => H - c.foot + c.from.h * c.zoom + 10;

  /** Whether a card is so tall that there is no room above it, only beside it. */
  private isTall = (c: Card) => H - this.cardHeight(c) < this.top + 0.3 * (H - this.top);

  private aimAt(b: Box) {
    const talk = this.host.dialog();
    const cards = talk ? [] : Object.values(this.cards).filter((c) => c.want);
    const foot = H - (talk ? this.talkHeight(talk.box) : Math.max(0, ...cards.filter((c) => !this.isTall(c)).map((c) => this.cardHeight(c))));
    let [left, right] = [0, this.W];
    for (const c of cards.filter(this.isTall)) {
      const w = c.from.w * c.zoom;
      if (c.x + w / 2 < this.W / 2) left = Math.max(left, c.x + w + 10);
      else right = Math.min(right, c.x - 10);
    }
    const z = this.zoom;
    // from where it is going already
    const from = this.goal ?? { x: this.cx, y: this.cy };
    const shift = (lo: number, hi: number, at: number, room: number) => {
      const half = room / 2 / z;
      if (hi - lo >= 2 * half) return (lo + hi) / 2;
      return Phaser.Math.Clamp(at, hi - half, lo + half);
    };
    const over = (this.W - left - right) / 2 / z;
    const x = shift(b.x, b.x + b.w, from.x - over, right - left) + over;
    // the middle of what is not covered lies above the middle of the camera
    const up = (H - foot) / 2 / z;
    const y = shift(b.y, b.y + b.h, from.y - up, foot - this.top) + up;
    return { x, y };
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
    this.reveal({ x: MAP_X + l * TILE, y: MAP_Y + t * TILE, w: (r - l) * TILE, h: (b - t) * TILE }, lesson);
  }

  /** Whether a tile is under a card that is up or on its way, or off the screen. */
  private hiding(t: { x: number; y: number }): 'card' | 'edge' | null {
    const p = this.toScreen(MAP_X + (t.x + 0.5) * TILE, MAP_Y + (t.y + 0.5) * TILE);
    const m = 0.3 * TILE * this.zoom;
    if (p.x < m || p.x > this.W - m || p.y < this.top + m || p.y > H - m) return 'edge';
    const under = Object.values(this.cards).some((c) => c.want && p.x > c.x - 8 - m && p.x < c.x + c.from.w * c.zoom + 8 + m && p.y > H - this.cardHeight(c) - m && p.y < c.foot + 8 + m);
    return under ? 'card' : null;
  }

  /**
   * When a card comes up over something that matters, or something new matters, move the map until it can be seen.
   * After that the player may drag the map as they like: an arrow points to what they can no longer see.
   */
  private keepInSight(watching: boolean) {
    this.arrows = [];
    if (!watching) return;
    const { keep, point, one } = this.host.watch();
    const cards = Object.entries(this.cards).filter(([, c]) => c.want).map(([k, c]) => `${k}${Math.round(this.cardHeight(c))}${c.x + (c.from.w * c.zoom) / 2 < this.W / 2 ? 'l' : 'r'}`);
    const now = [...keep.map((t) => `${t.x},${t.y}`), ...cards].join(' ');
    if (this.seek || this.goal || this.held?.moved || this.carry) return;
    if (now !== this.kept) {
      this.kept = now;
      const lost = keep.find((t) => this.hiding(t));
      if (lost && !(one && keep.some((t) => !this.hiding(t)))) {
        // all of it if there is room, or the first that is hidden
        const [w, h] = [keep.map((t) => t.x), keep.map((t) => t.y)].map((v) => Math.max(...v) - Math.min(...v) + 1);
        const fits = w * TILE * this.zoom < 0.55 * this.W && h * TILE * this.zoom < 0.4 * (H - this.top);
        return this.revealTiles(fits ? keep : [lost], fits ? 0 : 1);
      }
    }
    const g = this.frames;
    const bob = 5 * Math.sin(this.scene.time.now / 180);
    for (const t of [...keep.filter((k) => this.hiding(k)), ...point.filter((k) => this.hiding(k) === 'card')]) {
      const p = this.toScreen(MAP_X + (t.x + 0.5) * TILE, MAP_Y + (t.y + 0.5) * TILE);
      const x = Phaser.Math.Clamp(p.x, 40, this.W - 40);
      let y = Phaser.Math.Clamp(p.y, this.top + 40, H - 40);
      for (const c of Object.values(this.cards)) if (c.want && !this.isTall(c) && x > c.x - 30 && x < c.x + c.from.w * c.zoom + 30) y = Math.min(y, H - this.cardHeight(c) - 34);
      if (this.arrows.some((a) => Math.hypot(a.x - x, a.y - y) < 50)) continue; // one arrow will do for neighbours
      this.arrows.push({ x, y, tile: t });
      const turn = Math.atan2(p.y - y, p.x - x);
      const at = (r: number, a: number) => ({ x: x + Math.cos(turn) * bob + Math.cos(turn + a) * r, y: CHROME_Y + y + Math.sin(turn) * bob + Math.sin(turn + a) * r });
      for (const [r, color] of [[34, 0x2b2419], [24, 0xffd84a]]) {
        const [a, b, c] = [at(r, 0), at(r, 2.3), at(r, -2.3)];
        g.fillStyle(color, 1).fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
      }
    }
  }

  /** The middle of what is in view, for messages that belong to no place on the map. */
  middle() {
    return this.toWorld(this.W / 2, this.top + 90);
  }

  private around = (b: Box): Box => ({ x: b.x - 4, y: b.y - 22, w: b.w + 10, h: b.h + 40 });
  private talkZoom = (b: Box) => Math.min((this.W - 16) / b.w, (0.44 * H) / b.h);
  private talkHeight(box: Box) {
    const b = this.around(box);
    return b.h * this.talkZoom(b) + 8;
  }

  // ---------------------------------------------------------------------------
  // Fingers (and the mouse, when this view is turned on for a computer)
  // ---------------------------------------------------------------------------

  press(p: Phaser.Input.Pointer, over: Phaser.GameObjects.GameObject[]) {
    const others = this.scene.input.manager.pointers.filter((f) => f !== p && f.isDown);
    this.held = null;
    this.spread = 0;
    const note = this.cards.note;
    if (!this.overlaid && !this.menu && !others.length && note.want && p.x > note.x && p.x < note.x + note.from.w * note.zoom && p.y > note.foot - note.from.h * note.zoom && p.y < note.foot) {
      this.carry = { id: p.id, x: p.x, from: note.x }; // it can be moved to the other corner
      return;
    }
    if (this.overlaid || this.menu || over.length) return;
    if (this.host.dialog()) return this.host.hurry();
    if (others.length) return; // the start of a pinch
    const arrow = this.arrows.find((a) => Math.hypot(a.x - p.x, a.y - p.y) < 40);
    if (arrow) return this.revealTiles([arrow.tile], 1);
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
      this.spread = now;
      return;
    }
    if (this.carry?.id === p.id && p.isDown) {
      const { note } = this.cards;
      note.x = Phaser.Math.Clamp(this.carry.from + p.x - this.carry.x, 14, this.W - 14 - note.from.w * note.zoom);
      return;
    }
    const h = this.held;
    if (!h || h.id !== p.id || !p.isDown) return;
    if (!h.moved && Math.hypot(p.x - h.x, p.y - h.y) < 18) return;
    if (h.line || (!h.moved && this.host.draws())) {
      h.moved = h.line = true;
      return this.host.draw(this.tileAt(p.x, p.y), this.tileAt(h.x, h.y));
    }
    if (!h.moved) Object.assign(h, { moved: true, x: p.x, y: p.y, cx: this.cx, cy: this.cy }); // so that it doesn't jump
    this.goal = this.seek = null;
    this.cx = h.cx - (p.x - h.x) / this.zoom;
    this.cy = h.cy - (p.y - h.y) / this.zoom;
  }

  lift(p: Phaser.Input.Pointer) {
    if (this.carry?.id === p.id) {
      // a third of the way over is far enough
      const by = p.x - this.carry.x;
      if (Math.abs(by) > this.W * 0.15) this.noteLeft = by < 0;
      this.carry = null;
      return;
    }
    const h = this.held;
    this.held = null;
    this.spread = 0;
    if (h?.line && h.id === p.id) return this.host.drawn(!p.wasCanceled);
    if (!h || h.id !== p.id || h.moved || p.wasCanceled) return;
    this.showGoals = false;
    this.host.tap(this.tileAt(h.x, h.y));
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
