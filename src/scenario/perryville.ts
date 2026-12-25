// Battle of Perryville, October 8, 1862
//
// One tile is very roughly 300 yards. North is up. After a long drought the Chaplin
// River (right) and Doctor's Creek (middle) are mostly dry, and can be crossed almost
// anywhere. McCook's corps is on the ridges in the north. Gilbert's corps is on the
// Springfield Pike in the south, only a mile or two away, and does not hear a thing.
// Crittenden's corps, farther south still, never fired a shot, and is left out.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields and corn  ==road  f=woods  h=hill  ~=pools in the river
//              F=dry riverbed  B=bridge  o=house  *=Dixville Crossroads and Perryville

import type { GameState, Scenario, Side } from '../engine/types';
import { PERRYVILLE_HISTORY } from './perryvilleHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const PERRYVILLE: Scenario = {
  id: 'perryville-1862',
  title: 'Perryville',
  date: 'October 8, 1862',
  blurb:
    'Kentucky has had no rain for months. Two thirsty armies stumble into each other over a few green pools in a dry riverbed. Braxton Bragg thinks that he has met a small part of the Union army, and attacks it with everything he has. ' +
    'It is the whole Union army. But most of it has not noticed that there is a battle.',
  history: PERRYVILLE_HISTORY,
  terrainNames: { river: 'Chaplin River', ford: 'Dry riverbed', hill: 'Ridge', road: 'Road', bridge: 'Bridge' },
  width: 22,
  height: 15,
  map: [
    '.f..f....f.=.f..~..f..',
    '..f....f...=..f.F....f',
    'f....h...h.=.h.fF..f..',
    '..f.========.h..F.f...',
    '.f..=..f..h.f..fFf...f',
    '....*======..f..~F.f..',
    '.f.f=...h.======.F...f',
    'f...=..f.h.f..FBF~.f..',
    '..f.=.h..f.h.FF=.F..f.',
    '.f..=...f.h.FF.=.F....',
    'f...=.f...hhF..=.F..f.',
    '============B====B*===',
    '..f...f..f.hF..f.F.o..',
    '.f..f...f..~F.f..~..f.',
    'f....f...f.~..f..~f...',
  ],
  labels: [
    { text: 'Open Knob', aka: ['that knob', 'the knob', 'this knob'], x: 13, y: 2.6, area: [[13, 2, 13, 3]] },
    { text: 'Dixville Crossroads', aka: ['the crossroads', 'crossroads'], x: 4, y: 5.6, area: [[4, 5, 4, 5]] },
    { text: 'Benton Road', x: 7, y: 3, area: [[4, 3, 11, 3]] },
    { text: 'Mackville Road', x: 12.5, y: 6, area: [[5, 5, 10, 5], [10, 6, 15, 6], [15, 7, 15, 11]] },
    { text: "Squire Bottom's farm", aka: ['the barn', 'that barn'], x: 13, y: 5.3, area: [[13, 5, 13, 5]] },
    { text: 'Peters Hill', x: 10.5, y: 10.6, area: [[10, 9, 11, 10, 'h']] },
    { text: 'Springfield Pike', x: 5, y: 11.6, area: [[0, 11, 11, 11]] },
    { text: 'Chaplin River', aka: ['the river'], x: 17, y: 9, area: [[16, 0, 18, 14, '~FB']] },
    { text: "Doctor's Creek", aka: ['the creek'], x: 12.5, y: 9.3, area: [[11, 7, 15, 14, '~FB']] },
    { text: 'Perryville', x: 18.5, y: 10.6, area: [[18, 11, 19, 12, '*o']] },
  ],
  firstSide: 'confederate',
  turnLimit: 14,
  turnLimitWinner: 'union',
  nights: [13, 14],
  routThreshold: { union: 0.2, confederate: 0.2 },
  noRoutWhileWaiting: ['union'],
  objectives: [
    { id: 'crossroads', name: 'Dixville Crossroads', x: 4, y: 5, owner: 'union', capturedBy: 'confederate' },
    { id: 'perryville', name: 'Perryville', x: 18, y: 11, owner: 'confederate', capturedBy: 'union' },
  ],

  units: [
    // ---- Union: McCook's I Corps ----
    { id: 'u_terrill', side: 'union', type: 'infantry', name: "Jackson's 33rd Brigade (Terrill)", leader: 'Brig. Gen. William Terrill', x: 13, y: 3, order: { kind: 'defend', x: 13, y: 3, radius: 1 } },
    { id: 'u_parsons', side: 'union', type: 'artillery', name: "Parsons's Battery", leader: 'Lt. Charles Parsons', x: 13, y: 2, order: { kind: 'defend', x: 13, y: 2, radius: 0 } },
    { id: 'u_starkweather', side: 'union', type: 'infantry', name: "Rousseau's 28th Brigade (Starkweather)", leader: 'Col. John Starkweather', x: 9, y: 2, order: { kind: 'defend', x: 7, y: 4, radius: 1 } },
    { id: 'u_bush', side: 'union', type: 'artillery', name: "Starkweather's Guns (Bush)", leader: 'Capt. Asahel Bush', x: 9, y: 3, order: { kind: 'defend', x: 6, y: 4, radius: 1 } },
    { id: 'u_webster', side: 'union', type: 'infantry', name: "Jackson's 34th Brigade (Webster)", leader: 'Col. George Webster', x: 11, y: 4, order: { kind: 'defend', x: 8, y: 4, radius: 1 } },
    { id: 'u_harrisbat', side: 'union', type: 'artillery', name: '19th Indiana Battery (Harris)', leader: 'Capt. Samuel Harris', x: 10, y: 4, order: { kind: 'defend', x: 6, y: 5, radius: 1 } },
    { id: 'u_harris', side: 'union', type: 'infantry', name: "Rousseau's 9th Brigade (Harris)", leader: 'Col. Leonard Harris', x: 12, y: 5, order: { kind: 'defend', x: 7, y: 5, radius: 1 } },
    { id: 'u_lytle', side: 'union', type: 'infantry', name: "Rousseau's 17th Brigade (Lytle)", leader: 'Col. William Lytle', x: 13, y: 6, order: { kind: 'defend', x: 8, y: 6, radius: 1 } },
    { id: 'u_loomis', side: 'union', type: 'artillery', name: "Loomis's Battery", leader: 'Capt. Cyrus Loomis', x: 10, y: 6, order: { kind: 'defend', x: 6, y: 6, radius: 1 } },
    // ---- Union: Gilbert's III Corps, on the Springfield Pike ----
    { id: 'u_dmccook', side: 'union', type: 'infantry', name: "Sheridan's 36th Brigade (D. McCook)", leader: 'Col. Daniel McCook', x: 11, y: 10, order: { kind: 'defend', x: 11, y: 10, radius: 1 } },
    { id: 'u_greusel', side: 'union', type: 'infantry', name: "Sheridan's 37th Brigade (Greusel)", leader: 'Col. Nicholas Greusel', x: 10, y: 10, order: { kind: 'defend', x: 10, y: 10, radius: 1 } },
    { id: 'u_laiboldt', side: 'union', type: 'infantry', name: "Sheridan's 35th Brigade (Laiboldt)", leader: 'Lt. Col. Bernard Laiboldt', x: 10, y: 11, order: { kind: 'defend', x: 10, y: 11, radius: 1, untilTurn: 10 } },
    { id: 'u_hescock', side: 'union', type: 'artillery', name: "Sheridan's Guns (Hescock)", leader: 'Capt. Henry Hescock', x: 10, y: 9, order: { kind: 'defend', x: 10, y: 9, radius: 1 } },
    { id: 'u_gay', side: 'union', type: 'cavalry', name: "Gay's Cavalry", leader: 'Capt. Ebenezer Gay', x: 8, y: 13, hp: 70, order: { kind: 'hold', radius: 1, untilTurn: 9 } },

    // ---- Confederate: Cheatham's division, across the river in the north ----
    { id: 'c_donelson', side: 'confederate', type: 'infantry', name: "Cheatham's 1st Brigade (Donelson)", leader: 'Brig. Gen. Daniel Donelson', x: 17, y: 3, hp: 96 },
    { id: 'c_maney', side: 'confederate', type: 'infantry', name: "Cheatham's 3rd Brigade (Maney)", leader: 'Brig. Gen. George Maney', x: 17, y: 2, hp: 96 },
    { id: 'c_stewart', side: 'confederate', type: 'infantry', name: "Cheatham's 2nd Brigade (Stewart)", leader: 'Brig. Gen. Alexander P. Stewart', x: 18, y: 2, hp: 96 },
    { id: 'c_wharton', side: 'confederate', type: 'cavalry', name: "Wharton's Cavalry", leader: 'Col. John Wharton', x: 17, y: 0, hp: 96 },
    { id: 'c_carnes', side: 'confederate', type: 'artillery', name: "Cheatham's Guns (Carnes)", leader: 'Capt. William Carnes', x: 18, y: 3, hp: 96 },
    // ---- Confederate: the center ----
    { id: 'c_jones', side: 'confederate', type: 'infantry', name: "Anderson's 4th Brigade (Jones)", leader: 'Col. Thomas Jones', x: 18, y: 5, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 2 } },
    { id: 'c_brown', side: 'confederate', type: 'infantry', name: "Anderson's 1st Brigade (Brown)", leader: 'Brig. Gen. John C. Brown', x: 19, y: 5, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 3 } },
    { id: 'c_wood', side: 'confederate', type: 'infantry', name: "Buckner's 4th Brigade (Wood)", leader: 'Brig. Gen. Sterling Wood', x: 18, y: 6, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 4 } },
    { id: 'c_lumsden', side: 'confederate', type: 'artillery', name: "Lumsden's Battery", leader: 'Capt. Charles Lumsden', x: 18, y: 4, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 2 } },
    // ---- Confederate: Buckner and Anderson, opposite Squire Bottom's farm ----
    { id: 'c_johnson', side: 'confederate', type: 'infantry', name: "Buckner's 3rd Brigade (Johnson)", leader: 'Brig. Gen. Bushrod Johnson', x: 18, y: 8, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 2 } },
    { id: 'c_cleburne', side: 'confederate', type: 'infantry', name: "Buckner's 2nd Brigade (Cleburne)", leader: 'Brig. Gen. Patrick Cleburne', x: 18, y: 9, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 3 } },
    { id: 'c_adams', side: 'confederate', type: 'infantry', name: "Anderson's 2nd Brigade (Adams)", leader: 'Brig. Gen. Daniel Adams', x: 16, y: 9, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 2 } },
    { id: 'c_slocomb', side: 'confederate', type: 'artillery', name: 'Washington Artillery (Slocomb)', leader: 'Capt. Cuthbert Slocomb', x: 16, y: 10, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 2 } },
    { id: 'c_liddell', side: 'confederate', type: 'infantry', name: "Buckner's 1st Brigade (Liddell)", leader: 'Brig. Gen. St. John Liddell', x: 19, y: 8, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 6 } },
    // ---- Confederate: in front of the town ----
    { id: 'c_powel', side: 'confederate', type: 'infantry', name: "Anderson's 3rd Brigade (Powel)", leader: 'Col. Samuel Powel', x: 15, y: 12, hp: 96, order: { kind: 'defend', x: 15, y: 11, radius: 1, untilTurn: 6 } },
    { id: 'c_wheeler', side: 'confederate', type: 'cavalry', name: "Wheeler's Cavalry", leader: 'Col. Joseph Wheeler', x: 16, y: 13, hp: 96, order: { kind: 'defend', x: 17, y: 12, radius: 1 } },
    { id: 'u_signal', side: 'union', type: 'signal', name: 'Signal Station', leader: 'Capt. Jesse Merrill', x: 11, y: 8, hp: 40, order: { kind: 'hold', radius: 0 } },
  ],

  reinforcements: [
    {
      turn: 8, side: 'union',
      units: [
        { id: 'u_gooding', side: 'union', type: 'infantry', name: "Mitchell's 30th Brigade (Gooding)", leader: 'Col. Michael Gooding', x: 0, y: 11 },
        { id: 'u_carlin', side: 'union', type: 'infantry', name: "Mitchell's 31st Brigade (Carlin)", leader: 'Col. William Carlin', x: 0, y: 12 },
        { id: 'u_pinney', side: 'union', type: 'artillery', name: '5th Wisconsin Battery (Pinney)', leader: 'Capt. Oscar Pinney', x: 0, y: 10 },
      ],
    },
    {
      turn: 10, side: 'union',
      units: [
        { id: 'u_steedman', side: 'union', type: 'infantry', name: "Schoepf's 3rd Brigade (Steedman)", leader: 'Brig. Gen. James Steedman', x: 0, y: 5 },
      ],
    },
  ],

  characters: [
    { id: 'buell', name: 'Don Carlos Buell', title: 'Maj. Gen., Army of the Ohio', side: 'union', at: { x: -1, y: 11 } },
    { id: 'mccook', name: 'Alexander McCook', title: 'Maj. Gen., I Corps', side: 'union', units: ['u_harris', 'u_lytle', 'u_starkweather', 'u_webster', 'u_terrill'] },
    { id: 'sheridan', name: 'Philip Sheridan', title: 'Brig. Gen., III Corps', side: 'union', units: ['u_dmccook', 'u_greusel', 'u_laiboldt', 'u_hescock'] },
    { id: 'starkweather', name: 'John Starkweather', title: 'Col., I Corps', side: 'union', units: ['u_starkweather', 'u_bush'] },
    { id: 'bragg', name: 'Braxton Bragg', title: 'Gen., Army of the Mississippi', side: 'confederate', at: { x: 20, y: 10 } },
    { id: 'polk', name: 'Leonidas Polk', title: 'Maj. Gen., right wing', side: 'confederate', at: { x: 19, y: 3 } },
    { id: 'cheatham', name: 'Benjamin Cheatham', title: 'Maj. Gen., right wing', side: 'confederate', units: ['c_maney', 'c_donelson', 'c_stewart', 'c_carnes'] },
    { id: 'cleburne', name: 'Patrick Cleburne', title: 'Brig. Gen., left wing', side: 'confederate', units: ['c_cleburne'] },
    { id: 'rousseau', name: 'Lovell H. Rousseau', title: 'Commanding Rousseau\'s Division', side: 'union', units: ['u_starkweather', 'u_harris', 'u_lytle', 'u_bush', 'u_loomis'] },
    { id: 'gilbert', name: 'Charles C. Gilbert', title: 'Commanding III Corps', side: 'union', units: ['u_gay', 'u_dmccook', 'u_greusel', 'u_laiboldt', 'u_hescock', 'u_gooding', 'u_carlin', 'u_pinney', 'u_steedman'] },
    { id: 'mitchell', name: 'Robert B. Mitchell', title: 'Commanding Mitchell\'s Division', side: 'union', units: ['u_gooding', 'u_carlin', 'u_pinney'] },
    { id: 'bjohnson', name: 'Bushrod R. Johnson', title: 'Brig. Gen., Buckner\'s 3rd Brigade (Johnson)', side: 'confederate', units: ['c_johnson'] },
    { id: 'narrator', name: 'October 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command McCook's corps, and as much of the Union army as you can wake up.",
      'Nearly the whole Confederate army is about to come over the dry river at you. Your left is on the Open Knob. Most of the men there have had a rifle for three weeks.',
      'Do not let them reach Dixville Crossroads. Fall back from one ridge to the next if you have to.',
      "Sheridan is on Peters Hill with orders not to start anything. On turns 8 and 10 help comes, when General Buell has finished his dinner.",
      'VICTORY: Hold Dixville Crossroads for 14 turns, capture Perryville with infantry (it takes two or more turns), or break the Confederate army (reduce it below 20% strength).',
      'DEFEAT: Lose Dixville Crossroads, or fall below 20% strength after turn 10.',
    ],
    confederate: [
      "You command Bragg's army. He believes that these are only a few Yankees.",
      'Roll up their left. Cheatham goes first in the north, and then the rest of the line, one brigade after another.',
      'Dixville Crossroads is the only way out for McCook. Take it, and his whole corps is cut off.',
      'Be quick. There are some campfires in the southwest that nobody has counted.',
      'VICTORY: Capture Dixville Crossroads with infantry (it takes two or more turns), or break the Union army (reduce it below 20% strength after turn 10).',
      'DEFEAT: Lose Perryville, fail to win within 14 turns, or fall below 20% strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'In the dark this morning two regiments shot at each other over a pool of water. It was green, and there were dead mules in it. They all wanted a drink.' },
        { speaker: 'bragg', text: 'I hear no guns, General. I ordered an attack at daylight.', to: 'polk' },
        { speaker: 'polk', text: 'I held a council, sir, and we decided on the defensive-offensive.', to: 'bragg' },
        { speaker: 'bragg', text: 'The what?', to: 'polk' },
        { speaker: 'cheatham', text: 'We are ready, General. Give them hell, boys!' },
        { speaker: 'polk', text: 'I am a bishop. Give them what General Cheatham says, boys!', to: 'cheatham' },
      ],
    },
    {
      id: 'dust',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'mccook', text: 'Look at that dust. They are retreating. Form up, we shall go down to the river and get some water.', places: ['Chaplin River'] },
        { speaker: 'starkweather', text: 'The dust is coming this way, General.', to: 'mccook' },
      ],
    },
    {
      id: 'knob',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3 && !!unit(s, 'c_maney'),
      lines: [
        { speaker: 'cheatham', text: 'There are eight guns on that knob, and Donelson has walked right in front of them. Maney, go through the woods and shut them up.', places: ['Open Knob'] },
      ],
    },
    {
      id: 'dinner',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'narrator', text: 'Two miles from the battle, the commander of the Union army is having dinner. The wind and the hills swallow the sound. He hears a few cannon.' },
        { speaker: 'buell', text: 'Somebody is wasting powder. Tell Sheridan to stop it.' },
        { speaker: 'sheridan', text: 'It is not me, General. Not yet.', to: 'buell', places: ['Peters Hill'] },
      ],
    },
    {
      id: 'barn',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6 && !!unit(s, 'c_cleburne'),
      lines: [
        { speaker: 'cleburne', text: 'Who is shooting at us from behind?' },
        { speaker: 'narrator', text: "Cleburne's men are wearing new trousers, which they captured in August. The trousers are blue. Their own cannon have noticed." },
        { speaker: 'cleburne', text: 'Wave something grey at them! And then up that hill!', places: ["Squire Bottom's farm"] },
      ],
    },
    {
      id: 'buell_wakes',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'mccook', text: 'General, my corps has been fighting the whole rebel army for three hours. I need every man you have!', to: 'buell' },
        { speaker: 'buell', text: 'What battle?', to: 'mccook' },
        { speaker: 'buell', text: "Good Lord. Send him two brigades. And tell the others... no. First two brigades.", to: 'mccook' },
      ],
    },
    {
      id: 'starkweather_hill',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && !!unit(s, 'u_starkweather') && unit(s, 'u_starkweather')!.hp <= 60,
      lines: [
        { speaker: 'starkweather', text: 'Get the guns back to the next ridge! By hand, if the horses are dead. Nobody goes farther than that wall!' },
      ],
    },
    {
      id: 'bishop',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 12,
      lines: [
        { speaker: 'polk', text: 'Colonel, why are you shooting at your friends? Who are you?' },
        { speaker: 'narrator', text: '"I am the colonel of the 87th Indiana", says the colonel. "And who are you, sir?" It is almost dark, and the general wears a dark coat.' },
        { speaker: 'polk', text: 'I will soon show you who I am! Cease firing at once!' },
        { speaker: 'narrator', text: 'He shakes his fist in the colonel\'s face, and rides off slowly. He says later that he felt a little creeping in his back.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'mccook', text: 'I have lost a third of my corps, and sixty thousand men are standing over there with their hands in their pockets.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        // made up; anybody else on that side may say the like in another battle (remarks.ts)
        { speaker: 'cheatham', text: 'For a few Yankees, these are a great many Yankees.', to: 'bragg' },
        { speaker: 'bragg', text: 'Somebody has given me wrong information. Somebody always does.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because Corinth was held, Van Dorn is not coming to join Bragg, and that has put some life into the generals: one brigade of Gilbert's corps is already marching to McCook.",
      unit: { id: 'u_fry', side: 'union', type: 'infantry', name: "Schoepf's 2nd Brigade (Fry)", leader: 'Brig. Gen. Speed Fry', x: 5, y: 8, hp: 50, order: { kind: 'defend', x: 6, y: 5, radius: 1 } },
    },
    confederate: {
      text: "Because Corinth has been taken, the railroad runs again: Turner's Mississippi battery has fresh horses, and goes up the knob with Maney.",
      unit: { id: 'c_turner', side: 'confederate', type: 'artillery', name: "Turner's Battery", leader: 'Lt. William Turner', x: 17, y: 1, hp: 96 },
    },
  },

  outro: {
    union: [
      { speaker: 'buell', text: 'I am told that there was a battle here today.', to: 'mccook' },
      { speaker: 'mccook', text: 'You are well informed, General.', to: 'buell' },
      { speaker: 'sheridan', text: 'They are gone, sir. Kentucky is ours. Shall we go after them?', to: 'buell' },
      { speaker: 'buell', text: 'Let us not be hasty.', to: 'sheridan' },
    ],
    confederate: [
      { speaker: 'bragg', text: 'A complete victory! And those are the campfires of... how many are there?', places: ['Dixville Crossroads'] },
      { speaker: 'polk', text: 'We stopped counting at fifty thousand men, sir.', to: 'bragg' },
      { speaker: 'cheatham', text: 'A whole corps of them is on our side of the crossroads. I would not give it back.', to: 'bragg' },
    ],
  },
};
