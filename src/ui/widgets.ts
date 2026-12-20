import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { lettering, INK, PAPER, PAPER_DARK, SIDE_COLORS } from './theme';

const SHEET = 'interface';
const SHEET_URL = new URL('../assets/menu/interface.png', import.meta.url).href;
/** Panels and buttons in the sheet, with the size of their corners; the icons after them, with their own size. */
const PIECES = { panel: 18, cream: 12, pointed: 12, gray: 12, brown: 12, blue: 12, red: 12, gold: 12 };
const ICONS = { box: [26, 26], ticked: [26, 26], knob: [21, 22] };
type Piece = keyof typeof PIECES;
const CELL = 48;

export function loadInterface(scene: Phaser.Scene) {
  if (!scene.textures.exists(SHEET)) scene.load.image(SHEET, SHEET_URL);
}

/** Whether the pixel art is there. Without it, or without WebGL, everything is drawn plainly. */
function hasArt(scene: Phaser.Scene): boolean {
  if (!scene.textures.exists(SHEET) || scene.renderer.type !== Phaser.WEBGL) return false;
  const texture = scene.textures.get(SHEET);
  if (!texture.has('panel')) {
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    const pieces = Object.entries(PIECES);
    pieces.forEach(([name, corner], i) => texture.add(name, 0, i * CELL, 0, corner * 2 + 8, corner * 2 + 8));
    Object.entries(ICONS).forEach(([name, [w, h]], i) => texture.add(name, 0, (pieces.length + i) * CELL, 0, w, h));
  }
  return true;
}

/** A panel or button stretched to any size, with its top left corner at (x, y). Null without the pixel art. */
export function stretched(scene: Phaser.Scene, piece: Piece, x: number, y: number, w: number, h: number): Phaser.GameObjects.NineSlice | null {
  if (!hasArt(scene)) return null;
  const k = PIECES[piece];
  return scene.add.nineslice(Math.round(x), Math.round(y), SHEET, piece, Math.round(w), Math.round(h), k, k, k, k).setOrigin(0);
}

/** A small picture centred on (x, y). Null without the pixel art. */
export function icon(scene: Phaser.Scene, name: keyof typeof ICONS, x: number, y: number): Phaser.GameObjects.Image | null {
  return hasArt(scene) ? scene.add.image(Math.round(x), Math.round(y), SHEET, name) : null;
}

const PLAQUES = { blue: SIDE_COLORS.union.main, red: SIDE_COLORS.confederate.main, gold: 0xffd84a, brown: 0x5a4a34 };
export type PlaqueLook = keyof typeof PLAQUES;

/** The name of whoever is speaking, or the heading of a box, on a plate fixed across the box's top edge. `x` is its left side, or its middle if `centred`. */
export function plaque(scene: Phaser.Scene, x: number, edge: number, label: string, look: PlaqueLook, opts: { size?: number; centred?: boolean; max?: number } = {}): Phaser.GameObjects.Container & { right: number } {
  const size = opts.size ?? 20;
  const t = scene.add.text(0, 0, label, { ...lettering(size, 'bold'), color: look === 'gold' ? INK : '#fff8e0' }).setOrigin(0.5);
  if (opts.max) t.setScale(Math.min(1, (opts.max - 36) / t.width));
  const w = Math.round(t.displayWidth) + 36;
  const h = Math.round(size * 1.5) + 6;
  const left = Math.round(opts.centred ? x - w / 2 : x);
  const top = Math.round(edge - h / 2);
  t.setPosition(left + w / 2, top + h / 2);
  const shadow = scene.add.rectangle(left + 4, top + 4, w, h, 0x000000, 0.35).setOrigin(0);
  const plate = stretched(scene, look, left, top, w, h) ?? scene.add.rectangle(left, top, w, h, PLAQUES[look]).setOrigin(0).setStrokeStyle(2, 0x2b2419);
  return Object.assign(scene.add.container(0, 0, [shadow, plate, t]), { right: left + w });
}

/** Colours a button can have, with the plain fill and the text that go with each. */
const LOOKS = {
  cream: { fill: PAPER, text: INK },
  blue: { fill: SIDE_COLORS.union.light, text: INK },
  red: { fill: SIDE_COLORS.confederate.light, text: INK },
  gold: { fill: 0xffd84a, text: INK },
};

export interface Button extends Phaser.GameObjects.Container {
  setEnabled(on: boolean): Button;
}

/** A paper-style button. */
export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  onClick: () => void,
  opts: { look?: keyof typeof LOOKS; fontSize?: number } = {},
): Button {
  const c = scene.add.container(x, y) as Button;
  const g = scene.add.graphics();
  const look = opts.look ?? 'cream';
  const art = stretched(scene, look, 0, 0, w, h);
  const pointed = art && (look === 'cream' ? stretched(scene, 'pointed', 0, 0, w, h)! : scene.add.rectangle(4, 4, w - 8, h - 8, 0xffffff, 0.16).setOrigin(0));
  const gray = art && stretched(scene, 'gray', 0, 0, w, h)!;
  const draw = (hover: boolean, enabled: boolean) => {
    g.clear();
    if (art) {
      g.fillStyle(0x000000, 0.3).fillRect(4, 4, w, h);
      art.setVisible(enabled);
      pointed!.setVisible(enabled && hover);
      gray!.setVisible(!enabled);
      return;
    }
    g.fillStyle(0x000000, 0.3).fillRoundedRect(2, 3, w, h, 6);
    g.fillStyle(enabled ? (hover ? 0xfff6d8 : LOOKS[look].fill) : PAPER_DARK, 1).fillRoundedRect(0, 0, w, h, 6);
    g.lineStyle(2, 0x2b2419, enabled ? 1 : 0.4).strokeRoundedRect(0, 0, w, h, 6);
  };
  let enabled = true;
  draw(false, true);
  const t = scene.add
    .text(w / 2, h / 2, label, { ...lettering(opts.fontSize ?? 16, 'bold'), color: art && (look === 'blue' || look === 'red') ? '#fff8e0' : LOOKS[look].text, align: 'center' })
    .setOrigin(0.5);
  t.setScale(Math.min(1, (w - 18) / t.width));
  c.add([g, ...(art ? [art, pointed!, gray!] : []), t]);
  c.setSize(w, h);
  const zone = scene.add.zone(w / 2, h / 2, w, h).setInteractive({ useHandCursor: true });
  c.add(zone);
  zone.on('pointerover', () => enabled && draw(true, true));
  zone.on('pointerout', () => draw(false, enabled));
  zone.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    if (!enabled) return;
    sfx.play((s, t) => s.beep(t));
    onClick();
  });
  c.setEnabled = (on: boolean) => {
    enabled = on;
    draw(false, on);
    t.setAlpha(on ? 1 : 0.45);
    return c;
  };
  return c;
}

export interface Slider extends Phaser.GameObjects.Container {
  /** Redraw after the value or dimming changed elsewhere. */
  refresh(): void;
}

/** A horizontal 0-1 slider. Click or drag anywhere on the track. */
export function makeSlider(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  opts: { get: () => number; set: (v: number) => void; dimmed?: () => boolean; onRelease?: () => void },
): Slider {
  const c = scene.add.container(x, y) as Slider;
  const g = scene.add.graphics();
  c.add(g);
  const knob = icon(scene, 'knob', 0, 0);
  if (knob) c.add(knob);
  const draw = () => {
    const at = w * opts.get();
    const dim = opts.dimmed?.() ?? false;
    g.clear();
    g.fillStyle(PAPER_DARK, 1).fillRoundedRect(0, -4, w, 8, 4);
    if (at > 1) g.fillStyle(dim ? 0x8b7d5a : 0x2f4e8c, 1).fillRoundedRect(0, -4, at, 8, Math.min(4, at / 2));
    g.lineStyle(1.5, 0x2b2419, 1).strokeRoundedRect(0, -4, w, 8, 4);
    if (knob) knob.setX(Math.round(at));
    else g.fillStyle(PAPER, 1).fillCircle(at, 0, 9).lineStyle(2, 0x2b2419, 1).strokeCircle(at, 0, 9);
  };
  let dragging = false;
  const follow = (p: Phaser.Input.Pointer) => {
    // whole percents; c.parentContainer is only ever placed at 0,0
    opts.set(Math.round(Phaser.Math.Clamp((p.worldX - x) / w, 0, 1) * 100) / 100);
    draw();
  };
  const onMove = (p: Phaser.Input.Pointer) => dragging && follow(p);
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    opts.onRelease?.();
  };
  const zone = scene.add.zone(w / 2, 0, w + 24, 28).setInteractive({ useHandCursor: true });
  c.add(zone);
  zone.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    dragging = true;
    follow(p);
  });
  scene.input.on('pointermove', onMove);
  scene.input.on('pointerup', onUp);
  scene.input.on('pointerupoutside', onUp);
  c.once('destroy', () => {
    scene.input?.off('pointermove', onMove);
    scene.input?.off('pointerup', onUp);
    scene.input?.off('pointerupoutside', onUp);
  });
  c.refresh = draw;
  draw();
  return c;
}

export interface Scrollbar extends Phaser.GameObjects.Container {
  /** Go to a row, as near as there is one. */
  scrollTo(row: number): void;
  /** Start again at the top of a list of another length. */
  reset(total: number): void;
}

/**
 * A scrollbar `h` high for a list that shows `visible` of its rows at a time.
 * It has arrows, a block to drag, and a track to click, and follows the mouse
 * wheel over the whole screen unless `paused`. It hides when everything fits.
 * `onScroll` gets the first row to show.
 */
export function makeScrollbar(
  scene: Phaser.Scene,
  x: number,
  y: number,
  h: number,
  opts: { total: number; visible: number; onScroll: (row: number) => void; paused?: () => boolean },
): Scrollbar {
  const W = 26;
  const c = scene.add.container(x, y) as Scrollbar;
  const { visible } = opts;
  let total = opts.total;
  let row = 0;
  const last = () => Math.max(0, total - visible);
  const room = h - 2 * W - 8; // for the block, between the arrows
  const blockH = () => Math.max(40, Math.round((room * visible) / Math.max(total, visible)));
  const track = scene.add.rectangle(3, W, W - 6, h - 2 * W, 0xb9a678).setOrigin(0).setStrokeStyle(2, 0x2b2419);
  const trackZone = scene.add.zone(0, W, W, h - 2 * W).setOrigin(0).setInteractive({ useHandCursor: true });
  const block = scene.add.container(0, 0);
  const up = makeButton(scene, 0, 0, W, W, '', () => c.scrollTo(row - 1));
  const down = makeButton(scene, 0, h - W, W, W, '', () => c.scrollTo(row + 1));
  const arrow = (top: number, dir: number) => {
    const g = scene.add.graphics().fillStyle(0x2b2419, 1);
    for (let i = 0; i < 4; i++) g.fillRect(W / 2 - 2 * (i + 1), top + W / 2 + dir * (3 - i * 2) * -1 - 1, 4 * (i + 1), 2);
    return g;
  };
  const arrows = [arrow(0, 1), arrow(h - W, -1)];
  c.add([track, trackZone, block, up, down, ...arrows]);

  const place = () => {
    block.setY(W + 4 + (last() ? Math.round(((room - blockH()) * row) / last()) : 0));
    up.setEnabled(row > 0);
    down.setEnabled(row < last());
    arrows[0].setAlpha(row > 0 ? 1 : 0.4);
    arrows[1].setAlpha(row < last() ? 1 : 0.4);
  };
  const build = () => {
    c.setVisible(last() > 0);
    block.removeAll(true);
    const bh = blockH();
    block.add(stretched(scene, 'brown', 0, 0, W, bh) ?? scene.add.rectangle(0, 0, W, bh, 0x5a4a34).setOrigin(0).setStrokeStyle(2, 0x2b2419));
    const mid = Math.round(bh / 2);
    for (const d of [-5, 0, 5]) block.add(scene.add.rectangle(8, mid + d - 1, W - 16, 2, 0xe0d1a8).setOrigin(0));
    place();
  };
  c.scrollTo = (to: number) => {
    const next = Phaser.Math.Clamp(Math.round(to), 0, last());
    if (next === row) return;
    row = next;
    place();
    opts.onScroll(row);
  };
  c.reset = (n: number) => {
    total = n;
    row = 0;
    build();
    opts.onScroll(0);
  };

  // dragging keeps hold of the block where it was caught; a click on the track brings it there
  let held: number | null = null;
  const follow = (p: Phaser.Input.Pointer) => {
    if (held === null || !last()) return;
    c.scrollTo(((p.worldY - y - W - 4 - held) / (room - blockH())) * last());
  };
  trackZone.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    const inside = p.worldY - y - block.y;
    held = inside >= 0 && inside <= blockH() ? inside : blockH() / 2;
    follow(p);
  });
  const release = () => (held = null);
  const wheel = (_p: unknown, _o: unknown, _dx: number, dy: number) => {
    if (dy && c.visible && !opts.paused?.()) c.scrollTo(row + Math.sign(dy));
  };
  scene.input.on('pointermove', follow);
  scene.input.on('pointerup', release);
  scene.input.on('pointerupoutside', release);
  scene.input.on('wheel', wheel);
  c.once('destroy', () => {
    scene.input?.off('pointermove', follow);
    scene.input?.off('pointerup', release);
    scene.input?.off('pointerupoutside', release);
    scene.input?.off('wheel', wheel);
  });
  build();
  return c;
}

/** A sheet of paper for text and buttons. `marked` puts a gold line around it. */
export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, alpha = 1, marked = false): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  const c = scene.add.container(0, 0, [g]);
  const art = stretched(scene, h < 50 ? 'cream' : 'panel', x, y, w, h);
  if (art) {
    g.fillStyle(0x000000, 0.35).fillRect(x + 4, y + 4, w, h);
    c.add(art);
  } else {
    g.fillStyle(0x000000, 0.35 * alpha).fillRoundedRect(x + 3, y + 4, w, h, 8);
    g.fillStyle(PAPER, alpha).fillRoundedRect(x, y, w, h, 8);
    g.lineStyle(2, 0x2b2419, 1).strokeRoundedRect(x, y, w, h, 8);
    g.lineStyle(1, 0x8b7d5a, 0.6).strokeRoundedRect(x + 5, y + 5, w - 10, h - 10, 5);
  }
  if (marked) c.add(scene.add.graphics().lineStyle(4, 0xf0b92c, 1).strokeRect(x, y, w, h));
  return c;
}
