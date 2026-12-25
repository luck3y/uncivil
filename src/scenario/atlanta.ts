// Battle of Atlanta, July 22, 1864
//
// One tile is very roughly 400 yards; one unit is a brigade or a group of guns.
// North is up. The city is at the left edge. The Union Army of the Tennessee lies
// east of it, facing west, with its left end just south of Bald Hill. Hood sends
// Hardee on a long night march to come up behind that open end, and Cheatham's
// corps attacks out of the city. Decatur is really several miles farther east.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=creek  F=ford
//              s=trenches  W=Atlanta's forts  t=town  o=house  *=Bald Hill

import type { GameState, Scenario, Side } from '../engine/types';
import { ATLANTA_HISTORY } from './atlantaHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const ATLANTA: Scenario = {
  id: 'atlanta-1864',
  title: 'Atlanta',
  date: 'July 22, 1864',
  blurb:
    'The Union Maj. Gen. William T. Sherman is at the gates of Atlanta. The Confederate Gen. John Bell Hood, five days in command, marches a whole corps through the night to attack ' +
    "the open end of the Union line. The battle turns on Bald Hill, from which Sherman's cannon can reach the city.",
  history: ATLANTA_HISTORY,
  terrainNames: { river: 'Sugar Creek', lane: 'Trenches', fort: "Atlanta's forts", town: 'Town' },
  width: 22,
  height: 15,
  map: [
    '..f..ff..f....f..f..f.',
    '.f....f.....o..ff.....',
    '..f...f.s....f....f...',
    '...s....so.f....f..tt.',
    '######################',
    'tt.s.f..s.f=..f..f..=.',
    'ttts....s..=...ff...=.',
    'ttts.f..sh.=.f....f.=.',
    'tttW==..s*h=..f.f...=.',
    '.ts..=======...f.ff.=f',
    '..=f..f.s..=f..~f.f.=.',
    '..=.ff.fs..=.ffFff..=f',
    'f.=.f.ff..f==.f~f.ff=.',
    '..=ff..f.ff.=fff~f.f=f',
    'f.=..ff.f.ff=.ff~ff.=.',
  ],
  labels: [
    { text: 'Atlanta', aka: ['the city'], x: 1, y: 7, area: [[0, 5, 2, 9, 't']] },
    { text: 'Georgia Railroad', aka: ['the railroad'], x: 15, y: 4, area: [[0, 4, 21, 4]] },
    { text: 'Troup Hurt house', aka: ['the brick house'], x: 10, y: 3, area: [[9, 3, 9, 3]] },
    { text: "Sherman's headquarters", x: 12, y: 1 },
    { text: 'Bald Hill', aka: ['that hill', 'the hill'], x: 9, y: 8, area: [[9, 7, 10, 8, 'h*']] },
    { text: 'Flat Shoals Road', x: 10, y: 11, area: [[11, 5, 12, 14, '=']] },
    { text: 'Decatur', x: 20, y: 3, area: [[19, 3, 20, 3]] },
    { text: 'Sugar Creek', x: 16.3, y: 12, area: [[15, 10, 16, 14, '~F']] },
    { text: 'McDonough Road', x: 2.2, y: 12, area: [[2, 10, 2, 14]] },
    { text: 'Fayetteville Road', x: 19.4, y: 8, area: [[20, 5, 20, 14]] },
  ],
  firstSide: 'confederate',
  turnLimit: 16,
  turnLimitWinner: 'union',
  nights: [14, 15, 16],
  noRoutWhileWaiting: ['confederate'],
  routThreshold: { union: 0.26, confederate: 0.12 },
  objectives: [{ id: 'baldhill', name: 'Bald Hill', x: 9, y: 8, owner: 'union', capturedBy: 'confederate' }],

  units: [
    // ---- Union: Logan's Fifteenth Corps, from north to south ----
    { id: 'u_msmith', side: 'union', type: 'infantry', name: "Milo Smith's Brigade", leader: 'Col. Milo Smith', x: 8, y: 1, order: { kind: 'defend', x: 8, y: 1, radius: 1 } },
    { id: 'u_williamson', side: 'union', type: 'infantry', name: "Williamson's Iowans", leader: 'Col. James Williamson', x: 8, y: 2, order: { kind: 'defend', x: 8, y: 2, radius: 1 } },
    { id: 'u_wangelin', side: 'union', type: 'infantry', name: "Wangelin's Missourians", leader: 'Col. Hugo Wangelin', x: 10, y: 2, order: { kind: 'defend', x: 11, y: 5, radius: 3 } },
    { id: 'u_lightburn', side: 'union', type: 'infantry', name: "Lightburn's Brigade (Jones)", leader: 'Col. Wells Jones', x: 8, y: 3, order: { kind: 'defend', x: 8, y: 3, radius: 1 } },
    { id: 'u_martin', side: 'union', type: 'infantry', name: "Martin's Brigade", leader: 'Col. James Martin', x: 8, y: 5, order: { kind: 'defend', x: 8, y: 5, radius: 1 } },
    { id: 'u_williams', side: 'union', type: 'infantry', name: "Williams's Brigade", leader: 'Col. Reuben Williams', x: 8, y: 6, order: { kind: 'defend', x: 8, y: 6, radius: 1 } },
    { id: 'u_walcutt', side: 'union', type: 'infantry', name: "Walcutt's Brigade", leader: 'Col. Charles Walcutt', x: 8, y: 7, order: { kind: 'defend', x: 8, y: 7, radius: 1 } },
    { id: 'u_oliver', side: 'union', type: 'infantry', name: "Oliver's Brigade", leader: 'Col. John Oliver', x: 10, y: 6, order: { kind: 'defend', x: 10, y: 7, radius: 2 } },
    { id: 'u_degress', side: 'union', type: 'artillery', name: "DeGress's Battery", leader: 'Capt. Francis DeGress', x: 9, y: 2, order: { kind: 'defend', x: 9, y: 2, radius: 1 } },
    // ---- Union: Blair's Seventeenth Corps ----
    { id: 'u_force', side: 'union', type: 'infantry', name: "Force's Brigade", leader: 'Brig. Gen. Manning Force', x: 9, y: 8, order: { kind: 'defend', x: 9, y: 8, radius: 0 } },
    { id: 'u_scott', side: 'union', type: 'infantry', name: "Scott's Ohioans", leader: 'Col. Robert Scott', x: 8, y: 8, order: { kind: 'defend', x: 8, y: 8, radius: 1 } },
    { id: 'u_malloy', side: 'union', type: 'infantry', name: "Malloy's Brigade", leader: 'Col. Adam Malloy', x: 10, y: 7, order: { kind: 'defend', x: 10, y: 8, radius: 1 } },
    { id: 'u_potts', side: 'union', type: 'infantry', name: "Potts's Brigade", leader: 'Col. Benjamin Potts', x: 8, y: 10, order: { kind: 'defend', x: 8, y: 10, radius: 1, untilTurn: 6 } },
    { id: 'u_hall', side: 'union', type: 'infantry', name: "Hall's Iowa Brigade", leader: 'Col. William Hall', x: 8, y: 11, order: { kind: 'defend', x: 8, y: 11, radius: 1, untilTurn: 5 } },
    { id: 'u_leggettguns', side: 'union', type: 'artillery', name: "Leggett's Guns", leader: 'Capt. William Williams', x: 9, y: 9, order: { kind: 'defend', x: 9, y: 9, radius: 1 } },
    // ---- Union: Dodge's Sixteenth Corps ----
    { id: 'u_rice', side: 'union', type: 'infantry', name: "Rice's Brigade", leader: 'Brig. Gen. Elliott Rice', x: 13, y: 8, order: { kind: 'defend', x: 13, y: 9, radius: 2 } },
    { id: 'u_mersey', side: 'union', type: 'infantry', name: "Mersey's Brigade", leader: 'Col. August Mersey', x: 14, y: 8, order: { kind: 'defend', x: 14, y: 9, radius: 2, untilTurn: 9 } },
    { id: 'u_morrill', side: 'union', type: 'infantry', name: "Morrill's Brigade", leader: 'Col. John Morrill', x: 12, y: 9, order: { kind: 'defend', x: 12, y: 9, radius: 2 } },
    { id: 'u_laird', side: 'union', type: 'artillery', name: 'Sixteenth Corps Guns', leader: 'Lt. Seth Laird', x: 13, y: 7, order: { kind: 'defend', x: 13, y: 7, radius: 1 } },
    { id: 'u_sprague', side: 'union', type: 'infantry', name: "Sprague's Brigade", leader: 'Col. John Sprague', x: 20, y: 3, order: { kind: 'defend', x: 20, y: 3, radius: 1 } },

    // ---- Confederate: Cheatham's corps in the trenches of Atlanta ----
    { id: 'c_higley', side: 'confederate', type: 'infantry', name: "Baker's Alabamians (Higley)", leader: 'Col. John Higley', x: 4, y: 2, hp: 83, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_stovall', side: 'confederate', type: 'infantry', name: "Stovall's Georgians (Johnson)", leader: 'Col. Abda Johnson', x: 4, y: 3, hp: 83, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_benton', side: 'confederate', type: 'infantry', name: "Walthall's Mississippians (Benton)", leader: 'Col. Samuel Benton', x: 3, y: 4, hp: 83, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_manigault', side: 'confederate', type: 'infantry', name: "Manigault's Brigade", leader: 'Brig. Gen. Arthur Manigault', x: 4, y: 4, hp: 83, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_sharp', side: 'confederate', type: 'infantry', name: "Tucker's Mississippians (Sharp)", leader: 'Col. Jacob Sharp', x: 4, y: 5, hp: 83, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_coltart', side: 'confederate', type: 'infantry', name: "Deas's Alabamians (Coltart)", leader: 'Col. John Coltart', x: 4, y: 6, hp: 83, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_pettus', side: 'confederate', type: 'infantry', name: "Pettus's Alabamians", leader: 'Brig. Gen. Edmund Pettus', x: 4, y: 8, hp: 83, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_cumming', side: 'confederate', type: 'infantry', name: "Cumming's Georgians", leader: 'Brig. Gen. Alfred Cumming', x: 4, y: 9, hp: 83, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_beckham', side: 'confederate', type: 'artillery', name: "Cheatham's Guns", leader: 'Col. Robert Beckham', x: 3, y: 6, hp: 83, order: { kind: 'defend', x: 4, y: 6, radius: 1 } },
    { id: 'c_militia', side: 'confederate', type: 'infantry', name: 'Georgia Militia (Smith)', leader: 'Maj. Gen. Gustavus Smith', x: 3, y: 10, hp: 50, order: { kind: 'defend', x: 5, y: 9, radius: 2 } },
    // ---- the wounded ----
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ambulance Corps', leader: 'Surg. John Moore', x: 12, y: 7, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Infirmary Corps', leader: 'Surg. Andrew Foard', x: 3, y: 9, order: { kind: 'hold', radius: 2 } },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: 'Reese\'s Engineers', leader: 'Capt. Chauncey Reese', x: 11, y: 8, hp: 55, order: { kind: 'defend', x: 9, y: 9, radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 2, side: 'confederate',
      units: [
        { id: 'c_lewis', side: 'confederate', type: 'infantry', name: 'Orphan Brigade (Lewis)', leader: 'Brig. Gen. Joseph Lewis', x: 17, y: 14, hp: 83 },
        { id: 'c_finley', side: 'confederate', type: 'infantry', name: "Finley's Floridians", leader: 'Brig. Gen. Jesse Finley', x: 18, y: 14, hp: 67 },
        { id: 'c_tbsmith', side: 'confederate', type: 'infantry', name: "Tyler's Brigade (Smith)", leader: 'Brig. Gen. Thomas B. Smith', x: 19, y: 14, hp: 83 },
        { id: 'c_gist', side: 'confederate', type: 'infantry', name: "Gist's Brigade", leader: 'Brig. Gen. States Rights Gist', x: 14, y: 14, hp: 83 },
        { id: 'c_stevens', side: 'confederate', type: 'infantry', name: "Stevens's Georgians (Smith)", leader: 'Col. George Smith', x: 13, y: 14, hp: 83 },
        { id: 'c_mercer', side: 'confederate', type: 'infantry', name: "Mercer's Georgians (Barkuloo)", leader: 'Col. William Barkuloo', x: 15, y: 14, hp: 83 },
      ],
    },
    {
      turn: 3, side: 'confederate',
      units: [
        { id: 'c_govan', side: 'confederate', type: 'infantry', name: "Govan's Arkansans", leader: 'Brig. Gen. Daniel Govan', x: 8, y: 14, hp: 83 },
        { id: 'c_lowrey', side: 'confederate', type: 'infantry', name: "Lowrey's Brigade", leader: 'Brig. Gen. Mark Lowrey', x: 9, y: 14, hp: 83 },
        { id: 'c_jasmith', side: 'confederate', type: 'infantry', name: "Granbury's Texans (Smith)", leader: 'Brig. Gen. James A. Smith', x: 10, y: 14, hp: 83 },
        { id: 'c_allen', side: 'confederate', type: 'cavalry', name: "Allen's Alabamians", leader: 'Brig. Gen. William Allen', x: 20, y: 14, hp: 75, order: { kind: 'defend', x: 20, y: 4, radius: 3, untilTurn: 10 } },
        { id: 'c_iverson', side: 'confederate', type: 'cavalry', name: "Iverson's Georgians", leader: 'Brig. Gen. Alfred Iverson', x: 21, y: 14, hp: 75, order: { kind: 'defend', x: 20, y: 4, radius: 3, untilTurn: 10 } },
      ],
    },
    {
      turn: 4, side: 'confederate',
      units: [
        { id: 'c_magevney', side: 'confederate', type: 'infantry', name: "Vaughan's Tennesseans (Magevney)", leader: 'Col. Michael Magevney', x: 6, y: 14, hp: 83 },
        { id: 'c_maney', side: 'confederate', type: 'infantry', name: "Maney's Tennesseans (Walker)", leader: 'Col. Francis Walker', x: 7, y: 14, hp: 83 },
        { id: 'c_strahl', side: 'confederate', type: 'infantry', name: "Strahl's Tennesseans", leader: 'Brig. Gen. Otho Strahl', x: 8, y: 14, hp: 83 },
        { id: 'c_carter', side: 'confederate', type: 'infantry', name: "Wright's Tennesseans (Carter)", leader: 'Col. John Carter', x: 5, y: 14, hp: 83 },
        { id: 'c_msmith', side: 'confederate', type: 'artillery', name: "Hardee's Guns", leader: 'Col. Melancthon Smith', x: 11, y: 14, hp: 83 },
      ],
    },
    {
      turn: 10, side: 'union',
      units: [
        { id: 'u_reilly', side: 'union', type: 'infantry', name: "Reilly's Brigade", leader: 'Col. James Reilly', x: 21, y: 2, hp: 90 },
      ],
    },
  ],

  characters: [
    { id: 'sherman', name: 'William T. Sherman', title: 'Maj. Gen., commanding in the West', side: 'union', at: { x: 12, y: 1 } },
    { id: 'mcpherson', name: 'James B. McPherson', title: 'Maj. Gen., Army of the Tennessee', side: 'union', at: { x: 11, y: 6 } },
    { id: 'logan', name: 'John A. Logan', title: 'Maj. Gen., Fifteenth Corps', side: 'union', units: ['u_msmith', 'u_williamson', 'u_wangelin', 'u_lightburn', 'u_martin', 'u_williams', 'u_walcutt', 'u_oliver', 'u_degress'] },
    { id: 'dodge', name: 'Grenville Dodge', title: 'Maj. Gen., Sixteenth Corps', side: 'union', units: ['u_rice', 'u_mersey', 'u_morrill', 'u_laird', 'u_sprague'] },
    { id: 'leggett', name: 'Mortimer Leggett', title: 'Brig. Gen., Seventeenth Corps', side: 'union', units: ['u_force', 'u_scott', 'u_malloy', 'u_leggettguns'] },
    { id: 'hood', name: 'John Bell Hood', title: 'Gen., Army of Tennessee', side: 'confederate', at: { x: 2, y: 8 } },
    { id: 'hardee', name: 'William J. Hardee', title: 'Lt. Gen., commanding the flank march', side: 'confederate', units: ['c_lewis', 'c_finley', 'c_tbsmith', 'c_gist', 'c_stevens', 'c_mercer', 'c_govan', 'c_lowrey', 'c_jasmith', 'c_magevney', 'c_maney', 'c_strahl', 'c_carter', 'c_msmith'] },
    { id: 'cleburne', name: 'Patrick Cleburne', title: "Maj. Gen., Hardee's Corps", side: 'confederate', units: ['c_govan', 'c_lowrey', 'c_jasmith'] },
    { id: 'cheatham', name: 'Benjamin F. Cheatham', title: "Maj. Gen., Hood's old corps", side: 'confederate', units: ['c_higley', 'c_stovall', 'c_benton', 'c_manigault', 'c_sharp', 'c_coltart', 'c_pettus', 'c_cumming', 'c_beckham'] },
    { id: 'wheeler', name: 'Joseph Wheeler', title: 'Maj. Gen., cavalry', side: 'confederate', units: ['c_allen', 'c_iverson'] },
    { id: 'blair', name: 'Frank P. Blair Jr.', title: 'Commanding XVII Corps', side: 'union', units: ['u_force', 'u_scott', 'u_malloy', 'u_leggettguns', 'u_potts', 'u_hall'] },
    { id: 'bate', name: 'William B. Bate', title: 'Commanding Bate\'s Division', side: 'confederate', units: ['c_lewis', 'c_finley', 'c_tbsmith'] },
    { id: 'narrator', name: 'July 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. William T. Sherman, and this is your favorite army, the Army of the Tennessee. Its trenches face the city of Atlanta, on the left of the map.",
      'The Confederate Lt. Gen. William Hardee is about to come out of the woods behind you, from the bottom and the bottom right, on turns 2 to 4.',
      'Maj. Gen. Benjamin Cheatham will attack from the city around turn 7. Do not take everybody away from that side to save the other one.',
      'VICTORY: If you still hold Bald Hill, in the middle of the map, after 16 turns, or if you reduce the Confederate army below 12% of its strength after turn 4, then you have won.',
      'DEFEAT: If you lose Bald Hill, or if your army falls below 26% of its strength, then you will lose.',
    ],
    confederate: [
      'You are Gen. John Bell Hood, and you command the Confederate Army of Tennessee. Gen. Joseph E. Johnston has been sent home for retreating. You have been given his army to fight with.',
      'Lt. Gen. William Hardee has marched all night around the end of the Union line. His men arrive at the bottom of the map on turns 2 to 4, behind the enemy.',
      "Maj. Gen. Benjamin Cheatham's corps waits in the city's trenches, on the left. Maj. Gen. Joseph Wheeler's cavalry can go for the Union wagons at Decatur, at the top right.",
      'VICTORY: If you capture Bald Hill, in the middle of the map, with infantry (it takes two or more turns), or if you reduce the Union army below 26% of its strength, then you have won.',
      'DEFEAT: If you fail to win within 16 turns, or if your army falls below 12% of its strength after turn 4, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "The Confederate trenches outside Atlanta are empty this morning. In the Union camps they say that General Hood has given up the city." },
        { speaker: 'sherman', text: 'General Hood is gone, or going. General McPherson, send General Dodge\'s corps to tear up the railroad, all the way back to Decatur.' },
        { speaker: 'mcpherson', text: 'I was at West Point with John Hood, General Sherman. He does not give up. Let me keep General Dodge behind the end of our line, south of Bald Hill, for a few hours.' },
        { speaker: 'hood', text: "General Hardee's corps has been marching around the Yankees since midnight. At daylight he will be behind them." },
      ],
    },
    {
      id: 'hardee_attacks',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2,
      lines: [
        { speaker: 'hardee', text: 'It is noon already, and we should have attacked at dawn. My men are worn out, and this is a swamp with a mill pond in it.' },
        { speaker: 'hood', text: 'What can General Hardee be doing? He should be behind the Yankees by now!', to: '' },
      ],
    },
    {
      id: 'dodge_ready',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'dodge', text: 'The Confederates are coming out of the trees behind us! Turn around, men, and fire as they cross the field.', to: '' },
        { speaker: 'mcpherson', text: 'If your corps had not stopped here for lunch, General Dodge, there would be nobody in this spot at all.' },
      ],
    },
    {
      id: 'mcpherson_killed',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'mcpherson', text: 'There is a gap in our line between General Dodge\'s corps and Bald Hill. I will ride over and see to it.', to: '', from: { x: 11, y: 8 } },
        { speaker: 'narrator', text: 'General McPherson rides straight into a line of Confederates. They call on him to surrender. He lifts his hat to them as if they were ladies, turns his horse, and is shot.' },
        { speaker: 'sherman', text: 'General McPherson dead? Can it be? Tell General Logan that he commands the Army of the Tennessee now. Tell him to fight them.', to: '' },
      ],
    },
    {
      id: 'black_jack',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'logan', text: 'Will you hold this line with me? McPherson and revenge, boys! McPherson and revenge!', to: 'u_force' },
        { speaker: 'leggett', text: 'The Confederates are behind us now. Over to the other side of the trench, men, and shoot that way.', to: '' },
      ],
    },
    {
      id: 'cheatham_goes',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'hood', text: 'General Hardee has the Yankees by the tail. Now, General Cheatham, attack from the city, and take them by the throat!' },
        { speaker: 'cheatham', text: 'Give them hell, boys! Attack along the railroad, where it goes through their line!', to: '' },
      ],
    },
    {
      id: 'flag_note',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8 && !!unit(s, 'u_force'),
      lines: [
        { speaker: 'narrator', text: 'On Bald Hill, the Union General Manning Force calls for a flag. A young officer thinks that he wants to surrender, and looks for something white.' },
        { speaker: 'leggett', text: 'General Force wants the Stars and Stripes, man! He wants to put it up!', to: '' },
      ],
    },
    {
      id: 'hurt_house',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10,
      lines: [
        { speaker: 'sherman', text: 'The Confederates are at the brick house, by the railroad. Put every cannon that I have here in one line, and fire into their side.', to: '' },
        { speaker: 'logan', text: 'Lend me one of your brigades, General Dodge. I am going to throw them out of there.' },
      ],
    },
    {
      id: 'wheeler_recalled',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'wheeler', text: 'My cavalry nearly had the Yankee wagons at Decatur! Three times General Hardee has called me back.', to: '' },
        { speaker: 'hardee', text: 'I need every man against Bald Hill, General Wheeler, and I need him now.' },
      ],
    },
    {
      id: 'evening',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 13,
      lines: [
        { speaker: 'cleburne', text: 'At Bald Hill the Yankees are on one side of the trench wall and we are on the other, General Hardee. Men are pulling each other over it by the collar.', places: ['Bald Hill'] },
        { speaker: 'hardee', text: 'Then attack the hill once more, General Cleburne. While there is light.' },
      ],
    },
    {
      id: 'hill_taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [
        { speaker: 'cleburne', text: 'Bald Hill is ours! The Yankees will not fire on Atlanta from here!' },
        { speaker: 'sherman', text: 'So General Hood can fight. I was told that he could.', to: '' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'dodge', text: 'Shall I ask General Thomas and General Schofield to send their armies to help us, General Sherman?' },
        { speaker: 'sherman', text: 'No. If I do, the Army of the Tennessee will be jealous. Let them fight it out.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'hardee', text: 'General Walker is dead, General Hood, and I have lost half of my officers.' },
        { speaker: 'hood', text: 'Then let the other half lead, General Hardee. Atlanta is worth it.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because General Early was stopped at the Monocacy River, nobody is asking General Sherman for troops to save Washington: Colonel Richard Barter's brigade joins the line by the railroad.",
      unit: { id: 'u_barter', side: 'union', type: 'infantry', name: "Barter's Indiana Brigade", leader: 'Col. Richard Barter', x: 11, y: 4, hp: 80, order: { kind: 'defend', x: 10, y: 5, radius: 2 } },
    },
    confederate: {
      text: "Because General Early has frightened Washington, new Union regiments are being sent there and not to General Sherman, and a brigade can be spared from watching the river: Colonel Joseph Palmer's Tennesseans join General Cheatham.",
      unit: { id: 'c_palmer', side: 'confederate', type: 'infantry', name: "Brown's Tennesseans (Palmer)", leader: 'Col. Joseph Palmer', x: 4, y: 7, hp: 76, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    },
  },

  outro: {
    union: [
      { speaker: 'logan', text: 'We have held Bald Hill, General Sherman.' },
      { speaker: 'sherman', text: 'And General McPherson is dead. I had hoped that he would finish this war if Grant and I were gone.' },
      { speaker: 'narrator', text: 'It ended like this in the real battle too. Six weeks later General Sherman cut the last railroad into Atlanta, and General Hood had to leave. "Atlanta is ours, and fairly won," Sherman wired. In November, President Lincoln was elected again.' },
    ],
    confederate: [
      { speaker: 'hood', text: 'Now the Yankees know what kind of a general is in Atlanta.' },
      { speaker: 'hardee', text: 'The army has paid for the lesson, General Hood. We cannot give the Yankees many more of them.' },
      { speaker: 'narrator', text: 'In the real battle the attack failed, and cost General Hood about 5,500 men. Six weeks later he had to leave Atlanta, and in November President Lincoln was elected again.' },
    ],
  },
};
