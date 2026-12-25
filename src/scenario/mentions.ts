// Who is named in the scenes that open a campaign, so that a click on the name can open their page on the People screen.

/** What the narrator calls them, and their id on the People screen. A bare Johnston or Smith could be several people, and isn't here. */
export const NAMES: Record<string, string> = {
  'Abraham Lincoln': 'lincoln',
  Lincoln: 'lincoln',
  'Ulysses Grant': 'grant',
  'U. S. Grant': 'grant',
  Grant: 'grant',
  'George McClellan': 'mcclellan',
  McClellan: 'mcclellan',
  'William Sherman': 'sherman',
  Sherman: 'sherman',
  'David Farragut': 'farragut',
  'John Ericsson': 'ericsson',
  'Robert E. Lee': 'relee',
  Lee: 'relee',
  'Stonewall Jackson': 'jackson',
  'Thomas Jackson': 'jackson',
  Longstreet: 'longstreet',
  'Braxton Bragg': 'bragg',
  Bragg: 'bragg',
  'Joseph Johnston': 'johnston',
  'Albert Sidney Johnston': 'asjohnston',
  'John Bell Hood': 'hood',
  'John Pemberton': 'pemberton',
  'Sterling Price': 'price',
  'Earl Van Dorn': 'vandorn',
};

export interface Mention {
  id: string;
  /** Where the name is in the text: from the first letter to after the last. */
  from: number;
  to: number;
}

const pattern = new RegExp(
  `\\b(?:${Object.keys(NAMES)
    .sort((a, b) => b.length - a.length) // the whole name before the last one
    .map((n) => n.replace(/\./g, '\\.'))
    .join('|')})\\b`,
  'g',
);

export const mentions = (text: string): Mention[] => [...text.matchAll(pattern)].map((m) => ({ id: NAMES[m[0]], from: m.index, to: m.index + m[0].length }));
