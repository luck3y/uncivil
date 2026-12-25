// Second Battle of Corinth, October 3-4, 1862
//
// One tile is very roughly 300 yards. North is up. Two railroads cross in the middle of a small
// town, and that is why everybody wants it. The old trenches in the north and west were dug by the
// Confederates in the spring, to keep the Union army out. Now it is in them, and there are far more
// trenches than men. The batteries close to the town are new.
//
// The first day is turns 1 to 7, and the second turns 8 to 14.
//
// Dialog is made up, apart from these: what Rosecrans says at Battery Robinett at the end, and "We've
// got them where we want them", which he is reported to have said on the first night. Van Dorn's "one hour
// more of daylight" is from his report, shortened. Hackleman's last words are as they were reported. That Price would rather have had the eagle than a
// brigade is an old story, and nobody knows where it comes from. The eagle was real: Old Abe of the 8th
// Wisconsin, in Mower's brigade. A bullet cut his cord here, and another clipped a wing.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=College Hill
//              W=trench or battery  o=house  t=town  *=the railroad crossing

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { CORINTH_HISTORY } from './corinthHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

// Van Dorn stopped at sunset, and began again late in the morning. Lovell, on the right, hardly began again at all.
const NIGHT: AIOrder = { kind: 'attack', halt: { from: 6, until: 8 } };
const LOVELL: AIOrder = { kind: 'attack', halt: { from: 6, until: 10 } };

export const CORINTH: Scenario = {
  id: 'corinth-1862',
  title: 'Corinth',
  date: 'October 3-4, 1862',
  blurb:
    'Two railroads cross at Corinth, Mississippi, and whoever holds the crossing holds the state. The Confederates dug miles of trenches here in the spring, and then left. ' +
    'Now the Confederate Maj. Gen. Earl Van Dorn wants the town back, and he has to begin by storming his own army\'s trenches. Maj. Gen. William Rosecrans, who holds it for the Union, has 23,000 men, some new forts, and an eagle.',
  history: CORINTH_HISTORY,
  terrainNames: { rail: 'Railroad', fort: 'Earthworks', hill: 'College Hill', road: 'Road', town: 'Corinth', objective: 'Railroad crossing' },
  width: 22,
  height: 15,
  map: [
    '..f...f..f...#..f=.f..',
    '====f..f.WWW.#.WW=W..f',
    '.f.===.WW.f..#f..=..f.',
    '###..===W.f..#..f=.f..',
    'f.###.W==.f..#..==f..f',
    '..f.###f==...#f.=..f..',
    '.f..WW##f===.#WW=.f..f',
    'f..Wf..###W=W#.==..f..',
    '.f...f..h##==#==.f..f.',
    '..f.f..f.W#.t#to.f...f',
    'f....f....###*########',
    '.f.f...fWhh.t#t..f..f.',
    '..f..f..hhW..#.f...f..',
    '=============#f...f..f',
    'f..f..f..f..f#..f..f..',
  ],
  labels: [
    { text: 'Corinth', aka: ['the town', 'the crossing'], x: 13, y: 10.6, area: [[12, 9, 14, 11, 't*']] },
    { text: 'Battery Robinett', aka: ['Robinett'], x: 10, y: 6.6, area: [[10, 7, 10, 7]] },
    { text: 'Battery Williams', x: 8.4, y: 9.5, area: [[9, 9, 9, 9]] },
    { text: 'Battery Powell', x: 15, y: 5.6, area: [[14, 6, 15, 6]] },
    { text: 'College Hill', x: 8.5, y: 12.4, area: [[8, 11, 10, 12, 'hW']] },
    { text: 'Old Confederate trenches', aka: ['the old trenches', 'those trenches'], x: 9.5, y: 0.8, area: [[6, 1, 11, 4, 'W'], [3, 6, 5, 7, 'W'], [15, 1, 18, 1, 'W']] },
    { text: 'Chewalla Road', x: 3.5, y: 2.6, area: [[0, 1, 5, 3, '=']] },
    { text: 'Purdy Road', x: 18, y: 3.3, area: [[16, 0, 17, 7, '=']] },
    { text: 'Memphis & Charleston R.R.', aka: ['the railroad'], x: 3, y: 4.6, area: [[0, 3, 12, 10, '#']] },
    { text: 'Mobile & Ohio R.R.', x: 13, y: 3, area: [[13, 0, 13, 14, '#']] },
    { text: 'Kossuth Road', x: 4, y: 13.5, area: [[0, 13, 12, 13]] },
  ],
  firstSide: 'confederate',
  turnLimit: 14,
  turnLimitWinner: 'union',
  routThreshold: { union: 0.15, confederate: 0.2 },
  objectives: [{ id: 'corinth', name: 'Corinth', x: 13, y: 10, owner: 'union', capturedBy: 'confederate' }],

  units: [
    // ---- Union: McKean's division, on the left ----
    { id: 'u_oliver', side: 'union', type: 'infantry', name: "McKean's 2nd Brigade (Oliver)", leader: 'Col. John Oliver', x: 4, y: 6, hp: 83, order: { kind: 'hold', radius: 1 } },
    { id: 'u_mcarthur', side: 'union', type: 'infantry', name: "McKean's 1st Brigade (McArthur)", leader: 'Brig. Gen. John McArthur', x: 5, y: 6, hp: 94, order: { kind: 'defend', x: 8, y: 8, radius: 1 } },
    { id: 'u_crocker', side: 'union', type: 'infantry', name: "McKean's Iowa Brigade (Crocker)", leader: 'Col. Marcellus Crocker', x: 8, y: 10, order: { kind: 'defend', x: 9, y: 9, radius: 1 } },
    { id: 'u_hickenlooper', side: 'union', type: 'artillery', name: "McKean's Guns (Hickenlooper)", leader: 'Capt. Andrew Hickenlooper', x: 6, y: 7, order: { kind: 'defend', x: 8, y: 11, radius: 1 } },
    // ---- Union: Davies's division, in the center ----
    { id: 'u_baldwin', side: 'union', type: 'infantry', name: "Davies's 3rd Brigade (Baldwin)", leader: 'Col. Silas Baldwin', x: 7, y: 2, hp: 78, order: { kind: 'defend', x: 11, y: 6, radius: 1 } },
    { id: 'u_hackleman', side: 'union', type: 'infantry', name: "Davies's 1st Brigade (Hackleman)", leader: 'Brig. Gen. Pleasant Hackleman', x: 8, y: 3, hp: 88, order: { kind: 'hold', radius: 1 } },
    { id: 'u_oglesby', side: 'union', type: 'infantry', name: "Davies's 2nd Brigade (Oglesby)", leader: 'Brig. Gen. Richard Oglesby', x: 10, y: 1, hp: 88, order: { kind: 'defend', x: 14, y: 6, radius: 1 } },
    { id: 'u_burke', side: 'union', type: 'sharpshooter', name: 'Western Sharpshooters (Burke)', leader: 'Col. Patrick Burke', x: 6, y: 4, hp: 62, order: { kind: 'defend', x: 12, y: 7, radius: 1 } },
    { id: 'u_richardson', side: 'union', type: 'artillery', name: "Davies's Guns (Richardson)", leader: 'Capt. Henry Richardson', x: 9, y: 4, order: { kind: 'defend', x: 14, y: 6, radius: 0 } },
    // ---- Union: Hamilton's division, on the right ----
    { id: 'u_nbbuford', side: 'union', type: 'infantry', name: "Hamilton's 1st Brigade (N. B. Buford)", leader: 'Brig. Gen. Napoleon B. Buford', x: 16, y: 1, order: { kind: 'defend', x: 16, y: 5, radius: 2, untilTurn: 9 } },
    { id: 'u_sullivan', side: 'union', type: 'infantry', name: "Hamilton's 2nd Brigade (Sullivan)", leader: 'Brig. Gen. Jeremiah Sullivan', x: 15, y: 1, order: { kind: 'defend', x: 15, y: 7, radius: 2, reserveFor: 'corinth' } },
    { id: 'u_dillon', side: 'union', type: 'artillery', name: "Hamilton's Guns (Dillon)", leader: 'Capt. Henry Dillon', x: 16, y: 2, order: { kind: 'defend', x: 15, y: 6, radius: 0 } },
    // ---- Union: the siege guns, and Stanley's division in reserve ----
    { id: 'u_robinett', side: 'union', type: 'artillery', name: 'Battery Robinett', leader: 'Lt. Henry Robinett', x: 10, y: 7, order: { kind: 'defend', x: 10, y: 7, radius: 0 } },
    { id: 'u_williams', side: 'union', type: 'artillery', name: 'Battery Williams', leader: 'Capt. George A. Williams', x: 9, y: 9, order: { kind: 'defend', x: 9, y: 9, radius: 0 } },
    { id: 'u_fuller', side: 'union', type: 'infantry', name: "Stanley's Ohio Brigade (Fuller)", leader: 'Col. John Fuller', x: 12, y: 12, order: { kind: 'defend', x: 11, y: 7, radius: 1 } },
    { id: 'u_mower', side: 'union', type: 'infantry', name: "Stanley's 2nd Brigade (Mower)", leader: 'Col. Joseph Mower', x: 12, y: 13, order: { kind: 'defend', x: 11, y: 8, radius: 2, reserveFor: 'corinth' } },
    // ---- Union: cavalry ----
    { id: 'u_hatch', side: 'union', type: 'cavalry', name: "Mizner's 1st Brigade (Hatch)", leader: 'Col. Edward Hatch', x: 19, y: 3, hp: 62, order: { kind: 'defend', x: 17, y: 7, radius: 2 } },
    { id: 'u_lee', side: 'union', type: 'cavalry', name: "Mizner's 2nd Brigade (Lee)", leader: 'Col. Albert Lee', x: 5, y: 10, hp: 62, order: { kind: 'defend', x: 7, y: 12, radius: 2 } },

    // ---- Confederate: Hebert's division of Price's corps, on the left ----
    { id: 'c_gates', side: 'confederate', type: 'infantry', name: "Hebert's 1st Brigade (Gates)", leader: 'Col. Elijah Gates', x: 5, y: 0, hp: 94, order: NIGHT },
    { id: 'c_colbert', side: 'confederate', type: 'infantry', name: "Hebert's 2nd Brigade (Colbert)", leader: 'Col. W. Bruce Colbert', x: 3, y: 0, hp: 94, order: NIGHT },
    { id: 'c_green', side: 'confederate', type: 'infantry', name: "Hebert's 3rd Brigade (Green)", leader: 'Brig. Gen. Martin Green', x: 4, y: 1, hp: 94, order: NIGHT },
    { id: 'c_martin', side: 'confederate', type: 'infantry', name: "Hebert's 4th Brigade (Martin)", leader: 'Col. John D. Martin', x: 4, y: 0, hp: 94, order: NIGHT },
    { id: 'c_landis', side: 'confederate', type: 'artillery', name: "Price's Missouri Guns (Landis)", leader: 'Capt. John Landis', x: 3, y: 1, hp: 94, order: NIGHT },
    // ---- Confederate: Maury's division of Price's corps, in the center ----
    { id: 'c_moore', side: 'confederate', type: 'infantry', name: "Maury's Brigade (Moore)", leader: 'Brig. Gen. John C. Moore', x: 4, y: 3, hp: 94, order: NIGHT },
    { id: 'c_phifer', side: 'confederate', type: 'infantry', name: "Maury's Brigade (Phifer)", leader: 'Brig. Gen. Charles Phifer', x: 3, y: 2, hp: 94, order: NIGHT },
    { id: 'c_cabell', side: 'confederate', type: 'infantry', name: "Maury's Arkansas Brigade (Cabell)", leader: 'Brig. Gen. William Cabell', x: 2, y: 2, hp: 94, order: NIGHT },
    { id: 'c_stirman', side: 'confederate', type: 'sharpshooter', name: "Stirman's Arkansas Sharpshooters", leader: 'Col. Erasmus Stirman', x: 3, y: 3, hp: 66, order: NIGHT },
    { id: 'c_bledsoe', side: 'confederate', type: 'artillery', name: "Maury's Guns (Bledsoe)", leader: 'Capt. Hiram Bledsoe', x: 2, y: 1, hp: 94, order: NIGHT },
    { id: 'c_hoxton', side: 'confederate', type: 'artillery', name: 'Reserve Artillery (Tobin)', leader: 'Lt. Thomas Tobin', x: 1, y: 1, hp: 75, order: NIGHT },
    // ---- Confederate: Lovell's division, on the right ----
    { id: 'c_rust', side: 'confederate', type: 'infantry', name: "Lovell's 1st Brigade (Rust)", leader: 'Brig. Gen. Albert Rust', x: 1, y: 5, hp: 94, order: LOVELL },
    { id: 'c_villepigue', side: 'confederate', type: 'infantry', name: "Lovell's 2nd Brigade (Villepigue)", leader: 'Brig. Gen. John Villepigue', x: 1, y: 6, hp: 94, order: LOVELL },
    { id: 'c_bowen', side: 'confederate', type: 'infantry', name: "Lovell's 3rd Brigade (Bowen)", leader: 'Brig. Gen. John Bowen', x: 1, y: 7, hp: 94, order: LOVELL },
    { id: 'c_watson', side: 'confederate', type: 'artillery', name: "Lovell's Guns (Watson's Battery)", leader: 'Capt. Allen Bursley', x: 0, y: 5, hp: 94, order: LOVELL },
    // ---- Confederate: cavalry ----
    { id: 'c_armstrong', side: 'confederate', type: 'cavalry', name: "Armstrong's Cavalry", leader: 'Brig. Gen. Frank Armstrong', x: 7, y: 0, hp: 71, order: NIGHT },
    { id: 'c_wjackson', side: 'confederate', type: 'cavalry', name: "Jackson's Cavalry", leader: 'Col. William H. Jackson', x: 0, y: 8, hp: 66, order: LOVELL },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: 'Prime\'s Working Parties', leader: 'Capt. Frederick Prime', x: 12, y: 6, hp: 55, order: { kind: 'defend', x: 12, y: 7, radius: 2 } },
  ],

  reinforcements: [],

  characters: [
    { id: 'rosecrans', name: 'William Rosecrans', title: 'Maj. Gen., Army of the Mississippi', side: 'union', at: { x: 12, y: 9 } },
    { id: 'stanley', name: 'David Stanley', title: 'Brig. Gen., Second Division', side: 'union', units: ['u_fuller', 'u_mower'] },
    { id: 'cshamilton', name: 'Charles S. Hamilton', title: 'Brig. Gen., Third Division', side: 'union', units: ['u_nbbuford', 'u_sullivan', 'u_dillon'] },
    { id: 'tadavies', name: 'Thomas A. Davies', title: 'Brig. Gen., division from the Army of the Tennessee', side: 'union', units: ['u_hackleman', 'u_oglesby', 'u_baldwin', 'u_burke', 'u_richardson'] },
    { id: 'mckean', name: 'Thomas J. McKean', title: 'Brig. Gen., Sixth Division', side: 'union', units: ['u_mcarthur', 'u_oliver', 'u_crocker', 'u_hickenlooper'] },
    { id: 'mcarthur', name: 'John McArthur', title: 'Brig. Gen., Sixth Division', side: 'union', units: ['u_mcarthur'] },
    { id: 'hackleman', name: 'Pleasant A. Hackleman', title: "Brig. Gen., Davies's 1st Brigade", side: 'union', units: ['u_hackleman'] },
    { id: 'oglesby', name: 'Richard J. Oglesby', title: "Brig. Gen., Davies's 2nd Brigade", side: 'union', units: ['u_oglesby'] },
    { id: 'jwfuller', name: 'John W. Fuller', title: "Col., Stanley's Ohio Brigade", side: 'union', units: ['u_fuller'] },
    { id: 'mower', name: 'Joseph A. Mower', title: "Col., Stanley's 2nd Brigade", side: 'union', units: ['u_mower'] },
    { id: 'oldabe', name: 'Old Abe', title: 'Bald eagle, 8th Wisconsin Infantry', side: 'union', units: ['u_mower'] },
    { id: 'vandorn', name: 'Earl Van Dorn', title: 'Maj. Gen., Army of West Tennessee', side: 'confederate', at: { x: 0, y: 1 } },
    { id: 'price', name: 'Sterling Price', title: "Maj. Gen., Price's Corps", side: 'confederate', units: ['c_gates', 'c_colbert', 'c_green', 'c_martin', 'c_landis', 'c_moore', 'c_phifer', 'c_cabell', 'c_stirman', 'c_bledsoe'] },
    { id: 'hebert', name: 'Louis Hébert', title: "Brig. Gen., Price's First Division", side: 'confederate', units: ['c_gates', 'c_colbert', 'c_martin', 'c_landis'] },
    { id: 'megreen', name: 'Martin E. Green', title: "Brig. Gen., Hébert's 3rd Brigade", side: 'confederate', units: ['c_green'] },
    { id: 'dhmaury', name: 'Dabney H. Maury', title: "Brig. Gen., division in Price's Corps", side: 'confederate', units: ['c_moore', 'c_phifer', 'c_cabell', 'c_stirman', 'c_bledsoe'] },
    { id: 'cabell', name: 'William L. Cabell', title: "Brig. Gen., Maury's Arkansas Brigade", side: 'confederate', units: ['c_cabell'] },
    { id: 'wprogers', name: 'William P. Rogers', title: "Col., 2nd Texas Infantry, Moore's Brigade", side: 'confederate', units: ['c_moore'] },
    { id: 'mlovell', name: 'Mansfield Lovell', title: 'Maj. Gen., First Division, District of the Mississippi', side: 'confederate', units: ['c_rust', 'c_villepigue', 'c_bowen', 'c_watson'] },
    { id: 'narrator', name: 'October 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Maj. Gen. William Rosecrans, and you command the Union army at Corinth, 23,000 men.',
      "Three of your divisions are out in the old Confederate trenches, at the top of the map, two miles from the town. There are not enough men to fill them. Slow the enemy down there, and don't lose anybody you will need tomorrow.",
      'The line you must hold is close to the town: the small forts called Battery Robinett, Battery Williams and Battery Powell, with trenches between. The big guns are already in them.',
      "Brig. Gen. David Stanley's division is waiting below the town. One of his regiments has brought an eagle.",
      'VICTORY: If you still hold Corinth after 14 turns, or if you reduce the Confederate army below 20% of its strength, then you have won.',
      'DEFEAT: If you lose the railroad crossing in Corinth, or if your army falls below 15% of its strength, then you will lose.',
    ],
    confederate: [
      'You are Maj. Gen. Earl Van Dorn, and you command the Confederate army of 22,000 men that has come to take Corinth.',
      'You are coming down the Chewalla Road from the top left, which nobody expected. Maj. Gen. Mansfield Lovell\'s division is at the left of the map, below the railroad. Maj. Gen. Sterling Price has the other two, along the top.',
      'The old trenches at the top of the map are easy to cross, because there are more trenches than Yankees. Your own army dug them.',
      'Be quick. The more Yankees get back to the forts by the town, the harder it will be to take.',
      'VICTORY: If you capture the railroad crossing in Corinth with infantry (it takes two or more turns), or if you reduce the Union army below 15% of its strength, then you have won.',
      'DEFEAT: If you fail to win within 14 turns, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is ten in the morning, northwest of Corinth, Mississippi, and already over ninety degrees. There is no water between the two armies, and not much behind them.' },
        { speaker: 'price', text: 'Those are our own old trenches in front of us, General Van Dorn. General Beauregard had them dug in the spring, to keep the Yankees out of Corinth.', to: 'vandorn', places: ['Old Confederate trenches'] },
        { speaker: 'vandorn', text: 'Are the trenches strong, General Price?', to: 'price' },
        { speaker: 'price', text: 'We were very thorough.', to: 'vandorn' },
        { speaker: 'vandorn', text: 'General Lovell attacks first, along the railroad. When the Yankees send help over there, you attack at the other end.', to: 'price' },
      ],
    },
    {
      id: 'rosecrans_doubt',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'rosecrans', text: 'This attack on the old trenches may only be a trick. Nobody in his right mind would attack a town with forts around it.' },
        { speaker: 'mckean', text: 'It is General Van Dorn, sir.', to: 'rosecrans' },
        { speaker: 'rosecrans', text: 'Then hold him at the old trenches as long as you can, General McKean, and fall back to the forts by the town.', to: 'mckean', places: ['Battery Robinett', 'Battery Williams'] },
      ],
    },
    {
      id: 'gap',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3 && !!unit(s, 'c_moore'),
      lines: [
        { speaker: 'dhmaury', text: 'There is a gap in the Yankee line, along the Memphis and Charleston Railroad. One of their divisions went one way and the next went the other.', places: ['Memphis & Charleston R.R.'] },
        { speaker: 'wprogers', text: 'My Texans would like to go through that gap, General Maury.', to: 'dhmaury' },
      ],
    },
    {
      id: 'hackleman_falls',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'u_hackleman'),
      lines: [
        { speaker: 'narrator', text: 'The Union General Pleasant Hackleman has been shot through the neck while rallying his brigade. His men carry him to the hotel by the railroad crossing in Corinth. "I am dying," he says, "but I die for my country."' },
        { speaker: 'tadavies', text: 'Get the rest of General Hackleman\'s men back to the forts by the town. Slowly! The enemy is watching us.', places: ['Battery Powell'] },
      ],
    },
    {
      id: 'heat',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4 && !!unit(s, 'u_oglesby'),
      lines: [
        { speaker: 'oglesby', text: 'A great many of my men are lying down, General Davies, and most of those from the sun.', to: 'tadavies' },
        { speaker: 'tadavies', text: 'How are the rebels bearing the heat, General Oglesby?', to: 'oglesby' },
        { speaker: 'oglesby', text: 'They are lying down too, sir. We take turns.', to: 'tadavies' },
      ],
    },
    {
      id: 'hamilton_order',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6 && !!unit(s, 'u_nbbuford'),
      lines: [
        { speaker: 'cshamilton', text: 'I have an order here from General Rosecrans to attack the enemy from the side. At least, I believe that is what it says.' },
        { speaker: 'rosecrans', text: 'My order says so perfectly clearly, General Hamilton. I wrote it myself.', to: 'cshamilton' },
        { speaker: 'cshamilton', text: 'Yes, General Rosecrans. I have sent it back, and asked you what it means.', to: 'rosecrans' },
      ],
    },
    {
      id: 'night',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'narrator', text: 'Night has come and gone, and both armies slept where they were. All night the Confederates could hear axes and wagons in Corinth.' },
        { speaker: 'vandorn', text: 'With one more hour of daylight, we would have captured Corinth yesterday.', places: ['Corinth'] },
        { speaker: 'rosecrans', text: "We've got them where we want them, General Stanley.", to: 'stanley' },
        { speaker: 'price', text: 'The sun is up, General Van Dorn. Where is General Hébert? His division was to attack first this morning.', to: 'vandorn' },
        { speaker: 'hebert', text: 'I am sorry, General Price. I am ill, and cannot lead my division.', to: 'price' },
        { speaker: 'megreen', text: 'Then I command General Hébert\'s division now? Would somebody tell me what the plan was, General Price?', to: 'price' },
      ],
    },
    {
      id: 'eagle',
      trigger: 'afterAction',
      when: (s, ctx) => !!unit(s, 'u_mower') && ctx?.kind === 'attack' && (ctx.unit?.id === 'u_mower' || ctx.target?.id === 'u_mower'),
      lines: [
        { speaker: 'oldabe', text: 'SKREEEEEE!' },
        { speaker: 'price', text: 'What in the name of Missouri made that noise?' },
        { speaker: 'dhmaury', text: 'That is an eagle, General Price. The Yankees\' 8th Wisconsin carries him into battle on a perch, next to the flag.', to: 'price' },
        { speaker: 'price', text: 'I would rather capture that bird than a whole brigade, General Maury.', to: 'dhmaury' },
        { speaker: 'mower', text: 'A bullet has cut the string that holds Old Abe! Sergeant, somebody, catch the eagle!' },
        { speaker: 'oldabe', text: 'Skree.', to: 'mower' },
      ],
    },
    {
      id: 'mower_caught',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10 && !!unit(s, 'u_mower') && unit(s, 'u_mower')!.hp < 100,
      lines: [
        { speaker: 'stanley', text: 'Has anybody seen Colonel Mower?' },
        { speaker: 'mower', text: 'I am here, General Stanley. I was shot in the neck and captured, and then our men captured the men who captured me.', to: 'stanley' },
        { speaker: 'stanley', text: 'Are you fit to go on, Colonel Mower?', to: 'mower' },
        { speaker: 'mower', text: 'I would like a drink of water first, if anybody has found some.', to: 'stanley' },
      ],
    },
    {
      id: 'rogers',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9 && !!unit(s, 'c_moore'),
      lines: [
        { speaker: 'wprogers', text: 'Give me our flag. The last four men who carried it are lying in front of Battery Robinett.', places: ['Battery Robinett'] },
        { speaker: 'narrator', text: 'In the real battle Colonel William Rogers rode at the Union fort called Battery Robinett with the flag of the 2nd Texas in his hand. His horse was shot at the ditch. He got up, went on without it, and was killed on the wall.' },
        { speaker: 'jwfuller', text: 'The Confederates are coming at Battery Robinett again. Lie down, Ohio men, until I tell you to fire. Lie down!' },
      ],
    },
    {
      id: 'in_town',
      trigger: 'afterAction',
      when: (s) => s.turn > 6 && s.units.some((u) => u.side === 'confederate' && Math.abs(u.x - 13) + Math.abs(u.y - 10) <= 2),
      lines: [
        { speaker: 'dhmaury', text: 'My men are in Corinth! They are fighting around the hotel, and in the gardens!', places: ['Corinth'] },
        { speaker: 'rosecrans', text: 'Stand, you men, stand! Not that way! That way is Tennessee!' },
        { speaker: 'cshamilton', text: "That order is clear enough, General Rosecrans. My men are coming to help.", to: 'rosecrans' },
      ],
    },
    {
      id: 'lovell_waits',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 12 && (!!unit(s, 'c_rust') || !!unit(s, 'c_bowen') || !!unit(s, 'c_villepigue')),
      lines: [
        { speaker: 'vandorn', text: 'What is General Lovell\'s division doing?' },
        { speaker: 'mlovell', text: 'I am looking at College Hill, General Van Dorn. It has cannon on it. I have been looking at it all morning.', to: 'vandorn', places: ['College Hill'] },
        { speaker: 'vandorn', text: 'And what does the hill look like, General Lovell?', to: 'mlovell' },
        { speaker: 'mlovell', text: 'It looks like New Orleans, sir, which I also had to leave.', to: 'vandorn' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.55,
      lines: [
        { speaker: 'rosecrans', text: 'There must be sixty thousand Confederates out there!' },
        { speaker: 'stanley', text: 'There are about twenty thousand, General Rosecrans. They are using them more than once.', to: 'rosecrans' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'price', text: 'My men have marched and fought in this heat without water, General Van Dorn, and too many of them are gone. We cannot do much more.', to: 'vandorn' },
        { speaker: 'cabell', text: 'I have fewer men left in my brigade than I had cartridges this morning, General Price.', to: 'price' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because General Price's wagons were caught at Iuka, General Grant is pleased with General Rosecrans for the last time, and leaves him more men: Colonel John Du Bois's brigade is in the town, behind Battery Powell.",
      unit: { id: 'u_dubois', side: 'union', type: 'infantry', name: "Davies's Detachment (Du Bois)", leader: 'Col. John Du Bois', x: 14, y: 8, hp: 62, order: { kind: 'defend', x: 14, y: 7, radius: 1 } },
    },
    confederate: {
      text: "Because General Price's wagons got away from Iuka, everybody has had breakfast, and nobody has fallen out on the march: Major St. L. Dupiere's Louisiana Zouaves march at the head of General Lovell's division.",
      unit: { id: 'c_dupiere', side: 'confederate', type: 'infantry', name: 'Louisiana Zouave Battalion (Dupiere)', leader: 'Maj. St. Leon Dupiere', x: 2, y: 6, hp: 60 },
    },
  },

  outro: {
    union: [
      { speaker: 'narrator', text: 'General Rosecrans rides along the Union line, because the men have heard that he is dead. At Battery Robinett he gets down, and takes off his hat.' },
      { speaker: 'rosecrans', text: 'I stand in the presence of brave men, and I take my hat off to you.', to: '', places: ['Battery Robinett'] },
      { speaker: 'stanley', text: 'General Grant asks why we are not chasing the Confederates, General Rosecrans.', to: 'rosecrans' },
      { speaker: 'rosecrans', text: 'Tell General Grant that we start in the morning. The men are tired, and so is the eagle.', to: 'stanley' },
    ],
    confederate: [
      { speaker: 'vandorn', text: 'Corinth and both of its railroads are ours, General Price! The way to Tennessee is open.', to: 'price', places: ['Corinth'] },
      { speaker: 'price', text: 'And all of our old trenches are ours again, General Van Dorn. Let us not dig any more of them.', to: 'vandorn' },
      { speaker: 'dhmaury', text: 'We did not get the eagle, sir.', to: 'price' },
      { speaker: 'price', text: 'Then it is not a complete victory, General Maury.', to: 'dhmaury' },
      { speaker: 'narrator', text: 'In the real battle some of the Confederates got into Corinth on the second day, and were driven out again. By one in the afternoon they were on the way back to where they had come from, and the Union kept the town.' },
    ],
  },
};
