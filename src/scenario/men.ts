// How many men each unit really had, about, for the Units screen and the Units tab of a battle's box. The game itself plays
// by health and takes nothing from here. How sure a number is, is part of it:
//   1320       a count, from one of the sources below
//   1200-1300  the sources differ, or give a range
//   1500~      an estimate, and the screen says "perhaps": a count of some weeks earlier with the losses since taken off,
//              or a figure that is often given but was not checked against a source
//   nothing    not known. A division's total shared out evenly over its brigades is no count of any of them: leave it out
// Sources:
//   First Bull Run: the Official Records' returns (vol. 2, nos. 117 and 118) and others, gathered at
//     https://civilwartalk.com/threads/regiment-size-at-first-bull-run.210967/
//   Wilson's Creek: https://home.nps.gov/wicr/learn/historyculture/order-of-battle.htm
//   Shiloh: Staff Ride Handbook for the Battle of Shiloh, Combat Studies Institute, appendixes A and B
//   Seven Pines: https://civilwartalk.com/threads/fair-oaks-seven-pines-may-31-june-1-1862.215920/ (from a wargame)
//   Second Bull Run: https://civilwartalk.com/threads/second-manassas-an-overview-of-number-collection.221023/
//   Fredericksburg: https://civilwartalk.com/threads/fredericksburg-anv-aop-strengths.171876/ (from a wargame)
//   Chancellorsville: https://civilwartalk.com/threads/confederate-and-union-oob-and-unit-strength-at-chancellorsville.170082/ (from wargames)
//   Gettysburg: https://gettysburg.stonesentinels.com/battle-of-gettysburg-facts/ (mostly the Official Records)
//   New Market: worked out from each unit's losses and the share of it that they were, as given by VMI at
//     https://www.vmi.edu/research/museums-and-archives/vmcw/researcher-resources/units-casualties/
//   The Wilderness, Spotsylvania, Cold Harbor and Petersburg, Confederate infantry: Alfred C. Young, Lee's Army during the
//     Overland Campaign, tables 16 to 19 (May 5, May 8, May 31 and June 12, 1864), as shown at
//     https://civilwartalk.com/threads/confederate-unit-strengths-in-the-overland-campaign-army-corps-division-and-or-brigade.155605/
//   The Crater: Earl J. Hess, Into the Crater. Appomattox: the paroles in the Official Records, vol. 46

import type { Side, UnitSpec } from '../engine/types';

const MEN: Record<string, { u: string; c: string }> = {
  'fort-sumter-1861': { u: 'foster 43~, pawnee 180~, lane 100~', c: '' },
  'bull-run-1861': {
    u: 'burnside 3700~, porter 3700~, griffin 95~, palmer 400~, franklin 2700~, willcox 3000~, ricketts 100~, sherman 3400~, keyes 2500~, schenck 2000~, carlisle 100~, richardson 2500~, howard 3000~, marines 350~',
    c: 'evans 1100, cocke 3276, bee 2790, bartow 1200, jackson 2600, imboden 107, pendleton 70, stuart 334, bonham 4285, longstreet 2400~, washington 220, radford 676, hampton 627, smith 1712, early 1775',
  },
  'wilsons-creek-1861': {
    u: '1mo 775, 1ks 800, 2ks 600, 1ia 800, steele 275, osterhaus 150, totten 84, dubois 66, plummer 300, backof 85, carr 65',
    c: 'cawthorn 1210, weightman 1316, slack 650, clark 270, parsons 142, mcbride 605, guibor 61, major 273, hebert 700, mcintosh 400, churchill 600, mcrae 220, greer 800, gratiot 500, dockery 650, walker 550, woodruff 71, reid 73, carroll 390',
  },
  'shiloh-1862': {
    u: 'mcdowell 1903, buckland 2107, hildebrand 1883, peabody 2790, miller 2509, stuart 1939, raith 2153, marsh 1847, williams 2407, lauman 1751, tuttle 1804, sweeny 3571, mcarthur 2548, ammen 1876, hazen 1761, boyle 2179, rousseau 3207, msmith 1998, thayer 2236',
    c: 'cleburne 2789, wood 2508, shaver 2360, trabue 2691, bowen 1744, statham 3079',
  },
  'seven-pines-1862': {
    u: 'palmer 1692, wessells 1910, naglee 2721, bailey 500, peck 2029, devens 2047, abercrombie 3118, west 450, berry 2216, jameson 1905, thompson 400, gorman 2717, kirby 130~, burns 3417, dana 2466, howard 2330, meagher 1620, french 2124, birney 2269, sickles 2534, starr 2073',
    c: 'garland 3256, gbanderson 2224, rodes 3468, rains 1950, carter 80~, bondurant 80~, jenkins 2908, law 2658, pettigrew 1987, hampton 2253, hatton 2178, kemper 2550, pickett 2542, wilcox 2656, mahone 1987, armistead 1182',
  },
  'gaines-mill-1862': {
    u: 'butterfield 3100~, berdan 600~, martindale 1900~, griffin 3000~, warren 1100~, chapman 1400~, buchanan 1900~, taylor 3000~, newton 2600~, bartlett 2800~, meagher 1600~, french 1900~',
    c: 'gregg 3100~, branch 3300~, jranderson 3200~, field 2000~, archer 1200~, pickett 2100~, wilcox 1850~, pryor 2400~, rhanderson 2200~, garland 2500~, gbanderson 1400~, rodes 2400~, hood 2400~, law 2300~, lawton 3500~, winder 1000~',
  },
  'malvern-hill-1862': {
    u: 'warren 700~, buchanan 1500~, lovell 1000~, griffin 2400~, martindale 1100~, butterfield 2200~, berdan 550~, howe 1700~, abercrombie 2500~, palmer 1600~, tyler 1400~, galena 150~, caldwell 1500~, meagher 1300~, sickles 2200~',
    c: 'armistead 1200~, wright 1000~, mahone 1200~, cobb 1500~, ransom 3000~, semmes 560~, kershaw 950~, winder 900~',
  },
  'second-bull-run-1862': { u: 'gibbon 2100~, patrick 1200-1300, grover 1500~, warren 1000~', c: 'baylor 635~, gregg 1500~, fitzlee 1700' },
  'chantilly-1862': { u: '', c: '' },
  'antietam-1862': {
    u: 'gibbon 971, patrick 750-1523, duryee 1100~, hartsuff 1150~, fairchild 940~, harland 1500~, crawford 2500~, gordon 2200~, tyndale 1200~, gorman 1700~, dana 1950~, weber 1800~, kimball 1750~, meagher 1340~, caldwell 1400~, irwin 1700~',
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
    c: 'rodes 5000~, johnson 4500~, early 4000~, anderson 4900~, pickett 2600~, imboden 2100~',
  },
  'olustee-1864': {
    u: '8usct 565',
    c: '',
  },
  'wilderness-1864': {
    u: 'lagrant 2800~, hammond 500~',
    c: 'walker 1320, stafford 705, jones 1850, gordon 2270, pegram 1520, ramseur 1440, daniel 1500, doles 1365, battle 1810, long 1700, cooke 1960, davis 1690, kirkland 2150, hwalker 1650, lane 2350, scales 1735, mcgowan 2230, thomas 1600, perrin 1635, mahone 1805, gregg 850, jenkins 1590, gtanderson 1390, perryw 1255, henagan 1590, humphreys 940, wofford 1615',
  },
  'spotsylvania-1864': {
    u: '',
    c: 'henagan 1365, humphreys 685, gregg 475, bratton 1240, doles 1105, daniel 1420, ramseur 1415, walker 1075, witcher 1220, steuart 1375, rjohnston 1315, evans 1975, hoffman 1350, lane 1960, scales 1385, mcgowan 1775, harris 1350, flee 3450',
  },
  'new-market-1864': {
    u: '18ct 350, 123oh 700, 34ma 500, 1wv 700, 54pa 570',
    c: '22va 580, 26va 430, 30va 350, 51va 700, 62va 450, vmi 257',
  },
  'cold-harbor-1864': {
    u: '',
    c: 'keitt 2100, wofford 1390, bryan 845, humphreys 650, gtanderson 1110, law 1010, hunton 1575, clingman 1610, colquitt 1720, hagood 1580, martin 1890, read 375, echols 1280, wharton 1030, finegan 1270, lane 1265',
  },
  'petersburg-1864': { u: 'duncan 2200~, holman 1300~', c: '64ga 160, archer 150~, hagood 1740, colquitt 1545, clingman 900' },
  'crater-1864': { u: '48th 400~, marshall 1200, bartlett 1800, sigfried 2000, hgthomas 2300', c: '18sc 350~, 22sc 300~, weisiger 800~, sanders 630~' },
  'five-forks-1865': {
    u: '',
    c: '',
  },
  'sailors-creek-1865': { u: '', c: 'tucker 300~' },
  'appomattox-1865': { u: '', c: 'cox 572, cowand 530, cook 350, battle 380~, evans 1760' },
};

/** What each side is generally said to have had at a battle: the least and the most. From the battle's page on Wikipedia, which names the books. Where it tells those who fought from those who only stood near, these are the ones who fought. */
const TOTALS: Record<string, [union: [number, number], confederate: [number, number]]> = {
  'fort-sumter-1861': [[85, 85], [500, 6000]],
  'bull-run-1861': [[35732, 35732], [32000, 34000]], // about 18,000 on each side did the fighting
  'wilsons-creek-1861': [[5431, 5431], [12125, 12125]],
  'fort-henry-1862': [[15000, 15000], [3000, 3400]],
  'fort-donelson-1862': [[24531, 24531], [16171, 16171]],
  'pea-ridge-1862': [[10500, 10500], [16500, 16500]],
  'glorieta-1862': [[1300, 1300], [1100, 1100]],
  'island-10-1862': [[23000, 23000], [7000, 7000]],
  'shiloh-1862': [[66812, 66812], [44699, 44699]],
  'winchester-1862': [[6500, 6500], [16000, 16000]],
  'seven-pines-1862': [[34000, 34000], [39000, 39000]],
  'gaines-mill-1862': [[34214, 34214], [57018, 57018]],
  'malvern-hill-1862': [[54000, 54000], [55000, 55000]],
  'second-bull-run-1862': [[61430, 77000], [50000, 55097]], // the lower Union and higher Confederate count are Harsh's, by Encyclopedia Virginia
  'chantilly-1862': [[6000, 6000], [20000, 20000]],
  'antietam-1862': [[53632, 53632], [30646, 30646]],
  'iuka-1862': [[4500, 4500], [3179, 3179]],
  'corinth-1862': [[23000, 23000], [22000, 22000]],
  'perryville-1862': [[22000, 22000], [16000, 16000]],
  'prairie-grove-1862': [[9000, 9000], [11000, 11000]],
  'fredericksburg-1862': [[114000, 122009], [72500, 78513]],
  'stones-river-1862': [[43400, 43400], [35000, 35000]],
  'chancellorsville-1863': [[106000, 133868], [60298, 60298]],
  'champion-hill-1863': [[32000, 32000], [22000, 22000]],
  'vicksburg-1863': [[77000, 77000], [33000, 33000]],
  'port-hudson-1863': [[30000, 40000], [7500, 7500]],
  'brandy-station-1863': [[11000, 11000], [9500, 9500]],
  'gettysburg-1863': [[93500, 104256], [65000, 80000]],
  'fort-wagner-1863': [[5000, 5000], [1800, 1800]],
  'chickamauga-1863': [[60000, 60000], [65000, 65000]],
  'chattanooga-1863': [[72533, 72533], [48948, 48948]],
  'fort-sanders-1863': [[440, 440], [3000, 3000]],
  'olustee-1864': [[5500, 5500], [5000, 5400]],
  'wilderness-1864': [[118700, 118700], [66140, 66140]],
  'spotsylvania-1864': [[108000, 115400], [52000, 63000]],
  'new-market-1864': [[6275, 6275], [4087, 4087]],
  'resaca-1864': [[98787, 110000], [60000, 70000]],
  'cold-harbor-1864': [[108000, 117000], [59000, 62000]],
  'petersburg-1864': [[13700, 62000], [5400, 38000]], // the first day, and the fourth
  'kennesaw-1864': [[16225, 16225], [17733, 17733]],
  'monocacy-1864': [[5800, 5800], [14000, 14000]],
  'atlanta-1864': [[34863, 34863], [40438, 40438]],
  'crater-1864': [[8500, 8500], [6100, 6100]],
  'mobile-bay-1864': [[5500, 5500], [1500, 1500]],
  'jonesborough-1864': [[14170, 20460], [12000, 23811]],
  'third-winchester-1864': [[40000, 40000], [15514, 15514]],
  'cedar-creek-1864': [[31610, 31610], [21102, 21102]],
  'westport-1864': [[22000, 22000], [8500, 8500]],
  'franklin-1864': [[27000, 27000], [27000, 31000]],
  'nashville-1864': [[55000, 55000], [22000, 30000]],
  'fort-fisher-1865': [[9632, 11893], [1900, 8300]], // with and without the sailors who landed, and Hoke's division
  'bentonville-1865': [[60000, 60000], [21900, 21900]],
  'five-forks-1865': [[22000, 22000], [10600, 10600]],
  'sailors-creek-1865': [[25000, 26000], [18500, 18500]],
  'appomattox-1865': [[63285, 63285], [26000, 26000]],
};
export const TOTAL_IN = Object.keys(TOTALS);

export interface Men {
  /** The middle, where it is a range. */
  men: number;
  least: number;
  most: number;
  /** Not a count, only about right. */
  rough: boolean;
}

const read = (list: string, side: 'u' | 'c'): [string, Men][] =>
  list
    .split(', ')
    .filter(Boolean)
    .map((item) => {
      const [id, n] = item.split(' ');
      const [least, most = least] = n.split('-').map((k) => parseInt(k, 10));
      return [`${side}_${id}`, { men: (least + most) / 2, least, most, rough: n.endsWith('~') }];
    });

/** Of every unit with a figure, by battle and by unit. */
export const MEN_IN: Record<string, Map<string, Men>> = Object.fromEntries(Object.entries(MEN).map(([id, { u, c }]) => [id, new Map([...read(u, 'u'), ...read(c, 'c')])]));

export const menOf = (battle: string, unit: Pick<UnitSpec, 'id'>): Men | null => MEN_IN[battle]?.get(unit.id) ?? null;

/** No count of men was ever right to the last one. */
const about = (n: number) => (n >= 10000 ? Math.round(n / 100) * 100 : n >= 100 ? Math.round(n / 10) * 10 : Math.round(n)).toLocaleString('en-US');
const between = (least: number, most: number) => (about(least) === about(most) ? about(least) : `${about(least)} to ${about(most)}`);

/** "(approx 1,100 men)", "(perhaps 1,500 men)" for an estimate, "(1,200 to 1,300 men)" where the sources differ, or "(unknown)". `left`: the share of the unit that came through the battle, for "(approx 550 of 1,100 men)". */
export function menSaid(battle: string, unit: Pick<UnitSpec, 'id'>, left?: number): string {
  const n = menOf(battle, unit);
  if (!n) return '(unknown)';
  const word = n.rough ? 'perhaps' : 'approx';
  if (left !== undefined) return `(${word} ${about(n.men * left)} of ${about(n.men)} men)`;
  return n.least < n.most ? `(${between(n.least, n.most)} men)` : `(${word} ${about(n.men)} men)`;
}

/** The same for a chart, where there is little room: "971", "1,200-1,300" or "1,500?", or null. */
export function menShort(battle: string, unit: Pick<UnitSpec, 'id'>): string | null {
  const n = menOf(battle, unit);
  if (!n) return null;
  return n.least < n.most ? `${about(n.least)}-${about(n.most)}` : `${n.men.toLocaleString('en-US')}${n.rough ? '?' : ''}`;
}

/** What a whole side had at a battle, "93,500 to 104,300 men", or null where nothing sure is said about it. */
export function totalSaid(battle: string, side: Side): string | null {
  const t = TOTALS[battle]?.[side === 'union' ? 0 : 1];
  return t ? `${between(...t)} men` : null;
}
