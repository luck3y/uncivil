// Battle of Shiloh (Pittsburg Landing), April 6-7, 1862
//
// One tile is very roughly 400 yards; one unit is a brigade, a battery or a
// cavalry regiment, and only some of the brigades present are shown. Turns 1-10
// are the first day and 11-14 the second. North is up: the Union army has its
// back to the Tennessee River and Pittsburg Landing, with Snake and Owl Creeks
// guarding its right, and the Confederates come up the roads from Corinth.
//
// Dialog is dramatized. Johnston, W. H. L. Wallace and Prentiss are lost to
// their armies at about the times they really were.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=creek  w=Tennessee River
//              F=ford  B=bridge  s=sunken road  o=farmhouse  t=church  *=landing

import { tents } from './scenery';
import type { GameState, Scenario, Side } from '../engine/types';
import { SHILOH_HISTORY } from './shilohHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const SHILOH: Scenario = {
  id: 'shiloh-1862',
  title: 'Shiloh',
  date: 'April 6-7, 1862',
  dryWoods: true, // the woods really caught fire here, among the wounded
  blurb:
    "Maj. Gen. Ulysses S. Grant's Union army is camped at Pittsburg Landing in Tennessee, waiting for Maj. Gen. Don Carlos Buell's army to join it. At dawn on a Sunday, General Albert Sidney Johnston's " +
    'Confederates come out of the woods in a surprise attack. They have one day to drive Grant into the river before fresh Union troops arrive.',
  history: SHILOH_HISTORY,
  terrainNames: { river: 'Creek', water: 'Tennessee River', town: 'Shiloh Church', objective: 'Pittsburg Landing' },
  // the bluffs over the Tennessee, on both sides of the landing
  cliffs: [{ kind: 'clay', area: [17, 0, 17, 0] }, { kind: 'clay', area: [17, 5, 18, 14] }],
  width: 22,
  height: 15,
  map: [
    'ff..f..f...=..f...wwww',
    'f.~~~~~~~~~B~~~~~~wwww',
    '.~f..h.f.f.=.....*wwww',
    '~..f..f....=======wwww',
    '.f..f..f..==h.=F~Fwwww',
    'f....h..f==.ff=.f.wwww',
    'ff..f...==f.ff=f..wwww',
    '..f..f.==.ssss=.f.wwww',
    'ff..f.==f.=ff.=o.fwwww',
    '.hh..=t.ff=..f=.f..www',
    'f.f.==f..f=.f.=f.h.www',
    '.f..=.ff..=..f=..f.www',
    'f..==.f.f.=.f.=.f..www',
    '..f=..f..f=f..=f...www',
    '.ff=.f..f.=..f=..f.www',
  ],
  labels: [
    { text: 'Snake Creek', x: 6, y: 1.2, area: [[2, 1, 17, 1]] },
    { text: 'Owl Creek', x: 1, y: 3.4, area: [[0, 2, 1, 3, '~']] },
    { text: 'Pittsburg Landing', aka: ['the landing'], x: 16.2, y: 2, area: [[17, 2, 17, 2]] },
    { text: 'Dill Branch', x: 16, y: 4.2, area: [[15, 4, 17, 4]] },
    { text: 'Jones Field', x: 6, y: 5, area: [[5, 4, 7, 6, '.']] },
    { text: "Hornet's Nest", x: 11.5, y: 7, area: [[10, 7, 13, 7]] },
    { text: 'Peach Orchard', aka: ['peach orchard'], x: 15, y: 8 },
    { text: 'Shiloh Church', x: 6, y: 9 },
    { text: 'Fraley Field', x: 5, y: 13, area: [[4, 12, 5, 14, '.']] },
    { text: 'to Corinth', x: 3, y: 14.2, area: [[3, 14, 3, 14]] },
    { text: "to Crump's Landing", x: 11, y: 0.3, area: [[11, 0, 11, 0]] },
    { text: 'Tennessee River', x: 20, y: 7, area: [[18, 0, 21, 14, 'w']] },
  ],
  // the camps of Grant's army, from the church to the landing; just where each tent stood is a guess
  scenery: tents([3, 6], [4, 9], [7, 9], [7, 6], [8, 10], [11, 10], [11, 9], [15, 5], [13, 4], [12, 2], [10, 3], [15, 2]),
  firstSide: 'confederate',
  turnLimit: 14,
  turnLimitWinner: 'union',
  // The Confederates start below full strength: three days of mud and empty haversacks.
  routThreshold: { union: 0.2, confederate: 0.2 },
  objectives: [{ id: 'landing', name: 'Pittsburg Landing', x: 17, y: 2, owner: 'union', capturedBy: 'confederate' }],

  under: { confederate: 'three days in the mud, with little to eat' },
  units: [
    // ---- Union: the forward camps ----
    { id: 'u_mcdowell', side: 'union', type: 'infantry', name: '1st Brigade (McDowell)', leader: 'Col. John McDowell', x: 3, y: 6, order: { kind: 'defend', x: 5, y: 6, radius: 2, untilTurn: 11 } },
    { id: 'u_buckland', side: 'union', type: 'infantry', name: '4th Brigade (Buckland)', leader: 'Col. Ralph Buckland', x: 4, y: 9, order: { kind: 'hold', radius: 2, untilTurn: 11 } },
    { id: 'u_hildebrand', side: 'union', type: 'infantry', name: '3rd Brigade (Hildebrand)', leader: 'Col. Jesse Hildebrand', x: 6, y: 9, order: { kind: 'hold', radius: 1, untilTurn: 11 } },
    { id: 'u_barrett', side: 'union', type: 'artillery', name: "Barrett's Battery", leader: 'Capt. Samuel Barrett', x: 7, y: 8, order: { kind: 'defend', x: 8, y: 6, radius: 2, untilTurn: 11 } },
    { id: 'u_peabody', side: 'union', type: 'infantry', name: '1st Brigade (Peabody)', leader: 'Col. Everett Peabody', x: 9, y: 10, order: { kind: 'defend', x: 11, y: 7, radius: 1, untilTurn: 11 } },
    { id: 'u_miller', side: 'union', type: 'infantry', name: '2nd Brigade (Miller)', leader: 'Col. Madison Miller', x: 11, y: 10, order: { kind: 'defend', x: 12, y: 7, radius: 1, untilTurn: 11 } },
    { id: 'u_hickenlooper', side: 'union', type: 'artillery', name: "Hickenlooper's Battery", leader: 'Capt. Andrew Hickenlooper', x: 10, y: 9, order: { kind: 'defend', x: 11, y: 6, radius: 1, untilTurn: 11 } },
    { id: 'u_stuart', side: 'union', type: 'infantry', name: '2nd Brigade (Stuart)', leader: 'Col. David Stuart', x: 17, y: 10, order: { kind: 'hold', radius: 1, untilTurn: 11 } },
    // ---- Union: the rear camps ----
    { id: 'u_raith', side: 'union', type: 'infantry', name: '3rd Brigade (Raith)', leader: 'Col. Julius Raith', x: 8, y: 8, order: { kind: 'defend', x: 7, y: 8, radius: 2, untilTurn: 11 } },
    { id: 'u_marsh', side: 'union', type: 'infantry', name: '2nd Brigade (Marsh)', leader: 'Col. C. Carroll Marsh', x: 8, y: 6, order: { kind: 'defend', x: 8, y: 7, radius: 2, untilTurn: 11 } },
    { id: 'u_williams', side: 'union', type: 'infantry', name: '1st Brigade (Williams)', leader: 'Col. Nelson Williams', x: 15, y: 5, order: { kind: 'defend', x: 14, y: 8, radius: 1, untilTurn: 11 } },
    { id: 'u_lauman', side: 'union', type: 'infantry', name: '3rd Brigade (Lauman)', leader: 'Brig. Gen. Jacob Lauman', x: 13, y: 5, order: { kind: 'defend', x: 13, y: 7, radius: 1, untilTurn: 11 } },
    { id: 'u_tuttle', side: 'union', type: 'infantry', name: '1st Brigade (Tuttle)', leader: 'Col. James Tuttle', x: 12, y: 3, order: { kind: 'defend', x: 10, y: 7, radius: 1, untilTurn: 11 } },
    { id: 'u_sweeny', side: 'union', type: 'infantry', name: '3rd Brigade (Sweeny)', leader: 'Col. Thomas Sweeny', x: 10, y: 3, order: { kind: 'defend', x: 9, y: 7, radius: 1, untilTurn: 11 } },
    { id: 'u_mcarthur', side: 'union', type: 'infantry', name: '2nd Brigade (McArthur)', leader: 'Brig. Gen. John McArthur', x: 15, y: 3, order: { kind: 'defend', x: 16, y: 7, radius: 1, untilTurn: 11 } },
    { id: 'u_webster', side: 'union', type: 'artillery', name: 'Siege Guns (Webster)', leader: 'Col. Joseph Webster', x: 15, y: 2, order: { kind: 'hold', radius: 1 } },
    { id: 'u_dickey', side: 'union', type: 'cavalry', name: '4th Illinois Cavalry', leader: 'Col. T. Lyle Dickey', x: 10, y: 2, hp: 70, under: 'a single regiment', order: { kind: 'defend', x: 12, y: 4, radius: 2, untilTurn: 11 } },

    // ---- Confederate: Hardee's line, then Bragg's behind it ----
    { id: 'c_cleburne', side: 'confederate', type: 'infantry', name: '2nd Brigade (Cleburne)', leader: 'Brig. Gen. Patrick Cleburne', x: 5, y: 12, hp: 90 },
    { id: 'c_wood', side: 'confederate', type: 'infantry', name: '3rd Brigade (Wood)', leader: 'Brig. Gen. S. A. M. Wood', x: 7, y: 12, hp: 90 },
    { id: 'c_shaver', side: 'confederate', type: 'infantry', name: '1st Brigade (Shaver)', leader: 'Col. R. G. Shaver', x: 9, y: 12, hp: 90 },
    { id: 'c_gladden', side: 'confederate', type: 'infantry', name: '1st Brigade (Gladden)', leader: 'Brig. Gen. Adley Gladden', x: 11, y: 12, hp: 90 },
    { id: 'c_chalmers', side: 'confederate', type: 'infantry', name: '2nd Brigade (Chalmers)', leader: 'Brig. Gen. James Chalmers', x: 13, y: 12, hp: 90 },
    { id: 'c_jackson', side: 'confederate', type: 'infantry', name: '3rd Brigade (Jackson)', leader: 'Brig. Gen. John K. Jackson', x: 13, y: 13, hp: 90 },
    { id: 'c_anderson', side: 'confederate', type: 'infantry', name: '2nd Brigade (Anderson)', leader: 'Brig. Gen. Patton Anderson', x: 6, y: 13, hp: 90 },
    { id: 'c_gibson', side: 'confederate', type: 'infantry', name: '1st Brigade (Gibson)', leader: 'Col. Randall Gibson', x: 9, y: 13, hp: 90 },
    { id: 'c_pond', side: 'confederate', type: 'infantry', name: '3rd Brigade (Pond)', leader: 'Col. Preston Pond', x: 2, y: 12, hp: 90 },
    { id: 'c_hodgson', side: 'confederate', type: 'artillery', name: 'Washington Artillery', leader: 'Capt. Irving Hodgson', x: 4, y: 13, hp: 90 },
    { id: 'c_swett', side: 'confederate', type: 'artillery', name: "Swett's Battery", leader: 'Capt. Charles Swett', x: 8, y: 13, hp: 90 },
    { id: 'c_robertson', side: 'confederate', type: 'artillery', name: "Robertson's Battery", leader: 'Capt. Felix Robertson', x: 12, y: 13, hp: 90 },
    { id: 'c_forrest', side: 'confederate', type: 'cavalry', name: "Forrest's Cavalry", leader: 'Col. Nathan Bedford Forrest', x: 16, y: 13, hp: 80, order: { kind: 'defend', x: 15, y: 11, radius: 3, untilTurn: 4 } },
    { id: 'u_birge', side: 'union', type: 'sharpshooter', name: 'Birge\'s Western Sharpshooters', leader: 'Lt. Col. Benjamin Compton', x: 13, y: 4, hp: 60 },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Army Medical Corps', leader: 'Surg. David Yandell', x: 9, y: 14, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 2, side: 'confederate',
      units: [
        { id: 'c_russell', side: 'confederate', type: 'infantry', name: '1st Brigade (Russell)', leader: 'Col. Robert Russell', x: 4, y: 14, hp: 90 },
        { id: 'c_stewart', side: 'confederate', type: 'infantry', name: '2nd Brigade (Stewart)', leader: 'Brig. Gen. A. P. Stewart', x: 7, y: 14, hp: 90 },
        { id: 'c_stephens', side: 'confederate', type: 'infantry', name: '2nd Brigade (Stephens)', leader: 'Col. William Stephens', x: 10, y: 14, hp: 90 },
      ],
    },
    {
      turn: 3, side: 'confederate',
      units: [
        { id: 'c_trabue', side: 'confederate', type: 'infantry', name: '1st Brigade (Trabue)', leader: 'Col. Robert Trabue', x: 3, y: 14, hp: 90 },
        { id: 'c_bowen', side: 'confederate', type: 'infantry', name: '2nd Brigade (Bowen)', leader: 'Brig. Gen. John Bowen', x: 12, y: 14, hp: 90 },
        { id: 'c_statham', side: 'confederate', type: 'infantry', name: '3rd Brigade (Statham)', leader: 'Col. Winfield Statham', x: 14, y: 14, hp: 90 },
      ],
    },
    // the timberclads that shelled the Confederate right from the river as the first day ended
    { turn: 9, side: 'union', units: [{ id: 'u_gwin', side: 'union', type: 'gunboat', name: 'Gunboats Tyler and Lexington', leader: 'Lt. William Gwin', x: 20, y: 9, hp: 80 }] },
    { turn: 10, side: 'union', units: [{ id: 'u_ammen', side: 'union', type: 'infantry', name: '10th Brigade (Ammen)', leader: 'Col. Jacob Ammen', x: 17, y: 3 }] },
    {
      turn: 11, side: 'union',
      units: [
        { id: 'u_hazen', side: 'union', type: 'infantry', name: '19th Brigade (Hazen)', leader: 'Col. William Hazen', x: 16, y: 3 },
        { id: 'u_wsmith', side: 'union', type: 'infantry', name: '14th Brigade (W. S. Smith)', leader: 'Col. William Sooy Smith', x: 16, y: 2 },
        { id: 'u_boyle', side: 'union', type: 'infantry', name: '11th Brigade (Boyle)', leader: 'Brig. Gen. Jeremiah Boyle', x: 17, y: 3 },
        { id: 'u_rousseau', side: 'union', type: 'infantry', name: '4th Brigade (Rousseau)', leader: 'Brig. Gen. Lovell Rousseau', x: 14, y: 2 },
        { id: 'u_msmith', side: 'union', type: 'infantry', name: '1st Brigade (M. L. Smith)', leader: 'Col. Morgan L. Smith', x: 11, y: 1 },
        { id: 'u_thayer', side: 'union', type: 'infantry', name: '2nd Brigade (Thayer)', leader: 'Col. John Thayer', x: 11, y: 0 },
      ],
    },
    { turn: 10, side: 'union', units: [{ id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Field Hospital', leader: 'Surg. Bernard Irwin', x: 16, y: 3, order: { kind: 'hold', radius: 2 } }] },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Maj. Gen., Army of the Tennessee', side: 'union', at: { x: 19, y: 2 } },
    { id: 'sherman', name: 'William T. Sherman', title: 'Brig. Gen., 5th Division', side: 'union', units: ['u_mcdowell', 'u_buckland', 'u_hildebrand', 'u_barrett', 'u_stuart'] },
    { id: 'prentiss', name: 'Benjamin Prentiss', title: 'Brig. Gen., 6th Division', side: 'union', units: ['u_peabody', 'u_miller', 'u_hickenlooper'] },
    { id: 'hurlbut', name: 'Stephen Hurlbut', title: 'Brig. Gen., 4th Division', side: 'union', units: ['u_williams', 'u_lauman'] },
    { id: 'whlwallace', name: 'W. H. L. Wallace', title: 'Brig. Gen., 2nd Division', side: 'union', units: ['u_tuttle', 'u_sweeny', 'u_mcarthur'] },
    { id: 'lewwallace', name: 'Lew Wallace', title: 'Maj. Gen., 3rd Division', side: 'union', units: ['u_msmith', 'u_thayer'] },
    { id: 'buell', name: 'Don Carlos Buell', title: 'Maj. Gen., Army of the Ohio', side: 'union', units: ['u_ammen', 'u_hazen', 'u_wsmith', 'u_boyle', 'u_rousseau'] },
    { id: 'peabody', name: 'Everett Peabody', title: 'Col., 1st Brigade, 6th Division', side: 'union', units: ['u_peabody'] },
    { id: 'webster', name: 'Joseph Webster', title: "Col., Grant's chief of staff", side: 'union', units: ['u_webster'] },
    { id: 'asjohnston', name: 'Albert Sidney Johnston', title: 'Gen., Army of Mississippi', side: 'confederate', at: { x: 12, y: 13 } },
    { id: 'beauregard', name: 'P. G. T. Beauregard', title: 'Gen., second in command', side: 'confederate', at: { x: 3, y: 13 } },
    { id: 'hardee', name: 'William Hardee', title: 'Maj. Gen., Third Corps', side: 'confederate', units: ['c_cleburne', 'c_wood', 'c_shaver'] },
    { id: 'bragg', name: 'Braxton Bragg', title: 'Maj. Gen., Second Corps', side: 'confederate', units: ['c_gladden', 'c_chalmers', 'c_jackson', 'c_anderson', 'c_gibson', 'c_pond'] },
    { id: 'polk', name: 'Leonidas Polk', title: 'Maj. Gen., First Corps', side: 'confederate', units: ['c_russell', 'c_stewart', 'c_stephens'] },
    { id: 'breckinridge', name: 'John C. Breckinridge', title: 'Brig. Gen., Reserve Corps', side: 'confederate', units: ['c_trabue', 'c_bowen', 'c_statham'] },
    { id: 'ruggles', name: 'Daniel Ruggles', title: 'Brig. Gen., division commander', side: 'confederate', units: ['c_hodgson', 'c_swett', 'c_robertson'] },
    { id: 'cleburne', name: 'Patrick Cleburne', title: 'Brig. Gen., 2nd Brigade, Third Corps', side: 'confederate', units: ['c_cleburne'] },
    { id: 'forrest', name: 'Nathan Bedford Forrest', title: 'Col., cavalry', side: 'confederate', units: ['c_forrest'] },
    { id: 'crittenden', name: 'Thomas L. Crittenden', title: 'Commanding 5th Division', side: 'union', units: ['u_boyle', 'u_wsmith'] },
    { id: 'narrator', name: 'April 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Ulysses S. Grant, and you command the Union army. It is camped between two creeks, with its back to the Tennessee River on the right of the map.",
      'The Confederates attack from the bottom of the map. They outnumber the men you have there, and your camps are scattered. Fall back slowly toward Pittsburg Landing, in the top right, and make them pay for every tile.',
      "The sunken road at the Hornet's Nest, in the middle of the map, is the strongest position on the field. Get the men of Brig. Gens. Benjamin Prentiss and W. H. L. Wallace into it.",
      'VICTORY: If you still hold Pittsburg Landing after 14 turns, or if you reduce the Confederate army below 20% of its strength, then you have won.',
      'DEFEAT: If you lose Pittsburg Landing, or if your army falls below 20% of its strength, then it will be driven into the river and you will lose.',
      "The first of Maj. Gen. Don Carlos Buell's men arrive on turn 10, and six more brigades under Buell and Maj. Gen. Lew Wallace on turn 11. Then it is your turn to attack.",
    ],
    confederate: [
      "You are General Albert Sidney Johnston, and you command the Confederate army at the bottom of the map. Maj. Gen. Ulysses S. Grant's Union army is camped above you and does not expect you.",
      'Strike hard and keep moving. Every hour you spend on one position is an hour for the rest of Grant\'s men to form up.',
      'The sunken road at the Hornet\'s Nest, in the middle of the map, is a natural trench. Use your cannon on it, or go around it.',
      'VICTORY: If you capture Pittsburg Landing, in the top right, with infantry (it takes two or more turns), or if you reduce the Union army below 20% of its strength, then you have won.',
      'DEFEAT: If you fail to win within 14 turns, or if your army falls below 20% of its strength, then you will have to retreat and you will lose.',
      "The men of Maj. Gen. Leonidas Polk and Brig. Gen. John C. Breckinridge come up behind you on turns 2 and 3. Fresh Union troops reach the field on turns 10 and 11.",
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Sunday, April 6, 1862. Before dawn, a Union patrol walks into Confederate pickets in a farm field south of Shiloh Church. The firing spreads.' },
        { speaker: 'beauregard', text: 'We planned to attack yesterday, General Johnston, and our men have made noise enough to wake the dead. The Yankees must know that we are here. We should march back to Corinth, in Mississippi.' },
        { speaker: 'asjohnston', text: "We'll attack. I mean to turn their left, cut them off from the river, and drive them into the creeks.", places: ['Snake Creek', 'Owl Creek'] },
        { speaker: 'peabody', text: "That's no picket fight. Sound the long roll! Get the men out of their tents and into line!", to: '' },
        { speaker: 'sherman', text: "I've said for days there was nothing out there but cavalry. I was wrong. Form on the church!", to: '', places: ['Shiloh Church'] },
      ],
    },
    {
      id: 'grant_arrives',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'grant', text: 'I heard the guns at breakfast, at my headquarters nine miles down the river, and came by steamboat. What have we got left to fight with?' },
        { speaker: 'whlwallace', text: 'My division is coming up from its camps by the landing, General Grant. There is an old sunken road in the woods. It makes a fair trench.', places: ["Hornet's Nest"] },
        { speaker: 'grant', text: 'Then hold that road, General. Lew Wallace\'s division is five miles away at Crump\'s Landing, and General Buell\'s army is on its way to join us. We only have to last the day.' },
      ],
    },
    {
      id: 'polk_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2,
      lines: [
        { speaker: 'polk', text: 'My First Corps is coming up behind you, General Hardee. The roads are narrow and the brigades are tangled, but we are here.' },
        { speaker: 'hardee', text: 'Put your brigades in wherever my line is thin, General Polk. There is no time to sort them out.' },
      ],
    },
    {
      id: 'reserve_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3,
      lines: [
        { speaker: 'breckinridge', text: 'The Reserve Corps is up, General Johnston: men from Kentucky, Missouri, Tennessee and Mississippi. Where do you want us?' },
        { speaker: 'asjohnston', text: 'Attack through the Peach Orchard, General Breckinridge, and then up along the river to Pittsburg Landing. That is where we win this battle.', places: ['Peach Orchard'] },
      ],
    },
    {
      id: 'hornets',
      trigger: 'afterAction',
      when: (s, ctx) => ctx?.kind === 'attack' && ctx.unit?.side === 'confederate' && !!ctx.target && s.terrain[ctx.target.y][ctx.target.x] === 'lane',
      lines: (s) => [
        { speaker: 'narrator', text: 'The musket balls come through the thickets so fast that the men say it sounds like a nest of hornets. The name will stick.' },
        unit(s, 'u_peabody') || unit(s, 'u_miller')
          ? { speaker: 'prentiss', text: "General Grant says to hold this road at all hazards. So that's what we'll do.", places: ["Hornet's Nest"] }
          : { speaker: 'whlwallace', text: "The Confederates have to cross an open field to get to this road. Let them come.", places: ["Hornet's Nest"] },
        { speaker: 'bragg', text: 'Attack the sunken road again. The Yankees in it will break.' },
      ],
    },
    {
      id: 'johnston_falls',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'asjohnston', text: "I'll lead this one myself. Men, they are stubborn. We must use the bayonet!" },
        { speaker: 'narrator', text: 'About 2:30 PM, near the Peach Orchard, General Johnston is hit behind the knee. He has sent his surgeon away to help wounded men. He bleeds to death within minutes.' },
        { speaker: 'beauregard', text: 'Then I command this army now. Do not tell the men that General Johnston is dead. Keep attacking, and capture Pittsburg Landing.' },
      ],
    },
    {
      id: 'ruggles_guns',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9 && side(s, 'confederate').some((u) => u.type === 'artillery' || u.type === 'horse'),
      lines: [
        { speaker: 'ruggles', text: "Infantry alone won't drive the Yankees out of the Hornet's Nest. Bring me every cannon you can find, and fire them all at it. Fifty, if there are fifty.", places: ["Hornet's Nest"] },
        { speaker: 'webster', text: 'General Grant, I have put our big siege guns in line above Pittsburg Landing. If the Confederates get this far, they get all of it at once.', to: 'grant' },
      ],
    },
    {
      id: 'buell',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && !!unit(s, 'u_ammen'),
      lines: [
        { speaker: 'buell', text: 'Nelson\'s men are coming off the boats, through a crowd of runaways under the bluff. My army has come in time, but yours looks beaten, General Grant.', places: ['Pittsburg Landing'] },
        { speaker: 'grant', text: 'It has been a hard day, General Buell. Put General Nelson\'s men behind the Dill Branch, below the landing. We attack in the morning.', places: ['Dill Branch'] },
      ],
    },
    {
      id: 'forrest_warning',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 11 && !!unit(s, 'c_forrest'),
      lines: [
        { speaker: 'forrest', text: "General Hardee, my scouts watched Pittsburg Landing all night. The Yankees are ferrying over thousands of fresh men. We must attack them now, or get off this field." },
        { speaker: 'hardee', text: 'Only General Beauregard can order that, Colonel Forrest. Go and tell him.' },
        { speaker: 'narrator', text: 'In the real battle, Colonel Forrest looked for General Beauregard in the dark and the rain and never found him. His warning went no further.' },
      ],
    },
    {
      id: 'day_two',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11,
      lines: [
        { speaker: 'narrator', text: 'Monday, April 7. It has rained all night on the living and the wounded. In the gray light, the Union line starts forward.' },
        { speaker: 'lewwallace', text: 'The Third Division is here from Crump\'s Landing, General Grant. We took the wrong road yesterday, and missed the whole day\'s fighting. Today we make up for it.' },
        { speaker: 'grant', text: 'Whichever side attacks first today will win it. Go and take back our camps.' },
      ],
    },
    {
      id: 'landing',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [
        { speaker: 'bragg', text: "We are capturing Pittsburg Landing! Hold it one more turn, and Grant's army has nowhere to go but the river!", places: ['Pittsburg Landing'] },
        { speaker: 'grant', text: 'Every man who can stand, to Pittsburg Landing! Drive them off it, now!' },
      ],
    },
    {
      id: 'beauregard_doubts',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 13,
      lines: [
        { speaker: 'beauregard', text: 'We are like a lump of sugar soaked with water: still whole, but ready to fall apart. How long can we go on?' },
        { speaker: 'bragg', text: 'Not long, General Beauregard. The men have fought for two days on almost nothing to eat.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'union') < 0.5,
      lines: [
        { speaker: 'hurlbut', text: 'Half my division is gone, General Grant, and there are thousands of our men hiding under the river bank who will not come out and fight.', places: ['Pittsburg Landing'] },
        { speaker: 'grant', text: "Then we fight with the half that is here, General Hurlbut." },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'confederate') < 0.45,
      lines: [
        { speaker: 'breckinridge', text: 'My brigades are down to the size of regiments, General Beauregard. We can cover a retreat to Corinth, but not much more.' },
        { speaker: 'beauregard', text: 'Hold the line a little longer, General Breckinridge. The army must come off in good order, if it has to.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because Island No. 10 has fallen, nobody has to watch the Mississippi, and General Halleck sends General Grant every regiment he can find: Colonel James Veatch's brigade joins General Hurlbut near Pittsburg Landing.",
      unit: { id: 'u_veatch', side: 'union', type: 'infantry', name: '2nd Brigade (Veatch)', leader: 'Col. James Veatch', x: 12, y: 5, order: { kind: 'defend', x: 8, y: 6, radius: 2, untilTurn: 11 } },
    },
    confederate: {
      text: "Because Island No. 10 still holds, the guns and rifles meant for the river can go to Corinth: General Bushrod Johnson's brigade is armed in time to march with the first wave.",
      unit: { id: 'c_bjohnson', side: 'confederate', type: 'infantry', name: '1st Brigade (B. Johnson)', leader: 'Brig. Gen. Bushrod Johnson', x: 4, y: 12, hp: 90 },
    },
  },

  outro: {
    union: [
      { speaker: 'grant', text: 'The field is ours, and so are our camps. But I have given up any idea of saving the Union except by complete conquest.' },
      { speaker: 'beauregard', text: 'The army goes back to Corinth. General Breckinridge will hold the road behind us.' },
      { speaker: 'narrator', text: 'This is how the real battle ended. Nearly 24,000 men were killed, wounded or missing in two days, making it the bloodiest battle America had seen. Nobody expected a short war any longer.' },
    ],
    confederate: [
      { speaker: 'beauregard', text: "General Grant's army is beaten, and it has its back to the river. Tennessee is open to us again." },
      { speaker: 'grant', text: 'Get as many men as the boats will hold across the river. General Buell will have to finish this.' },
      { speaker: 'narrator', text: 'In the real battle, General Grant held Pittsburg Landing on the first day. General Buell\'s army crossed the river that night, and on the second day the two of them drove the Confederates back to Corinth.' },
    ],
  },
};
