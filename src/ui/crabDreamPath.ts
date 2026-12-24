// How the crab of crabDream.ts comes nearer, apart from Phaser so that the tests can follow it.

import { IDLE_TUNE } from '../audio/tunes';

/** How long the menu must be left alone, and how long the crab then takes to come all the way, in milliseconds. */
export const QUIET_MS = 150_000;
export const APPROACH_MS = 300_000;
/** One sway to each side takes two bars of the tune. */
const SWAY_MS = (9 * 60_000) / IDLE_TUNE.bpm;
const FIRST_TALL = 9;
export const LAST_TALL = 350;
/** The right edge of the cannon in the picture. The crab is drawn over the picture, so it must never pass behind the cannon. */
export const CANNON_END = 876;

/** Where on the title picture it is after so long, and how tall it looks from here. It is always the same size. It is only a long way off. */
export function dreamAt(ms: number): { x: number; feet: number; tall: number; tilt: number } {
  const p = Math.min(1, Math.max(0, ms / APPROACH_MS));
  const tall = FIRST_TALL * Math.pow(LAST_TALL / FIRST_TALL, p); // so it comes on evenly to the eye
  const beat = Math.sin((2 * Math.PI * ms) / SWAY_MS);
  return { x: CANNON_END + 6 + 0.55 * tall + beat * tall * 0.07, feet: 344 + 0.95 * tall, tall, tilt: beat * 5 };
}

/** Whether lightning is crackling over it: for a moment, with a flicker, as it leans over in every second sway. */
export function crackling(ms: number): boolean {
  const t = (ms % (2 * SWAY_MS)) - 1.25 * SWAY_MS;
  return (t >= 0 && t < 110) || (t >= 180 && t < 900);
}
