// Battles for Chattanooga, November 23-25, 1863
//
// One tile is very roughly half a mile; one unit is a brigade or a group of
// batteries, and only about half of the brigades present are shown. North is up:
// Chattanooga is in the northwest in a bend of the Tennessee, Lookout Mountain is
// in the southwest, and Missionary Ridge runs down the east side of the map.
// Bragg's headquarters sits on the crest. Here the Union attacks, and the clock
// is on the Confederate side.
//
// Dialog is dramatized. Willich's "At Hell, I expect" and Granger's "all hell
// can't stop them" are as they were remembered afterwards.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  w=Tennessee River
//              ~=creek  F=ford  B=bridge  s=breastworks  o=Cravens house
//              t=Chattanooga  *=Bragg's headquarters

import type { GameState, Scenario, Side } from '../engine/types';
import { CHATTANOOGA_HISTORY } from './chattanoogaHistory';

const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const CHATTANOOGA: Scenario = {
  id: 'chattanooga-1863',
  title: 'Chattanooga',
  date: 'November 23-25, 1863',
  blurb:
    'For two months a Union army has been starving in Chattanooga, Tennessee, with Gen. Braxton Bragg\'s Confederates looking down on it from the hills. ' +
    'Now Maj. Gen. Ulysses S. Grant is here, and has sent for Maj. Gen. William T. Sherman and Maj. Gen. Joseph Hooker. It is time to break out, straight up a mountain if need be.',
  history: CHATTANOOGA_HISTORY,
  terrainNames: { river: 'Creek', lane: 'Breastworks', objective: "Bragg's headquarters" },
  // the foot of Lookout Mountain, the bluff the town stands on, and the bank between them
  cliffs: [
    { kind: 'rock', area: [0, 10, 5, 10] },
    { kind: 'clay', area: [3, 2, 6, 6] },
    { kind: 'boulders', area: [4, 7, 6, 9] },
  ],
  width: 22,
  height: 15,
  map: [
    'f.fwwwwwwwwww..hf.~f.f',
    'f.wwwwwwwwww...hh.~.f.',
    '.fwwwwf....f...ss.~~f.',
    'fww.tt#########hh##B##',
    'fww.tt=..f...f..hf.~~f',
    'ffw..t==..f..f..h..f~~',
    '.fww...===h..f.fh.f..f',
    'f..ww....=======*===..',
    'fh.www..f...f..hh.=f.f',
    'wwwwww~..f....f.h.=.f.',
    'f~ho.f~..f..f...h.=f.f',
    '.Fhh==F====.f...h.=.f.',
    'fFhhhf~~f.=...f.hf=.f.',
    '.Ffhhf.~.f====.fh.=.ff',
    'f~fhhf.~~f..f======.f.',
  ],
  labels: [
    { text: 'Tennessee River', x: 7, y: 1, area: [[0, 0, 21, 14, 'w']] },
    { text: 'Chattanooga', x: 4, y: 3, area: [[4, 3, 5, 5, 't']] },
    { text: 'Billy Goat Hill', x: 14.6, y: 0, area: [[15, 0, 16, 1, 'h']] },
    { text: 'Tunnel Hill', x: 16, y: 2, area: [[15, 2, 16, 3]] },
    { text: 'Orchard Knob', x: 10, y: 6 },
    { text: 'Missionary Ridge', aka: ['the ridge'], x: 16, y: 5, area: [[15, 3, 16, 13, 'h*']] },
    { text: "Bragg's headquarters", x: 16, y: 7 },
    { text: 'Cravens house', x: 3, y: 10 },
    { text: 'Lookout Mountain', aka: ['the mountain'], x: 3, y: 12, area: [[2, 10, 4, 14, 'ho']] },
    { text: 'Chattanooga Creek', x: 7, y: 12, area: [[6, 9, 8, 14, '~F']] },
    { text: 'Rossville Gap', x: 16, y: 14 },
  ],
  firstSide: 'union',
  turnLimit: 14,
  turnLimitWinner: 'confederate',
  nights: [14],
  routThreshold: { union: 0.3, confederate: 0.15 },
  objectives: [
    { id: 'bragghq', name: "Bragg's headquarters", x: 16, y: 7, owner: 'confederate', capturedBy: 'union' },
    { id: 'cravens', name: 'Cravens house', x: 3, y: 10, owner: 'confederate', capturedBy: 'union' },
  ],
  needsAll: ['union'],

  units: [
    // ---- Union: Thomas's Army of the Cumberland ----
    { id: 'u_beatty', side: 'union', type: 'infantry', name: '3rd Brigade (S. Beatty)', leader: 'Brig. Gen. Samuel Beatty', x: 8, y: 4, hp: 73, order: { kind: 'defend', x: 10, y: 4, radius: 2, untilTurn: 7 } },
    { id: 'u_willich', side: 'union', type: 'infantry', name: '1st Brigade (Willich)', leader: 'Brig. Gen. August Willich', x: 8, y: 5, hp: 81, order: { kind: 'defend', x: 10, y: 5, radius: 2, untilTurn: 7 } },
    { id: 'u_hazen', side: 'union', type: 'infantry', name: '2nd Brigade (Hazen)', leader: 'Brig. Gen. William Hazen', x: 8, y: 6, hp: 81, order: { kind: 'defend', x: 10, y: 6, radius: 2, untilTurn: 7 } },
    { id: 'u_harker', side: 'union', type: 'infantry', name: '3rd Brigade (Harker)', leader: 'Col. Charles Harker', x: 8, y: 7, hp: 81, order: { kind: 'defend', x: 9, y: 7, radius: 2, untilTurn: 7 } },
    { id: 'u_wagner', side: 'union', type: 'infantry', name: '2nd Brigade (Wagner)', leader: 'Brig. Gen. George Wagner', x: 7, y: 6, hp: 81, order: { kind: 'defend', x: 9, y: 8, radius: 2, untilTurn: 7 } },
    { id: 'u_fsherman', side: 'union', type: 'infantry', name: '1st Brigade (F. Sherman)', leader: 'Col. Francis T. Sherman', x: 8, y: 8, hp: 81, order: { kind: 'defend', x: 9, y: 9, radius: 2, untilTurn: 7 } },
    { id: 'u_bridges', side: 'union', type: 'artillery', name: 'Orchard Knob Guns', leader: 'Capt. Lyman Bridges', x: 7, y: 5, hp: 81 },
    { id: 'u_buschbeck', side: 'union', type: 'infantry', name: 'Howard\'s Men (Buschbeck)', leader: 'Col. Adolphus Buschbeck', x: 9, y: 3, hp: 73 },

    // ---- Confederate: in the valley and on Lookout Mountain ----
    { id: 'c_pickets', side: 'confederate', type: 'infantry', name: 'Orchard Knob Pickets', leader: 'Lt. Col. William Butler', x: 10, y: 6, hp: 50, order: { kind: 'defend', x: 15, y: 6, radius: 1 } },
    { id: 'c_walthall', side: 'confederate', type: 'infantry', name: "Walthall's Mississippians", leader: 'Brig. Gen. Edward Walthall', x: 2, y: 11, hp: 88, order: { kind: 'defend', x: 3, y: 11, radius: 1, untilTurn: 7 } },
    { id: 'c_moore', side: 'confederate', type: 'infantry', name: "Moore's Alabamians", leader: 'Brig. Gen. John C. Moore', x: 3, y: 12, hp: 88, order: { kind: 'defend', x: 4, y: 11, radius: 1, untilTurn: 8 } },
    { id: 'c_pettus', side: 'confederate', type: 'infantry', name: "Pettus's Alabamians", leader: 'Brig. Gen. Edmund Pettus', x: 4, y: 13, hp: 100, order: { kind: 'defend', x: 4, y: 12, radius: 1, untilTurn: 8 } },
    // ---- Confederate: on Missionary Ridge, from north to south ----
    { id: 'c_jackson', side: 'confederate', type: 'infantry', name: "Jackson's Brigade", leader: 'Brig. Gen. John K. Jackson', x: 16, y: 4, hp: 100, order: { kind: 'defend', x: 16, y: 4, radius: 1 } },
    { id: 'c_manigault', side: 'confederate', type: 'infantry', name: "Manigault's Brigade", leader: 'Brig. Gen. Arthur Manigault', x: 16, y: 5, hp: 100, order: { kind: 'defend', x: 16, y: 5, radius: 1 } },
    { id: 'c_deas', side: 'confederate', type: 'infantry', name: "Deas's Alabamians", leader: 'Brig. Gen. Zachariah Deas', x: 16, y: 6, hp: 100, order: { kind: 'defend', x: 16, y: 6, radius: 1 } },
    { id: 'c_tyler', side: 'confederate', type: 'infantry', name: "Bate's Brigade (Tyler)", leader: 'Col. R. C. Tyler', x: 16, y: 7, hp: 100, order: { kind: 'defend', x: 16, y: 7, radius: 0 } },
    { id: 'c_finley', side: 'confederate', type: 'infantry', name: "Finley's Floridians", leader: 'Brig. Gen. Jesse Finley', x: 16, y: 8, hp: 100, order: { kind: 'defend', x: 16, y: 8, radius: 1 } },
    { id: 'c_strahl', side: 'confederate', type: 'infantry', name: "Strahl's Tennesseans", leader: 'Brig. Gen. Otho Strahl', x: 16, y: 9, hp: 100, order: { kind: 'defend', x: 16, y: 9, radius: 1 } },
    { id: 'c_stovall', side: 'confederate', type: 'infantry', name: "Stovall's Georgians", leader: 'Brig. Gen. Marcellus Stovall', x: 16, y: 10, hp: 100, order: { kind: 'defend', x: 16, y: 10, radius: 1 } },
    { id: 'c_gibson', side: 'confederate', type: 'infantry', name: "Gibson's Louisianans", leader: 'Col. Randall Gibson', x: 16, y: 11, hp: 100, order: { kind: 'defend', x: 16, y: 11, radius: 2 } },
    { id: 'c_cobb', side: 'confederate', type: 'artillery', name: "Cobb's Guns", leader: 'Capt. Robert Cobb', x: 17, y: 7, order: { kind: 'defend', x: 17, y: 7, radius: 0 } },
    { id: 'c_signal', side: 'confederate', type: 'signal', name: 'Signal Station, Lookout Mountain', leader: 'Signal officers of the army', x: 3, y: 13, hp: 40, order: { kind: 'hold', radius: 0 } },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union', from: 'west',
      units: [
        { id: 'u_turchin', side: 'union', type: 'infantry', name: '1st Brigade (Turchin)', leader: 'Brig. Gen. John Turchin', x: 7, y: 4, hp: 73, order: { kind: 'defend', x: 9, y: 4, radius: 2, untilTurn: 7 } },
        { id: 'u_vanderveer', side: 'union', type: 'infantry', name: '2nd Brigade (Van Derveer)', leader: 'Col. Ferdinand Van Derveer', x: 7, y: 3, hp: 73, order: { kind: 'defend', x: 9, y: 3, radius: 2, untilTurn: 7 } },
        { id: 'u_phelps', side: 'union', type: 'infantry', name: '3rd Brigade (Phelps)', leader: 'Col. Edward Phelps', x: 6, y: 3, hp: 73, order: { kind: 'defend', x: 8, y: 3, radius: 2, untilTurn: 7 } },
        { id: 'u_carlin', side: 'union', type: 'infantry', name: '1st Brigade (Carlin)', leader: 'Brig. Gen. William Carlin', x: 6, y: 4, hp: 73, order: { kind: 'defend', x: 9, y: 10, radius: 2, untilTurn: 7 } },
        { id: 'u_stoughton', side: 'union', type: 'infantry', name: '2nd Brigade (Stoughton)', leader: 'Col. William Stoughton', x: 6, y: 5, hp: 73, order: { kind: 'defend', x: 10, y: 10, radius: 2, untilTurn: 7 } },
      ],
    },
    {
      turn: 3, side: 'union',
      units: [
        { id: 'u_corse', side: 'union', type: 'infantry', name: '2nd Brigade (Corse)', leader: 'Brig. Gen. John Corse', x: 13, y: 0, hp: 81 },
        { id: 'u_lightburn', side: 'union', type: 'infantry', name: '2nd Brigade (Lightburn)', leader: 'Brig. Gen. Joseph Lightburn', x: 14, y: 0, hp: 81 },
        { id: 'u_loomis', side: 'union', type: 'infantry', name: '1st Brigade (Loomis)', leader: 'Col. John Loomis', x: 13, y: 1, hp: 81 },
        { id: 'u_ireland', side: 'union', type: 'infantry', name: "Geary's New Yorkers (Ireland)", leader: 'Col. David Ireland', x: 0, y: 11, hp: 81 },
        { id: 'u_cobham', side: 'union', type: 'infantry', name: "Geary's Pennsylvanians (Cobham)", leader: 'Col. George Cobham', x: 0, y: 12, hp: 73 },
        { id: 'u_whitaker', side: 'union', type: 'infantry', name: '2nd Brigade (Whitaker)', leader: 'Brig. Gen. Walter Whitaker', x: 0, y: 13, hp: 81 },
      ],
    },
    {
      turn: 4, side: 'union',
      units: [
        { id: 'u_matthies', side: 'union', type: 'infantry', name: '3rd Brigade (Matthies)', leader: 'Brig. Gen. Charles Matthies', x: 13, y: 0, hp: 73 },
        { id: 'u_raum', side: 'union', type: 'infantry', name: '2nd Brigade (Raum)', leader: 'Col. Green B. Raum', x: 12, y: 1, hp: 73 },
      ],
    },
    { turn: 5, side: 'union', units: [{ id: 'u_callender', side: 'union', type: 'artillery', name: "Sherman's Guns", leader: 'Lt. Francis De Gress', x: 13, y: 0, hp: 81 }] },
    { turn: 7, side: 'union', units: [{ id: 'u_woods', side: 'union', type: 'infantry', name: "Osterhaus's 1st Brigade (Woods)", leader: 'Brig. Gen. Charles Woods', x: 4, y: 10, hp: 81 }] },
    { turn: 8, side: 'union', units: [{ id: 'u_williamson', side: 'union', type: 'infantry', name: "Osterhaus's 2nd Brigade (Williamson)", leader: 'Col. James Williamson', x: 4, y: 10, hp: 81 }] },
    {
      turn: 2, side: 'confederate', from: 'east',
      units: [
        { id: 'c_smith', side: 'confederate', type: 'infantry', name: 'Texas Brigade (Smith)', leader: 'Brig. Gen. James A. Smith', x: 18, y: 3, hp: 100, order: { kind: 'defend', x: 16, y: 2, radius: 1 } },
        { id: 'c_swett', side: 'confederate', type: 'artillery', name: "Cleburne's Guns (Swett)", leader: 'Lt. Harvey Shannon', x: 17, y: 3, order: { kind: 'defend', x: 17, y: 2, radius: 1 } },
        { id: 'c_govan', side: 'confederate', type: 'infantry', name: "Govan's Arkansans", leader: 'Col. Daniel Govan', x: 17, y: 4, hp: 100, order: { kind: 'defend', x: 15, y: 2, radius: 1 } },
      ],
    },
    { turn: 3, side: 'confederate', units: [{ id: 'c_lowrey', side: 'confederate', type: 'infantry', name: "Lowrey's Brigade", leader: 'Brig. Gen. Mark Lowrey', x: 18, y: 3, hp: 100, order: { kind: 'defend', x: 17, y: 1, radius: 1 } }] },
    { turn: 6, side: 'confederate', units: [{ id: 'c_maney', side: 'confederate', type: 'infantry', name: "Maney's Tennesseans", leader: 'Brig. Gen. George Maney', x: 18, y: 4, hp: 100, order: { kind: 'defend', x: 16, y: 3, radius: 1 } }] },
    { turn: 7, side: 'confederate', units: [{ id: 'c_holtzclaw', side: 'confederate', type: 'infantry', name: "Clayton's Brigade (Holtzclaw)", leader: 'Col. James Holtzclaw', x: 16, y: 12, hp: 100, order: { kind: 'defend', x: 16, y: 13, radius: 1 } }] },
    { turn: 8, side: 'confederate', units: [{ id: 'c_cumming', side: 'confederate', type: 'infantry', name: "Cumming's Georgians", leader: 'Brig. Gen. Alfred Cumming', x: 18, y: 6, hp: 100, order: { kind: 'defend', x: 17, y: 4, radius: 2 } }] },
    { turn: 6, side: 'union', units: [{ id: 'u_pioneers', side: 'union', type: 'engineer', name: 'Hooker\'s Pioneers', leader: 'Details from three divisions', x: 4, y: 9, hp: 50 }] },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Maj. Gen., commanding in the West', side: 'union', at: { x: 9, y: 6 } },
    { id: 'thomas', name: 'George H. Thomas', title: 'Maj. Gen., Army of the Cumberland', side: 'union', units: ['u_turchin', 'u_vanderveer', 'u_phelps', 'u_carlin', 'u_stoughton', 'u_bridges'] },
    { id: 'sherman', name: 'William T. Sherman', title: 'Maj. Gen., Army of the Tennessee', side: 'union', units: ['u_corse', 'u_lightburn', 'u_loomis', 'u_matthies', 'u_raum', 'u_callender', 'u_buschbeck'] },
    { id: 'hooker', name: 'Joseph Hooker', title: 'Maj. Gen., sent from the East', side: 'union', units: ['u_ireland', 'u_cobham', 'u_whitaker', 'u_woods', 'u_williamson'] },
    { id: 'granger', name: 'Gordon Granger', title: 'Maj. Gen., Fourth Corps', side: 'union', units: ['u_beatty', 'u_willich', 'u_hazen'] },
    { id: 'sheridan', name: 'Philip Sheridan', title: 'Maj. Gen., division commander', side: 'union', units: ['u_harker', 'u_wagner', 'u_fsherman'] },
    { id: 'bragg', name: 'Braxton Bragg', title: 'Gen., Army of Tennessee', side: 'confederate', units: ['c_cobb', 'c_pickets', 'c_walthall', 'c_moore', 'c_pettus'] },
    { id: 'hardee', name: 'William J. Hardee', title: 'Lt. Gen., right wing', side: 'confederate', units: ['c_jackson', 'c_maney', 'c_cumming'] },
    { id: 'cleburne', name: 'Patrick Cleburne', title: 'Maj. Gen., division commander', side: 'confederate', units: ['c_smith', 'c_govan', 'c_lowrey', 'c_swett'] },
    { id: 'breckinridge', name: 'John C. Breckinridge', title: 'Maj. Gen., left wing', side: 'confederate', units: ['c_manigault', 'c_deas', 'c_tyler', 'c_finley', 'c_strahl', 'c_stovall', 'c_gibson', 'c_holtzclaw'] },
    { id: 'geary', name: 'John W. Geary', title: 'Commanding 2nd Division, XII Corps', side: 'union', units: ['u_cobham', 'u_ireland'] },
    { id: 'blair', name: 'Frank P. Blair Jr.', title: 'Commanding XV Corps', side: 'union', units: ['u_lightburn', 'u_callender', 'u_corse', 'u_loomis'] },
    { id: 'bate', name: 'William B. Bate', title: 'Commanding Bate\'s Division', side: 'confederate', units: ['c_tyler', 'c_finley', 'c_cobb'] },
    { id: 'narrator', name: 'November 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Ulysses S. Grant. Your army comes out of Chattanooga, on the left of the map, and must attack the Confederates on the hills around it.",
      'Maj. Gen. George Thomas is in the middle, facing Missionary Ridge, the long hill on the right. More of his men arrive on turn 2.',
      'From turn 3, Maj. Gen. William T. Sherman arrives at the top, and Maj. Gen. Joseph Hooker at the bottom left, by Lookout Mountain. Attack in all three places, and the enemy cannot be strong in any.',
      "VICTORY: If you capture and hold both Gen. Braxton Bragg's headquarters on Missionary Ridge and the Cravens house on Lookout Mountain, or if you reduce the Confederate army below 15% of its strength, then you have won.",
      'DEFEAT: If you fail to win within 14 turns, or if your army falls below 30% of its strength, then you will lose.',
    ],
    confederate: [
      "You are Gen. Braxton Bragg. Most of your army is on top of Missionary Ridge, the long hill on the right of the map. The enemy has to come up to you.",
      'Maj. Gen. Patrick Cleburne arrives at the top right on turn 2. He must hold Tunnel Hill, the upper end of the ridge, against Maj. Gen. William T. Sherman.',
      'You have few men on Lookout Mountain, at the bottom left. The enemy must capture the Cravens house there as well as your headquarters on the ridge, so make Maj. Gen. Joseph Hooker pay for it.',
      "VICTORY: If you still hold either your headquarters or the Cravens house after 14 turns, or if you reduce the Union army below 30% of its strength, then you have won.",
      'DEFEAT: If you lose both of them and win neither back on your next turn, or if your army falls below 15% of its strength, then you will lose.',
      'Your line is long and thin, with few men to spare behind it.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is November 23, 1863, outside Chattanooga. General Bragg\'s Confederates watch thousands of Union soldiers form up in perfect lines, and think it is a parade.' },
        { speaker: 'grant', text: 'General Thomas, find out whether the Confederates are still on Missionary Ridge.', from: { x: 6, y: 5 } },
        { speaker: 'thomas', text: 'General Granger, capture that little hill in front of the ridge, Orchard Knob.', to: 'granger' },
        { speaker: 'breckinridge', text: 'What a fine parade the Yankees are having, gentlemen. Wait. They are not stopping!' },
      ],
    },
    {
      id: 'above_clouds',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'hooker', text: 'General Grant told me only to worry the Confederates on Lookout Mountain. I mean to capture it.' },
        { speaker: 'narrator', text: 'Fog hides Lookout Mountain. Down in the valley men see only flashes above the mist. It will be called the Battle Above the Clouds.' },
      ],
    },
    {
      id: 'wrong_hill',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'sherman', text: 'My men have the north end of Missionary Ridge, and hardly lost a man.', places: ['Billy Goat Hill'] },
        { speaker: 'narrator', text: 'He does not have it. His map was wrong. This is another hill. There is a deep ravine in front of him, and General Cleburne\'s Confederates are on the other side of it.' },
        { speaker: 'sherman', text: 'Then whose hill is that over there?', places: ['Tunnel Hill'] },
      ],
    },
    {
      id: 'eclipse',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'narrator', text: 'In the night the moon goes dark in an eclipse. Soldiers on both sides call it a bad sign, each for the other army.' },
        { speaker: 'hardee', text: 'Our line on Missionary Ridge is too thin, General Bragg. We should fall back to Georgia while we can.', to: 'bragg' },
        { speaker: 'breckinridge', text: 'If we cannot fight on top of this ridge, General Hardee, we cannot fight anywhere.' },
        { speaker: 'bragg', text: 'We stay on Missionary Ridge.' },
      ],
    },
    {
      id: 'tunnel_hill',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'cleburne', text: "There are four thousand of us on Tunnel Hill, and General Sherman's whole army is coming up it. If you run out of cartridges, boys, roll rocks on them.", places: ['Tunnel Hill'] },
      ],
    },
    {
      id: 'grant_waits',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11,
      lines: [
        { speaker: 'grant', text: 'General Sherman is having a hard time at the north end of the ridge, General Thomas. We ought to help him.' },
        { speaker: 'thomas', text: 'I would rather wait until General Hooker comes at them from the south, General Grant.' },
        { speaker: 'grant', text: 'Order your men to capture the trenches at the foot of Missionary Ridge. Only those trenches.' },
      ],
    },
    {
      id: 'up_the_ridge',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12,
      lines: [
        { speaker: 'narrator', text: 'Six cannon fire the signal. In the real battle General Thomas\'s men captured the trenches, and could not stay there under fire from the top. So, without any order, they went up.' },
        { speaker: 'grant', text: 'General Thomas, who ordered those men up the ridge?' },
        { speaker: 'thomas', text: 'I do not know, General Grant. I did not.' },
        { speaker: 'granger', text: "When those fellows get started, all hell can't stop them.", to: 'grant' },
        { speaker: 'sheridan', text: "Here's to you, General Bragg! Forward! Remember Chickamauga!", to: 'bragg' },
      ],
    },
    {
      id: 'bragg_shocked',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 12,
      lines: [
        { speaker: 'bragg', text: 'Here is your commander! Stand and fight, men! Stand!' },
        { speaker: 'narrator', text: 'In the real battle nobody listened to him. The Confederate cannon on top of Missionary Ridge could not point down steeply enough to hit the men who were climbing it.' },
      ],
    },
    {
      id: 'lookout_won',
      trigger: 'afterAction',
      when: (s) => s.objectives.some((o) => o.id === 'cravens' && o.owner === 'union'),
      lines: [
        { speaker: 'hooker', text: 'Lookout Mountain is ours! Send a flag up to the top, where everybody can see it.' },
      ],
    },
    {
      id: 'hq_taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture' && ctx.unit?.x === 16,
      lines: [
        { speaker: 'sheridan', text: 'We have captured General Bragg\'s headquarters, on top of Missionary Ridge! Turn those cannon around!' },
        { speaker: 'bragg', text: 'The Yankees are at my own front door. My horse. Quickly.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.55,
      lines: [
        { speaker: 'sherman', text: 'The Confederates roll shells down Tunnel Hill at us with lighted fuses, General Grant. We have lost nearly half of the army.', places: ['Tunnel Hill'] },
        { speaker: 'grant', text: 'Keep at it, General Sherman. General Bragg cannot be strong everywhere.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'hardee', text: 'There is nothing left behind our line, General Bragg. Nothing.', to: 'bragg' },
        { speaker: 'cleburne', text: 'My division will hold its end of the line.' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'You beat General Bragg at Chickamauga, so the army in Chattanooga is stronger: Colonel Friedrich Hecker\'s brigade joins the attack from the start.',
      unit: { id: 'u_hecker', side: 'union', type: 'infantry', name: "Schurz's Brigade (Hecker)", leader: 'Col. Friedrich Hecker', x: 8, y: 3, hp: 90, order: { kind: 'defend', x: 10, y: 7, radius: 2, untilTurn: 7 } },
    },
    confederate: {
      text: 'After your win at Chickamauga, General Bragg keeps more men here: General Bushrod Johnson\'s brigade does not leave for Knoxville with General Longstreet.',
      unit: { id: 'c_bjohnson', side: 'confederate', type: 'infantry', name: "Johnson's Tennesseans (Fulton)", leader: 'Col. John Fulton', x: 17, y: 8, hp: 100, order: { kind: 'defend', x: 17, y: 8, radius: 1 } },
    },
  },

  outro: {
    union: [
      { speaker: 'sheridan', text: 'Over the top, and down the other side after them!', to: '', places: ['Missionary Ridge'] },
      { speaker: 'grant', text: 'I never saw anything like it. Chattanooga is free, and the way into Georgia is open.', to: '' },
      { speaker: 'narrator', text: 'In the real battle Missionary Ridge was stormed by soldiers who had only been told to capture the bottom of it. General Bragg resigned, General Grant was soon given command of all the armies, and the road to Atlanta lay open.' },
    ],
    confederate: [
      { speaker: 'bragg', text: 'The Yankees have failed. They are going back into Chattanooga to starve.' },
      { speaker: 'cleburne', text: "They will try again, General Bragg. That is General Grant down there." },
      { speaker: 'narrator', text: 'In the real battle General Thomas\'s men went up Missionary Ridge without orders, and the Confederate army ran. General Bragg resigned a few days later.' },
    ],
  },
};
