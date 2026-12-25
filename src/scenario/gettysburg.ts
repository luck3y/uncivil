// Battle of Gettysburg, July 1-3, 1863
//
// One tile is very roughly 500 yards; one unit is a brigade, a group of
// batteries or a cavalry brigade, and only about half of each army is shown.
// North is up: the fight starts on the ridges west of the town, and the Union
// army then falls back to the high ground south of it, in the shape of a fish
// hook from Culp's Hill around Cemetery Hill and down to the Round Tops. Three
// days are squeezed into 17 turns. Rock Creek and the cavalry fight to the
// east are left out.
//
// Dialog is dramatized. Reynolds's last order, Hood's protest, Armistead's
// hat on his sword, and "it is all my fault" are reported in period accounts.
//
// Map legend:  .=fields  ==road  #=unfinished railroad  f=woods  h=hill
//              s=stone wall  t=Gettysburg  *=Cemetery Hill

import type { GameState, Scenario, Side } from '../engine/types';
import { GETTYSBURG_HISTORY } from './gettysburgHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const GETTYSBURG: Scenario = {
  id: 'gettysburg-1863',
  title: 'Gettysburg',
  date: 'July 1-3, 1863',
  blurb:
    'General Robert E. Lee has marched his Confederate army into Pennsylvania, and it runs into the Union army at Gettysburg, a small town where ten roads meet. ' +
    'It grows into the largest battle ever fought in North America, and it all turns on who holds the high ground.',
  history: GETTYSBURG_HISTORY,
  terrainNames: { rail: 'Unfinished railroad', lane: 'Stone wall', town: 'Gettysburg', objective: 'Cemetery Hill' },
  width: 22,
  height: 15,
  map: [
    'f...f...f..=...=..f..f',
    '..f.....hf.=..==....f.',
    '.......f...=.==h..f...',
    'f.########.===....f..f',
    '===========tt..f....f.',
    '..f..fh.h.ttt=========',
    '....f...f.===h.hf.....',
    '.f.....f..=.*=.hhf..f.',
    '.......f.==sh===f.....',
    '..f....f==.sh=.==.f..f',
    'f.....f.=.f..=..==....',
    '......f==f.f.=...==.f.',
    '.f...f.=..h.h=.f..==..',
    'f....f==..fhf=.....==.',
    '..f...=..f.ff=..f...=.',
  ],
  labels: [
    { text: 'Oak Hill', x: 8, y: 1 },
    { text: "Barlow's Knoll", x: 15, y: 2 },
    { text: "McPherson's Ridge", x: 5.5, y: 5, area: [[6, 5, 6, 5]] },
    { text: 'Seminary Ridge', x: 8, y: 6, area: [[8, 5, 8, 6]] },
    { text: 'Gettysburg', x: 11.2, y: 5, area: [[10, 4, 12, 5, 't']] },
    { text: 'Cemetery Hill', x: 12, y: 7, area: [[12, 6, 13, 7, 'h*']] },
    { text: "Culp's Hill", x: 15.5, y: 7, area: [[15, 6, 16, 7, 'h']] },
    { text: 'The Angle', x: 11, y: 9, area: [[11, 8, 11, 9]] },
    { text: 'Cemetery Ridge', x: 12, y: 10, area: [[12, 8, 12, 9]] },
    { text: 'Peach Orchard', x: 8, y: 10, area: [[8, 10, 9, 10]] },
    { text: 'Wheatfield', x: 10, y: 11 },
    { text: "Devil's Den", x: 10, y: 12 },
    { text: 'Little Round Top', x: 12, y: 12 },
    { text: 'Big Round Top', x: 11.5, y: 13, area: [[11, 13, 11, 13]] },
    { text: 'Baltimore Pike', x: 17, y: 10, area: [[14, 8, 20, 14, '=']] },
    { text: 'Chambersburg Pike', x: 2, y: 4, area: [[0, 4, 10, 4]] },
  ],
  firstSide: 'confederate',
  turnLimit: 17,
  turnLimitWinner: 'union',
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.21, confederate: 0.17 },
  // Real: the 20th Maine of Vincent's brigade on July 2, and Pickett's Charge on July 3, after two hours of cannon fire. Most of the real
  // shells went over the heads of the infantry behind the wall. Here they do what General Lee had meant them to do.
  charges: [
    { from: 9, until: 10, units: ['u_vincent'], more: 0.25 },
    { from: 13, until: 14, units: ['c_garnett', 'c_kemper', 'c_armistead'], more: 0.25 },
  ],
  cannonade: { side: 'confederate', from: 12, until: 13 },
  objectives: [{ id: 'cemetery-hill', name: 'Cemetery Hill', x: 12, y: 7, owner: 'union', capturedBy: 'confederate' }],

  units: [
    // ---- Union: Buford's cavalry ----
    { id: 'u_gamble', side: 'union', type: 'cavalry', name: '1st Brigade (Gamble)', leader: 'Col. William Gamble', x: 5, y: 4, hp: 80, order: { kind: 'hold', radius: 2, untilTurn: 4 } },
    { id: 'u_devin', side: 'union', type: 'cavalry', name: '2nd Brigade (Devin)', leader: 'Col. Thomas Devin', x: 8, y: 2, hp: 70, order: { kind: 'hold', radius: 2, untilTurn: 4 } },
    { id: 'u_calef', side: 'union', type: 'horse', name: "Calef's Battery", leader: '1st Lt. John Calef', x: 6, y: 4, hp: 70, order: { kind: 'hold', radius: 2 } },

    // ---- Confederate: Heth's division, A. P. Hill's corps ----
    { id: 'c_archer', side: 'confederate', type: 'infantry', name: "Archer's Brigade", leader: 'Brig. Gen. James Archer', x: 1, y: 5, hp: 71 },
    { id: 'c_davis', side: 'confederate', type: 'infantry', name: "Davis's Brigade", leader: 'Brig. Gen. Joseph Davis', x: 1, y: 3, hp: 89 },
    { id: 'c_pegram', side: 'confederate', type: 'artillery', name: "Pegram's Battalion", leader: 'Maj. William Pegram', x: 1, y: 4, hp: 89 },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union', from: 'south',
      units: [
        { id: 'u_cutler', side: 'union', type: 'infantry', name: '2nd Brigade (Cutler)', leader: 'Brig. Gen. Lysander Cutler', x: 8, y: 4, order: { kind: 'defend', x: 8, y: 5, radius: 2, untilTurn: 9 } },
        { id: 'u_meredith', side: 'union', type: 'infantry', name: 'Iron Brigade (Meredith)', leader: 'Brig. Gen. Solomon Meredith', x: 8, y: 5, order: { kind: 'defend', x: 8, y: 5, radius: 2, untilTurn: 9 } },
      ],
    },
    {
      turn: 3, side: 'union', from: 'south',
      units: [
        { id: 'u_baxter', side: 'union', type: 'infantry', name: '2nd Brigade (Baxter)', leader: 'Brig. Gen. Henry Baxter', x: 9, y: 6, hp: 80, order: { kind: 'defend', x: 10, y: 6, radius: 2 } },
        { id: 'u_stone', side: 'union', type: 'infantry', name: '2nd Brigade (Stone)', leader: 'Col. Roy Stone', x: 8, y: 6, hp: 80, order: { kind: 'defend', x: 9, y: 6, radius: 2 } },
        { id: 'u_wainwright', side: 'union', type: 'artillery', name: 'First Corps Guns', leader: 'Col. Charles Wainwright', x: 10, y: 6, order: { kind: 'defend', x: 11, y: 6, radius: 2 } },
        { id: 'u_amsberg', side: 'union', type: 'infantry', name: '1st Brigade (von Amsberg)', leader: 'Col. George von Amsberg', x: 11, y: 6, hp: 80, order: { kind: 'defend', x: 11, y: 5, radius: 2 } },
        { id: 'u_ames', side: 'union', type: 'infantry', name: '2nd Brigade (Ames)', leader: 'Brig. Gen. Adelbert Ames', x: 12, y: 6, hp: 80, order: { kind: 'defend', x: 13, y: 6, radius: 2 } },
        { id: 'u_smith', side: 'union', type: 'infantry', name: '2nd Brigade (Smith)', leader: 'Col. Orland Smith', x: 13, y: 7, order: { kind: 'defend', x: 12, y: 7, radius: 1 } },
        { id: 'u_osborn', side: 'union', type: 'artillery', name: 'Cemetery Hill Guns', leader: 'Maj. Thomas Osborn', x: 14, y: 8, order: { kind: 'defend', x: 13, y: 6, radius: 1 } },
        { id: 'u_ambulance1', side: 'union', type: 'ambulance', name: "First Corps Ambulances", leader: 'Surg. J. Theodore Heard', x: 13, y: 14, order: { kind: 'hold', radius: 2 } },
      ],
    },
    {
      turn: 7, side: 'union', from: 'south',
      units: [
        // the signal station that saw Longstreet's men on the march that morning
        { id: 'u_signal', side: 'union', type: 'signal', name: 'Signal Station, Little Round Top', leader: 'Capt. James Hall', x: 14, y: 12, hp: 40, order: { kind: 'defend', x: 12, y: 12, radius: 0 } },
        { id: 'u_berdan', side: 'union', type: 'sharpshooter', name: "Berdan's Sharpshooters", leader: 'Col. Hiram Berdan', x: 9, y: 11, hp: 60, order: { kind: 'defend', x: 8, y: 11, radius: 2 } },
        { id: 'u_webb', side: 'union', type: 'infantry', name: 'Philadelphia Brigade (Webb)', leader: 'Brig. Gen. Alexander Webb', x: 13, y: 9, order: { kind: 'defend', x: 11, y: 9, radius: 1 } },
        { id: 'u_hays', side: 'union', type: 'infantry', name: "Hays's Division (Smyth)", leader: 'Brig. Gen. Alexander Hays', x: 13, y: 8, order: { kind: 'defend', x: 11, y: 8, radius: 1 } },
        { id: 'u_harrow', side: 'union', type: 'infantry', name: '1st Brigade (Harrow)', leader: 'Brig. Gen. William Harrow', x: 14, y: 11, order: { kind: 'defend', x: 12, y: 10, radius: 1 } },
        { id: 'u_kelly', side: 'union', type: 'infantry', name: 'Irish Brigade (Kelly)', leader: 'Col. Patrick Kelly', x: 14, y: 10, hp: 70, order: { kind: 'defend', x: 12, y: 11, radius: 2 } },
        { id: 'u_hazard', side: 'union', type: 'artillery', name: 'Second Corps Guns', leader: 'Capt. John Hazard', x: 13, y: 11, order: { kind: 'defend', x: 12, y: 9, radius: 1 } },
        { id: 'u_ward', side: 'union', type: 'infantry', name: '2nd Brigade (Ward)', leader: 'Brig. Gen. J. H. Hobart Ward', x: 11, y: 12, order: { kind: 'defend', x: 10, y: 12, radius: 1 } },
        { id: 'u_graham', side: 'union', type: 'infantry', name: '1st Brigade (Graham)', leader: 'Brig. Gen. Charles Graham', x: 10, y: 10, order: { kind: 'defend', x: 8, y: 10, radius: 1 } },
        { id: 'u_carr', side: 'union', type: 'infantry', name: '1st Brigade (Carr)', leader: 'Brig. Gen. Joseph Carr', x: 11, y: 10, order: { kind: 'defend', x: 9, y: 9, radius: 1 } },
        { id: 'u_stannard', side: 'union', type: 'infantry', name: 'Vermont Brigade (Stannard)', leader: 'Brig. Gen. George Stannard', x: 15, y: 9, order: { kind: 'defend', x: 11, y: 10, radius: 2 } },
        { id: 'u_mcgilvery', side: 'union', type: 'artillery', name: 'Reserve Guns (McGilvery)', leader: 'Lt. Col. Freeman McGilvery', x: 13, y: 12, order: { kind: 'defend', x: 12, y: 11, radius: 1 } },
        { id: 'u_vincent', side: 'union', type: 'infantry', name: '3rd Brigade (Vincent)', leader: 'Col. Strong Vincent', x: 15, y: 12, order: { kind: 'defend', x: 12, y: 12, radius: 1 } },
        { id: 'u_weed', side: 'union', type: 'infantry', name: '3rd Brigade (Weed)', leader: 'Brig. Gen. Stephen Weed', x: 16, y: 12, order: { kind: 'defend', x: 12, y: 13, radius: 1 } },
        { id: 'u_day', side: 'union', type: 'infantry', name: 'U.S. Regulars (Day)', leader: 'Col. Hannibal Day', x: 16, y: 11, order: { kind: 'defend', x: 12, y: 11, radius: 2 } },
        { id: 'u_greene', side: 'union', type: 'infantry', name: '3rd Brigade (Greene)', leader: 'Brig. Gen. George Greene', x: 15, y: 7, hp: 80, order: { kind: 'defend', x: 16, y: 7, radius: 1 } },
        { id: 'u_mcdougall', side: 'union', type: 'infantry', name: '1st Brigade (McDougall)', leader: 'Col. Archibald McDougall', x: 16, y: 9, order: { kind: 'defend', x: 16, y: 8, radius: 1 } },
        { id: 'u_ambulance2', side: 'union', type: 'ambulance', name: "Second Corps Ambulances", leader: 'Capt. Thomas Livermore', x: 14, y: 14, order: { kind: 'hold', radius: 2 } },
      ],
    },
    {
      turn: 2, side: 'confederate',
      units: [
        { id: 'c_pettigrew', side: 'confederate', type: 'infantry', name: "Pettigrew's Brigade", leader: 'Brig. Gen. J. Johnston Pettigrew', x: 0, y: 4, hp: 89 },
        { id: 'c_brock', side: 'confederate', type: 'infantry', name: "Brockenbrough's Brigade", leader: 'Col. John Brockenbrough', x: 0, y: 3, hp: 63 },
      ],
    },
    {
      turn: 3, side: 'confederate',
      units: [
        { id: 'c_perrin', side: 'confederate', type: 'infantry', name: "Perrin's South Carolinians", leader: 'Col. Abner Perrin', x: 0, y: 5, hp: 89 },
        { id: 'c_scales', side: 'confederate', type: 'infantry', name: "Scales's Brigade", leader: 'Brig. Gen. Alfred Scales', x: 0, y: 3, hp: 81 },
        { id: 'c_daniel', side: 'confederate', type: 'infantry', name: "Daniel's Brigade", leader: 'Brig. Gen. Junius Daniel', x: 6, y: 0, hp: 89 },
        { id: 'c_iverson', side: 'confederate', type: 'infantry', name: "Iverson's Brigade", leader: 'Brig. Gen. Alfred Iverson', x: 7, y: 0, hp: 81 },
        { id: 'c_doles', side: 'confederate', type: 'infantry', name: "Doles's Georgians", leader: 'Brig. Gen. George Doles', x: 11, y: 0, hp: 81 },
        { id: 'c_carter', side: 'confederate', type: 'artillery', name: "Carter's Battalion", leader: 'Lt. Col. Thomas Carter', x: 8, y: 0, hp: 89 },
      ],
    },
    {
      turn: 4, side: 'confederate',
      units: [
        { id: 'c_gordon', side: 'confederate', type: 'infantry', name: "Gordon's Georgians", leader: 'Brig. Gen. John B. Gordon', x: 15, y: 0, hp: 89 },
        { id: 'c_hays', side: 'confederate', type: 'infantry', name: 'Louisiana Tigers (Hays)', leader: 'Brig. Gen. Harry Hays', x: 16, y: 0, hp: 81 },
        { id: 'c_avery', side: 'confederate', type: 'infantry', name: "Hoke's Brigade (Avery)", leader: 'Col. Isaac Avery', x: 17, y: 0, hp: 81 },
        { id: 'c_ambulance2', side: 'confederate', type: 'ambulance', name: "Ewell's Infirmary Corps", leader: 'Surg. Hunter McGuire', x: 14, y: 0, hp: 95, order: { kind: 'hold', radius: 2 } },
      ],
    },
    {
      turn: 7, side: 'confederate',
      units: [
        { id: 'c_law', side: 'confederate', type: 'infantry', name: "Law's Alabamians", leader: 'Brig. Gen. Evander Law', x: 4, y: 13, hp: 89, order: { kind: 'defend', x: 12, y: 12, radius: 1, untilTurn: 11 } },
        { id: 'c_robertson', side: 'confederate', type: 'infantry', name: 'Texas Brigade (Robertson)', leader: 'Brig. Gen. Jerome Robertson', x: 4, y: 12, hp: 89, order: { kind: 'defend', x: 11, y: 12, radius: 1, untilTurn: 11 } },
        { id: 'c_benning', side: 'confederate', type: 'infantry', name: "Benning's Georgians", leader: 'Brig. Gen. Henry Benning', x: 3, y: 12, hp: 81, order: { kind: 'defend', x: 11, y: 13, radius: 1, untilTurn: 11 } },
        { id: 'c_dd_sharpshooters', side: 'confederate', type: 'sharpshooter', name: "Devil's Den Sharpshooters", leader: "Marksmen of Law's and Benning's brigades", x: 3, y: 13, hp: 57, order: { kind: 'defend', x: 10, y: 12, radius: 1, untilTurn: 11 } },
        { id: 'c_kershaw', side: 'confederate', type: 'infantry', name: "Kershaw's Brigade", leader: 'Brig. Gen. Joseph Kershaw', x: 4, y: 11, hp: 89 },
        { id: 'c_barksdale', side: 'confederate', type: 'infantry', name: "Barksdale's Mississippians", leader: 'Brig. Gen. William Barksdale', x: 4, y: 10, hp: 89 },
        { id: 'c_wilcox', side: 'confederate', type: 'infantry', name: "Wilcox's Brigade", leader: 'Brig. Gen. Cadmus Wilcox', x: 5, y: 8, hp: 89 },
        { id: 'c_wright', side: 'confederate', type: 'infantry', name: "Wright's Georgians", leader: 'Brig. Gen. Ambrose Wright', x: 5, y: 7, hp: 81 },
        { id: 'c_alexander', side: 'confederate', type: 'artillery', name: "Alexander's Battalion", leader: 'Col. E. Porter Alexander', x: 5, y: 11, hp: 89 },
        { id: 'c_steuart', side: 'confederate', type: 'infantry', name: "Steuart's Brigade", leader: 'Brig. Gen. George Steuart', x: 19, y: 4, hp: 89 },
        { id: 'c_jones', side: 'confederate', type: 'infantry', name: "Jones's Virginians", leader: 'Brig. Gen. John M. Jones', x: 18, y: 4, hp: 81 },
        { id: 'c_nicholls', side: 'confederate', type: 'infantry', name: "Nicholls's Louisianans", leader: 'Col. Jesse Williams', x: 20, y: 4, hp: 71 },
      ],
    },
    {
      turn: 11, side: 'confederate',
      units: [
        { id: 'c_garnett', side: 'confederate', type: 'infantry', name: "Garnett's Brigade", leader: 'Brig. Gen. Richard Garnett', x: 5, y: 9, hp: 81 },
        { id: 'c_armistead', side: 'confederate', type: 'infantry', name: "Armistead's Brigade", leader: 'Brig. Gen. Lewis Armistead', x: 4, y: 9, hp: 89 },
        { id: 'c_kemper', side: 'confederate', type: 'infantry', name: "Kemper's Brigade", leader: 'Brig. Gen. James Kemper', x: 5, y: 10, hp: 81 },
      ],
    },
  ],

  characters: [
    { id: 'buford', name: 'John Buford', title: 'Brig. Gen., cavalry', side: 'union', units: ['u_gamble', 'u_devin', 'u_calef'] },
    { id: 'reynolds', name: 'John Reynolds', title: 'Maj. Gen., First Corps', side: 'union', units: ['u_cutler', 'u_meredith', 'u_baxter', 'u_stone', 'u_wainwright'] },
    { id: 'howard', name: 'Oliver O. Howard', title: 'Maj. Gen., Eleventh Corps', side: 'union', units: ['u_amsberg', 'u_ames', 'u_smith', 'u_osborn'] },
    { id: 'meade', name: 'George G. Meade', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 14, y: 8 } },
    { id: 'hancock', name: 'Winfield S. Hancock', title: 'Maj. Gen., Second Corps', side: 'union', units: ['u_webb', 'u_hays', 'u_harrow', 'u_kelly', 'u_hazard', 'u_stannard'] },
    { id: 'sickles', name: 'Daniel Sickles', title: 'Maj. Gen., Third Corps', side: 'union', units: ['u_ward', 'u_graham', 'u_carr'] },
    { id: 'chamberlain', name: 'Joshua Chamberlain', title: 'Col., 20th Maine', side: 'union', units: ['u_vincent'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: -3, y: 7 } },
    { id: 'aphill', name: 'A. P. Hill', title: 'Lt. Gen., Third Corps', side: 'confederate', units: ['c_archer', 'c_davis', 'c_pettigrew', 'c_brock', 'c_perrin', 'c_scales', 'c_wilcox', 'c_wright'] },
    { id: 'ewell', name: 'Richard Ewell', title: 'Lt. Gen., Second Corps', side: 'confederate', units: ['c_daniel', 'c_iverson', 'c_doles', 'c_gordon', 'c_hays', 'c_avery', 'c_steuart', 'c_jones', 'c_nicholls'] },
    { id: 'longstreet', name: 'James Longstreet', title: 'Lt. Gen., First Corps', side: 'confederate', units: ['c_law', 'c_robertson', 'c_benning', 'c_kershaw', 'c_barksdale', 'c_alexander', 'c_dd_sharpshooters'] },
    { id: 'hood', name: 'John Bell Hood', title: 'Maj. Gen., division commander', side: 'confederate', units: ['c_law', 'c_robertson', 'c_benning', 'c_dd_sharpshooters'] },
    { id: 'pickett', name: 'George Pickett', title: 'Maj. Gen., division commander', side: 'confederate', units: ['c_garnett', 'c_armistead', 'c_kemper'] },
    { id: 'armistead', name: 'Lewis Armistead', title: 'Brig. Gen., brigade commander', side: 'confederate', units: ['c_armistead'] },
    { id: 'birney', name: 'David B. Birney', title: 'Commanding 1st Division', side: 'union', units: ['u_ward', 'u_graham'] },
    { id: 'sykes', name: 'George Sykes', title: 'Commanding V Corps', side: 'union', units: ['u_vincent', 'u_day', 'u_weed'] },
    { id: 'ayres', name: 'Romeyn B. Ayres', title: 'Commanding 2nd Division', side: 'union', units: ['u_day', 'u_weed'] },
    { id: 'barlow', name: 'Francis C. Barlow', title: 'Commanding 1st Division', side: 'union', units: ['u_ames'] },
    { id: 'slocum', name: 'Henry W. Slocum', title: 'Commanding XII Corps', side: 'union', units: ['u_mcdougall', 'u_greene'] },
    { id: 'geary', name: 'John W. Geary', title: 'Commanding 2nd Division', side: 'union', units: ['u_greene'] },
    { id: 'pleasonton', name: 'Alfred Pleasonton', title: 'Commanding Cavalry Corps', side: 'union', units: ['u_gamble', 'u_devin', 'u_calef'] },
    { id: 'rotyler', name: 'Robert O. Tyler', title: 'Commanding Artillery Reserve', side: 'union', units: ['u_mcgilvery'] },
    { id: 'ejohnson', name: 'Edward "Allegheny" Johnson', title: 'Commanding Johnson\'s Division', side: 'confederate', units: ['c_nicholls', 'c_steuart', 'c_jones'] },
    { id: 'heth', name: 'Henry Heth', title: 'Commanding Heth\'s Division', side: 'confederate', units: ['c_archer', 'c_davis', 'c_pettigrew', 'c_brock'] },
    { id: 'berdan', name: 'Hiram Berdan', title: 'Col., Berdan\'s Sharpshooters', side: 'union', units: ['u_berdan'] },
    { id: 'hunt', name: 'Henry J. Hunt', title: 'Brig. Gen., chief of artillery', side: 'union', units: ['u_mcgilvery', 'u_osborn'] },
    { id: 'kershaw', name: 'Joseph B. Kershaw', title: 'Brig. Gen., Kershaw\'s Brigade', side: 'confederate', units: ['c_kershaw'] },
    { id: 'cwilcox', name: 'Cadmus M. Wilcox', title: 'Brig. Gen., Wilcox\'s Brigade', side: 'confederate', units: ['c_wilcox'] },
    { id: 'narrator', name: 'July 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. George G. Meade, and you have commanded the Union army for three days. At first all you have here is the cavalry of Brig. Gen. John Buford, on the ridges west of Gettysburg, in front of a whole Confederate corps.",
      'Slow the Confederates down on the ridges to the west, on the left of the map, then fall back through the town of Gettysburg to Cemetery Hill and Cemetery Ridge, south of it. That high ground is the real prize.',
      'Infantry arrives on turns 2 and 3, and most of the army on turn 7.',
      'VICTORY: If you hold Cemetery Hill for 17 turns, or break the Confederate army (reduce it below 17% strength), then you have won.',
      'DEFEAT: If you lose Cemetery Hill, or fall below 21% strength once the rest of the army has arrived on turn 7, then nothing stands between Lee and Washington and you will lose.',
      'On turns 12 and 13 every Confederate cannon fires at once, and stuns whoever it hits. On turns 13 and 14 Pickett\'s men charge. Have a second line behind the first by then.',
      'The stone wall on Cemetery Ridge and the two hills called the Round Tops, at the bottom of the map, are strong positions. Put men in them early.',
    ],
    confederate: [
      "You are General Robert E. Lee, deep in Pennsylvania. Your army is coming in to the town of Gettysburg from the west and the north, the left and the top of the map.",
      'The enemy is weakest on the first day. Your goal is Cemetery Hill, just south of the town. What you do not take early, you will have to take from behind stone walls.',
      "More of your men arrive on turns 2, 3 and 4, then Lt. Gen. James Longstreet's on turn 7 and Maj. Gen. George Pickett's on turn 11.",
      'VICTORY: If your infantry captures Cemetery Hill (which takes two or more turns), or you break the Union army (reduce it below 21% strength, from turn 7 on), then you have won.',
      'DEFEAT: If you fail to win within 17 turns, or fall below 17% strength, then you must go home to Virginia and you will lose.',
      "Bring your cannon close to Cemetery Ridge by turn 12. On turns 12 and 13 they all fire at once, reach farther, and stun everybody they hit. Pickett's three brigades charge on turns 13 and 14, and nobody beside them can fire back.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is July 1, a hot, misty morning in Pennsylvania farm country. A long column of Confederates is marching down the Chambersburg Pike, from the west, toward the town of Gettysburg.' },
        { speaker: 'buford', text: 'The rebels will come booming along, three lines deep. My cavalry has to hold these ridges west of the town until our infantry gets here.', places: ["McPherson's Ridge", 'Seminary Ridge'] },
        { speaker: 'aphill', text: 'Those can only be a few local militia in front of Gettysburg, not the Union army. Push them out of the way.', to: '' },
        { speaker: 'relee', text: 'General Hill, do not bring on a big battle until our whole army is here.', from: { x: -5, y: 4 } },
      ],
    },
    {
      id: 'reynolds_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'reynolds', text: "What's the matter, John?" },
        { speaker: 'buford', text: "The devil's to pay!" },
        { speaker: 'reynolds', text: 'Forward, men! Forward, for God\'s sake, and drive those fellows out of the woods!', to: '', places: ["McPherson's Ridge"] },
        { speaker: 'narrator', text: 'In the real battle General Reynolds was shot dead from his horse a moment later. Many had thought him the best general in the army.' },
      ],
    },
    {
      id: 'ewell_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'ewell', text: 'We have come in from the north, right on the end of the Union line. General Rodes, hit them from Oak Hill! General Early, attack from the north!', to: '', places: ["Barlow's Knoll"] },
        { speaker: 'relee', text: 'I had not meant to fight here today. But the chance is too good, General Ewell. Send everyone in.' },
      ],
    },
    {
      id: 'cemetery',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'howard', text: 'We cannot hold the town. When you have to go back, go through Gettysburg and gather at the cemetery gate, on the hill south of it!', to: '', places: ['Gettysburg', 'Cemetery Hill'] },
        { speaker: 'hancock', text: 'General Howard, I think this hill the strongest position by nature that I ever saw. I choose it as the battlefield.', places: ['Cemetery Hill'], from: { x: 13, y: 7 } },
      ],
    },
    {
      id: 'second_day',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'narrator', text: 'It is July 2. All night the roads were full of marching men. Both armies are nearly complete.' },
        { speaker: 'longstreet', text: 'Let us go around the south end of the Union army, General Lee, and make them attack us.', places: ['Big Round Top'] },
        { speaker: 'relee', text: 'The enemy is there, on Cemetery Ridge, and I am going to attack him there.', places: ['Cemetery Ridge'] },
      ],
    },
    {
      id: 'sickles',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'sickles', text: 'That peach orchard in front of me is higher than my line on Cemetery Ridge, General Meade. I want to move my corps up to it.' },
        { speaker: 'meade', text: 'General Sickles, this is neutral ground. Our guns command it, and so do theirs. You cannot hold it.', places: ['Peach Orchard'] },
      ],
    },
    {
      id: 'hood',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8 && !!unit(s, 'c_law'),
      lines: [
        { speaker: 'hood', text: 'There are no Yankees behind Big Round Top. Let me go around that hill! Straight ahead, at Devil\'s Den and Little Round Top, there is nothing but rocks.', places: ['Big Round Top'] },
        { speaker: 'longstreet', text: "No, General Hood. General Lee's orders are to attack straight ahead, up the Emmitsburg Road.", places: ['Peach Orchard'] },
        { speaker: 'hood', text: 'Then I go in under protest. Fix bayonets, my brave Texans!' },
      ],
    },
    {
      id: 'round_top',
      trigger: 'afterAction',
      when: (s, ctx) => ctx?.kind === 'attack' && ctx.unit?.side === 'confederate' && ctx.target?.id === 'u_vincent' && s.turn >= 8,
      lines: [
        { speaker: 'chamberlain', text: 'We are the very end of the Union line, here at the Round Tops. If we run, the rebels can attack the whole army from behind. How many cartridges have we left?', places: ['Little Round Top'] },
        { speaker: 'narrator', text: 'Almost none.' },
        { speaker: 'chamberlain', text: 'Then... bayonet!' },
      ],
    },
    {
      // the order is real, the words are adapted
      id: 'maine_charge',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 9 && !!unit(s, 'u_vincent'),
      lines: [
        { speaker: 'chamberlain', text: 'My men of the 20th Maine have hardly a cartridge left. So we go down the hill at the rebels with the bayonet, the whole line, swinging round like a gate!', places: ['Little Round Top'], units: ['u_vincent'], aside: "(On turns 9 and 10 Vincent's brigade can go 1 tile farther, does 25% more damage to whoever is beside it, and gets no fire back.)" },
      ],
    },
    {
      id: 'evening',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10,
      lines: [
        { speaker: 'hancock', text: 'There is a hole in my line on Cemetery Ridge, a quarter of a mile wide. What regiment is this?', places: ['Cemetery Ridge'] },
        { speaker: 'narrator', text: '"First Minnesota," said its colonel. In the real battle General Hancock pointed at the enemy flags and told him to take them. Of 262 men, 215 were hit.' },
        { speaker: 'meade', text: 'Those men bought us five minutes, and five minutes was enough to close the hole.' },
      ],
    },
    {
      id: 'pickett_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 12,
      lines: [
        { speaker: 'relee', text: 'It is July 3. Yesterday we tried both ends of the Union line, General Longstreet. Today we attack the center, on Cemetery Ridge. It must be weak.', places: ['Little Round Top', "Culp's Hill", 'The Angle'] },
        { speaker: 'longstreet', text: 'No fifteen thousand men ever arrayed for battle can take that position, sir.', places: ['The Angle'] },
        { speaker: 'narrator', text: 'Then some 150 Confederate cannon open fire at once. People say that they heard it in Pittsburgh, 150 miles away.', aside: '(On turns 12 and 13 the Confederate artillery reaches 1 tile farther, and stuns everybody it hits. Stunned men cannot fire back for the rest of the turn, so let the infantry attack them right after.)' },
        { speaker: 'pickett', text: 'General Longstreet, shall I advance?' },
        { speaker: 'narrator', text: 'General Longstreet cannot bring himself to say yes. He only nods. The attack is known today as Pickett\'s Charge.' },
      ],
    },
    {
      id: 'high_water',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 13 && !!unit(s, 'c_armistead'),
      lines: [
        { speaker: 'armistead', text: 'Come on, boys! Give them the cold steel! Who will follow me?', aside: "(On turns 13 and 14 Pickett's three brigades can go 1 tile farther, do 25% more damage to whoever is beside them, and get no fire back.)" },
        { speaker: 'narrator', text: 'General Armistead puts his hat on the point of his sword, so his men can see where he is.' },
        { speaker: 'hancock', text: 'There are times when a corps commander\'s life does not count. Hold that stone wall!', places: ['The Angle'] },
      ],
    },
    {
      id: 'hill_taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [
        { speaker: 'howard', text: 'The rebels are capturing Cemetery Hill! They are in among our cannon! Hit them with ramrods, with stones, with anything!', places: ['Cemetery Hill'] },
        { speaker: 'ewell', text: 'Cemetery Hill is ours! Send me everything you have, and we will keep it!', places: ['Cemetery Hill'] },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn >= 7 && left(s, 'confederate') < 0.45,
      lines: [
        { speaker: 'longstreet', text: 'We are wrecking the best infantry in the world against those rocky hills.', places: ["Devil's Den", 'Little Round Top'] },
        { speaker: 'relee', text: 'My men have never failed me yet.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn >= 7 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'meade', text: 'Can the army stay where it is, General Hancock?' },
        { speaker: 'hancock', text: 'Stay and fight it out, General Meade. We have done enough retreating.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "News of your cavalry's win at Brandy Station puts fresh heart in the Eleventh Corps: Colonel Wladimir Krzyzanowski's brigade has hurried ahead to Cemetery Hill.",
      unit: { id: 'u_krzy', side: 'union', type: 'infantry', name: '2nd Brigade (Krzyzanowski)', leader: 'Col. Wladimir Krzyzanowski', x: 12, y: 6, hp: 80, order: { kind: 'defend', x: 11, y: 6, radius: 2 } },
    },
    confederate: {
      text: "Your win at Brandy Station means that the government in Richmond can spare you more men: General Montgomery Corse's Virginians, who were left behind in the real war, march with General Hill.",
      unit: { id: 'c_corse', side: 'confederate', type: 'infantry', name: "Corse's Virginians", leader: 'Brig. Gen. Montgomery Corse', x: 0, y: 5, hp: 95 },
    },
  },

  outro: {
    union: [
      { speaker: 'relee', text: 'It is all my fault. It is I who have lost this fight, and you must help me out of it as best you can.' },
      { speaker: 'pickett', text: 'General Lee, I have no division now.' },
      { speaker: 'narrator', text: 'In the real battle too, Cemetery Hill held. In three days about 50,000 men were killed, wounded, captured or missing. General Lee retreated in the rain on July 4. The same day, far to the west, the city of Vicksburg surrendered to General Grant.' },
      { speaker: 'narrator', text: 'In November President Lincoln came to open the soldiers\' cemetery on the hill. He spoke for two minutes, and promised that government of the people, by the people, for the people, shall not perish from the earth.' },
    ],
    confederate: [
      { speaker: 'ewell', text: 'Cemetery Hill is ours, and the Union line is coming apart like wet paper!' },
      { speaker: 'meade', text: 'Fall back south to Pipe Creek, and save the cannon. We must stay between Lee and Washington.' },
      { speaker: 'narrator', text: 'In the real battle the Union army kept Cemetery Hill for all three days. Lee went back to Virginia, and never came north with his whole army again.' },
    ],
  },
};
