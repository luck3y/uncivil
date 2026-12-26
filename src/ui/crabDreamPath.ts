// Where the crab of crabDream.ts walks, apart from Phaser so that the tests can follow it. Everything is in the logo's own pixels (logo.png).

import { IDLE_TUNE } from '../audio/tunes';

/** How long the menu must be left alone. */
export const QUIET_MS = 150_000;
/** One crossing takes two bars of the tune, and so does one sway to each side. */
export const CROSSING_MS = (9 * 60_000) / IDLE_TUNE.bpm;
/** How long it takes to climb up on the letters. */
export const CLIMB_MS = 1200;
/** It stands on the letters of UNCIVIL, in front of MOST: from where to where it walks, where its feet are, and how tall it looks from here. */
export const PERCH = { from: 52, to: 248, feet: 88, tall: 80 };

/** Where its middle is after so long, how far it leans over, how much of it has come up, 0-1, and which foot is in front. */
export function dreamAt(ms: number): { x: number; tilt: number; risen: number; step: boolean } {
  const walked = Math.max(0, ms - CLIMB_MS);
  const way = (1 + Math.cos((Math.PI * walked) / CROSSING_MS)) / 2; // it comes up at the T, and slows down where it turns
  const moving = Math.abs(Math.sin((Math.PI * walked) / CROSSING_MS)) > 0.2;
  return {
    x: PERCH.from + (PERCH.to - PERCH.from) * way,
    tilt: 5 * Math.sin((2 * Math.PI * walked) / CROSSING_MS),
    risen: Math.min(1, Math.max(0, ms / CLIMB_MS)),
    step: moving && Math.floor(walked / 170) % 2 === 1,
  };
}

/** Whether lightning is crackling over it: for a moment, with a flicker, as it leans over in every second sway. */
export function crackling(ms: number): boolean {
  const t = ((ms - CLIMB_MS) % (2 * CROSSING_MS)) - 1.18 * CROSSING_MS;
  return (t >= 0 && t < 110) || (t >= 180 && t < 900);
}
