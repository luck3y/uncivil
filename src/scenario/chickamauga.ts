// Battle of Chickamauga, September 19-20, 1863
//
// One tile is very roughly 400 yards; one unit is a brigade or a group of
// batteries, and only about two thirds of the brigades present are shown. North
// is up: the LaFayette Road runs north to Chattanooga, Chickamauga Creek is in
// the east, and the gaps that lead to safety are in the northwest. Rosecrans has
// to keep the road. Snodgrass Hill, in his rear, is where the battle ends.
//
// Dialog is dramatized. Thomas "standing like a rock" is Garfield's phrase as it
// was reported soon after the battle.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=Chickamauga Creek  F=ford
//              B=bridge  s=log breastworks  o=farmhouse  *=Snodgrass Hill

import type { GameState, Scenario, Side } from '../engine/types';
import { CHICKAMAUGA_HISTORY } from './chickamaugaHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const CHICKAMAUGA: Scenario = {
  id: 'chickamauga-1863',
  title: 'Chickamauga',
  date: 'September 19-20, 1863',
  blurb:
    'The Union Maj. Gen. William Rosecrans has taken Chattanooga, Tennessee, almost without a fight. Now the Confederate Gen. Braxton Bragg has turned on him in the dark Georgia woods, ' +
    "with Lt. Gen. James Longstreet's veterans coming by train from Virginia. One badly worded order will decide everything.",
  history: CHICKAMAUGA_HISTORY,
  terrainNames: { river: 'Chickamauga Creek', lane: 'Log breastworks', objective: 'Snodgrass Hill' },
  width: 22,
  height: 15,
  map: [
    'f.ff..ff.f.=ffff.fff~f',
    'ff.fff.ff..=o.fffff.~.',
    'f.ffffff.f.=.sffffff~f',
    'fff.ff.fff.=.sffffo.~f',
    '==.ffhh*============B=',
    'f===fhhhff.=.sff.fff~f',
    'fff==.ffff.===fffff~~.',
    'ff.f==.ff..=.==.fffF.f',
    'fff.f=======..==ff~~f.',
    'f.fff=.f..f=f.f==~~.f.',
    'ff.ff=.hf.f=.ff.=B====',
    'f.fff=.f.f.=..f.~~.ff.',
    'ff.ff=f.ff.=..f.F.f.f.',
    'f.fff=.f.ff=.~~F~.f.f.',
    'ff.ff=f..f.=.~.f..ff.f',
  ],
  labels: [
    { text: "McFarland's Gap", x: 1.3, y: 4, area: [[0, 4, 1, 4]] },
    { text: 'to Chattanooga', x: 10, y: 0, area: [[11, 0, 11, 0]] },
    { text: 'McDonald farm', x: 12.5, y: 1, area: [[12, 1, 12, 1]] },
    { text: 'Horseshoe Ridge', x: 5, y: 5, area: [[5, 4, 7, 5, 'h']] },
    { text: 'Snodgrass Hill', x: 7, y: 4 },
    { text: 'Kelly field', x: 12, y: 4, area: [[12, 2, 12, 5]] },
    { text: "Jay's Mill", x: 18, y: 3 },
    { text: "Reed's Bridge", x: 20, y: 4 },
    { text: 'Winfrey field', x: 16, y: 5 },
    { text: 'Brock field', x: 15, y: 7 },
    { text: 'Dyer field', x: 8, y: 8, area: [[8, 8, 9, 9]] },
    { text: 'Brotherton farm', x: 11, y: 8 },
    { text: 'Widow Glenn', x: 7, y: 10 },
    { text: "Alexander's Bridge", x: 17, y: 10 },
    { text: 'Viniard farm', x: 11, y: 12, area: [[11, 12, 12, 12]] },
    { text: "Thedford's Ford", x: 16, y: 12 },
  ],
  firstSide: 'union',
  turnLimit: 17,
  turnLimitWinner: 'union',
  nights: [7, 14, 15, 16, 17],
  assault: 8,
  routThreshold: { union: 0.05, confederate: 0.1 },
  objectives: [{ id: 'snodgrass', name: 'Snodgrass Hill', x: 7, y: 4, owner: 'union', capturedBy: 'confederate' }],

  units: [
    // ---- Union: Thomas's Fourteenth Corps, in the north ----
    { id: 'u_croxton', side: 'union', type: 'infantry', name: '2nd Brigade (Croxton)', leader: 'Col. John Croxton', x: 13, y: 4, order: { kind: 'defend', x: 14, y: 4, radius: 2, untilTurn: 3 } },
    { id: 'u_vanderveer', side: 'union', type: 'infantry', name: '3rd Brigade (Van Derveer)', leader: 'Col. Ferdinand Van Derveer', x: 13, y: 2, order: { kind: 'defend', x: 12, y: 2, radius: 3 } },
    { id: 'u_kingj', side: 'union', type: 'infantry', name: 'U.S. Regulars (King)', leader: 'Brig. Gen. John H. King', x: 12, y: 3, order: { kind: 'defend', x: 13, y: 2, radius: 1 } },
    { id: 'u_scribner', side: 'union', type: 'infantry', name: '1st Brigade (Scribner)', leader: 'Col. Benjamin Scribner', x: 12, y: 4, order: { kind: 'defend', x: 13, y: 3, radius: 1 } },
    { id: 'u_church', side: 'union', type: 'artillery', name: "Thomas's Guns", leader: 'Capt. Josiah Church', x: 11, y: 4, order: { kind: 'defend', x: 11, y: 4, radius: 2 } },
    // ---- Union: Wilder's mounted infantry, in the south ----
    { id: 'u_wilder', side: 'union', type: 'cavalry', name: 'Lightning Brigade (Wilder)', leader: 'Col. John Wilder', x: 10, y: 11, order: { kind: 'hold', radius: 3 } },

    // ---- Confederate: first across the creek ----
    { id: 'c_davidson', side: 'confederate', type: 'cavalry', name: "Forrest's Cavalry (Davidson)", leader: 'Brig. Gen. Henry Davidson', x: 17, y: 4, hp: 78, order: { kind: 'hold', radius: 3, untilTurn: 3 } },
    { id: 'c_morton', side: 'confederate', type: 'horse', name: "Forrest's Horse Artillery (Morton)", leader: 'Capt. John W. Morton', x: 18, y: 4, hp: 59, order: { kind: 'hold', radius: 3, untilTurn: 3 } },
    { id: 'c_wilson', side: 'confederate', type: 'infantry', name: "Wilson's Brigade", leader: 'Col. Claudius Wilson', x: 18, y: 5, hp: 88 },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union', from: 'south',
      units: [
        { id: 'u_hazen', side: 'union', type: 'infantry', name: '2nd Brigade (Hazen)', leader: 'Brig. Gen. William Hazen', x: 11, y: 8, order: { kind: 'defend', x: 13, y: 5, radius: 2 } },
        { id: 'u_grose', side: 'union', type: 'infantry', name: '3rd Brigade (Grose)', leader: 'Col. William Grose', x: 11, y: 9, order: { kind: 'defend', x: 12, y: 7, radius: 2 } },
      ],
    },
    {
      turn: 3, side: 'union', from: 'south',
      units: [
        { id: 'u_baldwin', side: 'union', type: 'infantry', name: '3rd Brigade (Baldwin)', leader: 'Col. Philemon Baldwin', x: 11, y: 5, hp: 90, order: { kind: 'defend', x: 13, y: 4, radius: 1 } },
        { id: 'u_willich', side: 'union', type: 'infantry', name: '1st Brigade (Willich)', leader: 'Brig. Gen. August Willich', x: 11, y: 6, order: { kind: 'defend', x: 13, y: 5, radius: 1 } },
        { id: 'u_turchin', side: 'union', type: 'infantry', name: '3rd Brigade (Turchin)', leader: 'Brig. Gen. John Turchin', x: 11, y: 8, order: { kind: 'defend', x: 12, y: 7, radius: 1 } },
        { id: 'u_beatty', side: 'union', type: 'infantry', name: '1st Brigade (S. Beatty)', leader: 'Brig. Gen. Samuel Beatty', x: 11, y: 10, hp: 80, order: { kind: 'defend', x: 11, y: 8, radius: 2 } },
        { id: 'u_heg', side: 'union', type: 'infantry', name: '3rd Brigade (Heg)', leader: 'Col. Hans Christian Heg', x: 8, y: 11, hp: 80, order: { kind: 'defend', x: 11, y: 11, radius: 2, untilTurn: 11 } },
        { id: 'u_carlin', side: 'union', type: 'infantry', name: '2nd Brigade (Carlin)', leader: 'Brig. Gen. William Carlin', x: 8, y: 12, hp: 80, order: { kind: 'defend', x: 11, y: 12, radius: 2 } },
        { id: 'u_mendenhall', side: 'union', type: 'artillery', name: 'Dyer Field Guns', leader: 'Maj. John Mendenhall', x: 9, y: 10, order: { kind: 'defend', x: 8, y: 8, radius: 2 } },
        { id: 'u_ambulance', side: 'union', type: 'ambulance', name: "Ambulance Corps", leader: 'Surg. Glover Perin', x: 10, y: 12, order: { kind: 'hold', radius: 2 } },
      ],
    },
    { turn: 4, side: 'union', units: [{ id: 'u_harker', side: 'union', type: 'infantry', name: '3rd Brigade (Harker)', leader: 'Col. Charles Harker', x: 11, y: 14, order: { kind: 'defend', x: 9, y: 7, radius: 2 } }] },
    { turn: 5, side: 'union', units: [{ id: 'u_buell', side: 'union', type: 'infantry', name: '1st Brigade (Buell)', leader: 'Col. George Buell', x: 11, y: 14, order: { kind: 'defend', x: 10, y: 9, radius: 2 } }] },
    {
      turn: 6, side: 'union', from: 'south',
      units: [
        { id: 'u_stanley', side: 'union', type: 'infantry', name: '2nd Brigade (Stanley)', leader: 'Col. Timothy Stanley', x: 8, y: 8, order: { kind: 'defend', x: 8, y: 5, radius: 2 } },
        { id: 'u_lytle', side: 'union', type: 'infantry', name: '1st Brigade (Lytle)', leader: 'Brig. Gen. William Lytle', x: 7, y: 12, order: { kind: 'defend', x: 7, y: 10, radius: 1 } },
        { id: 'u_laiboldt', side: 'union', type: 'infantry', name: '2nd Brigade (Laiboldt)', leader: 'Col. Bernard Laiboldt', x: 8, y: 13, order: { kind: 'defend', x: 8, y: 10, radius: 2 } },
      ],
    },
    {
      turn: 11, side: 'union',
      units: [
        { id: 'u_whitaker', side: 'union', type: 'infantry', name: '1st Brigade (Whitaker)', leader: 'Brig. Gen. Walter Whitaker', x: 11, y: 0, order: { kind: 'defend', x: 6, y: 4, radius: 1 } },
        { id: 'u_mitchell', side: 'union', type: 'infantry', name: '2nd Brigade (Mitchell)', leader: 'Col. John Mitchell', x: 12, y: 0, order: { kind: 'defend', x: 7, y: 4, radius: 1 } },
      ],
    },
    {
      turn: 2, side: 'confederate', from: 'east',
      units: [
        { id: 'c_govan', side: 'confederate', type: 'infantry', name: "Govan's Arkansans", leader: 'Col. Daniel Govan', x: 17, y: 8, hp: 88 },
        { id: 'c_walthall', side: 'confederate', type: 'infantry', name: "Walthall's Mississippians", leader: 'Brig. Gen. Edward Walthall', x: 17, y: 7, hp: 88 },
      ],
    },
    {
      turn: 3, side: 'confederate', from: 'east',
      units: [
        { id: 'c_jackson', side: 'confederate', type: 'infantry', name: "Jackson's Brigade", leader: 'Brig. Gen. John K. Jackson', x: 16, y: 9, hp: 88 },
        { id: 'c_smith', side: 'confederate', type: 'infantry', name: "Smith's Tennesseans", leader: 'Brig. Gen. Preston Smith', x: 16, y: 10, hp: 88 },
        { id: 'c_fulton', side: 'confederate', type: 'infantry', name: "Johnson's Brigade (Fulton)", leader: 'Col. John Fulton', x: 15, y: 10, hp: 78 },
        { id: 'c_gregg', side: 'confederate', type: 'infantry', name: "Gregg's Brigade", leader: 'Brig. Gen. John Gregg', x: 15, y: 11, hp: 78 },
      ],
    },
    {
      turn: 4, side: 'confederate', from: 'east',
      units: [
        { id: 'c_clayton', side: 'confederate', type: 'infantry', name: "Clayton's Alabamians", leader: 'Brig. Gen. Henry Clayton', x: 15, y: 11, hp: 88 },
        { id: 'c_bate', side: 'confederate', type: 'infantry', name: "Bate's Brigade", leader: 'Brig. Gen. William Bate', x: 15, y: 12, hp: 88 },
        { id: 'c_robertson', side: 'confederate', type: 'infantry', name: 'Texas Brigade (Robertson)', leader: 'Brig. Gen. Jerome Robertson', x: 14, y: 12, hp: 78 },
        { id: 'c_benning', side: 'confederate', type: 'infantry', name: "Benning's Georgians", leader: 'Brig. Gen. Henry Benning', x: 15, y: 10, hp: 78 },
        { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: "Infirmary Corps", leader: 'Surg. Edward Flewellen', x: 18, y: 10, hp: 98, order: { kind: 'hold', radius: 2 } },
      ],
    },
    { turn: 5, side: 'confederate', from: 'east', units: [{ id: 'c_sheffield', side: 'confederate', type: 'infantry', name: "Law's Alabamians (Sheffield)", leader: 'Col. James Sheffield', x: 15, y: 10, hp: 78 }] },
    {
      turn: 6, side: 'confederate', from: 'east',
      units: [
        { id: 'c_lpolk', side: 'confederate', type: 'infantry', name: "Polk's Brigade", leader: 'Brig. Gen. Lucius Polk', x: 17, y: 8, hp: 88 },
        { id: 'c_wood', side: 'confederate', type: 'infantry', name: "Wood's Brigade", leader: 'Brig. Gen. S. A. M. Wood', x: 16, y: 10, hp: 88 },
        { id: 'c_deshler', side: 'confederate', type: 'infantry', name: "Deshler's Texans", leader: 'Brig. Gen. James Deshler', x: 18, y: 7, hp: 88 },
      ],
    },
    { turn: 7, side: 'confederate', from: 'east', units: [{ id: 'c_semple', side: 'confederate', type: 'artillery', name: "Cleburne's Guns (Semple)", leader: 'Capt. Henry Semple', x: 16, y: 10, hp: 98 }] },
    {
      turn: 8, side: 'confederate', from: 'east',
      units: [
        { id: 'c_helm', side: 'confederate', type: 'infantry', name: 'Orphan Brigade (Helm)', leader: 'Brig. Gen. Benjamin Hardin Helm', x: 16, y: 3, hp: 88 },
        { id: 'c_stovall', side: 'confederate', type: 'infantry', name: "Stovall's Brigade", leader: 'Brig. Gen. Marcellus Stovall', x: 16, y: 2, hp: 78 },
        { id: 'c_adams', side: 'confederate', type: 'infantry', name: "Adams's Louisianans", leader: 'Brig. Gen. Daniel Adams', x: 16, y: 1, hp: 88 },
        { id: 'c_deas', side: 'confederate', type: 'infantry', name: "Deas's Alabamians", leader: 'Brig. Gen. Zachariah Deas', x: 15, y: 10, hp: 88 },
        { id: 'c_manigault', side: 'confederate', type: 'infantry', name: "Manigault's Brigade", leader: 'Brig. Gen. Arthur Manigault', x: 15, y: 12, hp: 88 },
        { id: 'c_eldridge', side: 'confederate', type: 'artillery', name: "Eldridge's Battalion", leader: 'Maj. J. Wesley Eldridge', x: 15, y: 9, hp: 98 },
      ],
    },
    {
      turn: 9, side: 'confederate', from: 'east',
      units: [
        { id: 'c_gracie', side: 'confederate', type: 'infantry', name: "Gracie's Brigade", leader: 'Brig. Gen. Archibald Gracie', x: 15, y: 10, hp: 98 },
        { id: 'c_kershaw', side: 'confederate', type: 'infantry', name: "Kershaw's South Carolinians", leader: 'Brig. Gen. Joseph Kershaw', x: 15, y: 11, hp: 88 },
        { id: 'c_humphreys', side: 'confederate', type: 'infantry', name: "Humphreys's Mississippians", leader: 'Brig. Gen. Benjamin Humphreys', x: 16, y: 10, hp: 88 },
        { id: 'c_kelly', side: 'confederate', type: 'infantry', name: "Kelly's Brigade", leader: 'Col. John Kelly', x: 15, y: 12, hp: 78 },
      ],
    },
  ],

  characters: [
    { id: 'rosecrans', name: 'William Rosecrans', title: 'Maj. Gen., Army of the Cumberland', side: 'union', at: { x: 6, y: 10 } },
    { id: 'garfield', name: 'James A. Garfield', title: 'Brig. Gen., chief of staff', side: 'union', at: { x: -3, y: 10 } },
    { id: 'thomas', name: 'George H. Thomas', title: 'Maj. Gen., Fourteenth Corps', side: 'union', units: ['u_croxton', 'u_vanderveer', 'u_kingj', 'u_scribner', 'u_church', 'u_turchin', 'u_stanley', 'u_willich', 'u_baldwin', 'u_hazen', 'u_grose'] },
    { id: 'woodt', name: 'Thomas J. Wood', title: 'Brig. Gen., division commander', side: 'union', units: ['u_harker', 'u_buell'] },
    { id: 'wilder', name: 'John T. Wilder', title: 'Col., the Lightning Brigade', side: 'union', units: ['u_wilder'] },
    { id: 'granger', name: 'Gordon Granger', title: 'Maj. Gen., Reserve Corps', side: 'union', units: ['u_whitaker', 'u_mitchell'] },
    { id: 'bragg', name: 'Braxton Bragg', title: 'Gen., Army of Tennessee', side: 'confederate', at: { x: 24, y: 12 } },
    { id: 'forrest', name: 'Nathan Bedford Forrest', title: 'Brig. Gen., cavalry', side: 'confederate', units: ['c_davidson', 'c_wilson', 'c_morton'] },
    { id: 'polk', name: 'Leonidas Polk', title: 'Lt. Gen., right wing', side: 'confederate', units: ['c_jackson', 'c_smith', 'c_govan', 'c_walthall'] },
    { id: 'cleburne', name: 'Patrick Cleburne', title: 'Maj. Gen., division commander', side: 'confederate', units: ['c_lpolk', 'c_wood', 'c_deshler', 'c_semple'] },
    { id: 'breckinridge', name: 'John C. Breckinridge', title: 'Maj. Gen., division commander', side: 'confederate', units: ['c_helm', 'c_stovall', 'c_adams'] },
    { id: 'hood', name: 'John Bell Hood', title: 'Maj. Gen., leading the assault column', side: 'confederate', units: ['c_robertson', 'c_benning', 'c_sheffield', 'c_fulton', 'c_gregg', 'c_kershaw', 'c_humphreys'] },
    { id: 'longstreet', name: 'James Longstreet', title: 'Lt. Gen., left wing', side: 'confederate', units: ['c_deas', 'c_manigault', 'c_gracie', 'c_kelly', 'c_eldridge', 'c_clayton', 'c_bate'] },
    { id: 'crittenden', name: 'Thomas L. Crittenden', title: 'Commanding XXI Corps', side: 'union', units: ['u_mendenhall', 'u_harker', 'u_buell', 'u_hazen', 'u_grose', 'u_beatty'] },
    { id: 'vancleve', name: 'Horatio P. Van Cleve', title: 'Commanding 3rd Division', side: 'union', units: ['u_beatty'] },
    { id: 'kershaw', name: 'Joseph B. Kershaw', title: 'Commanding McLaws\'s Division', side: 'confederate', units: ['c_kershaw', 'c_humphreys'] },
    { id: 'bjohnson', name: 'Bushrod R. Johnson', title: 'Commanding Johnson\'s Division', side: 'confederate', units: ['c_fulton', 'c_gregg'] },
    { id: 'narrator', name: 'September 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. William Rosecrans. The Confederates are crossing Chickamauga Creek, from the right of the map, and want to cut you off from Chattanooga, which is beyond the top.",
      'More of your brigades arrive from the bottom on turns 2 to 6, but the enemy grows faster than you do.',
      'Keep some men near Snodgrass Hill, at the top left. If your line breaks, that is where you must make your stand.',
      'VICTORY: If you still hold Snodgrass Hill after 17 turns, or if you reduce the Confederate army below 10% of its strength, then you have won.',
      'DEFEAT: If you lose Snodgrass Hill, or if your army falls below 5% of its strength, then you will lose.',
      "Maj. Gen. Gordon Granger's reserve hears the guns and comes to help from the top of the map on turn 11.",
    ],
    confederate: [
      "You are Gen. Braxton Bragg. For once in this war, you have more men than the enemy does.",
      "Your brigades come over Chickamauga Creek a few at a time, from the right of the map, from turn 2 to turn 9. Lt. Gen. James Longstreet's are the last.",
      'The Yankees\' log walls by the Kelly field, at the top, are deadly to attack. The middle of their line, by the Brotherton farm, has none.',
      'VICTORY: If you capture Snodgrass Hill, at the top left, with infantry (it takes two or more turns), or if you reduce the Union army below 5% of its strength, then you have won.',
      'DEFEAT: If you fail to win within 17 turns, or if your army falls below 10% of its strength, then you will lose.',
      "Beware of Col. John Wilder's brigade, at the bottom. Its men carry seven-shot Spencer rifles.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is the morning of September 19, 1863, beside Chickamauga Creek in Georgia. The woods are so thick that neither general knows where the other one is.' },
        { speaker: 'thomas', text: 'I am told that there is one lonely Confederate brigade on our side of Chickamauga Creek, near Reed\'s Bridge. Go and capture it.', places: ["Reed's Bridge"] },
        { speaker: 'forrest', text: 'Yankees, and plenty of them! Get down off those horses, boys, and fight like infantry!', to: '' },
        { speaker: 'bragg', text: 'There are Yankees up here by Jay\'s Mill? They are supposed to be miles to the south!', to: '', places: ["Jay's Mill"] },
      ],
    },
    {
      id: 'feeding',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3,
      lines: [
        { speaker: 'polk', text: 'General Cheatham\'s division is attacking. Give the Yankees what General Cheatham says, boys!' },
        { speaker: 'narrator', text: 'General Polk is a bishop, and will not repeat the word. All day both sides send in brigades one after another, wherever the noise is loudest.' },
      ],
    },
    {
      id: 'viniard',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'hood', text: 'My Texans have come hundreds of miles by rail for this. Forward!' },
        { speaker: 'wilder', text: 'Let the Texans get into the ditch by the Viniard farm, then fire. It almost seems a pity to kill men like this.', places: ['Viniard farm'] },
      ],
    },
    {
      id: 'night',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'narrator', text: 'It is the morning of the second day. The night was bitterly cold, and no fires were allowed. Until dawn axes rang out by the Kelly field, where the Union men were building log walls.' },
        { speaker: 'rosecrans', text: 'General Thomas, what should the army do today?' },
        { speaker: 'thomas', text: 'I would send more men to the Kelly field, General Rosecrans, where I am.', places: ['Kelly field'] },
        { speaker: 'garfield', text: 'That is all he has said since last night, General Rosecrans. He keeps falling asleep in his chair.', to: 'rosecrans' },
      ],
    },
    {
      id: 'second_day',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'bragg', text: 'I ordered General Polk to attack at daylight. It is half past nine! Where is he?' },
        { speaker: 'breckinridge', text: 'Nobody told me that my division was to lead the attack, General Bragg. We are ready now.' },
        { speaker: 'cleburne', text: 'The Yankees have built log walls by the Kelly field, and there are cannon behind them. Well, lads, there is nothing for it.', to: '', places: ['Kelly field'] },
      ],
    },
    {
      id: 'the_order',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10,
      lines: [
        { speaker: 'rosecrans', text: 'There is a gap in our line, next to General Reynolds? Then General Wood must take his division there as fast as possible, and support him.', places: ['Brotherton farm'] },
        { speaker: 'narrator', text: 'There is no gap. The men there are only hidden in the trees. When General Wood leaves, there will be one. He was shouted at this morning for being slow, and he obeys at once.' },
        { speaker: 'woodt', text: 'I have that order in writing, gentlemen, and I am glad of it. My division leaves its place in the line.' },
      ],
    },
    {
      id: 'breakthrough',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'longstreet', text: 'Put brigade behind brigade, General Hood, like a fist, and go straight ahead past the Brotherton farm.', places: ['Brotherton farm'] },
        { speaker: 'hood', text: 'There is hardly anybody in front of us! Go ahead, and keep ahead of everything!', places: ['Brotherton farm'] },
        { speaker: 'narrator', text: 'In the real battle General John Bell Hood was shot in the thigh soon after. Gettysburg had crippled his arm. Now he lost a leg.' },
      ],
    },
    {
      id: 'rosecrans_leaves',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11,
      lines: [
        { speaker: 'rosecrans', text: 'If you care to live any longer, get away from here!' },
        { speaker: 'narrator', text: 'In the real battle a third of the Union army ran for Chattanooga, and General Rosecrans, who commanded it, went along. He thought that everything was lost.' },
        { speaker: 'garfield', text: 'I can still hear cannon, General Rosecrans. That is General Thomas, still fighting. I am going to him.', to: 'rosecrans' },
      ],
    },
    {
      id: 'rock',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12,
      lines: (s) => [
        { speaker: 'thomas', text: 'This hill must be held, General Wood, and I trust you to do it.', places: ['Snodgrass Hill'] },
        { speaker: 'woodt', text: 'We will hold it or die here.', places: ['Snodgrass Hill'] },
        unit(s, 'u_whitaker')
          ? { speaker: 'granger', text: 'I had no orders to come, General Thomas. I heard your guns, and I have brought you my reserve.', to: 'thomas' }
          : { speaker: 'garfield', text: 'General Thomas is standing like a rock.', to: '', places: ['Snodgrass Hill'], from: { x: 8, y: 4 } },
      ],
    },
    {
      id: 'attack_hill',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 13,
      lines: [
        { speaker: 'longstreet', text: 'Give me some fresh men from the other half of the army, General Bragg, and I shall capture Snodgrass Hill, and the Yankee army with it.', places: ['Snodgrass Hill'] },
        { speaker: 'bragg', text: 'There is not a man in General Polk\'s half of the army who has any fight left in him, General Longstreet.' },
        { speaker: 'longstreet', text: 'Then I will attack that hill with what I have.' },
      ],
    },
    {
      id: 'hill_taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [
        { speaker: 'thomas', text: 'We have lost Snodgrass Hill, and we have no cartridges? Then take it back with the bayonet.' },
        { speaker: 'longstreet', text: 'We have captured Snodgrass Hill! Listen to our men yell!', places: ['Snodgrass Hill'] },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 6 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'cleburne', text: 'My poor lads are lying in rows in front of those logs.', places: ['Kelly field'] },
        { speaker: 'bragg', text: 'The attack will continue, General Cleburne.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'garfield', text: 'Our men are taking cartridges from the dead, General Thomas.', from: { x: 8, y: 4 } },
        { speaker: 'thomas', text: 'Keep the men close together, General Garfield. Night will come.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Your win at Fort Wagner has opened the way to Charleston, and nobody there needs more regiments. They go west instead: Colonel William Sirwell's brigade starts the battle beside General Thomas.",
      unit: { id: 'u_sirwell', side: 'union', type: 'infantry', name: '3rd Brigade (Sirwell)', leader: 'Col. William Sirwell', x: 10, y: 4, order: { kind: 'defend', x: 8, y: 4, radius: 2 } },
    },
    confederate: {
      text: "Your win at Fort Wagner has made Charleston safe, and the troops that were promised to it go to General Bragg: General Micah Jenkins's brigade, which came too late for the real battle, is here from the start.",
      unit: { id: 'c_jenkins', side: 'confederate', type: 'infantry', name: "Jenkins's Brigade", leader: 'Brig. Gen. Micah Jenkins', x: 18, y: 6, hp: 88 },
    },
  },

  outro: {
    union: [
      { speaker: 'garfield', text: 'Our line held, General Thomas. The men are calling you the Rock of Chickamauga.', from: { x: 8, y: 4 } },
      { speaker: 'thomas', text: 'See that the men get water, General Garfield.' },
      { speaker: 'narrator', text: 'In the real battle General Thomas held Snodgrass Hill until dusk, and saved the army. But it had to go back to Chattanooga, and the Confederates had won.' },
    ],
    confederate: [
      { speaker: 'longstreet', text: 'The Yankees are running for Chattanooga. Let us follow them tonight, General Bragg, and we can capture the whole army!' },
      { speaker: 'bragg', text: 'The men are exhausted, General Longstreet, and I have no wagons. We will see in the morning.' },
      { speaker: 'forrest', text: 'What does General Bragg fight battles for?', to: '' },
      { speaker: 'narrator', text: 'It was the greatest Confederate victory in the West. It cost over 18,000 men, against about 16,000 for the Union. Only Gettysburg was bloodier. And General Bragg let the beaten Union army dig in at Chattanooga.' },
    ],
  },
};
