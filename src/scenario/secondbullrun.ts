// Second Battle of Bull Run (Second Manassas), August 28-30, 1862
//
// One tile is very roughly 500 yards. North is up. The Warrenton Turnpike crosses
// the map from the lower left to the Stone Bridge over Bull Run on the right. Jackson
// holds the bed of a railroad that was never finished, from Sudley Church down to the
// Deep Cut near Brawner's farm. Longstreet comes in from the left.
//
// Pope has to break Jackson before Longstreet breaks him. If he has not done it by the
// evening of the third day, he has to retreat, as he really did.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=Bull Run  F=ford  B=Stone Bridge
//              s=unfinished railroad  o=house or church  *=Deep Cut and Henry Hill

import type { GameState, Scenario, Side } from '../engine/types';
import { SECOND_BULL_RUN_HISTORY } from './secondbullrunHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const SECOND_BULL_RUN: Scenario = {
  id: 'second-bull-run-1862',
  title: 'Second Bull Run',
  date: 'August 28-30, 1862',
  blurb:
    'The Confederate general Stonewall Jackson has marched around the Union army, burned its supplies and vanished. General John Pope, who commands the Union army, has found him again, close to the old ' +
    'battlefield of Bull Run, and is sure that he has him in a trap. But General Longstreet is on the way, with the other half of General Lee\'s army.',
  history: SECOND_BULL_RUN_HISTORY,
  terrainNames: { river: 'Bull Run', lane: 'Unfinished railroad', road: 'Road', bridge: 'Stone Bridge' },
  width: 22,
  height: 15,
  map: [
    'ff.ff.fff.ff.f.=.~...f',
    'f..ff.hh.ff.fo.=.~~..f',
    '..f..hh.f.ssss.=..F.f.',
    'f..f..f.f.sff..=..~~..',
    '.f..f..fsss.f.f=h..~.f',
    'f..f..f.s.f..h.=h..~~.',
    '..f..fsss....h.=..f.~.',
    'f..o..*.....f.o=====B=',
    '.f..f....f.=====.h..~.',
    'f..f..f.=o==.f.=.*h.~~',
    '..f.=====.f..hh=.h...f',
    '=====.f..ff.fh.=..f..f',
    '.f..f..f..f..f.=.f..f.',
    'f..f..f..f..f..=f..f.f',
    '.f..f.....f..f.=..f..f',
  ],
  labels: [
    { text: 'Stony Ridge', x: 6.5, y: 1, area: [[5, 1, 7, 2, 'h']] },
    { text: 'Sudley Church', x: 13, y: 1 },
    { text: 'Unfinished railroad', aka: ['the railroad', 'that railroad'], x: 9, y: 4, area: [[6, 2, 13, 6, 's']] },
    { text: 'Matthews Hill', x: 16.5, y: 5, area: [[16, 4, 16, 5]] },
    { text: 'Dogan Ridge', x: 13, y: 6, area: [[13, 5, 13, 6]] },
    { text: 'Deep Cut', x: 6, y: 7 },
    { text: "Brawner's farm", aka: ["this farmer's orchard"], x: 3, y: 7 },
    { text: 'Stone Bridge', x: 20, y: 7 },
    { text: 'Groveton', x: 9, y: 9 },
    { text: 'Henry Hill', x: 17, y: 9, area: [[17, 8, 18, 10, 'h*']] },
    { text: 'Chinn Ridge', x: 13.5, y: 10, area: [[13, 10, 14, 11, 'h']] },
    { text: 'Warrenton Turnpike', aka: ['the turnpike'], x: 6, y: 10, area: [[0, 11, 4, 11], [4, 10, 8, 10], [8, 9, 11, 9], [11, 8, 15, 8], [15, 7, 20, 7]] },
    { text: 'Sudley Road', x: 15, y: 12, area: [[15, 0, 15, 14]] },
    { text: 'to Gainesville', x: 1, y: 11, area: [[0, 11, 0, 11]] },
  ],
  firstSide: 'confederate',
  turnLimit: 15,
  turnLimitWinner: 'confederate',
  nights: [2],
  // Real: Starke's and Johnson's men ran out at the Deep Cut on August 30, and threw rocks. Which others did is not sure.
  rocks: { from: 11, until: 12, units: ['c_starke', 'c_bjohnson', 'c_ataliaferro', 'c_baylor'] },
  routThreshold: { union: 0.15, confederate: 0.22 },
  noRoutWhileWaiting: ['union', 'confederate'],
  objectives: [
    { id: 'deepcut', name: 'Deep Cut', x: 6, y: 7, owner: 'confederate', capturedBy: 'union' },
    { id: 'henryhill', name: 'Henry Hill', x: 17, y: 9, owner: 'union', capturedBy: 'confederate' },
  ],

  units: [
    // ---- Union: King's division, on the turnpike ----
    { id: 'u_gibbon', side: 'union', type: 'infantry', name: 'Black Hat Brigade (Gibbon)', leader: 'Brig. Gen. John Gibbon', x: 5, y: 10, order: { kind: 'defend', x: 6, y: 10, radius: 1, untilTurn: 2 } },
    { id: 'u_doubleday', side: 'union', type: 'infantry', name: "King's 2nd Brigade (Doubleday)", leader: 'Brig. Gen. Abner Doubleday', x: 6, y: 10, hp: 80, order: { kind: 'defend', x: 7, y: 10, radius: 1, untilTurn: 2 } },
    { id: 'u_patrick', side: 'union', type: 'infantry', name: "King's 3rd Brigade (Patrick)", leader: 'Brig. Gen. Marsena Patrick', x: 4, y: 11, hp: 80, order: { kind: 'defend', x: 8, y: 11, radius: 1, untilTurn: 3 } },
    { id: 'u_sullivan', side: 'union', type: 'infantry', name: "King's 1st Brigade (Sullivan)", leader: 'Col. Timothy Sullivan', x: 9, y: 9, order: { kind: 'defend', x: 10, y: 9, radius: 1, untilTurn: 3 } },
    // ---- Union: Sigel's corps ----
    { id: 'u_schimmel', side: 'union', type: 'infantry', name: "Schurz's 1st Brigade (Schimmelfennig)", leader: 'Col. Alexander Schimmelfennig', x: 15, y: 5, order: { kind: 'defend', x: 15, y: 5, radius: 1, untilTurn: 2 } },
    { id: 'u_krzyz', side: 'union', type: 'infantry', name: "Schurz's 2nd Brigade (Krzyzanowski)", leader: 'Col. Wlodzimierz Krzyzanowski', x: 15, y: 6, order: { kind: 'defend', x: 15, y: 6, radius: 1, untilTurn: 2 } },
    { id: 'u_milroy', side: 'union', type: 'infantry', name: "Milroy's Independent Brigade", leader: 'Brig. Gen. Robert Milroy', x: 13, y: 7, order: { kind: 'defend', x: 13, y: 7, radius: 1, untilTurn: 2 } },
    { id: 'u_stahel', side: 'union', type: 'infantry', name: "Schenck's 1st Brigade (Stahel)", leader: 'Brig. Gen. Julius Stahel', x: 13, y: 8, order: { kind: 'defend', x: 13, y: 8, radius: 1, untilTurn: 2 } },
    { id: 'u_mclean', side: 'union', type: 'infantry', name: 'Ohio Brigade (McLean)', leader: 'Col. Nathaniel McLean', x: 14, y: 10, order: { kind: 'defend', x: 14, y: 10, radius: 1 } },
    { id: 'u_koltes', side: 'union', type: 'infantry', name: "Steinwehr's Brigade (Koltes)", leader: 'Col. John Koltes', x: 15, y: 9, order: { kind: 'defend', x: 16, y: 9, radius: 1 } },
    { id: 'u_sigelguns', side: 'union', type: 'artillery', name: "Sigel's Guns", leader: 'Capt. Hubert Dilger', x: 14, y: 6, order: { kind: 'defend', x: 13, y: 6, radius: 0 } },
    // ---- Union: Reynolds's Pennsylvania Reserves ----
    { id: 'u_meade', side: 'union', type: 'infantry', name: 'Pennsylvania Reserves, 1st (Meade)', leader: 'Brig. Gen. George Meade', x: 14, y: 11, order: { kind: 'defend', x: 13, y: 10, radius: 1 } },
    { id: 'u_seymour', side: 'union', type: 'infantry', name: 'Pennsylvania Reserves, 2nd (Seymour)', leader: 'Brig. Gen. Truman Seymour', x: 14, y: 12, order: { kind: 'defend', x: 13, y: 11, radius: 1 } },
    { id: 'u_hardin', side: 'union', type: 'infantry', name: 'Pennsylvania Reserves, 3rd (Hardin)', leader: 'Col. Martin Hardin', x: 15, y: 11, order: { kind: 'defend', x: 17, y: 9, radius: 0 } },
    { id: 'u_buford', side: 'union', type: 'cavalry', name: "Buford's Cavalry", leader: 'Brig. Gen. John Buford', x: 15, y: 13, hp: 70, order: { kind: 'defend', x: 15, y: 12, radius: 3 } },

    // ---- Confederate: Jackson's old division ----
    { id: 'c_baylor', side: 'confederate', type: 'infantry', name: 'Stonewall Brigade (Baylor)', leader: 'Col. William Baylor', x: 4, y: 7, hp: 92, order: { kind: 'defend', x: 4, y: 8, radius: 2, untilTurn: 2 } },
    { id: 'c_bjohnson', side: 'confederate', type: 'infantry', name: "Jones's Virginians (B. T. Johnson)", leader: 'Col. Bradley T. Johnson', x: 6, y: 6, hp: 92, order: { kind: 'defend', x: 6, y: 6, radius: 1 } },
    { id: 'c_ataliaferro', side: 'confederate', type: 'infantry', name: "Taliaferro's Brigade", leader: 'Col. Alexander Taliaferro', x: 4, y: 6, hp: 92, order: { kind: 'defend', x: 5, y: 7, radius: 1 } },
    { id: 'c_starke', side: 'confederate', type: 'infantry', name: "Starke's Louisianans (Stafford)", leader: 'Brig. Gen. William Starke', x: 6, y: 7, hp: 92, order: { kind: 'defend', x: 6, y: 7, radius: 0 } },
    // ---- Confederate: Ewell's division ----
    { id: 'c_lawton', side: 'confederate', type: 'infantry', name: "Lawton's Georgians", leader: 'Brig. Gen. Alexander Lawton', x: 5, y: 6, hp: 92, order: { kind: 'defend', x: 7, y: 6, radius: 1 } },
    { id: 'c_trimble', side: 'confederate', type: 'infantry', name: "Trimble's Brigade", leader: 'Brig. Gen. Isaac Trimble', x: 7, y: 5, hp: 92, order: { kind: 'defend', x: 8, y: 6, radius: 1 } },
    { id: 'c_early', side: 'confederate', type: 'infantry', name: "Early's Virginians", leader: 'Brig. Gen. Jubal Early', x: 5, y: 5, hp: 92, order: { kind: 'defend', x: 8, y: 5, radius: 1 } },
    { id: 'c_forno', side: 'confederate', type: 'infantry', name: "Hays's Louisianans (Forno)", leader: 'Col. Henry Forno', x: 6, y: 4, hp: 92, order: { kind: 'defend', x: 7, y: 5, radius: 1 } },
    // ---- Confederate: Hill's Light Division ----
    { id: 'c_archer', side: 'confederate', type: 'infantry', name: "Archer's Tennesseans", leader: 'Brig. Gen. James Archer', x: 9, y: 4, hp: 92, order: { kind: 'defend', x: 9, y: 4, radius: 1 } },
    { id: 'c_pender', side: 'confederate', type: 'infantry', name: "Pender's North Carolinians", leader: 'Brig. Gen. William Dorsey Pender', x: 9, y: 3, hp: 92, order: { kind: 'defend', x: 9, y: 3, radius: 1 } },
    { id: 'c_thomas', side: 'confederate', type: 'infantry', name: "Thomas's Georgians", leader: 'Col. Edward Thomas', x: 10, y: 3, hp: 92, order: { kind: 'defend', x: 10, y: 3, radius: 1 } },
    { id: 'c_field', side: 'confederate', type: 'infantry', name: "Field's Virginians", leader: 'Brig. Gen. Charles Field', x: 10, y: 2, hp: 92, order: { kind: 'defend', x: 11, y: 2, radius: 1 } },
    { id: 'c_gregg', side: 'confederate', type: 'infantry', name: "Gregg's South Carolinians", leader: 'Brig. Gen. Maxcy Gregg', x: 12, y: 2, hp: 92, order: { kind: 'defend', x: 12, y: 2, radius: 1 } },
    { id: 'c_branch', side: 'confederate', type: 'infantry', name: "Branch's North Carolinians", leader: 'Brig. Gen. Lawrence Branch', x: 11, y: 1, hp: 92, order: { kind: 'defend', x: 13, y: 1, radius: 0 } },
    // ---- Confederate: Jackson's guns and horsemen ----
    { id: 'c_crutchfield', side: 'confederate', type: 'artillery', name: "Jackson's Guns (Crutchfield)", leader: 'Col. Stapleton Crutchfield', x: 5, y: 4, hp: 92, order: { kind: 'defend', x: 6, y: 5, radius: 1 } },
    { id: 'c_pelham', side: 'confederate', type: 'horse', name: "Pelham's Horse Artillery", leader: 'Capt. John Pelham', x: 3, y: 6, hp: 47, order: { kind: 'defend', x: 13, y: 0, radius: 2 } },
    { id: 'c_fitzlee', side: 'confederate', type: 'cavalry', name: "Fitzhugh Lee's Cavalry", leader: 'Brig. Gen. Fitzhugh Lee', x: 13, y: 0, hp: 65, order: { kind: 'defend', x: 14, y: 0, radius: 1 } },
    { id: 'c_signal', side: 'confederate', type: 'signal', name: 'Signal Station, Stony Ridge', leader: 'Capt. J. L. Bartlett', x: 6, y: 1, hp: 40, order: { kind: 'hold', radius: 0 } },
    // ---- both armies: the ambulances ----
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Army of Virginia Ambulances', leader: 'Surg. Thomas McParlin', x: 16, y: 8, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: "Jackson's Infirmary Corps", leader: 'Surg. Hunter McGuire', x: 4, y: 5, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 4, side: 'union',
      units: [
        { id: 'u_robinson', side: 'union', type: 'infantry', name: "Kearny's 1st Brigade (Robinson)", leader: 'Brig. Gen. John Robinson', x: 19, y: 7, order: { kind: 'defend', x: 13, y: 3, radius: 1, untilTurn: 9 } },
        { id: 'u_birney', side: 'union', type: 'infantry', name: "Kearny's 2nd Brigade (Birney)", leader: 'Brig. Gen. David Birney', x: 18, y: 7, order: { kind: 'defend', x: 14, y: 2, radius: 1, untilTurn: 9 } },
        { id: 'u_poe', side: 'union', type: 'infantry', name: "Kearny's 3rd Brigade (Poe)", leader: 'Col. Orlando Poe', x: 21, y: 7, hp: 80, order: { kind: 'defend', x: 14, y: 3, radius: 1, untilTurn: 9 } },
        { id: 'u_grover', side: 'union', type: 'infantry', name: "Hooker's 1st Brigade (Grover)", leader: 'Brig. Gen. Cuvier Grover', x: 17, y: 7 },
        { id: 'u_ntaylor', side: 'union', type: 'infantry', name: "Hooker's 2nd Brigade (Taylor)", leader: 'Col. Nelson Taylor', x: 16, y: 7 },
        { id: 'u_carr', side: 'union', type: 'infantry', name: "Hooker's 3rd Brigade (Carr)", leader: 'Col. Joseph Carr', x: 18, y: 6 },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_nagle', side: 'union', type: 'infantry', name: "Reno's 1st Brigade (Nagle)", leader: 'Col. James Nagle', x: 19, y: 7 },
        { id: 'u_ferrero', side: 'union', type: 'infantry', name: "Reno's 2nd Brigade (Ferrero)", leader: 'Col. Edward Ferrero', x: 18, y: 7 },
        { id: 'u_leasure', side: 'union', type: 'infantry', name: "Stevens's 2nd Brigade (Leasure)", leader: 'Col. Daniel Leasure', x: 21, y: 7, hp: 80 },
      ],
    },
    {
      turn: 5, side: 'confederate',
      units: [
        { id: 'c_wofford', side: 'confederate', type: 'infantry', name: 'Texas Brigade (Wofford)', leader: 'Col. William Wofford', x: 3, y: 11, hp: 92, order: { kind: 'defend', x: 5, y: 10, radius: 2, untilTurn: 7 } },
        { id: 'c_law', side: 'confederate', type: 'infantry', name: "Whiting's Brigade (Law)", leader: 'Col. Evander Law', x: 2, y: 10, hp: 92, order: { kind: 'defend', x: 4, y: 9, radius: 2, untilTurn: 7 } },
        { id: 'c_evans', side: 'confederate', type: 'infantry', name: "Evans's South Carolinians", leader: 'Brig. Gen. Nathan Evans', x: 1, y: 11, hp: 92, order: { kind: 'defend', x: 4, y: 11, radius: 2, untilTurn: 7 } },
        { id: 'c_corse', side: 'confederate', type: 'infantry', name: "Kemper's Virginians (Corse)", leader: 'Col. Montgomery Corse', x: 1, y: 12, hp: 92, order: { kind: 'defend', x: 4, y: 12, radius: 2, untilTurn: 7 } },
        { id: 'c_jenkins', side: 'confederate', type: 'infantry', name: "Jenkins's South Carolinians", leader: 'Brig. Gen. Micah Jenkins', x: 0, y: 12, hp: 92, order: { kind: 'defend', x: 3, y: 12, radius: 2, untilTurn: 7 } },
        { id: 'c_hunton', side: 'confederate', type: 'infantry', name: "Pickett's Virginians (Hunton)", leader: 'Col. Eppa Hunton', x: 0, y: 11, hp: 92, order: { kind: 'defend', x: 3, y: 11, radius: 2, untilTurn: 7 } },
        { id: 'c_walton', side: 'confederate', type: 'artillery', name: 'Washington Artillery (Walton)', leader: 'Col. James Walton', x: 2, y: 11, hp: 92, order: { kind: 'defend', x: 5, y: 9, radius: 2, untilTurn: 7 } },
      ],
    },
    {
      turn: 6, side: 'confederate',
      units: [
        { id: 'c_benning', side: 'confederate', type: 'infantry', name: "Toombs's Georgians (Benning)", leader: 'Col. Henry Benning', x: 0, y: 13, hp: 92, order: { kind: 'defend', x: 4, y: 13, radius: 2, untilTurn: 7 } },
        { id: 'c_gtanderson', side: 'confederate', type: 'infantry', name: "Jones's Georgians (G. T. Anderson)", leader: 'Col. George T. Anderson', x: 1, y: 13, hp: 92, order: { kind: 'defend', x: 5, y: 13, radius: 2, untilTurn: 7 } },
        { id: 'c_wilcox', side: 'confederate', type: 'infantry', name: "Wilcox's Alabamians", leader: 'Brig. Gen. Cadmus Wilcox', x: 0, y: 11, hp: 92, order: { kind: 'defend', x: 3, y: 10, radius: 2, untilTurn: 7 } },
        { id: 'c_sdlee', side: 'confederate', type: 'artillery', name: "S. D. Lee's Guns", leader: 'Col. Stephen D. Lee', x: 1, y: 11, hp: 92, order: { kind: 'defend', x: 4, y: 8, radius: 1 } },
      ],
    },
    {
      turn: 8, side: 'union',
      units: [
        { id: 'u_roberts', side: 'union', type: 'infantry', name: "Morell's 1st Brigade (Roberts)", leader: 'Col. Charles Roberts', x: 15, y: 14 },
        { id: 'u_weeks', side: 'union', type: 'infantry', name: "Butterfield's Brigade (Weeks)", leader: 'Col. Henry Weeks', x: 15, y: 13 },
        { id: 'u_buchanan', side: 'union', type: 'infantry', name: 'Regulars (Buchanan)', leader: 'Lt. Col. Robert Buchanan', x: 14, y: 14, order: { kind: 'defend', x: 16, y: 9, radius: 2 } },
        { id: 'u_chapman', side: 'union', type: 'infantry', name: 'Regulars (Chapman)', leader: 'Lt. Col. William Chapman', x: 16, y: 14, order: { kind: 'defend', x: 17, y: 10, radius: 1 } },
        { id: 'u_warren', side: 'union', type: 'infantry', name: 'Zouaves (Warren)', leader: 'Col. Gouverneur Warren', x: 15, y: 12, hp: 50, order: { kind: 'defend', x: 11, y: 10, radius: 1 } },
      ],
    },
    {
      turn: 8, side: 'confederate',
      units: [
        { id: 'c_mahone', side: 'confederate', type: 'infantry', name: "Mahone's Virginians", leader: 'Brig. Gen. William Mahone', x: 0, y: 11, hp: 92, order: { kind: 'defend', x: 3, y: 10, radius: 2, untilTurn: 7 } },
        { id: 'c_wright', side: 'confederate', type: 'infantry', name: "Wright's Georgians", leader: 'Brig. Gen. Ambrose Wright', x: 1, y: 11, hp: 92, order: { kind: 'defend', x: 4, y: 10, radius: 2, untilTurn: 7 } },
        { id: 'c_armistead', side: 'confederate', type: 'infantry', name: "Armistead's Virginians", leader: 'Brig. Gen. Lewis Armistead', x: 0, y: 12, hp: 92, order: { kind: 'defend', x: 2, y: 11, radius: 2, untilTurn: 7 } },
      ],
    },
    {
      turn: 9, side: 'union',
      units: [
        { id: 'u_duryee', side: 'union', type: 'infantry', name: "Ricketts's 1st Brigade (Duryee)", leader: 'Brig. Gen. Abram Duryee', x: 18, y: 7 },
        { id: 'u_tower', side: 'union', type: 'infantry', name: "Ricketts's 2nd Brigade (Tower)", leader: 'Brig. Gen. Zealous Tower', x: 17, y: 7, order: { kind: 'defend', x: 16, y: 8, radius: 2 } },
        { id: 'u_stiles', side: 'union', type: 'infantry', name: "Ricketts's 3rd Brigade (Stiles)", leader: 'Col. John Stiles', x: 19, y: 7, order: { kind: 'defend', x: 16, y: 10, radius: 2 } },
      ],
    },
    { turn: 8, side: 'union', units: [{ id: 'u_berdan', side: 'union', type: 'sharpshooter', name: '1st U.S. Sharpshooters', leader: 'Col. Hiram Berdan', x: 14, y: 13, hp: 60 }] },
  ],

  characters: [
    { id: 'pope', name: 'John Pope', title: 'Maj. Gen., Army of Virginia', side: 'union', at: { x: 14, y: 5 } },
    { id: 'gibbon', name: 'John Gibbon', title: 'Brig. Gen., Black Hat Brigade', side: 'union', units: ['u_gibbon'] },
    { id: 'sigel', name: 'Franz Sigel', title: 'Maj. Gen., First Corps', side: 'union', units: ['u_schimmel', 'u_krzyz', 'u_milroy', 'u_stahel', 'u_koltes', 'u_mclean', 'u_sigelguns'] },
    { id: 'kearny', name: 'Philip Kearny', title: 'Maj. Gen., infantry division', side: 'union', units: ['u_robinson', 'u_birney', 'u_poe'] },
    { id: 'porter', name: 'Fitz John Porter', title: 'Maj. Gen., Fifth Corps', side: 'union', units: ['u_roberts', 'u_weeks', 'u_buchanan', 'u_chapman', 'u_warren'] },
    { id: 'mcdowell', name: 'Irvin McDowell', title: 'Maj. Gen., Third Corps', side: 'union', units: ['u_tower', 'u_stiles', 'u_duryee', 'u_hardin', 'u_patrick', 'u_doubleday', 'u_sullivan'] },
    { id: 'jackson', name: 'Stonewall Jackson', title: 'Maj. Gen., left wing', side: 'confederate', units: ['c_starke', 'c_bjohnson', 'c_lawton', 'c_baylor'] },
    { id: 'aphill', name: 'A. P. Hill', title: 'Maj. Gen., Light Division', side: 'confederate', units: ['c_thomas', 'c_pender', 'c_archer', 'c_field', 'c_branch'] },
    { id: 'gregg', name: 'Maxcy Gregg', title: 'Brig. Gen., South Carolinians', side: 'confederate', units: ['c_gregg'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 3, y: 10 } },
    { id: 'longstreet', name: 'James Longstreet', title: 'Maj. Gen., right wing', side: 'confederate', units: ['c_corse', 'c_hunton', 'c_jenkins', 'c_walton', 'c_wilcox'] },
    { id: 'hood', name: 'John Bell Hood', title: 'Brig. Gen., infantry division', side: 'confederate', units: ['c_wofford', 'c_law'] },
    { id: 'ricketts', name: 'James B. Ricketts', title: 'Commanding 2nd Division', side: 'union', units: ['u_duryee', 'u_tower', 'u_stiles'] },
    { id: 'sykes', name: 'George Sykes', title: 'Commanding 2nd Division', side: 'union', units: ['u_buchanan', 'u_chapman', 'u_warren'] },
    { id: 'reno', name: 'Jesse L. Reno', title: 'Commanding IX Corps', side: 'union', units: ['u_leasure', 'u_nagle', 'u_ferrero'] },
    { id: 'cwilcox', name: 'Cadmus M. Wilcox', title: 'Commanding Wilcox\'s Division', side: 'confederate', units: ['c_wilcox'] },
    { id: 'narrator', name: 'August 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. John Pope. The Confederate general Stonewall Jackson is in front of you with half as many men. They use the bed of an unfinished railroad as a trench.",
      'One of your divisions, Brig. Gen. Rufus King\'s, is marching past him on the Warrenton Turnpike, in the bottom left. It is about to be surprised.',
      'Jackson has marched far from his wagons, and he is short of cartridges. Late in the battle, on turn 11, the four brigades at the Deep Cut run out. Have your men beside it by then.',
      'More of your army arrives as you fight: the divisions of Kearny, Hooker and Reno over the Stone Bridge on turns 4 and 5, Porter\'s Fifth Corps from the south on turn 8, and Ricketts\'s division on turn 9.',
      "Maj. Gen. James Longstreet comes in from the left edge of the map on turn 5, with the other half of Lee's army. Guard the bottom left!",
      'VICTORY: If your infantry captures the Deep Cut (which takes two or more turns), or you break the Confederate army (reduce it below 22% strength after turn 8), then you have won.',
      'DEFEAT: If you lose Henry Hill, fail to win within 15 turns, or fall below 15% strength after turn 9, then your army must retreat to Washington and you will lose.',
    ],
    confederate: [
      "You command General Robert E. Lee's army: one half under Maj. Gen. Stonewall Jackson, and from turn 5 the other half, under Maj. Gen. James Longstreet, which comes in from the left.",
      'Hold the unfinished railroad. The Union army, under Maj. Gen. John Pope, will attack it again and again, most of all at the Deep Cut on your right.',
      "Jackson's four brigades at the Deep Cut run out of cartridges on turns 11 and 12, and can only throw rocks. Have fresh men behind them by then, and cannon that can reach the ground in front.",
      "When General Pope has used up his men there, send Longstreet's divisions along the turnpike to Henry Hill, and cut off the Union army's road home.",
      'VICTORY: If your infantry captures Henry Hill (which takes two or more turns), or you hold the Deep Cut for 15 turns, or break the Union army (reduce it below 15% strength after turn 9), then you have won.',
      'DEFEAT: If you lose the Deep Cut, or fall below 22% strength after turn 8, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is evening. A Union division marches along the Warrenton Turnpike, singing. On Stony Ridge a man in a dusty coat rides up and down and watches it. He is Stonewall Jackson, and his whole army is hidden behind him.' },
        { speaker: 'jackson', text: 'Bring out your men, gentlemen.', to: 'aphill' },
        { speaker: 'gibbon', text: 'General Gibbon here. It is only some rebel cavalry by that farm, with a cannon or two. The Second Wisconsin, of my brigade, will go up there quietly and take them.', places: ["Brawner's farm"] },
      ],
    },
    {
      id: 'brawner',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'gibbon', text: "That is no cavalry. That is all of Stonewall Jackson's army!" },
        { speaker: 'narrator', text: 'In the real battle the two lines stood eighty yards apart in an open field for two hours, and shot at each other until it was dark. One man in three was hit. Nobody gave way.' },
      ],
    },
    {
      id: 'bagged',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'pope', text: 'Stonewall Jackson is trying to get away, General Sigel, and we have him in a bag! Take your corps and attack him at once.', to: 'sigel' },
        { speaker: 'sigel', text: 'Jackson does not look to me like a man who is running away, General. But my corps is half German, and it will do as it is told.' },
      ],
    },
    {
      id: 'longstreet_arrives',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'relee', text: 'General Longstreet, you are very welcome. Can your half of the army attack now?', to: 'longstreet' },
        { speaker: 'longstreet', text: "I do not like it yet, sir. There are Union troops on our right whom I cannot count. Let Pope's army come farther in between us first." },
        { speaker: 'jackson', text: 'My men have been fighting since yesterday. I hope that Longstreet does not need too long.', to: 'aphill' },
      ],
    },
    {
      id: 'not_longstreet',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'mcdowell', text: 'General Buford counted seventeen rebel regiments coming through Gainesville this morning. That must be Longstreet, on our left.', to: 'pope', places: ['to Gainesville'] },
        // made up, after Cheatham's at Perryville, which is made up too
        { speaker: 'sigel', text: 'You said that there were only a few rebels here, General. For a few rebels, that is a lot of rebels.', to: 'pope' },
        { speaker: 'pope', text: "Longstreet's men have only come to help Jackson retreat. General Grover, General Reno, General Kearny: attack the unfinished railroad, and finish him!" },
      ],
    },
    {
      id: 'die_here',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7 && !!unit(s, 'c_gregg'),
      lines: [
        { speaker: 'aphill', text: 'General Gregg, can your brigade hold out at this end of our line? The Yankees are attacking for the sixth time.', to: 'gregg' },
        { speaker: 'gregg', text: 'My ammunition is gone, but I can hold with the bayonet. Let us die here, my men. Let us die here.' },
      ],
    },
    {
      id: 'kearny_attacks',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7 && !!(unit(s, 'u_robinson') || unit(s, 'u_birney')),
      lines: [
        { speaker: 'kearny', text: 'Fall in here, you sons of guns, and I will make major generals of every one of you!' },
      ],
    },
    {
      id: 'retreating',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 9,
      lines: [
        { speaker: 'pope', text: 'The rebels in front of us pulled back in the night. Their whole army is in retreat! General Porter, chase them down the turnpike.', to: 'porter' },
        { speaker: 'porter', text: 'General Pope, Longstreet is out there on our left with his whole corps.' },
        { speaker: 'pope', text: 'You are mistaken, Longstreet is not there. Attack!' },
      ],
    },
    {
      id: 'rocks',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 11 && !!(unit(s, 'c_starke') || unit(s, 'c_bjohnson')),
      lines: [
        { speaker: 'jackson', text: 'Our men have no cartridges left at the Deep Cut? Then what is the Second Brigade firing?', to: 'aphill', places: ['Deep Cut'] },
        { speaker: 'narrator', text: 'Rocks. The bed of the unfinished railroad was full of them. Some of the Union men from New York caught them, and threw them back.' },
        { speaker: 'longstreet', text: "Now is the time. My cannon will break Porter's attack, and then all five of my divisions go forward.", to: 'relee' },
      ],
    },
    {
      // made up, but the rocks and the men who threw them back are real
      id: 'rocks_union',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11 && s.objectives.some((o) => o.id === 'deepcut' && o.owner !== 'union') && !!(unit(s, 'c_starke') || unit(s, 'c_bjohnson')),
      lines: (s) => [
        { speaker: 'porter', text: 'The rebels at the Deep Cut have stopped shooting, General Pope. They are throwing rocks at us!', to: 'pope', places: ['Deep Cut'], units: ['c_starke', 'c_bjohnson', 'c_ataliaferro', 'c_baylor'].filter((id) => unit(s, id)) },
        { speaker: 'pope', text: 'Then they have no cartridges. Capture the Deep Cut now, before somebody brings them a wagon!', to: 'porter' },
      ],
    },
    {
      id: 'longstreet_attacks',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12,
      lines: (s) => [
        { speaker: 'mcdowell', text: 'Longstreet is attacking on our left, with more rebels than I have ever seen! Everybody to Chinn Ridge!' },
        unit(s, 'u_warren')
          ? { speaker: 'porter', text: 'I have only one small brigade of New York Zouaves on that side, in red and blue. The whole Texas Brigade is coming straight at them!' }
          : { speaker: 'porter', text: 'I had two regiments of New York Zouaves on that side, in red and blue. They are gone.' },
        { speaker: 'pope', text: 'Hold Henry Hill. If we lose the hill, we lose the Stone Bridge behind it, and then the army.', places: ['Henry Hill', 'Stone Bridge'] },
      ],
    },
    {
      id: 'cut_taken',
      trigger: 'afterAction',
      when: (s, ctx) => ctx?.kind === 'capture' && s.active === 'union',
      lines: [
        { speaker: 'pope', text: 'Our men are in the Deep Cut! If they capture and hold it, we have won. I told you that we had Jackson in a bag!' },
        { speaker: 'jackson', text: 'The Yankees are in the Deep Cut. General Hill, drive them out before they capture it!', to: 'aphill', places: ['Deep Cut'] },
      ],
    },
    {
      id: 'henry_taken',
      trigger: 'afterAction',
      when: (s, ctx) => ctx?.kind === 'capture' && s.active === 'confederate',
      lines: (s) => [
        s.units.some((u) => (u.id === 'c_wofford' || u.id === 'c_law') && u.x === 17 && u.y === 9)
          ? { speaker: 'hood', text: 'My men are on Henry Hill, where Jackson stood like a stone wall last summer! If we capture and hold it, we have won!' }
          : { speaker: 'longstreet', text: 'Our men are on Henry Hill, where Jackson stood like a stone wall last summer! If they capture and hold it, we have won!' },
        { speaker: 'mcdowell', text: 'The same hill as last summer, and the same road home. I commanded our army then, and I have seen all of this before.', to: '' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 5 && left(s, 'union') < 0.45,
      lines: [
        { speaker: 'kearny', text: 'It is another Bull Run, I tell you. But I am not stampeded.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 5 && left(s, 'confederate') < 0.45,
      lines: [
        { speaker: 'aphill', text: 'I have put in my last brigade.' },
        { speaker: 'jackson', text: 'Tell your men that they must hold their ground. If they do, I will come to them myself.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Your win at Malvern Hill has brought General McClellan's men home sooner: General Piatt's brigade comes out from Washington and guards Henry Hill.",
      unit: { id: 'u_piatt', side: 'union', type: 'infantry', name: "Piatt's Brigade", leader: 'Brig. Gen. Abram Piatt', x: 18, y: 10, hp: 80, order: { kind: 'defend', x: 17, y: 10, radius: 2 } },
    },
    confederate: {
      text: "Your win at Malvern Hill lets General Lee call in more men from the coast: General Drayton's brigade is there already, and marches with General Jackson.",
      unit: { id: 'c_drayton', side: 'confederate', type: 'infantry', name: "Drayton's Brigade", leader: 'Brig. Gen. Thomas Drayton', x: 3, y: 5, hp: 80, order: { kind: 'defend', x: 5, y: 6, radius: 2 } },
    },
  },

  outro: {
    union: [
      { speaker: 'pope', text: 'Headquarters in the saddle, gentlemen! We have beaten Lee. What will General McClellan say now?' },
      { speaker: 'mcdowell', text: 'That he sent you the men who did it, sir.' },
      { speaker: 'narrator', text: "In the real battle General Pope never believed that Longstreet had come, until 25,000 Confederates struck the left end of his line. His army went back to Washington, and he lost his command." },
    ],
    confederate: [
      { speaker: 'relee', text: 'The army has won a great victory, General. Washington is thirty miles away.', to: 'longstreet' },
      { speaker: 'longstreet', text: 'Washington has too many forts, sir. But Maryland has corn in its fields and shoes in its shops.' },
      { speaker: 'narrator', text: "After the real battle, General Pope's army went home over the Stone Bridge in the rain, just as the Union army had after the first Battle of Bull Run. But this time it marched, and nobody ran." },
    ],
  },
};
