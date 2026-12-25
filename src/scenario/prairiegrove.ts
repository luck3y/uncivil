// The Battle of Prairie Grove, December 7, 1862
//
// One tile is roughly 250 yards, and north is up. A unit is a brigade, though the brigades here were small. Hindman has got between two Union armies, which was
// the plan, and then sits down on a ridge between them, which was not. Herron comes over the Illinois River from the east with men who have marched
// more than a hundred miles in three days. Blunt is twelve miles away and has been guarding the wrong road.
//
// The Union side wants the Borden house, in the middle of the ridge. The Confederates want the ford, which is the only way home for Herron.
//
// Real: the march; that many of Herron's men fell asleep on their feet; that a good part of the Confederate cavalry wore blue coats that they had captured;
// that Shelby was captured in the morning and rescued a few minutes later; that Hindman scolded Shoup for not attacking, and then left him where he was;
// that Holmes had called General Roane "useless as a commander"; that Totten had been called away to be a witness at a court-martial; that Wickersham took a
// wrong turning, which turned out to be the best road; that Blunt's division was made up of Kansans, Cherokees, Creeks, Seminoles and others, and had Black men in it; and
// that Hindman had no ammunition for a second day. What they say here is made up.
//
// Main source: Wikipedia's "Battle of Prairie Grove", and its articles on the men.
//
// Map legend:  .=prairie and corn  ==road  f=woods  h=the ridge  ~=Illinois River  F=ford  s=fences  o=farms  t=Rhea's Mill
//              *=the two objectives: the Borden house, and the ford

import type { GameState, Scenario, Side } from '../engine/types';
import { PRAIRIE_GROVE_HISTORY } from './prairiegroveHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const hold = (x: number, y: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius });
/** Stays near here until turn `untilTurn`, as it did in the real battle, when the computer plays. */
const until = (x: number, y: number, untilTurn: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius, untilTurn });

export const PRAIRIE_GROVE: Scenario = {
  id: 'prairie-grove-1862',
  title: 'Prairie Grove',
  date: 'December 7, 1862',
  blurb:
    'In the northwest corner of Arkansas, the Confederate Maj. Gen. Thomas Hindman has marched around one half of a Union army in the dark, to destroy the other half before the two can meet. It is a very good plan, and it has worked. ' +
    'Now he is between the two, on a ridge called Prairie Grove, and has begun to wonder about that.',
  history: PRAIRIE_GROVE_HISTORY,
  terrainNames: { plain: 'Prairie', river: 'Illinois River', hill: 'Ridge', town: "Rhea's Mill", lane: 'Fence', house: 'Farm' },
  width: 22,
  height: 15,
  map: [
    '...f.....f.........~..',
    '............f...f..F..',
    '.tt...............f~.f',
    '======.............~..',
    '.....=..........o..~f.',
    '.....==============*==',
    '.f.......o...=.....~..',
    '....o...ss..o=.....~..',
    '......f...hhh*.hhf.~..',
    'f....hhh.hffh=hffh.F..',
    '...fhfffhff..=..ff.~..',
    '...ff...======f...f~f.',
    'f.......=o.f.......~..',
    '..f..f..=....f...f.~.f',
    '........=..........~..',
  ],
  labels: [
    { text: 'The Borden house', aka: ['the house', 'the ridge'], x: 13.4, y: 7.3, area: [[13, 8, 13, 8]] },
    { text: 'Illinois River', aka: ['the river'], x: 20, y: 7.5, area: [[19, 0, 19, 14, '~F*']] },
    { text: 'The ford', aka: ['the ford'], x: 20.2, y: 5.7, area: [[19, 5, 19, 5]] },
    { text: 'Fayetteville road', aka: ['the road'], x: 10.4, y: 4.6, area: [[5, 5, 21, 5]] },
    { text: "Rhea's Mill", aka: ['the mill'], x: 1.6, y: 1.5, area: [[1, 2, 2, 2]] },
    { text: 'Crawford\'s Prairie', x: 6.5, y: 2.2 },
    { text: 'The church', x: 9, y: 12.7, area: [[9, 12, 9, 12]] },
  ],
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'confederate',
  nights: [12],
  nightfall: 'It is dark, and General Hindman still has the ridge.',
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.25, confederate: 0.2 },
  objectives: [
    { id: 'borden', name: 'the Borden house', x: 13, y: 8, owner: 'confederate', capturedBy: 'union' },
    { id: 'ford', name: 'the ford', x: 19, y: 5, owner: 'union', capturedBy: 'confederate' },
  ],

  units: [
    // ---- Union: Herron's division, which has walked here from Missouri ----
    { id: 'u_orme', side: 'union', type: 'infantry', name: "Orme's Brigade", leader: 'Col. William Orme', x: 16, y: 6, hp: 81 },
    { id: 'u_bertram', side: 'union', type: 'infantry', name: "Bertram's Brigade", leader: 'Lt. Col. Henry Bertram', x: 14, y: 5, hp: 81 },
    { id: 'u_murphy', side: 'union', type: 'artillery', name: "Murphy's Missouri Battery", leader: 'Capt. David Murphy', x: 16, y: 5, hp: 91 },
    { id: 'u_foust', side: 'union', type: 'artillery', name: "Foust's Missouri Battery", leader: 'Capt. Nicholas Foust', x: 14, y: 4, hp: 89 },

    // ---- Union: Huston's division, behind it ----
    { id: 'u_jgclark', side: 'union', type: 'infantry', name: "Clark's Brigade (26th Indiana)", leader: 'Col. John G. Clark', x: 18, y: 5, hp: 76 },
    { id: 'u_dye', side: 'union', type: 'infantry', name: "Dye's Brigade (37th Illinois)", leader: 'Col. William Dye', x: 18, y: 4, hp: 79 },
    { id: 'u_mlharrison', side: 'union', type: 'cavalry', name: 'Loyal Arkansas Cavalry (Harrison)', leader: 'Col. M. La Rue Harrison', x: 18, y: 7, hp: 52 },

    // ---- Confederate: Shoup's division, on the ridge by the Borden house ----
    { id: 'c_fagan', side: 'confederate', type: 'infantry', name: "Fagan's Arkansans", leader: 'Brig. Gen. James Fagan', x: 12, y: 8, hp: 83, order: until(12, 8, 4, 1) },
    { id: 'c_mcrae', side: 'confederate', type: 'infantry', name: "McRae's Arkansans", leader: 'Brig. Gen. Dandridge McRae', x: 14, y: 9, hp: 79, order: until(14, 8, 4, 1) },
    { id: 'c_blocher', side: 'confederate', type: 'artillery', name: "Blocher's Arkansas Battery", leader: 'Capt. William Blocher', x: 13, y: 8, hp: 73, order: hold(13, 8) },
    { id: 'c_west', side: 'confederate', type: 'artillery', name: "West's Arkansas Battery", leader: 'Capt. Henry West', x: 10, y: 9, hp: 69, order: hold(10, 9, 1) },

    // ---- Confederate: Marmaduke's cavalry ----
    { id: 'c_shelby', side: 'confederate', type: 'cavalry', name: "Shelby's Missourians", leader: 'Col. Joseph Shelby', x: 16, y: 8, hp: 85, order: until(16, 8, 4, 1) },
    { id: 'c_macdonald', side: 'confederate', type: 'cavalry', name: "MacDonald's Missourians", leader: 'Col. Emmett MacDonald', x: 17, y: 9, hp: 71, order: until(17, 9, 4, 1) },
    { id: 'c_bledsoe', side: 'confederate', type: 'horse', name: "Bledsoe's Missouri Guns", leader: 'Capt. Joseph Bledsoe', x: 15, y: 9, hp: 69, order: hold(15, 9, 1) },

    // ---- Confederate: Frost's division, facing the other way in case of Blunt ----
    { id: 'c_parsons', side: 'confederate', type: 'infantry', name: "Parsons's Missourians", leader: 'Brig. Gen. Mosby Parsons', x: 8, y: 10, hp: 85, order: until(8, 10, 5, 1) },
    { id: 'c_shaver', side: 'confederate', type: 'infantry', name: "Shaver's Arkansans", leader: 'Col. Robert Shaver', x: 6, y: 10, hp: 77, order: until(6, 10, 6, 1) },
    { id: 'c_tilden', side: 'confederate', type: 'artillery', name: "Tilden's Missouri Battery", leader: 'Capt. Charles Tilden', x: 7, y: 10, hp: 73, order: hold(7, 10, 1) },
    { id: 'c_roane', side: 'confederate', type: 'infantry', name: "Roane's Texans, dismounted", leader: 'Brig. Gen. John Roane', x: 8, y: 12, hp: 65, order: until(8, 12, 6, 1) },
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ambulances of the Third Division', leader: 'Surgeons of the division', x: 18, y: 6, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Field Hospital at the Church', leader: 'Surgeons of the corps', x: 9, y: 12, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 5,
      side: 'union',
      units: [
        { id: 'u_wickersham', side: 'union', type: 'cavalry', name: "Wickersham's Cavalry", leader: 'Col. Dudley Wickersham', x: 0, y: 3, hp: 85 },
      ],
    },
    {
      turn: 6,
      side: 'union',
      units: [
        { id: 'u_weer', side: 'union', type: 'infantry', name: "Weer's Kansans", leader: 'Col. William Weer', x: 0, y: 3, hp: 87 },
        { id: 'u_cloud', side: 'union', type: 'infantry', name: "Cloud's Kansans", leader: 'Col. William Cloud', x: 0, y: 4, hp: 87 },
        { id: 'u_wattles', side: 'union', type: 'infantry', name: '1st Indian Home Guard (Wattles)', leader: 'Lt. Col. Stephen Wattles', x: 0, y: 5, hp: 74 },
        { id: 'u_rabb', side: 'union', type: 'artillery', name: "Rabb's 2nd Indiana Battery", leader: 'Capt. John Rabb', x: 0, y: 2, hp: 91 },
      ],
    },
    {
      turn: 7,
      side: 'union',
      units: [
        { id: 'u_tenney', side: 'union', type: 'artillery', name: "Tenney's Kansas Battery", leader: 'Lt. Marcus Tenney', x: 0, y: 3, hp: 89 },
      ],
    },
  ],

  characters: [
    { id: 'herron', name: 'Francis J. Herron', title: 'Brig. Gen., 2nd and 3rd Divisions', side: 'union', units: ['u_orme', 'u_bertram', 'u_murphy', 'u_foust', 'u_jgclark', 'u_dye', 'u_mlharrison'] },
    { id: 'blunt', name: 'James G. Blunt', title: 'Brig. Gen., Army of the Frontier', side: 'union', units: ['u_wickersham', 'u_weer', 'u_cloud', 'u_wattles', 'u_rabb', 'u_tenney'] },
    { id: 'hindman', name: 'Thomas C. Hindman', title: 'Maj. Gen., Trans-Mississippi Army', side: 'confederate', units: ['c_parsons', 'c_shaver', 'c_tilden', 'c_roane', 'c_mcrae', 'c_blocher', 'c_west'], at: { x: 12, y: 11 } },
    { id: 'marmaduke', name: 'John S. Marmaduke', title: 'Brig. Gen., cavalry', side: 'confederate', units: ['c_macdonald', 'c_bledsoe'] },
    { id: 'shelby', name: 'Jo Shelby', title: 'Col., Missouri cavalry brigade', side: 'confederate', units: ['c_shelby'] },
    { id: 'fagan', name: 'James F. Fagan', title: 'Brig. Gen., Arkansas brigade', side: 'confederate', units: ['c_fagan'] },
    { id: 'narrator', name: 'December 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Brig. Gen. Francis Herron. You command one half of the Union Army of the Frontier, Brig. Gen. James Blunt commands the other, and the enemy is between you.',
      "Your half is here, on the right of the map. It has marched a hundred and ten miles in three days, and only one man in two is still with it. The enemy on the ridge in front of you is stronger than he looks.",
      "General Blunt's half comes from the left, by Rhea's Mill, from turn 5. Until then keep your men alive, and use your cannon. They shoot farther than the enemy's.",
      'Do not lose the ford over the Illinois River, at the right edge of the map. It is the only road home.',
      'VICTORY: If you capture the Borden house on the ridge, or if you reduce the Confederate army below 20% of its strength, then you have won.',
      'DEFEAT: If the Confederates capture the ford, if you fail to win before night (the end of turn 12), or if your army falls below 25% of its strength once all of it has come, then you will lose.',
    ],
    confederate: [
      'You are Maj. Gen. Thomas Hindman. You command the Confederate army in Arkansas, which has bad shoes, bad food, and is exactly where you wanted it.',
      "Brig. Gen. Francis Herron's half of the Union army is in front of you, on the right, tired and alone. Brig. Gen. James Blunt's half will come from the left, from turn 5, and it will be neither.",
      'You may stay on the ridge until dark. Or you may go down, beat General Herron at the ford over the Illinois River, and be back in time for General Blunt. That was the plan.',
      "Brig. Gen. Daniel Frost's division is on the left of the map, watching for General Blunt. Move it when you dare.",
      'VICTORY: If you capture the ford, if you still hold the Borden house when night falls (the end of turn 12), or if you reduce the Union army below 25% of its strength once all of it has come, then you have won.',
      'DEFEAT: If the Union captures the Borden house, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is Sunday morning in Arkansas, and bitterly cold. General Herron of the Union army is twenty-five years old, and has brought two divisions over the mountains from Missouri in three days. They were cheered at every village. At the last one, nobody had the breath to cheer back.' },
        { speaker: 'herron', text: 'Why have my men stopped marching?' },
        { speaker: 'narrator', text: 'They have not stopped, General Herron. They have fallen asleep.' },
        { speaker: 'herron', text: 'Then fire a cannon over their heads. It will wake the Confederates on that ridge as well.' },
      ],
    },
    {
      id: 'shelby_morning',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'marmaduke', text: 'I heard that the Yankees had captured you this morning, Colonel Shelby.', to: 'shelby' },
        { speaker: 'shelby', text: 'Only for a few minutes, General Marmaduke. It was all a confusion about coats. Half of my men are in blue ones.' },
        { speaker: 'marmaduke', text: 'And how did you know your own men?' },
        { speaker: 'shelby', text: 'They were the ones with no shoes, sir.' },
      ],
    },
    {
      id: 'nerves',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2,
      lines: [
        { speaker: 'fagan', text: 'Shall we go down from the ridge and attack the Yankees, General Hindman?', to: 'hindman' },
        { speaker: 'hindman', text: 'Certainly, General Fagan! That is the whole plan! Why has nobody attacked General Herron yet?' },
        { speaker: 'fagan', text: 'You have not given the order, sir.' },
        { speaker: 'hindman', text: 'Quite right. Stay where you are, on the ridge.', aside: '(In the real battle General Shoup, too, was sent to attack, and stopped on the ridge instead.)' },
      ],
    },
    {
      id: 'orchard',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && !!unit(s, 'u_bertram'),
      lines: [
        { speaker: 'herron', text: 'Take the 20th Wisconsin and the 19th Iowa up through the orchard by the Borden house, and capture those Confederate cannon!' },
        { speaker: 'narrator', text: 'In the real battle the two regiments captured the cannon, and found the rest of the Confederate army standing behind it. Each regiment lost about half its men in a few minutes.' },
      ],
    },
    {
      id: 'blunt_hears',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'blunt', text: 'My half of the army has stood here since dawn, eight miles from Prairie Grove, waiting for the Confederates to attack us. Where are they?' },
        { speaker: 'narrator', text: 'They went around you in the night, General Blunt. They left a few hundred men behind to keep the campfires burning.' },
        { speaker: 'blunt', text: 'And what is that noise?' },
        { speaker: 'narrator', text: 'That is General Herron, whom you sent for, fighting them alone.' },
      ],
    },
    {
      id: 'wrong_turn',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'blunt', text: 'Colonel Wickersham! I told you to march to General Herron by the main road!' },
        { speaker: 'narrator', text: 'Colonel Wickersham has taken the wrong turn, and five thousand men have followed him. It is the only road to Prairie Grove that the Confederates are not watching.' },
        { speaker: 'blunt', text: 'Then I congratulate you, sir, and I shall speak to you afterward!' },
      ],
    },
    {
      id: 'blunt_comes',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'blunt', text: 'Leave the road, men! Go straight toward the sound of General Herron\'s guns!' },
        { speaker: 'herron', text: 'General Blunt! I thought that I had come to rescue you!', to: 'blunt' },
        { speaker: 'blunt', text: 'You have, General Herron! Stay there, and I shall rescue you back!' },
      ],
    },
    {
      id: 'blunt_seen',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'hindman', text: 'That is General Blunt\'s half of the Yankee army. He is early.' },
        { speaker: 'marmaduke', text: 'He is six hours late, General Hindman. We have been waiting for him since breakfast.' },
        { speaker: 'hindman', text: 'Which of our generals is over there to stop him?' },
        { speaker: 'marmaduke', text: 'General Roane, sir, about whom General Holmes once wrote a very short report.', aside: '("Useless as a commander." This is real.)' },
      ],
    },
    {
      id: 'ford_shaken',
      trigger: 'afterAction',
      when: (s) => s.objectives[1].capturePoints <= 10,
      lines: [
        { speaker: 'herron', text: 'The Confederates are capturing the ford! I am not walking home the long way! Every man to the Illinois River!' },
        { speaker: 'shelby', text: 'Hold the ford, boys! Mind the water! It is wet, and it is ours!' },
      ],
    },
    {
      id: 'borden_shaken',
      trigger: 'afterAction',
      when: (s) => s.objectives[0].capturePoints <= 10,
      lines: [
        { speaker: 'fagan', text: "The Yankees are at Mr. Borden's house!" },
        { speaker: 'hindman', text: 'Then get them away from it, before they capture the ridge!' },
      ],
    },
    {
      id: 'ammunition',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'marmaduke', text: 'We have enough cartridges for today, General Hindman.' },
        { speaker: 'hindman', text: 'And for tomorrow?' },
        { speaker: 'marmaduke', text: 'I had hoped that you would not ask about tomorrow.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'fagan', text: 'Our conscripts are leaving the battle, General Hindman.' },
        { speaker: 'hindman', text: 'In which direction?' },
        { speaker: 'fagan', text: 'Home, sir. They live here.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because Perryville was won and Kentucky is safe, General Curtis can spare more men from Missouri: the 94th Illinois has caught up with General Herron.",
      unit: { id: 'u_mcnulta', side: 'union', type: 'infantry', name: "94th Illinois (McNulta)", leader: 'Lt. Col. John McNulta', x: 17, y: 4, hp: 61 },
    },
    confederate: {
      text: "Because Perryville was won, the Union is looking the other way, and nobody missed the men at Reed's Mountain: Colonel James Monroe's Arkansas cavalry has come back to the ridge.",
      unit: { id: 'c_monroe', side: 'confederate', type: 'cavalry', name: "Monroe's Arkansans", leader: 'Col. James Monroe', x: 11, y: 10, hp: 58 },
    },
  },

  outro: {
    union: [
      { speaker: 'herron', text: 'We have beaten General Hindman! Tell the men that they may sit down!' },
      { speaker: 'blunt', text: 'They sat down as soon as it was over, General Herron. They are snoring.' },
      { speaker: 'narrator', text: 'In the real battle neither side took anything. In the night General Hindman wrapped blankets around the wheels of his guns and crept away, and northwest Arkansas belonged to the Union. General Herron became the youngest major general in the army.' },
    ],
    confederate: [
      { speaker: 'hindman', text: 'You see? I said from the beginning that we should do exactly this.' },
      { speaker: 'fagan', text: 'Which of the plans was that, sir?' },
      { speaker: 'hindman', text: 'The one that worked, General Fagan.' },
      { speaker: 'narrator', text: 'In the real battle General Hindman held the ridge until dark, and had no bread and no cartridges left for the morning. So he left in the night, and lost the campaign, and a great part of his army went home too, without asking him.' },
    ],
  },
};
