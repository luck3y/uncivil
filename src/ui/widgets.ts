import * as Phaser from 'phaser';
import { sfx } from '../audio/sfx';
import { keepApart } from './sheets';
import { lettering, INK, PAPER, PAPER_DARK, SIDE_COLORS } from './theme';
import { onTap, TAP_SLOP, touching } from './touch';

const SHEET = 'interface';
const SHEET_URL = new URL('../assets/menu/interface.png', import.meta.url).href;
/** Panels and buttons in the sheet, with the size of their corners; the icons after them, with their own size. */
const PIECES = { panel: 18, cream: 12, pointed: 12, gray: 12, brown: 12, blue: 12, red: 12, gold: 12, frame: 18, label: 8 };
// the tick runs two pixels past the box's right edge
const ICONS = { box: [29, 28], ticked: [29, 28], knob: [21, 22] };
type Piece = keyof typeof PIECES;
const CELL = 48;
const BAR = 'scrollbar';
const BAR_URL = new URL('../assets/menu/scrollbar.png', import.meta.url).href;
const SLIDER = 'slider';
const SLIDER_URL = new URL('../assets/menu/slider.png', import.meta.url).href;

// ---- the small pictures on the buttons ----
const PICTURES = 'menu-icons';
const PICTURES_URL = new URL('../assets/menu/menu-icons.png', import.meta.url).href;
/** What each picture shows, from the left. */
const PICTURE_NAMES = ['sabers', 'kepi', 'medal', 'portrait', 'gear', 'spyglass', 'crate', 'satchel', 'quill', 'bugle', 'map', 'flag', 'cannon', 'back', 'magnifier', 'capture', 'watch', 'shield', 'boots', 'signpost', 'spade', 'glasses', 'bridge', 'torch', 'bandage', 'horse', 'stakes'] as const;
export type Picture = (typeof PICTURE_NAMES)[number];

/** The dark blue around everything in the interface, and in its shadows. */
export const EDGE = 0x101c44;

/** How far the top of a button leans over to the right. */
export const lean = (w: number, h: number) => Math.round(Math.min(h * 0.2, w * 0.12, 14));
const border = (h: number) => (h >= 44 ? 4 : h >= 28 ? 3 : 2);

/** What both ends of a button take from the room for its words. Words that are longer are made smaller. */
export const buttonEnds = (w: number, h: number) => 2 * lean(w, h) + 2 * border(h) + (w < 60 ? 2 : 10);

/** The outline of a leaning button with round corners, `inset` in from its edges and with `cut` off its foot. */
export function leaning(x: number, y: number, w: number, h: number, inset: number, cut = 0): Phaser.Math.Vector2[] {
  const s = lean(w, h);
  const [top, foot] = [inset, h - inset - cut];
  const at = (down: number) => s * (1 - down / h);
  const corners = [[at(top) + inset, top], [w - s + at(top) - inset, top], [w - s + at(foot) - inset, foot], [at(foot) + inset, foot]];
  const r = Math.max(1, Math.min(6, h / 5) - inset * 0.6);
  return corners.flatMap(([a, b], i) => {
    const near = (to: number[]) => {
      const far = Math.hypot(to[0] - a, to[1] - b) || 1;
      return [a + ((to[0] - a) * r) / far, b + ((to[1] - b) * r) / far];
    };
    const [p, q] = [near(corners[(i + 3) % 4]), near(corners[(i + 1) % 4])];
    const mid = [(p[0] + q[0]) / 4 + a / 2, (p[1] + q[1]) / 4 + b / 2];
    return [p, mid, q].map(([u, v]) => new Phaser.Math.Vector2(x + u, y + v));
  });
}

/** Draw a button's shape: a leaning plate with a thick dark edge, a hard shadow, and a darker lip at its foot. */
export function drawPlate(g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number, face: { fill: number; lip: number }) {
  const b = border(h);
  const drop = h >= 44 ? 5 : 3;
  g.fillStyle(EDGE, 1).fillPoints(leaning(x + drop, y + drop, w, h, 0), true);
  g.fillPoints(leaning(x, y, w, h, 0), true);
  g.fillStyle(face.lip, 1).fillPoints(leaning(x, y, w, h, b), true);
  g.fillStyle(face.fill, 1).fillPoints(leaning(x, y, w, h, b, Math.max(2, Math.round(h * 0.07))), true);
}

/** One of the menu's small pictures, centred on (x, y). Null if it isn't there. */
export function picture(scene: Phaser.Scene, name: Picture, x: number, y: number, scale = 2): Phaser.GameObjects.Image | null {
  if (!scene.textures.exists(PICTURES)) return null;
  const texture = scene.textures.get(PICTURES);
  if (!texture.has(name)) {
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    PICTURE_NAMES.forEach((n, i) => texture.add(n, 0, i * 32, 0, 32, 32));
    keepApart(texture, 0.05);
  }
  return scene.add.image(Math.round(x), Math.round(y), PICTURES, name).setScale(scale);
}

export function loadInterface(scene: Phaser.Scene) {
  if (!scene.textures.exists(PICTURES)) scene.load.image(PICTURES, PICTURES_URL);
  if (!scene.textures.exists(SHEET)) scene.load.image(SHEET, SHEET_URL);
  if (!scene.textures.exists(BAR)) scene.load.image(BAR, BAR_URL);
  if (!scene.textures.exists(SLIDER)) scene.load.image(SLIDER, SLIDER_URL);
}

/** Whether the pixel art slider is there, with its groove and knob named. */
function hasSliderArt(scene: Phaser.Scene): boolean {
  if (!scene.textures.exists(SLIDER) || scene.renderer.type !== Phaser.WEBGL) return false;
  const texture = scene.textures.get(SLIDER);
  if (!texture.has('groove')) {
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    texture.add('groove', 0, 0, 0, 48, 24);
    texture.add('knob', 0, 48, 0, 28, 31);
  }
  return true;
}

/** Whether the pixel art scrollbar is there, with its pieces named. */
function hasBarArt(scene: Phaser.Scene): boolean {
  if (!scene.textures.exists(BAR) || scene.renderer.type !== Phaser.WEBGL) return false;
  const texture = scene.textures.get(BAR);
  if (!texture.has('up')) {
    texture.setFilter(Phaser.Textures.FilterMode.NEAREST);
    ['up', 'up-pressed', 'down', 'down-pressed'].forEach((name, i) => texture.add(name, 0, 0, i * 36, 36, 36));
    texture.add('track', 0, 36, 0, 36, 78);
    texture.add('block', 0, 72, 0, 36, 55);
    texture.add('grip', 0, 108, 0, 36, 29);
  }
  return true;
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

const PLAQUES = { blue: SIDE_COLORS.union.main, red: SIDE_COLORS.confederate.main, gold: 0xffd21f, brown: 0x2f4f9e };
export type PlaqueLook = keyof typeof PLAQUES;

/** The name of whoever is speaking, or the heading of a box, on a plate fixed across the box's top edge. `x` is its left side, or its middle if `centred`. `under` is a second line, in small. */
export function plaque(scene: Phaser.Scene, x: number, edge: number, label: string, look: PlaqueLook, opts: { size?: number; centred?: boolean; max?: number; under?: string; /** these words, at its end, are underlined, and a click on the plaque does this */ open?: { words: string; go: () => void } } = {}): Phaser.GameObjects.Container & { right: number } {
  const size = opts.size ?? 20;
  const t = scene.add.text(0, 0, label, { ...lettering(size, 'bold'), color: look === 'gold' ? INK : '#fff8e0' }).setOrigin(0.5);
  if (opts.max) t.setScale(Math.min(1, (opts.max - 36) / t.width));
  const second = opts.under ? scene.add.text(0, 0, opts.under, { ...lettering(11), color: look === 'gold' ? INK : '#c9d7f5' }).setOrigin(0.5) : null;
  const w = Math.round(Math.max(t.displayWidth, second?.width ?? 0)) + 36;
  const h = Math.round(size * 1.5) + (second ? 13 : 6);
  const left = Math.round(opts.centred ? x - w / 2 : x);
  const top = Math.round(edge - h / 2);
  t.setPosition(left + w / 2, top + h / 2 - (second ? 6 : 0));
  second?.setPosition(left + w / 2, top + h - 12);
  const shadow = scene.add.rectangle(left + 4, top + 4, w, h, EDGE).setOrigin(0);
  const plate = stretched(scene, look, left, top, w, h) ?? scene.add.rectangle(left, top, w, h, PLAQUES[look]).setOrigin(0).setStrokeStyle(2, EDGE);
  const parts: Phaser.GameObjects.GameObject[] = [shadow, plate, t, ...(second ? [second] : [])];
  if (opts.open) {
    const { words, go } = opts.open;
    const end = t.x + t.displayWidth / 2;
    const before = scene.add.text(0, 0, label.slice(0, -words.length), t.style.toJSON());
    const from = t.x - t.displayWidth / 2 + before.width * t.scaleX;
    before.destroy();
    const line = scene.add.rectangle(from, t.y + t.displayHeight / 2 - 2, end - from, 1, 0xfff8e0).setOrigin(0);
    const paint = (on: boolean) => {
      t.setColor(on ? '#ffe27a' : '#fff8e0');
      line.setFillStyle(on ? 0xffe27a : 0xfff8e0);
    };
    const zone = scene.add.zone(left, top, w, h).setOrigin(0).setInteractive({ useHandCursor: true }).setName(`link to ${words}`);
    zone.on('pointerover', () => paint(true)).on('pointerout', () => paint(false));
    onTap(zone, go);
    parts.push(line, zone);
  }
  return Object.assign(scene.add.container(0, 0, parts), { right: left + w });
}

/** The colors a button can have: its face, the lip at its foot, its face while it is pointed at, and its words. */
export const LOOKS = {
  cream: { fill: PAPER, lip: 0xd5dcf2, over: 0xffe88a, text: INK },
  blue: { fill: 0x2f6fe0, lip: 0x2152b4, over: 0x4c88f2, text: '#ffffff' },
  red: { fill: 0xe8432f, lip: 0xb82a1c, over: 0xf4604c, text: '#ffffff' },
  gold: { fill: 0xffd21f, lip: 0xf0a818, over: 0xffe35e, text: INK },
};
const OFF = { fill: 0xc3c8d6, lip: 0xa5abbd };

export interface Button extends Phaser.GameObjects.Container {
  setEnabled(on: boolean): Button;
}

/** A button. It can have a picture before its words, or over them with `under`. */
export function makeButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  h: number,
  label: string,
  onClick: () => void,
  opts: { look?: keyof typeof LOOKS; fontSize?: number; picture?: Picture; /** a picture of its own instead, at the size it should have */ icon?: Phaser.GameObjects.Image; under?: boolean; /** the words start at the left, after the picture, with a smaller line under them */ left?: boolean; note?: string; /** how much longer it grows, to the right, while it is pointed at */ stretch?: number; /** once it has grown, and when it is left */ onStretch?: (out: boolean) => void; /** a finger held on it does this instead, such as saying what it is for */ onHold?: () => void } = {},
): Button {
  const c = scene.add.container(x, y) as Button;
  const g = scene.add.graphics();
  const look = opts.look ?? 'cream';
  let longer = 0;
  const draw = (hover: boolean, enabled: boolean) => {
    const { fill, lip, over } = LOOKS[look];
    drawPlate(g.clear(), 0, 0, w + longer, h, enabled ? { fill: hover ? over : fill, lip } : OFF);
  };
  let enabled = true;
  draw(false, true);
  const t = scene.add.text(w / 2, h / 2, label, { ...lettering(opts.fontSize ?? 16, 'bold'), color: LOOKS[look].text, align: 'center' }).setOrigin(0.5);
  if (look === 'blue' || look === 'red') t.setStroke('#101c44', h >= 56 ? 5 : 4);
  const tall = h >= 60; // room for a picture at twice its size
  const pic = opts.icon ?? (opts.picture ? picture(scene, opts.picture, 0, 0, tall ? 2 : 1) : null);
  const ends = buttonEnds(w, h);
  const note = opts.note ? scene.add.text(0, 0, opts.note, { ...lettering(Math.round((opts.fontSize ?? 16) * 0.68)), color: LOOKS[look].text }).setOrigin(0.5) : null;
  if (pic && !label) pic.setPosition(w / 2, h / 2);
  else if (opts.left) {
    const from = lean(w, h) + border(h) + 6;
    const start = from + (pic ? (tall ? 74 : 44) : 6);
    const put = (o: Phaser.GameObjects.Text, y: number) => o.setScale(Math.min(1, (w - start - lean(w, h) - 8) / o.width)).setPosition(start + o.displayWidth / 2, y);
    // two words on two lines, rather than in small letters
    if (tall && !note && t.width * 0.85 > w - start - lean(w, h) - 8) t.setText(label.replace(' ', '\n')).setAlign('left').setLineSpacing(-4);
    put(t, note ? h * 0.36 : h / 2);
    if (note) put(note, h * 0.7);
    pic?.setPosition(from + (tall ? 34 : 18), h / 2);
  } else if (pic && opts.under) {
    pic.setPosition(w / 2, h / 2 - 16);
    t.setY(h - 25).setScale(Math.min(1, (w - ends) / t.width));
  } else {
    const room = pic ? (tall ? 62 : 38) : 0;
    t.setScale(Math.min(1, (w - ends - room) / t.width)).setX((w + room) / 2);
    pic?.setPosition(t.x - t.displayWidth / 2 - (tall ? 36 : 22), h / 2);
  }
  c.add([g, ...(pic ? [pic] : []), t, ...(note ? [note] : [])]);
  c.setSize(w, h);
  // a finger that just misses it still counts
  const pad = touching() ? 5 : 0;
  const zone = scene.add.zone(w / 2, h / 2, w + 2 * pad, h + 2 * pad).setInteractive({ useHandCursor: true });
  c.add(zone);
  let over = false;
  const words = [t, ...(pic ? [pic] : [])].map((o) => ({ o, x: o.x }));
  const grow = (to: number) => {
    if (!opts.stretch) return;
    const at = { v: longer };
    growing?.stop();
    growing = scene.tweens.add({
      targets: at,
      v: to,
      duration: 130,
      ease: 'Cubic.Out',
      onUpdate: () => {
        longer = Math.round(at.v);
        if (!opts.left) for (const { o, x } of words) o.setX(x + Math.round(longer / 2));
        zone.setPosition((w + longer) / 2, h / 2).setSize(w + longer, h);
        draw(over, enabled);
      },
      onComplete: () => to > 0 && opts.onStretch?.(true),
    });
  };
  let growing: Phaser.Tweens.Tween | null = null;
  c.once(Phaser.GameObjects.Events.DESTROY, () => growing?.stop());
  zone.on('pointerover', () => {
    if (!enabled) return;
    over = true;
    draw(true, true);
    grow(opts.stretch ?? 0);
  });
  // with a finger it acts when that lifts, so that sliding off it, or sliding the list it is in, does nothing
  let pressed = false;
  let holding = 0;
  const letGo = () => {
    pressed = false;
    window.clearTimeout(holding);
  };
  c.once(Phaser.GameObjects.Events.DESTROY, letGo);
  zone.on('pointerout', () => {
    over = false;
    letGo();
    draw(false, enabled);
    grow(0);
    opts.onStretch?.(false);
  });
  const act = () => {
    sfx.play((s, t) => s.beep(t));
    onClick();
  };
  zone.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    if (!enabled) return;
    if (!p.wasTouch) return act();
    letGo();
    pressed = true;
    if (!opts.onHold) return;
    holding = window.setTimeout(() => {
      pressed = false;
      opts.onHold!();
    }, 450);
  });
  zone.on('pointerup', (p: Phaser.Input.Pointer) => {
    if (!p.wasTouch || !pressed) return;
    letGo();
    if (enabled && !p.wasCanceled && Phaser.Math.Distance.Between(p.downX, p.downY, p.upX, p.upY) <= 1.6 * TAP_SLOP) act();
  });
  c.setEnabled = (on: boolean) => {
    enabled = on;
    draw(false, on);
    t.setAlpha(on ? 1 : 0.45);
    pic?.setAlpha(on ? 1 : 0.45);
    return c;
  };
  return c;
}

/** Where the pointer is for something in `c`'s place, also when what holds it has been moved or enlarged. */
export function pointIn(c: Phaser.GameObjects.Container, p: Phaser.Input.Pointer): { x: number; y: number } {
  const holder = c.parentContainer;
  return holder ? holder.getWorldTransformMatrix().applyInverse(p.worldX, p.worldY) : { x: p.worldX, y: p.worldY };
}

export interface Slider extends Phaser.GameObjects.Container {
  /** Redraw after the value or dimming changed elsewhere. */
  refresh(): void;
}

/** A horizontal 0-1 slider. Click or drag anywhere on the track, or up to half of `reach` above or below it. */
export function makeSlider(
  scene: Phaser.Scene,
  x: number,
  y: number,
  w: number,
  opts: { get: () => number; set: (v: number) => void; dimmed?: () => boolean; onRelease?: () => void; reach?: number },
): Slider {
  const c = scene.add.container(x, y) as Slider;
  const art = hasSliderArt(scene);
  // a groove that fills with gold up to a knob, or a plain bar
  if (art) c.add(scene.add.nineslice(-6, -12, SLIDER, 'groove', w + 12, 24, 16, 16, 0, 0).setOrigin(0));
  const g = scene.add.graphics();
  c.add(g);
  const knob = art ? scene.add.image(0, 0, SLIDER, 'knob') : icon(scene, 'knob', 0, 0);
  if (knob) c.add(knob);
  const draw = () => {
    const at = w * opts.get();
    const dim = opts.dimmed?.() ?? false;
    g.clear();
    if (art) {
      if (at > 8) g.fillStyle(dim ? 0x8a97bd : 0xf0a818, 1).fillRect(8, -4, at - 8, 8).fillStyle(dim ? 0xa9b5d8 : 0xffd21f, 1).fillRect(8, -4, at - 8, 2);
      knob?.setX(Math.round(at)).setAlpha(dim ? 0.6 : 1);
      return;
    }
    g.fillStyle(PAPER_DARK, 1).fillRoundedRect(0, -4, w, 8, 4);
    if (at > 1) g.fillStyle(dim ? 0x8a97bd : 0x2f6fe0, 1).fillRoundedRect(0, -4, at, 8, Math.min(4, at / 2));
    g.lineStyle(1.5, EDGE, 1).strokeRoundedRect(0, -4, w, 8, 4);
    if (knob) knob.setX(Math.round(at));
    else g.fillStyle(PAPER, 1).fillCircle(at, 0, 9).lineStyle(2, EDGE, 1).strokeCircle(at, 0, 9);
  };
  let dragging = false;
  const follow = (p: Phaser.Input.Pointer) => {
    // whole percents
    opts.set(Math.round(Phaser.Math.Clamp((pointIn(c, p).x - x) / w, 0, 1) * 100) / 100);
    draw();
  };
  const onMove = (p: Phaser.Input.Pointer) => dragging && follow(p);
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    opts.onRelease?.();
  };
  const zone = scene.add.zone(w / 2, 0, w + 24, opts.reach ?? 28).setInteractive({ useHandCursor: true });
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
  /** Start again with a list of another length, at the top or at a row. */
  reset(total: number, at?: number): void;
}

/**
 * A scrollbar `h` high for a list that shows `visible` of its rows at a time.
 * It has arrows, a block to drag, and a track to click, and follows the mouse
 * wheel over the whole screen unless `paused`. It hides when everything fits.
 * `onScroll` gets the first row to show. `slim` makes a plainer, narrower one for a short list,
 * and `bare` one without arrows, for a list of only a few lines.
 */
export function makeScrollbar(
  scene: Phaser.Scene,
  x: number,
  y: number,
  h: number,
  opts: { total: number; visible: number; onScroll: (row: number) => void; paused?: () => boolean; slim?: boolean; bare?: boolean; drag?: number },
): Scrollbar {
  const art = !opts.slim && !opts.bare && hasBarArt(scene);
  const W = art ? 36 : opts.bare ? 16 : opts.slim ? 22 : 26;
  const end = opts.bare ? 0 : W; // the room of an arrow
  const gap = opts.bare ? 0 : 4;
  const c = scene.add.container(x, y) as Scrollbar;
  const { visible } = opts;
  let total = opts.total;
  let row = 0;
  const last = () => Math.max(0, total - visible);
  const room = h - 2 * (end + gap); // for the block, between the arrows
  const blockH = () => Math.max(art ? 64 : opts.bare ? 16 : opts.slim ? 28 : 40, Math.round((room * visible) / Math.max(total, visible)));
  const track = art
    ? scene.add.nineslice(0, W, BAR, 'track', W, h - 2 * W, 1, 1, 27, 27).setOrigin(0)
    : scene.add.rectangle(3, end, W - 6, h - 2 * end, 0xbccbf0).setOrigin(0).setStrokeStyle(2, EDGE);
  const trackZone = scene.add.zone(0, end, W, h - 2 * end).setOrigin(0).setInteractive({ useHandCursor: true });
  const block = scene.add.container(0, 0);
  // a button with its own arrow, or a plain button with a drawn one
  const arrowButton = (top: number, name: 'up' | 'down', by: number): [Phaser.GameObjects.GameObject & { setEnabled(on: boolean): unknown }, Phaser.GameObjects.Graphics | null] => {
    if (art) {
      const b = scene.add.image(0, top, BAR, name).setOrigin(0).setInteractive({ useHandCursor: true }) as Phaser.GameObjects.Image & { setEnabled(on: boolean): unknown };
      let on = true;
      b.setEnabled = (yes: boolean) => {
        on = yes;
        b.setAlpha(yes ? 1 : 0.45).setFrame(name);
        return b;
      };
      b.on('pointerdown', () => {
        if (!on) return;
        b.setFrame(`${name}-pressed`);
        sfx.play((s, t) => s.beep(t));
        c.scrollTo(row + by);
      });
      b.on('pointerup', () => b.setFrame(name));
      b.on('pointerout', () => b.setFrame(name));
      return [b, null];
    }
    const g = scene.add.graphics().fillStyle(EDGE, 1);
    const dir = by < 0 ? 1 : -1;
    for (let i = 0; i < 4; i++) g.fillRect(W / 2 - 2 * (i + 1), top + W / 2 + dir * (3 - i * 2) * -1 - 1, 4 * (i + 1), 2);
    return [makeButton(scene, 0, top, W, W, '', () => c.scrollTo(row + by)), g];
  };
  const [up, upArrow] = opts.bare ? [null, null] : arrowButton(0, 'up', -1);
  const [down, downArrow] = opts.bare ? [null, null] : arrowButton(h - W, 'down', 1);
  const arrows = [upArrow, downArrow].filter((g): g is Phaser.GameObjects.Graphics => !!g);
  c.add([track, trackZone, block, ...(up && down ? [up, down] : []), ...arrows]);

  const place = () => {
    block.setY(end + gap + (last() ? Math.round(((room - blockH()) * row) / last()) : 0));
    up?.setEnabled(row > 0);
    down?.setEnabled(row < last());
    upArrow?.setAlpha(row > 0 ? 1 : 0.4);
    downArrow?.setAlpha(row < last() ? 1 : 0.4);
  };
  const build = () => {
    c.setVisible(last() > 0);
    block.removeAll(true);
    const bh = blockH();
    const mid = Math.round(bh / 2);
    if (art) {
      block.add(scene.add.nineslice(0, 0, BAR, 'block', W, bh, 1, 1, 19, 20).setOrigin(0));
      block.add(scene.add.image(0, mid, BAR, 'grip').setOrigin(0, 0.5));
    } else {
      block.add((opts.bare ? null : stretched(scene, 'gold', 0, 0, W, bh)) ?? scene.add.rectangle(0, 0, W, bh, 0xffd21f).setOrigin(0).setStrokeStyle(2, EDGE));
      for (const d of opts.bare ? [-3, 1] : [-5, 0, 5]) block.add(scene.add.rectangle(8, mid + d - 1, W - 16, 2, EDGE).setOrigin(0));
    }
    place();
  };
  c.scrollTo = (to: number) => {
    const next = Phaser.Math.Clamp(Math.round(to), 0, last());
    if (next === row) return;
    row = next;
    place();
    opts.onScroll(row);
  };
  c.reset = (n: number, at = 0) => {
    total = n;
    row = Phaser.Math.Clamp(at, 0, last());
    build();
    opts.onScroll(row);
  };

  // dragging keeps hold of the block where it was caught; a click on the track brings it there
  let held: number | null = null;
  const follow = (p: Phaser.Input.Pointer) => {
    if (held === null || !last()) return;
    c.scrollTo(((pointIn(c, p).y - y - end - gap - held) / (room - blockH())) * last());
  };
  trackZone.on('pointerdown', (p: Phaser.Input.Pointer, _x: number, _y: number, ev: Phaser.Types.Input.EventData) => {
    ev.stopPropagation();
    const inside = pointIn(c, p).y - y - block.y;
    held = inside >= 0 && inside <= blockH() ? inside : blockH() / 2;
    follow(p);
  });
  const release = () => (held = null);
  // a finger can also slide what the bar scrolls: the `drag` pixels to the left of it
  let slide: { at: number; row: number } | null = null;
  // and goes on for a while after the finger lifts, at the speed that had, in rows a second
  let speed = 0;
  let seen = { row: 0, when: 0 };
  let far = 0;
  const glide = (_t: number, ms: number) => {
    if (!speed || slide) return;
    far += (speed * ms) / 1000;
    c.scrollTo(far);
    speed *= Math.exp(-ms / 325);
    if (Math.abs(speed) < 1 || far < 0 || far > last()) speed = 0;
  };
  const press = (p: Phaser.Input.Pointer, objects: Phaser.GameObjects.GameObject[]) => {
    slide = null;
    speed = 0;
    const at = pointIn(c, p);
    const inside = opts.drag && at.x < x && at.x > x - opts.drag && at.y >= y && at.y <= y + h;
    if (p.wasTouch && inside && c.visible && !objects.includes(trackZone) && !opts.paused?.()) slide = { at: at.y, row };
  };
  const pull = (p: Phaser.Input.Pointer) => {
    if (!slide || !p.isDown || Math.abs(p.y - p.downY) < TAP_SLOP) return;
    far = slide.row + ((slide.at - pointIn(c, p).y) * visible) / h;
    const now = performance.now();
    const dt = now - seen.when;
    if (dt > 0) speed = dt > 120 ? 0 : 0.6 * speed + 0.4 * (((far - seen.row) * 1000) / dt);
    seen = { row: far, when: now };
    c.scrollTo(far);
  };
  const lift = () => {
    if (performance.now() - seen.when > 80) speed = 0; // it stood still before it lifted
    slide = null;
  };
  scene.input.on('pointerdown', press);
  scene.input.on('pointermove', pull);
  scene.input.on('pointerup', lift);
  scene.events.on(Phaser.Scenes.Events.UPDATE, glide);
  const wheel = (_p: unknown, _o: unknown, _dx: number, dy: number) => {
    if (dy && c.visible && !opts.paused?.()) c.scrollTo(row + Math.sign(dy));
  };
  scene.input.on('pointermove', follow);
  scene.input.on('pointerup', release);
  scene.input.on('pointerupoutside', release);
  scene.input.on('wheel', wheel);
  c.once('destroy', () => {
    scene.events?.off(Phaser.Scenes.Events.UPDATE, glide);
    scene.input?.off('pointerdown', press);
    scene.input?.off('pointermove', pull);
    scene.input?.off('pointerup', lift);
    scene.input?.off('pointermove', follow);
    scene.input?.off('pointerup', release);
    scene.input?.off('pointerupoutside', release);
    scene.input?.off('wheel', wheel);
  });
  build();
  return c;
}

/** A gold edge on a button that is chosen, for one that keeps its own color. */
export const markButton = (g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number) =>
  g.lineStyle(5, 0xffd21f, 1).strokePoints(leaning(x, y, w, h, 2), true, true).lineStyle(2, EDGE, 1).strokePoints(leaning(x, y, w, h, 6), true, true);

/** The hard shadow of a panel or a box. */
const shade = (g: Phaser.GameObjects.Graphics, x: number, y: number, w: number, h: number) => g.fillStyle(EDGE, 1).fillRoundedRect(x + 5, y + 5, w, h, 8);

/** A sheet of paper for text and buttons. `marked` puts a gold line around it. */
export function panel(scene: Phaser.Scene, x: number, y: number, w: number, h: number, alpha = 1, marked = false): Phaser.GameObjects.Container {
  const g = scene.add.graphics();
  const c = scene.add.container(0, 0, [g]);
  const art = stretched(scene, h < 50 ? 'cream' : 'panel', x, y, w, h);
  if (art) {
    shade(g, x, y, w, h);
    c.add(art);
  } else {
    g.fillStyle(0x000000, 0.35 * alpha).fillRoundedRect(x + 3, y + 4, w, h, 8);
    g.fillStyle(PAPER, alpha).fillRoundedRect(x, y, w, h, 8);
    g.lineStyle(2, EDGE, 1).strokeRoundedRect(x, y, w, h, 8);
    g.lineStyle(1, 0x8a97bd, 0.6).strokeRoundedRect(x + 5, y + 5, w - 10, h - 10, 5);
  }
  if (marked) c.add(scene.add.graphics().lineStyle(4, 0xf0b92c, 1).strokeRect(x, y, w, h));
  return c;
}

/** A piece of the art with a shadow under it, or a plain panel without the art. */
function framed(scene: Phaser.Scene, piece: Piece, x: number, y: number, w: number, h: number, alpha: number): Phaser.GameObjects.Container {
  const art = stretched(scene, piece, x, y, w, h);
  if (!art) return panel(scene, x, y, w, h, alpha);
  const shadow = shade(scene.add.graphics(), x, y, w, h);
  return scene.add.container(0, 0, [shadow, art]);
}

/** A dialog box: paper in a blue frame. Keep what goes in it about 18 pixels from its edges. */
export const dialogPanel = (scene: Phaser.Scene, x: number, y: number, w: number, h: number): Phaser.GameObjects.Container => framed(scene, 'frame', x, y, w, h, 1);

/** A flat paper plate for a label, such as behind a checkbox. */
export const labelPlate = (scene: Phaser.Scene, x: number, y: number, w: number, h: number, alpha = 1): Phaser.GameObjects.Container => framed(scene, 'label', x, y, w, h, alpha);
