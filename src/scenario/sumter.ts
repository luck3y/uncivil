// Fort Sumter, April 12-13, 1861: the tutorial.
//
// The real battle was an artillery duel across Charleston Harbor. Nobody landed
// at the fort and nobody was killed by enemy fire, so the boat party here is
// invented to teach close combat, and the game says so. The harbor is squeezed
// to bring the batteries within range of each other.
//
// Main source: the National Park Service's "Battle of Fort Sumter, April 1861".
//
// Map legend:  .=open ground  f=woods  t=Charleston  o=house  w=harbor  W=fort wall

import type { Scenario } from '../engine/types';

const DOUBLEDAY = 'u_doubleday';
const SEYMOUR = 'u_seymour';
const GUNS = 'u_guns';
const PARTY = 'c_party';
const MOULTRIE = 'c_moultrie';
const CUMMINGS = 'c_cummings';

export const SUMTER: Scenario = {
  id: 'sumter-1861',
  title: 'Fort Sumter',
  date: 'April 12-13, 1861',
  blurb: 'Learn to play as Major Anderson, whose small garrison holds a fort in Charleston Harbor, ringed by Confederate guns.',
  terrainNames: { water: 'Charleston Harbor', town: 'Charleston', fort: 'Fort wall' },
  width: 22,
  height: 15,
  map: [
    'ttt..fwwwwwwwwf..f..f.',
    'tt..fwwwwwwwww..f..f..',
    't..fwwwwwwwwww.o..f.ww',
    '..fwwwwwwwwwwW....wwww',
    '.wwwwwwwwwwwwwwwwwwwww',
    'wwwwwwwwwWWWWWwwwwwwww',
    'fwwwwwwwwW...Wwwwwwwww',
    'f.wwwwwwwW...Wwwwwwwww',
    '..f.WwwwwWWWWWwwwwwwww',
    'f..f.wwwww...wwwwwwwww',
    '.f..wwwwwww.wwwwwwwwww',
    '...f.wwwwwwwwwwwwwwwww',
    'f..f.wwww.W..wwwwwwwww',
    '.f..wwww......fwwwwwww',
    'f..fwwww..f..f..wwwwww',
  ],
  fortSumter: { x: 9, y: 5 },
  labels: [
    { text: 'Charleston', x: 1, y: 1, area: [[0, 0, 2, 2, 't']] },
    { text: 'Fort Moultrie', x: 15.2, y: 3.4, area: [[13, 3, 13, 3]] },
    { text: "Sullivan's Island", x: 18, y: 1.2, area: [[13, 0, 21, 3, '.foW']] },
    { text: 'Fort Sumter', x: 7.6, y: 7, area: [[9, 5, 13, 8]] },
    { text: 'Fort Johnson', x: 3.4, y: 8, area: [[4, 8, 4, 8]] },
    { text: 'James Island', x: 1.5, y: 11, area: [[0, 6, 4, 14, '.fW']] },
    { text: 'Cummings Point', x: 12.4, y: 12.4, area: [[10, 12, 10, 12]] },
    { text: 'Morris Island', x: 11, y: 14, area: [[7, 12, 15, 14, '.fW']] },
  ],
  firstSide: 'union',
  turnLimit: 4,
  turnLimitWinner: 'union',
  routThreshold: { union: 0, confederate: 0 },
  objectives: [],

  units: [
    { id: DOUBLEDAY, side: 'union', type: 'infantry', name: 'Company E', leader: 'Capt. Abner Doubleday', x: 11, y: 6 },
    { id: SEYMOUR, side: 'union', type: 'infantry', name: 'Company H', leader: 'Capt. Truman Seymour', x: 10, y: 7 },
    { id: GUNS, side: 'union', type: 'artillery', name: "Sumter's Guns", leader: '1st Lt. Jefferson C. Davis', x: 10, y: 8 },
    { id: MOULTRIE, side: 'confederate', type: 'artillery', name: 'Fort Moultrie', leader: "Sullivan's Island batteries", x: 13, y: 3 },
    { id: CUMMINGS, side: 'confederate', type: 'artillery', name: 'Iron Battery', leader: 'Cummings Point', x: 10, y: 12 },
    { id: 'c_johnson', side: 'confederate', type: 'artillery', name: 'Fort Johnson', leader: 'Capt. George S. James', x: 4, y: 8 },
  ],
  reinforcements: [
    { turn: 1, side: 'confederate', units: [{ id: PARTY, side: 'confederate', type: 'infantry', name: 'Boat Party', leader: 'Invented for this lesson', x: 11, y: 10, hp: 58 }] },
  ],

  characters: [
    { id: 'anderson', name: 'Robert Anderson', title: 'Maj., commanding Fort Sumter', side: 'union', at: { x: 11, y: 6 } },
    { id: 'doubleday', name: 'Abner Doubleday', title: 'Capt., Company E, 1st U.S. Artillery', side: 'union', units: [DOUBLEDAY] },
    { id: 'seymour', name: 'Truman Seymour', title: 'Capt., Company H, 1st U.S. Artillery', side: 'union', units: [SEYMOUR] },
    { id: 'jcdavis', name: 'Jefferson C. Davis', title: '1st Lt., 1st U.S. Artillery (no relation)', side: 'union', units: [GUNS] },
    { id: 'beauregard', name: 'P. G. T. Beauregard', title: 'Brig. Gen., Confederate forces at Charleston', side: 'confederate', at: { x: 2, y: 1 } },
    { id: 'narrator', name: 'April 1861', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Major Robert Anderson. Your garrison of about 85 soldiers holds Fort Sumter, with food for only a few more days.',
      'This is a guided lesson. You will learn to move, fight at close range and use artillery.',
      'The box at the lower right always says what to do next. Gold outlines on the map show where.',
      'Take your time. Nothing happens until you act, and you cannot lose.',
    ],
    confederate: [],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Charleston Harbor, 4:30 AM, April 12, 1861. A mortar shell from Fort Johnson bursts over Fort Sumter. The Civil War has begun.' },
        { speaker: 'beauregard', text: 'Major Anderson has refused to give up the fort. All batteries, open fire.' },
        { speaker: 'anderson', text: "Keep the men under cover until it's light, gentlemen. Then we will answer them." },
      ],
    },
    {
      id: 'landing',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'narrator', text: 'For practice, a boat party lands at the wharf. This part is invented: in the real battle, nobody landed and nobody fought hand to hand.' },
        { speaker: 'seymour', text: 'Boats at the wharf! They are coming for the gate!', to: 'anderson' },
      ],
    },
  ],

  tutorial: {
    steps: [
      {
        lines: [
          { speaker: 'anderson', text: 'First, moving. Captain Doubleday, take your company to the east wall.', to: 'doubleday' },
          { speaker: 'narrator', text: 'Click a unit to select it. Blue tiles show how far it can go this turn. Click one to move there, then choose Wait to finish.' },
        ],
        hint: 'Click Company E (gold outline), then the gold tile on the east wall. Then choose Wait.',
        task: { unit: DOUBLEDAY, to: { x: 13, y: 7 } },
      },
      {
        lines: [
          { speaker: 'doubleday', text: 'Company E is in place. These walls are good cover.', to: 'anderson' },
          { speaker: 'narrator', text: 'Ground matters. Point at any tile to see its stars in the side panel: each star cuts the damage taken there. Walls, hills and villages give three. Roads give none.' },
        ],
        hint: 'Move Company H to the main gate, on the south wall. Then choose Wait.',
        task: { unit: SEYMOUR, to: { x: 11, y: 8 } },
      },
      {
        lines: [{ speaker: 'narrator', text: 'Each unit can move and act once per turn. When you are done, end your turn and the enemy takes theirs.' }],
        hint: 'Press End Turn (or the E key). If the game warns that your guns can still act, press End Turn again.',
        task: { endTurn: true },
      },
      {
        lines: [
          { speaker: 'seymour', text: "They're at the gate. We have the wall, and they're out in the open!" },
          { speaker: 'narrator', text: 'Infantry and cavalry fight units right next to them. The enemy fires back if it survives, so attack from good cover. Before you confirm, point at the target to see the likely damage in the side panel.' },
        ],
        hint: 'Click Company H, then click it again to stay put. Choose Attack, then click the Boat Party.',
        task: { unit: SEYMOUR, to: { x: 11, y: 8 }, target: PARTY },
      },
      {
        lines: [
          { speaker: 'narrator', text: 'A weakened unit hits less hard, so finish it off before it can recover its footing. Infantry can move and attack in the same turn.' },
          { speaker: 'doubleday', text: "We'll go out and take them in the flank." },
        ],
        hint: 'Move Company E to the gold tile beside the Boat Party, choose Attack, then click the Boat Party.',
        task: { unit: DOUBLEDAY, to: { x: 12, y: 9 }, target: PARTY },
      },
      {
        lines: [
          { speaker: 'jcdavis', text: 'My turn. The guns can reach Cummings Point from here.', to: 'anderson' },
          { speaker: 'narrator', text: 'Artillery fires from 2 or 3 tiles away, or 4 from a hill or fort. Red outlines show its range. The target cannot fire back, but guns cannot hit anything right beside them.' },
        ],
        hint: "Click Sumter's Guns, then click them again to stay put. Choose Attack, then click the Iron Battery to the south.",
        task: { unit: GUNS, to: { x: 10, y: 8 }, target: CUMMINGS },
      },
      {
        lines: [
          { speaker: 'narrator', text: "In the real battle, Doubleday aimed the fort's first shot at this battery. It bounced off the iron." },
          { speaker: 'anderson', text: 'Good shooting. End the turn, and we will see what they send back.' },
        ],
        hint: 'Press End Turn (or the E key).',
        task: { endTurn: true },
      },
      {
        lines: [
          { speaker: 'anderson', text: 'Fort Moultrie is doing the real harm. Lieutenant Davis, shift your guns to the north wall.', to: 'jcdavis' },
          { speaker: 'narrator', text: 'Guns cannot move and fire in the same turn. Plan ahead: move them where the enemy will be next turn, and keep infantry close by, because guns are helpless up close.' },
        ],
        hint: "Move Sumter's Guns to the gold tile on the north wall. Then choose Wait.",
        task: { unit: GUNS, to: { x: 11, y: 5 } },
      },
      {
        lines: [{ speaker: 'jcdavis', text: 'In position. We can open fire as soon as the crews are ready.', to: 'anderson' }],
        hint: 'Press End Turn. Your companies can rest this turn, so press it again if the game warns you.',
        task: { endTurn: true },
      },
      {
        lines: [{ speaker: 'anderson', text: 'Fort Moultrie is in range. Fire!', to: 'jcdavis' }],
        hint: "Click Sumter's Guns, then click them again. Choose Attack, then click Fort Moultrie.",
        task: { unit: GUNS, to: { x: 11, y: 5 }, target: MOULTRIE },
      },
    ],
    enemy: {
      1: [
        { unitId: PARTY, to: { x: 11, y: 9 }, targetId: SEYMOUR },
        { unitId: MOULTRIE, to: { x: 13, y: 3 }, targetId: DOUBLEDAY },
      ],
      2: [{ unitId: CUMMINGS, to: { x: 10, y: 12 }, targetId: GUNS }],
      3: [{ unitId: MOULTRIE, to: { x: 13, y: 3 }, targetId: GUNS }],
    },
  },

  outro: {
    union: [
      { speaker: 'narrator', text: "Sumter held out for 34 hours. Hot shot set the barracks on fire, the flagpole was shot away, and powder ran low. Anderson gave up the fort on April 13." },
      { speaker: 'anderson', text: 'We marched out with colors flying and drums beating.' },
      { speaker: 'narrator', text: 'Nobody was killed in the bombardment. The next day, during a salute to the flag, an accident killed Private Daniel Hough and fatally wounded another man. They were the first soldiers to die.' },
      { speaker: 'narrator', text: 'One last lesson: in most battles you win by taking marked places. Move infantry onto one and choose Capture. It takes two or more turns. You are ready for Bull Run.' },
    ],
    confederate: [],
  },
};
