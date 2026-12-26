// Everyone on the People screen. Whoever leads or speaks in a battle is there by themself, with or without a portrait; LIVES
// adds their page on Wikipedia and the years of their life. People who are in no battle are in the lists further down.

import type { Character, Scenario, Side } from '../engine/types';
import { BATTLES, TUTORIAL } from './index';
import { STORIES, type Story } from './stories';

/** By character id. Anyone new in a battle needs an entry here to get a Wikipedia button on the People screen. */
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
  // New Orleans; Kennon has no article of his own
  tbailey: ['Theodorus_Bailey_(naval_officer)', '1805–1877'],
  csboggs: ['Charles_S._Boggs', '1811–1888'],
  hhbell: ['Henry_H._Bell', '1808–1868'],
  warley: ['Alexander_F._Warley', ''],
  huger: ['Thomas_B._Huger', 'died 1862'],
  kennon: ['CSS_Governor_Moore', '1830–1890'],
  jkduncan: ['Johnson_K._Duncan', '1827–1862'],
  ddporter: ['David_Dixon_Porter', '1813–1891'],
  // Island No. 10
  foote: ['Andrew_Hull_Foote', '1806–1863'],
  jwbissell: ['Josiah_W._Bissell', '1818–1891'],
  eapaine: ['Eleazer_A._Paine', '1815–1882'],
  schamilton: ['Schuyler_Hamilton', '1822–1903'],
  mackall: ['William_W._Mackall', '1817–1891'],
  hollins: ['George_N._Hollins', '1799–1878'],
  lmwalker: ['Lucius_M._Walker', '1829–1863'],
  gantt: ['Edward_W._Gantt', '1829–1874'],
  // Fort Sumter
  // Resaca
  bharrison: ['Benjamin_Harrison', '1833–1901'],
  bierce: ['Ambrose_Bierce', '1842–about 1914'],
  // Petersburg
  hinks: ['Edward_Winslow_Hincks', '1830–1894'],
  hawise: ['Henry_A._Wise', '1806–1876'],
  kautz: ['August_Kautz', '1828–1895'],
  dearing: ['James_Dearing', '1840–1865'],
  // Third Winchester
  darussell: ['David_Allen_Russell', '1820–1864'],
  averell: ['William_W._Averell', '1832–1900'],
  // Westport
  shelby: ['Joseph_O._Shelby', '1830–1897'],
  marmaduke: ['John_S._Marmaduke', '1833–1887'],
  blunt: ['James_G._Blunt', '1826–1881'],
  jennison: ['Charles_R._Jennison', '1834–1884'],
  fagan: ['James_Fleming_Fagan', '1828–1893'],
  // Prairie Grove
  hindman: ['Thomas_C._Hindman', '1828–1868'],
  herron: ['Francis_J._Herron', '1837–1902'],
  // Second Fort Fisher
  ahterry: ['Alfred_Terry', '1827–1890'],
  nmcurtis: ['Newton_Martin_Curtis', '1835–1910'],
  gpennypacker: ['Galusha_Pennypacker', '1844–1916'],
  wlamb: ['William_Lamb_(Confederate_States_Army_officer)', '1835–1909'],
  // Jonesborough
  baird: ['Absalom_Baird', '1824–1905'],
  dgovan: ['Daniel_Govan', '1829–1911'],
  jhlewis: ['Joseph_Horace_Lewis', '1824–1904'],
  gpeste: ['George_P._Estey', '1829–1881'],
  // Appomattox Court House
  bgrimes: ['Bryan_Grimes', '1828–1880'],
  rmackenzie: ['Ranald_S._Mackenzie', '1840–1889'],
  eparker: ['Ely_S._Parker', '1828–1895'],
  wmclean: ['Wilmer_McLean', '1814–1882'],
  // First Winchester
  rtaylor: ['Richard_Taylor_(Confederate_general)', '1826–1879'],
  cswinder: ['Charles_Sidney_Winder', '1829–1862'],
  crwheat: ['Chatham_Roberdeau_Wheat', '1826–1862'],
  jwlatimer: ['Joseph_W._Latimer', '1843–1863'],
  ghgordon: ['George_Henry_Gordon', '1823–1886'],
  // Monocacy
  etyler: ['Erastus_B._Tyler', '1822–1891'],
  sewardjr: ['William_H._Seward_Jr.', '1839–1920'],
  gedavis: ['George_E._Davis_(Medal_of_Honor)', '1839–1926'],
  mccausland: ['John_McCausland', '1836–1927'],
  clevans: ['Clement_A._Evans', '1833–1911'],
  // New Market
  stahel: ['Julius_Stahel', '1825–1912'],
  thoburn: ['Joseph_Thoburn', '1825–1864'],
  hadupont: ['Henry_A._du_Pont', '1838–1926'],
  wharton: ['Gabriel_C._Wharton', '1824–1906'],
  gspatton: ['George_S._Patton_Sr.', '1833–1864'],
  imboden: ['John_D._Imboden', '1823–1895'],
  shipp: ['Scott_Shipp', '1839–1917'],
  // Fort Sanders
  snbenjamin: ['Samuel_Nicoll_Benjamin', '1839–1886'],
  fwjudge: ['Francis_W._Judge', '1838–1904'],
  bghumphreys: ['Benjamin_G._Humphreys', '1808–1882'],
  gbryan: ['Goode_Bryan', '1811–1885'],
  // Fort Wagner
  gillmore: ['Quincy_Adams_Gillmore', '1825–1888'],
  gcstrong: ['George_Crockett_Strong', '1832–1863'],
  hsputnam: ['Haldimand_S._Putnam', '1835–1863'],
  rgshaw: ['Robert_Gould_Shaw', '1837–1863'],
  whcarney: ['William_Harvey_Carney', '1840–1908'],
  lhdouglass: ['Lewis_Henry_Douglass', '1840–1908'],
  gaillard: ['Peter_Charles_Gaillard', '1812–1889'],
  jhagood: ['Johnson_Hagood_(governor)', '1829–1898'],
  // Glorieta Pass; Raguet, Shropshire and Valle have no articles of their own
  slough: ['John_P._Slough', '1829–1867'],
  tappan: ['Samuel_F._Tappan', '1831–1913'],
  chivington: ['John_Chivington', '1821–1894'],
  mchaves: ['Manuel_Antonio_Chaves', '1818–1889'],
  scurry: ['William_Read_Scurry', '1821–1864'],
  pyron: ['Charles_L._Pyron', '1819–1869'],
  raguet: ['Battle_of_Glorieta_Pass', 'died 1862'],
  shropshire: ['Battle_of_Glorieta_Pass', 'died 1862'],
  valle: ['Battle_of_Glorieta_Pass', ''],
  // Kennesaw Mountain; Martin has no article of his own
  harker: ['Charles_Garrison_Harker', '1837–1864'],
  danmccook: ['Daniel_McCook_Jr.', '1834–1864'],
  sgfrench: ['Samuel_Gibbs_French', '1818–1910'],
  cockrell: ['Francis_Cockrell', '1834–1915'],
  maney: ['George_Maney', '1826–1901'],
  whmartin: ['1st_Arkansas_Infantry_Regiment_(Confederate)', ''],
  watkins: ['Samuel_R._Watkins', '1839–1901'],
  // Vicksburg; Griffith has no article of his own
  jegriffith: ['Railroad_Redoubt', ''],
  steele: ['Frederick_Steele', '1819–1868'],
  jhforney: ['John_Horace_Forney', '1829–1902'],
  martinsmith: ['Martin_Luther_Smith', '1819–1866'],
  waul: ['Thomas_Neville_Waul', '1813–1903'],
  // Plum Point Bend
  stembel: ['Roger_N._Stembel', '1810–1900'],
  kilty: ['Augustus_Kilty', '1807–1879'],
  // Fort Henry
  wdporter: ['William_D._Porter', '1808–1864'],
  slphelps: ['Seth_Ledyard_Phelps', '1824–1885'],
  heiman: ['Adolphus_Heiman', '1809–1862'],
  // Fort Sumter
  jgfoster: ['John_G._Foster', '1823–1874'],
  njhall: ['Norman_J._Hall', '1837–1867'],
  gvfox: ['Gustavus_Fox', '1821–1883'],
  rsripley: ['Roswell_S._Ripley', '1823–1887'],
  pryor: ['Roger_Atkinson_Pryor', '1828–1919'],
  wigfall: ['Louis_Wigfall', '1816–1874'],
  // Bentonville
  carlin: ['William_Carlin', '1829–1903'],
  jdmorgan: ['James_D._Morgan', '1810–1896'],
  taliaferro: ['William_B._Taliaferro', '1822–1898'],
  aswilliams: ['Alpheus_S._Williams', '1810–1878'],
  // Sailor's Creek
  tomcuster: ['Thomas_Custer', '1845–1876'],
  custislee: ['Custis_Lee', '1832–1913'],
  humphreys: ['Andrew_A._Humphreys', '1810–1883'],
  keifer: ['J._Warren_Keifer', '1836–1932'],
  // Malvern Hill
  hunt: ['Henry_Jackson_Hunt', '1819–1889'],
  chilton: ['Robert_H._Chilton', '1815–1879'],
  trimble: ['Isaac_R._Trimble', '1802–1888'],
  // Chantilly
  isstevens: ['Isaac_Stevens', '1818–1862'],
  hstevens: ['Hazard_Stevens', '1842–1918'],
  poe: ['Orlando_Metcalfe_Poe', '1832–1895'],
  lawton: ['Alexander_Lawton', '1818–1896'],
  lobranch: ["Lawrence_O'Bryan_Branch", '1820–1862'],
  // Olustee
  jrhawley: ['Joseph_R._Hawley', '1826–1905'],
  fribley: ['8th_United_States_Colored_Infantry_Regiment', 'died 1864'],
  wbarton: ['48th_New_York_Infantry_Regiment', '1835–1891'],
  jmontgomery: ['James_Montgomery_(colonel)', '1814–1871'],
  hallowell: ['Edward_Needles_Hallowell', '1836–1871'],
  swails: ['Stephen_Atkins_Swails', '1832–1900'],
  finegan: ['Joseph_Finegan', '1814–1885'],
  colquitt: ['Alfred_H._Colquitt', '1824–1894'],
  gpharrison: ['George_P._Harrison_Jr.', '1841–1922'],
  // Iuka
  ord: ['Edward_Ord', '1818–1883'],
  sanborn: ['John_B._Sanborn', '1826–1904'],
  sears: ['Cyrus_Sears', '1832–1909'],
  whitfield: ['John_Wilkins_Whitfield', '1818–1879'],
  // Pea Ridge
  curtis: ['Samuel_Ryan_Curtis', '1805–1866'],
  osterhaus: ['Peter_Joseph_Osterhaus', '1823–1917'],
  asboth: ['Alexander_Asboth', '1811–1868'],
  eacarr: ['Eugene_Asa_Carr', '1830–1910'],
  hlittle: ['Lewis_Henry_Little', '1817–1862'],
  mcintosh: ['James_M._McIntosh', '1828–1862'],
  apike: ['Albert_Pike', '1809–1891'],
  watie: ['Stand_Watie', '1806–1871'],
  // Williamsport
  jaharman: ['John_A._Harman', '1824–1874'],
  // Seven Pines
  lowe: ['Thaddeus_S._C._Lowe', '1832–1913'],
  keyes: ['Erasmus_D._Keyes', '1810–1895'],
  casey: ['Silas_Casey', '1807–1882'],
  naglee: ['Henry_Morris_Naglee', '1815–1886'],
  gwsmith: ['Gustavus_Woodson_Smith', '1821–1896'],
  pettigrew: ['J._Johnston_Pettigrew', '1828–1863'],
  hatton: ['Robert_H._Hatton', '1826–1862'],
  mjenkins: ['Micah_Jenkins', '1835–1864'],
  bhuger: ['Benjamin_Huger_(general)', '1805–1877'],
  // Corinth
  cshamilton: ['Charles_Smith_Hamilton', '1822–1891'],
  tadavies: ['Thomas_Alfred_Davies', '1809–1899'],
  mckean: ['Thomas_J._McKean', '1810–1870'],
  hackleman: ['Pleasant_A._Hackleman', '1814–1862'],
  oglesby: ['Richard_J._Oglesby', '1824–1899'],
  jwfuller: ['John_W._Fuller', '1827–1891'],
  mower: ['Joseph_A._Mower', '1827–1870'],
  oldabe: ['Old_Abe', '1861–1881'],
  vandorn: ['Earl_Van_Dorn', '1820–1863'],
  hebert: ['Louis_Hébert_(colonel)', '1820–1901'],
  megreen: ['Martin_E._Green', '1815–1863'],
  dhmaury: ['Dabney_H._Maury', '1822–1900'],
  cabell: ['William_Lewis_Cabell', '1827–1911'],
  wprogers: ['William_Peleg_Rogers', '1819–1862'],
  mlovell: ['Mansfield_Lovell', '1822–1884'],
  // Port Hudson; Steedman and Miles have no article of their own
  banks: ['Nathaniel_P._Banks', '1816–1894'],
  weitzel: ['Godfrey_Weitzel', '1835–1884'],
  gardner: ['Franklin_Gardner', '1823–1873'],
  dwight: ['William_Dwight', '1831–1888'],
  cailloux: ['Andre_Cailloux', '1825–1863'],
  grover: ['Cuvier_Grover', '1828–1885'],
  augur: ['Christopher_C._Augur', '1821–1898'],
  twsherman: ['Thomas_W._Sherman', '1813–1879'],
  dow: ['Neal_Dow', '1804–1897'],
  grierson: ['Benjamin_Grierson', '1826–1911'],
  igwsteedman: ['Siege_of_Port_Hudson', ''],
  beall: ['William_Beall', '1825–1883'],
  wrmiles: ['Siege_of_Port_Hudson', ''],
  // The Crater
  pleasants: ['Henry_Pleasants', '1833–1880'],
  reese: ['Battle_of_the_Crater', ''],
  ledlie: ['James_H._Ledlie', '1832–1882'],
  ferrero: ['Edward_Ferrero', '1831–1899'],
  hgthomas: ['Henry_Goddard_Thomas', '1837–1897'],
  dorsey: ['Decatur_Dorsey', 'about 1836–1891'],
  selliott: ['Stephen_Elliott_Jr.', '1830–1866'],
  mahone: ['William_Mahone', '1826–1895'],
  weisiger: ['David_A._Weisiger', '1818–1899'],
  // Memphis
  chdavis: ['Charles_Henry_Davis', '1807–1877'],
  awellet: ['Alfred_W._Ellet', '1820–1895'],
  ellet: ['Charles_Ellet_Jr.', '1810–1862'],
  walke: ['Henry_Walke', '1809–1896'],
  jemontgomery: ['James_E._Montgomery', ''],
  mjthompson: ['M._Jeff_Thompson', '1826–1876'],
  // Hampton Roads
  cjones: ['Catesby_ap_Roger_Jones', '1821–1877'],
  // these three have no articles of their own
  burrell: ['42nd_Massachusetts_Infantry_Regiment', ''],
  collins: ['USS_Tecumseh_(1863)', ''],
  gumorris: ['USS_Cumberland_(1842)', '1830–1875'],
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
  letterman: ['Jonathan_Letterman', '1824–1872'],
  hmcguire: ['Hunter_McGuire', '1835–1900'],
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

/** Politicians. Those who also turn up in a battle stay here, with the battle added. */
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

/**
 * People with a portrait who are waiting for a battle, or who only led a division in one and never speak: the armies tab of the select
 * screen shows those. Once one is among the characters of a battle, that entry is shown instead.
 */
const WAITING: [id: string, name: string, side: Side, page: string, years: string, about: string][] = [
  ['ericsson', 'John Ericsson', 'union', 'John_Ericsson', '1803–1889', 'The Swedish-born inventor who designed the Monitor.'],
  ['mmcrocker', 'Marcellus M. Crocker', 'union', 'Marcellus_M._Crocker', '1830–1865', 'Led the Iowa Brigade at Corinth, and a division at Champion Hill. His men marched so fast that they were called "Crocker\'s Greyhounds". He was dying of consumption the whole time, and called it "my old bronchial difficulty".'],
  ['nbbuford', 'Napoleon B. Buford', 'union', 'Napoleon_Bonaparte_Buford', '1807–1883', 'Led a brigade at Corinth. The older half-brother of John Buford of Gettysburg, and named after the emperor, who was still in business at the time.'],
  ['villepigue', 'John B. Villepigue', 'confederate', 'John_Bordenave_Villepigue', '1830–1862', 'Held Fort Pillow under the fire of the Union gunboats, and led a brigade at Corinth. He died five weeks after the battle, at 32. It is said "VIL-uh-pig".'],
  ['arust', 'Albert Rust', 'confederate', 'Albert_Rust', 'about 1818–1870', 'Led a brigade at Corinth. As a congressman in 1856 he did not care for an article by Horace Greeley, so he hit him on the head outside the Capitol, and later again with a cane.'],
  ['vandever', 'William Vandever', 'union', 'William_Vandever', '1817–1893', 'Led a brigade at Pea Ridge while he was still a congressman from Iowa. Another congressman asked if that was allowed, and the House put off the question for months. He was later elected again, from California.'],
  ['wyslack', 'William Y. Slack', 'confederate', 'William_Y._Slack', '1816–1862', "Wounded in the hip at Wilson's Creek, and again at Pea Ridge, close to the same place. He died two weeks later. The Confederacy made him a general in April, perhaps without knowing that he was dead."],
  ['greer', 'Elkanah Greer', 'confederate', 'Elkanah_Greer', '1825–1877', 'Led the 3rd Texas Cavalry at Pea Ridge. Before the war he was grand commander of the Knights of the Golden Circle, who meant to conquer Mexico for slavery, and did not get round to it.'],
  ['jmpalmer', 'John M. Palmer', 'union', 'John_M._Palmer_(politician)', '1817–1900', 'Led a division at Island No. 10 and after. Later governor of Illinois, and in 1896 he ran for president.'],
  ['mccown', 'John P. McCown', 'confederate', 'John_P._McCown', '1815–1879', "Held New Madrid in 1862, and led a division at Stones River. Before the war he collected birds on the Rio Grande, and one of them was named after him."],
  ['steinwehr', 'Adolph von Steinwehr', 'union', 'Adolph_von_Steinwehr', '1822–1877', 'Led a division of the XI Corps, many of them Germans like himself, at Chancellorsville and Gettysburg. A baron from Brunswick, whose grandfather was a general under Frederick the Great.'],
  ['whfrench', 'William H. French', 'union', 'William_H._French', '1815–1881', 'His division made the first attack on the Sunken Road at Antietam. He later had the III Corps, until Meade blamed him for being slow at Mine Run.'],
  ['rwjohnson', 'Richard W. Johnson', 'union', 'Richard_W._Johnson', '1827–1897', 'Led a division at Stones River, Chickamauga and up Missionary Ridge, and was badly wounded at New Hope Church in 1864.'],
  ['jcrobinson', 'John C. Robinson', 'union', 'John_C._Robinson', '1817–1897', 'Led a division of the I Corps on the first day at Gettysburg. He lost a leg leading a charge near Spotsylvania, and was given the Medal of Honor for it.'],
  ['swcrawford', 'Samuel W. Crawford', 'union', 'Samuel_W._Crawford', '1829–1892', 'Led the Pennsylvania Reserves at Gettysburg, where he took the flag from a surprised sergeant and carried it in the charge below Little Round Top.'],
  ['devens', 'Charles Devens', 'union', 'Charles_Devens', '1820–1891', 'Led the division at the end of the Union line at Chancellorsville, where Jackson struck first, and was wounded there for the third time. His men were the first to occupy Richmond in 1865.'],
  ['devin', 'Thomas C. Devin', 'union', 'Thomas_Devin', '1822–1878', 'Led a brigade of Buford\'s cavalry on the first morning at Gettysburg, and later a division under Sheridan. He was called "Buford\'s Hard Hitter".'],
  ['ehatch', 'Edward Hatch', 'union', 'Edward_Hatch', '1832–1889', "Led a division of Wilson's cavalry at Franklin and Nashville. After the war he was the first commander of the 9th Cavalry, one of the Black regiments known as buffalo soldiers."],
  ['kimball', 'Nathan Kimball', 'union', 'Nathan_Kimball', '1822–1898', 'Beat Stonewall Jackson at Kernstown in 1862, after his commander was wounded. His men held on so firmly at Antietam that they were called the Gibraltar Brigade. Led a division at Franklin and Nashville.'],
  ['morell', 'George W. Morell', 'union', 'George_W._Morell', '1815–1883', "Led a division of Porter's corps in the Seven Days and at Antietam."],
  ['negley', 'James S. Negley', 'union', 'James_S._Negley', '1826–1901', 'Led the counterattack that broke Breckinridge at Stones River. He lost his command after Chickamauga, though a court cleared him.'],
  ['ruger', 'Thomas H. Ruger', 'union', 'Thomas_H._Ruger', '1833–1907', "Led a division at Culp's Hill at Gettysburg, and another in the thick of the fighting at Franklin."],
  ['mlsmith', 'Morgan L. Smith', 'union', 'Morgan_Lewis_Smith', '1822–1874', 'Led a brigade at Fort Donelson and Shiloh, and a division at Chattanooga and Atlanta. His brother Giles was a Union general too.'],
  ['wheaton', 'Frank Wheaton', 'union', 'Frank_Wheaton', '1833–1903', "Led a division of the VI Corps in the Shenandoah Valley and at Sailor's Creek, where his men captured Robert E. Lee's son Custis."],
  ['drjones', 'David R. Jones', 'confederate', 'David_Rumph_Jones', '1825–1863', "Led a division at Second Bull Run, and held the right of Lee's line at Antietam, facing Burnside's Bridge."],
  ['pattonanderson', 'Patton Anderson', 'confederate', 'James_Patton_Anderson', '1822–1872', "Led a brigade at Shiloh and a division at Perryville. He was shot in the jaw at Jonesborough in 1864, and came back against his doctors' orders for the end of the war."],
  ['jcbrown', 'John C. Brown', 'confederate', 'John_C._Brown', '1827–1889', 'Led a division at Atlanta and at Franklin, where he was wounded. Later the governor of Tennessee.'],
  ['featherston', 'Winfield S. Featherston', 'confederate', 'Winfield_S._Featherston', '1820–1891', 'Led a brigade of Mississippians at Champion Hill, and the division at Kennesaw Mountain while Loring had the corps. Before the war he was a congressman from Mississippi. He was known as "Old Swet".'],
  ['gist', 'States Rights Gist', 'confederate', 'States_Rights_Gist', '1831–1864', 'Led a brigade at Chickamauga, Chattanooga and Atlanta. He was killed at Franklin, one of six Confederate generals who died from that battle.'],
  ['johnpegram', 'John Pegram', 'confederate', 'John_Pegram_(general)', '1832–1865', 'Led cavalry at Chickamauga and a division at Cedar Creek. The older brother of the gunner Willie Pegram.'],
  ['rosser', 'Thomas L. Rosser', 'confederate', 'Thomas_L._Rosser', '1836–1910', 'Led cavalry in the Shenandoah Valley, and gave the fish dinner that kept Pickett from the battle at Five Forks.'],
  ['whtwalker', 'William H. T. Walker', 'confederate', 'William_H._T._Walker', '1816–1864', 'Led the reserve at Chickamauga and a division at Atlanta, where he was shot from his horse and killed.'],
  ['walthall', 'Edward C. Walthall', 'confederate', 'Edward_C._Walthall', '1831–1898', 'Led a division at Franklin, where two horses were shot under him, and covered the retreat after Nashville.'],
  ['withers', 'Jones M. Withers', 'confederate', 'Jones_M._Withers', '1814–1890', 'Led a division at Shiloh and Stones River, where his men had some of the hardest fighting and lost about a third of their number.'],
  ['jnewton', 'John Newton', 'union', 'John_Newton_(engineer)', '1823–1895', 'Took over the I Corps at Gettysburg after Reynolds fell, though Doubleday had led it all day and thought it should stay his. A Virginian who stayed with the Union. After the war he blew up the rocks of Hell Gate in New York\'s East River, and his small daughter pressed the button.'],
  ['ahays', 'Alexander Hays', 'union', 'Alexander_Hays', '1819–1864', 'Held the right of the line against Pickett\'s Charge, then rode up and down in front of his division, dragging a captured flag in the dust behind his horse. A friend of Grant since West Point. He was killed on the first day in the Wilderness.'],
  ['gsgreene', 'George S. Greene', 'union', 'George_S._Greene', '1801–1899', 'Held Culp\'s Hill at Gettysburg with one brigade behind breastworks that he had insisted on building. He was 62, one of the oldest generals in the field, and his men called him "Pap" and "Pop". He was an engineer: he built reservoirs and railroads before the war, and again after it.'],
  ['jccaldwell', 'John C. Caldwell', 'union', 'John_C._Caldwell', '1833–1912', 'Led the division that charged into the Wheatfield at Gettysburg. He had been a school principal in Maine, and later he was the American envoy in Uruguay and Paraguay.'],
  ['wdpender', 'William Dorsey Pender', 'confederate', 'William_Dorsey_Pender', '1834–1863', 'Led one of the best divisions of A. P. Hill at 29. A shell splinter hit his leg at Gettysburg, and he died of it two weeks later. His letters to his wife Fanny are still in print.'],
  ['emlaw', 'Evander M. Law', 'confederate', 'Evander_M._Law', '1836–1920', 'Took over Hood\'s division at Gettysburg when Hood was hit, and again at Chickamauga. He never got on with Longstreet, who tried to have him court-martialed. He lived until 1920, one of the last of the Confederate generals.'],
  ['westarke', 'William E. Starke', 'confederate', 'William_E._Starke', '1814–1862', 'A cotton broker from New Orleans who led Jackson\'s old division for a few hours at Antietam. He took a flag, led the men forward, and was hit three times. He died within the hour.'],
  ['trobriand', 'Régis de Trobriand', 'union', 'Régis_de_Trobriand', '1816–1897', 'A French baron\'s son who wrote novels and poems, painted, and came to America on a dare. He led a brigade in the Wheatfield at Gettysburg, and a division at the end of the war. His book about the army is one of the best by any of its generals. It is said "ray-ZHEES duh TROH-bree-ahn".'],
  ['namiles', 'Nelson A. Miles', 'union', 'Nelson_A._Miles', '1839–1925', 'A clerk in a crockery shop in Boston when the war began, and a general at 24. He was wounded four times, and got the Medal of Honor for Chancellorsville. Later he fought the Plains nations and the Apache, and ended as the commander of the whole army.'],
  ['hgberry', 'Hiram G. Berry', 'union', 'Hiram_Gregory_Berry', '1824–1863', 'A carpenter, bank president and mayor from Rockland, Maine. His division stopped the Confederates on the night after Jackson\'s flank attack at Chancellorsville. A sharpshooter killed him the next morning, as he crossed the road to give an order himself.'],
  ['gamccall', 'George A. McCall', 'union', 'George_A._McCall', '1802–1868', 'Trained the Pennsylvania Reserves, and led them in the Seven Days, at 60. At Glendale he rode into the wrong lines in the dark and was captured.'],
  ['jlkemper', 'James L. Kemper', 'confederate', 'James_L._Kemper', '1823–1895', 'A lawyer and politician who led a brigade in Pickett\'s Charge, and was shot off his horse near the wall. They thought he would die, but he lived with the bullet in him, and was elected governor of Virginia in 1873.'],
  ['ttmunford', 'Thomas T. Munford', 'confederate', 'Thomas_T._Munford', '1831–1918', 'Led Fitzhugh Lee\'s cavalry division at Five Forks, while Lee and Pickett were at a fish dinner. He did a general\'s work for years, but was never properly made one. At Appomattox he got away with his men and did not surrender with the rest.'],
  ['bullnelson', 'William "Bull" Nelson', 'union', 'William_%22Bull%22_Nelson', '1824–1862', 'The only naval officer who became a major general in the war. His division was the first of Buell\'s army to cross the river at Shiloh. Six months later he slapped another Union general, Jefferson C. Davis, in a hotel in Louisville, and Davis shot him dead. Davis was never tried for it.'],
  ['bfbutler', 'Benjamin F. Butler', 'union', 'Benjamin_Butler', '1818–1893', 'A lawyer who refused to send back people who had escaped from slavery, since their masters called them property: he kept them as "contraband of war". He ruled New Orleans in 1862, where people hated him so much that they had his face painted inside their chamber pots. He led the Army of the James in 1864, and was sent home after Fort Fisher.'],
  ['thneill', 'Thomas H. Neill', 'union', 'Thomas_H._Neill', '1826–1885', 'Led a division of the VI Corps through the Wilderness, Spotsylvania and Cold Harbor. In the army he was known as "Beau" Neill.'],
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
  ['csnavy', 'Confederate navy officer', 'confederate', 'The Confederacy had few ships, so many of its navy officers served in converted steamers, or in batteries on shore.'],
  ['riverboat', 'Riverboat captain', 'neutral', 'Steamboats carried armies and their supplies along the western rivers, and some were turned into warships.'],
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
  /** They have a portrait, but are in no battle yet. */
  waiting?: boolean;
}

/** The family name, for sorting: "Van Cleve" for Horatio P. Van Cleve, "Blair" for Frank P. Blair Jr. */
export const surname = (name: string) => {
  const words = name.replace(/"[^"]*"/g, ' ').replace(/,?\s+(Jr\.|Sr\.|II|III)$/, '').trim().split(/\s+/);
  let i = words.length - 1;
  while (i > 0 && /^(van|von|de|du|den|der|la|le)$/i.test(words[i - 1])) i--;
  return words.slice(i).join(' ');
};

const link = (page: string) => `https://en.wikipedia.org/wiki/${encodeURIComponent(page)}`;

/** Everyone except the narrator, whether their portrait is made or drawn: commanders by last name, then politicians and ordinary people. */
export function everyone(): Person[] {
  const people = new Map<string, Person>();
  const politicians = new Map(
    POLITICIANS.map(([id, name, side, page, years, about]): [string, Person] => [id, { character: { id, name, title: '', side }, tab: 'politicians', years, wikipedia: link(page), about: [...about], story: STORIES[id] ?? null }]),
  );
  for (const battle of [TUTORIAL, ...BATTLES]) {
    for (const ch of battle.characters) {
      if (ch.id === 'narrator') continue;
      const politician = politicians.get(ch.id);
      if (politician) {
        politician.about.push(`${battle.title}: ${ch.title}`);
        continue;
      }
      const life = LIVES[ch.id];
      const p = people.get(ch.id) ?? { character: ch, tab: ch.side === 'neutral' ? 'people' : ch.side, years: life?.[1] ?? '', wikipedia: life ? link(life[0]) : null, about: [], story: STORIES[ch.id] ?? null };
      // some battles use a shorter name than others
      if (ch.name.length > p.character.name.length) p.character = ch;
      p.about.push(`${battle.title}: ${ch.title}`);
      people.set(ch.id, p);
    }
  }
  for (const [id, name, side, page, years, about] of WAITING) {
    if (!people.has(id)) people.set(id, { character: { id, name, title: '', side }, tab: side, years, wikipedia: link(page), about: [about], story: STORIES[id] ?? null, waiting: true });
  }
  const commanders = [...people.values()].sort((a, b) => surname(a.character.name).localeCompare(surname(b.character.name)) || a.character.name.localeCompare(b.character.name));
  return [
    ...commanders,
    ...politicians.values(),
    ...ORDINARY.filter(([id]) => !people.has(id)).map(([id, name, side, about]): Person => ({ character: { id, name, title: '', side }, tab: 'people', years: '', wikipedia: null, about: [about], story: STORIES[id] ?? null })),
  ];
}

const RANK = /^(1st|2nd|Lt\.|Brig\.|Maj\.|Col\.|Capt\.|Gen\.|Cmdr\.|Sgt\.|Adm\.|Rear|Flag|Officer|Master|Lieut\.|Major|Colonel|Captain|General)$/;

/** A name without its rank, in parts: the first name, the initials between, and the family name. */
function parts(name: string) {
  const words = name.replace(/"[^"]*"/g, ' ').replace(/,?\s+(Jr\.|Sr\.|II|III)$/, '').trim().split(/\s+/);
  while (words.length > 1 && RANK.test(words[0])) words.shift();
  const last = surname(words.join(' ')).toLowerCase();
  const given = words.slice(0, words.length - last.split(' ').length);
  return { first: (given[0] ?? '').toLowerCase().replace('.', ''), between: given.slice(1).map((w) => w[0].toLowerCase()), last };
}

const known = new Map<string, ReturnType<typeof parts>>();
/** The same, worked out once for each name. */
function partsOf(name: string) {
  const its = known.get(name) ?? parts(name);
  known.set(name, its);
  return its;
}

/** Whether two spellings are surely of one name: "A. P. Stewart" and "Alexander P. Stewart", but not William and Wesley Merritt, nor John G. and John F. Reynolds. */
function oneName(a: ReturnType<typeof parts>, b: ReturnType<typeof parts>): boolean {
  if (a.last !== b.last || !a.first || !b.first) return false;
  const [short, long] = a.first.length < b.first.length ? [a.first, b.first] : [b.first, a.first];
  return long.startsWith(short) && a.between.every((c, i) => !b.between[i] || b.between[i] === c);
}

/** Names that the rules below would not settle, or would settle wrongly, by battle or for all of them: the full name, or null for somebody who is not on the People screen. */
const MEANT: Record<string, string | null> = {
  'Rooney Lee': 'W. H. F. Lee',
  'Custis Lee': 'G. W. Custis Lee',
  'second-bull-run-1862 Hatch': null, // John P., not Edward
  'antietam-1862 Greene': 'George S. Greene', // not Samuel Dana
  'antietam-1862 Hays': null, // William, not Alexander
  'chickamauga-1863 Reynolds': null, // Joseph J., not John F., who had fallen at Gettysburg
  'port-hudson-1863 Paine': null, // Halbert E., not Eleazer A.
  'second-bull-run-1862 Stevens': 'Isaac I. Stevens',
  'chantilly-1862 Stevens': 'Isaac I. Stevens',
  'chickamauga-1863 Davis': 'Jefferson C. Davis',
  'kennesaw-1864 Davis': 'Jefferson C. Davis',
  'shiloh-1862 McCook': 'Alexander McCook',
  'chickamauga-1863 McCook': 'Alexander McCook',
  'champion-hill-1863 Sherman': 'William T. Sherman',
  'sailors-creek-1865 Custer': 'George A. Custer',
  'island-10-1862 Buford': 'Napoleon B. Buford',
  'kennesaw-1864 Walker': 'William H. T. Walker',
  'atlanta-1864 Walker': 'William H. T. Walker',
};

let all: Person[] | null = null;

/**
 * Whoever on the People screen is meant by a name in a battle, as its units and its order of battle spell them, or null if
 * nobody surely is. A family name alone means somebody who speaks or leads a unit in that battle, or else the only one
 * of that name on that side.
 */
export function personNamed(battle: Scenario, side: Side, name: string): Person | null {
  const people = (all ??= everyone()).filter((p) => p.character.side === side);
  const meant = MEANT[`${battle.id} ${name}`] ?? MEANT[name];
  if (meant) return people.find((p) => p.character.name === meant) ?? null;
  if (MEANT[`${battle.id} ${name}`] === null) return null;
  const who = parts(name);
  const pick = (list: Person[]) => (list.length === 1 ? list[0] : null);
  if (who.first) return pick(people.filter((p) => oneName(who, partsOf(p.character.name))));
  const here = battle.characters.filter((c) => c.side === side && partsOf(c.name).last === who.last);
  if (here.length) return here.length === 1 ? people.find((p) => p.character.id === here[0].id) ?? null : null;
  const units = [...battle.units, ...battle.reinforcements.flatMap((r) => r.units)].filter((u) => u.side === side);
  const leaders = [...new Set(units.map((u) => u.leader).filter((l) => partsOf(l).last === who.last))];
  if (leaders.length) return leaders.length === 1 && parts(leaders[0]).first ? personNamed(battle, side, leaders[0]) : null;
  return pick(people.filter((p) => partsOf(p.character.name).last === who.last));
}
