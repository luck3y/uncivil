// Battle of the Wilderness, May 5-6, 1864
//
// One tile is very roughly 500 yards; one unit is a brigade or a group of guns.
// North is up. The armies meet on two roads that run side by side through the
// woods: the Orange Turnpike in the north and the Orange Plank Road in the south.
// The Brock Road joins them in the east, and it is the way to Richmond.
//
// Nobody won the real battle. So here both sides have something to take: the
// Confederates the crossroads on the Brock Road, and the Union the clearing at the
// Tapp farm, where Lee had his headquarters. If neither falls, the Union keeps the
// road south, which is what Grant really used it for.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields  ==road  #=unfinished railroad  f=woods  h=hill  ~=creek
//              s=earthworks  o=house or tavern  *=objective

import type { GameState, Scenario, Side } from '../engine/types';
import { WILDERNESS_HISTORY } from './wildernessHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const WILDERNESS: Scenario = {
  id: 'wilderness-1864',
  title: 'The Wilderness',
  date: 'May 5-6, 1864',
  dryWoods: true, // the woods really caught fire here, among the wounded
  blurb:
    'General Ulysses S. Grant meets General Robert E. Lee for the first time, in a forest in Virginia so thick that regiments fire at sounds. Each side can win it: the Union by ' +
    "taking Lee's headquarters, the Confederates by taking the crossroads on the Brock Road. In the real battle, nobody did.",
  history: WILDERNESS_HISTORY,
  terrainNames: { river: 'Wilderness Run', lane: 'Earthworks', rail: 'Unfinished railroad' },
  width: 22,
  height: 15,
  map: [
    'fff.ffffffffff=fffffff',
    'ffffff.fffffff=ff.ffff',
    'f.ffffsfffffff=fffffff',
    'ffffffs...ffff=offffff',
    '======================',
    'ffffffs...ff..f.=fffff',
    'ff.ffffff.o~fo..=ff.ff',
    'fffffffff.f~f...=fffff',
    'ffff.f.oh.f~fff.=fff..',
    'fff.fffffff..ffs=f====',
    'f.fofffff..*.===*==fff',
    '==============fs==fff.',
    'ffff.ffffffffffs.=ffff',
    '#############f.ff=f.ff',
    'ff.fff.ffff.fffff==fff',
  ],
  labels: [
    { text: 'Germanna Plank Road', x: 16.5, y: 1, area: [[14, 0, 14, 4]] },
    { text: 'Orange Turnpike', aka: ['the turnpike'], x: 2.5, y: 4, area: [[0, 4, 21, 4]] },
    { text: 'Saunders Field', x: 8, y: 3, area: [[7, 3, 9, 5]] },
    { text: 'Wilderness Tavern', x: 17, y: 3, area: [[15, 3, 15, 3]] },
    { text: 'Lacy House', x: 14, y: 6, area: [[13, 6, 13, 6]] },
    { text: 'Higgerson farm', x: 9, y: 6, area: [[10, 6, 10, 6]] },
    { text: 'Chewning farm', x: 7, y: 8 },
    { text: 'Tapp farm', x: 11, y: 10 },
    { text: "Parker's Store", x: 3, y: 10 },
    { text: 'Orange Plank Road', aka: ['the Plank Road'], x: 2.5, y: 11, area: [[0, 11, 13, 11], [13, 10, 16, 10]] },
    { text: 'Brock Road', x: 18, y: 7, area: [[16, 5, 16, 11], [17, 11, 17, 13], [17, 14, 18, 14]] },
    { text: 'Brock Road crossroads', aka: ['the crossroads'], x: 17.3, y: 10, area: [[16, 10, 16, 10]] },
    { text: 'Unfinished railroad', aka: ['the railroad bed'], x: 4, y: 13, area: [[0, 13, 12, 13]] },
  ],
  firstSide: 'union',
  turnLimit: 16,
  turnLimitWinner: 'union',
  nights: [7],
  noRoutWhileWaiting: ['union', 'confederate'],
  routThreshold: { union: 0.12, confederate: 0.2 },
  objectives: [
    { id: 'cross', name: 'Brock Road crossroads', x: 16, y: 10, owner: 'union', capturedBy: 'confederate' },
    { id: 'tapp', name: "Lee's headquarters", x: 11, y: 10, owner: 'confederate', capturedBy: 'union' },
  ],

  units: [
    // ---- Union: Warren's Fifth Corps ----
    { id: 'u_ayres', side: 'union', type: 'infantry', name: "Ayres's Brigade", leader: 'Brig. Gen. Romeyn Ayres', x: 11, y: 3, hp: 88, order: { kind: 'defend', x: 10, y: 3, radius: 2 } },
    { id: 'u_bartlett', side: 'union', type: 'infantry', name: "Bartlett's Brigade", leader: 'Brig. Gen. Joseph Bartlett', x: 11, y: 5, hp: 88, order: { kind: 'defend', x: 10, y: 5, radius: 2 } },
    { id: 'u_cutler', side: 'union', type: 'infantry', name: 'Iron Brigade (Cutler)', leader: 'Brig. Gen. Lysander Cutler', x: 10, y: 5, hp: 88, order: { kind: 'defend', x: 9, y: 6, radius: 2, untilTurn: 8 } },
    { id: 'u_stone', side: 'union', type: 'infantry', name: "Stone's Brigade", leader: 'Col. Roy Stone', x: 12, y: 4, hp: 88, order: { kind: 'defend', x: 10, y: 7, radius: 1, untilTurn: 8 } },
    { id: 'u_rice', side: 'union', type: 'infantry', name: "Rice's Brigade", leader: 'Brig. Gen. James Rice', x: 14, y: 6, hp: 88, order: { kind: 'defend', x: 9, y: 8, radius: 1, untilTurn: 8 } },
    { id: 'u_mccandless', side: 'union', type: 'infantry', name: 'Pennsylvania Reserves (McCandless)', leader: 'Col. William McCandless', x: 8, y: 7, hp: 70, order: { kind: 'defend', x: 7, y: 8, radius: 1, untilTurn: 8 } },
    { id: 'u_baxter', side: 'union', type: 'infantry', name: "Baxter's Brigade", leader: 'Brig. Gen. Henry Baxter', x: 15, y: 5, hp: 88, order: { kind: 'defend', x: 14, y: 7, radius: 2, untilTurn: 8 } },
    { id: 'u_wainwright', side: 'union', type: 'artillery', name: 'Fifth Corps Artillery', leader: 'Col. Charles Wainwright', x: 13, y: 5, hp: 88, order: { kind: 'defend', x: 12, y: 5, radius: 1 } },
    // ---- Union: Getty's division and Hammond's cavalry ----
    { id: 'u_wheaton', side: 'union', type: 'infantry', name: "Wheaton's Brigade", leader: 'Brig. Gen. Frank Wheaton', x: 14, y: 3, hp: 88, order: { kind: 'defend', x: 16, y: 10, radius: 1, untilTurn: 6 } },
    { id: 'u_lagrant', side: 'union', type: 'infantry', name: 'Vermont Brigade (Grant)', leader: 'Col. Lewis Grant', x: 14, y: 2, hp: 88, order: { kind: 'defend', x: 15, y: 11, radius: 1, untilTurn: 6 } },
    { id: 'u_eustis', side: 'union', type: 'infantry', name: "Eustis's Brigade", leader: 'Brig. Gen. Henry Eustis', x: 14, y: 1, hp: 88, order: { kind: 'defend', x: 15, y: 9, radius: 1, untilTurn: 6 } },
    { id: 'u_hammond', side: 'union', type: 'cavalry', name: '5th New York Cavalry (Hammond)', leader: 'Lt. Col. John Hammond', x: 8, y: 11, hp: 53, order: { kind: 'defend', x: 13, y: 11, radius: 2, untilTurn: 4 } },
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: "Ambulance Corps", leader: 'Surg. Thomas McParlin', x: 15, y: 6, order: { kind: 'hold', radius: 2 } },

    // ---- Confederate: Ewell's Second Corps ----
    { id: 'c_walker', side: 'confederate', type: 'infantry', name: 'Stonewall Brigade (Walker)', leader: 'Brig. Gen. James Walker', x: 6, y: 2, hp: 80, order: { kind: 'defend', x: 6, y: 2, radius: 1 } },
    { id: 'c_stafford', side: 'confederate', type: 'infantry', name: "Stafford's Louisianans", leader: 'Brig. Gen. Leroy Stafford', x: 6, y: 3, hp: 80, order: { kind: 'defend', x: 6, y: 3, radius: 1 } },
    { id: 'c_jones', side: 'confederate', type: 'infantry', name: "Jones's Virginians", leader: 'Brig. Gen. John M. Jones', x: 6, y: 5, hp: 80, order: { kind: 'defend', x: 6, y: 5, radius: 1 } },
    { id: 'c_battle', side: 'confederate', type: 'infantry', name: "Battle's Alabamians", leader: 'Brig. Gen. Cullen Battle', x: 5, y: 5, order: { kind: 'defend', x: 7, y: 5, radius: 2 } },
    { id: 'c_doles', side: 'confederate', type: 'infantry', name: "Doles's Georgians", leader: 'Brig. Gen. George Doles', x: 6, y: 6, order: { kind: 'defend', x: 7, y: 6, radius: 2, untilTurn: 5 } },
    { id: 'c_daniel', side: 'confederate', type: 'infantry', name: "Daniel's North Carolinians", leader: 'Brig. Gen. Junius Daniel', x: 5, y: 7, order: { kind: 'defend', x: 7, y: 7, radius: 2, untilTurn: 4 } },
    { id: 'c_gordon', side: 'confederate', type: 'infantry', name: "Gordon's Georgians", leader: 'Brig. Gen. John B. Gordon', x: 3, y: 4, order: { kind: 'defend', x: 8, y: 6, radius: 2, untilTurn: 12 } },
    { id: 'c_pegram', side: 'confederate', type: 'infantry', name: "Pegram's Virginians", leader: 'Brig. Gen. John Pegram', x: 3, y: 3, hp: 80, order: { kind: 'defend', x: 6, y: 1, radius: 1 } },
    { id: 'c_long', side: 'confederate', type: 'artillery', name: 'Second Corps Artillery', leader: 'Brig. Gen. Armistead Long', x: 5, y: 4, order: { kind: 'defend', x: 5, y: 4, radius: 1 } },
    // ---- Confederate: Heth's division of Hill's Third Corps ----
    { id: 'c_cooke', side: 'confederate', type: 'infantry', name: "Cooke's North Carolinians", leader: 'Brig. Gen. John Cooke', x: 6, y: 11, order: { kind: 'defend', x: 11, y: 10, radius: 1, untilTurn: 4 } },
    { id: 'c_davis', side: 'confederate', type: 'infantry', name: "Davis's Mississippians (Stone)", leader: 'Col. John M. Stone', x: 5, y: 11 },
    { id: 'c_kirkland', side: 'confederate', type: 'infantry', name: "Kirkland's North Carolinians", leader: 'Brig. Gen. William Kirkland', x: 4, y: 11, order: { kind: 'defend', x: 11, y: 10, radius: 1 } },
    { id: 'c_hwalker', side: 'confederate', type: 'infantry', name: "Walker's and Archer's Brigades", leader: 'Brig. Gen. Henry Walker', x: 3, y: 11 },
    { id: 'c_poague', side: 'confederate', type: 'artillery', name: "Poague's Guns", leader: 'Lt. Col. William Poague', x: 2, y: 10, order: { kind: 'defend', x: 10, y: 10, radius: 1 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: "Infirmary Corps", leader: 'Surg. LaFayette Guild', x: 2, y: 11, order: { kind: 'hold', radius: 2 } },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: '50th New York Engineers', leader: 'Lt. Col. Ira Spaulding', x: 16, y: 8, hp: 55, order: { kind: 'defend', x: 16, y: 10, radius: 2 } },
    { id: 'c_blackford', side: 'confederate', type: 'sharpshooter', name: 'Rodes\'s Sharpshooters (Blackford)', leader: 'Maj. Eugene Blackford', x: 4, y: 6, hp: 60 },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_upton', side: 'union', type: 'infantry', name: "Upton's Brigade", leader: 'Col. Emory Upton', x: 14, y: 0, hp: 88, order: { kind: 'defend', x: 9, y: 2, radius: 1 } },
        { id: 'u_russell', side: 'union', type: 'infantry', name: "Russell's Brigade", leader: 'Brig. Gen. David Russell', x: 13, y: 0, hp: 88, order: { kind: 'defend', x: 9, y: 1, radius: 1 } },
      ],
    },
    {
      turn: 2, side: 'confederate',
      units: [
        { id: 'c_lane', side: 'confederate', type: 'infantry', name: "Lane's North Carolinians", leader: 'Brig. Gen. James Lane', x: 0, y: 11 },
        { id: 'c_scales', side: 'confederate', type: 'infantry', name: "Scales's North Carolinians", leader: 'Brig. Gen. Alfred Scales', x: 0, y: 12 },
        { id: 'c_mcgowan', side: 'confederate', type: 'infantry', name: "McGowan's South Carolinians", leader: 'Brig. Gen. Samuel McGowan', x: 0, y: 10 },
        { id: 'c_thomas', side: 'confederate', type: 'infantry', name: "Thomas's Georgians", leader: 'Brig. Gen. Edward Thomas', x: 1, y: 12, order: { kind: 'defend', x: 11, y: 9, radius: 2 } },
        { id: 'c_rosser', side: 'confederate', type: 'cavalry', name: 'Laurel Brigade (Rosser)', leader: 'Brig. Gen. Thomas Rosser', x: 0, y: 14, hp: 80, order: { kind: 'defend', x: 10, y: 14, radius: 3 } },
      ],
    },
    {
      turn: 4, side: 'union',
      units: [
        { id: 'u_ward', side: 'union', type: 'infantry', name: "Ward's Brigade", leader: 'Brig. Gen. J. H. Hobart Ward', x: 18, y: 14, hp: 88, order: { kind: 'defend', x: 15, y: 12, radius: 2, untilTurn: 8 } },
        { id: 'u_hays', side: 'union', type: 'infantry', name: "Hays's Brigade", leader: 'Brig. Gen. Alexander Hays', x: 17, y: 14, hp: 88, order: { kind: 'defend', x: 16, y: 11, radius: 2, untilTurn: 8 } },
        { id: 'u_mcallister', side: 'union', type: 'infantry', name: "McAllister's Brigade", leader: 'Col. Robert McAllister', x: 19, y: 14, hp: 79, order: { kind: 'defend', x: 16, y: 12, radius: 2, untilTurn: 8 } },
        { id: 'u_seymour', side: 'union', type: 'infantry', name: "Seymour's Brigade", leader: 'Brig. Gen. Truman Seymour', x: 14, y: 0, hp: 70, order: { kind: 'defend', x: 8, y: 0, radius: 1 } },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_carroll', side: 'union', type: 'infantry', name: "Carroll's Brigade", leader: 'Col. Samuel Carroll', x: 17, y: 14, hp: 88, order: { kind: 'defend', x: 16, y: 11, radius: 2, untilTurn: 8 } },
        { id: 'u_webb', side: 'union', type: 'infantry', name: "Webb's Brigade", leader: 'Brig. Gen. Alexander Webb', x: 18, y: 14, hp: 88, order: { kind: 'defend', x: 16, y: 9, radius: 2, untilTurn: 8 } },
        { id: 'u_miles', side: 'union', type: 'infantry', name: "Miles's Brigade", leader: 'Col. Nelson Miles', x: 19, y: 14, hp: 88, order: { kind: 'defend', x: 15, y: 14, radius: 2 } },
        { id: 'u_brooke', side: 'union', type: 'infantry', name: "Brooke's Brigade", leader: 'Col. John Brooke', x: 20, y: 14, hp: 88, order: { kind: 'defend', x: 17, y: 13, radius: 2 } },
      ],
    },
    {
      turn: 6, side: 'union',
      units: [
        { id: 'u_tidball', side: 'union', type: 'artillery', name: 'Second Corps Artillery', leader: 'Col. John Tidball', x: 18, y: 14, hp: 88, order: { kind: 'defend', x: 16, y: 12, radius: 2 } },
      ],
    },
    {
      turn: 8, side: 'union',
      units: [
        { id: 'u_hartranft', side: 'union', type: 'infantry', name: "Hartranft's Brigade", leader: 'Col. John Hartranft', x: 14, y: 0, hp: 79 },
        { id: 'u_sgriffin', side: 'union', type: 'infantry', name: "Griffin's New Englanders", leader: 'Col. Simon Griffin', x: 13, y: 0, hp: 79 },
        { id: 'u_shaler', side: 'union', type: 'infantry', name: "Shaler's Brigade", leader: 'Brig. Gen. Alexander Shaler', x: 15, y: 0, hp: 70, order: { kind: 'defend', x: 10, y: 0, radius: 1 } },
        { id: 'u_custer', side: 'union', type: 'cavalry', name: 'Michigan Brigade (Custer)', leader: 'Brig. Gen. George A. Custer', x: 19, y: 14, hp: 70, order: { kind: 'defend', x: 17, y: 14, radius: 3 } },
      ],
    },
    {
      turn: 8, side: 'confederate',
      units: [
        { id: 'c_ramseur', side: 'confederate', type: 'infantry', name: "Ramseur's North Carolinians", leader: 'Brig. Gen. Stephen Ramseur', x: 0, y: 4 },
        { id: 'c_gregg', side: 'confederate', type: 'infantry', name: 'Texas Brigade (Gregg)', leader: 'Brig. Gen. John Gregg', x: 0, y: 11, hp: 80 },
        { id: 'c_perryw', side: 'confederate', type: 'infantry', name: "Law's Alabamians (Perry)", leader: 'Col. William Perry', x: 1, y: 10 },
        { id: 'c_gtanderson', side: 'confederate', type: 'infantry', name: "Anderson's Georgians", leader: 'Brig. Gen. George T. Anderson', x: 0, y: 12 },
        { id: 'c_henagan', side: 'confederate', type: 'infantry', name: "Kershaw's South Carolinians (Kennedy)", leader: 'Col. John Kennedy', x: 1, y: 11 },
        { id: 'c_humphreys', side: 'confederate', type: 'infantry', name: "Humphreys's Mississippians", leader: 'Brig. Gen. Benjamin Humphreys', x: 1, y: 12 },
      ],
    },
    {
      turn: 9, side: 'union',
      units: [
        { id: 'u_leasure', side: 'union', type: 'infantry', name: "Leasure's Brigade", leader: 'Col. Daniel Leasure', x: 21, y: 9, hp: 79 },
      ],
    },
    {
      turn: 9, side: 'confederate',
      units: [
        { id: 'c_jenkins', side: 'confederate', type: 'infantry', name: "Jenkins's South Carolinians", leader: 'Brig. Gen. Micah Jenkins', x: 0, y: 11 },
        { id: 'c_wofford', side: 'confederate', type: 'infantry', name: "Wofford's Georgians", leader: 'Brig. Gen. William Wofford', x: 0, y: 13 },
        { id: 'c_mahone', side: 'confederate', type: 'infantry', name: "Mahone's Virginians", leader: 'Brig. Gen. William Mahone', x: 1, y: 13 },
        { id: 'c_perrin', side: 'confederate', type: 'infantry', name: "Perrin's Alabamians", leader: 'Brig. Gen. Abner Perrin', x: 1, y: 12 },
      ],
    },
    { turn: 4, side: 'union', units: [{ id: 'u_sharpshooters', side: 'union', type: 'sharpshooter', name: '2nd U.S. Sharpshooters', leader: 'With Hays\'s brigade', x: 16, y: 14, hp: 55 }] },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Lt. Gen., commanding all Union armies', side: 'union', at: { x: 15, y: 6 } },
    { id: 'meade', name: 'George G. Meade', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 14, y: 5 } },
    { id: 'warren', name: 'Gouverneur K. Warren', title: 'Maj. Gen., Fifth Corps', side: 'union', units: ['u_ayres', 'u_bartlett', 'u_cutler', 'u_stone', 'u_rice', 'u_mccandless', 'u_baxter', 'u_wainwright'] },
    { id: 'sedgwick', name: 'John Sedgwick', title: 'Maj. Gen., Sixth Corps', side: 'union', units: ['u_upton', 'u_russell', 'u_seymour', 'u_shaler'] },
    { id: 'getty', name: 'George W. Getty', title: 'Brig. Gen., Sixth Corps', side: 'union', units: ['u_wheaton', 'u_lagrant', 'u_eustis'] },
    { id: 'hancock', name: 'Winfield S. Hancock', title: 'Maj. Gen., Second Corps', side: 'union', units: ['u_ward', 'u_hays', 'u_mcallister', 'u_carroll', 'u_webb', 'u_miles', 'u_brooke', 'u_tidball'] },
    { id: 'wadsworth', name: 'James S. Wadsworth', title: 'Brig. Gen., Fifth Corps', side: 'union', units: ['u_cutler', 'u_stone', 'u_rice'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 10, y: 10 } },
    { id: 'ewell', name: 'Richard Ewell', title: 'Lt. Gen., Second Corps', side: 'confederate', units: ['c_walker', 'c_stafford', 'c_jones', 'c_battle', 'c_doles', 'c_daniel', 'c_gordon', 'c_pegram', 'c_long', 'c_ramseur'] },
    { id: 'aphill', name: 'A. P. Hill', title: 'Lt. Gen., Third Corps', side: 'confederate', units: ['c_cooke', 'c_davis', 'c_kirkland', 'c_hwalker', 'c_lane', 'c_scales', 'c_mcgowan', 'c_thomas', 'c_poague'] },
    { id: 'longstreet', name: 'James Longstreet', title: 'Lt. Gen., First Corps', side: 'confederate', units: ['c_gregg', 'c_perryw', 'c_gtanderson', 'c_jenkins', 'c_henagan', 'c_humphreys', 'c_wofford'] },
    { id: 'gordon', name: 'John B. Gordon', title: 'Brig. Gen., Second Corps', side: 'confederate', units: ['c_gordon'] },
    { id: 'barlow', name: 'Francis C. Barlow', title: 'Commanding 1st Division', side: 'union', units: ['u_miles', 'u_brooke'] },
    { id: 'birney', name: 'David B. Birney', title: 'Commanding 3rd Division', side: 'union', units: ['u_ward', 'u_hays'] },
    { id: 'ricketts', name: 'James B. Ricketts', title: 'Commanding 3rd Division', side: 'union', units: ['u_seymour'] },
    { id: 'merritt', name: 'Wesley Merritt', title: 'Commanding 1st Cavalry Division', side: 'union', units: ['u_custer'] },
    { id: 'tgstevenson', name: 'Thomas G. Stevenson', title: 'Commanding 1st Division', side: 'union', units: ['u_leasure'] },
    { id: 'potter', name: 'Robert B. Potter', title: 'Commanding 2nd Division', side: 'union', units: ['u_sgriffin'] },
    { id: 'willcox', name: 'Orlando B. Willcox', title: 'Commanding 3rd Division', side: 'union', units: ['u_hartranft'] },
    { id: 'field', name: 'Charles W. Field', title: 'Commanding Field\'s Division', side: 'confederate', units: ['c_gregg', 'c_perryw', 'c_gtanderson', 'c_jenkins'] },
    { id: 'kershaw', name: 'Joseph B. Kershaw', title: 'Commanding Kershaw\'s Division', side: 'confederate', units: ['c_henagan', 'c_humphreys', 'c_wofford'] },
    { id: 'ejohnson', name: 'Edward "Allegheny" Johnson', title: 'Commanding Johnson\'s Division', side: 'confederate', units: ['c_walker', 'c_stafford', 'c_jones'] },
    { id: 'heth', name: 'Henry Heth', title: 'Commanding Heth\'s Division', side: 'confederate', units: ['c_cooke', 'c_davis', 'c_kirkland', 'c_hwalker'] },
    { id: 'cwilcox', name: 'Cadmus M. Wilcox', title: 'Commanding Wilcox\'s Division', side: 'confederate', units: ['c_lane', 'c_scales', 'c_mcgowan', 'c_thomas'] },
    { id: 'ayres', name: 'Romeyn B. Ayres', title: 'Brig. Gen., Ayres\'s Brigade', side: 'union', units: ['u_ayres'] },
    { id: 'narrator', name: 'May 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Lt. Gen. Ulysses S. Grant, on your way to Richmond with the Union army. Hold the Brock Road crossroads, on the right of the map, and your road south stays open.",
      "Brig. Gen. George Getty's division must reach the crossroads before the Confederates of Lt. Gen. A. P. Hill do. They are coming down the Orange Plank Road, and only a few hundred of your cavalry stand in their way.",
      "Maj. Gen. Winfield Hancock's corps comes up from the south on turns 4 to 6, and Maj. Gen. Ambrose Burnside's on turns 8 and 9. On the same turns Lt. Gen. James Longstreet's Confederate corps comes to help General Lee.",
      "VICTORY: If your infantry captures Lee's headquarters at the Tapp farm (which takes two or more turns), or you hold the crossroads for 16 turns, or break the Confederate army (reduce it below 20% strength once all of it is here), then you have won.",
      'DEFEAT: If you lose the crossroads, or fall below 12% strength once your whole army is here, then the road south is shut and you will lose.',
    ],
    confederate: [
      'You are General Robert E. Lee, with your headquarters at the Tapp farm. The Union army of Lt. Gen. Ulysses S. Grant is marching south through the woods in front of you, where it cannot use its numbers or its cannon.',
      "Two of your three corps are here. Send Lt. Gen. A. P. Hill's down the Orange Plank Road to the Brock Road crossroads, on the right of the map, before Maj. Gen. Winfield Hancock's Union corps can fill the woods around it.",
      "Lt. Gen. James Longstreet's corps arrives on turns 8 and 9. In the south, an unfinished railroad leads around the end of the Union line.",
      'VICTORY: If your infantry captures the Brock Road crossroads (which takes two or more turns), or you break the Union army (reduce it below 12% strength once all of it is here), then you have won.',
      'DEFEAT: If you lose your headquarters at the Tapp farm, fail to win within 16 turns, or fall below 20% strength once your whole army is here, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'A year ago, at Chancellorsville, the Union army was beaten in this forest. The soldiers find skulls among the leaves, and they know where they are.' },
        { speaker: 'warren', text: 'Confederate infantry on the Orange Turnpike, General Meade, coming from the west. I cannot see how many, in these woods. I cannot see anything.', to: 'meade' },
        { speaker: 'grant', text: 'General Meade, if there is a chance to pitch into a part of Lee\'s army, do it. Do not stop to line everybody up.', to: 'meade' },
        { speaker: 'relee', text: 'General Grant has stopped in the Wilderness, where his cannon are of no use to him. That is more than I had hoped for.', to: 'ewell' },
      ],
    },
    {
      id: 'getty_runs',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'meade', text: "The rebel General Hill is coming down the Plank Road. If he takes the crossroads, General Hancock's corps is cut off from us. General Getty, go and hold it!", places: ['Orange Plank Road', 'Brock Road crossroads'] },
        { speaker: 'getty', text: 'My staff and I will stand in the crossroads ourselves until my men come up, General Meade.' },
      ],
    },
    {
      id: 'generals_run',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3,
      lines: [
        { speaker: 'narrator', text: 'General Lee, General A. P. Hill and General Jeb Stuart sit down to talk at the Tapp farm. A line of Union skirmishers walks out of the trees. Everybody is equally surprised.' },
        { speaker: 'aphill', text: 'General Lee, I believe we should move.' },
      ],
    },
    {
      id: 'field_burns',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'narrator', text: 'In the real battle, the dry grass in Saunders Field caught fire from the muskets. The wounded of both sides lay in it, and men of both sides tried to drag them out.' },
        { speaker: 'warren', text: "General Sedgwick, your Sixth Corps was supposed to be north of mine, at the right end of my line. There was nobody there!" },
        { speaker: 'sedgwick', text: 'We are coming as fast as the road lets us, General Warren.' },
      ],
    },
    {
      id: 'hancock_arrives',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'hancock', text: 'Report to General Meade that it is very hard to bring troops up through these woods. General Getty, I will help you attack with what I have.', to: 'getty' },
        { speaker: 'getty', text: "Then tell your men to keep low. The bullets are cutting off the young trees at the height of a man's belt." },
      ],
    },
    {
      id: 'night',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'aphill', text: 'General Lee, my lines zigzag through these woods like a rail fence. May I straighten them out tonight, before the Yankees attack again?' },
        { speaker: 'relee', text: "Let the men rest. General Longstreet's corps will be here before daylight, to take their place." },
        { speaker: 'narrator', text: 'General Longstreet is ten miles away.' },
      ],
    },
    {
      id: 'hancock_drives',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'narrator', text: 'It is May 6, five in the morning. General Grant has ordered the whole Union line to go forward at once.' },
        { speaker: 'hancock', text: 'Tell General Meade we are driving the rebels most beautifully!', to: '' },
        { speaker: 'grant', text: 'And where is General Burnside? He was to attack at the same time.' },
      ],
    },
    {
      id: 'lee_to_the_rear',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: (s) => [
        ...(unit(s, 'c_gregg')
          ? [
              { speaker: 'relee', text: 'What brigade is this, here at the Tapp farm?', to: 'c_gregg' },
              { speaker: 'narrator', text: '"The Texas Brigade!"' },
              { speaker: 'relee', text: 'Texans always move them! Come, I will lead you myself.', to: 'c_gregg' },
              { speaker: 'narrator', text: '"Lee to the rear!" they shout, and somebody takes hold of his horse. They will not go forward until he goes back.' },
            ]
          : []),
        { speaker: 'longstreet', text: 'General Lee, if you leave my men to me, I will have your line back in an hour.', to: 'relee' },
      ],
    },
    {
      id: 'railroad_bed',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 11,
      lines: [
        { speaker: 'longstreet', text: 'The unfinished railroad at the bottom of the map runs right past the end of the Union line, and nobody is watching it. Take four brigades along the railroad bed, and hit the Yankees from the side.' },
      ],
    },
    {
      id: 'wet_blanket',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12,
      lines: (s) => [
        ...(unit(s, 'u_cutler') || unit(s, 'u_stone') || unit(s, 'u_rice') ? [{ speaker: 'wadsworth', text: 'The rebels are behind us! Form here, men! Face about!', to: '' }] : []),
        { speaker: 'hancock', text: 'General Longstreet is rolling up the end of my line like a wet blanket. Back to the Brock Road, everybody!', to: '' },
      ],
    },
    {
      id: 'longstreet_shot',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 13,
      lines: [
        { speaker: 'narrator', text: 'In the real battle General Longstreet, riding ahead through the smoke, was shot in the neck by his own side. Stonewall Jackson had been shot the same way, a few miles from here, almost exactly a year ago.' },
        { speaker: 'longstreet', text: 'Tell General Field to take command of my corps... and press the enemy.', to: '' },
      ],
    },
    {
      id: 'gordon_flank',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 12 && !!unit(s, 'c_gordon'),
      lines: [
        { speaker: 'gordon', text: 'I have looked for myself. General Ewell, the north end of the Union line is just hanging there in the woods, with nobody to guard it. Let me attack it!' },
        { speaker: 'ewell', text: 'General Early thinks that it is a trap, General Gordon. But all right. Try it.' },
      ],
    },
    {
      id: 'somersault',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 14,
      lines: [
        { speaker: 'narrator', text: 'An officer rides up to General Grant in a panic. He knows General Lee, he says. Lee will cut the army off from the Rapidan River, behind it.' },
        { speaker: 'grant', text: 'I am heartily tired of hearing what Lee is going to do. Some of you think he is going to turn a double somersault and land in our rear. Go back, and think about what we are going to do.', to: '' },
      ],
    },
    {
      id: 'cross_taken',
      trigger: 'afterAction',
      when: (s, ctx) => ctx?.kind === 'capture' && s.objectives[0].owner === 'confederate',
      lines: [
        { speaker: 'aphill', text: 'We have the Brock Road crossroads!' },
        { speaker: 'hancock', text: 'The rebels have the crossroads, General Meade, and my corps is cut off from the rest of the army.', to: 'meade' },
      ],
    },
    {
      id: 'tapp_taken',
      trigger: 'afterAction',
      when: (s, ctx) => ctx?.kind === 'capture' && s.objectives[1].owner === 'union',
      lines: [
        { speaker: 'hancock', text: "We have captured the Tapp farm! The flag is up over Lee's headquarters!" },
        { speaker: 'relee', text: 'The Yankees have captured my headquarters. Gentlemen, we must go. At once.', from: { x: 8, y: 11 } },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'meade', text: 'General Grant, we have never lost so many men in so short a time.' },
        { speaker: 'grant', text: 'I know it. Neither has General Lee.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'ewell', text: 'General Lee, my brigades are down to the size of regiments.' },
        { speaker: 'relee', text: 'That man Grant will fight us every day and every hour until the end of this war.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because you won at Olustee in Florida, the whole country is behind General Grant when he comes east, and volunteers are coming in: the Irish Brigade marches with General Hancock, its ranks full again.",
      unit: { id: 'u_smyth', side: 'union', type: 'infantry', name: 'Irish Brigade (Smyth)', leader: 'Col. Thomas Smyth', x: 15, y: 10, hp: 80, order: { kind: 'defend', x: 15, y: 10, radius: 1, untilTurn: 8 } },
    },
    confederate: {
      text: "Because the Yankees were beaten at Olustee, nobody is needed in Florida, and there are men to spare: General Robert Johnston's brigade need not guard the railroad, and joins General Ewell early.",
      unit: { id: 'c_rjohnston', side: 'confederate', type: 'infantry', name: "Johnston's North Carolinians", leader: 'Brig. Gen. Robert D. Johnston', x: 5, y: 10, hp: 80 },
    },
  },

  outro: {
    union: [
      { speaker: 'meade', text: 'After such a fight, General Grant, the army will expect to go back north across the Rapidan River. It always has.' },
      { speaker: 'grant', text: 'Then it will be surprised. We go south.' },
      { speaker: 'narrator', text: 'In the real battle nobody won, but it ended the same way. At the Brock Road crossroads the column turned south, toward Richmond. The tired soldiers saw it, and they began to cheer.' },
    ],
    confederate: [
      { speaker: 'aphill', text: 'The Yankees are beaten, General Lee. Any other general would be back over the river by morning.' },
      { speaker: 'relee', text: 'Any other general would. I do not think that General Grant will go back.' },
      { speaker: 'narrator', text: 'In the real battle neither side won, and both crossroads and headquarters stayed where they were. General Lee was right about General Grant: he marched on, south, the next night.' },
    ],
  },
};
