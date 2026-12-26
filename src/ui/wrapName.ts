// A name that is too long for its line, in lists where every first line has one size and every further line a smaller one.

const RANK = /^((Bvt|Maj|Brig|Lt|Gen|Col|Capt|Cmdr|Surg|Sgt)\. |(Flag Officer|Commodore|Rear Admiral|Captain|Major|General) )+/;

/** A commander without the rank, for a list. */
export const plainName = (leader: string): string => leader.replace(RANK, '');

/** The words, cut short with "…" if they don't fit. */
export function cut(s: string, fits: (s: string) => boolean): string {
  if (fits(s)) return s;
  let out = s;
  while (out && !fits(`${out}…`)) out = out.slice(0, -1);
  return `${out.trimEnd()}…`;
}

function wrap(words: string[], fits: (s: string) => boolean): string[] {
  const lines: string[] = [];
  for (const w of words) {
    const longer = lines.length ? `${lines.at(-1)} ${w}` : w;
    if (lines.length && fits(longer)) lines[lines.length - 1] = longer;
    else lines.push(w);
  }
  return lines;
}

/**
 * The first line of a name, and the smaller ones under it. A name that is too long is broken at its first comma, which goes:
 * "Cavalry Corps" over "Army of the Ohio". One without a comma, or too long before it, is broken between words.
 */
export function wrapName(name: string, fits: (s: string) => boolean, fitsSmall: (s: string) => boolean, most = 2): { first: string; more: string[] } {
  if (fits(name)) return { first: name, more: [] };
  const comma = name.indexOf(', ');
  let first = name.slice(0, comma);
  let rest = name.slice(comma + 2);
  if (comma < 0 || !fits(first)) {
    first = wrap(name.split(' '), fits)[0];
    rest = name.slice(first.length + 1);
  }
  const lines = rest ? wrap(rest.split(' '), fitsSmall) : [];
  const more = lines.length > most ? [...lines.slice(0, most - 1), lines.slice(most - 1).join(' ')] : lines;
  return { first: cut(first, fits), more: more.map((l) => cut(l, fitsSmall)) };
}
