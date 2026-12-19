// Period tunes, all public domain, as ABC notation.
//
// Sources (transcriptions as distributed in the music21 corpus):
//  - "Colonial and Civil War American Fife Music", ABC tidied by Jack Campin (2000)
//    from period bandsmen's tunebooks.
//  - O'Neill's "Music of Ireland" (1903), transcribed by Henrik Norbeck.
//  - Ryan's Mammoth Collection (Boston, 1883), contributed by Ray Davies.
//
// To add a tune: paste its ABC (single melody line), give it a tempo, done.

export type Style = 'fife' | 'parlor';

export interface TuneDef {
  id: string;
  title: string;
  note: string;
  /** Quarter-note beats per minute. */
  bpm: number;
  style: Style;
  abc: string;
  /** Optional second fife part, same length as the melody. */
  harmony?: string;
}

export const TITLE_TUNE: TuneDef = {
  id: 'minstrel',
  title: 'The Minstrel Boy',
  note: 'Irish air, c.1813. A favourite of the Irish Brigade and played on both sides.',
  bpm: 76,
  style: 'parlor',
  abc: `M:4/4
L:1/8
K:G
D2|G3 A cBAG|B2d2 g2f>g|e2d2 B>cdB|A4 G2:|
z2|g2f2 e2fg|f2e2 d2z^d|e3 B B2^d2|e2fg g3D|
G3 A cBAG|B2d2 g2f>g|e2d2 B>cdB|A4 G2||`,
};

export const MARCHES: TuneDef[] = [
  {
    id: 'johnny',
    title: 'When Johnny Comes Marching Home',
    note: 'Melody of "Johnny Fill Up the Bowl"; words by Patrick Gilmore, 1863.',
    bpm: 112,
    style: 'fife',
    abc: `M:6/8
L:1/8
K:Am
A/G/|E2 A A2 B|c2 B c2 A|G3- G2 E|G3- G2 A|
E2 A A2 B|c2 B c2 d|e3- e2 c|e3- e2 c/d/|
e2 e edc|d2 d d2 B|c2 c cBA|B2 B B2 c/d/|
e2 z d2 z|c2 z B2 z|EAA A2 ^G|A3- A2||`,
  },
  {
    id: 'girl',
    title: 'The Girl I Left Behind Me',
    note: 'The standard farewell tune for regiments marching off, North and South.',
    bpm: 108,
    style: 'fife',
    abc: `M:2/4
L:1/8
K:G
g/f/|ed BG|AG E>F|GG GB|d2 Bg/f/|ed BG|AG E>G|FA DE/F/|G2 G:|
d|Bd ef|gd BG/G/|Bd ef|g2 fg/f/|ed BG|A/B/A/G/ E>G|FA DE/F/|G2 G:|`,
  },
  {
    id: 'battlehymn',
    title: "John Brown's Body",
    note: 'The 1861 camp song whose tune became the Battle Hymn of the Republic.',
    bpm: 104,
    style: 'fife',
    abc: `M:6/8
L:1/8
K:D
A|A2A A2G|F2A d2e|f2f f2e|d3 d2c|B2B B2c|d2c d2B|A2B A2F|A3 A2A|
A2A A2G|F2A d2e|f2f f2e|d2z d3|e3 e3|d3 c3|d6|d2z z3|
A3 A2G|F2A d2e|f6|d3 d2z|B3 B2c|d2c d2B|A6|F3 F2z|
A3 A2G|F2A d2e|f6|d2z d3|e3 e3|d3 c3|d6|d2z z2|]`,
    harmony: `M:6/8
L:1/8
K:D
F|F2F F2E|D2F F2G|A2A A2G|F3 F2A|G2G G2A|B2A B2G|F2G F2D|F3 F2F|
F2F F2E|D2F F2G|A2A A2G|F2z F3|G3 G3|F3 E3|F6|F2z z3|
F3 F2E|D2F d2e|A6|F3 F2z|G3 G2A|B2A B2G|F6|D3 D2z|
F3 F2E|D2F F2G|A6|F2z F3|G3 G3|F3 E3|F6|F2z z2|]`,
  },
  {
    id: 'garryowen',
    title: 'Garryowen',
    note: 'Irish quickstep, a marching favourite of Irish regiments in the war.',
    bpm: 116,
    style: 'fife',
    abc: `M:6/8
L:1/8
K:G
g/f/|edc BAG|BcB Bgf|edc BAG|ABA Agf|edc BAG|BcB B2c|def gdB|ABA A2::
B/c/|d2B d2B|d2B dgf|e2c e2c|e2c e2f|g2a b2a|gfe dcB|def gdB|ABA A2:|`,
  },
  {
    id: 'wearin',
    title: "The Wearin' of the Green",
    note: 'Irish air, widely played by fifers of the 1860s.',
    bpm: 100,
    style: 'fife',
    abc: `M:2/4
L:1/8
K:G
G/A/|BB BB|Bd d>B|BA AA|A3 d|ec g>f|ed BG|AG GG|G3:|
g/f/|ee dB|dd G>A|BA Bc|B2 g>f|ee dB|dd G>B|AG FE|D3 G/A/|
BB BB|Bd dB|BA AA|A3 d|ec g>f|ed BG|AG GG|G3||`,
  },
  {
    id: 'rakes',
    title: 'Rakes of Mallow',
    note: "18th-century quickstep still in every fifer's book in 1861.",
    bpm: 112,
    style: 'fife',
    abc: `M:2/4
L:1/8
K:G
GB GB|GB c/B/A/G/|FA FA|FA B/A/G/F/|GB GB|GB d>B|c/B/A/G/ FA|G2 G z:|
gf/e/ dc|Bc d2|gf/e/ dc|Bd/g/ A2|gf/e/ dc|Bc d2|c/B/A/G/ FA|G2 G z:|`,
  },
];
