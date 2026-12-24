// First Battle of Memphis, June 6, 1862
//
// One tile is very roughly 300 yards. North is up: the Mississippi comes down past the islands called
// Paddy's Hen and Chickens, with Arkansas on the left and Memphis on its bluff on the right.
//
// The Confederate army had left Fort Pillow and Memphis. Eight steamboats with cotton in their sides, the
// River Defense Fleet, had not enough coal to get away, and at dawn they came out to fight five Union
// ironclads. Charles Ellet's rams, which had no guns at all and took no orders from the navy, came through
// the ironclads at full speed. In less than two hours seven of the eight were sunk or taken.
//
// Dialog is dramatized. What is on record, and what isn't, is marked in comments.
//
// Main sources: Wikipedia's "First Battle of Memphis", "Battle of Plum Point Bend", "Charles Ellet Jr.",
// "Alfred W. Ellet", "CSS General Beauregard", "CSS Colonel Lovell" and "CSS General Earl Van Dorn".
//
// Map legend:  w=the river  .=fields  ==road  #=railroad  f=woods  h=the bluff  t=Memphis and Hopefield  o=house

import type { AIOrder, GameState, Scenario } from '../engine/types';
import { MEMPHIS_HISTORY } from './memphisHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);

const DOWNSTREAM: AIOrder = { kind: 'attack' };
/** The computer's cottonclads stay in front of the city and let the current bring the enemy to them. */
const BEFORE_THE_CITY: AIOrder = { kind: 'defend', x: 11, y: 9, radius: 3 };

export const MEMPHIS: Scenario = {
  id: 'memphis-1862',
  title: 'Memphis',
  date: 'June 6, 1862',
  blurb:
    'The army has gone, and all that stands between the Union and Memphis is eight steamboats stuffed with cotton, whose captains have agreed not to take orders from anybody. ' +
    'Down the river come five ironclads, and with them a bridge builder who thinks that guns on a warship are a waste of space. Half the city has come down to the bluff to watch.',
  history: MEMPHIS_HISTORY,
  coast: true,
  terrainNames: { water: 'Mississippi River', hill: 'The bluff', town: 'Town' },
  width: 22,
  height: 15,
  naval: true,
  rams: ['u_queen', 'u_monarch', 'u_lancaster', 'u_switzerland', 'c_thompson', 'c_lovell', 'c_beauregard', 'c_sumter', 'c_vandorn', 'c_bragg', 'c_price', 'c_rebel', 'c_newboat'],
  // iron on the ironclads, timber on the rams, and cotton, timber and railroad iron on the cottonclads: it also makes the fight last
  armor: Object.fromEntries(
    ['u_benton', 'u_louisville', 'u_carondelet', 'u_cairo', 'u_stlouis', 'u_pittsburgh', 'u_queen', 'u_monarch', 'u_lancaster', 'u_switzerland',
      'c_thompson', 'c_lovell', 'c_beauregard', 'c_sumter', 'c_vandorn', 'c_bragg', 'c_price', 'c_rebel', 'c_newboat'].map((id) => [id, 0.45]),
  ),
  unarmed: ['u_queen', 'u_monarch', 'u_lancaster', 'u_switzerland'],
  map: [
    '.f..wwwwwwwwwwwwww.f..',
    'f...wwwwff.wwwwwww..f.',
    '.f.wwwwwf.fwwwwwww.ff.',
    'ff.wwwwwwwwwwwwwww..f.',
    '.f..wwwwwwwwwwwwwwf...',
    'f.f.wwwwwwwwwwwwww.f.o',
    '.ff..wwwwwwwwwwwww==..',
    'f.o..wwwwwwwwwwwwh=.f.',
    '..f..wwwwwwwwwwwht=...',
    '.====wwwwwwwwwwwhtt===',
    'o=tf.wwwwwwwwwwwhttt..',
    '#####wwwwwwwwwwwhttt##',
    'f.f.wwwwwwwwwwwwhttt..',
    '.f..wwwwwwwwwwwh.=tf..',
    'ff.wwwwwwwwwwwww.=..f.',
  ],
  labels: [
    { text: "Paddy's Hen and Chickens", aka: ['the islands'], x: 9, y: 0.6, area: [[8, 1, 10, 2]] },
    { text: 'Arkansas', x: 1.4, y: 4.6, area: [[0, 0, 3, 8]] },
    { text: 'Mississippi River', aka: ['the river'], x: 10.5, y: 5.6, area: [[4, 0, 17, 14, 'w']] },
    { text: 'Hopefield', x: 2, y: 11.6, area: [[2, 10, 2, 10, 't']] },
    { text: 'Memphis', aka: ['the city'], x: 18.6, y: 12.6, area: [[17, 8, 19, 13, 't']] },
    { text: 'The bluff', x: 16, y: 7.4, area: [[15, 7, 17, 13, 'h']] },
  ],
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'confederate',
  nightfall: 'Coal has been found in Memphis. The River Defense Fleet has steam up, and is on its way to Vicksburg.',
  routThreshold: { union: 0.35, confederate: 0.3 },
  objectives: [],

  units: [
    // ---- Union: the navy's ironclads, and Ellet's rams, which belong to the War Department ----
    { id: 'u_benton', side: 'union', type: 'ironclad', name: 'USS Benton', leader: 'Lt. Cmdr. S. Ledyard Phelps', x: 10, y: 3, hp: 77, order: DOWNSTREAM },
    { id: 'u_louisville', side: 'union', type: 'ironclad', name: 'USS Louisville', leader: 'Cmdr. Benjamin Dove', x: 12, y: 3, hp: 67, order: DOWNSTREAM },
    { id: 'u_carondelet', side: 'union', type: 'ironclad', name: 'USS Carondelet', leader: 'Capt. Henry Walke', x: 8, y: 3, hp: 67, order: DOWNSTREAM },
    { id: 'u_cairo', side: 'union', type: 'ironclad', name: 'USS Cairo', leader: 'Lt. Nathaniel Bryant', x: 14, y: 3, hp: 67, order: DOWNSTREAM },
    { id: 'u_stlouis', side: 'union', type: 'ironclad', name: 'USS St. Louis', leader: 'Lt. Wilson McGunnegle', x: 6, y: 3, hp: 67, order: DOWNSTREAM },
    { id: 'u_queen', side: 'union', type: 'gunboat', name: 'Ram Queen of the West', leader: 'Col. Charles Ellet Jr.', x: 13, y: 1, hp: 80, order: DOWNSTREAM },
    { id: 'u_monarch', side: 'union', type: 'gunboat', name: 'Ram Monarch', leader: 'Lt. Col. Alfred Ellet', x: 15, y: 1, hp: 80, order: DOWNSTREAM },

    // ---- Confederate: the River Defense Fleet, in rows of two, with Montgomery's boat behind ----
    { id: 'c_thompson', side: 'confederate', type: 'gunboat', name: 'General M. Jeff Thompson', leader: 'Capt. John Burke', x: 9, y: 7, hp: 85, order: BEFORE_THE_CITY },
    { id: 'c_lovell', side: 'confederate', type: 'gunboat', name: 'Colonel Lovell', leader: 'Capt. James Delancy', x: 12, y: 7, hp: 85, order: BEFORE_THE_CITY },
    { id: 'c_beauregard', side: 'confederate', type: 'gunboat', name: 'General Beauregard', leader: 'Capt. James Hurt', x: 12, y: 8, hp: 90, order: BEFORE_THE_CITY },
    { id: 'c_sumter', side: 'confederate', type: 'gunboat', name: 'General Sumter', leader: 'Capt. Wallace Lamb', x: 9, y: 8, hp: 90, order: BEFORE_THE_CITY },
    { id: 'c_bragg', side: 'confederate', type: 'gunboat', name: 'General Bragg', leader: 'Capt. William Leonard', x: 12, y: 9, hp: 95, order: BEFORE_THE_CITY },
    { id: 'c_vandorn', side: 'confederate', type: 'gunboat', name: 'General Earl Van Dorn', leader: 'Capt. Isaac Fulkerson', x: 9, y: 9, hp: 95, order: BEFORE_THE_CITY },
    { id: 'c_price', side: 'confederate', type: 'gunboat', name: 'General Sterling Price', leader: 'First Officer J. E. Henthorne', x: 10, y: 10, hp: 90, order: BEFORE_THE_CITY },
    { id: 'c_rebel', side: 'confederate', type: 'gunboat', name: 'Little Rebel', leader: 'Capt. James Montgomery', x: 11, y: 11, hp: 70, order: BEFORE_THE_CITY },
  ],

  reinforcements: [
    {
      // in the real battle they never came at all
      turn: 6,
      side: 'union',
      from: 'north',
      units: [
        { id: 'u_lancaster', side: 'union', type: 'gunboat', name: 'Ram Lancaster', leader: 'Ellet Ram Fleet', x: 12, y: 0, hp: 50, order: DOWNSTREAM },
        { id: 'u_switzerland', side: 'union', type: 'gunboat', name: 'Ram Switzerland', leader: 'Ellet Ram Fleet', x: 14, y: 0, hp: 50, order: DOWNSTREAM },
      ],
    },
  ],

  characters: [
    { id: 'chdavis', name: 'Charles H. Davis', title: 'Flag Officer, commanding the gunboats', side: 'union', units: ['u_benton', 'u_louisville', 'u_cairo', 'u_stlouis'], at: 'u_benton' },
    { id: 'walke', name: 'Henry Walke', title: 'Capt., USS Carondelet', side: 'union', units: ['u_carondelet'] },
    { id: 'ellet', name: 'Charles Ellet Jr.', title: 'Col., commanding the ram fleet', side: 'union', units: ['u_queen'] },
    { id: 'awellet', name: 'Alfred W. Ellet', title: 'Lt. Col., in the ram Monarch', side: 'union', units: ['u_monarch', 'u_lancaster', 'u_switzerland'], at: 'u_monarch' },
    { id: 'jemontgomery', name: 'James E. Montgomery', title: 'Capt., River Defense Fleet', side: 'confederate', units: ['c_thompson', 'c_lovell', 'c_beauregard', 'c_sumter', 'c_bragg', 'c_vandorn', 'c_price', 'c_rebel'], at: 'c_rebel' },
    { id: 'mjthompson', name: 'M. Jeff Thompson', title: 'Brig. Gen., Missouri State Guard', side: 'confederate', at: { x: 24, y: 9 } },
    { id: 'narrator', name: 'June 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You command five ironclads, and two rams that do not think you command them.',
      "Charles Ellet's rams have no guns: they can only attack a ship right beside them. But a ram that attacks a ship beside her hits her twice as hard.",
      "The rebels' cottonclads can ram as well, and they have a gun or two each. They sank two ironclads that way last month.",
      'Two more rams misread the signals. They arrive on turn 6.',
      'VICTORY: Break the River Defense Fleet (reduce it below 30% strength) before turn 12 is over.',
      'DEFEAT: The rebel fleet still in being after turn 12, or your own below 35% strength.',
    ],
    confederate: [
      'You command eight steamboats with railroad iron and cotton in their sides. Their captains are riverboat men, chosen by yourself. None of them has been trained for war, and all of them have opinions.',
      'There is not enough coal in Memphis to get away. Men are looking for some. Hold the river until they find it.',
      'Your boats can ram: an attack on a ship right beside them does double damage. Your guns are light, and the ironclads hardly notice them. Get close.',
      "The two rams in front have no guns, and do the same to you. Sink them early.",
      'VICTORY: Keep your fleet together through turn 12, or break the Union squadron (reduce it below 35% strength).',
      'DEFEAT: Your fleet falls below 30% strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'The Mississippi above Memphis, Friday, June 6, 1862, sunrise. Thousands of people have come down to the bluff to see the battle. Some have brought breakfast.', places: ['Memphis'] },
        // the council of war and the shortage of coal are real; the words are made up
        { speaker: 'jemontgomery', text: 'Gentlemen, we have coal enough to fight, or coal enough to leave some of you behind. I put it to a vote.', places: ['the river'] },
        { speaker: 'mjthompson', text: 'You put it to a vote? Who is in command of these boats?', to: 'jemontgomery' },
        { speaker: 'jemontgomery', text: 'I am, General, until we cast off. After that it is every captain for himself. It was in the contract.', to: 'mjthompson' },
        { speaker: 'chdavis', text: 'Colonel Ellet, I shall drop down upon them slowly, in line, and engage at long range.', to: 'ellet', places: ["Paddy's Hen and Chickens"] },
        // he had written a pamphlet on it in 1855; the navy was not interested
        { speaker: 'ellet', text: 'You do that, Commodore. I have been waiting seven years to run into somebody.', to: 'chdavis' },
      ],
    },
    {
      id: 'orders',
      trigger: 'turnStart',
      when: (s) => s.turn === 2 && s.active === 'union' && !!unit(s, 'u_queen') && !!unit(s, 'u_monarch'),
      lines: [
        // he waved his hat to his brother, by the usual account; the words are made up
        { speaker: 'ellet', text: 'It is a gun that I hear! Round out and follow me, Alfred! Now is our chance!', to: 'awellet' },
        { speaker: 'awellet', text: 'Did you tell the Commodore?', to: 'ellet' },
        { speaker: 'ellet', text: 'He will notice.', to: 'awellet' },
        { speaker: 'chdavis', text: 'Who are those people, and why are they in front of my guns?' },
      ],
    },
    {
      id: 'first_ram',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack' && ctx.unit?.side === 'union' && ['u_queen', 'u_monarch'].includes(ctx.unit.id) && ctx.unit.hp > 0,
      lines: [
        { speaker: 'narrator', text: 'The crash is heard on the bluff, above the guns. Tables go over, and so do the smokestacks.' },
        // before the war he built what was then the longest bridge in the world, at Wheeling
        { speaker: 'ellet', text: 'As an engineer, I am very pleased. As a passenger, somewhat less.' },
      ],
    },
    {
      id: 'rebel_ram',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack' && ctx.unit?.side === 'confederate' && ctx.target?.type === 'ironclad' && Math.abs(ctx.unit.x - ctx.target.x) + Math.abs(ctx.unit.y - ctx.target.y) === 1 && ctx.target.hp > 0,
      lines: [
        { speaker: 'walke', text: 'They did this to us at Plum Point. We have hung logs along the waterline since.' },
        { speaker: 'chdavis', text: 'And do they help?', to: 'walke' },
        { speaker: 'walke', text: 'They float very well, sir. We may be glad of them.', to: 'chdavis' },
      ],
    },
    {
      id: 'gunners',
      trigger: 'turnStart',
      when: (s) => s.turn === 3 && s.active === 'confederate' && !!unit(s, 'c_rebel'),
      lines: [
        // true: the captains would not learn the guns, and the army's gunners took no orders from them
        { speaker: 'jemontgomery', text: 'Why has that gun stopped?' },
        { speaker: 'mjthompson', text: 'The gunners are army men, Captain. They do not take orders from a steamboat pilot.', to: 'jemontgomery' },
        { speaker: 'jemontgomery', text: 'And the pilots do not touch the guns. I knew that somebody would have to talk to somebody.', to: 'mjthompson' },
      ],
    },
    {
      id: 'lovell',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'c_lovell') && !s.result,
      lines: [
        { speaker: 'narrator', text: 'The Colonel Lovell is gone in minutes. In the real battle the Queen of the West almost cut her in two, and 68 of the 86 men in her were lost.' },
      ],
    },
    {
      id: 'queen_hurt',
      trigger: 'afterAction',
      when: (s) => (unit(s, 'u_queen')?.hp ?? 0) < 40 && !s.result,
      lines: [
        // shot in the knee with a pistol: the only man hurt on the Union side
        { speaker: 'narrator', text: 'Colonel Ellet has gone out on deck to see what he has hit. Somebody shoots him in the knee with a pistol.' },
        { speaker: 'ellet', text: 'I am all right, Alfred. Is the other boat worse?', to: 'awellet' },
        { speaker: 'awellet', text: 'The other boat is sinking, Charles.', to: 'ellet' },
        { speaker: 'ellet', text: 'Then the principle is sound.', to: 'awellet' },
      ],
    },
    {
      id: 'late_rams',
      trigger: 'turnStart',
      when: (s) => s.turn === 6 && s.active === 'union',
      lines: [
        { speaker: 'awellet', text: 'Here come the Lancaster and the Switzerland. They read the signal as "stay where you are."' },
        { speaker: 'chdavis', text: 'I should very much like to have that signal, Colonel. It would have saved me a great deal of worry.', to: 'awellet' },
      ],
    },
    {
      id: 'coal',
      trigger: 'turnStart',
      when: (s) => s.turn === 9 && s.active === 'confederate',
      lines: [
        { speaker: 'jemontgomery', text: 'Is there any news of the coal?' },
        { speaker: 'mjthompson', text: 'They have found some. It is being weighed. The merchant wishes to know who is paying.', to: 'jemontgomery', places: ['Memphis'] },
      ],
    },
    {
      id: 'half_gone',
      trigger: 'afterAction',
      when: (s) => s.units.filter((u) => u.side === 'confederate').length <= 4 && !s.result,
      lines: [
        { speaker: 'narrator', text: 'On the bluff nobody is cheering any more. Some of the ladies are crying, and a man is folding up his chair.', places: ['The bluff'] },
      ],
    },
  ],

  // both are made up, though the boats and their fates are not: the Pittsburgh was with the flotilla, and six more cottonclads were at New Orleans
  edge: {
    union: {
      text: 'Because Sumner crossed the river at Seven Pines, nobody in the Navy cares to be told that a river is impossible: the ironclad Pittsburgh has come down to join the line.',
      unit: { id: 'u_pittsburgh', side: 'union', type: 'ironclad', name: 'USS Pittsburgh', leader: 'Lt. Egbert Thompson', x: 11, y: 4, hp: 40, order: DOWNSTREAM },
    },
    confederate: {
      text: 'Because McClellan was thrown back at Seven Pines, Richmond can spare a few guns and carpenters for the West: there is one more cottonclad.',
      unit: { id: 'c_newboat', side: 'confederate', type: 'gunboat', name: 'Memphis Cottonclad', leader: 'Still looking for a captain', x: 13, y: 10, hp: 55, order: BEFORE_THE_CITY },
    },
  },

  outro: {
    union: [
      // told of him for a long time, but not in the sources above
      { speaker: 'mjthompson', text: 'They are gone, and I am going.' },
      { speaker: 'chdavis', text: 'Colonel, I did not ask for you, I did not signal you, and I have no idea what you will do next. Well done.', to: 'ellet' },
      { speaker: 'narrator', text: "Seven of the eight cottonclads were sunk or taken, in less than two hours. Ellet's son, a medical student of nineteen, rowed ashore with three men and put the flag up over the post office. Charles Ellet died of his wound two weeks later. The Mississippi was open as far as Vicksburg." },
    ],
    confederate: [
      { speaker: 'jemontgomery', text: 'We have coal, General. We can go to Vicksburg.', to: 'mjthompson' },
      { speaker: 'mjthompson', text: 'You have just beaten the United States Navy, Captain. Why would you go to Vicksburg?', to: 'jemontgomery' },
      { speaker: 'jemontgomery', text: 'The captains voted.', to: 'mjthompson' },
      { speaker: 'narrator', text: 'In the real battle only the General Earl Van Dorn got away. Memphis surrendered before noon, and the crowd on the bluff walked home.' },
    ],
  },
};
