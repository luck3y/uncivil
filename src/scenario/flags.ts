// Which flag an army, a corps, a brigade or a unit had, for the Units screen, over the whole war or on the day of one battle.
// Only flags whose pattern is known: whatever is not sure has the national flag of its side. src/ui/standards.ts draws them.
//
// The Confederate patterns and who carried them are from the research of Howard Michael Madaus and others at
// confederateflags.org. The Union ones are from General Order 53 of the Army of the Potomac, May 12, 1863, and from flags in museums.

import type { Scenario } from '../engine/types';
import { badgeOf, type Badge } from './formationFacts';
import { chainsOf, type Formation } from './orderOfBattle';

/** In the order of art/pixellab/build_standards.py. */
export const FRAMES = [
  'union', 'confederate', 'irish', 'texas', 'blank', 'hardee', 'polk', 'vandorn', 'potomac', 'palmetto',
  'virginia', 'tennessee', 'bragg', 'mccown', 'bowen', 'cumming', 'peninsula', 'stainless', 'cherokee', 'missouri',
  'hood', 'stewart', 'stewart-division', 'stewart-brigade', 'cumberland', 'thetennessee', 'sheridan', 'custer', 'wilson', 'guidon',
  'regiment', 'signal', 'hospital', 'headquarters', 'blue', 'red', 'yellow', 'rounds', 'xxi', 'xxi-1',
  'xxi-2', 'xxi-3', 'white-1', 'white-2', 'white-3', 'white-4', 'blue-1', 'blue-2', 'blue-3', 'blue-4',
  'third-1', 'third-2', 'third-3', 'third-4',
] as const;
export type Frame = (typeof FRAMES)[number];
export type Tint = 'red' | 'white' | 'blue' | 'green' | 'black';

export interface Flag {
  frame: Frame;
  /** What the game draws on it. */
  badge?: Badge;
  color?: Tint;
  /** What to say about it; nothing about a national flag. */
  said: string | null;
}

const SAID: Partial<Record<Frame, string>> = {
  irish: 'a golden harp on green, carried beside the national flag.',
  texas: 'the Lone Star of Texas.',
  hardee: "the blue flag with a white moon of Hardee's troops. When the others had to change to a new pattern in 1864, Cleburne's division was allowed to keep it.",
  polk: "the flag of Polk's corps, with the red cross of Saint George. Polk was a bishop.",
  vandorn: 'the pattern that Van Dorn gave his troops in 1862, with a crescent and thirteen stars.',
  potomac: 'the headquarters flag that Meade chose in 1864, with a golden eagle in a silver wreath. Grant is said to have asked if Imperial Caesar was about.',
  palmetto: 'the palmetto flag of South Carolina, which many of its regiments carried early in the war.',
  virginia: 'the square battle flag of the Army of Northern Virginia. The Stars and Bars looked too much like the Stars and Stripes in the smoke at First Bull Run, so the army got this one from November 1861 on. Long after the war it became a sign of hatred as well.',
  tennessee: "the battle flag that Joseph Johnston gave the Army of Tennessee early in 1864. It follows the one of Lee's army, but is oblong and has no border.",
  bragg: "the battle flag that Beauregard had made in New Orleans for the western army, early in 1862. Only Bragg's corps got it in time for Shiloh.",
  mccown: "the flag of McCown's division: a white cross from corner to corner on blue, like Scotland's.",
  bowen: "the flag of Bowen's Missourians at Vicksburg: a white cross on blue, with a red border.",
  cumming: "a white cross on red, seen at the surrender of Vicksburg. One is known to be from Cumming's brigade of this division.",
  peninsula: "the flag that Magruder gave his troops on the Peninsula in April 1862. Most had changed it for the army's battle flag by the fall.",
  stainless: "the second national flag of the Confederacy, from May 1863 on. When it hung down it looked like a flag of truce, so a red bar was added in 1865.",
  cherokee: 'the Stars and Bars with five red stars, for the five nations that had treaties with the Confederacy.',
  missouri: 'the blue flag of the Missouri State Guard, with the arms of the state in gold. None is left, so this one follows the order that described it.',
  hood: 'the headquarters flag of this corps, red, white and red, by an order of February 1864.',
  stewart: "the headquarters flag of Stewart's corps, from November 1864.",
  'stewart-division': "the flag of a division in Stewart's corps, from November 1864.",
  'stewart-brigade': "the flag of a brigade in Stewart's corps, from November 1864.",
  cumberland: 'the headquarters flag of the Department of the Cumberland: the Stars and Stripes with an eagle on it.',
  thetennessee: 'the headquarters flag of the army, with a cartridge box on red, white and blue inside a white frame.',
  sheridan: "Sheridan's own headquarters flag, red over white with two stars.",
  custer: "Custer's own flag, red over blue with crossed sabers. His wife Libbie sewed the last one, and sent it to him in time for Five Forks.",
  wilson: "the headquarters flag of Wilson's cavalry corps, with crossed sabers on red. The real one has a carbine above them as well.",
  guidon: 'the small swallow-tailed Stars and Stripes that the cavalry and the light batteries carried from 1862 on.',
  regiment: 'the blue flag of a regiment, with the arms of the United States. It was carried beside the national flag.',
  signal: 'one of the flags that signalmen waved to send their messages. They had them in several colors and sizes.',
  hospital: 'yellow with a green H, which marked the hospitals of the Union armies from January 1864 on.',
  xxi: 'the headquarters flag of the XXI Corps in 1863, with a black eagle on red, white and blue.',
  'xxi-1': 'red, white and blue with one black star, for the first division of the XXI Corps in 1863.',
  'xxi-2': 'red, white and blue with two black stars, for the second division of the XXI Corps in 1863.',
  'xxi-3': 'red, white and blue with three black stars, for the third division of the XXI Corps in 1863.',
};

const flag = (frame: Frame): Flag => ({ frame, said: SAID[frame] ?? null });

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** 1863.5 is July 1863. */
export const whenOf = (b: Pick<Scenario, 'id' | 'date'>): number => Number(b.id.slice(-4)) + Math.max(0, MONTHS.findIndex((m) => b.date.includes(m))) / 12;

/** Formations with a flag of their own, by side and name, and from when until when. */
const OWN: [frame: Frame, side: Formation['side'], name: RegExp, from: number, to?: number][] = [
  ['potomac', 'union', /^Army of the Potomac$/, 1864.3],
  ['cumberland', 'union', /^Army of the Cumberland$/, 1863],
  ['thetennessee', 'union', /^Army of the Tennessee$/, 1864],
  ['sheridan', 'union', /^(Army of the Shenandoah|Cavalry Corps, Army of the Potomac)$/, 1864.2],
  ['custer', 'union', /^(Michigan Brigade|Torbert's Michigan Brigade|Custer's \d.. Brigade|3rd Division, Cavalry Corps, Army of the Shenandoah)$/, 1863.4],
  ['wilson', 'union', /^Cavalry Corps, Army of the Ohio$/, 1864.8],
  ['irish', 'union', /Irish Brigade|^28th Massachusetts$/, 0],
  ['texas', 'confederate', /Texas Brigade/, 0],
  ['hardee', 'confederate', /^(Hardee's Corps|Cleburne's (old )?Division)\b/, 0],
  ['polk', 'confederate', /^Polk's Corps$/, 0],
  ['polk', 'confederate', /^Cheatham's Division$/, 0, 1864],
  ['vandorn', 'confederate', /^(Army of the West|Army of West Tennessee|Price's (Corps|Division|Wing))$/, 0],
  ['palmetto', 'confederate', /South Carolinians|^(Kershaw|McGowan)'s Brigade$/, 0, 1862.6],
];

/** The flag of a Confederate formation at one battle, from where it stood in the army that day. */
function confederate(f: Formation, battle: Scenario, over: Formation[]): Frame {
  const when = whenOf(battle);
  const year = Math.floor(when);
  const chain = [f, ...over].map((o) => o.full);
  const under = (name: RegExp) => chain.some((n) => name.test(n));
  const at = (...ids: string[]) => ids.some((id) => battle.id.startsWith(id));
  const national = when >= 1863.9 ? 'stainless' : 'confederate';
  if (f.unit?.type === 'signal') return 'signal';
  if (f.unit && ['wagon', 'ambulance', 'ordnance', 'civilian'].includes(f.unit.type)) return national;
  if (f.unit?.type === 'ironclad' || f.unit?.type === 'gunboat' || f.level === 'Fleets and ships') return when >= 1863.4 ? 'stainless' : 'confederate';
  if (/Cherokee Mounted Rifles/.test(f.name)) return 'cherokee';
  if (under(/State Guard/)) return 'missouri';
  // Virginia
  if (under(/Army of the Valley/)) return year < 1864 ? 'confederate' : f.level === 'Armies' ? 'stainless' : 'virginia';
  if (when > 1862.2 && (under(/Army of Northern Virginia|Army before Richmond|Defenses of Petersburg|Longstreet's Command/) || (at('chickamauga') && under(/^First Corps$|^(Hood|McLaws)'s Division$/)))) return under(/^Magruder's Command$/) ? 'peninsula' : 'virginia';
  // the coast had flags of the same pattern, from Charleston
  if (at('fort-wagner', 'olustee')) return 'virginia';
  // the West: each corps had its own at first
  if (at('shiloh')) return under(/^Third Corps$/) ? 'hardee' : under(/^First Corps$/) ? 'polk' : under(/^Second Corps$/) ? 'bragg' : 'confederate';
  if (at('perryville')) return under(/^Left Wing/) ? 'hardee' : under(/^Cheatham's Division$|^Right Wing/) ? 'polk' : under(/^Withers's /) ? 'bragg' : 'confederate';
  if (at('stones-river', 'chickamauga', 'chattanooga')) {
    if (under(/^McCown's Division$/)) return 'mccown';
    if (under(/^(Withers|Hindman)'s Division$/)) return 'bragg';
    if (under(/^(Cheatham's Division|Polk's Corps)$/)) return 'polk';
    if (under(/^(Cleburne|Breckinridge|Bate)'s Division$|^(Hardee|D\. H\. Hill)'s Corps$/)) return 'hardee';
    return 'confederate';
  }
  if (at('iuka')) return 'vandorn';
  if (at('corinth')) return under(/Price's Corps/) || f.level === 'Armies' ? 'vandorn' : 'confederate';
  if (at('champion-hill', 'vicksburg')) return under(/^Bowen's Division$/) ? (/Arkans|Green/.test(f.name) ? 'vandorn' : 'bowen') : under(/^Stevenson's Division$/) && /^(Stevenson's Division|Cumming)/.test(f.name) ? 'cumming' : 'confederate';
  if (year >= 1864 && under(/^Army of (Tennessee|the South)$/)) {
    if (under(/^Cleburne's/)) return 'hardee';
    if (when > 1864.8 && under(/^Stewart's Corps$/)) return f.level === 'Corps' ? 'stewart' : f.level === 'Divisions' ? 'stewart-division' : f.level === 'Brigades' ? 'stewart-brigade' : 'tennessee';
    return /^(Hood|Lee)'s Corps$/.test(f.name) ? 'hood' : 'tennessee';
  }
  return national;
}

/** The corps whose brigades had the three-cornered flags of the Army of the Potomac, and from when. */
const BRIGADED: Record<string, number> = { I: 1863.35, II: 1863.35, III: 1863.35, V: 1863.35, VI: 1863.35, XI: 1863.35, XII: 1863.35, IX: 1864.2, XVIII: 1864.4, XX: 1864.2, XXIV: 1865.2 };
/** Brigades that a battle calls by a name: which brigade, of which division, of which corps. */
const NUMBERED: Record<string, [number, number, string]> = {
  'Philadelphia Brigade': [2, 2, 'II'], 'Iron Brigade': [1, 1, 'I'], "Wadsworth's Iron Brigade": [1, 4, 'V'], 'Vermont Brigade': [2, 2, 'VI'], 'New Jersey Brigade': [1, 1, 'VI'],
  "Miles's Brigade": [1, 1, 'II'], "Brooke's Brigade": [4, 1, 'II'], "Webb's Brigade": [1, 2, 'II'], "Carroll's Brigade": [3, 2, 'II'], "Ward's Brigade": [1, 3, 'II'], "Hays's Brigade": [2, 3, 'II'], "McAllister's Brigade": [1, 4, 'II'],
  "Ayres's Brigade": [1, 1, 'V'], "Bartlett's Brigade": [3, 1, 'V'], "Baxter's Brigade": [2, 2, 'V'], "Stone's Brigade": [3, 4, 'V'], "Rice's Brigade": [2, 4, 'V'],
  "Upton's Brigade": [2, 1, 'VI'], "Shaler's Brigade": [4, 1, 'VI'], "Wheaton's Brigade": [1, 2, 'VI'], "Eustis's Brigade": [4, 2, 'VI'], "Seymour's Brigade": [2, 3, 'VI'], "Getty's Vermont Brigade": [2, 2, 'VI'], "Neill's Vermont Brigade": [2, 2, 'VI'],
  "Leasure's Brigade": [2, 1, 'IX'], "Griffin's New Englanders": [2, 2, 'IX'], "Hartranft's Brigade": [1, 3, 'IX'],
};
/** By name alone, two different brigades: the one in Vermont's I Corps at Gettysburg, and one of these in the West. */
const NOT_THAT = /^(Vermont Brigade gettysburg|Rice's Brigade atlanta|New Jersey Brigade seven-pines)/;

const ORDINAL = ['', 'first', 'second', 'third', 'fourth'];
const DIVISION: { ground: string; badge: Tint; edge: string; frame: string }[] = [
  { ground: 'blue', badge: 'white', edge: '', frame: 'blue' },
  { ground: 'white', badge: 'red', edge: 'blue', frame: 'white' },
  { ground: 'blue', badge: 'white', edge: 'red', frame: 'blue' },
  { ground: 'white', badge: 'blue', edge: 'red', frame: 'third' },
  { ground: 'white', badge: 'green', edge: 'blue', frame: 'white' },
];

/** Which brigade it was at a battle, where the corps had flags for its brigades by then. */
function brigadeAt(f: Formation, battle: Scenario, over: Formation[]): { n: number; division: number; corps: string; badge: Badge } | null {
  if (f.level !== 'Brigades') return null;
  const own = NOT_THAT.test(`${f.name} ${battle.id}`) ? undefined : NUMBERED[f.name];
  const n = own?.[0] ?? Number(/\b([1-4])(?:st|nd|rd|th) Brigade\b/.exec(f.name)?.[1] ?? 0);
  const home = over.map((o) => badgeOf(o)).find((b) => b?.division);
  const corps = own?.[2] ?? home?.corps;
  const division = own?.[1] ?? home?.division ?? 0;
  if (!n || !corps || !division || whenOf(battle) < (BRIGADED[corps] ?? Infinity)) return null;
  // its own badge may have come later than that of the corps it was lent to
  const badge = badgeOf({ side: 'union', full: `${corps} Corps`, army: '' })?.badge;
  return badge ? { n, division, corps, badge } : null;
}

function union(f: Formation, battle: Scenario, over: Formation[]): Flag {
  const when = whenOf(battle);
  const type = f.unit?.type;
  if (type === 'signal') return flag('signal');
  if (type === 'ambulance') return flag(when >= 1864 ? 'hospital' : 'union');
  const b = badgeOf(f);
  const xxi = /^(?:([123])(?:st|nd|rd) Division, )?XXI Corps$/.exec(f.full);
  if (xxi) return flag(xxi[1] ? (`xxi-${xxi[1]}` as Frame) : 'xxi');
  if (b && when >= b.from) {
    const said = b.division ? 'the flag of a division, with the badge in its color.' : "a corps commander's flag with a swallow's tail, with the badge on it.";
    if (b.corps === 'XV') {
      // the cloth has the color here, and not the badge
      const ground = (['rounds', 'red', 'blank', 'blue', 'yellow'] as const)[b.division];
      return { frame: ground, badge: 'box', color: 'black', said: b.division ? 'the badge on the color of the division: red, white, blue or yellow.' : 'the badge on all four colors of its divisions.' };
    }
    if (!b.division) return { frame: 'headquarters', badge: b.badge, color: 'white', said };
    // the XIX Corps had its white and its blue the other way round
    const { frame, badge } = DIVISION[b.corps === 'XIX' && b.division > 1 && b.division < 4 ? 5 - b.division : b.division];
    return { frame: frame === 'blue' ? 'blue' : 'blank', badge: b.badge, color: badge, said };
  }
  if (/^2nd (Cavalry Division|Division, Cavalry Corps), Army of the Potomac$/.test(f.full) && when > 1863.35) return { frame: 'blue', badge: 'sabers', color: 'white', said: 'the crossed sabers of the cavalry, white on blue for a second division.' };
  const brigade = brigadeAt(f, battle, over);
  if (brigade) {
    const d = DIVISION[brigade.division];
    const mark = ['', 'which has no other mark', `with a ${d.edge} stripe at the pole`, `with a ${d.edge} border`, `with ${d.edge} corners`][brigade.n];
    return { frame: `${d.frame}-${brigade.n}` as Frame, badge: brigade.badge, color: d.badge, said: `three-cornered, as every brigade's was from 1863 on. A ${d.badge} badge on ${d.ground} is the ${ORDINAL[brigade.division]} division of the ${brigade.corps} Corps, and the ${ORDINAL[brigade.n]} brigade is the one ${mark}.` };
  }
  if (when >= 1862 && (type === 'cavalry' || type === 'dismounted') && f.level === 'Regiments') return flag('guidon');
  if (when >= 1862 && (type === 'artillery' || type === 'horse') && /Battery|Horse Artillery/.test(f.name) && !/Heavy|Siege|Fort|Battery (Robinett|Williams)/.test(f.name)) return flag('guidon');
  if (type === 'infantry' && f.level === 'Regiments' && !/ and |Compan|Wing|, /.test(f.name)) return flag('regiment');
  return flag('union');
}

const known = new Map<string, Flag>();

/** Its flag on the day of a battle, or else the one that it had at the most of its battles, of these the last. */
export function flagOf(f: Formation, battle?: Scenario): Flag {
  const key = `${f.key} ${battle?.id ?? ''}`;
  const before = known.get(key);
  if (before) return before;
  const days = chainsOf(f).filter((d) => !battle || d.battle === battle);
  const own = OWN.find(([, side, name, from, to = Infinity]) => f.side === side && name.test(f.full) && days.some((d) => whenOf(d.battle) >= from && whenOf(d.battle) < to));
  const at = days.map((d) => (f.side === 'union' ? union(f, d.battle, d.over) : flag(confederate(f, d.battle, d.over))));
  // a flag that it got during the war tells more than the national one before it
  const told = at.filter((a) => a.said);
  const from = f.side === 'union' && told.length ? told : at;
  const times = (a: Flag) => from.filter((b) => b.frame === a.frame && b.badge === a.badge).length;
  const its = own ? flag(own[0]) : from.reduce<Flag | null>((best, a) => (!best || times(a) >= times(best) ? a : best), null) ?? flag(f.side);
  known.set(key, its);
  return its;
}
