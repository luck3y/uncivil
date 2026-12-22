// Engineers' work: laying bridges, burning them, and digging earthworks.
// Each is a turn's work for engineers who have not moved, on a tile next to them
// (or, for earthworks, the tile they stand on). The changes are kept in
// state.works, so a saved battle can put them back on the map.

import { crabAlive } from './crab';
import { inBounds, key, neighbors, terrainAt, unitAt } from './rules';
import type { GameState, Point, Terrain, Unit, Work } from './types';

export type WorkKind = 'bridge' | 'burn' | 'dig';

/** Water a bridge can be laid over. */
const BRIDGEABLE: Terrain[] = ['river', 'water'];
/** Open ground, trees or a road that earthworks can be dug across. */
const DIGGABLE: Terrain[] = ['plain', 'woods', 'road'];

export const WORK_LABEL: Record<WorkKind, string> = { bridge: 'Lay bridge', burn: 'Burn bridge', dig: 'Dig in' };

export const WORK_HELP: Record<WorkKind, string> = {
  bridge: 'Lay a pontoon bridge on the creek or deep water next to the engineers. Anyone can cross it from next turn. Wide water takes a bridge a tile at a time.',
  burn: 'Burn the bridge next to the engineers, so no one can cross there. It cannot have anyone on it.',
  dig: 'Dig earthworks here or next door, in fields, woods or across a road: 3 stars of cover, like a sunken road. Friends can be standing there.',
};

/** Whether this unit can work this turn from `from`: engineers who have not moved and stay put. */
export function canWorkFrom(state: GameState, u: Unit, from: Point): boolean {
  return u.type === 'engineer' && !u.moved && !u.acted && from.x === u.x && from.y === u.y && !crabAlive(state);
}

/** The tiles this unit could do this kind of work on from `from`. */
export function workTiles(state: GameState, u: Unit, from: Point, kind: WorkKind): Point[] {
  if (!canWorkFrom(state, u, from)) return [];
  const around = neighbors(state, from.x, from.y);
  if (kind === 'bridge') {
    // from dry land or a bridge, out over the water
    return around.filter((p) => BRIDGEABLE.includes(terrainAt(state, p.x, p.y)) && !unitAt(state, p.x, p.y));
  }
  if (kind === 'burn') return around.filter((p) => terrainAt(state, p.x, p.y) === 'bridge' && !unitAt(state, p.x, p.y));
  return [from, ...around].filter((p) => {
    const other = unitAt(state, p.x, p.y);
    return DIGGABLE.includes(terrainAt(state, p.x, p.y)) && (!other || other.side === u.side);
  });
}

/** Every kind of work the unit could do from `from`, with its tiles. */
export function workOptions(state: GameState, u: Unit, from: Point): { kind: WorkKind; tiles: Point[] }[] {
  return (['bridge', 'burn', 'dig'] as WorkKind[]).map((kind) => ({ kind, tiles: workTiles(state, u, from, kind) })).filter((o) => o.tiles.length);
}

/** What a burned bridge leaves: deep water if it was laid on it or stands in it, else a creek. */
function underBridge(state: GameState, at: Point): Terrain {
  const laid = state.works?.filter((w) => w.x === at.x && w.y === at.y && w.terrain === 'bridge').pop();
  if (laid) return laid.was;
  const wide = neighbors(state, at.x, at.y).filter((p) => terrainAt(state, p.x, p.y) === 'water').length;
  return wide ? 'water' : 'river';
}

/** Change one tile. The terrain grid is replaced, not changed in place, so anything cached by it is worked out again. */
export function setTerrain(state: GameState, at: Point, t: Terrain): void {
  state.terrain = state.terrain.map((row, y) => (y === at.y ? row.map((c, x) => (x === at.x ? t : c)) : row));
}

/** Do the work, if it can be done. Returns the change, or null. */
export function doWork(state: GameState, u: Unit, kind: WorkKind, at: Point): Work | null {
  if (!inBounds(state, at.x, at.y) || !workTiles(state, u, { x: u.x, y: u.y }, kind).some((p) => p.x === at.x && p.y === at.y)) return null;
  const was = terrainAt(state, at.x, at.y);
  const work: Work =
    kind === 'bridge'
      ? { x: at.x, y: at.y, terrain: 'bridge', was, eastWest: at.y === u.y }
      : kind === 'burn'
        ? { x: at.x, y: at.y, terrain: underBridge(state, at), was }
        : { x: at.x, y: at.y, terrain: 'works', was };
  setTerrain(state, at, work.terrain);
  (state.works ??= []).push(work);
  u.acted = true;
  u.moved = true;
  state.log.push(
    kind === 'bridge' ? `${u.name} lays a bridge.` : kind === 'burn' ? `${u.name} burns the bridge!` : `${u.name} digs earthworks.`,
  );
  return work;
}

/** Put saved work back on a freshly made map. */
export function restoreWorks(state: GameState, works: Work[] | undefined): void {
  state.works = works?.map((w) => ({ ...w })) ?? [];
  for (const w of state.works) setTerrain(state, w, w.terrain);
}

/** Whether a bridge here was laid in the battle, and which way it runs. */
export function laidBridge(state: GameState, x: number, y: number): Work | undefined {
  return state.works?.filter((w) => w.x === x && w.y === y).pop()?.terrain === 'bridge'
    ? state.works!.filter((w) => w.x === x && w.y === y).pop()
    : undefined;
}

/** A short stamp of the changes so far, so a picture of the map can be redrawn when it changes. */
export const worksStamp = (state: GameState): string => (state.works?.length ? `-w${state.works.length}` : '');

/** Keys of tiles changed in the battle. */
export const workedTiles = (state: GameState): Set<string> => new Set((state.works ?? []).map((w) => key(w.x, w.y)));
