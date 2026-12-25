// The tables and the numbers of RULES.md, made from the code. rulebook.test.ts compares the two.

import { BAYONET, VOLLEYS } from '../src/engine/ammo';
import { ATTACK_BONUS, BONUS_EFFECT, BONUSES, DEFEND_BONUS, PROMOTION_BONUS } from '../src/engine/bonus';
import { AID_SHARE, AID_STRENGTH, BASE_DAMAGE, BLAST_DAMAGE, BLAST_EDGE_DAMAGE, BLAST_REACH, CAPTURE_POINTS, DAMAGE_SCALE, MINE_CHANCE, MINE_DAMAGE, MORTAR_RANGE, NIGHT_CUT, PLUNGING, SIMULTANEOUS_FIRE, TERRAIN, trapped, UNIT_STATS } from '../src/engine/data';
import { DIFFICULTIES, difficultyName, HITS } from '../src/engine/difficulty';
import { CONTACT } from '../src/engine/march';
import { PICKETS_SEE, RIDERS_SEE } from '../src/engine/plans';
import { DRIFT, FLANK_BONUS, FLANK_MAX, RAM_BONUS, SIGNAL_REACH, SPOTTED_BONUS, STUN_LEAST } from '../src/engine/rules';
import type { Scenario, Side, Terrain, UnitType } from '../src/engine/types';
import { MAX_STARS, STAR_DAMAGE, VETERAN_BONUS, VETERAN_COVER, VETERAN_REPLY } from '../src/engine/veterans';
import { LOSS_POINTS, MERIT_MAX, MIN_READY, PROMOTED_AT, WEAR, WIN_POINTS } from '../src/campaign';
import { CHANGE, NEXT, WEATHER, WEATHERS } from '../src/engine/weather';
import { STATIONS, withClimate } from '../src/scenario/climate';
import { outlookOf } from '../src/scenario/conditions';
import { BATTLES } from '../src/scenario/index';
import { turnsInWords } from '../src/scenario/nights';
import { everyone } from '../src/scenario/people';

const TYPES = Object.keys(UNIT_STATS) as UnitType[];
const pct = (n: number) => `${Math.round(n * 100)}%`;
const table = (rows: (string | number)[][]): string => rows.flatMap((r, i) => [`| ${r.join(' | ')} |`, ...(i ? [] : [`|${' --- |'.repeat(r.length)}`])]).join('\n');
const label = (t: UnitType) => UNIT_STATS[t].label;

function units(): string {
  const reach = (t: UnitType) => {
    const { minRange, maxRange } = UNIT_STATS[t];
    return maxRange < minRange ? '–' : minRange === maxRange ? minRange : `${minRange}–${maxRange}`;
  };
  return table([
    ['Unit', 'Move', 'Range', 'Moves and attacks', 'Fires back', 'Takes objectives', 'Volleys'],
    ...TYPES.map((t) => {
      const s = UNIT_STATS[t];
      const armed = s.maxRange >= s.minRange;
      return [s.label, s.move, reach(t), !armed ? '–' : s.indirect ? 'no' : 'yes', !armed ? '–' : s.indirect ? 'no' : 'yes', s.canCapture ? 'yes' : 'no', VOLLEYS[t] ?? '–'];
    }),
  ]);
}

/** Short headings, for a table fifteen columns wide. */
const SHORT: Record<UnitType, string> = {
  infantry: 'Inf', cavalry: 'Cav', dismounted: 'Dis', artillery: 'Art', horse: 'HA', mortar: 'Mor', sharpshooter: 'SS', civilian: 'Civ', wagon: 'Wag', engineer: 'Eng', signal: 'Sig', ambulance: 'Amb', ordnance: 'Ord', ironclad: 'Iron', gunboat: 'Gun',
};

/** How far above or below the average of all attackers a hit on a unit is, to be marked good or poor against it. */
const MARKED = 0.2;

function damage(): string {
  const armed = TYPES.filter((a) => TYPES.some((d) => BASE_DAMAGE[a][d] > 0));
  const mark = (a: UnitType, d: UnitType) => {
    const average = armed.reduce((sum, t) => sum + BASE_DAMAGE[t][d], 0) / armed.length;
    const share = BASE_DAMAGE[a][d] / average;
    return share >= 1 + MARKED ? '🟢+' : share <= 1 - MARKED ? '🔴-' : '';
  };
  return table([['Attacker', ...TYPES.map((t) => SHORT[t])], ...armed.map((a) => [`${label(a)} (${SHORT[a]})`, ...TYPES.map((d) => `${BASE_DAMAGE[a][d]}${mark(a, d)}`)])]);
}

function terrain(): string {
  const kinds = Object.keys(TERRAIN) as Terrain[];
  const costs = (t: UnitType) => kinds.map((k) => (isFinite(TERRAIN[k].cost[t]) ? String(TERRAIN[k].cost[t]) : '–'));
  // units that move alike share a column
  const groups = new Map<string, UnitType[]>();
  for (const t of TYPES) groups.set(costs(t).join(), [...(groups.get(costs(t).join()) ?? []), t]);
  const columns = [...groups.values()];
  return table([['Terrain', 'Cover', ...columns.map((c) => c.map((t) => SHORT[t]).join(', '))], ...kinds.map((k, i) => [TERRAIN[k].label, TERRAIN[k].trap ? `-${'💀'.repeat(TERRAIN[k].trap)}` : '★'.repeat(TERRAIN[k].defense) || '–', ...columns.map((c) => costs(c[0])[i])])]);
}

function commanders(): string {
  const people = new Map(everyone().map((p) => [p.character.id, p.character]));
  return table([
    ['Commander', 'Side', 'Known for', 'Their units', 'Stand firm'],
    ...Object.entries(BONUSES).map(([id, b]) => [people.get(id)?.name ?? id, people.get(id)?.side === 'union' ? 'Union' : 'Confederate', b.name, BONUS_EFFECT[b.kind], b.firm ? 'yes' : '–']),
  ]);
}

const difficulty = (): string => table([['Level', "The computer's hits", "The player's hits"], ...DIFFICULTIES.map((d) => [difficultyName(d), pct(HITS[d].dealt), pct(HITS[d].taken)])]);

const NAME: Record<Side, string> = { union: 'Union', confederate: 'Confederates' };

/** How else a battle can be won than by breaking the enemy, and what is peculiar to it. */
function goals(b: Scenario): string {
  const out: string[] = [];
  for (const side of ['union', 'confederate'] as const) {
    const takes = b.objectives.filter((o) => o.capturedBy === side && o.owner !== side).map((o) => o.name);
    if (takes.length) out.push(`${NAME[side]}: ${b.needsAll?.includes(side) ? `hold ${takes.join(' and ')}` : `take ${takes.join(' or ')}`}`);
  }
  if (b.exit) out.push(`${NAME[b.exit.side]}: get ${b.exit.need} ${b.exit.units ? `of ${b.exit.units.length} ` : ''}units off the map (${b.exit.what})`);
  if (b.protect) out.push(`${NAME[b.protect.side]}: lose fewer than ${b.protect.lose} ${b.protect.wagons ? 'wagons' : 'civilians'}`);
  if (b.flagship) out.push(`${NAME[b.flagship.side]}: keep ${b.flagship.name}`);
  if (b.barracks) out.push(`${NAME[b.barracks.side]}: keep fewer than ${b.barracks.lose} fires burning`);
  if (b.contest) out.push(`Both: hold ${b.contest.name} at the end`);
  return out.join('; ') || 'Break the enemy army';
}

const battles = (): string =>
  table([
    ['Battle', 'First', 'Turns', 'Time runs out', 'Union breaks below', 'Confederates break below', 'Goals'],
    ...BATTLES.map((b) => [b.title, b.firstSide === 'union' ? 'U' : 'C', b.turnLimit, b.contest ? 'whoever holds it' : NAME[b.turnLimitWinner], pct(b.routThreshold.union || 0).replace(/^0%$/, 'never'), pct(b.routThreshold.confederate || 0).replace(/^0%$/, 'never'), goals(b)]),
  ]);

function conditions(): string {
  const rows: string[][] = [];
  for (const b of BATTLES) {
    const says: string[] = [];
    if (b.dark) says.push(b.dark.dusk ? `Dusk until turn ${b.dark.until}: fire from more than 1 tile away does ${pct(b.dark.cut)} less` : `${b.dark.fog ? 'Fog' : 'Dark'} until turn ${b.dark.until}: fire from more than 1 tile away does ${pct(b.dark.cut)} less`);
    if (b.nights) says.push(`Night on ${turnsInWords(b.nights)}: fire from more than 1 tile away does ${pct(NIGHT_CUT)} less`);
    if (b.storm) says.push(`Rain from turn ${b.storm.from}: return fire, and fire from more than 1 tile away, does ${pct(b.storm.cut)} less`);
    if (b.rocks) says.push(`${b.rocks.units.length} ${b.units.find((u) => u.id === b.rocks!.units[0])!.side === 'union' ? 'Union' : 'Confederate'} units are out of cartridges on turns ${b.rocks.from} to ${b.rocks.until} and throw rocks: they fight only what is beside them, for ${pct(1 - BAYONET)} less`);
    if (b.leaderless) {
      const { side, people, from, until } = b.leaderless;
      says.push(`Nobody commands the ${side === 'union' ? 'Union' : 'Confederates'} on ${turnsInWords(Array.from({ length: until - from + 1 }, (_, i) => from + i))}: every unit of theirs goes 1 tile less, but at least 1, and ${people.map((id) => b.characters.find((c) => c.id === id)!.name).join(' and ')} give no advantage`);
    }
    if (b.allDig) says.push(`From turn ${b.allDig} infantry of both sides can dig earthworks where it stands, as engineers do`);
    if (b.hitched) says.push(`${b.hitched.units.map((id) => b.units.find((u) => u.id === id)!.name).join(' and ')} cannot fire on ${turnsInWords(Array.from({ length: b.hitched.until - b.hitched.from + 1 }, (_, i) => b.hitched!.from + i))}`);
    if (b.cannonade) says.push(`A great cannonade on ${turnsInWords(Array.from({ length: b.cannonade.until - b.cannonade.from + 1 }, (_, i) => b.cannonade!.from + i))}: ${b.cannonade.side === 'union' ? 'Union' : 'Confederate'} artillery and horse artillery reaches 1 tile farther, and every hit stuns`);
    for (const c of b.charges ?? []) says.push(`A bayonet charge on ${turnsInWords(Array.from({ length: c.until - c.from + 1 }, (_, i) => c.from + i))}, by ${c.units.map((id) => [...b.units, ...b.reinforcements.flatMap((r) => r.units)].find((u) => u.id === id)!.name).join(' and ')}: 1 tile farther, ${pct(c.more)} more damage to the next tile, and no return fire from there`);
    if (b.barracks?.rain) says.push(`The rain on turn ${b.barracks.rain} puts out the fires in the barracks`);
    if (b.skies) says.push(`The weather is settled: ${Object.entries(b.skies).map(([turn, w]) => `${WEATHER[w].name.toLowerCase()} on turn ${turn}`).join(', ')}`);
    if (b.upstream) says.push(`Current: a step ${b.upstream} costs ships 1 more`);
    if (b.raft) says.push(`A ferry takes ${b.raft.carries} unit${b.raft.carries > 1 ? 's' : ''} over, and is back ${b.raft.every} turns later`);
    if (b.falls) says.push(`The river falls on turn ${b.falls.turn}: ${b.falls.tiles.length} tiles of it become a ford`);
    if (b.torpedoes) says.push(`The ${NAME[b.torpedoes]} laid the torpedoes`);
    if (b.powder) says.push(`The guns of the ${NAME[b.powder.side]} have powder for ${b.powder.shots} shots between them`);
    if (b.blindFire) says.push(`${b.blindFire.units.length} ships can fire over the hill, ${b.blindFire.range} tiles far, for ${pct(b.blindFire.cut)} less`);
    if (b.dryWoods) says.push('The woods are dry, and can catch fire');
    for (const side of b.needsAll ?? []) says.push(`The ${NAME[side]} ${side === 'union' ? 'has' : 'have'} to hold all their places at once`);
    if (b.naval) says.push('A battle of ships: ships count toward when a side breaks');
    if (b.noRoutWhileWaiting?.length) says.push(`${b.noRoutWhileWaiting.length > 1 ? 'Neither side can' : `The ${NAME[b.noRoutWhileWaiting[0]]} cannot`} break while reinforcements are still to come`);
    if (says.length) rows.push([b.title, says.join('. ')]);
  }
  return table([['Battle', 'What is different'], ...rows]);
}

/** By the heading each stands under in RULES.md. */
const kinds = (): string =>
  table([
    ['Weather', 'Wet powder', 'Hard to see', 'Can turn into'],
    ...WEATHERS.map((w) => [WEATHER[w].name, WEATHER[w].wet ? `-${pct(WEATHER[w].wet)}` : '', WEATHER[w].haze ? `-${pct(WEATHER[w].haze)}` : '', NEXT[w].map((n) => WEATHER[n].name.toLowerCase()).join(', ')]),
  ]);

const weather = (): string =>
  table([
    ['Battle', 'Near', ...WEATHERS.map((w) => WEATHER[w].name)],
    ...BATTLES.map((b) => {
      const odds = outlookOf(b);
      // a chance under half a percent is not none
      const say = (x: number) => (x > 0 && x < 0.005 ? '<1%' : pct(x));
      return [b.title, withClimate(b).climate!.city, ...WEATHERS.map((w) => say(odds.find((o) => o.weather === w)!.chance))];
    }),
  ]);

export const TABLES: Record<string, () => string> = { 'The units': units, 'Damage table': damage, 'Terrain table': terrain, 'Famous commanders': commanders, Difficulty: difficulty, 'The battles': battles, 'Conditions of single battles': conditions, Weather: kinds, 'Weather of the battles': weather };

/** Every number in the text that is a constant in the code, in the words it has there. */
export const FACTS: string[] = [
  `Each round there is a ${pct(CHANGE)} chance for each change that the table allows`,
  `near one of the ${Object.keys(STATIONS).length} cities that the weather of the battles is taken from`,
  `at least ${pct(MARKED)} more than the average`,
  `(base + luck) × ${DAMAGE_SCALE}`,
  `fires back with ${pct(SIMULTANEOUS_FIRE)} of the health it had before the hit`,
  `takes at least ${pct(STUN_LEAST)} of the health the target had left can stun`,
  `Mortars ignore ${PLUNGING} stars of cover`,
  `is hit ${pct(trapped('crater'))} harder by anyone who is not in one too, among spiked logs ${pct(trapped('spikes'))}, and in stumps and wire ${pct(trapped('wire'))}`,
  `Guns hit a target ${pct(SPOTTED_BONUS - 1)} harder if it is within ${SIGNAL_REACH} tiles of a friendly`,
  `An objective has ${CAPTURE_POINTS} capture points`,
  `with nobody on it, it gets back ${DRIFT}`,
  `halts if an enemy that can fight comes within ${CONTACT} tiles`,
  `move no further with one within ${CONTACT} tiles`,
  `+${pct(ATTACK_BONUS - 1)} damage dealt, -${pct(1 - DEFEND_BONUS)} damage taken`,
  `gives back up to ${AID_STRENGTH / 10} health`,
  `its supplies can give back ${pct(AID_SHARE)} of the health its army has brought to the field so far`,
  `Whoever stands on the mine loses ${BLAST_DAMAGE / 10} health, whoever is beside it ${BLAST_EDGE_DAMAGE / 10}`,
  `enemies within ${BLAST_REACH} tiles are stunned`,
  `1 chance in ${Math.round(1 / MINE_CHANCE)} of striking a torpedo, which costs it ${MINE_DAMAGE / 10} health`,
  `A ram hits ${RAM_BONUS} times as hard`,
  `Mortar boats fire ${MORTAR_RANGE.min} to ${MORTAR_RANGE.max} tiles`,
  `adds ${pct(FLANK_BONUS)} to the damage, up to ${pct(FLANK_BONUS * FLANK_MAX)}`,
  `for ${pct(BAYONET)} of the usual damage`,
  `Cavalry sees ${RIDERS_SEE} tiles, Signal Corps on a hill or in a fort ${SIGNAL_REACH}, any other unit ${PICKETS_SEE}`,
  `after taking ${STAR_DAMAGE / 10} health off the enemy, up to ${MAX_STARS} stars`,
  `★ it deals ${pct(VETERAN_BONUS)} more damage`,
  `★★ it also fires back ${pct(VETERAN_REPLY)} harder`,
  `★★★ it also takes ${pct(VETERAN_COVER)} less damage`,
  `${pct(WEAR)} of what an army lost`,
  `never below ${pct(MIN_READY)}`,
  `from -${MERIT_MAX} to ${MERIT_MAX}`,
  `At ${PROMOTED_AT} a general is promoted, and their units deal ${pct(PROMOTION_BONUS - 1)} more damage`,
  `At -${PROMOTED_AT} a general is relieved`,
  `A win is worth ${WIN_POINTS} points and a defeat ${LOSS_POINTS}`,
];
