// A game controller. The left stick moves a pointer that works like the mouse, so every screen understands it, and the
// D-pad moves it by leaps: tile by tile over a map, and elsewhere to the next thing that can be clicked. The right stick
// scrolls. The buttons do actions, which the player can change (controls.ts). Knows nothing about a particular game.

import type * as Phaser from 'phaser';
import { actionsOf, doAction, PAD_BUTTONS, setPadInUse, type Place } from './controls';
import { leap, stickSpeed, type Spot } from './gamepadMoves';

/** The action that is a click where the pointer is. */
export const CLICK = 'click';
/** A map of square tiles on the screen, in the game's own measure. */
export interface Grid {
  x: number;
  y: number;
  size: number;
  width: number;
  height: number;
}
/** What a scene can tell about itself: where an action's button counts, and the map under the pointer, if it shows one. */
export interface PadScene {
  padPlace?(): Place;
  padGrid?(): Grid | null;
}

const DIRECTIONS: Record<number, [number, number]> = { 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] };
const FIRST_REPEAT = 350;
const REPEAT = 110;
const SCROLL_EVERY = 90;

let caught: ((button: string) => void) | null = null;
/** The next button pressed goes to `f` instead of doing what it does. Null to let go. */
export const catchButton = (f: ((button: string) => void) | null) => void (caught = f);

export function startGamepad(game: Phaser.Game) {
  const at = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
  let arrow: HTMLElement | null = null;
  let running = false;
  let last = 0;
  let down = new Set<number>();
  let clicking: number | null = null;
  let pressedOn: Element | null = null;
  let repeatAt = 0;
  let scrollAt = 0;

  const under = () => document.elementFromPoint(at.x, at.y) ?? game.canvas;
  const send = (type: string, to: Element, buttons: number) =>
    to.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, view: window, clientX: at.x, clientY: at.y, button: 0, buttons }));

  const show = (on: boolean) => {
    if (on && !arrow) {
      arrow = document.createElement('div');
      arrow.id = 'pad-pointer';
      arrow.style.cssText = 'position:fixed;left:0;top:0;z-index:3000;pointer-events:none;width:26px;height:34px';
      arrow.innerHTML = '<svg viewBox="0 0 13 17" width="26" height="34" shape-rendering="crispEdges"><path d="M0 0v14l3-3 3 6 3-1-3-6h5z" fill="#1b1712"/><path d="M1 2.5v9l2.3-2.3 3 6 1-.4-3-6h4z" fill="#ffd84a"/></svg>';
      document.body.append(arrow);
    }
    if (arrow) {
      arrow.style.display = on ? '' : 'none';
      arrow.style.transform = `translate(${at.x}px, ${at.y}px)`;
    }
  };

  const moveTo = (x: number, y: number) => {
    at.x = Math.min(window.innerWidth - 1, Math.max(0, x));
    at.y = Math.min(window.innerHeight - 1, Math.max(0, y));
    show(true);
    send('mousemove', under(), clicking === null ? 0 : 1);
  };

  // a mouse or a key takes over again
  const other = (e: Event) => {
    if (!e.isTrusted) return;
    setPadInUse(false);
    show(false);
    if (e instanceof MouseEvent) [at.x, at.y] = [e.clientX, e.clientY];
  };
  for (const type of ['mousemove', 'mousedown', 'keydown', 'touchstart']) window.addEventListener(type, other, { capture: true, passive: true });

  /** The window over the game that is on top, if there is one. */
  const dialog = () => [...document.querySelectorAll('[role=dialog]')].at(-1);

  /** The scale of the game's canvas on the page, and where it starts. */
  const canvas = () => {
    const r = game.canvas.getBoundingClientRect();
    return { x: r.x, y: r.y, k: r.width / game.scale.width };
  };

  const scenes = () => game.scene.getScenes(true) as (Phaser.Scene & PadScene)[];

  /** The middles, on the page, of everything that can be clicked. */
  const clickable = (): Spot[] => {
    const box = dialog();
    if (box) {
      return [...box.querySelectorAll('button, input, select, textarea, a[href]')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0).map((r) => ({ x: r.x + r.width / 2, y: r.y + r.height / 2 }));
    }
    const c = canvas();
    const out: Spot[] = [];
    for (const scene of scenes()) {
      const input = scene.input as unknown as { _list: Phaser.GameObjects.GameObject[]; sortGameObjects(o: Phaser.GameObjects.GameObject[], p: object): Phaser.GameObjects.GameObject[] };
      const camera = scene.cameras.main;
      for (const o of input._list) {
        const zone = o as Phaser.GameObjects.Zone;
        if (!o.input?.enabled || !o.input.cursor || !zone.getBounds) continue;
        const b = zone.getBounds();
        const spot = { x: (b.centerX - camera.worldView.x) * camera.zoom, y: (b.centerY - camera.worldView.y) * camera.zoom };
        if (spot.x < 0 || spot.y < 0 || spot.x > game.scale.width || spot.y > game.scale.height) continue;
        // only what a click there would reach: not what lies under a panel
        const point = { ...spot, camera } as unknown as Phaser.Input.Pointer;
        const hit = input.sortGameObjects(scene.input.manager.hitTest(point, input._list, camera), point);
        if (hit[0] === o) out.push({ x: c.x + spot.x * c.k, y: c.y + spot.y * c.k });
      }
    }
    return out;
  };

  const step = (dx: number, dy: number) => {
    const c = canvas();
    const grid = dialog() ? null : scenes().map((s) => s.padGrid?.()).find((g) => g);
    if (grid) {
      const tx = Math.floor(((at.x - c.x) / c.k - grid.x) / grid.size) + dx;
      const ty = Math.floor(((at.y - c.y) / c.k - grid.y) / grid.size) + dy;
      const inside = (x: number, y: number) => x >= 0 && y >= 0 && x < grid.width && y < grid.height;
      if (inside(tx, ty)) return moveTo(c.x + (grid.x + (tx + 0.5) * grid.size) * c.k, c.y + (grid.y + (ty + 0.5) * grid.size) * c.k);
      if (inside(tx - dx, ty - dy) && dx <= 0) return; // the edge of the map; the panel is to its right
    }
    const to = leap(at, clickable(), dx, dy);
    if (to) return moveTo(to.x, to.y);
    // back from the panel to the map
    if (grid && dx < 0) moveTo(c.x + (grid.x + (grid.width - 0.5) * grid.size) * c.k, at.y);
  };

  const press = (i: number) => {
    const button = PAD_BUTTONS[i];
    if (!button) return;
    if (caught) {
      const f = caught;
      caught = null;
      return f(button);
    }
    const place = scenes().map((s) => s.padPlace?.()).find((p) => p) ?? 'menus';
    for (const id of actionsOf(button, place)) {
      if (id === CLICK) {
        clicking = i;
        moveTo(at.x, at.y);
        send('mousedown', (pressedOn = under()), 1);
      } else if (!dialog()) doAction(game, id);
      else if (id === 'back') document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true }));
    }
  };

  const release = (i: number) => {
    if (i !== clicking) return;
    clicking = null;
    const to = under();
    send('mouseup', to, 0);
    if (to !== pressedOn) return;
    if (to instanceof HTMLElement && to !== game.canvas) to.focus();
    send('click', to, 0);
  };

  const scroll = (dy: number) => {
    const to = under();
    if (to === game.canvas) return void to.dispatchEvent(new WheelEvent('wheel', { bubbles: true, cancelable: true, clientX: at.x, clientY: at.y, deltaY: Math.sign(dy) * 100 }));
    for (let e: Element | null = to; e; e = e.parentElement) if (e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY)) return e.scrollBy(0, dy * 60);
  };

  const tick = (now: number) => {
    const pads = [...navigator.getGamepads()].filter((p): p is Gamepad => !!p?.connected);
    if (!pads.length) {
      running = false;
      show(false);
      setPadInUse(false);
      return;
    }
    requestAnimationFrame(tick);
    const dt = Math.min(50, now - last) / 1000;
    last = now;
    if (document.hidden) return;
    const held = new Set(pads.flatMap((p) => p.buttons.flatMap((b, i) => (b.pressed ? [i] : []))));
    const axis = (i: number) => pads.map((p) => p.axes[i] ?? 0).reduce((a, b) => (Math.abs(b) > Math.abs(a) ? b : a), 0);
    const [vx, vy] = stickSpeed(axis(0), axis(1));
    const wheel = Math.abs(axis(3)) > 0.3 ? axis(3) : 0;
    if (held.size || vx || vy || wheel) setPadInUse(true, pads[0].id);

    const before = down;
    down = held; // first, since what a button does may take a while
    for (const i of before) if (!held.has(i)) release(i);
    for (const i of held) {
      const way = DIRECTIONS[i];
      if (before.has(i)) {
        if (way && now >= repeatAt) {
          repeatAt = now + REPEAT;
          step(...way);
        }
      } else if (way) {
        repeatAt = now + FIRST_REPEAT;
        step(...way);
      } else press(i);
    }
    if (vx || vy) {
      const k = game.canvas.getBoundingClientRect().width * dt;
      moveTo(at.x + vx * k, at.y + vy * k);
    }
    if (wheel && now >= scrollAt) {
      scrollAt = now + SCROLL_EVERY;
      scroll(wheel);
    }
  };
  const start = () => {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(tick);
  };
  window.addEventListener('gamepadconnected', start);
  if ([...(navigator.getGamepads?.() ?? [])].some((p) => p)) start();
}
