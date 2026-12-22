// Everyone who leads or speaks in a battle: their page on Wikipedia and the years of their life.

import type { Character, Side } from '../engine/types';
import { BATTLES, TUTORIAL } from './index';
import { STORIES, type Story } from './stories';

/** By character id. Anyone new in a battle needs an entry here to get a Wikipedia button in the gallery. */
const LIVES: Record<string, [page: string, years: string]> = {
  ames: ['Adelbert_Ames', '1835–1933'],
  ayres: ['Romeyn_B._Ayres', '1825–1888'],
  dmgregg: ['David_McMurtrie_Gregg', '1833–1916'],
  duffie: ['Alfred_N._Duffié', '1833–1880'],
  hbmcclellan: ['Henry_Brainerd_McClellan', '1840–1916'],
  kilpatrick: ['Hugh_Judson_Kilpatrick', '1836–1881'],
  wejones: ['William_E._Jones', '1824–1864'],
  whflee: ['W._H._F._Lee', '1837–1891'],
  barlow: ['Francis_C._Barlow', '1834–1896'],
  bate: ['William_B._Bate', '1826–1905'],
  berdan: ['Hiram_Berdan', '1824–1893'],
  birney: ['David_B._Birney', '1825–1864'],
  bjohnson: ['Bushrod_Johnson', '1817–1880'],
  blair: ['Francis_Preston_Blair_Jr.', '1821–1875'],
  crittenden: ['Thomas_L._Crittenden', '1819–1893'],
  crook: ['George_Crook', '1828–1890'],
  cwilcox: ['Cadmus_M._Wilcox', '1824–1890'],
  ejohnson: ['Edward_Johnson_(general)', '1816–1873'],
  field: ['Charles_W._Field', '1828–1892'],
  geary: ['John_W._Geary', '1819–1873'],
  gilbert: ['Charles_Champion_Gilbert', '1822–1903'],
  heth: ['Henry_Heth', '1825–1899'],
  kershaw: ['Joseph_B._Kershaw', '1822–1894'],
  merritt: ['Wesley_Merritt', '1834–1910'],
  mitchell: ['Robert_Byington_Mitchell', '1823–1882'],
  pleasonton: ['Alfred_Pleasonton', '1824–1897'],
  potter: ['Robert_Brown_Potter', '1829–1887'],
  reno: ['Jesse_L._Reno', '1823–1862'],
  richardson: ['Israel_B._Richardson', '1815–1862'],
  ricketts: ['James_B._Ricketts', '1817–1887'],
  rotyler: ['Robert_O._Tyler', '1831–1874'],
  rousseau: ['Lovell_Rousseau', '1818–1869'],
  slocum: ['Henry_Warner_Slocum', '1827–1894'],
  sykes: ['George_Sykes', '1822–1880'],
  tgstevenson: ['Thomas_G._Stevenson', '1836–1864'],
  torbert: ['Alfred_Thomas_Archimedes_Torbert', '1833–1880'],
  vancleve: ['Horatio_P._Van_Cleve', '1809–1891'],
  whiting: ['W._H._C._Whiting', '1824–1865'],
  willcox: ['Orlando_B._Willcox', '1823–1907'],
  ajsmith: ['Andrew_Jackson_Smith', '1815–1897'],
  alexander: ['Edward_Porter_Alexander', '1835–1910'],
  anderson: ['Robert_Anderson_(Union_officer)', '1805–1871'],
  aphill: ['A._P._Hill', '1825–1865'],
  apstewart: ['Alexander_P._Stewart', '1821–1908'],
  albertlea: ['Albert_M._Lea', '1808–1891'],
  armistead: ['Lewis_Armistead', '1817–1863'],
  asjohnston: ['Albert_Sidney_Johnston', '1803–1862'],
  barry: ['William_Farquhar_Barry', '1818–1879'],
  beauregard: ['P._G._T._Beauregard', '1818–1893'],
  bee: ['Barnard_E._Bee', '1824–1861'],
  bowen: ['John_S._Bowen', '1830–1863'],
  bragg: ['Braxton_Bragg', '1817–1876'],
  breckinridge: ['John_C._Breckinridge', '1821–1875'],
  buckner: ['Simon_Bolivar_Buckner', '1823–1914'],
  buell: ['Don_Carlos_Buell', '1818–1898'],
  buford: ['John_Buford', '1826–1863'],
  burnside: ['Ambrose_Burnside', '1824–1881'],
  butterfield: ['Daniel_Butterfield', '1831–1901'],
  cfsmith: ['Charles_Ferguson_Smith', '1807–1862'],
  chamberlain: ['Joshua_Chamberlain', '1828–1914'],
  cheatham: ['Benjamin_F._Cheatham', '1820–1886'],
  cleburne: ['Patrick_Cleburne', '1828–1864'],
  couch: ['Darius_N._Couch', '1822–1897'],
  cox: ['Jacob_D._Cox', '1828–1900'],
  custer: ['George_Armstrong_Custer', '1839–1876'],
  dhhill: ['Daniel_Harvey_Hill', '1821–1889'],
  dodge: ['Grenville_M._Dodge', '1831–1916'],
  doubleday: ['Abner_Doubleday', '1819–1893'],
  early: ['Jubal_Early', '1816–1894'],
  edwardlea: ['Edward_Lea', 'died 1863'],
  emory: ['William_H._Emory', '1811–1887'],
  evans: ['Nathan_George_Evans', '1824–1868'],
  ewell: ['Richard_S._Ewell', '1817–1872'],
  fitzlee: ['Fitzhugh_Lee', '1835–1905'],
  floyd: ['John_B._Floyd', '1806–1863'],
  forrest: ['Nathan_Bedford_Forrest', '1821–1877'],
  franklin: ['William_B._Franklin', '1823–1903'],
  garfield: ['James_A._Garfield', '1831–1881'],
  getty: ['George_W._Getty', '1819–1901'],
  gibbon: ['John_Gibbon', '1827–1896'],
  gordon: ['John_B._Gordon', '1832–1904'],
  // Hampton Roads
  cjones: ['Catesby_ap_Roger_Jones', '1821–1877'],
  jbsmith: ['Joseph_B._Smith', '1826–1862'],
  jrtucker: ['John_Randolph_Tucker_(naval_officer)', '1812–1883'],
  sdgreene: ['Samuel_Greene_(naval_officer)', '1839–1884'],
  vanbrunt: ['Gershom_Jacques_Van_Brunt', '1798–1863'],
  worden: ['John_Lorimer_Worden', '1818–1897'],
  alden: ['James_Alden_Jr.', '1810–1877'],
  buchanan: ['Franklin_Buchanan', '1800–1874'],
  craven: ['Tunis_Craven', '1813–1864'],
  drayton: ['Percival_Drayton', '1812–1865'],
  farragut: ['David_Farragut', '1801–1870'],
  jdjohnston: ['James_D._Johnston', '1817–1896'],
  jouett: ['James_Edward_Jouett', '1826–1902'],
  page: ['Richard_Lucian_Page', '1807–1901'],
  granger: ['Gordon_Granger', '1821–1876'],
  grant: ['Ulysses_S._Grant', '1822–1885'],
  gregg: ['Maxcy_Gregg', '1814–1862'],
  griffin: ['Charles_Griffin', '1825–1867'],
  hampton: ['Wade_Hampton_III', '1818–1902'],
  hancock: ['Winfield_Scott_Hancock', '1824–1886'],
  hardee: ['William_J._Hardee', '1815–1873'],
  hayes: ['Rutherford_B._Hayes', '1822–1893'],
  hazen: ['William_Babcock_Hazen', '1830–1887'],
  heintzelman: ['Samuel_P._Heintzelman', '1805–1880'],
  hoke: ['Robert_Hoke', '1837–1912'],
  hood: ['John_Bell_Hood', '1831–1879'],
  hooker: ['Joseph_Hooker', '1814–1879'],
  hovey: ['Alvin_Peterson_Hovey', '1821–1891'],
  howard: ['Oliver_Otis_Howard', '1830–1909'],
  hunter: ['David_Hunter', '1802–1886'],
  hurlbut: ['Stephen_A._Hurlbut', '1815–1882'],
  jackson: ['Stonewall_Jackson', '1824–1863'],
  jcdavis: ['Jefferson_C._Davis', '1828–1879'],
  johnston: ['Joseph_E._Johnston', '1807–1891'],
  kearny: ['Philip_Kearny', '1815–1862'],
  kirbysmith: ['Edmund_Kirby_Smith', '1824–1893'],
  leggett: ['Mortimer_Dormer_Leggett', '1821–1896'],
  leonsmith: ['Leon_Smith_(naval_commander)', '1829–1869'],
  lewwallace: ['Lew_Wallace', '1827–1905'],
  logan: ['John_A._Logan', '1826–1886'],
  longstreet: ['James_Longstreet', '1821–1904'],
  loring: ['William_Wing_Loring', '1818–1886'],
  lyon: ['Nathaniel_Lyon', '1818–1861'],
  magruder: ['John_B._Magruder', '1807–1871'],
  mansfield: ['Joseph_K._Mansfield', '1803–1862'],
  mcarthur: ['John_McArthur_(general)', '1826–1906'],
  mcclellan: ['George_B._McClellan', '1826–1885'],
  mcclernand: ['John_A._McClernand', '1812–1900'],
  mccook: ['Alexander_McDowell_McCook', '1831–1903'],
  mcculloch: ['Benjamin_McCulloch', '1811–1862'],
  mcdowell: ['Irvin_McDowell', '1818–1885'],
  mclaws: ['Lafayette_McLaws', '1821–1897'],
  myer: ['Albert_J._Myer', '1828–1880'],
  mcpherson: ['James_B._McPherson', '1828–1864'],
  meade: ['George_Meade', '1815–1872'],
  meagher: ['Thomas_Francis_Meagher', '1823–1867'],
  opdycke: ['Emerson_Opdycke', '1830–1884'],
  peabody: ['Everett_Peabody', '1830–1862'],
  pearce: ['Nicholas_Bartlett_Pearce', '1828–1894'],
  pegram: ['William_Pegram', '1841–1865'],
  pemberton: ['John_C._Pemberton', '1814–1881'],
  pickett: ['George_Pickett', '1825–1875'],
  pillow: ['Gideon_Johnson_Pillow', '1806–1878'],
  polk: ['Leonidas_Polk', '1806–1864'],
  pope: ['John_Pope_(general)', '1822–1892'],
  porter: ['Fitz_John_Porter', '1822–1901'],
  prentiss: ['Benjamin_Prentiss', '1819–1901'],
  price: ['Sterling_Price', '1809–1867'],
  ramseur: ['Stephen_Dodson_Ramseur', '1837–1864'],
  relee: ['Robert_E._Lee', '1807–1870'],
  renshaw: ['William_B._Renshaw', 'died 1863'],
  reynolds: ['John_F._Reynolds', '1820–1863'],
  rhanderson: ['Richard_H._Anderson_(general)', '1821–1879'],
  rodes: ['Robert_E._Rodes', '1829–1864'],
  rosecrans: ['William_Rosecrans', '1819–1898'],
  ruggles: ['Daniel_Ruggles', '1810–1897'],
  schofield: ['John_Schofield', '1831–1906'],
  schurz: ['Carl_Schurz', '1829–1906'],
  sdlee: ['Stephen_D._Lee', '1833–1908'],
  sedgwick: ['John_Sedgwick', '1813–1864'],
  seymour: ['Truman_Seymour', '1824–1891'],
  sheridan: ['Philip_Sheridan', '1831–1888'],
  sherman: ['William_Tecumseh_Sherman', '1820–1891'],
  sickles: ['Daniel_Sickles', '1819–1914'],
  sigel: ['Franz_Sigel', '1824–1902'],
  stanley: ['David_S._Stanley', '1828–1902'],
  starkweather: ['John_Converse_Starkweather', '1829–1890'],
  steedman: ['James_B._Steedman', '1817–1883'],
  stevenson: ['Carter_L._Stevenson', '1817–1888'],
  stuart: ['J._E._B._Stuart', '1833–1864'],
  sturgis: ['Samuel_D._Sturgis', '1822–1889'],
  sumner: ['Edwin_Vose_Sumner', '1797–1863'],
  thomas: ['George_Henry_Thomas', '1816–1870'],
  tilghman: ['Lloyd_Tilghman', '1816–1863'],
  toombs: ['Robert_Toombs', '1810–1885'],
  totten: ['James_Totten', '1818–1871'],
  tyler: ['Daniel_Tyler', '1799–1882'],
  upton: ['Emory_Upton', '1839–1881'],
  wadsworth: ['James_S._Wadsworth', '1807–1864'],
  wainwright: ['Jonathan_Mayhew_Wainwright_II', '1821–1863'],
  warren: ['Gouverneur_K._Warren', '1830–1882'],
  webster: ['Joseph_Dana_Webster', '1811–1876'],
  weightman: ['Richard_Hanson_Weightman', '1816–1861'],
  wfsmith: ['William_Farrar_Smith', '1824–1903'],
  wheeler: ['Joseph_Wheeler', '1836–1906'],
  whlwallace: ['W._H._L._Wallace', '1821–1862'],
  wilder: ['John_T._Wilder', '1830–1917'],
  wilson: ['James_H._Wilson', '1837–1925'],
  woodt: ['Thomas_J._Wood', '1823–1906'],
  wright: ['Horatio_Wright', '1820–1899'],
};

/** Politicians. They have portraits, but are in no battle yet. */
const POLITICIANS: [id: string, name: string, side: Side, page: string, years: string, offices: string[]][] = [
  ['lincoln', 'Abraham Lincoln', 'union', 'Abraham_Lincoln', '1809–1865', ['President of the United States, 1861 to 1865']],
  ['seward', 'William H. Seward', 'union', 'William_H._Seward', '1801–1872', ['Secretary of State, 1861 to 1869']],
  ['stanton', 'Edwin M. Stanton', 'union', 'Edwin_Stanton', '1814–1869', ['Secretary of War, 1862 to 1868']],
  ['chase', 'Salmon P. Chase', 'union', 'Salmon_P._Chase', '1808–1873', ['Secretary of the Treasury, 1861 to 1864', 'Chief Justice of the United States from December 1864']],
  ['welles', 'Gideon Welles', 'union', 'Gideon_Welles', '1802–1878', ['Secretary of the Navy, 1861 to 1869']],
  ['ajohnson', 'Andrew Johnson', 'union', 'Andrew_Johnson', '1808–1875', ['Senator from Tennessee until 1862, then its military governor', 'Vice President in March 1865, and President after Lincoln was killed that April']],
  ['stevens', 'Thaddeus Stevens', 'union', 'Thaddeus_Stevens', '1792–1868', ['Congressman from Pennsylvania', 'A leader of the Radical Republicans, who pressed for an end to slavery and for equal rights']],
  ['douglass', 'Frederick Douglass', 'union', 'Frederick_Douglass', '1818–1895', ['Writer, speaker and leader in the fight against slavery, which he had escaped in 1838', 'Recruited Black soldiers for the Union army. Two of his sons served in the 54th Massachusetts.']],
  ['jeffdavis', 'Jefferson Davis', 'confederate', 'Jefferson_Davis', '1808–1889', ['President of the Confederate States, 1861 to 1865']],
  ['stephens', 'Alexander H. Stephens', 'confederate', 'Alexander_H._Stephens', '1812–1883', ['Vice President of the Confederate States, 1861 to 1865']],
  ['benjamin', 'Judah P. Benjamin', 'confederate', 'Judah_P._Benjamin', '1811–1884', ['Attorney General in 1861, then Secretary of War', 'Secretary of State, 1862 to 1865']],
  ['seddon', 'James A. Seddon', 'confederate', 'James_Seddon', '1815–1880', ['Secretary of War, 1862 to 1865']],
  ['mallory', 'Stephen R. Mallory', 'confederate', 'Stephen_Mallory', '1812–1873', ['Secretary of the Navy, 1861 to 1865']],
  ['memminger', 'Christopher G. Memminger', 'confederate', 'Christopher_Memminger', '1803–1888', ['Secretary of the Treasury, 1861 to 1864']],
  ['reagan', 'John H. Reagan', 'confederate', 'John_H._Reagan', '1818–1905', ['Postmaster General, 1861 to 1865']],
  ['vance', 'Zebulon B. Vance', 'confederate', 'Zebulon_Vance', '1830–1894', ['Colonel of the 26th North Carolina Infantry, 1861 to 1862', 'Governor of North Carolina, 1862 to 1865']],
];

/** Ordinary people, invented. They have portraits, but are in no battle yet. */
const ORDINARY: [id: string, name: string, side: Side | 'neutral', about: string][] = [
  ['u_private', 'Union private', 'union', 'Most Union soldiers were volunteers in regiments raised by their home states.'],
  ['u_sergeant', 'Union sergeant', 'union', 'About 180,000 Black men served in the Union army. Black regiments fought at Nashville.'],
  ['drummer', 'Drummer boy', 'union', 'Drum calls told the men when to wake, eat, march and fight. Some drummers were barely in their teens.'],
  ['gunner', 'Artillery sergeant', 'union', 'A sergeant was in charge of each gun and its crew.'],
  ['c_private', 'Confederate private', 'confederate', 'Most Confederate soldiers fought on foot. From 1862, many were drafted.'],
  ['veteran', 'Veteran', 'confederate', 'When gray cloth ran short, many wore homespun dyed a yellowish brown called butternut.'],
  ['boy', 'Boy soldier', 'confederate', 'From 1864, the Confederacy drafted boys of 17 for its reserves. Younger ones often lied about their age.'],
  ['c_sergeant', 'Confederate sergeant', 'confederate', 'Sergeants kept the line straight and the men moving forward.'],
  ['nurse', 'Nurse', 'neutral', 'Thousands of women nursed the sick and wounded, in hospitals and close to the battlefields.'],
  ['surgeon', 'Army surgeon', 'neutral', 'Surgeons worked for days after a battle. Disease still killed more soldiers than bullets did.'],
  ['chaplain', 'Chaplain', 'neutral', 'Chaplains led prayers, wrote letters for the men and sat with the dying.'],
  ['telegrapher', 'Telegraph operator', 'neutral', 'The telegraph carried orders and news between armies and capitals in minutes.'],
  ['reporter', 'Newspaper reporter', 'neutral', 'Reporters followed the armies and sent their stories home by telegraph, rail and horse.'],
  ['farmer', 'Farmer', 'neutral', 'Many battles were fought across farms, and both armies took food, fences and animals.'],
  ['freedwoman', 'Freedwoman', 'neutral', 'Hundreds of thousands of people escaped slavery by reaching the Union lines.'],
  ['freedman', 'Freedman', 'neutral', 'Many men who had escaped slavery worked for the Union army, or joined it.'],
];

export type Tab = Side | 'politicians' | 'people';

export interface Person {
  character: Character;
  tab: Tab;
  years: string;
  wikipedia: string | null;
  /** What to say about them. For a commander, their battles in date order and their place in each. */
  about: string[];
  /** A quote or an anecdote. */
  story: Story | null;
}

/** The family name, for sorting: "Van Cleve" for Horatio P. Van Cleve, "Blair" for Frank P. Blair Jr. */
const surname = (name: string) => {
  const words = name.replace(/"[^"]*"/g, ' ').replace(/,?\s+(Jr\.|Sr\.|II|III)$/, '').trim().split(/\s+/);
  let i = words.length - 1;
  while (i > 1 && /^(van|von|de|du|den|der|la|le)$/i.test(words[i - 1])) i--;
  return words.slice(i).join(' ');
};

const link = (page: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(page)}`;

/** Everyone with a portrait except the narrator: commanders by last name, then politicians and ordinary people. */
export function everyone(): Person[] {
  const people = new Map<string, Person>();
  for (const battle of [TUTORIAL, ...BATTLES]) {
    for (const ch of battle.characters) {
      if (ch.side === 'neutral') continue;
      const life = LIVES[ch.id];
      const p = people.get(ch.id) ?? { character: ch, tab: ch.side, years: life?.[1] ?? '', wikipedia: life ? link(life[0]) : null, about: [], story: STORIES[ch.id] ?? null };
      // some battles use a shorter name than others
      if (ch.name.length > p.character.name.length) p.character = ch;
      p.about.push(`${battle.title}: ${ch.title}`);
      people.set(ch.id, p);
    }
  }
  const commanders = [...people.values()].sort((a, b) => surname(a.character.name).localeCompare(surname(b.character.name)) || a.character.name.localeCompare(b.character.name));
  return [
    ...commanders,
    ...POLITICIANS.map(([id, name, side, page, years, about]): Person => ({ character: { id, name, title: '', side }, tab: 'politicians', years, wikipedia: link(page), about, story: STORIES[id] ?? null })),
    ...ORDINARY.map(([id, name, side, about]): Person => ({ character: { id, name, title: '', side }, tab: 'people', years: '', wikipedia: null, about: [about], story: STORIES[id] ?? null })),
  ];
}
