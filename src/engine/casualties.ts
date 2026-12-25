// Casualties: what the game's battle cost each side, put into men, and what the real battle cost.

import type { GameState, Scenario, Side, UnitType } from './types';

/**
 * Roughly how many men one unit at full strength stands for, by kind: an infantry brigade, a cavalry
 * brigade, a battalion of guns. Only the proportions matter in a real battle, where they are scaled to
 * the army's real size; a random battle uses them as they are.
 */
const MEN: Record<UnitType, number> = {
  infantry: 1500,
  cavalry: 900,
  dismounted: 900,
  artillery: 300,
  horse: 250,
  sharpshooter: 500,
  civilian: 0,
  wagon: 0,
  ordnance: 0,
  engineer: 600,
  signal: 100,
  ambulance: 0,
  ironclad: 200,
  gunboat: 150,
  mortar: 250,
};

/** One side's losses in the real battle. A total can be a range, given as words. */
export interface RealLoss {
  total: number | string;
  killed?: number;
  wounded?: number;
  missing?: number;
}

export interface RealBattle {
  /** Each army's strength as the sources give it, and a number to scale the game's armies to. */
  strength: Record<Side, { text: string; men: number }>;
  losses: Record<Side, RealLoss>;
  /** Where the figures come from, and anything to know about them. */
  note: string;
}

const side = (text: string, men: number) => ({ text, men });
const WIKI = "From the battle's Wikipedia article.";

/** The real battles, by scenario id. Figures from each battle's Wikipedia article, December 2026. */
export const REAL: Record<string, RealBattle> = {
  'fort-sumter-1861': {
    strength: { union: side('85, and 43 workmen', 85), confederate: side('500 to 6,000 (estimated)', 6000) },
    losses: { union: { total: 0, killed: 0, wounded: 0, missing: 0 }, confederate: { total: 0, killed: 0, wounded: 0, missing: 0 } },
    note: 'Nobody was killed in the bombardment. Two Union soldiers died of an accident during the salute the next day. From the battle\'s Wikipedia article.',
  },
  'bull-run-1861': {
    strength: { union: side('about 18,000 engaged', 18000), confederate: side('about 18,000 engaged', 18000) },
    losses: { union: { total: 2708, killed: 481, wounded: 1011, missing: 1216 }, confederate: { total: 1982, killed: 387, wounded: 1582, missing: 13 } },
    note: WIKI,
  },
  'wilsons-creek-1861': {
    strength: { union: side('about 5,431', 5431), confederate: side('about 12,125', 12125) },
    losses: { union: { total: 1317, killed: 285, wounded: 873, missing: 186 }, confederate: { total: 1222, killed: 277, wounded: 945 } },
    note: WIKI,
  },
  'fort-henry-1862': {
    strength: { union: side('15,000 to 17,000, and 7 ships', 15000), confederate: side('3,000 to 3,400', 3200) },
    losses: { union: { total: 'about 40' }, confederate: { total: 79 } },
    note: 'Most of the Union losses were aboard the Essex, and most of the Confederates were taken prisoner. Counts differ. From the battle\'s Wikipedia article.',
  },
  'fort-donelson-1862': {
    strength: { union: side('24,531', 24531), confederate: side('16,171', 16171) },
    losses: { union: { total: 2691, killed: 507, wounded: 1976, missing: 208 }, confederate: { total: 13846, killed: 327, wounded: 1127, missing: 12392 } },
    note: 'Most Confederate losses were the garrison taken prisoner when the fort surrendered. From the battle\'s Wikipedia article.',
  },
  'pea-ridge-1862': {
    strength: { union: side('about 10,500', 10500), confederate: side('about 16,000', 16000) },
    losses: { union: { total: 1384, killed: 203, wounded: 980, missing: 201 }, confederate: { total: 'about 2,000' } },
    note: WIKI,
  },
  'hampton-roads-1862': {
    // the sources give no numbers for the crews: these are rough, for turning the game's losses into men
    strength: { union: side('five warships, the Monitor and the batteries', 2500), confederate: side('the Virginia and five gunboats', 1000) },
    losses: { union: { total: 369, killed: 261, wounded: 108 }, confederate: { total: 24, killed: 7, wounded: 17 } },
    note: "Nearly all the Union dead were in the Cumberland and the Congress, on the first day. From the battle's Wikipedia article.",
  },
  'glorieta-1862': {
    strength: { union: side('1,300', 1300), confederate: side('1,100', 1100) },
    losses: { union: { total: '125' }, confederate: { total: '123' } },
    note: 'March 28 only. With the fight in Apache Canyon two days earlier it was 147 and 222. ' + WIKI,
  },
  'island-10-1862': {
    strength: { union: side('about 23,000', 23000), confederate: side('about 7,000', 7000) },
    losses: { union: { total: 78, killed: 23, wounded: 50, missing: 5 }, confederate: { total: 7030 } },
    note: "The whole campaign, with New Madrid. Nearly all the Confederate loss is men who surrendered: Pope said 7,000, and it may have been fewer than 4,500. From the battle's Wikipedia article.",
  },
  'shiloh-1862': {
    strength: { union: side('66,812', 66812), confederate: side('44,699', 44699) },
    losses: { union: { total: 13047, killed: 1754, wounded: 8408, missing: 2885 }, confederate: { total: 10699, killed: 1728, wounded: 8012, missing: 959 } },
    note: WIKI,
  },
  'new-orleans-1862': {
    // the sources give no numbers for the crews: these are rough, for turning the game's losses into men
    strength: { union: side('17 warships and 20 mortar schooners', 4000), confederate: side('two forts and about a dozen vessels', 2500) },
    losses: { union: { total: 229 }, confederate: { total: 782 } },
    note: "Killed and wounded only. One Union ship was sunk, and all but two of the Confederate ones were lost. From the battle's Wikipedia article.",
  },
  'plum-point-1862': {
    strength: { union: side('7 ironclads and a mortar boat', 1200), confederate: side('8 rams', 700) },
    losses: { union: { total: 'about 4', killed: 1 }, confederate: { total: 'about 12', killed: 3 } },
    note: 'The numbers of men are estimates. Two Union ironclads sank, and were raised. From the battle\'s Wikipedia article.',
  },
  'winchester-1862': {
    strength: { union: side('about 6,500', 6500), confederate: side('about 16,000', 16000) },
    losses: { union: { total: 2019, killed: 62, wounded: 243, missing: 1714 }, confederate: { total: 400, killed: 68, wounded: 329, missing: 3 } },
    note: 'The Union loss counts the three days from Front Royal to Winchester, and most of the missing were prisoners. ' + WIKI,
  },
  'seven-pines-1862': {
    strength: { union: side('about 34,000 engaged', 34000), confederate: side('about 39,000 engaged', 39000) },
    losses: { union: { total: 5031, killed: 790, wounded: 3594, missing: 647 }, confederate: { total: 6134, killed: 980, wounded: 4749, missing: 405 } },
    note: WIKI,
  },
  'memphis-1862': {
    // the sources give no numbers for the crews: these are rough, for turning the game's losses into men
    strength: { union: side('five ironclads and four rams', 1300), confederate: side('eight cottonclads', 650) },
    losses: { union: { total: 1, wounded: 1 }, confederate: { total: 250, missing: 150 } },
    note: "The one Union casualty was Charles Ellet, who died of his wound. About 100 Confederates were killed or wounded, and 150 captured. From the battle's Wikipedia article.",
  },
  'gaines-mill-1862': {
    strength: { union: side('34,214', 34214), confederate: side('57,018', 57018) },
    losses: { union: { total: 7337, killed: 1005, wounded: 3107, missing: 3236 }, confederate: { total: 7993, killed: 1483, wounded: 6402, missing: 108 } },
    note: WIKI,
  },
  'malvern-hill-1862': {
    strength: { union: side('about 54,000, a third of them engaged', 54000), confederate: side('about 55,000, some 30,000 engaged', 55000) },
    losses: { union: { total: 3000 }, confederate: { total: 5650 } },
    note: WIKI,
  },
  'second-bull-run-1862': {
    strength: { union: side('about 62,000 engaged', 62000), confederate: side('50,000', 50000) },
    losses: { union: { total: 14462 }, confederate: { total: 7298, killed: 1096, wounded: 6202 } },
    note: 'The Union figure covers the operations of August 16 to September 2. From the battle\'s Wikipedia article.',
  },
  'chantilly-1862': {
    strength: { union: side('about 6,000 engaged', 6000), confederate: side('about 20,000, not all engaged', 20000) },
    losses: { union: { total: 1300 }, confederate: { total: 800 } },
    note: WIKI,
  },
  'antietam-1862': {
    strength: { union: side('53,632 engaged', 53632), confederate: side('30,646 engaged', 30646) },
    losses: { union: { total: 12410, killed: 2108, wounded: 9549, missing: 753 }, confederate: { total: 10316, killed: 1546, wounded: 7752, missing: 1018 } },
    note: 'The bloodiest single day in American history. From the battle\'s Wikipedia article.',
  },
  'iuka-1862': {
    strength: { union: side('about 4,500 engaged', 4500), confederate: side('about 3,200 engaged', 3179) },
    losses: { union: { total: 782, killed: 144, wounded: 598, missing: 40 }, confederate: { total: 594, killed: 85, wounded: 400, missing: 109 } },
    note: WIKI,
  },
  'corinth-1862': {
    strength: { union: side('about 23,000', 23000), confederate: side('about 22,000', 22000) },
    losses: { union: { total: 2520, killed: 355, wounded: 1841, missing: 324 }, confederate: { total: 4233, killed: 473, wounded: 1997, missing: 1763 } },
    note: WIKI,
  },
  'perryville-1862': {
    strength: { union: side('22,000 engaged, of 55,000', 22000), confederate: side('16,000', 16000) },
    losses: { union: { total: 4241, killed: 845, wounded: 2851, missing: 515 }, confederate: { total: 3396, killed: 510, wounded: 2635, missing: 251 } },
    note: WIKI,
  },
  'prairie-grove-1862': {
    strength: { union: side('about 9,000', 9000), confederate: side('about 11,000', 11000) },
    losses: { union: { total: '1,251' }, confederate: { total: '1,317' } },
    note: 'As reported at the time, without the men who went home. ' + WIKI,
  },
  'fredericksburg-1862': {
    strength: { union: side('about 114,000 engaged', 114000), confederate: side('about 72,500 engaged', 72500) },
    losses: { union: { total: 12653, killed: 1284, wounded: 9600, missing: 1769 }, confederate: { total: 5377, killed: 608, wounded: 4116, missing: 653 } },
    note: WIKI,
  },
  'galveston-1863': {
    // the sources give no numbers for either army: these are rough, for turning the game's losses into men
    strength: { union: side('six gunboats, and three companies ashore', 1000), confederate: side('unknown, with two cottonclads', 3000) },
    losses: { union: { total: 420, missing: 420 }, confederate: { total: 143, killed: 26, wounded: 117 } },
    note: "The Union also lost the Harriet Lane, captured, and the Westfield, blown up. The Union losses given are the men captured. From the battle's Wikipedia article.",
  },
  'stones-river-1862': {
    strength: { union: side('43,400', 43400), confederate: side('35,000', 35000) },
    losses: { union: { total: 13906, killed: 1677, wounded: 7543, missing: 4686 }, confederate: { total: 11739, killed: 1294, wounded: 7945, missing: 2500 } },
    note: WIKI,
  },
  'chancellorsville-1863': {
    strength: { union: side('133,868', 133868), confederate: side('60,298', 60298) },
    losses: { union: { total: 17287, killed: 1606, wounded: 9762, missing: 6919 }, confederate: { total: 12764, killed: 1665, wounded: 9081, missing: 2018 } },
    note: 'For the whole Chancellorsville campaign, including Fredericksburg and Salem Church. From the battle\'s Wikipedia article.',
  },
  'champion-hill-1863': {
    strength: { union: side('32,000', 32000), confederate: side('22,000', 22000) },
    losses: { union: { total: 2457, killed: 410, wounded: 1844, missing: 187 }, confederate: { total: 3840, killed: 381, wounded: 1018, missing: 2441 } },
    note: WIKI,
  },
  'vicksburg-1863': {
    strength: { union: side('over 35,000', 35000), confederate: side('about 18,000', 18000) },
    losses: { union: { total: 3199, killed: 502, wounded: 2550, missing: 147 }, confederate: { total: 'under 500' } },
    note: "The assault of May 22 only. Pemberton had about 18,000 men in the line. From the siege's Wikipedia article.",
  },
  'port-hudson-1863': {
    strength: { union: side('about 30,000', 30000), confederate: side('about 7,500', 7500) },
    losses: { union: { total: 1995, killed: 293, wounded: 1545, missing: 157 }, confederate: { total: 235 } },
    note: "The assault of May 27 only. The whole siege cost the Union about 5,000 men, and as many again to disease. From the siege's Wikipedia article.",
  },
  'brandy-station-1863': {
    strength: { union: side('about 11,000', 11000), confederate: side('about 9,500', 9500) },
    losses: { union: { total: 907, killed: 69, wounded: 352, missing: 486 }, confederate: { total: 523, killed: 51, wounded: 250, missing: 132 } },
    note: "From the battle's Wikipedia article, whose figures disagree: its summary box gives 1,007 Union losses, and the Confederate killed, wounded and missing add up to fewer than 523.",
  },
  'gettysburg-1863': {
    strength: { union: side('about 94,000 engaged', 93921), confederate: side('about 71,700 engaged', 71699) },
    losses: { union: { total: 23055, killed: 3155, wounded: 14531, missing: 5369 }, confederate: { total: 23231, killed: 4708, wounded: 12693, missing: 5830 } },
    note: 'Figures from Busey and Martin. Some estimates of Confederate losses run as high as 28,000. From the battle\'s Wikipedia article.',
  },
  'williamsport-1863': {
    strength: { union: side('about 80,000', 80000), confederate: side('about 50,000', 50000) },
    losses: { union: { total: 'over 1,000 in the whole retreat' }, confederate: { total: 'over 5,000 in the whole retreat' } },
    note: 'The great battle was never fought. These are the losses of the ten days from Gettysburg to the river. The two sides never agreed how many were taken prisoner on the last morning: between 500 and 2,000. From the Wikipedia article.',
  },
  'fort-wagner-1863': {
    strength: { union: side('about 5,000', 5000), confederate: side('about 1,800', 1800) },
    losses: { union: { total: 'about 1,515' }, confederate: { total: '174' } },
    note: 'The Union total was never counted exactly. ' + WIKI,
  },
  'chickamauga-1863': {
    strength: { union: side('about 60,000', 60000), confederate: side('about 65,000', 65000) },
    losses: { union: { total: 16170, killed: 1657, wounded: 9756, missing: 4757 }, confederate: { total: 18454, killed: 2312, wounded: 14674, missing: 1468 } },
    note: WIKI,
  },
  'chattanooga-1863': {
    strength: { union: side('72,533', 72533), confederate: side('48,948', 48948) },
    losses: { union: { total: 5824, killed: 753, wounded: 4722, missing: 349 }, confederate: { total: '6,000 to 8,000 (estimated)' } },
    note: 'For the battles around Chattanooga, November 23 to 25. From the Wikipedia article on the campaign.',
  },
  'fort-sanders-1863': {
    strength: { union: side('about 440 in the fort', 440), confederate: side('about 3,000 in the attack', 3000) },
    losses: { union: { total: '13 in the fort', killed: 5, wounded: 8 }, confederate: { total: 813, killed: 129, wounded: 458, missing: 226 } },
    note: 'A few dozen more Union men were hit in the lines beside the fort. ' + WIKI,
  },
  'olustee-1864': {
    strength: { union: side('about 5,500', 5500), confederate: side('about 5,000', 5000) },
    losses: { union: { total: 1861, killed: 203, wounded: 1152, missing: 506 }, confederate: { total: 946, killed: 93, wounded: 847, missing: 6 } },
    note: WIKI,
  },
  'wilderness-1864': {
    strength: { union: side('118,700', 118700), confederate: side('66,140', 66140) },
    losses: { union: { total: 17666, killed: 2246, wounded: 12037, missing: 3383 }, confederate: { total: 11033, killed: 1477, wounded: 7866, missing: 1690 } },
    note: WIKI,
  },
  'spotsylvania-1864': {
    strength: { union: side('108,000 to 115,400', 111700), confederate: side('52,000 to 63,000', 57500) },
    losses: { union: { total: 18399, killed: 2725, wounded: 13416, missing: 2258 }, confederate: { total: 12687, killed: 1515, wounded: 5414, missing: 5758 } },
    note: 'For May 8 to 21, 1864. From the battle\'s Wikipedia article.',
  },
  'new-market-1864': {
    strength: { union: side('about 6,300', 6300), confederate: side('about 4,100', 4100) },
    losses: { union: { total: 841, killed: 96, wounded: 520, missing: 225 }, confederate: { total: 520, killed: 43, wounded: 474, missing: 3 } },
    note: WIKI,
  },
  'resaca-1864': {
    strength: { union: side('about 110,000', 110000), confederate: side('about 60,000', 60000) },
    losses: { union: { total: 'between 2,700 and 4,000' }, confederate: { total: 'about 2,800' } },
    note: 'The whole armies, over the three days from May 13 to 15. ' + WIKI,
  },
  'cold-harbor-1864': {
    strength: { union: side('108,000 to 117,000', 112500), confederate: side('59,000 to 62,000', 60500) },
    losses: { union: { total: 12738, killed: 1845, wounded: 9077, missing: 1816 }, confederate: { total: 5287, killed: 788, wounded: 3376, missing: 1123 } },
    note: WIKI,
  },
  'petersburg-1864': {
    strength: { union: side('about 16,000, and more by night', 28000), confederate: side('about 5,400, and more by night', 10000) },
    losses: { union: { total: '11,386' }, confederate: { total: 'about 4,000' } },
    note: 'Strengths are for June 15. Losses are for all four days, from June 15 to 18. ' + WIKI,
  },
  'kennesaw-1864': {
    strength: { union: side('about 100,000', 100000), confederate: side('about 50,000', 50000) },
    losses: { union: { total: 'about 3,000' }, confederate: { total: 'about 1,000' } },
    note: 'The whole armies. About 14,500 Union men were in the two attacks. ' + WIKI,
  },
  'monocacy-1864': {
    strength: { union: side('about 6,800', 6800), confederate: side('about 14,000', 14000) },
    losses: { union: { total: 1294, killed: 98, wounded: 594, missing: 602 }, confederate: { total: '700 to 1,000' } },
    note: WIKI,
  },
  'atlanta-1864': {
    strength: { union: side('34,863', 34863), confederate: side('40,438', 40438) },
    losses: { union: { total: 3722 }, confederate: { total: '5,000 to 5,500' } },
    note: WIKI,
  },
  'crater-1864': {
    strength: { union: side('about 8,500 in the attack', 8500), confederate: side('about 6,100', 6100) },
    losses: { union: { total: 3798, killed: 504, wounded: 1881, missing: 1413 }, confederate: { total: 1491, killed: 361, wounded: 727, missing: 403 } },
    note: "The division of U.S. Colored Troops lost far more than any other, and many of its men were killed after surrendering. From the battle's Wikipedia article.",
  },
  'mobile-bay-1864': {
    strength: { union: side('5,500, with 18 ships', 5500), confederate: side('1,500, with 4 ships', 1500) },
    losses: { union: { total: 328, killed: 151, wounded: 177 }, confederate: { total: 1622, killed: 13, wounded: 22, missing: 1587 } },
    note: "94 of the Union dead went down with the Tecumseh. The Confederates missing are the men captured, most of them when the forts surrendered later in August. From the battle's Wikipedia article.",
  },
  'jonesborough-1864': {
    strength: { union: side('about 20,000', 20460), confederate: side('about 12,000', 12661) },
    losses: { union: { total: 1272, killed: 222, wounded: 945, missing: 105 }, confederate: { total: 'about 1,400, 900 of them captured' } },
    note: 'The second day only. On the first, August 31, Hardee lost about 2,000 men and the Union 179. From Wikipedia and the American Battlefield Trust.',
  },
  'third-winchester-1864': {
    strength: { union: side('about 40,000', 40000), confederate: side('about 15,200', 15200) },
    losses: { union: { total: '5,018' }, confederate: { total: 'about 4,000' } },
    note: WIKI,
  },
  'cedar-creek-1864': {
    strength: { union: side('31,610', 31610), confederate: side('21,102', 21102) },
    losses: { union: { total: 5665, killed: 644, wounded: 3430, missing: 1591 }, confederate: { total: 2910, killed: 320, wounded: 1540, missing: 1050 } },
    note: WIKI,
  },
  'westport-1864': {
    strength: { union: side('about 22,000', 22000), confederate: side('about 8,500', 8500) },
    losses: { union: { total: 'about 1,500' }, confederate: { total: 'about 1,500' } },
    note: 'A newer count finds far fewer on October 23: 361 Union and 510 Confederate. ' + WIKI,
  },
  'franklin-1864': {
    strength: { union: side('27,000', 27000), confederate: side('27,000 to 31,000', 29000) },
    losses: { union: { total: 2326, killed: 189, wounded: 1033, missing: 1104 }, confederate: { total: '4,500 to 6,252' } },
    note: 'The Confederate army reported 4,500 lost in all of November. The Union commander claimed 6,252, including 1,750 killed. From the battle\'s Wikipedia article.',
  },
  'nashville-1864': {
    strength: { union: side('55,000', 55000), confederate: side('22,000 to 30,000', 26000) },
    losses: { union: { total: 3061, killed: 387, wounded: 2558, missing: 112 }, confederate: { total: 'about 6,000', missing: 4500 } },
    note: 'About 1,500 Confederates were killed or wounded and 4,500 captured or missing. From the battle\'s Wikipedia article.',
  },
  'fort-fisher-1865': {
    strength: { union: side('about 9,000, and 2,000 from the fleet', 11000), confederate: side('about 1,900 in the fort', 1900) },
    losses: { union: { total: 'about 1,350' }, confederate: { total: 'about 500, and the rest captured' } },
    note: WIKI,
  },
  'bentonville-1865': {
    strength: { union: side('60,000', 60000), confederate: side('21,900', 21900) },
    losses: { union: { total: 1527 }, confederate: { total: 2606 } },
    note: 'For all three days. On the first, only about half of the Union army was there. From the battle\'s Wikipedia article.',
  },
  'five-forks-1865': {
    strength: { union: side('22,000', 22000), confederate: side('10,600', 10600) },
    losses: { union: { total: 830 }, confederate: { total: 2950 } },
    note: WIKI,
  },
  'sailors-creek-1865': {
    strength: { union: side('25,000 to 26,000', 25500), confederate: side('18,500', 18500) },
    losses: { union: { total: 1148 }, confederate: { total: 7700 } },
    note: 'Most Confederate losses were men taken prisoner. From the battle\'s Wikipedia article.',
  },
  'appomattox-1865': {
    strength: { union: side('about 63,000', 63285), confederate: side('about 26,000', 26000) },
    losses: { union: { total: 152, killed: 14, wounded: 74, missing: 64 }, confederate: { total: 'about 500, before the surrender' } },
    note: 'All the men within reach. Gordon attacked with about 9,000, and some 28,000 Confederates were given paroles afterwards. From the American Battlefield Trust and the National Park Service.',
  },
};

/**
 * The share of its army a side lost in the real battle, 0-1, to set beside the strength lost in the game. A range
 * counts as its middle.
 */
export function realShare(id: string, s: Side): number | null {
  const real = REAL[id];
  if (!real) return null;
  const { total } = real.losses[s];
  if (typeof total === 'string' && /the rest captured/.test(total)) return 1;
  const found = typeof total === 'string' && /([\d,]*\d)(?: (?:to|and) ([\d,]*\d))?/.exec(total);
  const men = typeof total === 'number' ? [total] : found ? found.slice(1).filter(Boolean).map((x) => Number(x.replace(/,/g, ''))) : [];
  if (!men.length) return null;
  return Math.min(1, men.reduce((a, b) => a + b, 0) / men.length / real.strength[s].men);
}

/** Pages other than Wikipedia that a note names as its source, by battle. */
const PAGES: Record<string, Record<string, string>> = {
  'jonesborough-1864': { 'American Battlefield Trust': 'https://www.battlefields.org/learn/civil-war/battles/jonesborough' },
  'appomattox-1865': {
    'American Battlefield Trust': 'https://www.battlefields.org/learn/civil-war/battles/appomattox-court-house',
    'National Park Service': 'https://www.nps.gov/apco/learn/historyculture/index.htm',
  },
};

/** The sources named in a battle's note: which words of it, and the page they stand for. `wikipedia` is the battle's article. */
export function sourcesOf(id: string, wikipedia: string | undefined): { at: number; length: number; url: string }[] {
  const note = REAL[id]?.note ?? '';
  const pages: Record<string, string> = { ...PAGES[id], ...(wikipedia && { [/Wikipedia article/.test(note) ? 'Wikipedia article' : 'Wikipedia']: wikipedia }) };
  return Object.entries(pages).flatMap(([words, url]) => (note.includes(words) ? [{ at: note.indexOf(words), length: words.length, url }] : []));
}

/** How the losses of the real battles divide, all of them together: what a Civil War battle usually cost. */
export const TYPICAL = (() => {
  let k = 0;
  let w = 0;
  let m = 0;
  for (const b of Object.values(REAL)) {
    for (const l of Object.values(b.losses)) {
      if (l.killed === undefined || l.wounded === undefined || l.missing === undefined) continue;
      k += l.killed;
      w += l.wounded;
      m += l.missing;
    }
  }
  const all = k + w + m;
  return { killed: k / all, wounded: w / all, missing: m / all };
})();

// --- the game's losses -----------------------------------------------------------

export interface Losses {
  /** Strength points lost. */
  hp: number;
  /** The same in men, before a real battle's armies are scaled to their real size. */
  men: number;
  /** Fighting units destroyed. */
  units: number;
}

export const noLosses = (): Record<Side, Losses> => ({ union: { hp: 0, men: 0, units: 0 }, confederate: { hp: 0, men: 0, units: 0 } });

/** Count a hit: `hp` points off a unit of this kind, and whether it was destroyed. */
export function recordLoss(state: GameState, s: Side, type: UnitType, hp: number, destroyed: boolean): void {
  if (!MEN[type]) return; // civilians and wagons are counted as scattered or taken, not as casualties
  const l = state.losses[s];
  l.hp += hp;
  l.men += (hp / 100) * MEN[type];
  if (destroyed) l.units += 1;
}

/** Men per man of the game's own reckoning, so the game's army is the real army's size; 1 in a random battle. */
function scale(sc: Scenario, s: Side): number {
  const real = REAL[sc.id];
  if (!real) return 1;
  const units = [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)].filter((u) => u.side === s);
  const men = units.reduce((n, u) => n + ((u.hp ?? 100) / 100) * MEN[u.type], 0);
  return men ? real.strength[s].men / men : 1;
}

/**
 * The share of lost strength that stands for men killed, wounded or missing. Game units fight on until
 * nothing is left, but a real brigade broke long before most of its men were hit: the rest of a unit's
 * lost strength is men scattered, shaken or straggling. A third or so brings a hard-fought game battle
 * close to what real battles cost, about a quarter of an army.
 */
export const HIT_SHARE = 0.35;

/** The men a side has lost so far, killed, wounded and missing together. */
export function menLost(state: GameState, s: Side): number {
  if (state.scenario.bloodless) return 0;
  return Math.round(state.losses[s].men * scale(state.scenario, s) * HIT_SHARE);
}

/** The men a side's army stands for, to compare its losses with. */
export function menFielded(sc: Scenario, s: Side): number {
  const units = [...sc.units, ...sc.reinforcements.flatMap((r) => r.units)].filter((u) => u.side === s);
  return Math.round(units.reduce((n, u) => n + ((u.hp ?? 100) / 100) * MEN[u.type], 0) * scale(sc, s));
}

/** A number of men lost, divided as the real battle's losses were, or as a typical battle's. */
export function divide(sc: Scenario, s: Side, men: number): { killed: number; wounded: number; missing: number; how: string } {
  const l = REAL[sc.id]?.losses[s];
  const known = l && l.killed !== undefined && l.wounded !== undefined && l.missing !== undefined && l.killed + l.wounded + l.missing > 0;
  const mix = known ? { killed: l.killed! / (l.killed! + l.wounded! + l.missing!), wounded: l.wounded! / (l.killed! + l.wounded! + l.missing!) } : TYPICAL;
  const killed = Math.round(men * mix.killed);
  const wounded = Math.round(men * mix.wounded);
  return { killed, wounded, missing: Math.max(0, men - killed - wounded), how: known ? 'as the real losses divided' : 'as a typical Civil War battle\'s did' };
}
