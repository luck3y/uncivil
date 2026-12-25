// Battle of Fredericksburg, December 11 to 13, 1862
//
// One tile is very roughly 600 yards from north to south; the ground between the
// town and the stone wall is drawn larger than it was. North is up. The Rappahannock
// runs down the right side. The Union engineers have to bridge it at the town, under fire,
// as they did on December 11: turns 1 to 3. Turn 4 is the 12th, and the main attack is on
// the 13th, from turn 5 on. The river at the town is drawn two tiles wide for that. Lee's army holds
// the ridge on the left: Longstreet behind the stone wall at Marye's Heights in the
// north, and Jackson in the woods of Prospect Hill in the south.
//
// Real: the bridge builders shot down again and again from the cellars, the bombardment that did not help,
// and what Barksdale offered General Lee. Left out: the infantry that rowed over in the end.
//
// The Union has to take one of those two hills. Either would have opened Lee's line.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=river, stream or canal
//              F=ford  B=bridge  s=sunken road and stone wall  t=Fredericksburg
//              *=Marye's Heights and Prospect Hill

import type { GameState, Scenario, Side } from '../engine/types';
import { toBridge } from '../engine/rules';
import { FREDERICKSBURG_HISTORY } from './fredericksburgHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const FREDERICKSBURG: Scenario = {
  id: 'fredericksburg-1862',
  title: 'Fredericksburg',
  date: 'December 11 - 13, 1862',
  blurb:
    "General Ambrose Burnside never wanted to command the Union army, and now he must win before winter. He has 120,000 men and the wide Rappahannock River in front of him, and his bridges are still on their wagons. " +
    'In the houses on the other side wait riflemen from Mississippi. Behind the town are an open field, a stone wall, and the hills that General Lee holds.',
  history: FREDERICKSBURG_HISTORY,
  terrainNames: { river: 'River, stream or canal', lane: 'Stone wall', town: 'Fredericksburg', bridge: 'Bridge' },
  width: 22,
  height: 15,
  map: [
    '.f..f.h.....~.f~..f..f',
    'f..f..fh....~..~~~.f..',
    '..f..f.hs...B=tt~~==..',
    'f.f...*hs...F.tt~~.=.f',
    '.f.f..==s===B=tt~~==..',
    'f..f.=.hs...~.t.~~.f..',
    '..f.=h.f..f.~~B~~~..f.',
    '.f..=.f.f.####=..~...f',
    'f..f=..f~~B~~~B~~~~.f.',
    '..f.=.ff..#...====B===',
    '.f..=.ff..#.f.=...~~.f',
    'f...=.fhff#...=.f..~f.',
    '..f.==*hf.#.f.=....~..',
    '.f...=fhf.#...=..f.~~f',
    'f..f.===========f...~.',
  ],
  labels: [
    { text: "Marye's Heights", aka: ['the heights'], x: 6, y: 3, area: [[7, 2, 7, 5], [6, 3, 6, 3]] },
    { text: 'Stone wall', aka: ['the wall', 'that wall', 'stone wall'], x: 8.6, y: 2, area: [[8, 2, 8, 5]] },
    { text: 'Canal', x: 12, y: 0, area: [[12, 0, 12, 5]] },
    { text: 'Fredericksburg', aka: ['the town'], x: 14.5, y: 3, area: [[14, 2, 15, 5, 't']] },
    { text: 'Rappahannock River', aka: ['the river'], x: 17.5, y: 6, area: [[15, 0, 18, 8, '~B'], [16, 9, 20, 14, '~B']] },
    { text: "Lee's Hill", x: 5, y: 6, area: [[5, 6, 5, 6]] },
    { text: 'Deep Run', x: 12, y: 8, area: [[8, 8, 14, 8]] },
    { text: "Franklin's Crossing", x: 18, y: 9 },
    { text: 'Railroad', aka: ['the railroad'], x: 10.3, y: 10, area: [[10, 7, 13, 13, '#B']] },
    { text: 'Swampy woods', aka: ['those woods', 'the gap'], x: 8.7, y: 11, area: [[8, 11, 9, 13, 'f']] },
    { text: 'Richmond Road', x: 14, y: 12, area: [[14, 9, 14, 14]] },
    { text: 'Prospect Hill', aka: ['the hill'], x: 6, y: 12, area: [[6, 11, 7, 13, 'h*']] },
    { text: "Hamilton's Crossing", x: 10, y: 14 },
  ],
  firstSide: 'union',
  turnLimit: 18,
  turnLimitWinner: 'confederate',
  nights: [1, 18],
  bridgeSite: [{ x: 17, y: 2 }, { x: 16, y: 2 }, { x: 17, y: 4 }, { x: 16, y: 4 }],
  routThreshold: { union: 0.15, confederate: 0.21 },
  noRoutWhileWaiting: ['union'],
  objectives: [
    { id: 'marye', name: "Marye's Heights", x: 6, y: 3, owner: 'confederate', capturedBy: 'union' },
    { id: 'prospect', name: 'Prospect Hill', x: 6, y: 12, owner: 'confederate', capturedBy: 'union' },
  ],

  units: [
    // ---- Union: the bridge builders ----
    { id: 'u_engineers', side: 'union', type: 'engineer', name: '50th New York Engineers (Spaulding)', leader: 'Maj. Ira Spaulding', x: 18, y: 2, hp: 70 },
    { id: 'u_engineers2', side: 'union', type: 'engineer', name: '50th New York Engineers (Brainerd)', leader: 'Capt. Wesley Brainerd', x: 18, y: 4, hp: 70 },
    // ---- Union: Couch's Second Corps and Sturgis, across the river from the town ----
    { id: 'u_kimball', side: 'union', type: 'infantry', name: "Kimball's Brigade", leader: 'Brig. Gen. Nathan Kimball', x: 20, y: 2, hp: 93, order: { kind: 'defend', x: 20, y: 2, radius: 1, untilTurn: 4 } },
    { id: 'u_andrews', side: 'union', type: 'infantry', name: "Andrews's Brigade", leader: 'Col. John Andrews', x: 20, y: 3, hp: 93, order: { kind: 'defend', x: 20, y: 3, radius: 1, untilTurn: 4 } },
    { id: 'u_palmer', side: 'union', type: 'infantry', name: "Palmer's Brigade", leader: 'Col. Oliver Palmer', x: 20, y: 4, hp: 93, order: { kind: 'defend', x: 20, y: 4, radius: 1, untilTurn: 4 } },
    { id: 'u_zook', side: 'union', type: 'infantry', name: "Zook's Brigade", leader: 'Col. Samuel Zook', x: 21, y: 3, hp: 93, order: { kind: 'defend', x: 21, y: 3, radius: 1, untilTurn: 5 } },
    { id: 'u_meagher', side: 'union', type: 'infantry', name: 'Irish Brigade', leader: 'Brig. Gen. Thomas Meagher', x: 21, y: 2, hp: 93, order: { kind: 'defend', x: 21, y: 2, radius: 1, untilTurn: 5 } },
    { id: 'u_caldwell', side: 'union', type: 'infantry', name: "Caldwell's Brigade", leader: 'Brig. Gen. John Caldwell', x: 21, y: 4, hp: 93, order: { kind: 'defend', x: 21, y: 4, radius: 1, untilTurn: 5 } },
    { id: 'u_owen', side: 'union', type: 'infantry', name: 'Philadelphia Brigade (Owen)', leader: 'Col. Joshua Owen', x: 19, y: 3, hp: 93, order: { kind: 'defend', x: 19, y: 3, radius: 1, untilTurn: 4 } },
    { id: 'u_hall', side: 'union', type: 'infantry', name: "Hall's Brigade", leader: 'Col. Norman Hall', x: 19, y: 2, hp: 93, order: { kind: 'defend', x: 19, y: 2, radius: 1, untilTurn: 4 } },
    { id: 'u_sully', side: 'union', type: 'infantry', name: "Sully's Brigade", leader: 'Brig. Gen. Alfred Sully', x: 19, y: 4, hp: 93, order: { kind: 'defend', x: 19, y: 4, radius: 1, untilTurn: 4 } },
    { id: 'u_nagle', side: 'union', type: 'infantry', name: "Nagle's Brigade", leader: 'Brig. Gen. James Nagle', x: 20, y: 5, hp: 93, order: { kind: 'defend', x: 20, y: 5, radius: 1, untilTurn: 6 } },
    { id: 'u_ferrero', side: 'union', type: 'infantry', name: "Ferrero's Brigade", leader: 'Brig. Gen. Edward Ferrero', x: 19, y: 5, hp: 93, order: { kind: 'defend', x: 19, y: 5, radius: 1, untilTurn: 6 } },
    { id: 'u_hazard', side: 'union', type: 'artillery', name: 'Second Corps Guns (Hazard)', leader: 'Capt. John Hazard', x: 18, y: 1, hp: 93, order: { kind: 'defend', x: 18, y: 1, radius: 0, untilTurn: 6 } },
    { id: 'u_hunt', side: 'union', type: 'artillery', name: 'Guns across the River (Hunt)', leader: 'Brig. Gen. Henry Hunt', x: 18, y: 3, hp: 93, order: { kind: 'hold', radius: 3 } },
    { id: 'u_ambulance2', side: 'union', type: 'ambulance', name: "Second Corps Ambulances", leader: 'Under Surg. Jonathan Letterman', x: 20, y: 1, order: { kind: 'hold', radius: 2 } },

    // ---- Confederate: Longstreet, Marye's Heights ----
    { id: 'c_cobb', side: 'confederate', type: 'infantry', name: "Cobb's Georgians", leader: 'Brig. Gen. Thomas R. R. Cobb', x: 8, y: 3, order: { kind: 'defend', x: 8, y: 3, radius: 0 } },
    { id: 'c_cooke', side: 'confederate', type: 'infantry', name: "Cooke's North Carolinians", leader: 'Brig. Gen. John R. Cooke', x: 7, y: 2, order: { kind: 'defend', x: 8, y: 2, radius: 0 } },
    { id: 'c_kershaw', side: 'confederate', type: 'infantry', name: "Kershaw's South Carolinians", leader: 'Brig. Gen. Joseph Kershaw', x: 6, y: 5, order: { kind: 'defend', x: 8, y: 4, radius: 0 } },
    { id: 'c_ransom', side: 'confederate', type: 'infantry', name: "Ransom's North Carolinians", leader: 'Brig. Gen. Robert Ransom', x: 6, y: 3, order: { kind: 'defend', x: 6, y: 3, radius: 0 } },
    { id: 'c_wilcox', side: 'confederate', type: 'infantry', name: "Wilcox's Alabamians", leader: 'Brig. Gen. Cadmus Wilcox', x: 7, y: 1, order: { kind: 'defend', x: 7, y: 1, radius: 1 } },
    { id: 'c_mahone', side: 'confederate', type: 'infantry', name: "Mahone's Virginians", leader: 'Brig. Gen. William Mahone', x: 6, y: 0, order: { kind: 'defend', x: 6, y: 1, radius: 1 } },
    { id: 'c_barksdale', side: 'confederate', type: 'infantry', name: "Barksdale's Mississippians", leader: 'Brig. Gen. William Barksdale', x: 15, y: 3, order: { kind: 'defend', x: 15, y: 3, radius: 0, untilTurn: 4, then: { kind: 'defend', x: 8, y: 5, radius: 1 } } },
    { id: 'c_riflemen', side: 'confederate', type: 'sharpshooter', name: 'Riflemen in the Cellars (17th Mississippi)', leader: 'Lt. Col. John Fiser', x: 15, y: 2, hp: 60, order: { kind: 'defend', x: 15, y: 2, radius: 0, untilTurn: 4, then: { kind: 'defend', x: 8, y: 5, radius: 2 } } },
    { id: 'c_riflemen2', side: 'confederate', type: 'sharpshooter', name: 'Riflemen in the Gardens (21st Mississippi)', leader: 'Col. Benjamin Humphreys', x: 15, y: 4, hp: 60, order: { kind: 'defend', x: 15, y: 4, radius: 0, untilTurn: 4, then: { kind: 'defend', x: 7, y: 5, radius: 2 } } },
    { id: 'c_semmes', side: 'confederate', type: 'infantry', name: "Semmes's Georgians", leader: 'Brig. Gen. Paul Semmes', x: 6, y: 6, order: { kind: 'defend', x: 7, y: 5, radius: 1 } },
    { id: 'c_walton', side: 'confederate', type: 'artillery', name: 'Washington Artillery (Walton)', leader: 'Col. James Walton', x: 7, y: 3, order: { kind: 'hold', radius: 0 } },
    { id: 'c_alexander', side: 'confederate', type: 'artillery', name: "Alexander's Guns", leader: 'Lt. Col. E. Porter Alexander', x: 7, y: 5, order: { kind: 'defend', x: 7, y: 5, radius: 0 } },
    // ---- Confederate: Pickett and Hood, the center ----
    { id: 'c_kemper', side: 'confederate', type: 'infantry', name: "Kemper's Virginians", leader: 'Brig. Gen. James Kemper', x: 5, y: 8, order: { kind: 'defend', x: 6, y: 7, radius: 2, untilTurn: 11 } },
    { id: 'c_jenkins', side: 'confederate', type: 'infantry', name: "Jenkins's South Carolinians", leader: 'Brig. Gen. Micah Jenkins', x: 5, y: 7, order: { kind: 'defend', x: 6, y: 6, radius: 2, untilTurn: 11 } },
    { id: 'c_law', side: 'confederate', type: 'infantry', name: "Law's Brigade", leader: 'Brig. Gen. Evander Law', x: 8, y: 9, order: { kind: 'defend', x: 9, y: 9, radius: 2 } },
    { id: 'c_robertson', side: 'confederate', type: 'infantry', name: 'Texas Brigade (Robertson)', leader: 'Brig. Gen. Jerome Robertson', x: 7, y: 9, order: { kind: 'defend', x: 8, y: 9, radius: 2 } },
    // ---- Confederate: Jackson, Prospect Hill ----
    { id: 'c_pender', side: 'confederate', type: 'infantry', name: "Pender's North Carolinians", leader: 'Brig. Gen. William Dorsey Pender', x: 8, y: 10, order: { kind: 'defend', x: 8, y: 10, radius: 1 } },
    { id: 'c_lane', side: 'confederate', type: 'infantry', name: "Lane's North Carolinians", leader: 'Brig. Gen. James Lane', x: 9, y: 10, order: { kind: 'defend', x: 9, y: 10, radius: 1 } },
    { id: 'c_archer', side: 'confederate', type: 'infantry', name: "Archer's Tennesseans", leader: 'Brig. Gen. James Archer', x: 9, y: 12, order: { kind: 'defend', x: 8, y: 12, radius: 1 } },
    { id: 'c_gregg', side: 'confederate', type: 'infantry', name: "Gregg's South Carolinians", leader: 'Brig. Gen. Maxcy Gregg', x: 6, y: 11, order: { kind: 'defend', x: 6, y: 11, radius: 1 } },
    { id: 'c_brock', side: 'confederate', type: 'infantry', name: "Field's Virginians (Brockenbrough)", leader: 'Col. John Brockenbrough', x: 8, y: 13, order: { kind: 'defend', x: 8, y: 13, radius: 1 } },
    { id: 'c_thomas', side: 'confederate', type: 'infantry', name: "Thomas's Georgians", leader: 'Brig. Gen. Edward Thomas', x: 7, y: 10, order: { kind: 'defend', x: 7, y: 10, radius: 1 } },
    { id: 'c_atkinson', side: 'confederate', type: 'infantry', name: "Lawton's Georgians (Atkinson)", leader: 'Col. Edmund Atkinson', x: 5, y: 12, order: { kind: 'defend', x: 6, y: 12, radius: 0 } },
    { id: 'c_signal', side: 'confederate', type: 'signal', name: "Signal Station, Lee's Hill", leader: "Lee's signal officers", x: 5, y: 6, hp: 40, order: { kind: 'hold', radius: 0 } },
    { id: 'c_hoke', side: 'confederate', type: 'infantry', name: "Trimble's Brigade (Hoke)", leader: 'Col. Robert Hoke', x: 6, y: 13, order: { kind: 'defend', x: 7, y: 13, radius: 1 } },
    { id: 'c_jwalker', side: 'confederate', type: 'infantry', name: "Early's Virginians (J. A. Walker)", leader: 'Col. James A. Walker', x: 5, y: 11, order: { kind: 'defend', x: 7, y: 11, radius: 1 } },
    { id: 'c_paxton', side: 'confederate', type: 'infantry', name: 'Stonewall Brigade (Paxton)', leader: 'Brig. Gen. Elisha Paxton', x: 5, y: 10, order: { kind: 'defend', x: 6, y: 10, radius: 2 } },
    { id: 'c_ambulance2', side: 'confederate', type: 'ambulance', name: "Jackson's Infirmary Corps", leader: 'Surg. Hunter McGuire', x: 4, y: 11, order: { kind: 'hold', radius: 2 } },
    { id: 'c_rlwalker', side: 'confederate', type: 'artillery', name: 'Prospect Hill Guns (R. L. Walker)', leader: 'Lt. Col. Reuben Lindsay Walker', x: 7, y: 12, order: { kind: 'hold', radius: 0 } },
    { id: 'c_pelham', side: 'confederate', type: 'horse', name: "Pelham's Two Guns", leader: 'Maj. John Pelham', x: 12, y: 14, hp: 30, order: { kind: 'defend', x: 11, y: 14, radius: 2, untilTurn: 8 } },
    { id: 'c_fitzlee', side: 'confederate', type: 'cavalry', name: "Fitzhugh Lee's Cavalry", leader: 'Brig. Gen. Fitzhugh Lee', x: 9, y: 14, hp: 70, order: { kind: 'defend', x: 10, y: 14, radius: 2 } },
  ],

  reinforcements: [
    {
      // Reynolds's First Corps, Birney, Smith's Sixth Corps and Bayard, over the bridges south of the town
      turn: 4, side: 'union', from: 'east',
      units: [
        { id: 'u_sinclair', side: 'union', type: 'infantry', name: 'Pennsylvania Reserves, 1st (Sinclair)', leader: 'Col. William Sinclair', x: 15, y: 11, hp: 93 },
        { id: 'u_magilton', side: 'union', type: 'infantry', name: 'Pennsylvania Reserves, 2nd (Magilton)', leader: 'Col. Albert Magilton', x: 15, y: 12, hp: 93 },
        { id: 'u_cfjackson', side: 'union', type: 'infantry', name: 'Pennsylvania Reserves, 3rd (C. F. Jackson)', leader: 'Brig. Gen. Conrad Feger Jackson', x: 15, y: 13, hp: 93 },
        { id: 'u_taylor', side: 'union', type: 'infantry', name: "Gibbon's 3rd Brigade (Taylor)", leader: 'Brig. Gen. Nelson Taylor', x: 15, y: 10, hp: 93 },
        { id: 'u_lyle', side: 'union', type: 'infantry', name: "Gibbon's 2nd Brigade (Lyle)", leader: 'Col. Peter Lyle', x: 16, y: 10, hp: 93 },
        { id: 'u_root', side: 'union', type: 'infantry', name: "Gibbon's 1st Brigade (Root)", leader: 'Col. Adrian Root', x: 17, y: 10, hp: 93 },
        { id: 'u_meredith', side: 'union', type: 'infantry', name: 'Iron Brigade (Meredith)', leader: 'Brig. Gen. Solomon Meredith', x: 16, y: 13, hp: 93, order: { kind: 'defend', x: 15, y: 13, radius: 2, untilTurn: 12 } },
        { id: 'u_phelps', side: 'union', type: 'infantry', name: "Doubleday's 1st Brigade (Phelps)", leader: 'Col. Walter Phelps', x: 16, y: 12, hp: 93, order: { kind: 'defend', x: 15, y: 12, radius: 2, untilTurn: 12 } },
        { id: 'u_wainwright', side: 'union', type: 'artillery', name: 'First Corps Guns (Wainwright)', leader: 'Col. Charles Wainwright', x: 16, y: 11, hp: 93 },
        { id: 'u_ambulance1', side: 'union', type: 'ambulance', name: "First Corps Ambulances", leader: 'Under Surg. Jonathan Letterman', x: 18, y: 12, order: { kind: 'hold', radius: 2 } },
        { id: 'u_ward', side: 'union', type: 'infantry', name: "Birney's 2nd Brigade (Ward)", leader: 'Brig. Gen. J. H. Hobart Ward', x: 17, y: 11, hp: 93, order: { kind: 'defend', x: 16, y: 11, radius: 2, untilTurn: 9 } },
        { id: 'u_berry', side: 'union', type: 'infantry', name: "Birney's 3rd Brigade (Berry)", leader: 'Brig. Gen. Hiram Berry', x: 17, y: 12, hp: 93, order: { kind: 'defend', x: 16, y: 12, radius: 2, untilTurn: 9 } },
        { id: 'u_robinson', side: 'union', type: 'infantry', name: "Birney's 1st Brigade (Robinson)", leader: 'Brig. Gen. John Robinson', x: 16, y: 9, hp: 93, order: { kind: 'defend', x: 16, y: 10, radius: 2, untilTurn: 10 } },
        { id: 'u_torbert', side: 'union', type: 'infantry', name: 'New Jersey Brigade (Torbert)', leader: 'Col. Alfred Torbert', x: 14, y: 9, hp: 93, order: { kind: 'defend', x: 14, y: 7, radius: 2 } },
        { id: 'u_cake', side: 'union', type: 'infantry', name: "Brooks's 2nd Brigade (Cake)", leader: 'Col. Henry Cake', x: 15, y: 9, hp: 93, order: { kind: 'defend', x: 14, y: 9, radius: 2 } },
        { id: 'u_bayard', side: 'union', type: 'cavalry', name: "Bayard's Cavalry", leader: 'Brig. Gen. George Bayard', x: 17, y: 9, hp: 65, order: { kind: 'defend', x: 16, y: 10, radius: 3 } },
      ],
    },
    {
      turn: 9, side: 'union',
      units: [
        { id: 'u_barnes', side: 'union', type: 'infantry', name: "Griffin's 1st Brigade (Barnes)", leader: 'Col. James Barnes', x: 20, y: 2, hp: 93 },
        { id: 'u_sweitzer', side: 'union', type: 'infantry', name: "Griffin's 2nd Brigade (Sweitzer)", leader: 'Col. Jacob Sweitzer', x: 20, y: 3, hp: 93 },
        { id: 'u_stockton', side: 'union', type: 'infantry', name: "Griffin's 3rd Brigade (Stockton)", leader: 'Col. Thomas Stockton', x: 20, y: 4, hp: 93 },
      ],
    },
    {
      turn: 11, side: 'union',
      units: [
        { id: 'u_tyler', side: 'union', type: 'infantry', name: "Humphreys's 1st Brigade (Tyler)", leader: 'Brig. Gen. Erastus Tyler', x: 20, y: 2, hp: 93 },
        { id: 'u_allabach', side: 'union', type: 'infantry', name: "Humphreys's 2nd Brigade (Allabach)", leader: 'Col. Peter Allabach', x: 20, y: 4, hp: 93 },
      ],
    },
  ],

  characters: [
    { id: 'burnside', name: 'Ambrose Burnside', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 24, y: 4 } },
    { id: 'couch', name: 'Darius Couch', title: 'Maj. Gen., Second Corps', side: 'union', units: ['u_kimball', 'u_andrews', 'u_palmer', 'u_zook', 'u_caldwell', 'u_owen', 'u_hall', 'u_sully', 'u_hazard'] },
    { id: 'meagher', name: 'Thomas F. Meagher', title: 'Brig. Gen., Irish Brigade', side: 'union', units: ['u_meagher'] },
    { id: 'franklin', name: 'William Franklin', title: 'Maj. Gen., Left Grand Division', side: 'union', units: ['u_cake', 'u_torbert', 'u_bayard'] },
    { id: 'meade', name: 'George Meade', title: 'Maj. Gen., Pennsylvania Reserves', side: 'union', units: ['u_sinclair', 'u_magilton', 'u_cfjackson'] },
    { id: 'hooker', name: 'Joseph Hooker', title: 'Maj. Gen., Center Grand Division', side: 'union', units: ['u_tyler', 'u_allabach', 'u_barnes', 'u_sweitzer', 'u_stockton'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 5, y: 6 } },
    { id: 'longstreet', name: 'James Longstreet', title: 'Lt. Gen., First Corps', side: 'confederate', units: ['c_ransom', 'c_cooke', 'c_cobb', 'c_kershaw', 'c_semmes'] },
    { id: 'alexander', name: 'E. Porter Alexander', title: 'Lt. Col., artillery', side: 'confederate', units: ['c_alexander', 'c_walton'] },
    { id: 'jackson', name: 'Stonewall Jackson', title: 'Lt. Gen., Second Corps', side: 'confederate', units: ['c_atkinson', 'c_rlwalker', 'c_hoke', 'c_paxton'] },
    { id: 'stuart', name: 'J. E. B. Stuart', title: 'Maj. Gen., cavalry', side: 'confederate', units: ['c_fitzlee', 'c_pelham'] },
    { id: 'willcox', name: 'Orlando B. Willcox', title: 'Commanding IX Corps', side: 'union', units: ['u_nagle', 'u_ferrero'] },
    { id: 'birney', name: 'David B. Birney', title: 'Commanding 1st Division, III Corps', side: 'union', units: ['u_robinson', 'u_ward', 'u_berry'] },
    { id: 'hunt', name: 'Henry J. Hunt', title: 'Brig. Gen., chief of artillery', side: 'union', units: ['u_hunt'] },
    { id: 'kershaw', name: 'Joseph B. Kershaw', title: 'Brig. Gen., Kershaw\'s South Carolinians', side: 'confederate', units: ['c_kershaw'] },
    { id: 'cwilcox', name: 'Cadmus M. Wilcox', title: 'Brig. Gen., Wilcox\'s Alabamians', side: 'confederate', units: ['c_wilcox'] },
    { id: 'hmcguire', name: 'Hunter McGuire', title: "Surgeon, medical director of Jackson's corps", side: 'confederate', units: ['c_ambulance2'] },
    { id: 'narrator', name: 'December 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Ambrose Burnside, and you command the Union army. It is before dawn on December 11, and you have far more men than General Robert E. Lee, who holds the hills on the left of the map. But the Rappahannock River is between you.",
      "Have your two crews of engineers build two bridges to the town of Fredericksburg, where the dashed squares are. Each takes about three turns. Confederate riflemen in the houses will shoot at them, so fire back with your cannon, which reach across the river.",
      "Maj. Gen. William Franklin's men cross on a bridge of their own, Franklin's Crossing, south of the town, on turn 4. The main attack begins on turn 5.",
      "There are two ways through Lee's line: Marye's Heights in the north, behind the town and a stone wall, and Prospect Hill in the south, in the woods.",
      'Keep the Confederates on both hills busy, so that neither can help the other, and choose one hill to take.',
      "Lieutenant General Stonewall Jackson's corps holds Prospect Hill. There is a gap in his line, in the swampy woods beside Prospect Hill, by the railroad.",
      "VICTORY: If your infantry captures Marye's Heights or Prospect Hill (which takes two or more turns), or you break the Confederate army (reduce it below 21% strength), then you have won.",
      'DEFEAT: If you fail to win within 18 turns, or fall below 15% strength after turn 11, then your army must go back over the river and you will lose.',
    ],
    confederate: [
      "You are General Robert E. Lee, and your army is on the best ground that it ever held. The Union army is on the far side of the Rappahannock River, and wants to build bridges to the town of Fredericksburg.",
      "Brig. Gen. William Barksdale's Mississippians are in the houses there. Shoot at the bridge builders for as long as you can, and then get back to the stone wall. Nobody can stop the enemy at Franklin's Crossing, south of the town.",
      'Lt. Gen. James Longstreet holds the stone wall and Marye\'s Heights in the north. Lt. Gen. Stonewall Jackson holds Prospect Hill and its woods in the south, where there is more cover for the enemy too.',
      'You have few reserves. The brigades of Maj. Gen. George Pickett and Maj. Gen. John Bell Hood, in the center, can help either hill, but not both.',
      'Union reinforcements cross the river south of the town on turn 4, and come up behind the town on turns 9 and 11.',
      "VICTORY: If you hold both Marye's Heights and Prospect Hill for 18 turns, or break the Union army (reduce it below 15% strength after turn 11), then you have won.",
      "DEFEAT: If you lose Marye's Heights or Prospect Hill, or fall below 21% strength, then your line is broken and you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'December 11, before dawn. The Union army has waited three weeks for the boats that carry its bridges. General Lee has used the time to fill the hills behind Fredericksburg with men and cannon.' },
        { speaker: 'burnside', text: 'Major Spaulding, your New York engineers will lay two bridges over the Rappahannock River to the town. Tie the boats side by side, and put planks on top.', to: '', units: ['u_engineers', 'u_engineers2'] },
        { speaker: 'narrator', text: 'The builders have no rifles in their hands, and they hammer in the fog. In the cellars of the houses across the river, Mississippians are listening.', units: ['c_riflemen', 'c_riflemen2', 'c_barksdale'] },
      ],
    },
    {
      id: 'under_fire',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && !!(unit(s, 'c_riflemen') || unit(s, 'c_riflemen2')) && toBridge(s).length > 0,
      lines: [
        { speaker: 'hunt', text: 'The riflemen in the houses are shooting down the bridge builders, General Burnside. My cannon can reach the town from here.', to: 'burnside', units: ['c_riflemen', 'c_riflemen2'] },
        { speaker: 'burnside', text: 'Then fire on the houses, and keep the engineers building. The army cannot cross until the last boat is in its place.', to: 'hunt' },
      ],
    },
    {
      // he said it, or something very near it
      id: 'dead_yankees',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2 && !!unit(s, 'c_barksdale') && toBridge(s).length > 0,
      lines: [
        { speaker: 'longstreet', text: 'How long can General Barksdale hold the town with one brigade of Mississippians?', to: 'relee', units: ['c_barksdale', 'c_riflemen', 'c_riflemen2'] },
        { speaker: 'relee', text: 'He sends word that if I want a bridge of dead Yankees, he can furnish me with one. I only want the time, General. Have him come back to the stone wall by tomorrow.', to: 'longstreet', places: ['Stone wall'] },
      ],
    },
    {
      id: 'bridge_done',
      trigger: 'afterAction',
      when: (s) => [2, 4].some((y) => !toBridge(s).some((p) => p.y === y)),
      lines: (s) => [
        { speaker: 'hunt', text: 'The last boat is in its place, General Burnside. There is a bridge to Fredericksburg!', to: 'burnside', places: [2, 4].filter((y) => !toBridge(s).some((p) => p.y === y)).flatMap((y) => [{ x: 16, y }, { x: 17, y }]) },
        { speaker: 'couch', text: 'Second Corps, over the river! Clear the town house by house.' },
      ],
    },
    {
      id: 'franklin_over',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'narrator', text: "December 12. General Franklin's sixty thousand men have crossed the Rappahannock River on their own bridge south of the town, where there were no houses for riflemen to hide in.", places: ["Franklin's Crossing"] },
        { speaker: 'franklin', text: 'My men are over the river, General Burnside, in front of Prospect Hill. When do we attack?', to: 'burnside', places: ['Prospect Hill'] },
        { speaker: 'burnside', text: 'Tomorrow, when everybody is across.', to: 'franklin' },
      ],
    },
    {
      id: 'thirteenth',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'narrator', text: 'December 13. The town of Fredericksburg has been shelled and looted. Now fog lies over the river, and nobody can see anything.' },
        { speaker: 'burnside', text: 'General Franklin, you have the south end of our line. Send a division at least against the rebels at Prospect Hill, and keep it well supported.', to: 'franklin' },
        { speaker: 'franklin', text: 'One division, General Meade? I have sixty thousand men here. Does General Burnside want an attack or not?', to: 'meade' },
        { speaker: 'longstreet', text: "Colonel Alexander, there is an idle cannon over there. Could you not use it to cover the field in front of Marye's Heights?", to: 'alexander' },
        { speaker: 'alexander', text: 'General, we comb that field already. When we open fire, a chicken could not live on it.', places: ['Stone wall'] },
      ],
    },
    {
      id: 'pelham',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6 && !!unit(s, 'c_pelham'),
      lines: [
        { speaker: 'stuart', text: 'Major John Pelham of my cavalry has gone out in front of our line with two cannon, by the Richmond Road, to hold up the whole left wing of the Union army. Tell him that he can come back.' },
        { speaker: 'narrator', text: '"Tell the General that I can hold my ground," said Major Pelham. He was twenty-four.' },
        { speaker: 'relee', text: 'It is glorious to see such courage in one so young.' },
      ],
    },
    {
      id: 'first_wave',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'burnside', text: "The fog is lifting. General Couch, your corps is in the town. Take Marye's Heights, the hill behind it." },
        { speaker: 'couch', text: 'Out of the town, across the canal on three little bridges, and then uphill over open ground to the stone wall. General French\'s division goes first, and General Hancock\'s right behind it.' },
      ],
    },
    {
      id: 'irish_brigade',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8 && !!unit(s, 'u_meagher'),
      lines: [
        { speaker: 'meagher', text: 'Irish Brigade! Our green flags are in tatters, boys, so put a sprig of boxwood in your caps. Let them see who is coming!' },
        { speaker: 'narrator', text: 'Behind the stone wall stood Confederates from Georgia, and many of those were Irish too. They are said to have groaned: "Oh God, it is Meagher\'s fellows."' },
      ],
    },
    {
      id: 'meades_gap',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 9 && !!(unit(s, 'u_sinclair') || unit(s, 'u_magilton') || unit(s, 'u_cfjackson')),
      lines: [
        { speaker: 'meade', text: 'The rebels have left a gap at those swampy woods beside Prospect Hill, because they thought nobody could get through the mud. My Pennsylvanians can.' },
        { speaker: 'meade', text: "But I have one division, General Franklin, and behind that gap is Stonewall Jackson's whole corps. Who is coming to support me?", to: 'franklin' },
        { speaker: 'jackson', text: 'Let the Yankees come closer to Prospect Hill. Then give them the bayonet.' },
        { speaker: 'narrator', text: 'In the real battle nobody came. General Meade\'s division broke through the line alone, and was driven out again. "Did they think my division could whip Lee\'s whole army?" he asked afterward.' },
      ],
    },
    {
      id: 'every_man',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'relee', text: 'General Longstreet, the enemy is massing again in front of your stone wall. I am afraid that they will break your line.', to: 'longstreet' },
        { speaker: 'longstreet', text: 'Put every man they have on that field, General, and give me enough ammunition, and I will stop them all. But look to the south, to Prospect Hill, where General Jackson is.' },
      ],
    },
    {
      // Letterman's system and McGuire's release of captured surgeons are real. The words are invented.
      id: 'surgeons',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 12 && !!unit(s, 'c_ambulance2'),
      lines: [
        { speaker: 'hmcguire', text: 'General Jackson, some of the Union surgeons may fall into our hands today. I should like to send them home again, as we did at Winchester in the spring.', to: 'jackson' },
        { speaker: 'jackson', text: 'A surgeon makes war on nobody. Send them back.', to: 'hmcguire' },
        { speaker: 'narrator', text: "In May 1862, at Winchester in Virginia, Dr. McGuire had General Jackson free seven captured Union surgeons. By June both armies were letting each other's surgeons go." },
      ],
    },
    {
      id: 'couch_steeple',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11,
      lines: [
        { speaker: 'couch', text: 'I have been up in the tower of the courthouse, and I can see the whole field below the stone wall. Nobody can cross it standing up.' },
        { speaker: 'narrator', text: 'In the real battle each Union brigade went up to the stone wall behind the last. The wounded held on to the legs of those who passed, and begged them not to go on.' },
      ],
    },
    {
      id: 'well_that_war',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 12,
      lines: [
        { speaker: 'relee', text: 'It is well that war is so terrible. We should grow too fond of it.' },
      ],
    },
    {
      id: 'hooker_objects',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 13,
      lines: [
        { speaker: 'hooker', text: 'I have looked at that stone wall below Marye\'s Heights myself, General Burnside, and I beg you to stop this.', to: 'burnside' },
        { speaker: 'burnside', text: "Marye's Heights must be captured this evening." },
        { speaker: 'hooker', text: 'Then take off your knapsacks, men, and do not stop to fire. I shall lose as many as my orders require.', to: '' },
      ],
    },
    {
      id: 'dusk',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 17,
      lines: [
        { speaker: 'burnside', text: 'Tomorrow I will lead my old corps, the Ninth, against that stone wall myself.' },
        { speaker: 'couch', text: 'Nobody here will let you, sir.', to: 'burnside' },
      ],
    },
    {
      id: 'hill_taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: (s) => [
        s.objectives.some((o) => o.id === 'prospect' && o.owner === 'union')
          ? { speaker: 'meade', text: 'We have captured Prospect Hill! Lee has nothing left between here and Richmond!' }
          : { speaker: 'couch', text: "We have captured Marye's Heights! Lee has nothing left between here and Richmond!" },
        { speaker: 'relee', text: 'It is all my fault. Get the wagons on the road.', to: '' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 6 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'franklin', text: 'All of my men at the south end of the line are in action, General Burnside. I cannot attack again.' },
        { speaker: 'burnside', text: 'Oh, those men! Those men over there! I think of them all the time.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 6 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'jackson', text: 'My line at Prospect Hill is thin, but it is still there.' },
        { speaker: 'relee', text: 'It only has to hold until dark, General Jackson.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Your win at Prairie Grove has kept Missouri safe, and nobody has to be sent west: Colonel Rush Hawkins's brigade, with its New York Zouaves in their red and blue, waits to cross to Fredericksburg too.",
      unit: { id: 'u_hawkins', side: 'union', type: 'infantry', name: "Getty's 1st Brigade (Hawkins)", leader: 'Col. Rush Hawkins', x: 20, y: 6, hp: 85, order: { kind: 'defend', x: 20, y: 6, radius: 1, untilTurn: 6 } },
    },
    confederate: {
      text: "Your win at Prairie Grove has opened the road to Missouri, and the government in Washington is looking the wrong way: General George T. Anderson's Georgians stand ready in the center.",
      unit: { id: 'c_gtanderson', side: 'confederate', type: 'infantry', name: "Anderson's Georgians", leader: 'Brig. Gen. George T. Anderson', x: 5, y: 9, hp: 85, order: { kind: 'defend', x: 6, y: 9, radius: 2 } },
    },
  },

  outro: {
    union: [
      { speaker: 'burnside', text: "We are through Lee's line! And I told the president that I was not fit for this command." },
      { speaker: 'hooker', text: 'I was going to tell him the same about you, sir.', to: 'burnside' },
      { speaker: 'narrator', text: 'The road to Richmond is open, and it is not yet Christmas. In the real battle no Union soldier even reached the stone wall. General Burnside went back over the river two days later, and lost his command in January.' },
    ],
    confederate: [
      { speaker: 'longstreet', text: 'The Yankees came at us all day, General Lee, and both of the hills are still ours.' },
      { speaker: 'narrator', text: 'In the real battle too, both hills held, and no Union soldier reached the stone wall. The night after was freezing, and thousands lay on the field. In the morning a young sergeant from South Carolina, Richard Kirkland, climbed over the stone wall with all the canteens that he could carry, and gave water to his enemies. Nobody fired.' },
    ],
  },
};
