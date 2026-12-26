// The menus on a phone held sideways. They are laid out anew for it: the screen takes the phone's own shape, a bar on
// top holds the way back and the options, and everything to tap is about as large as a fingertip. The desktop and
// tablets never come here.

import { enlargement } from './screenSize';
import * as Phaser from 'phaser';
import { deskScale, phoneSize, wanted, type PhoneSize } from './phoneSize';
import { onPhoneLayout } from './settings';
import { GAME_H, GAME_W, lettering } from './theme';
import { makeButton, type Picture } from './widgets';

/** The bar's height, and where what is under it starts and ends. */
const BAR = 84;
export const PHONE_TOP = BAR + 10;
/** The height of the screen, which goes by the phone's shape, and where a menu ends. Set by `phoneScreen`. */
export let PHONE_H = GAME_H;
export let PHONE_BOTTOM = GAME_H - 10;

/** The part of the screen that can be used, clear of a notch. The middle stays where the desktop has it, so there is as much again on both sides. */
export interface PhoneScreen {
  left: number;
  right: number;
  w: number;
  /** How wide the whole screen is, notch and all, for what lies behind. */
  full: number;
}

const sizeNow = (): PhoneSize | null => (wanted() ? phoneSize() : null);
const same = (a: PhoneSize | null, b: PhoneSize | null) => a?.w === b?.w && a?.h === b?.h && a?.left === b?.left;

/**
 * Give a menu the phone's shape, or return null when it should look as it does on a computer. The menu starts again,
 * with what `again` returns, when the phone is turned or the Phone layout option changes.
 */
export function phoneScreen(scene: Phaser.Scene, again?: () => object): PhoneScreen | null {
  const size = sizeNow();
  let later = 0;
  // the browser gives the new size a moment after a phone is turned
  const check = () => {
    window.clearTimeout(later);
    later = window.setTimeout(() => {
      // a phone's keyboard takes half the screen while a form is filled in; that is not a new shape
      if (document.activeElement?.matches('input, textarea, iframe')) return;
      if (scene.scene.isActive() && !same(sizeNow(), size)) scene.scene.restart(again?.() ?? {});
    }, 150);
  };
  window.addEventListener('resize', check);
  const off = onPhoneLayout(check);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    window.clearTimeout(later);
    window.removeEventListener('resize', check);
    off();
    scene.events.off(Phaser.Scenes.Events.PRE_UPDATE, refit);
    if (!size) return;
    scene.scale.setGameSize(GAME_W, GAME_H);
    PHONE_H = GAME_H;
    PHONE_BOTTOM = GAME_H - 10;
  });
  if (!size) return null;
  const { w, h } = size;
  PHONE_H = h;
  PHONE_BOTTOM = h - 10;
  const left = -Math.round((w - GAME_W) / 2);
  const fit = () => {
    PHONE_H = h;
    PHONE_BOTTOM = h - 10;
    scene.scale.setGameSize(w, h);
    scene.cameras.main.setSize(w, h).setScroll(left, 0);
  };
  fit();
  // a battle left for the menu gives the screen its own shape back, perhaps only after the menu is up
  scene.events.on(Phaser.Scenes.Events.PRE_UPDATE, refit);
  function refit() {
    if (scene.scale.width !== w || scene.scale.height !== h) fit();
  }
  return { left: left + size.left, right: left + w - size.right, w: w - size.left - size.right, full: w };
}

export interface BarButton {
  label: string;
  w: number;
  go: () => void;
  look?: 'gold' | 'blue' | 'red';
  picture?: Picture;
}

/** How much of each end of the bar `phoneEnds` takes, with the space beside it. */
export const PHONE_END = 114;

/** The bar's two ends where the tabs need the rest of it: an arrow for the way back, and a gear for the options. */
export function phoneEnds(scene: Phaser.Scene, phone: PhoneScreen, back: () => void, options: () => void) {
  makeButton(scene, phone.left + 10, 7, PHONE_END - 22, BAR - 14, '', back, { picture: 'back' });
  makeButton(scene, phone.right + 12 - PHONE_END, 7, PHONE_END - 22, BAR - 14, '', options, { picture: 'gear' });
}

/** The bar on top: the way back on the left, the menu's name, and its buttons from the right. Returns the name. */
export function phoneBar(scene: Phaser.Scene, phone: PhoneScreen, title: string, back: BarButton, buttons: BarButton[]): Phaser.GameObjects.Text {
  const h = BAR - 14;
  makeButton(scene, phone.left + 10, 7, back.w, h, back.label, back.go, { fontSize: 23, look: back.look, picture: back.picture });
  let x = phone.right - 10;
  for (const b of [...buttons].reverse()) {
    x -= b.w;
    makeButton(scene, x, 7, b.w, h, b.label, b.go, { fontSize: 23, look: b.look, picture: b.picture });
    x -= 12;
  }
  const at = phone.left + back.w + 32;
  const name = scene.add.text(at, BAR / 2, title, { ...lettering(32, 'bold'), color: '#fff8e0' }).setOrigin(0, 0.5).setStroke('#101c44', 7);
  const fits = () => Math.min(1, Math.max(1, x - at) / Math.max(1, name.width), h / Math.max(1, name.height));
  const one = fits();
  // a long name is larger in two lines, broken where they are most alike
  const breaks = [...title.matchAll(/ /g)].map((m) => m.index);
  if (one < 0.85 && breaks.length) {
    const middle = breaks.reduce((a, b) => (Math.abs(b - title.length / 2) < Math.abs(a - title.length / 2) ? b : a));
    name.setLineSpacing(-6).setText(`${title.slice(0, middle)}\n${title.slice(middle + 1)}`);
    if (fits() <= one) name.setText(title);
  }
  return name.setScale(fits());
}

/** Make a box laid out for the desktop `k` times as large as it is there, with `middle`, its middle, in the middle of the screen, or `below` that. */
export function enlarge<T extends Phaser.GameObjects.Container>(box: T, k: number, middle = GAME_H / 2, below = 0): T {
  k *= deskScale(PHONE_H);
  const to = PHONE_H / 2 + below * deskScale(PHONE_H);
  return box.setScale(k).setPosition((GAME_W / 2) * (1 - k), to - middle * k);
}

/** Everything that `draw` puts on the screen, in one container. */
export function together(scene: Phaser.Scene, draw: () => void): Phaser.GameObjects.Container {
  const before = new Set(scene.children.list);
  draw();
  const made = scene.children.list.filter((o) => !before.has(o));
  return scene.add.container(0, 0, made);
}

/** A box over the whole screen that knows its own size, frame and all, carries it under this name: a phone draws it as large as fits. */
export const ROOM = 'room';

/** Do that in a menu; a battle's own view (phoneView.ts) does it by itself. The box must be complete, and in the middle of the desktop's screen. */
export function fitPhone(scene: Phaser.Scene, box: Phaser.GameObjects.Container) {
  const room = box.getData(ROOM) as { w: number; h: number } | undefined;
  if (!wanted() || scene.scene.key === 'battle') return;
  const k = room ? enlargement({ w: scene.scale.width, h: PHONE_H }, room) : deskScale(PHONE_H);
  box.setScale(k).setPosition((GAME_W / 2) * (1 - k), PHONE_H / 2 - (GAME_H / 2) * k);
}
