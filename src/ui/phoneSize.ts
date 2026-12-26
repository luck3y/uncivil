// The measure of the screen on a phone or tablet. The game is drawn 720 high on a computer; a phone is so low that
// everything would be too small, so there it is drawn less high, and so larger. A tablet is less wide for its height,
// and gets more height instead of empty bands. The sides leave out what a notch or a round corner covers.

import { sizeFor, type PhoneSize } from './screenSize';
import { usePhoneLayout } from './settings';
import { GAME_H } from './theme';
import { touching } from './touch';

export type { PhoneSize };

let probe: HTMLElement | null = null;
/** How much of the left and right a notch covers, in the browser's pixels. */
function covered() {
  if (!probe) {
    probe = document.createElement('div');
    probe.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;padding:0 env(safe-area-inset-right,0px) 0 env(safe-area-inset-left,0px)';
    document.body.append(probe);
  }
  const s = getComputedStyle(probe);
  return { left: parseFloat(s.paddingLeft) || 0, right: parseFloat(s.paddingRight) || 0 };
}

export const phoneSize = (): PhoneSize => sizeFor(window.innerWidth, window.innerHeight, covered());

/** How many of the browser's pixels one of the game's is, at this size. */
export const cssScale = (s: PhoneSize): number => Math.min(window.innerWidth / s.w, window.innerHeight / s.h);

/** Whether the player holds a phone or a tablet: a small touch screen, or a larger one that has nothing else to point with. */
const inHand = () => {
  const least = Math.min(window.innerWidth, window.innerHeight);
  return touching() && (least < 520 || (least < 1100 && window.matchMedia('(pointer: coarse)').matches));
};

/** Whether the game is laid out for fingers now: on a phone or tablet, unless the player would rather not. */
export const wanted = () => usePhoneLayout(inHand());

/** The number it takes to draw something made for the desktop's 1280 by 720 so that all of it is seen. */
export const deskScale = (h: number): number => Math.min(1, h / GAME_H);
