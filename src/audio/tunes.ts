// Period tunes, all public domain, as ABC notation.
//
// Sources (transcriptions as distributed in the music21 corpus):
//  - "Colonial and Civil War American Fife Music", ABC tidied by Jack Campin (2000)
//    from period bandsmen's tunebooks.
//  - O'Neill's "Music of Ireland" (1903), transcribed by Henrik Norbeck.
//  - Ryan's Mammoth Collection (Boston, 1883), contributed by Ray Davies.
//
// Sources elsewhere, each written out here from the melody alone:
//  - Project Gutenberg's edition of Osborn Oldroyd's "The Good Old Songs We Used to Sing,
//    '61 to '65", made from the 1860s sheet music: Battle Cry of Freedom, The Bonnie Blue
//    Flag, Tenting on the Old Camp Ground. https://www.gutenberg.org/ebooks/21566
//  - flutetunes.com: Lorena.
//
// To add a tune: paste its ABC (single melody line), give it a tempo, done.

export type Style = 'fife' | 'parlor';

/** When a tune is heard. */
export type Where = 'menus' | 'campaign' | 'battle';

export interface TuneDef {
  id: string;
  title: string;
  note: string;
  /** Quarter-note beats per minute. */
  bpm: number;
  style: Style;
  /** Left out, it is a battle march. */
  where?: Where;
  /** Whose song it is: it comes first when the player leads that side. Left out, both sides played it. */
  side?: 'union' | 'confederate';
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
  where: 'menus',
  abc: `M:4/4
L:1/8
K:G
D2|G3 A cBAG|B2d2 g2f>g|e2d2 B>cdB|A4 G2:|
z2|g2f2 e2fg|f2e2 d2z^d|e3 B B2^d2|e2fg g3D|
G3 A cBAG|B2d2 g2f>g|e2d2 B>cdB|A4 G2||`,
};

/** The menus open with the title tune, and these follow it. */
export const MENU_TUNES: TuneDef[] = [
  {
    id: 'lorena',
    title: 'Lorena',
    note: 'By Joseph Philbrick Webster, 1857. A homesick love song, sung in both armies.',
    bpm: 80,
    style: 'parlor',
    where: 'menus',
    abc: `M:4/4
L:1/16
K:G
D2|D6 D3/2F/2 E2D2 B3A|G13/2B/2A E6G2|F6G2 A3G B3A|G14D2|
D6 D3/2F/2 E2D2 B3A|G13/2B/2A E6E2|D6D2 D2D2E2F2|G12 E3E|
E6E2 E2E2 G3G|F14F2|B6F2 F2F2 AGF2|E10 F2GFE2|
D6 D3/2F/2 E2D2 B3A|G13/2B/2A E6E2|D6D2 D2D2E2F2|G14D2|
D6D2 D2D2 B3A|G8 E6G2|F6G2 A2A2 Ac2B|G14||`,
  },
];

/** The campaign map opens with this one. */
export const CAMPAIGN_TUNE: TuneDef = {
  id: 'tenting',
  title: 'Tenting on the Old Camp Ground',
  note: 'By Walter Kittredge, 1863. A weary soldier\'s wish for the war to end.',
  bpm: 84,
  style: 'parlor',
  where: 'campaign',
  abc: `M:4/4
L:1/16
K:A
E2|c4c2B2 A4G2F2|F4E4 E8|E2E4D2 D6C2|C12E4|
c4c4 A6F2|F6E2 E6E2|G6G2 F4E4|A8 z8|
E2E2E2E2 E4D2E2|F2F4F2 F8|E2E2F2F2 A6A2|B16|
c2c2c2B2 A4F2F2|F6F2 A6A2|c6c2 c6B2|A16|
E2E4E2 E8|F2F4F2 F8|E2E2E2E2 F4G4|A14||`,
};

export const MARCHES: TuneDef[] = [
  {
    id: 'battlecry',
    title: 'Battle Cry of Freedom',
    note: 'By George F. Root, 1862. The great Union rallying song.',
    bpm: 112,
    style: 'fife',
    side: 'union',
    abc: `M:4/4
L:1/16
K:Bb
B2c2|d2d2 d3c B4 G3A|B2B2 B3A G8|F4 F3E D2F2 B3c|d8 c4B2c2|
d2d2 d3c B4 G3A|B2B2 B3A G8|F4 F3E D2F2 B3d|c8 B8|
f4 d3e f2g4f2|f4 d3e f8|f4 d3e f2g6|f4 d3B c4 B2c2|
d2d2 d3c B4 G4|B2B2 B3A G8|F4 F3E D2F2 B3d|c8 B4||`,
  },
  {
    id: 'bonnieblue',
    title: 'The Bonnie Blue Flag',
    note: 'Words by Harry McCarthy, 1861, to "The Irish Jaunting Car". A Confederate favourite.',
    bpm: 138,
    style: 'fife',
    side: 'confederate',
    abc: `M:6/8
L:1/8
K:F
C|A2A A2A|BB4B|c2c A2F|G6|f2f e2f|d2c A2F|A2G F2E|F5C|
A2A A2A|BB4B|c2c A2F|G5c|f3 e2f|ddc A2F|A2G F2E|F5c|
f5c|e5c|d2d d2d|c5c|f3 c2c|eed c2B|A2B A2G|F5||`,
  },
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
    side: 'union',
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
