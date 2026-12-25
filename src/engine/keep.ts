// A battle as it stands, kept for later: for Undo, and to be saved. Everything about it that can change has to be here.

import { forgetPresence } from './bonus';
import { noLosses } from './casualties';
import type { Crab } from './crab';
import type { GameState } from './types';
import { restoreWorks } from './works';

/** A battle in progress without its scenario, which never changes. */
export type Moment = Omit<GameState, 'scenario'>;

/** The battle as it is now, to come back to with `backTo`. */
export function momentOf(state: GameState): Moment {
  const { scenario: _, ...rest } = state;
  return structuredClone(rest);
}

/** Put the battle back to how it was. The dice go back with it. The moment is used up: its parts are the battle's now. */
export function backTo(state: GameState, then: Moment) {
  const now = state as unknown as Record<string, unknown>;
  for (const k of Object.keys(now)) if (k !== 'scenario' && !(k in then)) delete now[k];
  Object.assign(state, then);
  forgetPresence(state);
}

/** What is saved of a battle. The parts that may be missing are not in older saves. */
export type SavedState = Pick<GameState, 'units' | 'objectives' | 'turn' | 'active' | 'fielded' | 'rngState' | 'nextUnitSerial' | 'log' | 'crabs' | 'crabSerial' | 'crabbed' | 'crabTurns' | 'ferried' | 'away' | 'raftTrip' | 'fires' | 'works' | 'blaze' | 'ablaze' | 'shotsFired' | 'plans' | 'sky'> & { crab?: Crab | null } & {
  firedEvents: string[];
  escaped?: string[];
  losses?: GameState['losses'];
  dealt?: GameState['dealt'];
};

/** The battle, to be saved. */
export const packState = (s: GameState): SavedState =>
  JSON.parse(
    JSON.stringify({ units: s.units, objectives: s.objectives, turn: s.turn, active: s.active, fielded: s.fielded, rngState: s.rngState, nextUnitSerial: s.nextUnitSerial, log: s.log, crabs: s.crabs ?? [], crabSerial: s.crabSerial, crabbed: s.crabbed, crabTurns: s.crabTurns, fires: s.fires ?? [], works: s.works ?? [], blaze: s.blaze ?? [], ablaze: s.ablaze ?? [], shotsFired: s.shotsFired, firedEvents: [...s.firedEvents], escaped: s.escaped, ferried: s.ferried, raftTrip: s.raftTrip, away: s.away, losses: s.losses, dealt: s.dealt, plans: s.plans, sky: s.sky }),
  ) as SavedState;

/** Put a saved battle in place of the fresh start in `state`. */
export function unpackState(state: GameState, s: SavedState) {
  Object.assign(state, {
    units: s.units.map((u) => ({ ...u })),
    objectives: s.objectives.map((o) => ({ ...o })),
    turn: s.turn,
    active: s.active,
    fielded: { ...s.fielded },
    rngState: s.rngState,
    nextUnitSerial: s.nextUnitSerial,
    log: [...s.log, 'The battle is resumed.'],
    // saves from when there was only ever one crab
    crabs: (s.crabs ?? (s.crab ? [{ ...s.crab, id: 1 }] : [])).map((c) => ({ ...c })),
    crabSerial: s.crabSerial ?? (s.crab ? 1 : 0),
    crabbed: s.crabbed,
    crabTurns: s.crabTurns,
    fires: (s.fires ?? []).map((f) => ({ ...f })),
    blaze: (s.blaze ?? []).map((b) => ({ ...b })),
    ablaze: (s.ablaze ?? []).map((b) => ({ ...b })),
    shotsFired: s.shotsFired,
    firedEvents: new Set(s.firedEvents),
    escaped: [...(s.escaped ?? [])],
    ferried: s.ferried,
    raftTrip: s.raftTrip,
    away: s.away && { ...s.away },
    plans: s.plans,
    sky: s.sky,
    // saves from before casualties were counted start from none
    losses: s.losses ? structuredClone(s.losses) : noLosses(),
    // older saves kept this on the units still standing
    dealt: s.dealt ? { ...s.dealt } : Object.fromEntries(s.units.map((u) => [u.id, (u as { dealt?: number }).dealt ?? 0])),
  });
  // the ground the engineers changed
  restoreWorks(state, s.works);
}
