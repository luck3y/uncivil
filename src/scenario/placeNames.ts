// Which places on the Places screen are named in a text, so that a click on the name can open their page. In a text about a
// battle a name means the place on that battle's map. Anywhere else only a name that means one place in the whole war counts.

import type { Scenario } from '../engine/types';
import { formationsNamedIn, type About } from './formationNames';
import { namedIn } from './named';
import type { Formation } from './orderOfBattle';
import type { Person } from './people';
import { everyPlace, type Place } from './places';

/** Names on a map that are ordinary words. */
const WORDS = new Set(['Canal', 'Crossroads', 'Lunette', 'Railroad', 'Torpedoes']);

/** Names that mean something else away from their own battle: a person, or another town of that name. */
const ONLY_THERE = new Set(['Broadway', 'Decatur', 'Dover', 'Fairview', 'Franklin', 'Frederick', 'Hampton', 'Middletown']);
const ROAD = /\b(?:Road|Pike|Turnpike|Lane|Street)$/i;

const quote = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');
/** "The Cornfield" is also "the Cornfield". */
const bare = (s: string) => s.replace(/^the /i, '');
const isName = (s: string) => /^[A-Z\d]/.test(s) && /[A-Z]/.test(s) && !WORDS.has(s);

interface Names {
  of: Map<string, Place>;
  /** Longest names first. */
  pattern: RegExp;
}

const known = new Map<string, Names>();

function namesFor(battle: Scenario | null): Names {
  const key = battle?.id ?? '';
  const made = known.get(key);
  if (made) return made;
  const places = everyPlace();
  const of = new Map<string, Place>();
  const owners = new Map<string, Set<string>>();
  for (const p of places) {
    for (const n of new Set([p.name, ...p.battles.flatMap((b) => b.labels)].map((s) => bare(s).toLowerCase()))) owners.set(n, (owners.get(n) ?? new Set()).add(p.id));
  }
  // those that everybody has heard of have an article of their own
  for (const p of places) {
    const n = bare(p.name);
    if (p.own && isName(n) && !ONLY_THERE.has(n) && !ROAD.test(n) && owners.get(n.toLowerCase())!.size === 1) of.set(n, p);
  }
  if (battle) {
    for (const p of places) {
      const labels = p.battles.find((b) => b.id === battle.id)?.labels;
      if (!labels) continue;
      const others = labels.flatMap((l) => battle.labels.find((m) => m.text === l)?.aka ?? []);
      for (const n of [p.name, ...labels, ...others].map(bare)) if (isName(n)) of.set(n, p);
    }
  }
  const list = [...of.keys()].sort((a, b) => b.length - a.length);
  const names = { of, pattern: new RegExp(`(?<![\\w-])(?:${list.map(quote).join('|')})(?![\\w-])`, 'g') };
  known.set(key, names);
  return names;
}

/** Whether the name at `from` is the place, and not part of a longer name: "Army of the Potomac", "First Bull Run", "Charleston Mercury". */
function alone(text: string, from: number, to: number): boolean {
  if (/^\s+(?:[A-Z]|No\.|(?:and|&) [A-Z][a-z]+ Railroad)/.test(text.slice(to))) return false;
  const before = text.slice(0, from).trimEnd().replace(/\s+the$/i, '');
  if (/\b(?:Army|Armies|Battles?|Department|District|Siege|Campaign) of$/i.test(before)) return false;
  const word = /(\S+)$/.exec(before)?.[1];
  if (!word || !/^[A-Z][\w.']*$/.test(word) || /[a-z]{4,}\.$/.test(word)) return true; // "Lincoln. Fort Sumter" begins a sentence, "Gen. Fort" does not
  if (/^(?:First|Second|Third|New|Old|North|South|East|West|USS|CSS|I|Mr\.|Mrs\.)$/.test(word)) return word === 'I';
  // a capital before it is part of a name, unless it is only the first word of a sentence
  const earlier = before.slice(0, -word.length).trimEnd();
  return !earlier || /[.!?:"“•★]$/.test(earlier);
}

/** The places named in `text`, which is about `battle` if there is one, in order: each only the first time, so that a text is not all links. */
export function placesNamedIn(text: string, battle?: Scenario | null): { place: Place; from: number; to: number }[] {
  const { of, pattern } = namesFor(battle ?? null);
  const found: { place: Place; from: number; to: number }[] = [];
  for (const m of text.matchAll(pattern)) {
    const place = of.get(m[0].replace(/\s+/g, ' '))!;
    const to = m.index + m[0].length;
    if (!found.some((f) => f.place === place) && alone(text, m.index, to)) found.push({ place, from: m.index, to });
  }
  return found;
}

/** Whatever has a page: somebody, somewhere, or a corps. */
export type Page = Person | Place | Formation;
export const isPerson = (p: Page): p is Person => 'character' in p;
export const isFormation = (p: Page): p is Formation => 'outings' in p;

export interface Linked {
  who: Page;
  from: number;
  to: number;
}

/** Everyone, everywhere and every formation with a page named in `text`, in order. Where a person's name is part of a place's, such as Henry House Hill, it is the place, and Hancock's corps is the corps. */
export function linksIn(text: string, battle?: Scenario | null, about?: About): Linked[] {
  const people = namedIn(text, battle).map(({ person, from, to }): Linked => ({ who: person, from, to }));
  const places = placesNamedIn(text, battle).map(({ place, from, to }): Linked => ({ who: place, from, to }));
  const over = (a: Linked, b: Linked) => a.from < b.to && b.from < a.to;
  const long = (l: Linked) => l.to - l.from;
  const kept = places.filter((p) => !people.some((q) => over(p, q) && long(q) >= long(p)));
  const known = [...people.filter((q) => !kept.some((p) => over(p, q))), ...kept];
  // Fort Moultrie is a place before it is a garrison
  const named = formationsNamedIn(text, battle ?? null, about).map(({ formation, from, to }): Linked => ({ who: formation, from, to })).filter((f) => !known.some((k) => over(f, k) && long(k) >= long(f)));
  return [...known.filter((k) => !named.some((f) => over(f, k))), ...named].sort((a, b) => a.from - b.from);
}
