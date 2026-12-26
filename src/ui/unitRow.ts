// What a unit can do, as the row of the table in the side panel. Words only; src/ui/unitTable.ts draws it.

import type { GameState, Unit, UnitType } from '../engine/types';
import { AID_STRENGTH, PLUNGING, UNIT_STATS } from '../engine/data';
import { keepsTaking, attackRange, displayHp, hasRule, isAground, SIGNAL_REACH, SPOTTED_BONUS } from '../engine/rules';
import { throwsRocks, VOLLEYS, volleysLeft } from '../engine/ammo';
import { powderLeft, usesPowder } from '../engine/blaze';
import { aidLeft, aidTotal } from '../engine/works';
import { STAR_GIVES, veteranStars } from '../engine/veterans';
import { moveOf, standsFirm } from '../engine/bonus';

export interface UnitRow {
  health: string;
  move: string;
  range: string;
  /** Moves and attacks in one turn: Y, N, or – for a unit that cannot attack, or cannot move. */
  both: string;
  /** A star for each it has earned in a campaign, or nothing. */
  veteran: string;
  /** Volleys, shots or medical supplies left; ∞ where nothing is counted, – for a unit that has none to use. */
  supply: string;
  /** Whether those are medical supplies. */
  medical: boolean;
  notes: string[];
}

const pct = (n: number) => `${Math.round(n * 100)}%`;

/** The one thing to know about each kind that the other columns do not say. */
const KIND: Partial<Record<UnitType, string>> = {
  artillery: '+1 range on a hill or in a fort',
  horse: '+1 range on a hill or in a fort',
  mortar: `Cover counts ${PLUNGING} ★ less`,
  sharpshooter: 'Never fires back. +1 ★ cover in woods, farms and towns',
  engineer: 'Bridges and earthworks',
  signal: `On a hill: guns +${pct(SPOTTED_BONUS - 1)} within ${SIGNAL_REACH} tiles`,
  ambulance: `Tends a unit beside it: up to +${AID_STRENGTH / 10} health`,
  ironclad: 'Deep water only',
  gunboat: 'Deep water only',
};

/** Why a unit of a kind that is small or weak by nature starts below full strength, when it has no reason of its own. */
const SMALL: Partial<Record<UnitType, string>> = {
  engineer: 'a small party of engineers',
  signal: 'only a few signalmen',
  sharpshooter: 'a small unit',
  horse: 'only a few light guns',
  mortar: 'only a few mortars',
  wagon: 'only a few wagons',
  ambulance: 'only a few wagons',
  gunboat: 'a ship without iron armor',
  ironclad: 'iron armor on only part of the ship',
};

/** Why it did not start at full strength, or null if it did (or so nearly that its health reads 10). */
export function whyUnder(state: GameState, unit: Pick<Unit, 'start' | 'under' | 'type' | 'side'>): string | null {
  const start = displayHp({ hp: unit.start ?? 100 });
  if (start >= 10) return null;
  return `${state.turn > 1 ? 'Started' : 'Starts'} at ${start}/10: ${unit.under ?? SMALL[unit.type] ?? state.scenario.under?.[unit.side] ?? 'some of its men are missing'}`;
}

function supplyLeft(state: GameState, unit: Unit, fights: boolean): string {
  if (unit.type === 'ambulance') return `${Math.ceil(aidLeft(state, unit) / 10)}/${aidTotal(state, unit) / 10}`;
  if (usesPowder(state, unit)) return String(powderLeft(state));
  if (throwsRocks(state, unit)) return 'Rocks';
  const volleys = volleysLeft(state, unit);
  return volleys !== null ? `${volleys}/${VOLLEYS[unit.type]}` : fights ? '∞' : '–';
}

export function unitRow(state: GameState, unit: Unit): UnitRow {
  const { min, max } = attackRange(state, unit, unit);
  const fights = max >= min;
  const stats = UNIT_STATS[unit.type];
  const notes: string[] = [];
  const under = whyUnder(state, unit);
  if (under) notes.push(under);
  if (unit.guard) notes.push('On guard until it gets another order: attacks an enemy in range at the end of your turn');
  else if (unit.acted) notes.push('Done this turn');
  if (keepsTaking(state, unit)) notes.push('Goes on capturing until it gets another order');
  const stars = veteranStars(state, unit);
  if (stars) notes.push(`Veterans: ${STAR_GIVES.slice(0, stars).join(', ')}`);
  if (hasRule(state, 'reprisal') && standsFirm(state, unit)) notes.push('Stands firm: fires back at all');
  if (stats.canCapture && state.scenario.objectives.length) notes.push('Takes objectives');
  if (unit.type === 'ordnance' && hasRule(state, 'ammo')) notes.push('Supplies units beside it');
  const kind = KIND[unit.type];
  if (kind) notes.push(kind);
  if (!fights && volleysLeft(state, unit) !== 0) notes.push('Cannot fight'); // or the panel says why: it is out of ammunition
  return {
    health: `${displayHp(unit)}/10`,
    move: String(moveOf(state, unit)),
    range: !fights ? '–' : min === max ? String(min) : `${min}–${max}`,
    both: !fights || isAground(state, unit) ? '–' : stats.indirect ? 'N' : 'Y',
    veteran: '★'.repeat(stars),
    supply: supplyLeft(state, unit, fights),
    medical: unit.type === 'ambulance',
    notes,
  };
}
