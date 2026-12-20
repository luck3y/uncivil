// Famous commanders lend the units they lead one small advantage each.

import { UNIT_STATS } from './data';
import type { Character, GameState, Unit } from './types';

export type BonusKind = 'march' | 'attack' | 'defend' | 'guns';

export interface Bonus {
  kind: BonusKind;
  /** A nickname or deed, e.g. "Foot cavalry". */
  name: string;
}

/** What each kind of bonus does, in a few words. */
export const BONUS_EFFECT: Record<BonusKind, string> = {
  march: '+1 move',
  attack: '+15% damage dealt',
  defend: '-15% damage taken',
  guns: '+1 artillery range',
};

export const ATTACK_BONUS = 1.15;
export const DEFEND_BONUS = 0.85;

/** By character id, the same in every battle. Fourteen a side. */
export const BONUSES: Record<string, Bonus> = {
  // Union
  hancock: { kind: 'defend', name: 'Hancock the Superb' },
  buford: { kind: 'defend', name: 'Held the high ground' },
  chamberlain: { kind: 'defend', name: 'Little Round Top' },
  thomas: { kind: 'defend', name: 'Rock of Chickamauga' },
  gibbon: { kind: 'defend', name: 'Iron Brigade' },
  sheridan: { kind: 'attack', name: 'Little Phil' },
  custer: { kind: 'attack', name: 'Boy General' },
  wilder: { kind: 'attack', name: 'Lightning Brigade' },
  upton: { kind: 'attack', name: "Upton's column" },
  meagher: { kind: 'attack', name: 'Irish Brigade' },
  opdycke: { kind: 'attack', name: 'Tigers' },
  sherman: { kind: 'march', name: 'Uncle Billy' },
  reynolds: { kind: 'march', name: 'Rode to the guns' },
  wilson: { kind: 'march', name: 'Wilson\'s raiders' },
  // Confederate
  jackson: { kind: 'march', name: 'Foot cavalry' },
  stuart: { kind: 'march', name: 'Jeb Stuart\'s ride' },
  wheeler: { kind: 'march', name: 'Fightin\' Joe' },
  longstreet: { kind: 'defend', name: 'Old War Horse' },
  cleburne: { kind: 'defend', name: 'Stonewall of the West' },
  forrest: { kind: 'attack', name: 'Get there first' },
  hood: { kind: 'attack', name: 'Texas Brigade' },
  aphill: { kind: 'attack', name: 'Light Division' },
  gordon: { kind: 'attack', name: 'Gordon\'s dawn attack' },
  pickett: { kind: 'attack', name: 'Pickett\'s Charge' },
  armistead: { kind: 'attack', name: 'Hat on his sword' },
  relee: { kind: 'attack', name: 'Marse Robert' },
  alexander: { kind: 'guns', name: 'Chief of artillery' },
  pegram: { kind: 'guns', name: 'Boy gunner' },
};

/** Whether a bonus can help this kind of unit at all. */
const fits = (b: Bonus | undefined, u: Unit): b is Bonus => !!b && (b.kind !== 'guns' || UNIT_STATS[u.type].indirect);

/** The named commander leading a unit: one whose bonus fits it if there is one, else the one with the fewest units. */
export function commanderOf(state: GameState, u: Unit): Character | null {
  const leads = state.scenario.characters.filter((c) => c.side === u.side && c.units?.includes(u.id));
  if (!leads.length) return null;
  const rank = (c: Character) => (fits(BONUSES[c.id], u) ? 0 : 1000) + (c.units?.length ?? 0);
  return leads.reduce((a, b) => (rank(b) < rank(a) ? b : a));
}

export function bonusOf(state: GameState, u: Unit): Bonus | null {
  const c = commanderOf(state, u);
  const b = c ? BONUSES[c.id] : undefined;
  return fits(b, u) ? b : null;
}

export const hasBonus = (state: GameState, u: Unit, kind: BonusKind): boolean => bonusOf(state, u)?.kind === kind;

/** Movement points, with any commander's bonus. */
export const moveOf = (state: GameState, u: Unit): number => UNIT_STATS[u.type].move + (hasBonus(state, u, 'march') ? 1 : 0);
