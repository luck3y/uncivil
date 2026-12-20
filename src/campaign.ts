// Campaign progress, remembered in the browser when storage is available.

import type { Scenario, Side, UnitSpec } from './engine/types';
import { BATTLES } from './scenario/index';

export interface Campaign {
  side: Side;
  /** Battle id to whether the player won it. The latest attempt counts. */
  won: Record<string, boolean>;
  /** Every battle is fought until one army is destroyed. */
  annihilation: boolean;
}

const KEY = 'uncivil.campaign';
let campaign: Campaign | null = null;

try {
  const c = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Campaign | null;
  if (c && (c.side === 'union' || c.side === 'confederate') && c.won && typeof c.won === 'object') campaign = { side: c.side, won: { ...c.won }, annihilation: c.annihilation === true };
} catch {
  /* storage unavailable or damaged: no campaign */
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

export function startCampaign(side: Side, annihilation: boolean) {
  campaign = { side, won: {}, annihilation };
  save();
}

export function endCampaign() {
  campaign = null;
  save();
}

export function recordBattle(id: string, won: boolean) {
  if (!campaign) return;
  campaign.won[id] = won;
  save();
}

/** The next battle not yet fought, or null when they all have been. */
export const nextBattle = (c: Campaign): Scenario | null => BATTLES.find((b) => !(b.id in c.won)) ?? null;

export const victories = (c: Campaign): number => BATTLES.filter((b) => c.won[b.id]).length;

/** The extra unit a side brings to `battle` for winning the one before it. */
export function campaignEdge(c: Campaign, battle: Scenario): { text: string; unit: UnitSpec } | null {
  const before = BATTLES[BATTLES.findIndex((b) => b.id === battle.id) - 1];
  return before && c.won[before.id] ? (battle.edge?.[c.side] ?? null) : null;
}
