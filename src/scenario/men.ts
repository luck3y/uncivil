// How many men each unit really had, about, for the Units tab of a battle's box. The game itself plays by health and
// takes nothing from here. A number with ~ is a rough figure: from memory, from a division shared out over its brigades,
// or from a count some weeks older with the losses since taken off. The others are from these:
//   First Bull Run: the Official Records' returns (vol. 2, nos. 117 and 118) and others, gathered at
//     https://civilwartalk.com/threads/regiment-size-at-first-bull-run.210967/
//   Seven Pines: https://civilwartalk.com/threads/fair-oaks-seven-pines-may-31-june-1-1862.215920/ (from a wargame)
//   Fredericksburg: https://civilwartalk.com/threads/fredericksburg-anv-aop-strengths.171876/ (from a wargame)
//   Chancellorsville: https://civilwartalk.com/threads/confederate-and-union-oob-and-unit-strength-at-chancellorsville.170082/ (from wargames)
//   Gettysburg: https://gettysburg.stonesentinels.com/battle-of-gettysburg-facts/ (mostly the Official Records)
//   1864: Alfred C. Young, Lee's Army during the Overland Campaign, as quoted at
//     https://civilwartalk.com/threads/confederate-unit-strengths-in-the-overland-campaign-army-corps-division-and-or-brigade.155605/
//   The Crater: Earl J. Hess, Into the Crater. Appomattox: the paroles in the Official Records, vol. 46
// A unit that is not here has no figure yet, and says "unknown".

import type { UnitSpec } from '../engine/types';

const MEN: Record<string, { u: string; c: string }> = {
  'fort-sumter-1861': { u: 'foster 43~, pawnee 180~, lane 100~', c: '' },
  'bull-run-1861': {
    u: 'burnside 3700~, porter 3700~, griffin 95~, palmer 400~, franklin 2700~, willcox 3000~, ricketts 100~, sherman 3400~, keyes 2500~, schenck 2000~, carlisle 100~, richardson 2500~, howard 3000~, marines 350~',
    c: 'evans 1100, cocke 3276, bee 2790, bartow 1200, jackson 2600, imboden 107, pendleton 70, stuart 334, bonham 4285, longstreet 2400~, washington 220, radford 676, hampton 627, smith 1712, early 1775',
  },
  'seven-pines-1862': {
    u: 'palmer 1692, wessells 1910, naglee 2721, bailey 500, peck 2029, devens 2047, abercrombie 3118, west 450, berry 2216, jameson 1905, thompson 400, gorman 2717, kirby 130~, burns 3417, dana 2466, howard 2330, meagher 1620, french 2124, birney 2269, sickles 2534, starr 2073',
    c: 'garland 3256, gbanderson 2224, rodes 3468, rains 1950, carter 80~, bondurant 80~, jenkins 2908, law 2658, pettigrew 1987, hampton 2253, hatton 2178, kemper 2550, pickett 2542, wilcox 2656, mahone 1987, armistead 1182',
  },
  'gaines-mill-1862': {
    u: 'butterfield 3100~, berdan 600~, martindale 1900~, griffin 3000~, weeden 600~, warren 1100~, chapman 1400~, buchanan 1900~, weed 250~, meade 3000~, seymour 3000~, reynolds 3000~, taylor 3000~, newton 2600~, bartlett 2800~, meagher 1600~, french 1900~',
    c: 'gregg 3100~, branch 3300~, jranderson 3200~, field 2000~, archer 1200~, pickett 2100~, wilcox 1850~, pryor 2400~, rhanderson 2200~, garland 2500~, gbanderson 1400~, rodes 2400~, hood 2400~, law 2300~, lawton 3500~, winder 1000~',
  },
  'malvern-hill-1862': {
    u: 'warren 700~, buchanan 1500~, lovell 1000~, griffin 2400~, martindale 1100~, butterfield 2200~, berdan 550~, howe 1700~, abercrombie 2500~, palmer 1600~, tyler 1400~, galena 150~, caldwell 1500~, meagher 1300~, sickles 2200~',
    c: 'armistead 1200~, wright 1000~, mahone 1200~, cobb 1500~, ransom 3000~, semmes 560~, kershaw 950~, winder 900~',
  },
  'second-bull-run-1862': { u: 'gibbon 2100~, patrick 1250, grover 1500~, warren 1000~', c: 'baylor 635~, gregg 1500~, fitzlee 1700' },
  'chantilly-1862': { u: '', c: '' },
  'antietam-1862': {
    u: 'gibbon 971, patrick 820~, duryee 1100~, hartsuff 1150~, fairchild 940~, harland 1500~, crawford 2500~, gordon 2200~, tyndale 1200~, gorman 1700~, dana 1950~, weber 1800~, kimball 1750~, meagher 1340~, caldwell 1400~, irwin 1700~',
    c: 'douglass 1150, walker 700~, hays 550, early 1150~, grigsby 250~, starke 650~, wofford 850~, law 1150~, flee 1500~, sdlee 300~, ripley 1350~, rodes 850~, gbanderson 1200~, gtanderson 600~, drayton 470~, kemper 440~, toombs 600~, ransom 1600~, barksdale 900~, kershaw 940~, gregg 750~, archer 400~',
  },
  'fredericksburg-1862': {
    u: 'kimball 2120, andrews 1485, palmer 972, zook 1532, meagher 1315, caldwell 1992, owen 1360, hall 1877, sully 1856, nagle 2371, ferrero 2251, sinclair 1605, magilton 1960, cfjackson 1741, taylor 1565, lyle 1343, root 1635, meredith 1228, phelps 1284, ward 2492, berry 2781, robinson 2473, torbert 2570, cake 2880, bayard 1724, barnes 2520, sweitzer 2133, stockton 1909, tyler 2199, allabach 2137',
    c: 'cobb 1482, cooke 1439, kershaw 2071, ransom 1600, wilcox 2248, mahone 1847, barksdale 943, semmes 1460, kemper 1734, jenkins 2288, law 1956, robertson 1731, pender 1845, lane 2778, archer 1617, gregg 1649, brock 1306, thomas 1629, atkinson 2199, hoke 1613, jwalker 2436, paxton 1615, fitzlee 1629',
  },
  'chancellorsville-1863': {
    u: 'vongilsa 1475, mclean 2319, schimmel 1954, krzy 1515, buschbeck 1415, barlow 1734, ward 2150, hayman 2481, graham 2271, franklin 1442, carr 1996, mott 2121, berdan 566, huey 400~, knipe 1822, ruger 2207, candy 2317, greene 1948, zook 946, caldwell 1415, carroll 2033, ayres 1495, mcquade 1985, meredith 1871, root 1166',
    c: 'semmes 1716, wofford 1950, kershaw 2343, mahone 1793, wright 1705, posey 1608, ga23 300~, archer 1526, iverson 1791, oneal 2221, doles 1630, ramseur 1556, colquitt 2264, warren 2620, nicholls 1544, jones 1632, paxton 1812, heth 1300, pender 1792, lane 2516, mcgowan 2031, perry 848',
  },
  'brandy-station-1863': {
    u: 'devin 1100~, whiting 1857, ames 1500~, wyndham 1400~, kilpatrick 1400~, russell 1500~',
    c: 'jones 1700~, whflee 2000~, hampton 2200~, robertson 1000~, munford 1900~',
  },
  'gettysburg-1863': {
    u: 'gamble 1600, devin 1150, calef 75~, cutler 2015, meredith 1830, baxter 1450, stone 1315, wainwright 600, amsberg 1685, ames 1340, smith 1640, osborn 605, berdan 450~, webb 1250, hays 3648, harrow 1410, kelly 530, hazard 600, ward 2190, graham 1516, carr 1715, stannard 1950, mcgilvery 385, vincent 1335, weed 1485, day 1575, greene 1425, mcdougall 1835',
    // the source has 1,840 for Brockenbrough, but its losses and most accounts fit a brigade of about half that
    c: 'archer 1200, davis 2305, pegram 375, pettigrew 2584, brock 970~, perrin 1880, scales 1405, daniel 2160, iverson 1385, doles 1325, carter 385, gordon 1813, hays 1295, avery 1244, law 1930, robertson 1735, benning 1420, kershaw 2180, barksdale 1620, wilcox 1725, wright 1415, alexander 575, steuart 2120, jones 1520, nicholls 1105, garnett 1460, armistead 1950, kemper 1635',
  },
  // the counts for Gettysburg, less what was lost there
  'williamsport-1863': {
    u: 'custer 1650~, richmond 1800~, gamble 1500~, devin 1100~, wright 4200~, howe 3600~, wheaton 4500~, griffin 2500~, ayres 3000~, cutler 1700~, robinson 1300~, schurz 1600~, caldwell 1900~, ahays 2400~, birney 3100~, geary 3400~, williams 4700~',
    c: 'rodes 5000~, johnson 4500~, early 4000~, anderson 4900~, kershaw 2300~, wofford 2300~, law 2500~, benning 2500~, pickett 2600~, imboden 2100~',
  },
  'wilderness-1864': {
    u: 'lagrant 2800~, hammond 500~',
    c: 'walker 1320, stafford 705, jones 1850, battle 1500~, doles 1500~, daniel 1500~, ramseur 1500~, gordon 1600~, pegram 1600~, long 1700, cooke 1850~, davis 1850~, kirkland 1850~, hwalker 1850~, lane 2000~, scales 2000~, mcgowan 2000~, thomas 2000~, gregg 800~, perryw 1300~, gtanderson 1300~, jenkins 1300~, henagan 1300~, humphreys 1300~, wofford 1300~, mahone 1400~, perrin 1400~',
  },
  'spotsylvania-1864': { u: '', c: 'rjohnston 1300~, flee 3400~' },
  'cold-harbor-1864': {
    u: '',
    c: 'hunton 1350~, clingman 1650~, colquitt 1650~, hagood 1650~, martin 1890, read 375, echols 1200~, wharton 1200~, finegan 1270',
  },
  'petersburg-1864': { u: 'duncan 2200~, holman 1300~, mix 1200~, spear 1200~', c: '26va 380~, 46va 380~, 34va 380~, 64ga 160, 23sc 380~, archer 150~' },
  'crater-1864': { u: '48th 400~, marshall 1200, bartlett 1800, sigfried 2000, hgthomas 2300', c: '18sc 350~, 22sc 300~, weisiger 800~, sanders 630~' },
  'five-forks-1865': {
    u: 'stagg 1000~, fitzhugh 1000~, gibbs 1000~, gregg 1000~, smithc 1000~, pennington 1000~, capehart 1000~, wells 1000~, winthrop 1300~, gwyn 1300~, bowerman 1300~, chamberlain 1300~, gregory 1300~, bartlett 1300~, kellogg 1300~, baxter 1300~, coulter 1300~, mackenzie 1000~',
    c: 'steuart 1300~, corse 1300~, mayo 1300~, wallace 1300~, ransom 1300~',
  },
  'sailors-creek-1865': { u: '', c: 'tucker 300~' },
  'appomattox-1865': { u: '', c: 'cox 572, cowand 530, cook 350, battle 380~, evans 1760' },
};

export interface Men {
  men: number;
  /** Not from a source, only about right. */
  rough: boolean;
}

const read = (list: string, side: 'u' | 'c'): [string, Men][] =>
  list
    .split(', ')
    .filter(Boolean)
    .map((item) => {
      const [id, n] = item.split(' ');
      return [`${side}_${id}`, { men: parseInt(n, 10), rough: n.endsWith('~') }];
    });

/** Of every unit with a figure, by battle and by unit. */
export const MEN_IN: Record<string, Map<string, Men>> = Object.fromEntries(Object.entries(MEN).map(([id, { u, c }]) => [id, new Map([...read(u, 'u'), ...read(c, 'c')])]));

export const menOf = (battle: string, unit: Pick<UnitSpec, 'id'>): Men | null => MEN_IN[battle]?.get(unit.id) ?? null;

/** No count of men was ever right to the last one. */
const about = (n: number) => (n >= 100 ? Math.round(n / 10) * 10 : Math.round(n)).toLocaleString('en-US');

/** "(approx 1,100 men)", or "(unknown)". `left`: the share of the unit that came through the battle, for "(approx 550 of 1,100 men)". */
export function menSaid(battle: string, unit: Pick<UnitSpec, 'id'>, left?: number): string {
  const n = menOf(battle, unit)?.men;
  if (!n) return '(unknown)';
  return left === undefined ? `(approx ${about(n)} men)` : `(approx ${about(n * left)} of ${about(n)} men)`;
}
