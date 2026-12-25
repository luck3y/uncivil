// The campaigns. Each follows one army for a few battles, then the story goes to another army, and a later campaign
// takes the first one up again. They are listed in the order in which the story tells them. The whole war is the last: it leads through all of a side's campaigns (WAR_ORDER).
// Each army's campaign belongs to its side: the Union's are listed first, then the Confederacy's.

import type { Scenario, Side } from '../engine/types';
import type { RegionId } from '../ui/regions';
import { BATTLES } from './index';

export interface Plan {
  id: string;
  name: string;
  /** Its row on the timeline, shared by the campaigns of one army, and its number among them. */
  army: string;
  numeral: string;
  /** Whose army it is, the only side that can be led. Null for the whole war, where it can be either. */
  side: Side | null;
  /** Battle ids. Null for all of them. */
  battles: string[] | null;
  /** The map of the country it is fought in. */
  map: RegionId;
  /** The campaign that has to be finished before this one opens. */
  after?: string;
  /** Beside the main story: it can be played at any time. */
  aside?: boolean;
  about: string;
  /** What the real war had come to at its end. */
  ending: string;
  /** It ends with Lee's surrender. */
  surrender?: boolean;
}

export const WAR = 'war';

const SURRENDER =
  'However your campaign went, this is how the real one ended. General Lee surrendered his army to General Grant, who let the men go home. The other Confederate armies soon gave up too. The Union was saved, and slavery was abolished.';

export const PLANS: Plan[] = [
  {
    id: 'potomac-1',
    name: 'Army of the Potomac I',
    army: 'Potomac',
    numeral: 'I',
    side: 'union',
    battles: ['fort-sumter-1861', 'bull-run-1861', 'seven-pines-1862', 'gaines-mill-1862', 'malvern-hill-1862', 'second-bull-run-1862', 'chantilly-1862'],
    map: 'virginia',
    about: 'It begins at Fort Sumter, and is to be over in ninety days. The army goes on to Richmond, gets close enough to hear the church bells, and comes back.',
    ending: 'In the real war the army was back in Washington, about where it had started a year before. General Lee was on his way into Maryland. In the West, meanwhile, a general called Grant had done rather better.',
  },
  {
    id: 'tennessee-1',
    name: 'Army of the Tennessee I',
    army: 'Tennessee',
    numeral: 'I',
    side: 'union',
    battles: ['fort-henry-1862', 'fort-donelson-1862', 'island-10-1862', 'shiloh-1862', 'plum-point-1862', 'memphis-1862'],
    map: 'rivers',
    about: 'In the West the roads are rivers. General Ulysses Grant, whom hardly anybody has heard of, goes up the Tennessee, while the gunboats fight their way down the Mississippi.',
    ending: 'In the real war most of Tennessee was in Union hands by the summer of 1862, and the Mississippi was open as far as Memphis. One fortress still held the river: Vicksburg.',
  },
  {
    id: 'potomac-2',
    name: 'Army of the Potomac II',
    army: 'Potomac',
    numeral: 'II',
    side: 'union',
    battles: ['antietam-1862', 'fredericksburg-1862', 'chancellorsville-1863', 'brandy-station-1863', 'gettysburg-1863', 'williamsport-1863'],
    map: 'maryland',
    after: 'potomac-1',
    about: 'General Lee comes north, twice. In between, the army goes south, twice. It gets through four commanders in ten months, and the last of them has three days to learn the job before Gettysburg, and ten more to catch Lee at the river.',
    ending: 'In the real war General Lee got back over the river to Virginia, and never came north with his whole army again. The next day, a thousand miles away, Vicksburg surrendered to General Grant.',
  },
  {
    id: 'tennessee-2',
    name: 'Army of the Tennessee II',
    army: 'Tennessee',
    numeral: 'II',
    side: 'union',
    battles: ['iuka-1862', 'corinth-1862', 'champion-hill-1863', 'vicksburg-1863', 'port-hudson-1863'],
    map: 'vicksburg',
    after: 'tennessee-1',
    about: 'Two railroad towns in Mississippi have to be held before anybody can think of Vicksburg. Then General Grant thinks of nothing else.',
    ending: 'In the real war Vicksburg fell on July 4, 1863, the day after Gettysburg, and Port Hudson five days later. The whole Mississippi was open, and the Confederacy was cut in two.',
  },
  {
    id: 'cumberland',
    name: 'Army of the Cumberland',
    army: 'Cumberland',
    numeral: '',
    side: 'union',
    battles: ['perryville-1862', 'stones-river-1862', 'chickamauga-1863', 'chattanooga-1863', 'fort-sanders-1863'],
    map: 'tennessee',
    about: 'The army in the middle fights its way from Kentucky to the gate of Georgia. At Chickamauga it nearly loses everything, but General George Thomas will not leave his hill.',
    ending: 'In the real war the men climbed Missionary Ridge without waiting to be asked, and Chattanooga was safe. Behind it lay the railroad to Atlanta, and General Grant was called east to command all the armies.',
  },
  {
    id: 'sherman',
    name: 'Sherman and Thomas',
    army: 'Sherman and Thomas',
    numeral: '',
    side: 'union',
    battles: ['resaca-1864', 'kennesaw-1864', 'atlanta-1864', 'jonesborough-1864', 'franklin-1864', 'nashville-1864', 'bentonville-1865'],
    map: 'south',
    after: 'cumberland',
    about: 'The armies of the West are one now, under General William Sherman, and Atlanta is the prize. Then he goes one way, to the sea, and General George Thomas goes the other, to deal with the army left behind.',
    ending: 'In the real war Atlanta fell, General Thomas destroyed the Confederate army before Nashville, and General Sherman came up through the Carolinas. General Johnston surrendered to him in April 1865, two weeks after General Lee.',
  },
  {
    id: 'potomac-3',
    name: 'Army of the Potomac III',
    army: 'Potomac',
    numeral: 'III',
    side: 'union',
    battles: ['wilderness-1864', 'spotsylvania-1864', 'cold-harbor-1864', 'petersburg-1864', 'crater-1864', 'five-forks-1865', 'sailors-creek-1865', 'appomattox-1865'],
    map: 'richmond',
    after: 'potomac-2',
    about: 'General Grant has come east, and faces General Lee at last. Every general before him went home after a battle like the Wilderness. He goes on, for eleven months, to a crossroads called Appomattox Court House.',
    ending: SURRENDER,
    surrender: true,
  },
  {
    id: 'valley',
    name: 'Shenandoah Valley',
    army: 'Shenandoah Valley',
    numeral: '',
    side: 'union',
    battles: ['winchester-1862', 'new-market-1864', 'monocacy-1864', 'third-winchester-1864', 'cedar-creek-1864'],
    map: 'valley',
    aside: true,
    about: 'The Valley feeds the Confederacy, and points at Washington. Union generals go into it one after another, and come out again quickly, until General Philip Sheridan stays.',
    ending: 'In the real war General Sheridan won at Cedar Creek an army that had been lost by breakfast. The Valley was burned, and could feed nobody that winter.',
  },
  {
    id: 'navy',
    name: 'The Navy and the Coast',
    army: 'Navy and coast',
    numeral: '',
    side: 'union',
    battles: ['hampton-roads-1862', 'new-orleans-1862', 'galveston-1863', 'fort-wagner-1863', 'olustee-1864', 'mobile-bay-1864', 'fort-fisher-1865'],
    map: 'coast',
    aside: true,
    about: 'Ironclads, forts, and one harbor after another. The blockade is closing around the South, from Virginia to Texas.',
    ending: 'In the real war the ports were shut one by one. With hardly anything coming in, and no cotton going out, the Confederacy ran short of everything.',
  },
  {
    id: 'far-west',
    name: 'The Far West',
    army: 'Far West',
    numeral: '',
    side: 'union',
    battles: ['wilsons-creek-1861', 'pea-ridge-1862', 'glorieta-1862', 'prairie-grove-1862', 'westport-1864'],
    map: 'far-west',
    aside: true,
    about: 'Missouri, Arkansas and New Mexico, a long way from Richmond and from everything else. The armies are small, and so is the help they get.',
    ending: 'In the real war Missouri and New Mexico stayed in the Union, though the fighting in Missouri went on, farm by farm, until the end.',
  },
  {
    id: 'virginia-1',
    name: 'Army of Northern Virginia I',
    army: 'Northern Virginia',
    numeral: 'I',
    side: 'confederate',
    battles: ['bull-run-1861', 'seven-pines-1862', 'gaines-mill-1862', 'malvern-hill-1862', 'second-bull-run-1862', 'chantilly-1862'],
    map: 'virginia',
    about: 'The army that guards Richmond begins without its famous name or its famous general. Then General Joseph Johnston is wounded at Seven Pines, and the man sent to replace him is General Robert E. Lee.',
    ending: 'In the real war General Lee had moved the fighting in three months from the edge of Richmond to the edge of Washington. It cost him men he could not replace. A few days later he crossed the Potomac into Maryland.',
  },
  {
    id: 'confederate-tennessee-1',
    name: 'Army of Tennessee I',
    army: 'Tennessee',
    numeral: 'I',
    side: 'confederate',
    battles: ['fort-donelson-1862', 'shiloh-1862', 'perryville-1862', 'stones-river-1862'],
    map: 'tennessee',
    about: 'General Albert Sidney Johnston has a few forts and too few men to hold a line of hundreds of miles. He falls at Shiloh, and the army goes to General Braxton Bragg, who can win a day but not keep it.',
    ending: 'In the real war General Bragg went into Kentucky and came out again, then left the field at Stones River after telling Richmond he had won. His own generals told him that they had lost faith in him, and he stayed.',
  },
  {
    id: 'mississippi-1',
    name: 'Defenders of the Mississippi I',
    army: 'Mississippi',
    numeral: 'I',
    side: 'confederate',
    battles: ['fort-henry-1862', 'island-10-1862', 'new-orleans-1862', 'plum-point-1862', 'memphis-1862'],
    map: 'mississippi',
    about: 'The great river has to be held at both ends, with forts that flood, unfinished ironclads, and steamboats armored with cotton. The enemy has nearly everything else that floats.',
    ending: 'In the real war New Orleans, the largest city of the Confederacy, was lost by the end of April 1862, and Memphis in June. Between the two Union fleets stood the bluffs of Vicksburg, which declined to surrender.',
  },
  {
    id: 'virginia-2',
    name: 'Army of Northern Virginia II',
    army: 'Northern Virginia',
    numeral: 'II',
    side: 'confederate',
    battles: ['antietam-1862', 'fredericksburg-1862', 'chancellorsville-1863', 'brandy-station-1863', 'gettysburg-1863', 'williamsport-1863'],
    map: 'maryland',
    after: 'virginia-1',
    about: 'General Lee goes north, twice, looking for the one victory that would end the war. Between the two he wins his most famous battle, at Chancellorsville, and loses General Stonewall Jackson there.',
    ending: 'In the real war a wagon train of wounded men, miles long, went back to Virginia, over the river and through the rain. General Lee offered to resign, and President Jefferson Davis would not hear of it. The army never went north in full strength again.',
  },
  {
    id: 'mississippi-2',
    name: 'Defenders of the Mississippi II',
    army: 'Mississippi',
    numeral: 'II',
    side: 'confederate',
    battles: ['iuka-1862', 'corinth-1862', 'champion-hill-1863', 'vicksburg-1863', 'port-hudson-1863'],
    map: 'vicksburg',
    after: 'mississippi-1',
    about: 'General Sterling Price and General Earl Van Dorn try to win back the railroads at Corinth. Then the river is left to General John Pemberton, a Pennsylvanian, who has orders to hold Vicksburg, orders to leave it, and General Grant.',
    ending: 'In the real war General Pemberton surrendered Vicksburg on July 4, 1863, after 47 days of siege. Port Hudson held out for 48, until there was no longer any reason to. The Confederacy was cut in two.',
  },
  {
    id: 'confederate-tennessee-2',
    name: 'Army of Tennessee II',
    army: 'Tennessee',
    numeral: 'II',
    side: 'confederate',
    battles: ['chickamauga-1863', 'chattanooga-1863', 'fort-sanders-1863', 'resaca-1864', 'kennesaw-1864', 'atlanta-1864'],
    map: 'georgia',
    after: 'confederate-tennessee-1',
    about: 'With General Longstreet and his men on loan from General Lee, the army wins its great victory at Chickamauga. Then it must keep what it has won, first under General Bragg, then under General Joseph Johnston, then under General John Bell Hood.',
    ending: 'In the real war General Johnston fell back to the edge of Atlanta, and was replaced by General Hood, who would rather attack. Hood attacked, again and again. The city held out until the first days of September 1864.',
  },
  {
    id: 'confederate-tennessee-3',
    name: 'Army of Tennessee III',
    army: 'Tennessee',
    numeral: 'III',
    side: 'confederate',
    battles: ['jonesborough-1864', 'franklin-1864', 'nashville-1864', 'bentonville-1865'],
    map: 'south',
    after: 'confederate-tennessee-2',
    about: 'General Hood turns his back on General Sherman and marches for Nashville. General Patrick Cleburne and his division go with him, and so does winter.',
    ending: 'In the real war six Confederate generals died of one afternoon at Franklin, General Cleburne among them, and Nashville finished what was left. General Johnston led the last of the army at Bentonville, and surrendered on April 26, 1865.',
  },
  {
    id: 'virginia-3',
    name: 'Army of Northern Virginia III',
    army: 'Northern Virginia',
    numeral: 'III',
    side: 'confederate',
    battles: ['wilderness-1864', 'spotsylvania-1864', 'cold-harbor-1864', 'petersburg-1864', 'crater-1864', 'five-forks-1865', 'sailors-creek-1865', 'appomattox-1865'],
    map: 'richmond',
    after: 'virginia-2',
    about: 'General Grant has twice the men, and does not go home when he is beaten. General Lee can only make every mile cost too much, with fewer men and less bread each month, until the road runs out.',
    ending: SURRENDER,
    surrender: true,
  },
  {
    id: 'confederate-valley',
    name: 'Army of the Valley',
    army: 'The Valley',
    numeral: '',
    side: 'confederate',
    battles: ['winchester-1862', 'new-market-1864', 'monocacy-1864', 'third-winchester-1864', 'cedar-creek-1864'],
    map: 'valley',
    aside: true,
    about: 'General Stonewall Jackson shows how much trouble a small army can make here. Two years later General Jubal Early tries it again, and gets as far as the edge of Washington. Then Washington sends General Philip Sheridan.',
    ending: 'In the real war General Early surprised General Sheridan at Cedar Creek, won until noon, and lost everything by dark. Most of the men went back to General Lee, and the last of the Valley army was broken up at Waynesboro in March 1865.',
  },
  {
    id: 'confederate-coast',
    name: 'Defenders of the Coast',
    army: 'The coast',
    numeral: '',
    side: 'confederate',
    battles: ['hampton-roads-1862', 'galveston-1863', 'fort-wagner-1863', 'olustee-1864', 'mobile-bay-1864', 'fort-fisher-1865'],
    map: 'coast',
    aside: true,
    about: 'The whole Union navy is coming, and there are three thousand miles of coast to hold, with sand, torpedoes, and a few ironclads that hardly steer.',
    ending: 'In the real war Fort Fisher fell in January 1865, and with it the last port that fed the army of General Lee. Galveston held out until June. The Union general who landed there announced, on June 19, that all slaves were free.',
  },
  {
    id: 'confederate-far-west',
    name: 'The Far West',
    army: 'Far West',
    numeral: '',
    side: 'confederate',
    battles: ['wilsons-creek-1861', 'pea-ridge-1862', 'glorieta-1862', 'prairie-grove-1862', 'westport-1864'],
    map: 'far-west',
    aside: true,
    about: 'General Sterling Price wants Missouri back, and somebody in Texas wants New Mexico, Colorado, and the gold of California. Richmond sends its best wishes.',
    ending: 'In the real war General Price never got Missouri back. General Jo Shelby rode to Mexico rather than surrender, and Stand Watie, a Cherokee chief, was the last Confederate general to give up his men, on June 23, 1865.',
  },
  {
    id: WAR,
    name: 'The Whole War',
    army: 'The Whole War',
    numeral: '',
    side: null,
    battles: null,
    map: 'war',
    aside: true,
    about: "All of one side's campaigns in turn, from 1861 to Appomattox. They are the same campaigns as in the list, so one that you have finished counts here, and starting one over takes it back out.",
    ending: SURRENDER,
    surrender: true,
  },
];

/**
 * The whole war as each side fights it: its armies' campaigns one after another, by the date of their first battles, except
 * that the one that ends at Appomattox comes last. Between them they have every battle once, but Fort Sumter only for the Union (Scenario.onlySide).
 */
export const WAR_ORDER: Record<Side, string[]> = {
  union: ['potomac-1', 'far-west', 'tennessee-1', 'navy', 'valley', 'potomac-2', 'tennessee-2', 'cumberland', 'sherman', 'potomac-3'],
  confederate: ['virginia-1', 'confederate-far-west', 'mississippi-1', 'confederate-tennessee-1', 'confederate-coast', 'confederate-valley', 'virginia-2', 'mississippi-2', 'confederate-tennessee-2', 'confederate-tennessee-3', 'virginia-3'],
};

export const planOf = (id: string): Plan => PLANS.find((p) => p.id === id) ?? PLANS[PLANS.length - 1];

/** The campaigns that a side can lead: its armies', and the whole war. */
export const plansFor = (side: Side): Plan[] => PLANS.filter((p) => !p.side || p.side === side);

/** The battles of a campaign that a side can lead: without Fort Sumter for the Confederates. All of them when nobody leads. */
export const battlesFor = (id: string, side: Side | null | undefined): Scenario[] => battlesIn(id).filter((b) => !b.onlySide || !side || b.onlySide === side);

/** The battles of a campaign by date, without any that are not in the game yet. */
export const battlesIn = (id: string): Scenario[] => {
  const { battles } = planOf(id);
  return battles ? BATTLES.filter((b) => battles.includes(b.id)) : BATTLES;
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** When a battle began, in months after the start of 1861. */
export function whenFought(b: Scenario): number {
  const month = Math.max(0, MONTHS.indexOf(b.date.slice(0, 3)));
  const day = Number(b.date.match(/\d+/)?.[0] ?? 1);
  const year = Number(b.date.match(/\d{4}/)?.[0] ?? 1861) - (month === 11 && b.date.includes('Jan') ? 1 : 0);
  return (year - 1861) * 12 + month + (Math.min(day, 31) - 1) / 31;
}

/** "Apr 1861" for a number of months after the start of 1861. */
const monthName = (when: number): string => `${MONTHS[Math.floor(when) % 12]} ${1861 + Math.floor(when / 12)}`;

/** "Apr 1861 to Sep 1862", for a campaign. */
export function spanOf(id: string): string {
  const all = battlesIn(id);
  return `${monthName(whenFought(all[0]))} to ${monthName(whenFought(all[all.length - 1]))}`;
}
