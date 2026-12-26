// The mouse wheel on a computer brings the map of a battle closer, up to twice its size, and a drag moves it. The side panel, the bars
// and the boxes stay as they are. At the usual size there is one camera, as if this file were not here. A phone has its own way (phoneView.ts).

import * as Phaser from 'phaser';
import { keepIn, middleOf, showing, type Size, type Spot, turned, underneath, zoomedAt } from './mapView';
import { GAME_H, GAME_W, MAP_X, MAP_Y, TILE } from './theme';
import { makeButton } from './widgets';

export interface ZoomHost {
  size: Size;
  /** What stands around the map: the bar on top, the side panel, the bar on the left. */
  frame: () => ReadonlySet<Phaser.GameObjects.GameObject>;
  /** The map's own layers that have no depth to tell them by, and reach over its edge. */
  layers: () => Phaser.GameObjects.GameObject[];
  /** Whether the whole map has to be seen for the moment, such as while someone talks. The player's own view comes back afterwards. */
  whole: () => boolean;
  /** Whether something lies over the map, or belongs to a place on it, that must not move now. */
  still: () => boolean;
  /** Whether it cannot be zoomed at all here. */
  off: () => boolean;
}

/** Boxes, banners and menus: over the map, and never larger. */
const isOver = (depth: number) => depth >= 80 || depth === 50;
/** Things on the map, some of which reach over its edge. */
const isOnMap = (depth: number) => depth >= 4 && depth < 20;

export class MapZoom {
  /** What lies over the map at its usual size, though its depth does not say so. */
  readonly over = new Set<Phaser.GameObjects.GameObject>();
  private want = 1;
  private z = 1;
  private home: Spot;
  private at: Spot;
  private cams: { around: Phaser.Cameras.Scene2D.Camera[]; top: Phaser.Cameras.Scene2D.Camera } | null = null;
  private held: { x: number; y: number; home: Spot; moved: boolean } | null = null;
  /** Where the player was looking when the turn ended. */
  private left: Spot | null = null;
  private back: Phaser.GameObjects.Container | null = null;

  constructor(private scene: Phaser.Scene, private host: ZoomHost) {
    this.home = this.at = middleOf(host.size);
    const { PRE_RENDER, SHUTDOWN } = Phaser.Scenes.Events;
    const draw = () => this.update();
    scene.events.on(PRE_RENDER, draw);
    scene.input.on('wheel', (p: Phaser.Input.Pointer, _over: unknown, _dx: number, dy: number) => this.wheel(p, dy));
    scene.events.once(SHUTDOWN, () => {
      scene.events.off(PRE_RENDER, draw);
      this.cams = null;
    });
  }

  /** Whether the map is closer than usual. */
  get on() {
    return !!this.cams;
  }

  /** Whether a place on the screen is in the window that the map is seen through. */
  private inside(p: Spot) {
    const { width, height } = this.host.size;
    return p.x >= MAP_X && p.y >= MAP_Y && p.x < MAP_X + width * TILE && p.y < MAP_Y + height * TILE;
  }

  /** The place on the map under the mouse, or null beside the map. */
  under(p: Spot): Spot | null {
    return this.inside(p) ? underneath(p, this.at, this.z, this.host.size) : null;
  }

  private wheel(p: Phaser.Input.Pointer, dy: number) {
    const { host } = this;
    if (!dy || host.off() || host.whole() || host.still() || !this.inside(p)) return;
    const to = turned(this.want, dy);
    if (to === this.want) return;
    this.home = zoomedAt(p, this.at, this.z, to, host.size);
    this.want = this.z = to;
    this.at = this.home;
    this.held = null;
    this.left = null;
  }

  /** The mouse button goes down on the map: the start of a drag, or a click, which then counts when it is let go. Whether it is taken. */
  press(p: Phaser.Input.Pointer): boolean {
    if (!this.on || this.host.still() || this.host.whole() || !this.inside(p) || this.onButton(p)) return false;
    this.held = { x: p.x, y: p.y, home: this.home, moved: false };
    return true;
  }

  /** Whether the mouse is on the button that brings the whole map back. */
  private onButton(p: Spot) {
    const right = MAP_X + this.host.size.width * TILE;
    return p.x >= right - 134 && p.x < right - 8 && p.y >= MAP_Y + 8 && p.y < MAP_Y + 40;
  }

  /** The turn ends: the view goes along with the enemy's moves, and comes back with the player's next turn. */
  remember() {
    this.left = this.home;
  }

  comeBack() {
    if (this.left && this.want > 1) this.home = keepIn(this.left, this.want, this.host.size);
    this.left = null;
  }

  /** Whether the map is being dragged. */
  drag(p: Phaser.Input.Pointer): boolean {
    const h = this.held;
    if (!h) return false;
    if (!p.isDown) this.held = null; // let go of where the game could not see it
    if (!this.held || this.host.whole()) return false;
    if (!h.moved && Math.hypot(p.x - h.x, p.y - h.y) < 8) return false;
    h.moved = true;
    this.left = null;
    this.home = this.at = keepIn({ x: h.home.x - (p.x - h.x) / this.z, y: h.home.y - (p.y - h.y) / this.z }, this.want, this.host.size);
    return true;
  }

  /** The button is let go: whether that was a click. */
  lift(): boolean {
    const h = this.held;
    this.held = null;
    return !!h && !h.moved;
  }

  /** Bring tiles into view, with as little movement as it takes. */
  reveal(tiles: Spot[]) {
    if (this.want > 1 && !this.held?.moved) this.home = showing(tiles, this.home, this.want, this.host.size);
  }

  /** A tile of the map, where it is on the screen, or will be in a moment. */
  onScreen(x: number, y: number): { x: number; y: number; w: number; h: number } {
    const m = middleOf(this.host.size);
    const z = this.want;
    return { x: m.x + (MAP_X + x * TILE - this.home.x) * z, y: m.y + (MAP_Y + y * TILE - this.home.y) * z, w: TILE * z, h: TILE * z };
  }

  /** The part of the map in view. */
  inView(): { left: number; top: number; right: number; bottom: number } {
    const { width, height } = this.host.size;
    const [w, h] = [(width * TILE) / 2 / this.want, (height * TILE) / 2 / this.want];
    return { left: this.home.x - w, top: this.home.y - h, right: this.home.x + w, bottom: this.home.y + h };
  }

  private update() {
    const { host, scene } = this;
    if (host.off()) {
      this.want = this.z = 1;
      return this.stop();
    }
    const goal = host.whole() ? 1 : this.want;
    this.z += (goal - this.z) * 0.25;
    if (Math.abs(goal - this.z) < 0.004) this.z = goal;
    if (this.z === 1) return this.stop();
    const to = keepIn(this.home, this.z, host.size);
    this.at = this.held?.moved ? this.home : keepIn({ x: this.at.x + (to.x - this.at.x) * 0.25, y: this.at.y + (to.y - this.at.y) * 0.25 }, this.z, host.size);
    const { around, top } = (this.cams ??= this.start());
    this.back?.setVisible(goal > 1 && !host.still());

    const main = scene.cameras.main;
    const { width, height } = host.size;
    main.setViewport(MAP_X, MAP_Y, width * TILE, height * TILE).setZoom(this.z).centerOn(this.at.x, this.at.y);
    // who sees what
    const beside = around.reduce((ids, c) => ids | c.id, 0);
    const layers = new Set(host.layers());
    const frame = host.frame();
    for (const o of scene.children.list as Phaser.GameObjects.Graphics[]) {
      if (o === (this.back as unknown) || this.over.has(o) || isOver(o.depth)) o.cameraFilter = main.id | beside;
      else if (frame.has(o)) o.cameraFilter = main.id | top.id;
      else o.cameraFilter = layers.has(o) || isOnMap(o.depth) ? beside | top.id : top.id;
    }
  }

  private start() {
    const { scene } = this;
    const { width, height } = this.host.size;
    const [right, foot] = [MAP_X + width * TILE, MAP_Y + height * TILE];
    const part = (x: number, y: number, w: number, h: number) => scene.cameras.add(x, y, w, h).setScroll(x, y);
    const around = [part(0, 0, GAME_W, MAP_Y), part(0, MAP_Y, MAP_X, GAME_H - MAP_Y), part(right, MAP_Y, GAME_W - right, GAME_H - MAP_Y)];
    if (foot < GAME_H) around.push(part(MAP_X, foot, right - MAP_X, GAME_H - foot));
    this.back = scene.add.container(0, 0, [makeButton(scene, right - 134, MAP_Y + 8, 126, 32, 'Whole map', () => (this.want = 1), { fontSize: 15 })]).setDepth(49);
    return { around, top: scene.cameras.add(0, 0, GAME_W, GAME_H) };
  }

  /** Back to the one camera. */
  private stop() {
    if (!this.cams) return;
    const { scene } = this;
    for (const c of [...this.cams.around, this.cams.top]) scene.cameras.remove(c);
    this.cams = null;
    this.held = null;
    this.back?.destroy();
    this.back = null;
    if (this.want === 1) this.home = middleOf(this.host.size);
    this.at = middleOf(this.host.size);
    for (const o of scene.children.list as Phaser.GameObjects.Graphics[]) o.cameraFilter = 0;
    if (!this.host.off()) scene.cameras.main.setViewport(0, 0, GAME_W, GAME_H).setZoom(1).setScroll(0, 0);
  }
}

