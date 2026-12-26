// Battle of Gaines's Mill, June 27, 1862
//
// One tile is very roughly 250 yards. North is up. The Chickahominy River runs along
// the bottom. Fitz John Porter has put his corps on Turkey Hill, the high ground in the
// middle, and Boatswain's Swamp runs around it on the west and north. Lee comes from
// the west with Longstreet and A. P. Hill, and from the north with D. H. Hill and Jackson.
// The rest of McClellan's army is south of the river, and stays there.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=river and deep swamp
//              F=Boatswain's Swamp, where it can be crossed  B=bridge
//              o=house  *=Turkey Hill and Gaines's Mill

import type { GameState, Scenario, Side } from '../engine/types';
import { GAINES_MILL_HISTORY } from './gainesmillHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const GAINES_MILL: Scenario = {
  id: 'gaines-mill-1862',
  title: "Gaines's Mill",
  date: 'June 27, 1862',
  blurb:
    "General McClellan's Union army is so close to Richmond, the Confederate capital, that it can hear the church bells. General Robert E. Lee has commanded the army that defends the city for less than a month. He has left a handful of men in front of the city, " +
    "and has thrown everything else at the one Union corps north of the river. That corps is Brig. Gen. Fitz John Porter's, which waits for him on a hill behind a swamp.",
  history: GAINES_MILL_HISTORY,
  terrainNames: { river: 'Chickahominy River', ford: "Boatswain's Swamp", road: 'Road', bridge: "Alexander's Bridge" },
  width: 22,
  height: 15,
  map: [
    '.f...f...f...=..f...f.',
    '...f....f....=o...f...',
    '.f....========.....f..',
    'f..f..=..f..f=f..f...f',
    '..o...=.f.FF~F~F..f...',
    '.f=====f.F.f.=h..f..f.',
    '*=....f.~ff.h=..oh..f.',
    '.....f..Ff.h.*.h....f.',
    '.f....f.~f.h.=..f...f.',
    '...f..f.Ff..h=.f..f...',
    'f.......~.f..=...f...f',
    '..f..f..F....=o..f..f.',
    '.f....f.~.f..=f....f..',
    '~~~~~~~~~~~~~B~~~~~~~~',
    '.f...f....f..=...f..f.',
  ],
  labels: [
    { text: 'Chickahominy River', aka: ['the river'], x: 5, y: 13, area: [[0, 13, 21, 13]] },
    { text: "Boatswain's Swamp", aka: ['the swamp', 'that swamp', 'this swamp'], x: 8, y: 9.4, area: [[8, 4, 15, 12, '~F']] },
    { text: 'Turkey Hill', aka: ['this hill', 'that hill', 'the hill'], x: 13, y: 7.6, area: [[11, 6, 15, 9]] },
    { text: 'McGehee house', x: 17, y: 6.6, area: [[16, 6, 16, 6]] },
    { text: 'Old Cold Harbor', x: 15.5, y: 0.6, area: [[14, 1, 14, 1]] },
    { text: 'New Cold Harbor', x: 7.5, y: 1.5, area: [[6, 2, 7, 2]] },
    { text: "Gaines's Mill", x: 1, y: 6.6, area: [[0, 6, 0, 6]] },
    { text: "Alexander's Bridge", aka: ['the bridge', 'the bridges'], x: 14, y: 14, area: [[13, 13, 13, 13]] },
  ],
  firstSide: 'confederate',
  turnLimit: 14,
  turnLimitWinner: 'union',
  routThreshold: { union: 0.2, confederate: 0.2 },
  noRoutWhileWaiting: ['confederate'],
  // Real: Hood's and Law's men went over the swamp and up the hill without stopping to shoot, and broke the line.
  charges: [{ from: 10, until: 12, units: ['c_hood', 'c_law'], more: 0.25 }],
  objectives: [
    { id: 'turkey', name: 'Turkey Hill', x: 13, y: 7, owner: 'union', capturedBy: 'confederate' },
    { id: 'mill', name: "Gaines's Mill", x: 0, y: 6, owner: 'confederate', capturedBy: 'union' },
  ],

  units: [
    // ---- Union: Morell's division, on the left and in the center ----
    { id: 'u_butterfield', side: 'union', type: 'infantry', name: "Morell's 3rd Brigade (Butterfield)", leader: 'Brig. Gen. Daniel Butterfield', x: 10, y: 9, order: { kind: 'defend', x: 10, y: 9, radius: 1 } },
    { id: 'u_berdan', side: 'union', type: 'sharpshooter', name: '1st U.S. Sharpshooters', leader: 'Col. Hiram Berdan', x: 9, y: 7, hp: 60, order: { kind: 'defend', x: 9, y: 7, radius: 1 } },
    { id: 'u_martindale', side: 'union', type: 'infantry', name: "Morell's 1st Brigade (Martindale)", leader: 'Brig. Gen. John Martindale', x: 10, y: 7, order: { kind: 'defend', x: 10, y: 7, radius: 1 } },
    { id: 'u_griffin', side: 'union', type: 'infantry', name: "Morell's 2nd Brigade (Griffin)", leader: 'Brig. Gen. Charles Griffin', x: 11, y: 5, order: { kind: 'defend', x: 11, y: 5, radius: 1 } },
    { id: 'u_weeden', side: 'union', type: 'artillery', name: "Morell's Guns (Weeden)", leader: 'Capt. William Weeden', x: 11, y: 8, order: { kind: 'defend', x: 11, y: 8, radius: 1 } },
    // ---- Union: Sykes's regulars, on the right ----
    { id: 'u_warren', side: 'union', type: 'infantry', name: "Sykes's 3rd Brigade (Warren)", leader: 'Col. Gouverneur Warren', x: 13, y: 5, order: { kind: 'defend', x: 13, y: 5, radius: 1 } },
    { id: 'u_chapman', side: 'union', type: 'infantry', name: "Sykes's 2nd Brigade (Chapman)", leader: 'Lt. Col. William Chapman', x: 15, y: 5, order: { kind: 'defend', x: 15, y: 5, radius: 1 } },
    { id: 'u_buchanan', side: 'union', type: 'infantry', name: "Sykes's 1st Brigade (Buchanan)", leader: 'Lt. Col. Robert Buchanan', x: 17, y: 5, order: { kind: 'defend', x: 17, y: 5, radius: 1 } },
    { id: 'u_weed', side: 'union', type: 'artillery', name: "Sykes's Guns (Weed)", leader: 'Capt. Stephen Weed', x: 15, y: 6, order: { kind: 'defend', x: 15, y: 6, radius: 1 } },
    // ---- Union: McCall's Pennsylvanians, in reserve ----
    { id: 'u_meade', side: 'union', type: 'infantry', name: "McCall's 2nd Brigade (Meade)", leader: 'Brig. Gen. George Meade', x: 11, y: 10, order: { kind: 'defend', x: 11, y: 9, radius: 1 } },
    { id: 'u_seymour', side: 'union', type: 'infantry', name: "McCall's 3rd Brigade (Seymour)", leader: 'Brig. Gen. Truman Seymour', x: 13, y: 8, order: { kind: 'defend', x: 12, y: 7, radius: 2 } },
    { id: 'u_reynolds', side: 'union', type: 'infantry', name: "McCall's 1st Brigade (Reynolds)", leader: 'Brig. Gen. John Reynolds', x: 14, y: 7, order: { kind: 'defend', x: 14, y: 6, radius: 2 } },
    { id: 'u_dehart', side: 'union', type: 'artillery', name: "McCall's Guns (De Hart)", leader: 'Capt. Henry De Hart', x: 12, y: 6, order: { kind: 'defend', x: 12, y: 6, radius: 1 } },
    { id: 'u_cooke', side: 'union', type: 'cavalry', name: 'Reserve Cavalry (Cooke)', leader: 'Brig. Gen. Philip St. George Cooke', x: 12, y: 11, order: { kind: 'defend', x: 11, y: 11, radius: 2 } },

    // ---- Confederate: A. P. Hill's Light Division ----
    { id: 'c_gregg', side: 'confederate', type: 'infantry', name: 'Light Division, 2nd Brigade (Gregg)', leader: 'Brig. Gen. Maxcy Gregg', x: 7, y: 3 },
    { id: 'c_branch', side: 'confederate', type: 'infantry', name: 'Light Division, 4th Brigade (Branch)', leader: 'Brig. Gen. Lawrence Branch', x: 6, y: 4 },
    { id: 'c_jranderson', side: 'confederate', type: 'infantry', name: 'Light Division, 3rd Brigade (J. Anderson)', leader: 'Brig. Gen. Joseph Anderson', x: 5, y: 5 },
    { id: 'c_field', side: 'confederate', type: 'infantry', name: 'Light Division, 1st Brigade (Field)', leader: 'Brig. Gen. Charles Field', x: 4, y: 6, hp: 80, under: 'badly hurt at Mechanicsville yesterday' },
    { id: 'c_archer', side: 'confederate', type: 'infantry', name: 'Light Division, 5th Brigade (Archer)', leader: 'Brig. Gen. James Archer', x: 4, y: 7, hp: 80, under: 'badly hurt at Mechanicsville yesterday' },
    { id: 'c_pender', side: 'confederate', type: 'infantry', name: 'Light Division, 6th Brigade (Pender)', leader: 'Brig. Gen. Dorsey Pender', x: 4, y: 4, hp: 80, under: 'badly hurt at Mechanicsville yesterday' },
    { id: 'c_pegram', side: 'confederate', type: 'artillery', name: 'Light Division Guns (Crenshaw)', leader: 'Capt. William Crenshaw', x: 5, y: 4 },
    // ---- Confederate: Longstreet, who waits for Jackson ----
    { id: 'c_pickett', side: 'confederate', type: 'infantry', name: "Longstreet's 3rd Brigade (Pickett)", leader: 'Brig. Gen. George Pickett', x: 2, y: 9, order: { kind: 'hold', radius: 1, untilTurn: 5 } },
    { id: 'c_wilcox', side: 'confederate', type: 'infantry', name: "Longstreet's 4th Brigade (Wilcox)", leader: 'Brig. Gen. Cadmus Wilcox', x: 2, y: 10, order: { kind: 'hold', radius: 1, untilTurn: 6 } },
    { id: 'c_pryor', side: 'confederate', type: 'infantry', name: "Longstreet's 5th Brigade (Pryor)", leader: 'Brig. Gen. Roger Pryor', x: 1, y: 11, order: { kind: 'hold', radius: 1, untilTurn: 6 } },
    { id: 'c_rhanderson', side: 'confederate', type: 'infantry', name: "Longstreet's 2nd Brigade (R. Anderson)", leader: 'Brig. Gen. Richard Anderson', x: 1, y: 8, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_washington', side: 'confederate', type: 'artillery', name: 'Washington Artillery (Walton)', leader: 'Col. James Walton', x: 3, y: 9, order: { kind: 'hold', radius: 1, untilTurn: 6 } },
    // ---- Confederate: D. H. Hill, at Old Cold Harbor ----
    { id: 'c_garland', side: 'confederate', type: 'infantry', name: "D. H. Hill's 3rd Brigade (Garland)", leader: 'Brig. Gen. Samuel Garland', x: 16, y: 1, order: { kind: 'hold', radius: 2, untilTurn: 3 } },
    { id: 'c_gbanderson', side: 'confederate', type: 'infantry', name: "D. H. Hill's 2nd Brigade (G. Anderson)", leader: 'Brig. Gen. George B. Anderson', x: 18, y: 1, order: { kind: 'hold', radius: 2, untilTurn: 3 } },
    { id: 'c_rodes', side: 'confederate', type: 'infantry', name: "D. H. Hill's 1st Brigade (Rodes)", leader: 'Brig. Gen. Robert Rodes', x: 14, y: 0, order: { kind: 'hold', radius: 2, untilTurn: 3 } },
    { id: 'c_bondurant', side: 'confederate', type: 'artillery', name: 'Jeff Davis Battery (Bondurant)', leader: 'Capt. James Bondurant', x: 15, y: 1, order: { kind: 'hold', radius: 1, untilTurn: 3 } },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: 'U.S. Engineer Battalion', leader: 'Capt. James Duane', x: 12, y: 12, hp: 60, order: { kind: 'defend', x: 12, y: 9, radius: 3 } },
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ambulances', leader: 'Surg. Charles S. Tripler', x: 15, y: 11, order: { kind: 'hold', radius: 2 } },
    { id: 'u_tidball', side: 'union', type: 'horse', name: 'Horse Artillery (Tidball)', leader: 'Capt. John C. Tidball', x: 19, y: 6, hp: 55, order: { kind: 'defend', x: 18, y: 6, radius: 1 } },
    { id: 'c_pelham', side: 'confederate', type: 'horse', name: 'Stuart Horse Artillery (Pelham)', leader: 'Capt. John Pelham', x: 17, y: 1, hp: 45, order: { kind: 'hold', radius: 2, untilTurn: 5 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Richmond Ambulance Committee', leader: 'Volunteers from the city', x: 3, y: 7, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_taylor', side: 'union', type: 'infantry', name: "Slocum's 1st Brigade (Taylor)", leader: 'Brig. Gen. George Taylor', x: 13, y: 14 },
        { id: 'u_newton', side: 'union', type: 'infantry', name: "Slocum's 3rd Brigade (Newton)", leader: 'Brig. Gen. John Newton', x: 12, y: 14 },
        { id: 'u_bartlett', side: 'union', type: 'infantry', name: "Slocum's 2nd Brigade (Bartlett)", leader: 'Col. Joseph Bartlett', x: 14, y: 14 },
      ],
    },
    {
      turn: 12, side: 'union',
      units: [
        { id: 'u_meagher', side: 'union', type: 'infantry', name: 'Irish Brigade (Meagher)', leader: 'Brig. Gen. Thomas Meagher', x: 13, y: 14 },
        { id: 'u_french', side: 'union', type: 'infantry', name: "Richardson's 3rd Brigade (French)", leader: 'Brig. Gen. William French', x: 12, y: 14 },
      ],
    },
    {
      turn: 5, side: 'confederate',
      units: [
        { id: 'c_louisiana', side: 'confederate', type: 'infantry', name: "Ewell's 8th Brigade (Seymour)", leader: 'Col. Isaac Seymour', x: 13, y: 0 },
        { id: 'c_trimble', side: 'confederate', type: 'infantry', name: "Ewell's 7th Brigade (Trimble)", leader: 'Brig. Gen. Isaac Trimble', x: 12, y: 0 },
        { id: 'c_elzey', side: 'confederate', type: 'infantry', name: "Ewell's 4th Brigade (Elzey)", leader: 'Brig. Gen. Arnold Elzey', x: 11, y: 0 },
      ],
    },
    {
      turn: 8, side: 'confederate',
      units: [
        { id: 'c_hood', side: 'confederate', type: 'infantry', name: "Whiting's Texas Brigade (Hood)", leader: 'Brig. Gen. John Bell Hood', x: 7, y: 0 },
        { id: 'c_law', side: 'confederate', type: 'infantry', name: "Whiting's 3rd Brigade (Law)", leader: 'Col. Evander Law', x: 6, y: 0 },
        { id: 'c_lawton', side: 'confederate', type: 'infantry', name: "Jackson's 4th Brigade (Lawton)", leader: 'Brig. Gen. Alexander Lawton', x: 12, y: 0 },
        { id: 'c_winder', side: 'confederate', type: 'infantry', name: 'Stonewall Brigade (Winder)', leader: 'Brig. Gen. Charles Winder', x: 13, y: 0 },
      ],
    },
  ],

  characters: [
    { id: 'porter', name: 'Fitz John Porter', title: 'Brig. Gen., V Corps', side: 'union', at: { x: 13, y: 7 }, units: ['u_seymour', 'u_reynolds', 'u_meade', 'u_berdan'] },
    { id: 'mcclellan', name: 'George B. McClellan', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 13, y: 16 } },
    { id: 'butterfield', name: 'Daniel Butterfield', title: 'Brig. Gen., V Corps', side: 'union', units: ['u_butterfield'] },
    { id: 'meagher', name: 'Thomas F. Meagher', title: 'Brig. Gen., Irish Brigade', side: 'union', units: ['u_meagher'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 5, y: 3 } },
    { id: 'aphill', name: 'A. P. Hill', title: 'Maj. Gen., Light Division', side: 'confederate', units: ['c_gregg', 'c_branch', 'c_jranderson', 'c_field', 'c_archer', 'c_pender', 'c_pegram'] },
    { id: 'longstreet', name: 'James Longstreet', title: 'Maj. Gen., right wing', side: 'confederate', units: ['c_pickett', 'c_wilcox', 'c_pryor', 'c_rhanderson', 'c_washington'] },
    { id: 'dhhill', name: 'D. H. Hill', title: 'Maj. Gen., left wing', side: 'confederate', units: ['c_garland', 'c_gbanderson', 'c_rodes', 'c_bondurant'] },
    { id: 'jackson', name: 'Stonewall Jackson', title: 'Maj. Gen., Army of the Valley', side: 'confederate', units: ['c_lawton', 'c_winder', 'c_louisiana', 'c_trimble', 'c_elzey'], at: { x: 14, y: -1 } },
    { id: 'hood', name: 'John Bell Hood', title: 'Brig. Gen., Texas Brigade', side: 'confederate', units: ['c_hood'], at: { x: 7, y: -1 } },
    { id: 'sykes', name: 'George Sykes', title: 'Commanding Sykes\'s Division', side: 'union', units: ['u_warren', 'u_chapman', 'u_buchanan', 'u_weed'] },
    { id: 'slocum', name: 'Henry W. Slocum', title: 'Commanding Slocum\'s Division', side: 'union', units: ['u_taylor', 'u_newton', 'u_bartlett'] },
    { id: 'richardson', name: 'Israel B. Richardson', title: 'Commanding Richardson\'s Division', side: 'union', units: ['u_meagher', 'u_french'] },
    { id: 'whiting', name: 'W. H. C. Whiting', title: 'Commanding Whiting\'s Division', side: 'confederate', units: ['c_hood', 'c_law'] },
    { id: 'cwilcox', name: 'Cadmus M. Wilcox', title: 'Brig. Gen., Longstreet\'s 4th Brigade (Wilcox)', side: 'confederate', units: ['c_wilcox'] },
    { id: 'narrator', name: 'June 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Brig. Gen. Fitz John Porter. You command the Fifth Corps, the only Union troops north of the Chickahominy River. The rest of the army is on the other side.',
      "Hold Turkey Hill. Boatswain's Swamp is in front of you, and anybody who wades through it makes an easy target.",
      'The Confederates will not all attack at the same time. Move your reserves to where they are needed.',
      "Brig. Gen. Henry Slocum's division comes over Alexander's Bridge on turn 5, and two more brigades on turn 12. General McClellan has sixty thousand other men south of the river. He will not send them.",
      'Keep men behind your line for the evening. From turn 10 two fresh Confederate brigades will charge with the bayonet, and those they hit cannot fire back. Shoot them down before they get close.',
      'VICTORY: If you hold Turkey Hill for 14 turns, until it is dark, or break the Confederate army (reduce it below 20% strength after turn 8), then you have won.',
      "If you are feeling bold, you can also win by capturing Gaines's Mill, at the left edge of the map, with infantry.",
      'DEFEAT: If you lose Turkey Hill, or fall below 20% strength, then your corps will be driven into the river and you will lose.',
    ],
    confederate: [
      "You are General Robert E. Lee. This is your first great battle with this army, and Richmond is close enough to hear it.",
      'Take Turkey Hill, on the far side of the swamp. Maj. Gen. A. P. Hill\'s division is close to it already. Those of Maj. Gen. James Longstreet, in the bottom left, and Maj. Gen. D. H. Hill, at the top, wait until your whole army is in line.',
      "Maj. Gen. Stonewall Jackson was supposed to be here this morning. The first of his divisions, Ewell's, comes in at the top of the map on turn 5, and the rest of his men on turn 8.",
      "Bring John Bell Hood's Texans and Evander Law's brigade, who come with Jackson, up to the swamp by turn 10. For three turns they charge without stopping to shoot, and nobody can fire back at them.",
      'One brigade at a time will not do it. Hit the whole Union line at once, and then push where it bends.',
      'VICTORY: If your infantry captures Turkey Hill (which takes two or more turns), or you break the Union army (reduce it below 20% strength), then you have won.',
      "DEFEAT: If you lose Gaines's Mill, fail to win within 14 turns, or fall below 20% strength after turn 8, then you will lose.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "The hottest part of a hot day. South of the river a Union observer sits in the basket of a balloon, and counts the dust clouds of Lee's marching army." },
        { speaker: 'relee', text: 'General Hill, those people, the Union Fifth Corps, are falling back to the Chickahominy River. Take your division and follow them up.', to: 'aphill' },
        { speaker: 'aphill', text: 'My division will catch them before they can cross and burn the bridges, sir.', to: 'relee', places: ["Alexander's Bridge"] },
        { speaker: 'porter', text: "Here come the rebels. They think that we are running away. Let them get well down into Boatswain's Swamp.", to: 'butterfield', places: ["Boatswain's Swamp"] },
      ],
    },
    {
      id: 'chasseur',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'mcclellan', text: 'General Porter, I am delighted. If the enemy are retiring and you are a chasseur, pitch in.', to: 'porter' },
        { speaker: 'porter', text: 'The rebels are not retiring, sir. They are coming up the hill. Could you send me some axes, to cut trees for a barricade?', to: 'mcclellan' },
        { speaker: 'narrator', text: 'General McClellan meant that Porter should chase the enemy: a chasseur is a light infantryman, or a hunter. The axes were sent. They had no handles.' },
      ],
    },
    {
      id: 'where_is_jackson',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'aphill', text: "My division has been attacking alone, General Lee. Hundreds of my men are lying in Boatswain's Swamp, and there is nobody on my left to help them.", to: 'relee', places: ["Boatswain's Swamp"] },
        { speaker: 'relee', text: 'Where is General Jackson?' },
        { speaker: 'dhhill', text: 'On the wrong road, sir. General Jackson never tells anybody where he is going, and this time he did not tell his guide either.' },
      ],
    },
    {
      id: 'ewell_in',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'porter', text: "General Slocum's division is coming over the bridge to help us. Send one of its brigades to each place where there is a hole in our line.", places: ["Alexander's Bridge"] },
        { speaker: 'butterfield', text: 'That is three brigades, sir. I can show you more holes than that.', to: 'porter' },
      ],
    },
    {
      id: 'pickett_first',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'longstreet', text: 'I am in the very place from which the enemy would like me to attack him. General Pickett, go forward and make some noise, so that the Yankees look at you instead.', to: 'relee' },
      ],
    },
    {
      id: 'jackson_comes',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'narrator', text: 'General Stonewall Jackson, whose men have come all the way from the Shenandoah Valley, rides up at last. He is several hours late.' },
        { speaker: 'relee', text: 'Ah, General. I am very glad to see you. I had hoped to be with you before.', to: 'jackson' },
        { speaker: 'jackson', text: '...' },
        { speaker: 'relee', text: 'That fire is very heavy. Do you think your men can stand it?', to: 'jackson' },
        { speaker: 'jackson', text: 'They can stand almost anything. They can stand that.', to: 'relee' },
      ],
    },
    {
      id: 'hood_lee',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10 && !!unit(s, 'c_hood'),
      lines: [
        { speaker: 'relee', text: 'This must be done, General. Can you break his line?', to: 'hood', places: ['Turkey Hill'] },
        { speaker: 'hood', text: 'I will try.', to: 'relee' },
        { speaker: 'relee', text: 'May God be with you.', to: 'hood' },
        { speaker: 'hood', text: 'Texans, we are going straight through the Union line on that hill. Nobody fires before I say so. If we stop to shoot, we will never get there.', units: ['c_hood', 'c_law'], aside: "(On turns 10 to 12 Hood's and Law's brigades can go 1 tile farther, do 25% more damage to whoever is beside them, and get no fire back.)" },
      ],
    },
    {
      id: 'last_help',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12,
      lines: [
        { speaker: 'porter', text: 'I need help, General McClellan. Every man I have is fighting already.', to: 'mcclellan' },
        { speaker: 'mcclellan', text: 'General Magruder, with the few rebels who stayed in front of Richmond, is making a great deal of noise on my side of the river. I can spare you two brigades.', to: 'porter' },
        { speaker: 'meagher', text: 'Two will do. Take off your coats, boys!' },
      ],
    },
    {
      id: 'butterfield_flag',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && !!unit(s, 'u_butterfield') && unit(s, 'u_butterfield')!.hp <= 50,
      lines: [
        { speaker: 'narrator', text: "One of General Butterfield's regiments has fired its last cartridge. The general gets off his horse, and walks up to the man who carries its flag." },
        { speaker: 'butterfield', text: 'Give me that flag! Your ammunition is never so short that you have no bayonet. Stand here with me!' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'porter', text: "Hold the rebels off until dark. After that we cross the river by Alexander's Bridge, and burn it behind us.", places: ["Alexander's Bridge"] },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'longstreet', text: 'We are spending brigades like small change, General.', to: 'relee' },
        { speaker: 'relee', text: 'If we stop now, the Union army will be in Richmond by the end of the week.', to: 'longstreet' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Your win at Memphis makes even General McClellan a little bolder: General Caldwell's brigade is already across the river with General Porter.",
      unit: { id: 'u_caldwell', side: 'union', type: 'infantry', name: "Richardson's 1st Brigade (Caldwell)", leader: 'Brig. Gen. John Caldwell', x: 15, y: 10, order: { kind: 'defend', x: 14, y: 9, radius: 2 } },
    },
    confederate: {
      text: "Your win at Memphis lets the coast spare some men: General Ripley's brigade is fit for a second day of fighting, and marches with A. P. Hill.",
      unit: { id: 'c_ripley', side: 'confederate', type: 'infantry', name: "D. H. Hill's 5th Brigade (Ripley)", leader: 'Brig. Gen. Roswell Ripley', x: 9, y: 1, hp: 60, under: 'badly hurt at Mechanicsville yesterday' },
    },
  },

  outro: {
    union: [
      { speaker: 'porter', text: 'We held the hill, sir. With the rest of the army we could be in Richmond tomorrow.', to: 'mcclellan', places: ['Turkey Hill'] },
      { speaker: 'mcclellan', text: 'Splendid, splendid. How many rebels were there? Two hundred thousand?', to: 'porter' },
      { speaker: 'porter', text: 'There are a good many fewer now.', to: 'mcclellan' },
      { speaker: 'narrator', text: 'In the real battle, the Confederates broke through at sunset and took Turkey Hill. What was left of the Fifth Corps crossed the river in the night.' },
    ],
    confederate: [
      { speaker: 'jackson', text: 'The men who carried this position were soldiers indeed.', to: 'hood', places: ['Turkey Hill'] },
      { speaker: 'hood', text: 'There are not so many of them left to thank, sir.', to: 'jackson' },
      { speaker: 'narrator', text: 'After the real battle, General McClellan gave up Richmond that same night, and began to march away. "If I save this army now," he wired to Washington, "I owe no thanks to you."' },
    ],
  },
};
