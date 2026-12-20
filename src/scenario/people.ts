// Everyone who leads or speaks in a battle: their page on Wikipedia and the years of their life.

import type { Character } from '../engine/types';
import { BATTLES, TUTORIAL } from './index';

/** By character id. Anyone new in a battle needs an entry here to get a Wikipedia button in the gallery. */
const LIVES: Record<string, [page: string, years: string]> = {
  ajsmith: ['Andrew_Jackson_Smith', '1815–1897'],
  alexander: ['Edward_Porter_Alexander', '1835–1910'],
  anderson: ['Robert_Anderson_(Union_officer)', '1805–1871'],
  aphill: ['A._P._Hill', '1825–1865'],
  apstewart: ['Alexander_P._Stewart', '1821–1908'],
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
  lewwallace: ['Lew_Wallace', '1827–1905'],
  logan: ['John_A._Logan', '1826–1886'],
  longstreet: ['James_Longstreet', '1821–1904'],
  loring: ['William_Wing_Loring', '1818–1886'],
  lyon: ['Nathaniel_Lyon', '1818–1861'],
  mansfield: ['Joseph_K._Mansfield', '1803–1862'],
  mcarthur: ['John_McArthur_(general)', '1826–1906'],
  mcclellan: ['George_B._McClellan', '1826–1885'],
  mcclernand: ['John_A._McClernand', '1812–1900'],
  mccook: ['Alexander_McDowell_McCook', '1831–1903'],
  mcculloch: ['Benjamin_McCulloch', '1811–1862'],
  mcdowell: ['Irvin_McDowell', '1818–1885'],
  mclaws: ['Lafayette_McLaws', '1821–1897'],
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

export interface Person {
  character: Character;
  years: string;
  wikipedia: string | null;
  /** The battles they are in, in date order, with their place in each. */
  battles: { title: string; role: string }[];
}

const surname = (name: string) => name.split(' ').at(-1) ?? name;

/** Everyone in the game except the narrator, by last name. */
export function everyone(): Person[] {
  const people = new Map<string, Person>();
  for (const battle of [TUTORIAL, ...BATTLES]) {
    for (const ch of battle.characters) {
      if (ch.side === 'neutral') continue;
      const life = LIVES[ch.id];
      const p = people.get(ch.id) ?? { character: ch, years: life?.[1] ?? '', wikipedia: life ? `https://en.wikipedia.org/wiki/${encodeURIComponent(life[0])}` : null, battles: [] };
      // some battles use a shorter name than others
      if (ch.name.length > p.character.name.length) p.character = ch;
      p.battles.push({ title: battle.title, role: ch.title });
      people.set(ch.id, p);
    }
  }
  return [...people.values()].sort((a, b) => surname(a.character.name).localeCompare(surname(b.character.name)) || a.character.name.localeCompare(b.character.name));
}
