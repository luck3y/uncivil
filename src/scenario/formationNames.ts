// Which formations of the Units screen are named in a text, so that a click on the name can open its details. The battle that
// the text is about and the side it speaks for settle which First Corps is meant. Where they don't, the text gets a number
// for each that it could be, "First Corps ([1] or [2])", and these are the links.

import type { Scenario, Side } from '../engine/types';
import { whenOf } from './flags';
import { formations, numberOf, type Formation } from './orderOfBattle';
import { surname } from './people';

/** A name that could be any of more than this is left alone. */
const MOST = 6;

/** Names that mean one of several wherever a text is not about a battle of the other. */
const MEANT: Record<string, string> = {
  'Army of the Potomac': 'union:Army of the Potomac', // Beauregard's had the name for a few months
  'Iron Brigade': 'union:Iron Brigade', // Shelby's Missourians were called that too
};

const NUMBERS = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth', 'Eleventh', 'Twelfth', 'Thirteenth', 'Fourteenth', 'Fifteenth', 'Sixteenth', 'Seventeenth', 'Eighteenth', 'Nineteenth', 'Twentieth'];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX'];
const ordinal = (n: number) => `${n}${n % 100 > 10 && n % 100 < 14 ? 'th' : (['th', 'st', 'nd', 'rd'][n % 10] ?? 'th')}`;

/** Names of one word are ordinary words, and so are "Hospital Wagons" and "1st Division". */
const PLAIN = /^(\S+|((\d+(st|nd|rd|th)|First|Second|Third|Fourth|Fifth|Sixth) )?(Cavalry |Infantry )?(Division|Brigade)|(Left|Right) [Ww]ing|Cavalry (Corps|Division|Brigade)|(Artillery |Provisional |Army )?Reserves?|Reserve (Corps|Artillery|Brigade|Division)|Provisional (Division|Brigade)|(The|River|Shore|Heavy|Siege|Field|Water) (garrison|Batteries|Battery|Guns|Artillery)|Horse Artillery|Siege Train|Home Guards?|Militia)$|^(General|Colonel|Captain|Major|Commodore|Admiral)\b|^(Indian Territory|Confederate Navy|Union Navy)$/;

const bare = (s: string) => s.replace(/\s*\([^)]*\)\s*$/, '').replace(/^The /, '');

interface Names {
  of: Map<string, Formation[]>;
  /** The names that begin with a word, the longest first. */
  by: Map<string, string[]>;
}
const known = new Map<string, Names>();

/** What a text may call it. */
function namesOf(f: Formation): string[] {
  const n = f.level === 'Corps' && /^\S+ Corps$/.test(f.name) ? numberOf(f.name) : null;
  if (n) return [`${NUMBERS[n - 1]} Corps`, `${ROMAN[n - 1]} Corps`, `${ordinal(n)} Corps`];
  return [f.name, f.full].map(bare).filter((s) => !PLAIN.test(s));
}

function indexed(found: [name: string, f: Formation][]): Names {
  const of = new Map<string, Formation[]>();
  const by = new Map<string, string[]>();
  for (const [name, f] of found) {
    const list = of.get(name);
    if (!list) {
      of.set(name, [f]);
      const first = name.split(/[ ,]/)[0];
      by.set(first, [...(by.get(first) ?? []), name]);
    } else if (!list.includes(f)) list.push(f);
  }
  for (const list of by.values()) list.sort((a, b) => b.length - a.length);
  return { of, by };
}

/** The names of the whole war, or only those of one battle, which come before them. */
function namesFor(battle: Scenario | null): Names {
  const made = known.get(battle?.id ?? '');
  if (made) return made;
  // "Others" are the wagons, the crews and the townspeople
  const all = formations().filter((f) => f.level !== 'Others' && (!battle || f.outings.some((o) => o.battle === battle)));
  const found = all.flatMap((f) => namesOf(f).map((n): [string, Formation] => [n, f]));
  if (battle) {
    const own = new Set(found.map(([n]) => n));
    for (const f of all) {
      // "Hancock's corps", whatever its number was
      const kind = { Corps: 'Corps', Divisions: 'Division', Brigades: 'Brigade' }[f.level as string];
      const { leader } = f.outings.find((o) => o.battle === battle)!;
      const name = kind && leader && `${surname(leader)}'s ${kind}`;
      if (name && !own.has(name)) found.push([name, f]);
    }
  }
  const names = indexed(found);
  if (!battle) for (const [name, id] of Object.entries(MEANT)) names.of.set(name, names.of.get(name)!.filter((f) => f.key === id));
  known.set(battle?.id ?? '', names);
  return names;
}

/** Every name in a text, the longest where several begin at one word. "Pickett's division" is Pickett's Division. */
function matches(text: string, battle: Scenario | null): { index: number; said: string; which: Formation[] }[] {
  const lists = battle ? [namesFor(battle), namesFor(null)] : [namesFor(null)];
  // letter for letter, so that the places stay the same
  const plain = text.replace(/’/g, "'").replace(/\s/g, ' ');
  const out: { index: number; said: string; which: Formation[] }[] = [];
  let end = 0;
  for (const m of plain.matchAll(/(?<![\w-])[A-Z\d][^\s,;:!?()]*/g)) {
    if (m.index < end) continue;
    const word = m[0].replace(/\.$/, '');
    const here = (name: string) => {
      const said = plain.slice(m.index, m.index + name.length);
      return (said === name || said === name.replace(/(Corps|Division|Brigade|Battalion|Battery|Regiment)$/, (w) => w.toLowerCase())) && !/^[\w-]/.test(plain.slice(m.index + name.length));
    };
    const hits = lists.map((l) => [...new Set([word, m[0]])].flatMap((w) => l.by.get(w) ?? []).find(here));
    const best = hits.reduce((a, h) => ((h?.length ?? 0) > (a?.length ?? 0) ? h : a), undefined);
    if (!best) continue;
    out.push({ index: m.index, said: plain.slice(m.index, m.index + best.length), which: lists.map((l) => l.of.get(best)).find((w) => w)! });
    end = m.index + best.length;
  }
  return out;
}

const CHOICES = /^ \((\[\d\](?:(?:, | or )\[\d\])*)\)/;

export interface About {
  /** Whom the text speaks for, or what it is about: this side's is meant where both had one. */
  side?: Side;
  /** The one whose own details these are, which needs no link. */
  self?: Formation;
  /** What the person led whom it is about. */
  led?: Formation[];
}

interface Found {
  /** Those that it could be; one, where it is clear. */
  which: Formation[];
  from: number;
  to: number;
}

function find(text: string, battle: Scenario | null, { side, self, led: own }: About): Found[] {
  const found: Found[] = [];
  const seen = new Set<Formation>();
  for (const { index, said: name, which: could } of matches(text, battle)) {
    const to = index + name.length;
    const before = text.slice(0, index).trimEnd();
    const after = text.slice(to).replace(CHOICES, '');
    let which = could;
    const only = (ok: (f: Formation) => boolean) => {
      const left = which.filter(ok);
      if (left.length) which = left;
    };
    // "the Union First Corps", "First Corps of the Army of Virginia"
    const said = /\b(?:(Union|Federal|Yankee|Northern)|(Confederate|Rebel|Southern))$/i.exec(before);
    // "A. P. Hill's division", "Lew Wallace's division"
    const last = /^([^'’]+)['’]s /.exec(name)?.[1] ?? '';
    const led = (first: string) => which.filter((f) => f.outings.some((o) => (!battle || o.battle === battle) && o.leader.includes(`${first} ${last}`)));
    const first = last && [/[A-Z][a-z]+ (?:[A-Z]\. ?)+$/, /(?:(?:[A-Z]\. ?)+|[A-Z][a-z]+)$/].map((p) => p.exec(before)?.[0].trimEnd() ?? '').find((s) => s && led(s).length);
    const his = first ? led(first) : [];
    if (his.length) which = his;
    const army = /^,?\s+(?:(?:of|in|from)\s+)?(?:the\s+)?(Army\s+of(?:\s+the)?(?:\s+(?:Northern|West))?\s+[A-Z]\w+)/.exec(after)?.[1].replace(/\s+/g, ' ');
    if (army) only((f) => f.army === army);
    if (said) only((f) => f.side === (said[1] ? 'union' : 'confederate'));
    else if (side) only((f) => f.side === side);
    if (own) only((f) => own.includes(f) || own.some((o) => f.under.includes(o)));
    if (self && which.length > 1) only((f) => f.army === self.name || f.army === self.army);
    // a division, and the brigades that a battle calls by its name
    const all = which;
    which = all.filter((f) => !all.some((over) => over.under.includes(f)));
    if (battle && !which.some((f) => f.outings.some((o) => o.battle === battle))) {
      // of those in other battles, "Smith's Division" could be anybody's, and "Army of the Valley" is the one of that year
      if (last && /(corps|division|brigade)$/i.test(name)) continue;
      const away = (f: Formation) => Math.min(...f.outings.map((o) => Math.abs(whenOf(o.battle) - whenOf(battle))));
      const least = Math.min(...which.map(away));
      only((f) => away(f) === least);
    }
    // both sides counted their corps, and each had its own Smith's Division
    if (side && !said && (last || /^[A-Z][a-z]+ [Cc]orps$/.test(name)) && which.every((f) => f.side !== side && !f.outings.some((o) => o.battle === battle))) continue;
    if (which.length > MOST || (self && which.includes(self)) || which.some((f) => seen.has(f))) continue;
    // a longer name, of which this is only the end or the beginning
    if (/^\s+(?:Road|Hill|House|Creek|Hospital|Monument|Cemetery)\b/.test(after)) continue;
    for (const f of which) seen.add(f);
    if (which.length) found.push({ which, from: first ? before.length - first.length : index, to });
  }
  return found;
}

/** The text with numbers after each name that could mean more than one formation, to be laid out and given to `formationsNamedIn`. Twice does no harm. */
export function withChoices(text: string, battle: Scenario | null, about: About = {}): string {
  let out = text;
  for (const { which, to } of find(text, battle, about).reverse()) {
    if (which.length < 2 || /^['’-]/.test(text.slice(to)) || CHOICES.test(text.slice(to))) continue;
    const n = which.map((_, i) => `[${i + 1}]`);
    out = `${out.slice(0, to)} (${n.length > 1 ? `${n.slice(0, -1).join(', ')} or ${n.at(-1)}` : n[0]})${out.slice(to)}`;
  }
  return out;
}

/** What follows an army's name when it is a campaign's: "Army of the Potomac II". */
const PART = /^ (?:I(?=[.,:;!?)]|$)|I{2,3}\b)/;

/** The formations named in `text`, in order, each only the first time: by name where it is clear which is meant, and else by the numbers that `withChoices` put there. */
export function formationsNamedIn(text: string, battle: Scenario | null, about: About = {}): { formation: Formation; from: number; to: number }[] {
  return find(text, battle, about).flatMap(({ which, from, to }) => {
    if (/^Army\b/.test(text.slice(from, to)) && PART.test(text.slice(to))) return []; // a campaign, not the army
    if (which.length === 1) return [{ formation: which[0], from, to }];
    const choices = CHOICES.exec(text.slice(to));
    if (!choices) return [];
    return [...choices[0].matchAll(/\[(\d)\]/g)].flatMap((m) => {
      const formation = which[Number(m[1]) - 1];
      const at = to + m.index;
      return formation ? [{ formation, from: at, to: at + m[0].length }] : [];
    });
  });
}
