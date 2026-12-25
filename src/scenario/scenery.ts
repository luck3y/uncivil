import type { Scenario } from '../engine/types';

/** A camp, a tile of tents at each place. Only to look at: they give no cover and stop nobody. */
export const tents = (...at: [x: number, y: number][]): NonNullable<Scenario['scenery']> => at.map(([x, y]) => ({ kind: 'tents', x, y }));
