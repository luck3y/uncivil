// An army on the day of a battle, laid out for the Units screen: a lane for each corps, its divisions in it, and their
// brigades beside them. Only the arrangement is here; src/ui/armyView.ts draws it.

import { menOf } from './men';
import { aloneIn, formations, levelOfUnit, type Day, type Formation, type Post } from './orderOfBattle';

export interface Group {
  /** The division, or null for what is directly under the corps. */
  post: Post | null;
  units: Post[];
}

export interface Lane {
  /** The corps, or null for what is directly under the army. */
  post: Post | null;
  /** The wing or grand division that the corps was in. */
  over: Post | null;
  groups: Group[];
}

/** One row on the screen: so many units of a group, with what they belong to where it begins. */
export interface Row {
  lane: number;
  group: number;
  units: Post[];
}

const single = (p: Post) => !p.under.length;
const leaves = (p: Post): Post[] => (single(p) ? [p] : p.under.flatMap(leaves));

export function lanesOf(day: Pick<Day, 'under'>): Lane[] {
  const lane = (post: Post, over: Post | null): Lane => {
    const direct = post.under.filter(single);
    return { post, over, groups: [...post.under.filter((p) => !single(p)).map((p) => ({ post: p, units: leaves(p) })), ...(direct.length ? [{ post: null, units: direct }] : [])] };
  };
  const out = day.under.filter((p) => !single(p)).flatMap((p): Lane[] => {
    // a wing of several corps, or an army within the army, gives a lane to each of its own
    if (!p.under.some((q) => q.under.some((r) => !single(r)))) return [lane(p, null)];
    const large = p.under.filter((q) => !single(q));
    const rest = { ...p, under: p.under.filter((q) => !large.includes(q)) };
    return [...large.map((q) => lane(q, p)), ...(rest.under.length ? [lane(rest, null)] : [])];
  });
  const direct = day.under.filter(single);
  return direct.length ? [...out, { post: null, over: null, groups: [{ post: null, units: direct }] }] : out;
}

/** The lanes cut into rows: `each` units beside a division's name, and `wide` where there is no division. */
export const rowsOf = (lanes: Lane[], each: number, wide: number): Row[] =>
  lanes.flatMap(({ groups }, lane) => groups.flatMap(({ post, units }, group) => {
    const n = post ? each : wide;
    return Array.from({ length: Math.ceil(units.length / n) }, (_, i) => ({ lane, group, units: units.slice(i * n, (i + 1) * n) }));
  }));

/** How many men, if the number of every fighting unit is known, and how many units. */
export function sizeOf(posts: Post[]): { units: number; men: number | null } {
  const units = [...new Set(posts.flatMap((p) => p.units.map((u) => u)))];
  const fighting = units.filter((u) => levelOfUnit(u) !== 'Others');
  const men = fighting.map((u) => menOf(posts[0].battle.id, u)?.men);
  return { units: units.length, men: men.length && men.every((n) => n) ? men.reduce<number>((a, n) => a + n!, 0) : null };
}

export const said = ({ units, men }: { units: number; men: number | null }): string => (men ? `about ${(men >= 1000 ? Math.round(men / 100) * 100 : Math.round(men)).toLocaleString('en-US')} men` : `${units} unit${units === 1 ? '' : 's'}`);

/** A unit's name where there is little room, and its corps, its division and its commander stand beside it: "Guns" of "First Corps Guns", "2nd Brigade" of "Casey's 2nd Brigade". Where even
 * that is too long, what tells it from its neighbors comes first, for the end is cut: "3rd Brig., Longstreet". */
export function shortName(name: string, lane: Post | null, fits: (s: string) => boolean, division: Post | null = null): string {
  const bare = name.replace(/\s*\([^)]*\)\s*$/, '');
  let own = lane ? bare.replace(/^(\w+ Corps|[IVX]+ Corps) (?=(Guns|Artillery|Ambulances|Wagons|Reserve)$)/, '') : bare;
  // "Smith's Brigade" stays: it may be another Smith's
  const whose = /^((?:[A-Z]\. )*\S+?)'s? (?=\d|Guns$|Artillery$|Regulars$|Cavalry$|Horse Artillery$)/.exec(own);
  if (whose && division && [division.formation.name, division.leader].some((n) => ` ${n.replace(/'s? .*$/, '')}`.endsWith(` ${whose[1]}`))) own = own.slice(whose[0].length);
  if (fits(own)) return own;
  const short = own.replace(/\bBrigade\b/, 'Brig.').replace(/\bDivision\b/, 'Div.').replace(/\bBattery\b/, 'Bty.').replace(/\bAmbulances\b/, 'Amb.');
  if (fits(short)) return short;
  const numbered = /^(.+?)'s? (\d\w+ (?:Brig|Div)\.)$/.exec(short) ?? /^([^,]+), (\d\w+(?: Brig\.| Div\.)?|Company \w|\w+ (?:Bty\.|Guns|Companies)|Reserve|Center)$/.exec(short);
  if (!numbered) return short;
  const [, owner, number] = numbered;
  // "Longstreet's 3rd Brigade" straight under Longstreet
  if (lane && !division && [lane.formation.name.replace(/\bDivision\b/, 'Div.'), lane.leader].some((n) => ` ${n}`.endsWith(` ${owner}`))) {
    const full = number.replace(/Brig\./, 'Brigade').replace(/Div\./, 'Division');
    return fits(full) ? full : number;
  }
  return `${number}, ${owner}`;
}

export type Kind = 'Army' | 'Fleet' | 'Garrison or district';
export const kindOf = (f: Formation): Kind => (f.level !== 'Armies' ? 'Fleet' : /^(Army|Western Army|Trans-Mississippi Army|.*'s army)\b/.test(f.name) ? 'Army' : 'Garrison or district');

let wall: { army: Formation; days: number }[] | null = null;
/** Everything that is under nothing else, for the wall of armies: those that fought the most first. */
export function wallOf(days: (f: Formation) => Day[]): Formation[] {
  if (!wall) {
    // a flotilla that served under an army once had other battles of its own
    const alone = new Set(formations().filter((f) => f.level === 'Fleets and ships' && !f.unit && aloneIn(f)));
    const kinds: Kind[] = ['Army', 'Fleet', 'Garrison or district'];
    const place = (f: Formation) => kinds.indexOf(kindOf(f));
    wall = formations()
      .filter((f) => f.level === 'Armies' || (f.level === 'Fleets and ships' && alone.has(f)))
      .map((army) => ({ army, days: days(army).length }))
      .sort((a, b) => Number(b.days > 1) - Number(a.days > 1) || (a.days > 1 ? b.days - a.days : place(a.army) - place(b.army)));
  }
  return wall.map((w) => w.army);
}

/** The commanders over the days, each with the first and the last of an unbroken run. */
export function reigns(days: Pick<Day, 'leader'>[], same: (a: string, b: string) => boolean = (a, b) => a === b): { leader: string; from: number; to: number }[] {
  const out: { leader: string; from: number; to: number }[] = [];
  days.forEach(({ leader }, i) => {
    const last = out.at(-1);
    if (last && same(last.leader, leader)) last.to = i;
    else out.push({ leader, from: i, to: i });
  });
  return out;
}
