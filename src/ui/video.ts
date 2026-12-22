// A YouTube player laid over a part of the game. The video stays on YouTube: nothing of it is copied into the game.

import { GAME_W } from './theme';

/**
 * Show a video over the box at (x, y), in the game's own coordinates, and start it if `start`. Browsers may still
 * wait for a press. Returns a function that takes it away, and one that hides it while something lies over it.
 */
export function showVideo(canvas: HTMLCanvasElement, id: string, title: string, box: { x: number; y: number; w: number; h: number }, start: boolean): { remove: () => void; cover: (on: boolean) => void } {
  const parent = canvas.parentElement ?? document.body;
  const frame = document.createElement('iframe');
  frame.title = title;
  frame.allow = 'autoplay; encrypted-media; fullscreen';
  frame.referrerPolicy = 'strict-origin-when-cross-origin'; // YouTube refuses to play without knowing the site
  frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=${start ? 1 : 0}&playsinline=1&rel=0`;
  frame.style.cssText = 'position:absolute;border:0;background:#000;z-index:1';
  // the canvas is scaled to the window, so the player follows it
  const place = () => {
    const c = canvas.getBoundingClientRect();
    const p = parent.getBoundingClientRect();
    const k = c.width / GAME_W;
    Object.assign(frame.style, { left: `${c.left - p.left + box.x * k}px`, top: `${c.top - p.top + box.y * k}px`, width: `${box.w * k}px`, height: `${box.h * k}px` });
  };
  place();
  parent.append(frame);
  const sizes = new ResizeObserver(place);
  sizes.observe(canvas);
  sizes.observe(parent);
  return {
    remove: () => {
      sizes.disconnect();
      frame.remove();
    },
    cover: (on) => {
      frame.style.visibility = on ? 'hidden' : 'visible';
    },
  };
}
