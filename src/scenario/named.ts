// Who on the People screen is named in a text about a battle, so that a click on the name can open their page. A name that
// could be more than one person's, or a place's, is left alone.

import type { Scenario } from '../engine/types';
import { isBoat } from '../engine/rules';
import { mentions, NAMES, type Mention } from './mentions';
import { everyone, personNamed, surname, type Person } from './people';

/** Family names that are also ordinary words, or parts of the names of places: only links after a rank, or in the middle of a sentence. */
const WORDS = new Set(['Battle', 'Best', 'Church', 'Couch', 'Early', 'Field', 'French', 'Green', 'Hill', 'King', 'Law', 'Little', 'Long', 'Page', 'Rains', 'Rock', 'Stone', 'Strong', 'White', 'Wise', 'Wood', 'Young']);
const RANK = /(?:General|Generals|Flag Officer|Gen\.|Colonel|Col\.|Captain|Capt\.|Major|Maj\.|Lieutenant|Lt\.|Admiral|Adm\.|Commander|Commodore|Sergeant|Secretary|Professor|Dr\.|Mr\.|Mrs\.|Miss)$/;

/** What makes the name before it a place's: "Hancock's Ridge", "Burnside's Bridge". */
const PLACE = /^(?:'s)?\s+(?:Bluff|Bridge|Church|Corner|Creek|Crossing|Crossroads|Farm|Ferry|Ford|Gap|Grove|Heights|Hill|House|Island|Junction|Landing|Lane|Mill|Mountain|Orchard|Plantation|Point|Ridge|River|Road|Run|Station|Street|Tavern|Woods|County|City)\b/;

const quote = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+');

/** A name without the ranks before it. */
function bareName(n: string): string {
  const rest = n.replace(/^(?:1st|2nd|Lt\.|Lieut\.|Brig\.|Maj\.|Col\.|Capt\.|Gen\.|Cmdr\.|Sgt\.|Adm\.|Flag|Officer)\s+/, '');
  return rest === n ? n : bareName(rest);
}

/** Family names that mean somebody who is not in the battle, though a namesake is. */
const MEANT: Record<string, Record<string, string>> = { 'brandy-station-1863': { Lee: 'relee' } };

const OPENERS = /^(?:A|After|Against|And|As|At|Because|Before|Both|But|By|Did|Even|Every|For|From|Get|Had|Has|He|How|I|If|In|Is|It|Let|Like|Neither|Nobody|Not|Now|Of|On|Once|Only|Or|Perhaps|Send|She|Since|So|Tell|That|The|Then|There|They|This|To|Under|Until|Was|We|What|When|Where|Whether|While|Who|Will|With|Without|Yes|You)$/;

interface Cast {
  names: Map<string, Person>;
  /** Longest names first. */
  pattern: RegExp;
  places: RegExp | null;
}

const casts = new Map<string, Cast>();
let gallery: Person[] | null = null;
const people = () => (gallery ??= everyone());

function castOf(battle: Scenario): Cast {
  const known = casts.get(battle.id);
  if (known) return known;
  const here = new Map<string, Person>();
  // a family name in this battle, and everyone it could be: by id, or by name if they are not on the People screen
  const family = new Map<string, Set<string>>();
  const claim = (last: string, who: string) => family.set(last, (family.get(last) ?? new Set()).add(who));
  const add = (p: Person) => {
    here.set(p.character.id, p);
    claim(surname(p.character.name), p.character.id);
  };
  for (const c of battle.characters) {
    const p = c.id === 'narrator' ? undefined : people().find((q) => q.character.id === c.id);
    if (p) add(p);
    else if (c.id !== 'narrator') claim(surname(c.name), c.name);
  }
  for (const u of [...battle.units, ...battle.reinforcements.flatMap((r) => r.units)]) {
    if (!u.leader) continue;
    const p = personNamed(battle, u.side, u.leader);
    const speaks = battle.characters.some((c) => c.side === u.side && surname(c.name) === surname(u.leader) && bareName(c.name)[0] === bareName(u.leader)[0]);
    if (p) add(p);
    else if (speaks) continue; // under another spelling
    else claim(surname(u.leader), u.leader);
  }
  const names = new Map<string, Person>();
  const twice = new Set<string>();
  const put = (name: string, p: Person) => {
    if ((names.get(name) ?? p).character.id !== p.character.id) twice.add(name);
    names.set(name, p);
  };
  // anybody by their full name, or their first and last
  for (const p of people()) {
    const words = p.character.name.split(' ');
    if (words.length < 2 || p.tab === 'people') continue;
    put(p.character.name, p);
    put(`${words[0]} ${surname(p.character.name)}`, p);
  }
  for (const n of twice) names.delete(n);
  for (const p of here.values()) {
    const last = surname(p.character.name);
    // "Lee" is Robert E. where he is on the field, and nobody for sure where only another Lee is
    if (NAMES[last] ? p.character.id === NAMES[last] : family.get(last)!.size === 1) names.set(last, p);
    const calls = /^[A-Z]\. ([A-Z][a-z]+ .+)$/.exec(p.character.name)?.[1];
    if (calls) names.set(calls, p); // "Kirby Smith"
  }
  for (const [last, id] of Object.entries(MEANT[battle.id] ?? {})) names.set(last, people().find((p) => p.character.id === id)!);
  const list = [...names.keys()].sort((a, b) => b.length - a.length);
  const places = [...battle.labels.flatMap((l) => [l.text, ...(l.aka ?? [])]), ...battle.objectives.map((o) => o.name), ...battle.units.filter(isBoat).map((u) => u.name), battle.title].filter((n) => /\s/.test(n));
  const cast = {
    names,
    pattern: new RegExp(`(?<![\\w-])(?:${list.map(quote).join('|')})(?![\\w-])`, 'g'),
    places: places.length ? new RegExp(places.sort((a, b) => b.length - a.length).map(quote).join('|'), 'g') : null,
  };
  casts.set(battle.id, cast);
  return cast;
}

/** Whether the family name at `from` stands for a person here, and not for a word or part of a longer name. */
function alone(text: string, name: string, from: number): boolean {
  const before = text.slice(0, from).trimEnd();
  const after = text.slice(from + name.length);
  if (PLACE.test(after) || /^,\s+(?:Mississippi|Tennessee|Virginia|Georgia)/.test(after)) return false;
  if (RANK.test(before)) return true;
  const start = !before || /[.!?:"“•★]$/.test(before);
  if (WORDS.has(name)) return !start && /(?:^|[\s"(])[a-z']+,?$/.test(before);
  if (start) return true;
  const word = /(\S+)$/.exec(before)![1];
  if (!/^[A-Z][\w.']*$/.test(word)) return true;
  // a capital before it is another name, unless it is only the first word of the sentence
  return OPENERS.test(word);
}

export interface Named {
  person: Person;
  from: number;
  to: number;
}

/** Everyone on the People screen named in `text`, which is about `battle` if there is one, in order. */
export function namedIn(text: string, battle?: Scenario | null): Named[] {
  const found: Named[] = [];
  const free = (from: number, to: number) => !found.some((f) => f.from < to && f.to > from);
  const byId = (m: Mention) => people().find((p) => p.character.id === m.id);
  let rest = text;
  if (battle) {
    const { names, pattern, places } = castOf(battle);
    if (places) rest = rest.replace(places, (s) => '#'.repeat(s.length));
    for (const m of rest.matchAll(pattern)) {
      const name = m[0].replace(/\s+/g, ' ');
      const person = names.get(name)!;
      if (/\s/.test(name) && name !== surname(person.character.name) ? true : alone(rest, m[0], m.index)) found.push({ person, from: m.index, to: m.index + m[0].length });
    }
  }
  for (const m of rest.matchAll(/\bPresident\s+(?:Lincoln|(Davis))\b/g)) {
    const [from, to] = [m.index, m.index + m[0].length];
    for (const f of found.filter((k) => k.from < to && k.to > from)) found.splice(found.indexOf(f), 1);
    const person = people().find((p) => p.character.name === (m[1] ? 'Jefferson Davis' : 'Abraham Lincoln'));
    if (person) found.push({ person, from, to });
    else rest = rest.slice(0, from) + '#'.repeat(to - from) + rest.slice(to);
  }
  // and those everybody knows: only by more than a family name if somebody else in this battle has it
  const taken = battle ? new Set([...battle.characters.map((c) => c.name), ...[...battle.units, ...battle.reinforcements.flatMap((r) => r.units)].map((u) => u.leader)].filter(Boolean).map(surname)) : new Set<string>();
  for (const m of mentions(rest)) {
    const name = rest.slice(m.from, m.to);
    const person = byId(m);
    if (!person || !free(m.from, m.to)) continue;
    if (!/\s/.test(name) && (taken.has(name) || !alone(rest, name, m.from))) continue;
    found.push({ person, from: m.from, to: m.to });
  }
  return found.sort((a, b) => a.from - b.from);
}

