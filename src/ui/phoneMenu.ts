// The menus on a phone held sideways. They are laid out anew for it: the screen takes the phone's own shape, a bar on
// top holds the way back and the options, and everything to tap is about as large as a fingertip. The desktop and
// tablets never come here.

import * as Phaser from 'phaser';
import { wanted } from './phoneView';
import { onPhoneLayout } from './settings';
import { GAME_H, GAME_W, lettering } from './theme';
import { makeButton, setWooden, type Picture } from './widgets';

/** The bar's height, and where what is under it starts and ends. */
const BAR = 84;
export const PHONE_TOP = BAR + 10;
export const PHONE_BOTTOM = GAME_H - 10;

/** The width of the screen. The middle stays where the desktop has it, so there is as much again on both sides. */
export interface PhoneScreen {
  left: number;
  right: number;
  w: number;
}

const widthNow = () => (wanted() ? Math.round(GAME_H * Phaser.Math.Clamp(window.innerWidth / Math.max(1, window.innerHeight), GAME_W / GAME_H, 2.4)) : 0);

/**
 * Give a menu the phone's shape, or return null when it should look as it does on a computer. The menu starts again,
 * with what `again` returns, when the phone is turned or the Phone layout option changes.
 */
export function phoneScreen(scene: Phaser.Scene, again?: () => object): PhoneScreen | null {
  const w = widthNow();
  let later = 0;
  // the browser gives the new size a moment after a phone is turned
  const check = () => {
    window.clearTimeout(later);
    later = window.setTimeout(() => {
      // a phone's keyboard takes half the screen while a form is filled in; that is not a new shape
      if (document.activeElement?.matches('input, textarea, iframe')) return;
      if (scene.scene.isActive() && widthNow() !== w) scene.scene.restart(again?.() ?? {});
    }, 150);
  };
  window.addEventListener('resize', check);
  const off = onPhoneLayout(check);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    window.clearTimeout(later);
    window.removeEventListener('resize', check);
    off();
    scene.events.off(Phaser.Scenes.Events.PRE_UPDATE, refit);
    if (w) scene.scale.setGameSize(GAME_W, GAME_H);
  });
  setWooden(!!w);
  if (!w) return null;
  const left = -Math.round((w - GAME_W) / 2);
  const fit = () => {
    scene.scale.setGameSize(w, GAME_H);
    scene.cameras.main.setSize(w, GAME_H).setScroll(left, 0);
  };
  fit();
  // a battle left for the menu gives the screen its own shape back, perhaps only after the menu is up
  scene.events.on(Phaser.Scenes.Events.PRE_UPDATE, refit);
  function refit() {
    if (scene.scale.width !== w) fit();
  }
  return { left, right: left + w, w };
}

export interface BarButton {
  label: string;
  w: number;
  go: () => void;
  look?: 'gold' | 'blue' | 'red';
  picture?: Picture;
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
  const name = scene.add.text(at, BAR / 2, title, { ...lettering(32, 'bold'), color: '#fff8e0' }).setOrigin(0, 0.5).setStroke('#1b1712', 7);
  return name.setScale(Math.min(1, Math.max(1, x - at) / Math.max(1, name.width)));
}

/** Make a box laid out for the desktop `k` times as large, with `middle`, its middle, in the middle of the screen. */
export function enlarge<T extends Phaser.GameObjects.Container>(box: T, k: number, middle = GAME_H / 2, to = GAME_H / 2): T {
  return box.setScale(k).setPosition((GAME_W / 2) * (1 - k), to - middle * k);
}

/** Everything that `draw` puts on the screen, in one container. */
export function together(scene: Phaser.Scene, draw: () => void): Phaser.GameObjects.Container {
  const before = new Set(scene.children.list);
  draw();
  const made = scene.children.list.filter((o) => !before.has(o));
  return scene.add.container(0, 0, made);
}
