// Every named army, corps, division and unit of the game, for the Units screen of the Intel menu: gathered from the
// orders of battle (command.ts) and the units of all battles, with what each was made up of and where it fought.

import type { Scenario, Side, UnitSpec } from '../engine/types';
import { lineageOf } from '../engine/veterans';
import { COMMANDS, everyUnit, type Command } from './command';
import { BATTLES } from './index';
import { menOf } from './men';

/** From the largest to the smallest, as the select box lists them. */
export const LEVELS = ['Armies', 'Corps', 'Divisions', 'Brigades', 'Battalions', 'Regiments', 'Batteries', 'Fleets and ships', 'Others'] as const;
export type Level = (typeof LEVELS)[number];

/** A formation in one battle. */
export interface Outing {
  battle: Scenario;
  /** As the battle spells it. */
  leader: string;
  /** What it brought to the battle, by id. */
  units: UnitSpec[];
}

export interface Formation {
  key: string;
  side: Side;
  level: Level;
  /** As its own superior would call it: "1st Division". */
  name: string;
  /** With enough around it to tell it from others: "1st Division, II Corps". */
  full: string;
  /** The army it was first in. */
  army: string;
  outings: Outing[];
  under: Formation[];
  /** A single unit of the game. */
  unit: UnitSpec | null;
}

const NUMBERS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth', 'Thirteenth', 'Fourteenth', 'Fifteenth', 'Sixteenth', 'Seventeenth'];
const ROMAN: Record<string, number> = { I: 1, V: 5, X: 10, L: 50 };
const roman = (n: number) => ([[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']] as const).reduce((out, [v, r]) => { while (n >= v) { out += r; n -= v; } return out; }, '');

const FLEET = /\b(Squadron|Fleet|Flotilla|Navy|Monitors|Timberclads|Cottonclads|Relief Expedition)\b/;
const SHIPS: UnitSpec['type'][] = ['gunboat', 'ironclad'];
const REGIMENT = /\b(Regiment|Cavalry|Infantry|Zouaves|Heavy Artillery|Highlanders|Roundheads)\b/;

function levelOfCommand(c: Command): Level {
  if (FLEET.test(c.name)) return 'Fleets and ships';
  if (c.name.startsWith('Army of')) return 'Armies';
  if (/^\S+ Brigade\b/.test(c.name)) return 'Brigades';
  if (/ Corps\b/.test(c.name) && !/Division|Army/.test(c.name)) return 'Corps';
  if (/\bDivision$|\bDivision,/.test(c.name) && c.stars < 4) return 'Divisions';
  if (/\bBrigade$/.test(c.name)) return 'Brigades';
  return (['Brigades', 'Divisions', 'Corps', 'Armies'] as const)[c.stars - 1];
}

export function levelOfUnit(u: Pick<UnitSpec, 'type' | 'name'>): Level {
  if (SHIPS.includes(u.type)) return 'Fleets and ships';
  if (['civilian', 'wagon', 'ambulance', 'ordnance', 'signal'].includes(u.type)) return 'Others';
  // the commander in brackets says nothing about the unit
  const name = u.name.replace(/\s*\([^)]*\)\s*$/, '');
  if (/Battalion/.test(name)) return 'Battalions';
  if (['artillery', 'horse', 'mortar'].includes(u.type)) return 'Batteries';
  if (/Division/.test(name)) return /Brigade/.test(name) ? 'Brigades' : 'Divisions';
  if (/Brigade/.test(name)) return 'Brigades';
  if (/^\d+(st|nd|rd|th)\b/.test(name) || (REGIMENT.test(name) && /\d/.test(name))) return 'Regiments';
  if (u.type === 'engineer' || u.type === 'sharpshooter') return 'Others';
  return 'Brigades';
}

/** "1st Division", "First Corps", "Artillery": a name that many have, and that needs its superior's after it. */
const COMMON = /^((\d+(st|nd|rd|th)|First|Second|Third|Fourth|Fifth|Sixth|[IVXL]+) (Cavalry )?(Division|Brigade)|Artillery|Cavalry|Cavalry (Corps|Division|Brigade)|(Left|Right) [Ww]ing|Center|Infantry Division|Provisional Division|Reserves?|Reserve Corps|Militia|Unattached|Forts|The garrison|Artillery Reserve|Ambulances|Signal Station)$/;
const bare = (name: string) => name.replace(/\s*\([^)]*\)\s*$/, '');

/** One name for a numbered corps, however a battle spells it: numerals for the Union's, words for the Confederates'. Null for any other. */
export function corpsName(name: string, side: Side): string | null {
  const n = / Corps\b/.test(name) ? numberOf(name) : null;
  return !n || !/^\S+ Corps(, .*)?$/.test(name) ? null : `${side === 'union' ? roman(n) : NUMBERS[n - 1]} Corps`;
}

/** What tells one corps from another. The Union gave each number once, whatever army the corps was lent to, but for the first year or so, when three armies each had their own I, II and III Corps, and the IV Corps of the Potomac, whose number went to another army in 1863. */
function corpsId(name: string, side: Side, army: string): string {
  const known = corpsName(name, side);
  if (!known) return `${army}:${name}`;
  if (side === 'confederate') return `${army}:${known}`;
  const n = numberOf(known)!;
  const own = !/Army of the Potomac/.test(name) && ((n <= 3 && ['Army of Virginia', 'Army of the Ohio'].includes(army)) || (n === 4 && army === 'Army of the Potomac'));
  return own ? `${army}:${known}` : known;
}

/** Names that more than one had: the battles of each of the others. Any battle that is not here means the first. */
const NAMESAKES: Record<string, string[][]> = {
  // Bushrod Johnson's in Virginia, Edward Johnson's in Virginia, Edward Johnson's in Tennessee, and first Bushrod's at Fort Donelson
  "confederate:Johnson's Division": [['crater-1864', 'sailors-creek-1865', 'appomattox-1865'], ['williamsport-1863', 'wilderness-1864', 'spotsylvania-1864'], ['franklin-1864', 'nashville-1864']],
  "confederate:Clark's Division": [['shiloh-1862']],
  "confederate:Smith's Division": [['vicksburg-1863']],
  "confederate:Scott's Brigade": [['kennesaw-1864']],
  "confederate:Jones's Brigade": [['brandy-station-1863']],
  "confederate:Anderson's Division": [['perryville-1862']],
  "confederate:Walker's Division": [['sailors-creek-1865', 'appomattox-1865']],
  "union:Rice's Brigade": [['atlanta-1864']],
  // Jackson's in 1862, and Early's
  'confederate:Army of the Valley': [['winchester-1862']],
  // Hooker's Jerseymen of the III Corps, and Kearny's old brigade of the VI
  'union:New Jersey Brigade': [['seven-pines-1862']],
  // Hood's in Virginia, and Granbury's in Cleburne's division
  'confederate:Texas Brigade': [['chattanooga-1863']],
  // the Old Brigade of the VI Corps, and Stannard's nine-month men
  'union:Vermont Brigade': [['gettysburg-1863']],
  'union:U.S. Regulars': [['gettysburg-1863'], ['chickamauga-1863']],
  'confederate:15th Arkansas': [['port-hudson-1863']],
  'confederate:River Batteries': [['port-hudson-1863']],
  'confederate:Guns of the Land Face': [['fort-fisher-1865']],
  'confederate:Guns of the Sea Face': [['fort-fisher-1865']],
};
/** "#1" and so on for the others of a name, and nothing for the first. */
const which = (name: string, battle: string): string => {
  const i = NAMESAKES[name]?.findIndex((l) => l.includes(battle)) ?? -1;
  return i < 0 ? '' : `#${i + 1}`;
};
/** The same unit under a longer name in one battle. */
const ALSO: Record<string, string> = { "Barlow's Irish Brigade": 'Irish Brigade' };
/** "Couch's 1st Brigade", "Couch's Guns": known by its division, which may be another one under the same general later. */
const OF_DIVISION = /'s (\d+(st|nd|rd|th) Brigade|Guns|Artillery)$/;

let all: Formation[] | null = null;

/** Every formation, each once, however many battles it fought in. */
export function formations(): Formation[] {
  if (all) return all;
  const byKey = new Map<string, Formation>();
  const add = (parent: Formation | null, side: Side, level: Level, spelled: string, id: string, army: string, outing: Outing, unit: UnitSpec | null) => {
    const name = (level === 'Corps' && corpsName(spelled, side)) || spelled;
    // a corps or a named brigade is itself in whatever it serves; a "1st Division" only under its own corps
    const key = (COMMON.test(bare(name)) || OF_DIVISION.test(name)) && parent ? `${parent.key} > ${id}` : level === 'Corps' ? `${side}:${corpsId(id, side, army)}` : `${side}:${id}${which(`${side}:${id}`, outing.battle.id)}`;
    let f = byKey.get(key);
    // a division in one battle can be a single unit in another
    if (f && !unit) f.unit = null;
    if (!f) {
      const full = COMMON.test(bare(name)) && parent ? `${name}, ${parent.level === 'Armies' || !COMMON.test(parent.name) ? parent.name : parent.full}` : name;
      byKey.set(key, (f = { key, side, level, name, full, army, outings: [], under: [], unit }));
    }
    if (parent && parent !== f && !parent.under.includes(f)) parent.under.push(f);
    const same = f.outings.find((o) => o.battle === outing.battle);
    if (!same) f.outings.push(outing);
    // two halves of one division, or a battle with two of one name
    else for (const u of outing.units) if (!same.units.includes(u)) same.units.push(u);
    return f;
  };
  for (const battle of BATTLES) {
    if (battle.tutorial) continue;
    const specs = new Map([...battle.units, ...battle.reinforcements.flatMap((r) => r.units)].map((u) => [u.id, u]));
    const left = new Set(specs.keys());
    const addUnit = (parent: Formation | null, u: UnitSpec, army: string) => {
      left.delete(u.id);
      // a famous brigade under another commander is still the same; a "2nd Brigade" is known only with its commander
      // a brigade that a battle calls by its division's name, "Johnson's Division (Witcher)", keeps its commander's too
      const part = !!parent && bare(u.name) === parent.name;
      const name = ALSO[bare(u.name)] ?? (lineageOf(u) && !part ? bare(u.name) : u.name);
      const level = levelOfUnit(u);
      add(parent, u.side, part && level === 'Divisions' ? 'Brigades' : level, name, part ? `${parent.key} > ${u.name}` : name, army, { battle, leader: u.leader, units: [u] }, u);
    };
    const walk = (list: Command[], parent: Formation | null, army: string) => {
      for (const c of list) {
        const units = everyUnit(c).flatMap((id) => specs.get(id) ?? []);
        if (!units.length) continue;
        const within = parent ? army : c.name;
        // a regiment by itself needs no command of the same name over it
        const own = units.length === 1 && !c.under.length && units[0].name === c.name;
        if (own) {
          addUnit(parent, units[0], within);
          continue;
        }
        const f = add(parent, units[0].side, levelOfCommand(c), c.name, c.name, within, { battle, leader: c.leader, units }, null);
        for (const id of c.units) if (specs.has(id)) addUnit(f, specs.get(id)!, within);
        walk(c.under, f, within);
      }
    };
    walk(COMMANDS[battle.id] ?? [], null, '');
    for (const id of left) addUnit(null, specs.get(id)!, '');
  }
  all = [...byKey.values()];
  const place = (f: Formation) => LEVELS.indexOf(f.level);
  for (const f of all) f.under.sort((a, b) => place(a) - place(b) || inOrder(a.name, b.name));
  return all;
}

/** The number that a name begins with, in any spelling, or null: 11 for "XI Corps", "Eleventh Corps" and "11th Division". */
export function numberOf(name: string): number | null {
  if (/^\S+ and /.test(name)) return null; // "First and Second Divisions"
  const word = name.split(/[\s,]/)[0];
  if (/^\d+/.test(word)) return parseInt(word, 10);
  const n = NUMBERS.indexOf(word);
  if (n >= 0) return n + 1;
  if (!/^[IVXL]+$/.test(word)) return null;
  return [...word].reduce((sum, ch, i) => sum + (ROMAN[ch] < (ROMAN[word[i + 1]] ?? 0) ? -ROMAN[ch] : ROMAN[ch]), 0);
}

/** Those with a number first, by number, and then the rest by name. */
export const inOrder = (a: string, b: string): number => (numberOf(a) ?? 999) - (numberOf(b) ?? 999) || a.localeCompare(b, 'en', { numeric: true });

/** All of one level, for the first list. */
export const ofLevel = (level: Level, side: Side | null): Formation[] =>
  formations()
    .filter((f) => f.level === level && (!side || f.side === side))
    .sort((a, b) => inOrder(a.full, b.full) || a.side.localeCompare(b.side) || a.army.localeCompare(b.army));

/** What it was made up of, one step down: a corps' divisions, or its brigades where a battle has no divisions. */
export const below = (f: Formation): Formation[] => f.under;

export interface Strength {
  battle: Scenario;
  men: number;
  /** Of so many units there is a number. */
  known: number;
  of: number;
}

/** How many men it had, in the battle where the most of its units have a number, and of those where it was largest. */
export function strengthOf(f: Formation): Strength | null {
  let best: Strength | null = null;
  for (const { battle, units } of f.outings) {
    const fighting = units.filter((u) => levelOfUnit(u) !== 'Others');
    const counts = fighting.flatMap((u) => menOf(battle.id, u)?.men ?? []);
    if (!counts.length) continue;
    const s = { battle, men: counts.reduce((a, b) => a + b, 0), known: counts.length, of: fighting.length };
    if (!best || s.known / s.of > best.known / best.of || (s.known / s.of === best.known / best.of && s.men > best.men)) best = s;
  }
  return best;
}

/** Its commanders, in the order of the battles, each once. */
export const leadersOf = (f: Formation): { name: string; battle: Scenario }[] => f.outings.flatMap((o, i) => (f.outings.findIndex((p) => p.leader === o.leader) === i ? [{ name: o.leader, battle: o.battle }] : []));
