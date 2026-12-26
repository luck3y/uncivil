// Battle of Seven Pines, or Fair Oaks, May 31 and June 1, 1862
//
// One tile is roughly 400 yards. North is up. The Chickahominy is in flood after a night of storms, with two Union
// corps on the south side of it and three on the north. The Confederates come from Richmond, in the west.
// They really took the crossroads at Seven Pines, and that won them nothing, so here they must go on to
// Savage's Station: the depot behind it, and the way out for everybody south of the river.
//
// May 31 is turns 1 to 8, and June 1 turns 9 to 13.
//
// Dialog is made up, apart from these: Sumner's "I tell you I can cross. I am ordered!" is as it was reported, and so
// is Johnston's line about dodging shells, which one of his couriers remembered. The joke about the gloves is one that Kearny really made to Howard,
// though not on the field. McClellan's last words here are from a letter to his wife, shortened. That Lowe filled one balloon
// from another (the Intrepid, from the Constitution) through a camp kettle is true, and so is it that Huger was told Longstreet outranked him, which he did not.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  ~=Chickahominy and White Oak Swamp  B=bridge
//              W=earthworks  o=house  t=station  *=Savage's Station

import { tents } from './scenery';
import type { AIOrder, DialogLine, GameState, Scenario, Side } from '../engine/types';
import { SEVEN_PINES_HISTORY } from './sevenpinesHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

// the fighting stopped at dark, and began again at half past six in the morning
// `press`: they go on for Savage's Station past the smaller fights, or they would never get there in time
const DARK: AIOrder = { kind: 'attack', halt: { from: 8, until: 9 }, press: 4 };

/** Howard lost the arm, if the brigade was hit hard enough for that here. */
const GLOVES: DialogLine[] = [
  { speaker: 'kearny', text: 'I hear that the surgeons took off your right arm, Howard. I lost my left one in Mexico. We can buy our gloves together.', to: 'howard' },
  { speaker: 'howard', text: 'That is the first good I have heard of it, General.', to: 'kearny' },
];

export const SEVEN_PINES: Scenario = {
  id: 'seven-pines-1862',
  title: 'Seven Pines',
  date: 'May 31 - June 1, 1862',
  blurb:
    "General McClellan's Union army is seven miles from Richmond, the Confederate capital, with a flooded river through the middle of it. General Joseph Johnston, who commands the Confederates, means to destroy the two Union corps on Richmond's side of the river. " +
    'His plan is excellent, and he has explained it to nearly everybody. The least experienced Union division is in front, the bridges behind it are washing away, and a professor is watching it all from a balloon.',
  history: SEVEN_PINES_HISTORY,
  terrainNames: { river: 'Flooded river', rail: 'Railroad', fort: 'Earthworks', road: 'Muddy road', town: 'Station', house: 'House', bridge: 'Grapevine Bridge', objective: "Savage's Station" },
  width: 22,
  height: 15,
  map: [
    'f..f.f..f~~..f.=.f..f.',
    '.f..f...f.~~~f.=..f..f',
    '======.f..f.~~~B~.f..f',
    '.f...=.f.f..f..=~~~.f.',
    'f.f..===.f..f===..~~~~',
    '.f..f..====to=..f...tt',
    '##########=#########*#',
    'f..f.f.f.f=.f..f..f.=.',
    '..f.f..W.f===f...W..=.',
    '.f..ff.W.f.W=.o..W.f=.',
    '======================',
    'f.f.f..W.ffW..o..W.f.f',
    '..f.f.f..f.W.f..f..f..',
    '=====f.f..f...f..f.f..',
    'f.f.=.f.f~~~~~~~~~~~~~',
  ],
  labels: [
    { text: 'Seven Pines', aka: ['the crossroads'], x: 13, y: 9.6, area: [[11, 9, 14, 12, 'Wo'], [13, 10, 13, 10]] },
    { text: "Casey's Redoubt", aka: ['the redoubt'], x: 7, y: 9.6, area: [[7, 8, 7, 11, 'W']] },
    { text: 'Fair Oaks Station', aka: ['Fair Oaks'], x: 11.5, y: 4.6, area: [[11, 5, 12, 5]] },
    { text: "Savage's Station", x: 19.6, y: 4.7, area: [[20, 5, 21, 6, 't*']] },
    { text: 'Third line', x: 17, y: 9.6, area: [[17, 8, 17, 11, 'W']] },
    { text: 'Grapevine Bridge', aka: ['the bridge'], x: 15, y: 1.6, area: [[15, 2, 15, 2]] },
    { text: 'Chickahominy River', aka: ['the river'], x: 18.5, y: 3.4, area: [[9, 0, 21, 4, '~']] },
    { text: 'White Oak Swamp', x: 15, y: 13.6, area: [[9, 14, 21, 14, '~']] },
    { text: 'Nine Mile Road', x: 2.8, y: 1.6, area: [[0, 2, 7, 4, '=']] },
    { text: 'Williamsburg Road', x: 3, y: 9.6, area: [[0, 10, 21, 10, '=']] },
    { text: 'Charles City Road', x: 2.6, y: 12.6, area: [[0, 13, 4, 14, '=']] },
    { text: 'Richmond & York River R.R.', aka: ['the railroad'], x: 4, y: 5.7, area: [[0, 6, 19, 6, '#']] },
  ],
  // Casey's camps, behind his redoubt; just where each tent stood is a guess
  scenery: tents([8, 8], [8, 9], [10, 9], [8, 11], [7, 12]),
  firstSide: 'confederate',
  turnLimit: 13,
  turnLimitWinner: 'union',
  nights: [8],
  routThreshold: { union: 0.2, confederate: 0.2 },
  objectives: [{ id: 'savage', name: "Savage's Station", x: 20, y: 6, owner: 'union', capturedBy: 'confederate' }],

  units: [
    // ---- Union: Casey's division, IV Corps, in front ----
    { id: 'u_palmer', side: 'union', type: 'infantry', name: "Casey's 3rd Brigade (Palmer)", leader: 'Brig. Gen. Innis Palmer', x: 7, y: 11, hp: 60, under: 'new to the war, and many are sick', order: { kind: 'hold', radius: 1 } },
    { id: 'u_wessells', side: 'union', type: 'infantry', name: "Casey's 2nd Brigade (Wessells)", leader: 'Brig. Gen. Henry Wessells', x: 7, y: 9, hp: 60, under: 'new to the war, and many are sick', order: { kind: 'hold', radius: 1 } },
    { id: 'u_naglee', side: 'union', type: 'infantry', name: "Casey's 1st Brigade (Naglee)", leader: 'Brig. Gen. Henry Naglee', x: 7, y: 8, hp: 70, under: 'new to the war, and many are sick', order: { kind: 'hold', radius: 2 } },
    { id: 'u_bailey', side: 'union', type: 'artillery', name: "Casey's Guns (Bailey)", leader: 'Col. Guilford Bailey', x: 8, y: 10, order: { kind: 'hold', radius: 1 } },
    // ---- Union: Couch's division, IV Corps, at the crossroads and the station ----
    { id: 'u_peck', side: 'union', type: 'infantry', name: "Couch's 1st Brigade (Peck)", leader: 'Brig. Gen. John Peck', x: 11, y: 11, order: { kind: 'defend', x: 11, y: 11, radius: 1 } },
    { id: 'u_devens', side: 'union', type: 'infantry', name: "Couch's 3rd Brigade (Devens)", leader: 'Brig. Gen. Charles Devens', x: 11, y: 9, order: { kind: 'defend', x: 11, y: 9, radius: 1 } },
    { id: 'u_abercrombie', side: 'union', type: 'infantry', name: "Couch's 2nd Brigade (Abercrombie)", leader: 'Brig. Gen. John Abercrombie', x: 11, y: 5, order: { kind: 'defend', x: 11, y: 5, radius: 1 } },
    { id: 'u_west', side: 'union', type: 'artillery', name: "Couch's Guns (West)", leader: 'Maj. Robert West', x: 12, y: 10, order: { kind: 'defend', x: 13, y: 10, radius: 1 } },

    // ---- Confederate: D. H. Hill's division, on the Williamsburg Road ----
    { id: 'c_garland', side: 'confederate', type: 'infantry', name: "D. H. Hill's 3rd Brigade (Garland)", leader: 'Brig. Gen. Samuel Garland', x: 4, y: 9, order: DARK },
    { id: 'c_gbanderson', side: 'confederate', type: 'infantry', name: "Featherston's Brigade (G. B. Anderson)", leader: 'Col. George B. Anderson', x: 4, y: 8, order: DARK },
    { id: 'c_rodes', side: 'confederate', type: 'infantry', name: "D. H. Hill's 1st Brigade (Rodes)", leader: 'Brig. Gen. Robert Rodes', x: 4, y: 11, order: DARK },
    { id: 'c_rains', side: 'confederate', type: 'infantry', name: "D. H. Hill's 2nd Brigade (Rains)", leader: 'Brig. Gen. Gabriel Rains', x: 4, y: 12, order: DARK },
    { id: 'c_carter', side: 'confederate', type: 'artillery', name: "D. H. Hill's Guns (Carter)", leader: 'Capt. Thomas Carter', x: 4, y: 10, order: DARK },
    { id: 'c_bondurant', side: 'confederate', type: 'artillery', name: "D. H. Hill's Guns (Bondurant)", leader: 'Capt. James Bondurant', x: 3, y: 10, order: DARK },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: 'Working Party', leader: 'Lt. Miles McAlester', x: 12, y: 11, hp: 60, order: { kind: 'defend', x: 12, y: 10, radius: 2 } },
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ambulances', leader: 'Surg. Charles S. Tripler', x: 18, y: 5, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Richmond Ambulance Committee', leader: 'Volunteers from the city', x: 1, y: 9, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_berry', side: 'union', type: 'infantry', name: "Kearny's 3rd Brigade (Berry)", leader: 'Brig. Gen. Hiram Berry', x: 21, y: 10, order: { kind: 'defend', x: 12, y: 12, radius: 2 } },
        { id: 'u_jameson', side: 'union', type: 'infantry', name: "Kearny's 1st Brigade (Jameson)", leader: 'Brig. Gen. Charles Jameson', x: 21, y: 9, order: { kind: 'defend', x: 12, y: 9, radius: 2 } },
        { id: 'u_thompson', side: 'union', type: 'artillery', name: "Kearny's Guns (Thompson)", leader: 'Capt. James Thompson', x: 21, y: 11, order: { kind: 'defend', x: 17, y: 10, radius: 1 } },
      ],
    },
    {
      turn: 3, side: 'confederate',
      units: [{ id: 'c_jenkins', side: 'confederate', type: 'infantry', name: "R. H. Anderson's Brigade (Jenkins)", leader: 'Col. Micah Jenkins', x: 0, y: 10, order: DARK }],
    },
    {
      turn: 4, side: 'confederate',
      units: [
        { id: 'c_law', side: 'confederate', type: 'infantry', name: "Whiting's Brigade (Law)", leader: 'Col. Evander Law', x: 1, y: 2, order: DARK },
        { id: 'c_pettigrew', side: 'confederate', type: 'infantry', name: "Pettigrew's Brigade", leader: 'Brig. Gen. Johnston Pettigrew', x: 0, y: 2, order: DARK },
        { id: 'c_hampton', side: 'confederate', type: 'infantry', name: "Hampton's Brigade", leader: 'Brig. Gen. Wade Hampton', x: 0, y: 1, order: DARK },
        { id: 'c_hatton', side: 'confederate', type: 'infantry', name: 'Tennessee Brigade (Hatton)', leader: 'Brig. Gen. Robert Hatton', x: 0, y: 3, order: DARK },
      ],
    },
    {
      turn: 5, side: 'confederate',
      units: [{ id: 'c_kemper', side: 'confederate', type: 'infantry', name: "A. P. Hill's Old Brigade (Kemper)", leader: 'Col. James Kemper', x: 0, y: 10, order: DARK }],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_gorman', side: 'union', type: 'infantry', name: "Sedgwick's 1st Brigade (Gorman)", leader: 'Brig. Gen. Willis Gorman', x: 15, y: 0, order: { kind: 'defend', x: 12, y: 5, radius: 2 } },
        { id: 'u_kirby', side: 'union', type: 'artillery', name: "Sedgwick's Guns (Kirby)", leader: 'Lt. Edmund Kirby', x: 14, y: 0, order: { kind: 'defend', x: 13, y: 5, radius: 1 } },
      ],
    },
    {
      turn: 6, side: 'union',
      units: [
        { id: 'u_burns', side: 'union', type: 'infantry', name: "Sedgwick's 2nd Brigade (Burns)", leader: 'Brig. Gen. William Burns', x: 15, y: 0, order: { kind: 'defend', x: 13, y: 4, radius: 2 } },
        { id: 'u_dana', side: 'union', type: 'infantry', name: "Sedgwick's 3rd Brigade (Dana)", leader: 'Brig. Gen. Napoleon Dana', x: 16, y: 0, order: { kind: 'defend', x: 12, y: 7, radius: 2 } },
      ],
    },
    {
      turn: 7, side: 'confederate',
      units: [
        { id: 'c_pickett', side: 'confederate', type: 'infantry', name: "Pickett's Brigade", leader: 'Brig. Gen. George Pickett', x: 0, y: 10, order: DARK },
        { id: 'c_wilcox', side: 'confederate', type: 'infantry', name: "Wilcox's Brigade", leader: 'Brig. Gen. Cadmus Wilcox', x: 0, y: 11, order: DARK },
        { id: 'c_mahone', side: 'confederate', type: 'infantry', name: "Huger's 1st Brigade (Mahone)", leader: 'Brig. Gen. William Mahone', x: 1, y: 10, order: DARK },
        { id: 'c_armistead', side: 'confederate', type: 'infantry', name: "Huger's 3rd Brigade (Armistead)", leader: 'Brig. Gen. Lewis Armistead', x: 0, y: 9, order: DARK },
      ],
    },
    {
      turn: 7, side: 'union',
      units: [
        { id: 'u_howard', side: 'union', type: 'infantry', name: "Richardson's 1st Brigade (Howard)", leader: 'Brig. Gen. Oliver Howard', x: 15, y: 0, order: { kind: 'defend', x: 14, y: 7, radius: 2 } },
        { id: 'u_meagher', side: 'union', type: 'infantry', name: 'Irish Brigade (Meagher)', leader: 'Brig. Gen. Thomas Meagher', x: 14, y: 0, order: { kind: 'defend', x: 15, y: 6, radius: 2, reserveFor: 'savage' } },
        { id: 'u_french', side: 'union', type: 'infantry', name: "Richardson's 3rd Brigade (French)", leader: 'Brig. Gen. William French', x: 16, y: 0, order: { kind: 'defend', x: 15, y: 8, radius: 2 } },
      ],
    },
    {
      turn: 8, side: 'union',
      units: [
        { id: 'u_birney', side: 'union', type: 'infantry', name: "Kearny's 2nd Brigade (Birney)", leader: 'Brig. Gen. David Birney', x: 21, y: 7, order: { kind: 'defend', x: 17, y: 7, radius: 2, reserveFor: 'savage' } },
        { id: 'u_sickles', side: 'union', type: 'infantry', name: 'Excelsior Brigade (Sickles)', leader: 'Brig. Gen. Daniel Sickles', x: 21, y: 10, hp: 75, under: 'badly hurt at Williamsburg, weeks ago', order: { kind: 'defend', x: 17, y: 9, radius: 2, untilTurn: 9 } },
        { id: 'u_starr', side: 'union', type: 'infantry', name: 'New Jersey Brigade (Starr)', leader: 'Col. Samuel Starr', x: 21, y: 11, hp: 70, under: 'badly hurt at Williamsburg, weeks ago', order: { kind: 'defend', x: 17, y: 11, radius: 2, untilTurn: 9 } },
      ],
    },
  ],

  // the hospital train, from White House Landing in the east: once in the afternoon, and again in the morning
  trains: [
    { side: 'union', y: 6, west: true, stops: [{ turn: 4, x: 17 }, { turn: 7, x: null }, { turn: 9, x: 17 }, { turn: 12, x: null }] },
  ],

  characters: [
    { id: 'mcclellan', name: 'George B. McClellan', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 21, y: -1 } },
    { id: 'lowe', name: 'Thaddeus S. C. Lowe', title: 'Professor, Union Army Balloon Corps', side: 'union', at: { x: 12, y: 0 } },
    { id: 'sumner', name: 'Edwin Sumner', title: 'Brig. Gen., Second Corps', side: 'union', units: ['u_gorman', 'u_kirby', 'u_burns', 'u_dana', 'u_howard', 'u_meagher', 'u_french'], at: { x: 15, y: 0 } },
    { id: 'heintzelman', name: 'Samuel Heintzelman', title: 'Brig. Gen., Third Corps', side: 'union', at: { x: 20, y: 9 } },
    { id: 'keyes', name: 'Erasmus D. Keyes', title: 'Brig. Gen., Fourth Corps', side: 'union', at: { x: 13, y: 10 } },
    { id: 'casey', name: 'Silas Casey', title: 'Brig. Gen., Third Division, Fourth Corps', side: 'union', units: ['u_wessells', 'u_palmer', 'u_naglee', 'u_bailey'] },
    { id: 'naglee', name: 'Henry M. Naglee', title: "Brig. Gen., Casey's 1st Brigade", side: 'union', units: ['u_naglee'] },
    { id: 'couch', name: 'Darius Couch', title: 'Brig. Gen., First Division, Fourth Corps', side: 'union', units: ['u_abercrombie', 'u_peck', 'u_devens', 'u_west'] },
    { id: 'kearny', name: 'Philip Kearny', title: 'Brig. Gen., Third Division, Third Corps', side: 'union', units: ['u_berry', 'u_jameson', 'u_birney', 'u_thompson'] },
    { id: 'howard', name: 'Oliver O. Howard', title: "Brig. Gen., Richardson's 1st Brigade", side: 'union', units: ['u_howard'] },
    { id: 'meagher', name: 'Thomas Francis Meagher', title: 'Brig. Gen., the Irish Brigade', side: 'union', units: ['u_meagher'] },
    { id: 'johnston', name: 'Joseph E. Johnston', title: 'Gen., commanding the army before Richmond', side: 'confederate', at: { x: 1, y: 3 } },
    { id: 'gwsmith', name: 'Gustavus W. Smith', title: 'Maj. Gen., left wing', side: 'confederate', at: { x: 0, y: 4 } },
    { id: 'whiting', name: 'W. H. C. Whiting', title: "Brig. Gen., Smith's Division", side: 'confederate', units: ['c_law', 'c_pettigrew', 'c_hampton', 'c_hatton'] },
    { id: 'pettigrew', name: 'J. Johnston Pettigrew', title: "Brig. Gen., Smith's Division", side: 'confederate', units: ['c_pettigrew'] },
    { id: 'hatton', name: 'Robert H. Hatton', title: 'Brig. Gen., Tennessee Brigade', side: 'confederate', units: ['c_hatton'] },
    { id: 'longstreet', name: 'James Longstreet', title: 'Maj. Gen., right wing', side: 'confederate', units: ['c_jenkins', 'c_kemper', 'c_pickett', 'c_wilcox'], at: { x: 1, y: 11 } },
    { id: 'dhhill', name: 'D. H. Hill', title: 'Maj. Gen., on the Williamsburg Road', side: 'confederate', units: ['c_garland', 'c_gbanderson', 'c_rodes', 'c_rains', 'c_carter', 'c_bondurant'] },
    { id: 'gordon', name: 'John B. Gordon', title: "Col., 6th Alabama, Rodes's Brigade", side: 'confederate', units: ['c_rodes'] },
    { id: 'mjenkins', name: 'Micah Jenkins', title: "Col., R. H. Anderson's Brigade", side: 'confederate', units: ['c_jenkins'] },
    { id: 'bhuger', name: 'Benjamin Huger', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_mahone', 'c_armistead'], at: { x: 0, y: 13 } },
    { id: 'narrator', name: 'May 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'General McClellan is in bed with malaria, on the far side of the Chickahominy River. You command the Union troops on the south side.',
      "Brig. Gen. Silas Casey's division is in front, at the left of the map, in earthworks that are half finished. It is the smallest and least experienced in the army. It cannot stay there for long, but every hour helps.",
      "Brig. Gen. Philip Kearny's division comes up the Williamsburg Road behind you on turn 2. Brig. Gen. Edwin Sumner's Second Corps is still north of the river. It has one bridge left, the Grapevine Bridge, and the flood is pulling that one apart.",
      "You can give up Casey's earthworks, and Seven Pines too. You cannot give up the supply depot at Savage's Station: your army has no other way out.",
      "VICTORY: If you hold Savage's Station for 13 turns, or break the Confederate army (reduce it below 20% strength), then you have won.",
      "DEFEAT: If you lose Savage's Station, or fall below 20% strength, then your army is trapped and you will lose.",
    ],
    confederate: [
      'You are General Joseph Johnston, and your army defends Richmond.',
      'Two Union corps are on this side of the Chickahominy River, and last night it flooded. Destroy them before the rest of the Union army can cross.',
      "Maj. Gen. D. H. Hill's division goes down the Williamsburg Road first. Brig. Gen. W. H. C. Whiting's division comes on turn 4, down the Nine Mile Road to Fair Oaks. Maj. Gen. James Longstreet and Maj. Gen. Benjamin Huger should be here already, and nobody can say where they are.",
      'Go quickly. General Kearny\'s Union division is close behind Seven Pines, and General Sumner\'s corps is just over the river. Night falls on turn 8, and by morning there will be many more Union troops.',
      "VICTORY: If your infantry captures Savage's Station (which takes two or more turns), or you break the Union army (reduce it below 20% strength), then you have won.",
      'DEFEAT: If you fail to win within 13 turns, or fall below 20% strength, then your army will go back to Richmond and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It rained all night, as hard as anybody can remember. The Confederate attack on the Union camps at Seven Pines was to begin at eight in the morning. It is now one in the afternoon.' },
        { speaker: 'dhhill', text: "My division leads the attack. I was to wait for General Huger's division to take my place on the road, and General Huger was waiting for orders. And has anybody seen General Longstreet? He has fourteen thousand men with him. They can't be hard to find." },
        { speaker: 'gordon', text: 'Colonel Gordon, sir, of the 6th Alabama. General Longstreet was meant to take the Nine Mile Road, north of here. He has taken our road instead, and he is behind us.', to: 'dhhill', places: ['Nine Mile Road'] },
        { speaker: 'dhhill', text: 'Then we will start without everybody. Fire the signal guns!', places: ["Casey's Redoubt"] },
      ],
    },
    {
      id: 'casey_ready',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'casey', text: 'The rebels are coming out of the woods in three lines, General Keyes, and my division is the newest in the army. I shall need help, and I should like it soon.', to: 'keyes' },
        { speaker: 'keyes', text: 'I shall write to General Heintzelman about it. His corps is a few miles behind us.', to: 'casey' },
        { speaker: 'naglee', text: "General Casey wrote the army's own book on how infantry should fight, boys. Now we will find out if the rebels have read it." },
      ],
    },
    {
      id: 'balloon',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'narrator', balloon: 'telescope', text: "Professor Lowe of the Balloon Corps goes up to have a look, with a telegraph wire down to the ground. From a thousand feet he can see the whole battle." },
        { speaker: 'lowe', balloon: 'notebook', text: 'My big balloon needed another hour to fill with gas, and we did not have an hour. So I let the gas over from the small balloon, through a cooking kettle with the bottom cut out.', to: '' },
        { speaker: 'lowe', balloon: 'pointing', text: 'To General McClellan: the enemy is attacking in large force on the Williamsburg Road. I can see all of it.', to: 'mcclellan', places: ['Williamsburg Road'] },
        { speaker: 'mcclellan', balloon: 'telescope', text: 'How large a force? Mr. Pinkerton, my detective, says that the rebels have two hundred thousand men.', to: 'lowe' },
        { speaker: 'lowe', balloon: 'notebook', text: 'I counted them from the balloon, sir. There are a good deal fewer.', to: 'mcclellan' },
        { speaker: 'mcclellan', balloon: 'telescope', text: 'Then the balloon is not high enough.' },
      ],
    },
    {
      id: 'redoubt',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'confederate' && u.x === 7 && u.y >= 8 && u.y <= 11),
      lines: [
        { speaker: 'dhhill', text: "Casey's fort is ours! Turn the captured cannon around, and send the Yankees back their own shells.", places: ["Casey's Redoubt"] },
        { speaker: 'casey', text: 'The rebels have my earthworks. My men have hardly learned to march, and they had to hold them all by themselves.' },
      ],
    },
    {
      id: 'gordon_brother',
      trigger: 'afterAction',
      when: (s) => s.turn > 1 && !!unit(s, 'c_rodes') && unit(s, 'c_rodes')!.hp < 60,
      lines: [
        { speaker: 'narrator', text: 'Colonel Gordon is the last officer of the 6th Alabama still on a horse. His brother, who is nineteen, is lying by the road, shot through the chest. There is no time to stop.' },
        { speaker: 'gordon', text: 'General Rodes is wounded, and I command his brigade now. Keep going, Alabama, and hold up the heads of the wounded, or they will drown in this swamp!' },
      ],
    },
    {
      id: 'kearny_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && (!!unit(s, 'u_berry') || !!unit(s, 'u_jameson')),
      lines: [
        { speaker: 'heintzelman', text: 'General Kearny, they need your division at the front, at Seven Pines!', to: 'kearny', places: ['Seven Pines'] },
        { speaker: 'kearny', text: 'How will I know when I am there?', to: 'heintzelman' },
        { speaker: 'heintzelman', text: 'Go up the road until everybody else is running the other way.', to: 'kearny' },
        { speaker: 'kearny', text: 'I can see them from here, sir.', to: 'heintzelman' },
      ],
    },
    {
      id: 'whiting_comes',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'johnston', text: "It is four o'clock, and here on the Nine Mile Road I have not heard one shot from Seven Pines. Has our attack not begun?" },
        { speaker: 'whiting', text: "There is a note from General Longstreet, sir. He says that the battle has been going on since one o'clock, and would we care to join it?", to: 'johnston' },
        { speaker: 'johnston', text: 'General Whiting, take your division down the Nine Mile Road to Fair Oaks Station, and attack! Leave the cannon behind, they will stick in the mud.', to: 'whiting', places: ['Fair Oaks Station'] },
        { speaker: 'narrator', text: 'The wind and the wet woods had swallowed the noise. General Johnston was less than three miles away, and never heard his own battle.' },
      ],
    },
    {
      // trains really took the wounded from Savage's Station to the hospital ships
      id: 'hospital_train',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'narrator', text: "A train has come to Savage's Station from White House Landing, the Union supply base about fifteen miles east of here. It brought hard biscuit and cartridges. It will go back with wounded men, to the hospital ships on the river there.", places: ["Savage's Station"] },
        { speaker: 'heintzelman', text: "Keep the rebels away from Savage's Station. As long as we hold it, the army gets its food, and the wounded get to a bed.", places: ["Savage's Station"] },
      ],
    },
    {
      id: 'sumner_crosses',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'narrator', text: 'The Chickahominy River is over its banks. The logs of the Grapevine Bridge are floating, and only the ropes hold them. General Sumner has marched his Second Corps to it, to help the men at Seven Pines. An engineer tells him that it is impossible to cross.' },
        { speaker: 'sumner', text: 'Impossible? Sir, I tell you I can cross. I am ordered!', places: ['Grapevine Bridge'] },
        { speaker: 'narrator', text: "General John Sedgwick's division, the first of the corps, marches on to the bridge. Its weight presses the logs down on to the stumps below, and holds them there." },
        { speaker: 'sumner', text: 'There! The bridge only needed some infantry on it.' },
      ],
    },
    {
      id: 'jenkins_goes',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6 && !!unit(s, 'c_jenkins'),
      lines: [
        { speaker: 'dhhill', text: 'Colonel Jenkins, take your South Carolinians around the right end of the Union line, and see how far you get.', to: 'mjenkins' },
        { speaker: 'mjenkins', text: 'How far would you like, sir?', to: 'dhhill' },
        { speaker: 'dhhill', text: 'I had thought of Williamsburg, at the other end of this road. It is only forty miles.', to: 'mjenkins' },
      ],
    },
    {
      id: 'fair_oaks',
      trigger: 'afterAction',
      when: (s, ctx) => ctx?.kind === 'attack' && ['c_pettigrew', 'c_hatton', 'c_hampton', 'c_law'].some((id) => ctx.unit?.id === id) && s.units.some((u) => u.side === 'union' && ['u_gorman', 'u_kirby', 'u_burns', 'u_dana', 'u_abercrombie'].includes(u.id)),
      lines: [
        { speaker: 'hatton', text: 'I have been a general for eight days, men of Tennessee. Let us see if it suits me. Forward!', places: ['Fair Oaks Station'] },
        { speaker: 'pettigrew', text: 'I told President Davis that I had no military training. He said that it did not matter.', to: 'hatton' },
        { speaker: 'whiting', text: 'Where did all of these Yankees come from? They are supposed to be on the other side of the Chickahominy River!' },
      ],
    },
    {
      id: 'johnston_down',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'narrator', text: 'Evening. General Johnston has ridden up close to the fighting at Fair Oaks. A colonel beside him ducks at every bullet.', places: ['Fair Oaks Station'] },
        { speaker: 'johnston', text: 'Colonel, there is no use of dodging. When you hear them, they have passed.' },
        { speaker: 'narrator', text: 'A moment later a bullet hits General Johnston in the shoulder, and a piece of shell in the chest, and he falls from his horse. They carry him to Richmond in the dark.' },
        { speaker: 'whiting', text: 'General Smith, you are next in rank, so you command the army now. What are your orders?', to: 'gwsmith' },
        { speaker: 'gwsmith', text: "I should like to know what General Johnston's plan was. Then I should like to lie down.", to: 'whiting' },
      ],
    },
    {
      id: 'huger_found',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'longstreet', text: 'General Huger! You are late.', to: 'bhuger', places: ['Charles City Road'] },
        { speaker: 'bhuger', text: 'Your men were on the road that my division was told to use, sir. We waited for them to go by. May I ask which of us is the senior officer?', to: 'longstreet' },
        { speaker: 'longstreet', text: 'I am.', to: 'bhuger' },
        { speaker: 'bhuger', text: 'Then I must take your word for it.', to: 'longstreet' },
        { speaker: 'narrator', text: 'He should not have. Of the two, General Huger was the senior.' },
      ],
    },
    {
      id: 'second_day',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 9 && !!unit(s, 'u_meagher'),
      lines: [
        { speaker: 'narrator', text: 'June 1, half past six in the morning. In the night the two armies slept so close together that men went for water and came back as prisoners.' },
        { speaker: 'meagher', text: 'The Irish Brigade has never been in a battle, boys. It would be a shame to begin by being late for one!' },
      ],
    },
    {
      id: 'howard_hit',
      trigger: 'afterAction',
      when: (s) => !!unit(s, 'u_howard') && unit(s, 'u_howard')!.hp < 70,
      lines: [
        { speaker: 'howard', text: 'I am hit in the arm, twice. My brother Charles is hit as well. Somebody tie this up, and take over the brigade.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'keyes', text: 'If this line goes, then there is nothing behind us but the Chickahominy River, in flood.', places: ['Chickahominy River'] },
        { speaker: 'couch', text: 'There is White Oak Swamp as well, sir, if you would like a choice.', to: 'keyes', places: ['White Oak Swamp'] },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'dhhill', text: 'My four brigades began this battle alone. We have thirteen in the army, and the other nine came late.' },
        { speaker: 'longstreet', text: 'General Huger was late.', to: 'dhhill' },
        { speaker: 'dhhill', text: 'Only three of the nine are his! Most of the others are yours!', to: 'longstreet' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because General Banks saved his wagons at Winchester, Washington is not afraid of Stonewall Jackson, and stops writing to General McClellan about him: General Grover's brigade has left the bridges over White Oak Swamp, and is close behind Seven Pines.",
      unit: { id: 'u_grover', side: 'union', type: 'infantry', name: "Hooker's 1st Brigade (Grover)", leader: 'Brig. Gen. Cuvier Grover', x: 18, y: 11, hp: 70, under: 'badly hurt at Williamsburg, weeks ago', order: { kind: 'defend', x: 17, y: 10, radius: 1 } },
    },
    confederate: {
      text: "Because General Jackson has chased General Banks over the Potomac River, no second Yankee army is coming to Richmond, and nobody is kept back to look out for one: Blanchard's brigade is not left in reserve, but marches with D. H. Hill.",
      unit: { id: 'c_blanchard', side: 'confederate', type: 'infantry', name: "Huger's 2nd Brigade (Blanchard)", leader: 'Brig. Gen. Albert Blanchard', x: 2, y: 9, order: DARK },
    },
  },

  nightfall: "The Confederates go back to Richmond, and the Union army keeps Savage's Station, and a mountain of hard biscuit.",

  outro: {
    union: (s) => [
      { speaker: 'sumner', text: 'The rebels have gone back to where they started, and so have we. I call that a victory.' },
      ...(s.firedEvents.has('howard_hit') ? GLOVES : []),
      { speaker: 'mcclellan', text: 'I am tired of the sickening sight of the battlefield. Victory has no charms for me when purchased at such cost.' },
      { speaker: 'narrator', text: 'In the real battle General Johnston was badly wounded. President Jefferson Davis gave the army to his adviser, a quiet man who had not won a battle yet. His name was Robert E. Lee.' },
    ],
    confederate: (s) => [
      s.result?.reason === 'objective'
        ? { speaker: 'longstreet', text: "Savage's Station is ours, with a week of rations for a hundred thousand men.", places: ["Savage's Station"] }
        : { speaker: 'longstreet', text: 'The Union line is broken, and what is left of it is running for the bridges.' },
      { speaker: 'dhhill', text: 'We have caught two Union corps with their backs to a river. It went just as it was planned.', to: 'longstreet' },
      { speaker: 'gwsmith', text: 'Did it? Would somebody tell me what the plan was?', to: 'dhhill' },
      { speaker: 'bhuger', text: 'I believe I was late for it.', to: 'gwsmith' },
      { speaker: 'narrator', text: "In the real battle the Confederates took Seven Pines, but never came near Savage's Station. On June 1 they went back to Richmond, and General Robert E. Lee was given the army of the wounded General Johnston." },
    ],
  },
};
