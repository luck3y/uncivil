// Veteran brigades (a campaign rule): a famous brigade that keeps turning up from battle to battle earns veteran
// stars by coming through a battle in which it dealt real damage, and each star makes it hit harder. The campaign
// keeps the stars (campaign.ts) and gives them to each battle as Scenario.veterans.

import type { GameState, Side, UnitType } from './types';

/** Extra damage dealt for each star. */
export const VETERAN_BONUS = 0.05;
export const MAX_STARS = 3;
/** Strength (0-100) a brigade must take off the enemy in a battle to earn a star. */
export const STAR_DAMAGE = 20;

/** Names that say only where a unit stood in the order of battle, so mean a different unit in each battle. */
const GENERIC = /^\d+(st|nd|rd|th) (Brigade|Division|Corps|Demi-Brigade)$/;

/**
 * The same brigade in every battle it fights: its side and name without its commander, e.g.
 * "union:Iron Brigade" for both "Iron Brigade (Meredith)" and "Iron Brigade (Gibbon)". Null for a unit that
 * can't be a veteran.
 */
export function lineageOf(u: { side: Side; name: string; type: UnitType }): string | null {
  if (u.type === 'civilian' || u.type === 'wagon' || u.type === 'ambulance' || u.type === 'ordnance') return null;
  const name = u.name.replace(/\s*\([^)]*\)\s*$/, '').trim();
  return GENERIC.test(name) ? null : `${u.side}:${name}`;
}

/** The brigade's name in a lineage, without its side. */
export const lineageName = (k: string): string => k.slice(k.indexOf(':') + 1);

export function veteranStars(state: GameState, u: { side: Side; name: string; type: UnitType }): number {
  const k = lineageOf(u);
  return (k && state.scenario.veterans?.[k]) || 0;
}

/** What a unit's hits are multiplied by for its veteran stars. */
export const veteranFactor = (state: GameState, u: { side: Side; name: string; type: UnitType }): number => 1 + VETERAN_BONUS * veteranStars(state, u);
