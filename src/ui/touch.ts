// Fingers instead of a mouse. A finger can't point at something without pressing it, and there is no Esc key or
// right button, so on a touch screen: a tap shows what pointing shows, and it stays until the next tap; an attack
// takes a second tap; and things act when the finger lifts, so that sliding it only looks or scrolls.

import * as Phaser from 'phaser';
import { withKeys } from './controls';

/** How far, in the game's pixels, a finger may wander and still be a tap. */
export const TAP_SLOP = 18;

// what the player last used; until then, whether the device's main pointer is a finger
let finger = window.matchMedia?.('(pointer: coarse)').matches ?? false;
for (const type of ['pointerdown', 'pointermove'] as const) {
  window.addEventListener(
    type,
    (e) => {
      if (e.pointerType === 'touch') finger = true;
      else if (e.pointerType === 'mouse') finger = false;
    },
    { capture: true, passive: true },
  );
}

/** Whether the device has a touch screen at all. */
export const hasTouch = navigator.maxTouchPoints > 0;

/** Whether the player is using a touch screen just now. A laptop with both can change from one to the other. */
export const touching = (): boolean => finger;

const WORDS: [RegExp, string][] = [
  [/\bScroll or use\b/g, 'Pinch or use'],
  [/\b(?:Hover over|Point at|Click)\b/g, 'Tap'],
  [/\b(?:hover over|point at|click)\b/g, 'tap'],
  [/ or \{next\}/g, ''],
  [/\(\{voices\} to change\)/g, '(tap to change)'],
  [/ \(\{(?:back|endTurn)\}\)/g, ''],
];

/** Instructions written for a mouse and keyboard, with the keys that the player has set, and put in terms of tapping while a touch screen is in use. */
export const inWords = (text: string): string => withKeys(finger ? WORDS.reduce((t, [from, to]) => t.replace(from, to), text) : text);

/** Whether a finger that has just lifted made a tap, and not a slide. */
export const isTap = (p: Phaser.Input.Pointer): boolean => !p.wasCanceled && Phaser.Math.Distance.Between(p.downX, p.downY, p.upX, p.upY) <= TAP_SLOP;

/**
 * Show something while the mouse is over `o`. A tap shows it as well, and it stays after the finger lifts, until the
 * screen is touched again. A finger that slides off puts it away.
 */
export function onPoint(o: Phaser.GameObjects.GameObject, show: (p: Phaser.Input.Pointer) => void, hide: () => void) {
  let kept: (() => void) | null = null;
  const letGo = () => {
    if (kept) window.removeEventListener('touchstart', kept, true);
    kept = null;
  };
  o.on('pointerover', (p: Phaser.Input.Pointer) => show(p));
  o.on('pointerout', (p: Phaser.Input.Pointer) => {
    if (!p.wasTouch || p.isDown) return hide();
    letGo();
    kept = () => {
      letGo();
      hide();
    };
    // caught on its way down to the game, so this one goes before the new tap shows anything
    window.addEventListener('touchstart', kept, true);
  });
  o.once('destroy', letGo);
}

/** Do something when `o` is clicked, or tapped: with a finger, not until it lifts, so a slide can scroll instead. */
export function onTap(o: Phaser.GameObjects.GameObject, act: () => void) {
  let pressed = false;
  o.on('pointerdown', (p: Phaser.Input.Pointer) => {
    if (p.wasTouch) pressed = true;
    else act();
  });
  o.on('pointerup', (p: Phaser.Input.Pointer) => {
    if (!pressed || !p.wasTouch) return;
    pressed = false;
    if (isTap(p)) act();
  });
  o.on('pointerout', () => (pressed = false));
}
