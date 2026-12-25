// Battle of Antietam (Sharpsburg), September 17, 1862
//
// One tile is very roughly 500 yards; one unit is a brigade, a battalion of
// guns or a cavalry brigade, and only about half of the brigades present are
// shown. North is up: Lee's army stands between Antietam Creek and the Potomac
// with Sharpsburg behind it. The Union attacks came one after another, from the
// north in the morning, the center at midday and the south in the afternoon, so
// most of McClellan's army arrives turn by turn.
//
// Dialog is dramatized. Hood's answer to Lee about his division is reported in
// several period accounts.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=Antietam Creek  w=Potomac
//              F=ford  B=bridge  s=sunken road  o=farmhouse  r=standing corn  t=village  *=Sharpsburg

import type { GameState, Scenario, Side } from '../engine/types';
import { ANTIETAM_HISTORY } from './antietamHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const ANTIETAM: Scenario = {
  id: 'antietam-1862',
  title: 'Antietam',
  date: 'September 17, 1862',
  blurb:
    'General Robert E. Lee has carried the war into Maryland, a Union state. The Union general George B. McClellan has caught him at the village of Sharpsburg, with the Potomac River at his back. The Union army is far larger, ' +
    'but it attacks one piece at a time. It becomes the bloodiest single day of the war.',
  history: ANTIETAM_HISTORY,
  terrainNames: { river: 'Antietam Creek', water: 'Potomac River', lane: 'Sunken road (Bloody Lane)', town: 'Village', objective: 'Sharpsburg' },
  width: 22,
  height: 15,
  map: [
    'w..f...=....=....~.f..',
    'w......=ff..=f...~..f.',
    'w.f.hh.=o...=...f~....',
    'w...h..=rrrf=====B===.',
    'w....ff=rrr==ff..~.f..',
    'w...fff=.===f....~....',
    'w...ffft==o..f..F..h..',
    'w....f.=..h..o..F..f..',
    '..f....=sssss...~.h...',
    '...f..h=..h.=..~..hf..',
    '..f...t*=======B======',
    '========hh..fhh~f.f...',
    'f..f...=======B===.f..',
    '.f....f=.f.oh~.f......',
    '...f..f=..f..F..f..f..',
  ],
  labels: [
    { text: 'North Woods', x: 8.5, y: 1, area: [[8, 1, 9, 1]] },
    { text: 'Nicodemus Heights', x: 4, y: 2, area: [[4, 2, 5, 3, 'h']] },
    { text: 'Cornfield', aka: ['the corn'], x: 9, y: 3, area: [[8, 3, 10, 4]] },
    { text: 'East Woods', x: 12, y: 4, area: [[12, 4, 14, 5, 'f']] },
    { text: 'West Woods', x: 5, y: 5, area: [[4, 4, 6, 7, 'f']] },
    { text: 'Dunker Church', x: 7, y: 6 },
    { text: 'Mumma farm', x: 10.5, y: 6, area: [[10, 6, 10, 6]] },
    { text: 'Roulette farm', x: 13.3, y: 7, area: [[13, 7, 13, 7]] },
    { text: 'Bloody Lane', x: 10, y: 8, area: [[8, 8, 12, 8]] },
    { text: 'Upper Bridge', x: 17, y: 3 },
    { text: 'Middle Bridge', x: 15, y: 10 },
    { text: "Burnside's Bridge", x: 14.2, y: 12, area: [[14, 12, 14, 12]] },
    { text: "Snavely's Ford", x: 13.2, y: 14, area: [[13, 14, 13, 14]] },
    { text: 'Sharpsburg', x: 6, y: 10, area: [[6, 10, 7, 10]] },
    { text: "to Boteler's Ford", x: 1.5, y: 11, area: [[0, 11, 0, 11]] },
    { text: 'Potomac', x: 0.5, y: 4, area: [[0, 0, 0, 7]] },
  ],
  firstSide: 'union',
  turnLimit: 16,
  turnLimitWinner: 'confederate',
  routThreshold: { union: 0.15, confederate: 0.12 },
  objectives: [{ id: 'sharpsburg', name: 'Sharpsburg', x: 7, y: 10, owner: 'confederate', capturedBy: 'union' }],

  units: [
    // ---- Union: Hooker's First Corps, in the north ----
    { id: 'u_gibbon', side: 'union', type: 'infantry', name: 'Iron Brigade (Gibbon)', leader: 'Brig. Gen. John Gibbon', x: 7, y: 0, hp: 96 },
    { id: 'u_patrick', side: 'union', type: 'infantry', name: '3rd Brigade (Patrick)', leader: 'Brig. Gen. Marsena Patrick', x: 6, y: 0, hp: 96 },
    { id: 'u_duryee', side: 'union', type: 'infantry', name: '1st Brigade (Duryee)', leader: 'Brig. Gen. Abram Duryee', x: 10, y: 0, hp: 96 },
    { id: 'u_hartsuff', side: 'union', type: 'infantry', name: '3rd Brigade (Hartsuff)', leader: 'Brig. Gen. George Hartsuff', x: 11, y: 0, hp: 96 },
    { id: 'u_magilton', side: 'union', type: 'infantry', name: 'Pa. Reserves (Magilton)', leader: 'Lt. Col. Albert Magilton', x: 8, y: 0, hp: 96 },
    { id: 'u_campbell', side: 'union', type: 'artillery', name: 'Battery B, 4th U.S.', leader: 'Capt. Joseph Campbell', x: 7, y: 1, hp: 96 },
    { id: 'u_ambulance1', side: 'union', type: 'ambulance', name: "First Corps Ambulances", leader: 'Under Surg. Jonathan Letterman', x: 9, y: 0, hp: 96, order: { kind: 'hold', radius: 2 } },
    // ---- Union: Burnside's Ninth Corps, at the lower bridge ----
    { id: 'u_nagle', side: 'union', type: 'infantry', name: '1st Brigade (Nagle)', leader: 'Brig. Gen. James Nagle', x: 16, y: 12, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 6 } },
    { id: 'u_ferrero', side: 'union', type: 'infantry', name: '2nd Brigade (Ferrero)', leader: 'Col. Edward Ferrero', x: 17, y: 12, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'u_christ', side: 'union', type: 'infantry', name: '1st Brigade (Christ)', leader: 'Col. Benjamin Christ', x: 18, y: 12, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    { id: 'u_fairchild', side: 'union', type: 'infantry', name: '1st Brigade (Fairchild)', leader: 'Col. Harrison Fairchild', x: 16, y: 13, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'u_harland', side: 'union', type: 'infantry', name: '2nd Brigade (Harland)', leader: 'Col. Edward Harland', x: 17, y: 13, hp: 96, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'u_benjamin', side: 'union', type: 'artillery', name: "Benjamin's Battery", leader: '1st Lt. Samuel Benjamin', x: 17, y: 11, hp: 96, order: { kind: 'defend', x: 16, y: 11, radius: 2, untilTurn: 9 } },
    // ---- Union: the center ----
    { id: 'u_taft', side: 'union', type: 'artillery', name: 'Heavy Guns (Taft)', leader: 'Capt. Elijah Taft', x: 18, y: 9, hp: 96, order: { kind: 'defend', x: 16, y: 9, radius: 1, untilTurn: 9 } },
    { id: 'u_farnsworth', side: 'union', type: 'cavalry', name: '2nd Brigade (Farnsworth)', leader: 'Col. John Farnsworth', x: 18, y: 10, hp: 67, order: { kind: 'hold', radius: 2, untilTurn: 9 } },

    // ---- Confederate: Jackson's line, facing north ----
    { id: 'c_douglass', side: 'confederate', type: 'infantry', name: "Lawton's Brigade (Douglass)", leader: 'Col. Marcellus Douglass', x: 9, y: 4, hp: 90, order: { kind: 'hold', radius: 2 } },
    { id: 'c_walker', side: 'confederate', type: 'infantry', name: "Trimble's Brigade (Walker)", leader: 'Col. James Walker', x: 11, y: 5, hp: 78, order: { kind: 'hold', radius: 2 } },
    { id: 'c_hays', side: 'confederate', type: 'infantry', name: 'Louisiana Tigers (Hays)', leader: 'Brig. Gen. Harry Hays', x: 8, y: 5, hp: 67, order: { kind: 'hold', radius: 2 } },
    { id: 'c_early', side: 'confederate', type: 'infantry', name: "Early's Brigade", leader: 'Brig. Gen. Jubal Early', x: 4, y: 4, hp: 100, order: { kind: 'defend', x: 5, y: 4, radius: 2 } },
    { id: 'c_grigsby', side: 'confederate', type: 'infantry', name: 'Stonewall Brigade (Grigsby)', leader: 'Col. Andrew Grigsby', x: 6, y: 3, hp: 67, order: { kind: 'defend', x: 6, y: 4, radius: 1 } },
    { id: 'c_starke', side: 'confederate', type: 'infantry', name: "Starke's Brigade", leader: 'Brig. Gen. William Starke', x: 5, y: 4, hp: 90, order: { kind: 'defend', x: 6, y: 5, radius: 2 } },
    { id: 'c_wofford', side: 'confederate', type: 'infantry', name: 'Texas Brigade (Wofford)', leader: 'Col. William Wofford', x: 6, y: 6, hp: 90, order: { kind: 'defend', x: 7, y: 5, radius: 2 } },
    { id: 'c_law', side: 'confederate', type: 'infantry', name: "Law's Brigade", leader: 'Col. Evander Law', x: 5, y: 6, hp: 90, order: { kind: 'defend', x: 8, y: 5, radius: 2 } },
    { id: 'c_pelham', side: 'confederate', type: 'horse', name: 'Horse Artillery (Pelham)', leader: 'Capt. John Pelham', x: 4, y: 2, order: { kind: 'hold', radius: 1 } },
    { id: 'c_flee', side: 'confederate', type: 'cavalry', name: "Fitz Lee's Cavalry", leader: 'Brig. Gen. Fitzhugh Lee', x: 3, y: 2, hp: 90, order: { kind: 'hold', radius: 3 } },
    { id: 'c_sdlee', side: 'confederate', type: 'artillery', name: "S. D. Lee's Guns", leader: 'Col. Stephen D. Lee', x: 8, y: 7, order: { kind: 'defend', x: 8, y: 8, radius: 1 } },
    // ---- Confederate: D. H. Hill, in the sunken road ----
    { id: 'c_ripley', side: 'confederate', type: 'infantry', name: "Ripley's Brigade", leader: 'Brig. Gen. Roswell Ripley', x: 9, y: 6, hp: 90, order: { kind: 'defend', x: 9, y: 7, radius: 1 } },
    { id: 'c_rodes', side: 'confederate', type: 'infantry', name: "Rodes's Brigade", leader: 'Brig. Gen. Robert Rodes', x: 10, y: 8, hp: 90, order: { kind: 'hold', radius: 1 } },
    { id: 'c_gbanderson', side: 'confederate', type: 'infantry', name: "G. B. Anderson's Brigade", leader: 'Brig. Gen. George B. Anderson', x: 12, y: 8, hp: 90, order: { kind: 'hold', radius: 1 } },
    // ---- Confederate: Longstreet's right ----
    { id: 'c_gtanderson', side: 'confederate', type: 'infantry', name: "G. T. Anderson's Brigade", leader: 'Col. George T. Anderson', x: 8, y: 10, hp: 90, order: { kind: 'hold', radius: 2 } },
    { id: 'c_drayton', side: 'confederate', type: 'infantry', name: "Drayton's Brigade", leader: 'Brig. Gen. Thomas Drayton', x: 9, y: 11, hp: 78, order: { kind: 'hold', radius: 2 } },
    { id: 'c_kemper', side: 'confederate', type: 'infantry', name: "Kemper's Brigade", leader: 'Brig. Gen. James Kemper', x: 8, y: 12, hp: 67, order: { kind: 'hold', radius: 2 } },
    { id: 'c_walton', side: 'confederate', type: 'artillery', name: 'Washington Artillery', leader: 'Col. James Walton', x: 8, y: 11, order: { kind: 'hold', radius: 1 } },
    { id: 'c_toombs', side: 'confederate', type: 'infantry', name: "Toombs's Georgians", leader: 'Brig. Gen. Robert Toombs', x: 13, y: 12, hp: 67, order: { kind: 'hold', radius: 1 } },
    { id: 'c_ransom', side: 'confederate', type: 'infantry', name: "Ransom's Brigade", leader: 'Brig. Gen. Robert Ransom', x: 12, y: 14, hp: 100, order: { kind: 'hold', radius: 2 } },
    { id: 'u_signal', side: 'union', type: 'signal', name: 'Signal Station, Elk Ridge', leader: 'Lt. Joseph Gloskoski', x: 18, y: 8, hp: 40, order: { kind: 'hold', radius: 0 } },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: 'U.S. Engineer Battalion', leader: 'Capt. James Duane', x: 17, y: 10, hp: 60 },
    { id: 'u_2uss', side: 'union', type: 'sharpshooter', name: '2nd U.S. Sharpshooters', leader: 'Col. Henry Post', x: 9, y: 1, hp: 50 },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_crawford', side: 'union', type: 'infantry', name: '1st Brigade (Crawford)', leader: 'Brig. Gen. Samuel Crawford', x: 12, y: 0, hp: 96 },
        { id: 'u_gordon', side: 'union', type: 'infantry', name: '3rd Brigade (Gordon)', leader: 'Brig. Gen. George Gordon', x: 11, y: 0, hp: 96 },
      ],
    },
    {
      turn: 3, side: 'union',
      units: [
        { id: 'u_tyndale', side: 'union', type: 'infantry', name: '1st Brigade (Tyndale)', leader: 'Lt. Col. Hector Tyndale', x: 13, y: 0, hp: 96 },
        { id: 'u_gorman', side: 'union', type: 'infantry', name: '1st Brigade (Gorman)', leader: 'Brig. Gen. Willis Gorman', x: 18, y: 3, hp: 96 },
        { id: 'u_dana', side: 'union', type: 'infantry', name: '3rd Brigade (Dana)', leader: 'Brig. Gen. Napoleon Dana', x: 19, y: 3, hp: 96 },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_weber', side: 'union', type: 'infantry', name: '3rd Brigade (Weber)', leader: 'Brig. Gen. Max Weber', x: 17, y: 6, hp: 96 },
        { id: 'u_kimball', side: 'union', type: 'infantry', name: '1st Brigade (Kimball)', leader: 'Brig. Gen. Nathan Kimball', x: 18, y: 6, hp: 96 },
        { id: 'u_meagher', side: 'union', type: 'infantry', name: 'Irish Brigade (Meagher)', leader: 'Brig. Gen. Thomas Meagher', x: 17, y: 7, hp: 96 },
        { id: 'u_caldwell', side: 'union', type: 'infantry', name: '1st Brigade (Caldwell)', leader: 'Brig. Gen. John Caldwell', x: 18, y: 7, hp: 96 },
      ],
    },
    { turn: 8, side: 'union', units: [{ id: 'u_irwin', side: 'union', type: 'infantry', name: '3rd Brigade (Irwin)', leader: 'Col. William Irwin', x: 18, y: 3, hp: 96 }] },
    {
      turn: 4, side: 'confederate',
      units: [
        { id: 'c_barksdale', side: 'confederate', type: 'infantry', name: "Barksdale's Mississippians", leader: 'Brig. Gen. William Barksdale', x: 5, y: 9, hp: 90, order: { kind: 'defend', x: 6, y: 6, radius: 2 } },
        { id: 'c_kershaw', side: 'confederate', type: 'infantry', name: "Kershaw's Brigade", leader: 'Brig. Gen. Joseph Kershaw', x: 4, y: 9, hp: 90, order: { kind: 'defend', x: 7, y: 7, radius: 2 } },
      ],
    },
    { turn: 6, side: 'confederate', from: 'west', units: [{ id: 'c_wright', side: 'confederate', type: 'infantry', name: "Wright's Brigade", leader: 'Brig. Gen. Ambrose Wright', x: 7, y: 9, hp: 90, order: { kind: 'defend', x: 11, y: 8, radius: 1 } }] },
    {
      turn: 10, side: 'confederate',
      units: [
        { id: 'c_gregg', side: 'confederate', type: 'infantry', name: "Gregg's South Carolinians", leader: 'Brig. Gen. Maxcy Gregg', x: 2, y: 11, hp: 100, order: { kind: 'defend', x: 8, y: 12, radius: 3 } },
        { id: 'c_archer', side: 'confederate', type: 'infantry', name: "Archer's Brigade", leader: 'Brig. Gen. James Archer', x: 1, y: 11, hp: 90, order: { kind: 'defend', x: 7, y: 11, radius: 3 } },
      ],
    },
  ],

  characters: [
    { id: 'mcclellan', name: 'George B. McClellan', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 20, y: 5 } },
    { id: 'hooker', name: 'Joseph Hooker', title: 'Maj. Gen., First Corps', side: 'union', units: ['u_gibbon', 'u_patrick', 'u_duryee', 'u_hartsuff', 'u_magilton', 'u_campbell'] },
    { id: 'mansfield', name: 'Joseph Mansfield', title: 'Maj. Gen., Twelfth Corps', side: 'union', units: ['u_crawford', 'u_gordon', 'u_tyndale'] },
    { id: 'sumner', name: 'Edwin Sumner', title: 'Maj. Gen., Second Corps', side: 'union', units: ['u_gorman', 'u_dana', 'u_weber', 'u_kimball', 'u_meagher', 'u_caldwell'] },
    { id: 'meagher', name: 'Thomas Francis Meagher', title: 'Brig. Gen., the Irish Brigade', side: 'union', units: ['u_meagher'] },
    { id: 'burnside', name: 'Ambrose Burnside', title: 'Maj. Gen., commanding on the left', side: 'union', units: ['u_nagle', 'u_ferrero', 'u_christ', 'u_fairchild', 'u_harland', 'u_benjamin'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 4, y: 11 } },
    { id: 'jackson', name: 'Thomas "Stonewall" Jackson', title: 'Maj. Gen., commanding the left', side: 'confederate', units: ['c_douglass', 'c_walker', 'c_hays', 'c_early', 'c_grigsby', 'c_starke'] },
    { id: 'longstreet', name: 'James Longstreet', title: 'Maj. Gen., commanding the right', side: 'confederate', units: ['c_gtanderson', 'c_drayton', 'c_kemper', 'c_walton', 'c_ransom', 'c_wright'] },
    { id: 'hood', name: 'John Bell Hood', title: 'Brig. Gen., division commander', side: 'confederate', units: ['c_wofford', 'c_law'] },
    { id: 'dhhill', name: 'D. H. Hill', title: 'Maj. Gen., holding the sunken road', side: 'confederate', units: ['c_ripley', 'c_rodes', 'c_gbanderson'] },
    { id: 'toombs', name: 'Robert Toombs', title: 'Brig. Gen., at the lower bridge', side: 'confederate', units: ['c_toombs'] },
    { id: 'aphill', name: 'A. P. Hill', title: 'Maj. Gen., the Light Division', side: 'confederate', units: ['c_gregg', 'c_archer'] },
    { id: 'stuart', name: 'J. E. B. Stuart', title: 'Maj. Gen., cavalry', side: 'confederate', units: ['c_pelham', 'c_flee'] },
    { id: 'ricketts', name: 'James B. Ricketts', title: 'Commanding 2nd Division', side: 'union', units: ['u_duryee', 'u_hartsuff'] },
    { id: 'richardson', name: 'Israel B. Richardson', title: 'Commanding 1st Division', side: 'union', units: ['u_caldwell', 'u_meagher'] },
    { id: 'willcox', name: 'Orlando B. Willcox', title: 'Commanding 1st Division', side: 'union', units: ['u_christ', 'u_benjamin'] },
    { id: 'pleasonton', name: 'Alfred Pleasonton', title: 'Commanding Cavalry Division', side: 'union', units: ['u_farnsworth'] },
    { id: 'kershaw', name: 'Joseph B. Kershaw', title: 'Brig. Gen., Kershaw\'s Brigade', side: 'confederate', units: ['c_kershaw'] },
    { id: 'letterman', name: 'Jonathan Letterman', title: 'Surgeon, medical director of the Army of the Potomac', side: 'union', units: ['u_ambulance1'] },
    { id: 'narrator', name: 'September 17, 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. George B. McClellan, and you command the Union army. General Robert E. Lee's Confederates wait around the village of Sharpsburg, behind a creek, the Antietam, and with a big river, the Potomac, at their back.",
      'You outnumber Lee, but your corps come up one after another. Maj. Gen. Joseph Hooker\'s First Corps starts at the top of the map, in the north. Maj. Gen. Joseph Mansfield\'s Twelfth Corps arrives behind it on turns 2 and 3, and Maj. Gen. Edwin Sumner\'s Second Corps comes over the creek from the right on turns 3 and 5.',
      "The cornfield in the north, on General Hooker's way to the Dunker Church, stands higher than a man. It hides whoever is in it, but only until somebody is hit there. Then the bullets have cut it down.",
      "The sunken road in the middle of the map is a farm lane worn down below the fields, and a ready-made trench for Lee's men. Fire into it with your cannon, or go around the end of it.",
      'VICTORY: If your infantry captures Sharpsburg (which takes two or more turns), or you break the Confederate army (reduce it below 12% strength), then you have won.',
      'DEFEAT: If you fail to win within 16 turns, or fall below 15% strength, then Lee\'s army will get away and you will lose.',
      "In the south, at the bottom of the map, Maj. Gen. Ambrose Burnside's men can cross the creek at the bridge that is now called Burnside's Bridge, or below it at Snavely's Ford. Hurry: a Confederate division under Maj. Gen. A. P. Hill is marching here from Harpers Ferry, 17 miles away, and arrives on turn 10.",
    ],
    confederate: [
      "You are General Robert E. Lee, and you command the Confederate army around the village of Sharpsburg. You are outnumbered, with the Potomac River at your back.",
      'The Union army will come from the north first, at the top of the map, then over the creek in the center, then in the south. Move your men to meet each blow.',
      'The corn in the north stands higher than a man, and is good cover for your men, but only until somebody is hit in it. Then the bullets have cut it down.',
      'The West Woods and the sunken road, a farm lane worn down below the fields, are strong positions. Do not leave them without a reason.',
      'VICTORY: If you hold Sharpsburg for 16 turns, or break the Union army (reduce it below 15% strength), then you have won.',
      'DEFEAT: If you lose Sharpsburg, or fall below 12% strength, then your army is cut off from Virginia and you will lose.',
      "Maj. Gen. Lafayette McLaws's men arrive on turn 4, Maj. Gen. Richard Anderson's on turn 6, and Maj. Gen. A. P. Hill's division, from Harpers Ferry, on turn 10.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is dawn on Antietam Creek, near the village of Sharpsburg in Maryland, after a night of drizzle. Two armies lie so close together that the sentries can hear each other talk.' },
        { speaker: 'hooker', text: 'Do you see that little white building on the rise? It is the Dunker Church, a mile south of us, and that is where we are going. First Corps, forward!', places: ['Dunker Church'] },
        { speaker: 'jackson', text: 'The Yankees will come at us from the north, through that cornfield. The corn hides them, so watch for their bayonets above it, and shoot it down.', to: '', places: ['Cornfield'] },
        { speaker: 'relee', text: 'We will make our stand here, around Sharpsburg. General A. P. Hill\'s division is still at Harpers Ferry, 17 miles away. We must hold until it comes.', to: '', places: ['Sharpsburg'] },
      ],
    },
    {
      id: 'cornfield',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2 && !!(unit(s, 'c_wofford') || unit(s, 'c_law')),
      lines: [
        { speaker: 'narrator', text: "In the real battle, bullets cut down farmer Miller's cornfield as neatly as with a knife, and it changed hands again and again before the morning was over." },
        { speaker: 'jackson', text: 'General Hood, the Yankees are pressing hard on my line at the cornfield. Bring up your division from the West Woods.' },
        { speaker: 'hood', text: 'The men were just cooking their first hot meal in three days. They are in the mood to take it out on the Yankees.' },
      ],
    },
    {
      // Letterman's reform is real, and this was its first battle. The words are invented.
      id: 'letterman',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4 && !!unit(s, 'u_ambulance1'),
      lines: [
        { speaker: 'letterman', text: 'The ambulances take their orders from the surgeons now, General McClellan, not from the supply officers. They will carry wounded men, and nothing else.', to: 'mcclellan' },
        { speaker: 'mcclellan', text: 'What were the ambulances carrying before?', to: 'letterman' },
        { speaker: 'letterman', text: "Officers' baggage, sir. The baggage made a full recovery." },
        { speaker: 'narrator', text: "It is the first great battle for the ambulance corps of Dr. Jonathan Letterman, the army's chief surgeon. After Second Bull Run, less than three weeks ago, some of the wounded had lain on the field for a week." },
      ],
    },
    {
      id: 'mansfield_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'mansfield', text: 'My Twelfth Corps is coming up behind the left end of your line, General Hooker. Half of my men have never been under fire.', to: 'hooker' },
        { speaker: 'narrator', text: 'In the real battle General Mansfield was shot in the chest minutes later, and died the next morning. General Hooker was hit in the foot and carried off the field.' },
      ],
    },
    {
      id: 'hood_dead',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4 && side(s, 'confederate').filter((u) => u.id === 'c_wofford' || u.id === 'c_law').reduce((a, u) => a + u.hp, 0) < 110,
      lines: [
        { speaker: 'relee', text: 'General Hood, where is your division?' },
        { speaker: 'hood', text: 'Dead on the field, sir.' },
      ],
    },
    {
      id: 'sumner_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'sumner', text: "My Second Corps is crossing the creek, General McClellan. I will lead General Sedgwick's division into the West Woods myself. The rest can follow.", places: ['Upper Bridge', 'West Woods'] },
        { speaker: 'mcclellan', text: 'Good, good. But I must keep the rest of the army back as a reserve. Lee surely has a hundred thousand men behind those hills.' },
        { speaker: 'narrator', text: 'Lee had fewer than half that many. In the real battle General McClellan kept a large part of his army out of the fight all day.' },
      ],
    },
    {
      id: 'bloody_lane',
      trigger: 'afterAction',
      when: (s, ctx) => ctx?.kind === 'attack' && ctx.unit?.side === 'union' && !!ctx.target && s.terrain[ctx.target.y][ctx.target.x] === 'lane',
      lines: (s) => [
        { speaker: 'dhhill', text: "Lie low in the sunken road, men. Wait until you can see the buttons on the Yankees' coats.", places: ['Bloody Lane'] },
        unit(s, 'u_meagher')
          ? { speaker: 'meagher', text: 'Raise the colors, boys, and follow me!' }
          : { speaker: 'sumner', text: 'Keep at the rebels! They cannot stay in that sunken road forever!', places: ['Bloody Lane'] },
        { speaker: 'narrator', text: 'In the real battle, by one in the afternoon the dead lay so thick in the sunken road that it has been called Bloody Lane ever since.' },
      ],
    },
    {
      id: 'burnside_bridge',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7 && !!unit(s, 'c_toombs'),
      lines: [
        { speaker: 'mcclellan', text: 'Tell General Burnside, in the south, that he must take the bridge in front of him, whatever it costs, and take it now.', places: ["Burnside's Bridge"] },
        { speaker: 'burnside', text: 'McClellan seems to think I am not trying my best to carry this bridge.', places: ["Burnside's Bridge"] },
        { speaker: 'toombs', text: "There's only a few hundred of us Georgians up here, on the bluff above the bridge. But the bridge is so narrow that the Yankees have to come at us four men wide.", places: ["Burnside's Bridge"] },
      ],
    },
    {
      id: 'aphill_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && !!unit(s, 'c_gregg'),
      lines: [
        { speaker: 'relee', text: 'Those troops coming up the road from Boteler\'s Ford, on the Potomac, what flag do they carry?', places: ["to Boteler's Ford"] },
        { speaker: 'aphill', text: "Virginia's, sir. It is my Light Division, from Harpers Ferry. Seventeen miles since this morning, and a good many have dropped by the road. Where do you want the rest?" },
        { speaker: 'longstreet', text: 'On the right end of our line, General Hill, south of Sharpsburg, and quickly. I have hardly anybody there to stop General Burnside\'s corps.' },
      ],
    },
    {
      id: 'sharpsburg',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [
        { speaker: 'burnside', text: 'We have captured Sharpsburg! Lee is cut off from the Potomac!', places: ['Sharpsburg'] },
        { speaker: 'relee', text: 'Then we have lost the only road back to Virginia, and the army with it.', places: ['Sharpsburg'] },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'confederate') < 0.45,
      lines: [
        { speaker: 'longstreet', text: 'My own staff officers are firing the cannon, General Lee. I have never seen a line so thin.' },
        { speaker: 'relee', text: 'The line must hold until dark, General Longstreet.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'union') < 0.55,
      lines: [
        { speaker: 'sumner', text: 'My corps is cut to pieces. If we go in again and fail, there is nothing left between Lee and Washington.' },
        { speaker: 'mcclellan', text: 'Then we must be careful. Very careful.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Your win at Chantilly kept the road to Washington open, and fresh recruits came down it: Colonel Walter Phelps's brigade joins General Hooker's attack in the north.",
      unit: { id: 'u_phelps', side: 'union', type: 'infantry', name: '1st Brigade (Phelps)', leader: 'Col. Walter Phelps', x: 9, y: 0, hp: 96 },
    },
    confederate: {
      text: "Your win at Chantilly cost the Union general Pope his wagons, and your men have had something to eat. More of them have kept up: General Richard Garnett's brigade stands with General Longstreet, south of Sharpsburg.",
      unit: { id: 'c_garnett', side: 'confederate', type: 'infantry', name: "Garnett's Brigade", leader: 'Brig. Gen. Richard Garnett', x: 10, y: 11, hp: 78, order: { kind: 'hold', radius: 2 } },
    },
  },

  outro: {
    union: [
      { speaker: 'mcclellan', text: "Sharpsburg is ours, and Lee's army is broken against the Potomac. We have saved Maryland." },
      { speaker: 'narrator', text: 'In the real battle the Union army never got into Sharpsburg. General McClellan let Lee go back to Virginia the next night, and seven weeks later President Lincoln took the army away from him.' },
      { speaker: 'relee', text: "Get what you can across the Potomac, at Boteler's Ford. I will stay until the last wagon is over." },
    ],
    confederate: [
      { speaker: 'relee', text: 'We have held. The men have done all that men can do.' },
      { speaker: 'mcclellan', text: 'I think it best not to renew the attack tomorrow. The army needs rest.' },
      { speaker: 'narrator', text: 'This is how the real day ended too: Lee still held Sharpsburg. About 23,000 men were killed, wounded or missing, the bloodiest single day of the war. A day later Lee went back to Virginia, so the North could call it a victory.' },
      { speaker: 'narrator', text: 'Five days after the battle, Lincoln announced that from January 1, 1863, enslaved people in the rebelling states would be free. The war was no longer only about the Union.' },
    ],
  },
};
