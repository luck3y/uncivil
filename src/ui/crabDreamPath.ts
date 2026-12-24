// How the crab of crabDream.ts comes nearer, apart from Phaser so that the tests can follow it.

import { IDLE_TUNE } from '../audio/tunes';

/** How long the menu must be left alone, and how long the crab then takes to come all the way, in milliseconds. */
export const QUIET_MS = 150_000;
export const APPROACH_MS = 300_000;
/** One sway to each side takes two bars of the tune. */
const SWAY_MS = (9 * 60_000) / IDLE_TUNE.bpm;
export const LAST_TALL = 350;
/** The part of the way in which it climbs over the top of the hill. */
const RISE = 0.06;

/**
 * Its way across the title picture: when it is where, as a part of the whole way, how tall it looks there, and where its middle and
 * its feet are. It is drawn over the picture, so it may not pass behind anything in it, but for the ridge it comes over. It goes
 * down the green hills, through the gap in the smoke, then between the cannon's muzzle and the cloud to the right of it, and up
 * past the barrel and the wheel to the bushes.
 */
const WAY: [at: number, tall: number, x: number, feet: number][] = [
  [0, 9, 1000, 276],
  [RISE, 9.4, 1000, 276],
  [0.2, 11.5, 872, 330],
  [0.27, 13, 853, 365],
  [0.4, 22, 866, 376],
  [0.5, 35, 876, 388],
  [0.6, 58, 892, 412],
  [0.76, 130, 953, 475],
  [1, LAST_TALL, 1074, 676],
];

/**
 * Where on the title picture it is after so long, and how tall it looks from here. It is always the same size. It is only a long way
 * off. `risen` is how much of it shows over the ridge, from 0 to 1.
 */
export function dreamAt(ms: number): { x: number; feet: number; tall: number; tilt: number; risen: number } {
  const p = Math.min(1, Math.max(0, ms / APPROACH_MS));
  const i = Math.max(1, WAY.findIndex(([at]) => at >= p));
  const [[p0, t0, x0, f0], [p1, t1, x1, f1]] = [WAY[i - 1], WAY[i]];
  const k = (p - p0) / (p1 - p0);
  const tall = k === 1 ? t1 : t0 * Math.pow(t1 / t0, k); // so it comes on evenly to the eye
  const beat = Math.sin((2 * Math.PI * ms) / SWAY_MS);
  return { x: x0 + (x1 - x0) * k + beat * tall * 0.07, feet: f0 + (f1 - f0) * k, tall, tilt: beat * 5, risen: Math.min(1, p / RISE) };
}

/** Whether lightning is crackling over it: for a moment, with a flicker, as it leans over in every second sway. */
export function crackling(ms: number): boolean {
  const t = (ms % (2 * SWAY_MS)) - 1.25 * SWAY_MS;
  return (t >= 0 && t < 110) || (t >= 180 && t < 900);
}
