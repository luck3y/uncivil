// Battle of Chancellorsville, May 2-3, 1863
//
// One tile is very roughly 400 yards; one unit is a brigade, a group of
// batteries or a cavalry regiment, and only part of each army is shown. North
// is up: Hooker's army sits in the woods around a crossroads, with the fords of
// the Rappahannock behind it. Lee is in front, to the east and south. Jackson's
// corps is marching out of sight around the Union right and comes onto the map
// from the west. The fighting at Fredericksburg and Salem Church, ten miles
// east, is only talked about.
//
// Dialog is dramatized. Hooker's boast about General Lee, Jackson's "let us
// cross over the river" and Lee's words about his right arm are reported in
// period accounts.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  o=farmhouse  t=church  *=Chancellorsville

import { tents } from './scenery';
import type { GameState, Scenario, Side } from '../engine/types';
import { CHANCELLORSVILLE_HISTORY } from './chancellorsvilleHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const CHANCELLORSVILLE: Scenario = {
  id: 'chancellorsville-1863',
  title: 'Chancellorsville',
  date: 'May 2-3, 1863',
  dryWoods: true, // the woods really caught fire here, among the wounded
  blurb:
    'The Union general Joseph Hooker has slipped a huge army across the Rappahannock River behind General Lee, then stopped at a crossroads in the tangled woods called the Wilderness. ' +
    'Lee has less than half as many men. He splits them anyway, and sends General Stonewall Jackson on a long march around the end of the Union line.',
  history: CHANCELLORSVILLE_HISTORY,
  terrainNames: { woods: 'The Wilderness', town: 'Wilderness Church', objective: 'Chancellorsville' },
  width: 22,
  height: 15,
  map: [
    'fffffff.fff=fff=ffffff',
    'f.ffff..fff=ff.=fff.ff',
    'ffff.ffffff==fo=ffffff',
    'ffff..ffffff====ff.fff',
    'fff..o.fffffff.=fff.ff',
    '.ff.t..ffffffff=..fff.',
    '===============*======',
    'f..h..offfffh..=.ff..f',
    'ff..ffffff.hh..===ff..',
    'ffffffffff..fffff=====',
    'ffffffffffhh.ffff=ffff',
    'fffffffff...fffff=ff..',
    'fffffff..o========ffff',
    'ff.fffff===ffff.fffff.',
    'fffff..f=fffffff.fffff',
  ],
  labels: [
    { text: "to Ely's Ford", x: 11, y: 0 },
    { text: 'to U.S. Ford', x: 15, y: 1, area: [[15, 0, 15, 0]] },
    { text: 'Bullock house', x: 14, y: 2 },
    { text: 'Hawkins farm', x: 5, y: 4 },
    { text: 'Wilderness Church', x: 4, y: 5 },
    { text: "Dowdall's Tavern", x: 6, y: 7 },
    { text: 'Talley farm', x: 3, y: 7 },
    { text: 'Chancellorsville', aka: ['Chancellor house', 'the crossroads'], x: 15, y: 6 },
    { text: 'Fairview', x: 12, y: 7, area: [[11, 7, 12, 8, 'h']] },
    { text: 'Hazel Grove', x: 10.5, y: 10, area: [[10, 10, 11, 10]] },
    { text: 'Catharine Furnace', aka: ['the old furnace'], x: 9, y: 12 },
    { text: 'Orange Plank Road', x: 19, y: 9, area: [[15, 7, 21, 9, '=']] },
    { text: 'Orange Turnpike', x: 9, y: 6, area: [[0, 6, 21, 6]] },
    { text: 'to Fredericksburg', x: 20, y: 6, area: [[21, 6, 21, 6]] },
  ],
  // the camps of Howard's corps, whose men were cooking supper when Jackson came out of the woods; just where each tent stood is a guess
  scenery: tents([3, 5], [5, 5], [6, 5], [2, 7], [4, 7], [5, 7]),
  firstSide: 'union',
  turnLimit: 17,
  turnLimitWinner: 'union',
  nights: [8, 9],
  routThreshold: { union: 0.2, confederate: 0.2 },
  objectives: [{ id: 'chancellorsville', name: 'Chancellorsville', x: 15, y: 6, owner: 'union', capturedBy: 'confederate' }],

  units: [
    // ---- Union: Howard's Eleventh Corps, the right flank ----
    { id: 'u_vongilsa', side: 'union', type: 'infantry', name: '1st Brigade (von Gilsa)', leader: 'Col. Leopold von Gilsa', x: 2, y: 5, hp: 70, under: 'surprised at supper, with its rifles stacked', order: { kind: 'hold', radius: 1, untilTurn: 6 } },
    { id: 'u_mclean', side: 'union', type: 'infantry', name: '2nd Brigade (McLean)', leader: 'Brig. Gen. Nathaniel McLean', x: 3, y: 6, hp: 80, under: 'surprised at supper, with its rifles stacked', order: { kind: 'hold', radius: 1, untilTurn: 6 } },
    { id: 'u_schimmel', side: 'union', type: 'infantry', name: '1st Brigade (Schimmelfennig)', leader: 'Brig. Gen. A. Schimmelfennig', x: 5, y: 4, hp: 80, under: 'surprised at supper, with its rifles stacked', order: { kind: 'hold', radius: 1 } },
    { id: 'u_krzy', side: 'union', type: 'infantry', name: '2nd Brigade (Krzyzanowski)', leader: 'Col. Wladimir Krzyzanowski', x: 6, y: 4, hp: 80, under: 'surprised at supper, with its rifles stacked', order: { kind: 'hold', radius: 1 } },
    { id: 'u_buschbeck', side: 'union', type: 'infantry', name: '1st Brigade (Buschbeck)', leader: 'Col. Adolphus Buschbeck', x: 6, y: 7, hp: 80, under: 'surprised at supper, with its rifles stacked', order: { kind: 'hold', radius: 2 } },
    { id: 'u_barlow', side: 'union', type: 'infantry', name: '2nd Brigade (Barlow)', leader: 'Brig. Gen. Francis Barlow', x: 7, y: 7, order: { kind: 'defend', x: 9, y: 10, radius: 2, untilTurn: 7 } },
    { id: 'u_dilger', side: 'union', type: 'artillery', name: "Dilger's Ohio Battery", leader: 'Capt. Hubert Dilger', x: 5, y: 6, order: { kind: 'hold', radius: 2 } },
    // ---- Union: Sickles's Third Corps ----
    { id: 'u_ward', side: 'union', type: 'infantry', name: '2nd Brigade (Ward)', leader: 'Brig. Gen. J. H. Hobart Ward', x: 10, y: 9, order: { kind: 'defend', x: 10, y: 10, radius: 2 } },
    { id: 'u_hayman', side: 'union', type: 'infantry', name: '3rd Brigade (Hayman)', leader: 'Col. Samuel Hayman', x: 9, y: 9, order: { kind: 'defend', x: 10, y: 9, radius: 2 } },
    { id: 'u_graham', side: 'union', type: 'infantry', name: '1st Brigade (Graham)', leader: 'Brig. Gen. Charles Graham', x: 12, y: 9, order: { kind: 'defend', x: 12, y: 9, radius: 2 } },
    { id: 'u_franklin', side: 'union', type: 'infantry', name: '1st Brigade (Franklin)', leader: 'Col. Emlen Franklin', x: 13, y: 6, order: { kind: 'defend', x: 12, y: 8, radius: 2 } },
    { id: 'u_carr', side: 'union', type: 'infantry', name: '1st Brigade (Carr)', leader: 'Brig. Gen. Joseph Carr', x: 14, y: 3, order: { kind: 'defend', x: 12, y: 5, radius: 2 } },
    { id: 'u_mott', side: 'union', type: 'infantry', name: '3rd Brigade (Mott)', leader: 'Brig. Gen. Gershom Mott', x: 14, y: 4, order: { kind: 'defend', x: 13, y: 6, radius: 2 } },
    { id: 'u_randolph', side: 'union', type: 'artillery', name: 'Hazel Grove Guns', leader: 'Capt. George Randolph', x: 11, y: 10, order: { kind: 'hold', radius: 1 } },
    { id: 'u_berdan', side: 'union', type: 'sharpshooter', name: "Berdan's Sharpshooters", leader: 'Col. Hiram Berdan', x: 8, y: 11, hp: 60, order: { kind: 'defend', x: 9, y: 11, radius: 2 } },
    { id: 'u_huey', side: 'union', type: 'cavalry', name: '8th Pa. Cavalry', leader: 'Maj. Pennock Huey', x: 11, y: 8, hp: 50, under: 'a single regiment', order: { kind: 'hold', radius: 3 } },
    // ---- Union: Slocum's Twelfth Corps ----
    { id: 'u_knipe', side: 'union', type: 'infantry', name: '1st Brigade (Knipe)', leader: 'Brig. Gen. Joseph Knipe', x: 13, y: 8, order: { kind: 'defend', x: 12, y: 8, radius: 2 } },
    { id: 'u_ruger', side: 'union', type: 'infantry', name: '3rd Brigade (Ruger)', leader: 'Brig. Gen. Thomas Ruger', x: 14, y: 8, order: { kind: 'defend', x: 13, y: 7, radius: 2 } },
    { id: 'u_candy', side: 'union', type: 'infantry', name: '1st Brigade (Candy)', leader: 'Col. Charles Candy', x: 15, y: 8, order: { kind: 'hold', radius: 1 } },
    { id: 'u_greene', side: 'union', type: 'infantry', name: '3rd Brigade (Greene)', leader: 'Brig. Gen. George Greene', x: 14, y: 9, order: { kind: 'hold', radius: 1 } },
    { id: 'u_best', side: 'union', type: 'artillery', name: 'Fairview Guns (Best)', leader: 'Capt. Clermont Best', x: 12, y: 7, order: { kind: 'hold', radius: 1 } },
    // ---- Union: Couch's Second Corps, facing east ----
    { id: 'u_zook', side: 'union', type: 'infantry', name: '3rd Brigade (Zook)', leader: 'Brig. Gen. Samuel Zook', x: 17, y: 6, order: { kind: 'hold', radius: 1 } },
    { id: 'u_caldwell', side: 'union', type: 'infantry', name: '1st Brigade (Caldwell)', leader: 'Brig. Gen. John Caldwell', x: 17, y: 5, order: { kind: 'hold', radius: 1 } },
    { id: 'u_carroll', side: 'union', type: 'infantry', name: '1st Brigade (Carroll)', leader: 'Col. Samuel Carroll', x: 16, y: 4, order: { kind: 'defend', x: 14, y: 5, radius: 2 } },
    // ---- Union: Meade's Fifth Corps ----
    { id: 'u_ayres', side: 'union', type: 'infantry', name: '1st Brigade (Ayres)', leader: 'Brig. Gen. Romeyn Ayres', x: 18, y: 3, order: { kind: 'defend', x: 14, y: 3, radius: 2 } },
    { id: 'u_mcquade', side: 'union', type: 'infantry', name: '2nd Brigade (McQuade)', leader: 'Col. James McQuade', x: 19, y: 2, order: { kind: 'defend', x: 13, y: 3, radius: 2 } },
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: "Ambulance Corps", leader: 'Under Surg. Jonathan Letterman', x: 14, y: 2, order: { kind: 'hold', radius: 2 } },

    // ---- Confederate: the men left with Lee ----
    { id: 'c_semmes', side: 'confederate', type: 'infantry', name: "Semmes's Brigade", leader: 'Brig. Gen. Paul Semmes', x: 20, y: 5, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    { id: 'c_wofford', side: 'confederate', type: 'infantry', name: "Wofford's Brigade", leader: 'Brig. Gen. William Wofford', x: 20, y: 6, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    { id: 'c_kershaw', side: 'confederate', type: 'infantry', name: "Kershaw's Brigade", leader: 'Brig. Gen. Joseph Kershaw', x: 20, y: 7, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    { id: 'c_mahone', side: 'confederate', type: 'infantry', name: "Mahone's Brigade", leader: 'Brig. Gen. William Mahone', x: 19, y: 9, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    { id: 'c_cabell', side: 'confederate', type: 'artillery', name: "Cabell's Battalion", leader: 'Col. Henry Cabell', x: 20, y: 9, order: { kind: 'hold', radius: 2, untilTurn: 8 } },
    { id: 'c_wright', side: 'confederate', type: 'infantry', name: "Wright's Georgians", leader: 'Brig. Gen. Ambrose Wright', x: 15, y: 12, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    { id: 'c_posey', side: 'confederate', type: 'infantry', name: "Posey's Mississippians", leader: 'Brig. Gen. Carnot Posey', x: 13, y: 12, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    // ---- Confederate: the tail of Jackson's column ----
    { id: 'c_ga23', side: 'confederate', type: 'infantry', name: '23rd Georgia', leader: 'Col. Emory Best', x: 9, y: 12, hp: 40, under: 'a single regiment', order: { kind: 'hold', radius: 1 } },
    { id: 'c_archer', side: 'confederate', type: 'infantry', name: "Archer's Brigade", leader: 'Brig. Gen. James Archer', x: 10, y: 14, order: { kind: 'defend', x: 9, y: 13, radius: 2, untilTurn: 8 } },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: 'Warren\'s Engineers', leader: 'Brig. Gen. Gouverneur K. Warren', x: 14, y: 1, hp: 60, order: { kind: 'defend', x: 14, y: 3, radius: 2 } },
    { id: 'u_martin', side: 'union', type: 'horse', name: '6th New York Battery (Martin)', leader: 'Capt. Joseph Martin', x: 10, y: 8, hp: 55, order: { kind: 'defend', x: 11, y: 9, radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 5, side: 'confederate',
      units: [
        { id: 'c_iverson', side: 'confederate', type: 'infantry', name: "Iverson's Brigade", leader: 'Brig. Gen. Alfred Iverson', x: 0, y: 3 },
        { id: 'c_blackford', side: 'confederate', type: 'sharpshooter', name: "Rodes's Sharpshooters (Blackford)", leader: 'Maj. Eugene Blackford', x: 1, y: 3, hp: 60 },
        { id: 'c_oneal', side: 'confederate', type: 'infantry', name: "Rodes's Brigade (O'Neal)", leader: "Col. Edward O'Neal", x: 1, y: 5 },
        { id: 'c_doles', side: 'confederate', type: 'infantry', name: "Doles's Georgians", leader: 'Brig. Gen. George Doles', x: 1, y: 7 },
        { id: 'c_ramseur', side: 'confederate', type: 'infantry', name: "Ramseur's Brigade", leader: 'Brig. Gen. Stephen Ramseur', x: 0, y: 7 },
        { id: 'c_colquitt', side: 'confederate', type: 'infantry', name: "Colquitt's Brigade", leader: 'Brig. Gen. Alfred Colquitt', x: 0, y: 9 },
        { id: 'c_beckham', side: 'confederate', type: 'horse', name: 'Horse Artillery (Beckham)', leader: 'Maj. Robert Beckham', x: 0, y: 6 },
      ],
    },
    {
      turn: 6, side: 'confederate',
      units: [
        { id: 'c_warren', side: 'confederate', type: 'infantry', name: "Colston's Brigade (Warren)", leader: 'Col. Edward Warren', x: 0, y: 4 },
        { id: 'c_nicholls', side: 'confederate', type: 'infantry', name: "Nicholls's Louisianans", leader: 'Brig. Gen. Francis Nicholls', x: 0, y: 5 },
        { id: 'c_jones', side: 'confederate', type: 'infantry', name: "Jones's Brigade", leader: 'Brig. Gen. John R. Jones', x: 0, y: 8 },
        { id: 'c_paxton', side: 'confederate', type: 'infantry', name: 'Stonewall Brigade (Paxton)', leader: 'Brig. Gen. Elisha Paxton', x: 0, y: 10 },
        { id: 'c_ambulance2', side: 'confederate', type: 'ambulance', name: "Jackson's Infirmary Corps", leader: 'Surg. Hunter McGuire', x: 0, y: 6, order: { kind: 'hold', radius: 2 } },
      ],
    },
    {
      turn: 7, side: 'confederate',
      units: [
        { id: 'c_heth', side: 'confederate', type: 'infantry', name: "Heth's Brigade", leader: 'Brig. Gen. Henry Heth', x: 0, y: 4 },
        { id: 'c_pender', side: 'confederate', type: 'infantry', name: "Pender's Brigade", leader: 'Brig. Gen. Dorsey Pender', x: 0, y: 5 },
        { id: 'c_lane', side: 'confederate', type: 'infantry', name: "Lane's Brigade", leader: 'Brig. Gen. James Lane', x: 0, y: 6 },
        { id: 'c_mcgowan', side: 'confederate', type: 'infantry', name: "McGowan's Brigade", leader: 'Brig. Gen. Samuel McGowan', x: 0, y: 7 },
      ],
    },
    { turn: 9, side: 'confederate', units: [{ id: 'c_pegram', side: 'confederate', type: 'artillery', name: "Pegram's Battalion", leader: 'Maj. William Pegram', x: 8, y: 14 }] },
    { turn: 10, side: 'confederate', units: [{ id: 'c_perry', side: 'confederate', type: 'infantry', name: "Perry's Floridians", leader: 'Brig. Gen. Edward Perry', x: 13, y: 14, hp: 70, under: 'a very small brigade' }] },
    {
      turn: 9, side: 'union',
      units: [
        { id: 'u_meredith', side: 'union', type: 'infantry', name: 'Iron Brigade (Meredith)', leader: 'Brig. Gen. Solomon Meredith', x: 15, y: 0, order: { kind: 'defend', x: 12, y: 3, radius: 2 } },
        { id: 'u_root', side: 'union', type: 'infantry', name: '1st Brigade (Root)', leader: 'Col. Adrian Root', x: 16, y: 0, order: { kind: 'defend', x: 13, y: 4, radius: 2 } },
      ],
    },
  ],

  characters: [
    { id: 'hooker', name: 'Joseph Hooker', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 16, y: 5 } },
    { id: 'howard', name: 'Oliver O. Howard', title: 'Maj. Gen., Eleventh Corps', side: 'union', units: ['u_vongilsa', 'u_mclean', 'u_buschbeck', 'u_barlow'] },
    { id: 'schurz', name: 'Carl Schurz', title: 'Maj. Gen., division commander', side: 'union', units: ['u_schimmel', 'u_krzy', 'u_dilger'] },
    { id: 'sickles', name: 'Daniel Sickles', title: 'Maj. Gen., Third Corps', side: 'union', units: ['u_ward', 'u_hayman', 'u_graham', 'u_franklin', 'u_carr', 'u_mott', 'u_randolph'] },
    { id: 'couch', name: 'Darius Couch', title: 'Maj. Gen., Second Corps', side: 'union', units: ['u_zook', 'u_caldwell', 'u_carroll'] },
    { id: 'meade', name: 'George G. Meade', title: 'Maj. Gen., Fifth Corps', side: 'union', units: ['u_ayres', 'u_mcquade'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', units: ['c_wright', 'c_posey', 'c_mahone', 'c_perry'] },
    { id: 'jackson', name: 'Thomas "Stonewall" Jackson', title: 'Lt. Gen., Second Corps', side: 'confederate', units: ['c_warren', 'c_nicholls', 'c_jones', 'c_paxton', 'c_lane', 'c_pender', 'c_mcgowan', 'c_heth'] },
    { id: 'rodes', name: 'Robert Rodes', title: 'Brig. Gen., division commander', side: 'confederate', units: ['c_iverson', 'c_oneal', 'c_doles', 'c_ramseur', 'c_colquitt'] },
    { id: 'mclaws', name: 'Lafayette McLaws', title: 'Maj. Gen., division commander', side: 'confederate', units: ['c_semmes', 'c_wofford', 'c_kershaw', 'c_cabell'] },
    { id: 'stuart', name: 'J. E. B. Stuart', title: 'Maj. Gen., cavalry', side: 'confederate', units: ['c_beckham'] },
    { id: 'birney', name: 'David B. Birney', title: 'Commanding 1st Division', side: 'union', units: ['u_graham', 'u_ward', 'u_hayman'] },
    { id: 'sykes', name: 'George Sykes', title: 'Commanding 2nd Division', side: 'union', units: ['u_ayres'] },
    { id: 'slocum', name: 'Henry W. Slocum', title: 'Commanding XII Corps', side: 'union', units: ['u_best', 'u_ruger', 'u_knipe', 'u_greene', 'u_candy'] },
    { id: 'geary', name: 'John W. Geary', title: 'Commanding 2nd Division', side: 'union', units: ['u_greene', 'u_candy'] },
    { id: 'pleasonton', name: 'Alfred Pleasonton', title: 'Commanding 1st Cavalry Division', side: 'union', units: ['u_huey'] },
    { id: 'berdan', name: 'Hiram Berdan', title: 'Col., Berdan\'s Sharpshooters', side: 'union', units: ['u_berdan'] },
    { id: 'ayres', name: 'Romeyn B. Ayres', title: 'Brig. Gen., 1st Brigade (Ayres)', side: 'union', units: ['u_ayres'] },
    { id: 'kershaw', name: 'Joseph B. Kershaw', title: 'Brig. Gen., Kershaw\'s Brigade', side: 'confederate', units: ['c_kershaw'] },
    { id: 'narrator', name: 'May 2, 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Joseph Hooker, and you command the Union army. It is twice the size of General Robert E. Lee's, and it holds Chancellorsville, which is one big house at a crossroads in the woods called the Wilderness.",
      'Scouts see a long Confederate column marching past the front of your army. Lee may be retreating, or Lt. Gen. Stonewall Jackson may be going around you, to attack from the left edge of the map, the west.',
      'Your line ends on the left of the map with Maj. Gen. Oliver Howard\'s Eleventh Corps, in open woods with nothing to protect it. Get help there before turn 5.',
      'VICTORY: If you hold Chancellorsville for 17 turns, or break the Confederate army (reduce it below 20% strength), then you have won.',
      'DEFEAT: If you lose Chancellorsville, or fall below 20% strength, then your army must go back over the river and you will lose.',
      'Maj. Gen. John Reynolds brings two brigades from U.S. Ford, at the top of the map, on turn 9.',
    ],
    confederate: [
      "You are General Robert E. Lee. The Union army around the crossroads of Chancellorsville has twice as many men as you, so you have done what no book allows and split your army in two.",
      "Lt. Gen. Stonewall Jackson's corps is on its way around the end of the Union line. It comes in from the left edge of the map on turns 5, 6 and 7.",
      "Until then, use the few men you have in the east and south to keep the Union army of Maj. Gen. Joseph Hooker looking their way, and do not get them destroyed.",
      'VICTORY: If your infantry captures Chancellorsville (which takes two or more turns), or you break the Union army (reduce it below 20% strength), then you have won.',
      'DEFEAT: If you fail to win within 17 turns, or fall below 20% strength, then you will lose.',
      'Cannon on the bare hill at Hazel Grove reach one tile further than on flat ground, and the hill is close to everything. Take it if you can.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "Last night Robert E. Lee and Stonewall Jackson sat on cracker boxes by a small fire in the pines, and planned a march around the Union army. At dawn, Jackson's 28,000 soldiers filed off down a narrow road." },
        { speaker: 'relee', text: 'What do you propose to make this march around the Union army with, General Jackson?' },
        { speaker: 'jackson', text: 'With my whole corps.' },
        { speaker: 'relee', text: 'And what will you leave me here, to face the whole of General Hooker\'s army? ... Well. Go on.' },
        { speaker: 'hooker', text: 'My plans are perfect. May God have mercy on General Lee, for I will have none.' },
      ],
    },
    {
      id: 'column',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'sickles', text: 'General Hooker, there are rebel wagons and cannon going past the old iron furnace south of us, miles of them. They are heading south. I say Lee is running away!' },
        { speaker: 'hooker', text: 'General Howard, your corps is the west end of our line. Look to the west. Lee may be trying to get around you.', to: 'howard', places: ['Wilderness Church'] },
        { speaker: 'howard', text: 'I am taking measures to resist an attack from the west.', places: ['Wilderness Church'] },
        { speaker: 'narrator', text: "General Howard's measures were two cannon and about a thousand men facing west. The rest of his corps faced south." },
      ],
    },
    {
      id: 'warnings',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'schurz', text: 'General Howard, my sentries keep seeing rebels in the woods to the west. If they attack from there, we are facing the wrong way.', places: ['Wilderness Church'] },
        { speaker: 'howard', text: 'Nobody could bring an army through that thicket, General Schurz.' },
      ],
    },
    {
      id: 'jackson_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'narrator', text: "Twelve miles of dust and hot sun later, General Jackson's men form two long gray lines in the trees at the left edge of the map, west of the Union army." },
        { speaker: 'jackson', text: 'Are you ready, General Rodes?' },
        { speaker: 'rodes', text: 'Yes, sir.' },
        { speaker: 'jackson', text: 'You can go forward, then.' },
      ],
    },
    {
      id: 'flank',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'narrator', text: 'In the real battle, deer and rabbits ran out of the woods through the Union camps. The men were cooking supper, and they laughed. Then they heard Confederate bugles.' },
        { speaker: 'howard', text: 'Eleventh Corps, stand! Turn west, and form here! For God\'s sake, stand!', to: '' },
        { speaker: 'hooker', text: "What is that noise in the west? Is that coming from General Howard's corps?", to: '' },
      ],
    },
    {
      id: 'jackson_shot',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9,
      lines: [
        { speaker: 'narrator', text: 'The moon is bright. General Jackson rides ahead of his lines to find a way to cut Hooker off from the river. In the dark, his own men take him and his officers for Union cavalry, and fire.' },
        { speaker: 'narrator', text: 'General Jackson is hit three times, and his left arm has to be taken off. A. P. Hill, the next in command, is wounded too. The command of the corps passes to General Jeb Stuart, who has only ever led cavalry.' },
        { speaker: 'stuart', text: 'I have never led infantry in my life. Very well. I want every cannon we have on the hill at Hazel Grove, and we attack at first light.' },
      ],
    },
    {
      id: 'morning',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10,
      lines: [
        { speaker: 'sickles', text: 'You want me to give up the hill at Hazel Grove, General Hooker? Sir, if the rebels put their cannon on that hill, they will tear us apart!' },
        { speaker: 'hooker', text: 'Yes, General Sickles. Nobody is to stay at Hazel Grove. I want our line shorter.' },
        { speaker: 'meade', text: "My corps has hardly fired a shot, General Hooker. Nor has General Reynolds's. Let us attack the rebels from the side!" },
        { speaker: 'hooker', text: 'No, General Meade. Hold where you are.' },
      ],
    },
    {
      id: 'hooker_stunned',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12,
      lines: [
        { speaker: 'narrator', text: 'At the Chancellor house, a shell splits the porch pillar that General Hooker is leaning on and knocks him senseless. For a while, nobody is really commanding the Union army.' },
        { speaker: 'couch', text: 'General Hooker gives me command of the army, and then orders me to retreat with it. Keep those cannon firing!' },
      ],
    },
    {
      id: 'sedgwick',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 13,
      lines: [
        { speaker: 'mclaws', text: 'News from Fredericksburg, ten miles east of here, General Lee. The Union general John Sedgwick has taken the hills there, and is coming up the road behind us with a whole corps.' },
        { speaker: 'relee', text: 'Then we must finish here, General McLaws, and then go and see to General Sedgwick.' },
      ],
    },
    {
      id: 'hazel_grove',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'confederate' && (u.type === 'artillery' || u.type === 'horse') && s.terrain[u.y][u.x] === 'hill' && u.y >= 7 && u.x >= 10 && u.x <= 12),
      lines: [
        { speaker: 'stuart', text: 'Hazel Grove is ours, and from up here we can see the whole Union army! Load and fire as fast as you can, boys!', places: ['Hazel Grove'] },
        { speaker: 'sickles', text: 'The rebels have their cannon on Hazel Grove. What did I tell General Hooker? What did I tell him?', places: ['Hazel Grove'] },
      ],
    },
    {
      id: 'crossroads',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [
        { speaker: 'couch', text: 'The rebels have captured the crossroads, and are in the yard of the Chancellor house! Get our wounded out, the house is on fire!' },
        { speaker: 'relee', text: 'Forward, men. Our two wings are one army again.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 7 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'rodes', text: 'General Stuart, my regiments are mixed up in this brush and half the officers are down.' },
        { speaker: 'stuart', text: 'Remember Jackson, and go at them again!' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'union') < 0.55,
      lines: (s) => [
        unit(s, 'u_zook')
          ? { speaker: 'couch', text: "General Hancock's men are fighting back to back, one line facing east and one facing west." }
          : { speaker: 'couch', text: 'The rebels are squeezing us from three sides, General Hooker.' },
        { speaker: 'hooker', text: 'Is our road home, north to U.S. Ford on the river, still open?', places: ['to U.S. Ford'] },
      ],
    },
  ],

  edge: {
    union: {
      text: "Your win at Galveston brought in new volunteers: the Irish Brigade is back at full strength beside General Couch's men.",
      unit: { id: 'u_meagher', side: 'union', type: 'infantry', name: 'Irish Brigade (Meagher)', leader: 'Brig. Gen. Thomas Meagher', x: 16, y: 6, order: { kind: 'hold', radius: 1 } },
    },
    confederate: {
      text: "Your win at Galveston means that nobody has to be sent to the coast, and General Longstreet can spare a brigade: General Evander Law's Alabamians are with you.",
      unit: { id: 'c_law', side: 'confederate', type: 'infantry', name: "Law's Brigade", leader: 'Brig. Gen. Evander Law', x: 18, y: 10, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    },
  },

  outro: {
    union: [
      { speaker: 'hooker', text: 'We still hold the crossroads of Chancellorsville, and Lee has no fresh men left to throw at us.' },
      { speaker: 'meade', text: 'Then let us go forward, General Hooker, while we can.' },
      { speaker: 'narrator', text: 'In the real battle the Confederates took the crossroads on the morning of May 3. Three days later General Hooker had his whole army back over the river. About a third of it had hardly fought.' },
    ],
    confederate: [
      { speaker: 'narrator', text: 'General Lee rides into the clearing by the burning Chancellor house, and his tired men cheer until they are hoarse. It is his greatest victory. It cost him about 13,000 men, and the Union about 17,000.' },
      { speaker: 'relee', text: 'General Jackson has lost his left arm, but I have lost my right.' },
      { speaker: 'narrator', text: 'Jackson dies of pneumonia on May 10. His last words: "Let us cross over the river, and rest under the shade of the trees." Within weeks General Lee marches north, toward Pennsylvania.' },
    ],
  },
};
