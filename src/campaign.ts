// Campaign progress, remembered in the browser when storage is available.

import { ruleList, type AdvancedRule } from './engine/rules';
import type { Scenario, Side, UnitSpec, WinReason } from './engine/types';
import { BATTLES } from './scenario/index';
import { getHistorical } from './ui/settings';

/** How a battle ended. Campaigns saved by older versions only know the winner. */
export interface BattleRecord {
  winner: Side;
  reason?: WinReason;
  /** The game's one-line account of the end, e.g. "Cemetery Hill has fallen." */
  detail?: string;
  turn?: number;
  /** Share of each army still standing, 0-1. */
  left?: Record<Side, number>;
}

export interface Campaign {
  /** The player's side, or null when the computer plays both. */
  side: Side | null;
  /** Results by battle id. The latest attempt counts. */
  results: Record<string, BattleRecord>;
  /** Every battle is fought until one army is destroyed. */
  annihilation: boolean;
  /** Every battle uses zones of control and flanking. */
  /** The advanced rules every battle of the campaign uses. */
  advanced: AdvancedRule[];
}

/** Campaign points for each battle. */
export const WIN_POINTS = 3;
export const LOSS_POINTS = 1;

const KEY = 'uncivil.campaign';
const other = (s: Side): Side => (s === 'union' ? 'confederate' : 'union');
const isSide = (s: unknown): s is Side => s === 'union' || s === 'confederate';
let campaign: Campaign | null = null;

try {
  campaign = load(JSON.parse(localStorage.getItem(KEY) ?? 'null'));
} catch {
  /* storage unavailable or damaged: no campaign */
}

function load(c: (Partial<Campaign> & { won?: Record<string, boolean> }) | null): Campaign | null {
  if (!c || !(c.side === null || isSide(c.side))) return null;
  const results: Record<string, BattleRecord> = {};
  for (const [id, r] of Object.entries(c.results ?? {})) if (isSide(r?.winner)) results[id] = r;
  // older versions saved only whether the player won
  if (c.side && !c.results) for (const [id, won] of Object.entries(c.won ?? {})) results[id] = { winner: won ? c.side : other(c.side) };
  return { side: c.side, results, annihilation: c.annihilation === true, advanced: ruleList(c.advanced) };
}

function save() {
  try {
    if (campaign) localStorage.setItem(KEY, JSON.stringify(campaign));
    else localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
}

export const getCampaign = (): Campaign | null => campaign;

/** The campaign as it is saved, for a save file. */
export const savedCampaign = (): unknown => (campaign ? JSON.parse(JSON.stringify(campaign)) : null);

/** Put in place a campaign from a save file, or none. Anything damaged is dropped, as when loading. */
export function replaceCampaign(saved: unknown) {
  try {
    campaign = load(saved as Parameters<typeof load>[0]);
  } catch {
    campaign = null;
  }
  save();
}

export function startCampaign(side: Side | null, annihilation: boolean, advanced: AdvancedRule[] = []) {
  campaign = { side, results: {}, annihilation, advanced };
  save();
}

export function endCampaign() {
  campaign = null;
  save();
}

export function recordBattle(id: string, result: BattleRecord) {
  if (!campaign) return;
  campaign.results[id] = result;
  save();
}

/** The next battle not yet fought, or null when they all have been. */
export const nextBattle = (c: Campaign): Scenario | null => BATTLES.find((b) => !c.results[b.id]) ?? null;

export const victories = (c: Campaign, side: Side): number => BATTLES.filter((b) => c.results[b.id]?.winner === side).length;

export const pointsFor = (r: BattleRecord, side: Side): number => (r.winner === side ? WIN_POINTS : LOSS_POINTS);

export interface Standing {
  points: Record<Side, number>;
  /** Average share of the army left after each battle, if every result has it. */
  left: Record<Side, number> | null;
  /** Ahead on points or, if level, with more of its army left. Null for a draw. */
  winner: Side | null;
  tieBroken: boolean;
}

export function standing(c: Campaign): Standing {
  const results = BATTLES.map((b) => c.results[b.id]).filter((r) => !!r);
  const points = { union: 0, confederate: 0 };
  const sum = { union: 0, confederate: 0 };
  for (const side of ['union', 'confederate'] as Side[])
    for (const r of results) {
      points[side] += pointsFor(r, side);
      sum[side] += r.left?.[side] ?? 0;
    }
  const n = results.length;
  const left = n && results.every((r) => r.left) ? { union: sum.union / n, confederate: sum.confederate / n } : null;
  const ahead = (v: Record<Side, number>): Side | null => (v.union > v.confederate ? 'union' : v.confederate > v.union ? 'confederate' : null);
  const onPoints = ahead(points);
  const winner = onPoints ?? (left && ahead(left));
  return { points, left, winner, tieBroken: !onPoints && !!winner };
}

/** The extra unit that a side brings to `battle` for winning the one before it. A historical replay has none. */
export function campaignEdge(c: Campaign, battle: Scenario): { side: Side; text: string; unit: UnitSpec } | null {
  const before = BATTLES[BATTLES.findIndex((b) => b.id === battle.id) - 1];
  const side = before && c.results[before.id]?.winner;
  if (!side || !battle.edge) return null;
  if (c.side ? c.side !== side : getHistorical()) return null;
  return { side, ...battle.edge[side] };
}
