// What is told about armies, corps, divisions and brigades on the Units screen: real history, and only what is well
// attested. Whatever is not here shows its commanders and battles alone.

import type { Formation } from './orderOfBattle';

const FACTS: Record<string, string[]> = {
  'union:Army of the Potomac': ['The main Union army in the East, made by George B. McClellan in 1861 out of the regiments beaten at Bull Run.', 'It had four commanders in the field: McClellan, Burnside, Hooker and, from three days before Gettysburg to the end, Meade.', 'It marched in the Grand Review in Washington on May 23, 1865.'],
  'union:Army of Northeastern Virginia': ["Irvin McDowell's army of 1861. Most of its men had enlisted for only three months, and some went home on the morning of the battle."],
  'union:Army of Virginia': ['Put together for John Pope in June 1862. It lasted less than three months: after Second Bull Run it was merged into the Army of the Potomac.'],
  'union:Army of the Tennessee': ["Grant's army, and then Sherman's, McPherson's and Howard's. It took Vicksburg, and marched to the sea."],
  'union:Army of the Cumberland': ['The main Union army in Tennessee. It was beaten once, at Chickamauga, and two months later stormed Missionary Ridge without orders to go to the top.'],
  'union:Army of the James': ["Benjamin Butler's army of 1864, on the river below Richmond. Its men closed the road in front of Lee at Appomattox."],
  'confederate:Army of Northern Virginia': ['The main Confederate army in the East. Robert E. Lee led it from June 1, 1862 until he surrendered it at Appomattox on April 9, 1865.', 'About 28,000 of its men were paroled there.'],
  'confederate:Army of Tennessee': ['The main Confederate army in the West, named for the state, where the Union army was named for the river.', 'Braxton Bragg, Joseph E. Johnston and John B. Hood led it. It was wrecked at Franklin and Nashville in 1864.'],
  'confederate:Army of the Potomac': ["Beauregard's army of 1861 had the same name as the Union army it later fought. It became part of the Army of Northern Virginia."],
  'confederate:Army of the Shenandoah': ["Joseph E. Johnston's army of 1861. It slipped away from the Union army in the Valley and came to Bull Run, much of it by train."],
  'union:I Corps': ["John F. Reynolds's corps opened the battle for the Union infantry at Gettysburg, and he was killed there within the hour.", 'It lost so many men that day that in March 1864 it was broken up and put into the V Corps. Its badge was a sphere.'],
  'union:II Corps': ['It lost more men than any other corps of the Union army, and held the middle of the line against Pickett at Gettysburg.', 'Its badge was a trefoil, or clover leaf.'],
  'union:III Corps': ['Daniel Sickles moved it out to the Peach Orchard at Gettysburg without orders, and it was broken there. In 1864 it was put into the II Corps.', 'Its badge was a diamond. Philip Kearny had his men wear a red patch, from which all the corps badges came.'],
  'union:V Corps': ["Fitz John Porter's corps held the hill at Gaines' Mill almost alone. Its men held Little Round Top, and received the arms of Lee's infantry at Appomattox.", 'Its badge was a Maltese cross.'],
  'union:VI Corps': ["John Sedgwick's corps. It marched more than thirty miles to reach Gettysburg on the second day.", "In 1864 it saved Washington, fought in the Shenandoah Valley, and went back to break Lee's line at Petersburg. Its badge was a Greek cross."],
  'union:VIII Corps': ['It guarded Maryland and the railroads. A part of it under Lew Wallace held up Early at Monocacy for a day, which gave Washington time.'],
  'union:IX Corps': ["Ambrose Burnside's corps traveled the most: the Carolina coast, Virginia, Kentucky, Vicksburg, Knoxville, and back to Virginia.", 'Its badge was a shield with a cannon and an anchor.'],
  'union:XI Corps': ["About half of its regiments were largely German. Jackson's flank attack at Chancellorsville struck it at supper time.", 'Later it went west with Hooker to Chattanooga. Its badge was a crescent.'],
  'union:XII Corps': ["It held Culp's Hill at Gettysburg, went west by rail in the fall of 1863, and became part of the XX Corps. Its badge was a star."],
  'union:XIII Corps': ["John McClernand's corps in the Vicksburg campaign, until Grant sent him home for writing to the newspapers."],
  'union:XIV Corps': ['George H. Thomas earned the name "the Rock of Chickamauga" with it. Its badge was an acorn.'],
  'union:XV Corps': ["Sherman's own corps. The story goes that an Irish soldier, asked for his badge, slapped his cartridge box: \"forty rounds\". That became the badge."],
  'union:XVII Corps': ["James B. McPherson's corps at Vicksburg. Its badge was an arrow."],
  'union:XVIII Corps': ["Under William F. Smith it broke the lines in front of Petersburg on June 15, 1864, and then stopped for the night."],
  'union:XX Corps': ["Two corps had this number. Alexander McCook's was broken at Chickamauga in 1863.", "Joseph Hooker's, from 1864, was the old XI and XII Corps in one. It was the first into Atlanta, and kept the star of the XII."],
  'union:XXIII Corps': ["John Schofield's corps. It held the works at Franklin."],
  'confederate:First Corps': ["James Longstreet's corps, whom Lee called his old war-horse. It broke the Union line at Chickamauga, lent to the army in the West."],
  'confederate:Second Corps': ["Stonewall Jackson's corps, until he was shot by his own men at Chancellorsville. After him Ewell, Early and Gordon led it."],
  'confederate:Third Corps': ['Made for A. P. Hill after the death of Jackson. It began the battle of Gettysburg. Hill was killed a week before Appomattox.'],
  'confederate:Light Division': ["A. P. Hill's, and one of the largest divisions in the army, whatever its name says. It was known for fast marches: it came from Harpers Ferry to Antietam, 17 miles, in time to save the day."],
  "confederate:Pickett's Division": ["Three brigades of Virginians, who led the charge of July 3 at Gettysburg. About half of them were lost."],
  "confederate:Hood's Division": ["It took Devil's Den at Gettysburg and tried to take Little Round Top. John Bell Hood was wounded there at the start."],
  "confederate:Cleburne's Division": ['Thought the best division of the Army of Tennessee, and allowed to keep its own blue flag with a white moon. Patrick Cleburne, born in Ireland, was killed at Franklin.'],
  'union:Pennsylvania Reserves': ['Regiments that Pennsylvania raised beyond the number asked of it, and paid for itself until the army needed them after Bull Run. Meade and Reynolds both rose from this division.'],
  'union:Iron Brigade': ['Men from Wisconsin and Indiana, and later Michigan, who wore the tall black hat of the regular army. They got the name in September 1862, on South Mountain.', 'At Gettysburg it lost about 1,150 of 1,830 men on the first day.'],
  'union:Irish Brigade': ["Regiments of New York Irish, later with others from Massachusetts and Pennsylvania, raised by Thomas Francis Meagher. They carried green flags with a harp.", "Before the sunken road at Antietam and the stone wall at Fredericksburg it was all but destroyed."],
  'union:Philadelphia Brigade': ["The only brigade of the Union army named for a city. It stood at the Angle when Pickett's men came over the wall."],
  'union:Excelsior Brigade': ['Raised in New York by Daniel Sickles, who was a congressman and no soldier. "Excelsior" is the motto of the state.'],
  'union:New Jersey Brigade': ["The first brigade of New Jersey men, and Philip Kearny's first command in the war."],
  'union:Vermont Brigade': ['The Old Brigade of the VI Corps. It served to the end, and lost more men killed than nearly any other brigade of the army.'],
  'union:Vermont Brigade#1': ["George Stannard's nine-month men, whose time was almost up. They swung out and fired into the side of Pickett's charge."],
  'union:Michigan Brigade': ['George A. Custer\'s "Wolverines", four regiments of Michigan cavalry.'],
  'confederate:Stonewall Brigade': ["Five Virginia regiments. It got its name at Bull Run, where Jackson stood \"like a stone wall\". It is said to be the only brigade whose nickname was made official.", 'Most of what was left of it was captured at Spotsylvania in 1864.'],
  'confederate:Texas Brigade': ["John Bell Hood's old brigade, the only Texans in Lee's army. It broke the line at Gaines' Mill, and lost most of its men in the Cornfield at Antietam.", 'In the Wilderness its men would not go forward until Lee went to the rear.'],
  'confederate:Louisiana Tigers': ["The name began with Wheat's rough battalion at Bull Run, and went over to all the Louisiana infantry in Lee's army."],
  'confederate:Laurel Brigade': ["Virginia cavalry, once led by Turner Ashby. Thomas Rosser gave it the name, and the men wore laurel leaves."],
  'confederate:Washington Artillery': ['From New Orleans, and older than the war. It held the heights at Fredericksburg.'],
  "union:1st U.S. Sharpshooters": ["Hiram Berdan's men had to put ten shots within ten inches at 200 yards to get in. They wore green."],
  "union:2nd U.S. Sharpshooters": ['The sister regiment of Berdan\'s 1st, with the same green coats and the same test of marksmanship.'],
  'confederate:Army of the Valley': ["Jubal Early's army of 1864. It came within sight of the Capitol in July, and Sheridan destroyed it in the fall."],
};

/** Some numbers and names were given twice. These are not the ones that the facts above are about. */
const OTHERS: [name: string, army: RegExp][] = [
  ['union:I Corps', /Virginia|Ohio/],
  ['union:II Corps', /Virginia|Ohio/],
  ['union:III Corps', /Virginia|Ohio/],
];

/** The history of a formation, a paragraph each, or nothing. */
export function factsOf(f: Formation): string[] {
  const key = `${f.side}:${f.name.replace(/\s*\([^)]*\)\s*$/, '')}${/#\d$/.exec(f.key)?.[0] ?? ''}`; // the number tells namesakes apart
  if (OTHERS.some(([name, army]) => name === key && army.test(f.army)) || (f.level === 'Corps' && f.side === 'confederate' && f.army !== 'Army of Northern Virginia' && f.name.endsWith(' Corps'))) return [];
  return FACTS[key] ?? [];
}

export const FACT_KEYS = Object.keys(FACTS);

/** The badge that the men of a Union corps wore on their caps, from the spring of 1863 on. */
export type Badge = 'sphere' | 'trefoil' | 'diamond' | 'triangle' | 'maltese' | 'cross' | 'shield' | 'crescent' | 'star' | 'acorn' | 'box' | 'arrow' | 'heart' | 'square';
export const BADGES: Record<string, Badge> = { I: 'sphere', II: 'trefoil', III: 'diamond', IV: 'triangle', V: 'maltese', VI: 'cross', IX: 'shield', XI: 'crescent', XII: 'star', XIV: 'acorn', XV: 'box', XVII: 'arrow', XX: 'star', XXIII: 'shield', XXIV: 'heart', XXV: 'square' };

/** The badge of a Union corps, or of a division in it, whose number gives the color: red, white, blue and green. */
export function badgeOf(f: Formation): { badge: Badge; division: number } | null {
  if (f.side !== 'union') return null;
  const m = /^(?:(\d)(?:st|nd|rd|th) Division, )?([IVXL]+) Corps$/.exec(f.full);
  const badge = m && BADGES[m[2]];
  if (!badge || /Virginia|Ohio/.test(f.army) && /^(I|II|III)$/.test(m[2]) || (m[2] === 'IV' && f.army === 'Army of the Potomac')) return null;
  return { badge, division: Number(m[1] ?? 0) };
}
