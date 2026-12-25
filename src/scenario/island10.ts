// Island No. 10 and New Madrid Bend, April 4-8, 1862
//
// One tile is very roughly half a mile, and the bends are pulled together to fit. North is up. The
// Mississippi comes down on the right to Island No. 10, turns back northwest to New Madrid, and then
// runs south again on the left. The land inside the second bend is Tennessee, and the Confederates
// are on it. Behind them are the swamps of Reelfoot Lake, and one road out, through Tiptonville.
//
// John Pope had taken New Madrid in March, and could not cross the river. Andrew Foote's gunboats were
// above the island, and he would not run them past its guns. Pope's engineers sawed a canal through the
// drowned woods for the transports, but it was too shallow for gunboats. On the night of April 4, in a
// thunderstorm, Henry Walke took the Carondelet past. The Pittsburg followed two nights later, and on
// April 7 the army crossed. The two runs are made on the same night here.
//
// Left out, or shown only in the dialog: the siege of New Madrid, three weeks of mortar shells, the raid
// that spiked Battery No. 1 on April 1, and the floating battery, which had drifted off on April 2 but is
// still at its moorings here.
//
// Dialog is dramatized. The real words in it:
//   Halleck to Foote, read out by Foote: "Give him all the assistance in your power."
// That the Carondelet wore a coal barge and bales of hay, that her chimneys caught fire, that Foote was on
// crutches, and that Schuyler Hamilton was Alexander Hamilton's grandson is all recorded. Everything else
// said here is made up.
//
// Main sources: Wikipedia's "Battle of Island Number Ten" and its two orders of battle.
//
// Map legend:  w=river, and Reelfoot Lake  ~=the canal, which no unit can use: the transports that did are in the ferry rule  .=fields  f=swamp woods  ==road  W=battery  t=town  o=farm  *=Tiptonville

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { ISLAND_10_HISTORY } from './island10History';

const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const alive = (s: GameState, id: string) => s.units.some((u) => u.id === id);

const post = (x: number, y: number, radius = 0): AIOrder => ({ kind: 'defend', x, y, radius });
/** Guards the batteries until the enemy is near Tiptonville, and then runs for it. */
const guard = (x: number, y: number): AIOrder => ({ kind: 'defend', x, y, radius: 1, reserveFor: 'tiptonville', alarm: 6 });
/** The fleet stays above the island, unless both of the boats that ran past it are gone. */
const above = (x: number, y: number): AIOrder => ({ kind: 'defend', x, y, radius: 1, untilGone: ['u_carondelet', 'u_pittsburg'] });
/** Hollins's gunboats keep the river below the island, and go for any boat that gets past it. */
const BLOCK: AIOrder = { kind: 'defend', x: 3, y: 6, radius: 3 };
/** Watson's Landing, where a gunboat has to be before the army can cross. */
const LANDING: [number, number, number, number] = [1, 5, 3, 9];
const across = (wait: number) => ({ area: LANDING, wait, place: "Watson's Landing" });

export const ISLAND_10: Scenario = {
  id: 'island-10-1862',
  title: 'Island No. 10',
  date: 'April 4-8, 1862',
  blurb:
    'Island No. 10 is the tenth island in the Mississippi below the mouth of the Ohio River: a sandbar with nineteen Confederate cannon on it, at the bottom of a bend that every boat must take slowly. ' +
    'Maj. Gen. John Pope has a Union army on one side of the river and wants to be on the other. The navy has the gunboats to protect his crossing, and the island is in between.',
  history: ISLAND_10_HISTORY,
  terrainNames: { water: 'High water', river: "Bissell's canal", woods: 'Swamp', fort: 'River battery' },
  width: 22,
  height: 15,
  dark: { until: 5, cut: 0.4 },
  mortars: ['u_mortars'],
  cutOff: { u_mower: { x: 5, y: 6 }, u_powell: { x: 5, y: 5 }, u_bryner: { x: 4, y: 7 }, c_humes: { x: 13, y: 10 }, c_hoadley: { x: 16, y: 10 } },
  aground: ['u_mortars', 'c_floating'],
  // the Carondelet's coal barge and hay; the Pittsburg had them too
  armor: { u_carondelet: 0.2, u_pittsburg: 0.2 },
  map: [
    'ff.tt..f.ff..f.fwwwff.',
    'f.wwwwwww..f..f.wwwf.f',
    '.wwwwwwwwwww~~~~wwwff.',
    '.wwwwwwwwwww.ff.wwwf.f',
    '.wwwff.fwwwww.f.wwwff.',
    'fwww.f..f.wwww..wwwf.f',
    '.wwwf..f...wwwwwwwwW=f',
    'twww.f..f.f.wwwwwwwW=.',
    '.wwwh..f...f.wwWWwww=f',
    'fwwwo=...f.f.wwwwwwf=f',
    '.wwwf.==.f..W.W.W.===.',
    'fwww.f.============.ff',
    '.wwwf.==f.wwwwf.f.wwff',
    'fwwwf*=f.wwwwwwwwwwwwf',
    '.wwwf=f..wwwwwwwwwwwww',
  ],
  labels: [
    { text: 'New Madrid', x: 3.5, y: 0.6, area: [[3, 0, 4, 0]] },
    { text: 'Island No. 10', aka: ['the island'], x: 15.5, y: 7.5, area: [[15, 8, 16, 8]] },
    { text: 'The Redan', aka: ['Battery No. 1'], x: 19.6, y: 5.6, area: [[19, 6, 19, 7]] },
    { text: "Watson's Landing", aka: ['the landing'], x: 5.4, y: 6.9, area: [[1, 5, 4, 9]] },
    { text: 'Tiptonville', x: 5.6, y: 13.8, area: [[5, 13, 5, 13]] },
    { text: 'Point Pleasant', x: 1.3, y: 7.6, area: [[0, 7, 0, 7]] },
    { text: 'Reelfoot Lake', aka: ['the lake'], x: 14, y: 13.4, area: [[9, 12, 21, 14, 'w']] },
    { text: "Bissell's canal", aka: ['the canal'], x: 13, y: 1.6, area: [[12, 2, 15, 2, '~']] },
    { text: 'Mississippi River', aka: ['the river'], x: 6, y: 2.4, area: [[1, 1, 8, 3, 'w']] },
    { text: 'to Cairo', x: 17, y: 0.4 },
  ],
  firstSide: 'union',
  turnLimit: 20,
  turnLimitWinner: 'confederate',
  nights: [7, 9, 16, 17],
  assault: 8,
  nightfall: 'The road to Tiptonville is still open, and the island is still in the way.',
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.15, confederate: 0 },
  objectives: [{ id: 'tiptonville', name: 'Tiptonville', x: 5, y: 13, owner: 'confederate', capturedBy: 'union' }],

  units: [
    // ---- Union: Foote's flotilla, above the island ----
    { id: 'u_carondelet', side: 'union', type: 'ironclad', name: 'USS Carondelet', leader: 'Cmdr. Henry Walke', x: 17, y: 4, hp: 90, order: post(3, 7, 1) },
    { id: 'u_pittsburg', side: 'union', type: 'ironclad', name: 'USS Pittsburg', leader: 'Lt. Egbert Thompson', x: 17, y: 2, hp: 85, order: post(3, 6, 1) },
    { id: 'u_benton', side: 'union', type: 'ironclad', name: 'USS Benton', leader: 'Flag Officer Andrew Foote', x: 17, y: 1, hp: 100, order: above(17, 3) },
    { id: 'u_moundcity', side: 'union', type: 'ironclad', name: 'USS Mound City', leader: 'Cmdr. Augustus Kilty', x: 16, y: 1, hp: 70, order: above(16, 2) },
    { id: 'u_stlouis', side: 'union', type: 'ironclad', name: 'USS St. Louis', leader: 'Lt. Leonard Paulding', x: 18, y: 1, hp: 70, order: above(18, 2) },
    { id: 'u_mortars', side: 'union', type: 'gunboat', name: 'Mortar Rafts', leader: 'Capt. Henry Maynadier', x: 16, y: 3, hp: 60 },
    // ---- Union: a landing party of the Flotilla Brigade ----
    { id: 'u_roberts', side: 'union', type: 'infantry', name: '42nd Illinois (Roberts)', leader: 'Col. George Roberts', x: 20, y: 2, hp: 50, order: { kind: 'attack' } },
    // ---- Union: the guns on the Missouri bank ----
    { id: 'u_mower', side: 'union', type: 'artillery', name: 'Siege Train (Mower)', leader: 'Capt. Joseph Mower', x: 0, y: 8, hp: 80, order: { kind: 'hold', radius: 0 } },
    { id: 'u_powell', side: 'union', type: 'artillery', name: "Plummer's Guns (Powell)", leader: 'Capt. Albert Powell', x: 0, y: 10, hp: 80, order: { kind: 'hold', radius: 0 } },
    { id: 'u_bryner', side: 'union', type: 'infantry', name: "Plummer's 1st Brigade (Bryner)", leader: 'Col. John Bryner', x: 0, y: 7, hp: 70, order: { kind: 'hold', radius: 0 } },

    // ---- Confederate: the batteries ----
    { id: 'c_rucker', side: 'confederate', type: 'artillery', name: 'The Redan (Rucker)', leader: 'Capt. Edmund Rucker', x: 19, y: 6, hp: 45, order: { kind: 'hold', radius: 0 } },
    { id: 'c_jackson', side: 'confederate', type: 'artillery', name: 'Battery No. 2 (Jackson)', leader: 'Capt. Andrew Jackson Jr.', x: 19, y: 7, hp: 72, order: { kind: 'hold', radius: 0 } },
    { id: 'c_humes', side: 'confederate', type: 'artillery', name: 'Island Batteries (Humes)', leader: 'Capt. William Humes', x: 15, y: 8, hp: 81, order: { kind: 'hold', radius: 0 } },
    { id: 'c_hoadley', side: 'confederate', type: 'artillery', name: 'Island Batteries (Hoadley)', leader: 'Capt. Frederick Hoadley', x: 16, y: 8, hp: 72, order: { kind: 'hold', radius: 0 } },
    { id: 'c_upton', side: 'confederate', type: 'artillery', name: 'Shore Battery (Upton)', leader: 'Tennessee artillery', x: 14, y: 10, hp: 72, order: { kind: 'hold', radius: 0 } },
    { id: 'c_floating', side: 'confederate', type: 'gunboat', name: 'Floating Battery New Orleans', leader: 'Lt. Samuel Averett', x: 13, y: 8, hp: 63 },
    // ---- Confederate: Hollins's gunboats, below ----
    { id: 'c_mcrae', side: 'confederate', type: 'gunboat', name: 'CSS McRae', leader: 'Lt. Thomas Huger', x: 2, y: 10, hp: 72, order: BLOCK },
    { id: 'c_polk', side: 'confederate', type: 'gunboat', name: 'CSS General Polk', leader: 'Lt. Cmdr. J. H. Carter', x: 3, y: 9, hp: 63, order: BLOCK },
    // ---- Confederate: Walker's brigade ----
    { id: 'c_steedman', side: 'confederate', type: 'infantry', name: '1st Alabama (Steedman)', leader: 'Col. Isaiah Steedman', x: 17, y: 10, hp: 81, order: guard(17, 10) },
    { id: 'c_clark', side: 'confederate', type: 'infantry', name: '46th Tennessee (Clark)', leader: 'Col. John Clark', x: 19, y: 10, hp: 68, order: guard(19, 10) },
    { id: 'c_baker', side: 'confederate', type: 'infantry', name: '1st Ala., Tenn. & Miss. (Baker)', leader: 'Col. Alpheus Baker', x: 12, y: 10, hp: 76, order: guard(12, 11) },
    { id: 'c_henderson', side: 'confederate', type: 'infantry', name: '40th Tennessee (Henderson)', leader: 'Lt. Col. C. C. Henderson', x: 5, y: 9, hp: 72, order: post(5, 8, 1) },
    // ---- Confederate: Gantt's brigade ----
    { id: 'c_smith', side: 'confederate', type: 'infantry', name: '11th Arkansas (Smith)', leader: 'Col. Jabez Smith', x: 9, y: 11, hp: 76, order: guard(9, 11) },
    { id: 'c_cook', side: 'confederate', type: 'infantry', name: '12th Arkansas (Cook)', leader: 'Lt. Col. W. D. S. Cook', x: 7, y: 11, hp: 76, order: guard(7, 11) },
    { id: 'c_brown', side: 'confederate', type: 'infantry', name: '55th Tennessee (Brown)', leader: 'Col. Alexander Brown', x: 5, y: 13, hp: 72, order: post(5, 13) },
    { id: 'c_stewart', side: 'confederate', type: 'artillery', name: "Stewart's Battery", leader: 'Capt. J. W. Stewart', x: 6, y: 12, hp: 72, order: post(6, 12, 1) },
    // ---- Confederate: cavalry on the road ----
    { id: 'c_hudson', side: 'confederate', type: 'cavalry', name: "Hudson's Mississippi Squadron", leader: 'Captain Hudson', x: 6, y: 10, hp: 45, order: { kind: 'defend', x: 6, y: 9, radius: 3 } },
  ],

  // Pope's army crosses once a gunboat is at the landing. In history Paine's division was first over.
  reinforcements: [
    {
      turn: 5, side: 'union', from: 'west', ferry: across(1),
      units: [
        { id: 'u_morgan', side: 'union', type: 'infantry', name: "Paine's 1st Brigade (Morgan)", leader: 'Col. James Morgan', x: 4, y: 7, hp: 75 },
        { id: 'u_cumming', side: 'union', type: 'infantry', name: "Paine's 2nd Brigade (Cumming)", leader: 'Col. Gilbert Cumming', x: 4, y: 6, hp: 75 },
        { id: 'u_matteson', side: 'union', type: 'sharpshooter', name: '64th Illinois Sharpshooters', leader: 'Maj. F. W. Matteson', x: 5, y: 6, hp: 60 },
      ],
    },
    {
      turn: 6, side: 'union', from: 'west', ferry: across(2),
      units: [
        { id: 'u_groesbeck', side: 'union', type: 'infantry', name: "Stanley's 1st Brigade (Groesbeck)", leader: 'Col. John Groesbeck', x: 4, y: 5, hp: 75 },
        { id: 'u_kirbysmith', side: 'union', type: 'infantry', name: "Stanley's 2nd Brigade (J. L. K. Smith)", leader: 'Col. J. L. Kirby Smith', x: 5, y: 5, hp: 75 },
        { id: 'u_worthington', side: 'union', type: 'infantry', name: "Hamilton's 1st Brigade (Worthington)", leader: 'Col. William Worthington', x: 4, y: 7, hp: 70 },
        { id: 'u_sands', side: 'union', type: 'artillery', name: '11th Ohio Battery (Sands)', leader: 'Capt. Frank Sands', x: 6, y: 6, hp: 70 },
      ],
    },
    {
      turn: 7, side: 'union', from: 'west', ferry: across(3),
      units: [
        { id: 'u_perczel', side: 'union', type: 'infantry', name: "Hamilton's 2nd Brigade (Perczel)", leader: 'Col. Miklós Perczel', x: 4, y: 6, hp: 70 },
        { id: 'u_michigan', side: 'union', type: 'cavalry', name: 'Michigan Cavalry (Granger)', leader: 'Brig. Gen. Gordon Granger', x: 5, y: 6, hp: 75 },
      ],
    },
    { turn: 6, side: 'union', units: [{ id: 'u_bissell', side: 'union', type: 'engineer', name: 'Engineer Regiment of the West', leader: 'Col. Josiah Bissell', x: 4, y: 8, hp: 60 }] },
  ],

  characters: [
    { id: 'pope', name: 'John Pope', title: 'Maj. Gen., Army of the Mississippi', side: 'union', units: ['u_mower', 'u_powell', 'u_bryner'], at: { x: 5, y: 0 } },
    { id: 'foote', name: 'Andrew H. Foote', title: 'Flag Officer, the river flotilla', side: 'union', units: ['u_benton', 'u_moundcity', 'u_stlouis', 'u_mortars', 'u_pittsburg', 'u_roberts'] },
    { id: 'walke', name: 'Henry Walke', title: 'Cmdr., USS Carondelet', side: 'union', units: ['u_carondelet'] },
    { id: 'jwbissell', name: 'Josiah W. Bissell', title: 'Col., Engineer Regiment of the West', side: 'union', at: { x: 13, y: 1 } },
    { id: 'eapaine', name: 'Eleazer A. Paine', title: 'Brig. Gen., 4th Division', side: 'union', units: ['u_morgan', 'u_cumming', 'u_matteson'] },
    { id: 'stanley', name: 'David Stanley', title: 'Brig. Gen., 1st Division', side: 'union', units: ['u_groesbeck', 'u_kirbysmith'] },
    { id: 'schamilton', name: 'Schuyler Hamilton', title: 'Brig. Gen., 2nd Division', side: 'union', units: ['u_worthington', 'u_perczel', 'u_sands'] },
    { id: 'granger', name: 'Gordon Granger', title: 'Brig. Gen., cavalry', side: 'union', units: ['u_michigan'] },
    { id: 'mackall', name: 'William W. Mackall', title: 'Brig. Gen., commanding Madrid Bend', side: 'confederate', units: ['c_rucker', 'c_jackson', 'c_humes', 'c_hoadley', 'c_upton', 'c_stewart', 'c_hudson'], at: { x: 9, y: 10 } },
    { id: 'lmwalker', name: 'Lucius M. Walker', title: 'Brig. Gen., First Brigade', side: 'confederate', units: ['c_clark', 'c_baker', 'c_henderson'] },
    { id: 'igwsteedman', name: 'Isaiah G. W. Steedman', title: 'Col., 1st Alabama', side: 'confederate', units: ['c_steedman'] },
    { id: 'gantt', name: 'Edward W. Gantt', title: 'Col., Second Brigade', side: 'confederate', units: ['c_smith', 'c_cook', 'c_brown'] },
    { id: 'hollins', name: 'George N. Hollins', title: 'Flag Officer, the river squadron', side: 'confederate', units: ['c_polk', 'c_floating'] },
    { id: 'huger', name: 'Thomas B. Huger', title: 'Lt., CSS McRae', side: 'confederate', units: ['c_mcrae'] },
    { id: 'narrator', name: 'April 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command two services that are not speaking: Flag Officer Andrew Foote's gunboats, on the right of the map above Island No. 10, and Maj. Gen. John Pope's army on the left, on the Missouri bank below it.",
      "The army cannot cross the Mississippi River without a gunboat to protect it. Get any one boat past the island and around the bend to Watson's Landing, on the left of the map.",
      "Once it is there at the start of your turn, Pope's men board, and land in three waves: the first a turn later. The sooner the boat is there, the longer they have to reach Tiptonville.",
      'It is dark until the end of turn 5. Until then, fire from more than one tile away does 40% less damage. Keep to the far side of the river from the batteries, and do not stop to argue with them.',
      "The Carondelet and the Pittsburg have coal barges and hay bales tied to their sides, and take 20% less damage. Flag Officer George Hollins's wooden Confederate gunboats are waiting below the island.",
      'VICTORY: If you capture Tiptonville, at the bottom left, with infantry (it takes two or more turns), then you have won. The garrison has nowhere to run, and will not break.',
      'DEFEAT: If you fail to win within 20 turns, or if your force falls below 15% of its strength once your whole army is across, then you will lose.',
    ],
    confederate: [
      'You are Brig. Gen. William Mackall, and you command Island No. 10 and the land in the bend of the river behind it. You have held the job for a few days, and it came with the previous owner\'s mistakes.',
      "The Union army is on the far bank, at the left edge of the map. It cannot cross while the river below the island is yours. It comes over once a Union gunboat is at Watson's Landing, on the left of the map.",
      'Sink the Union gunboats as they pass your batteries. It is dark until the end of turn 5, and until then fire from more than one tile away does 40% less damage.',
      "Flag Officer George Hollins's gunboats are wood, and most of the enemy's are covered in iron. The floating battery is moored below the island.",
      'If the Union army does get across, there is one road out, and Tiptonville, at the bottom left, is on it. Guard it with infantry. Behind you is Reelfoot Lake, which has trees in it and no bridge.',
      'VICTORY: If you still hold Tiptonville after 20 turns, or if you reduce the Union army below 15% of its strength once all of it is across, then you have won.',
      'DEFEAT: If the Union army captures Tiptonville, then you are cut off and you will lose. There is nowhere to run, so your men will not break.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'pope', text: 'I have twenty thousand men on the Missouri bank, and the Confederates are on the other side of the Mississippi. I cannot cross under their guns. Send me one gunboat past Island No. 10, Commodore Foote. I am not particular which.', to: 'foote' },
        // Halleck's words, as Wikipedia's article on the battle gives them
        { speaker: 'foote', text: 'General Halleck, who commands us both, writes about you: "Give him all the assistance in your power." It is not in my power, General Pope, to make a gunboat invisible.' },
        { speaker: 'walke', text: 'It is a black night, Flag Officer Foote, and there is a storm coming. I would like to try to take the Carondelet past the island.', to: 'foote' },
        { speaker: 'foote', text: 'Then tie a coal barge and bales of hay to her sides, to stop the cannonballs. If you cannot look like a warship, Commander Walke, look like a farm.', to: 'walke' },
        { speaker: 'mackall', text: 'We have nineteen cannon on Island No. 10, and more along our shore. No Yankee gunboat can pass here by daylight.', places: ['Island No. 10'] },
      ],
    },
    {
      id: 'canal',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'jwbissell', text: "My engineers have finished the canal around Island No. 10, General Pope. It is twelve miles long, and half of it goes through a flooded forest. We had to saw the trees off under the water.", to: 'pope', places: ["Bissell's canal"] },
        { speaker: 'pope', text: 'Splendid, Colonel Bissell! So the gunboats can go around the island.', to: 'jwbissell' },
        { speaker: 'jwbissell', text: 'The steamboats that will carry your army can, General. The gunboats would need another two feet of water. I looked everywhere for it.', to: 'pope' },
      ],
    },
    {
      id: 'chimneys',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'move' && ctx.unit?.id === 'u_carondelet' && ctx.unit.y >= 6 && ctx.unit.x > 9,
      lines: [
        { speaker: 'walke', text: 'Let the steam out at the paddle wheel and not up the chimneys, so that the batteries do not hear the Carondelet. I want not a light and not a sound.' },
        { speaker: 'narrator', text: 'The steam used to keep the soot in the chimneys wet. Now it is dry, and catches fire. A flame five feet high stands over the Carondelet.' },
        { speaker: 'walke', text: 'Well. They have seen us now. Full speed!' },
      ],
    },
    {
      id: 'huger',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3 && alive(s, 'c_mcrae'),
      lines: [
        { speaker: 'hollins', text: 'I have been a naval officer since 1814, Lieutenant Huger. I did not expect to end up in Missouri.' },
        { speaker: 'huger', text: 'Two river pilots have now told me that this is the good part of the river, Flag Officer Hollins.', to: 'hollins' },
      ],
    },
    {
      id: 'boarding',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.ferried !== undefined,
      lines: [
        { speaker: 'walke', text: "General Pope, there is a Union gunboat at Watson's Landing now, and it would be glad of some company.", to: 'pope', places: ["Watson's Landing"] },
        { speaker: 'pope', text: 'A gunboat! Everybody aboard the steamboats, and across the river! General Paine\'s division goes first, then General Stanley\'s and General Hamilton\'s!' },
        { speaker: 'mackall', text: 'A Yankee gunboat is past the island, General Walker, and now their army can cross behind us. Tiptonville is on our only road out. Hold it!', to: 'lmwalker', places: ['Tiptonville'] },
      ],
    },
    {
      id: 'ashore',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && alive(s, 'u_morgan'),
      lines: [
        { speaker: 'eapaine', text: 'We are over the river and in Tennessee, boys! Go down the road and capture Tiptonville, and do not stop for souvenirs.', places: ['Tiptonville'] },
        { speaker: 'gantt', text: 'The Yankees who have landed will soon outnumber us, General Mackall, and they are close to Tiptonville and our only way out.', to: 'mackall' },
      ],
    },
    {
      id: 'hamilton',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && alive(s, 'u_worthington'),
      lines: [
        { speaker: 'schamilton', text: 'My grandfather was Alexander Hamilton. He crossed the Hudson River in a small boat to fight a duel with Aaron Burr, shot into the air, and was killed. I mean to improve on that.' },
        { speaker: 'stanley', text: 'Then stay close to my division, General Hamilton, and do not shoot into the air.', to: 'schamilton' },
      ],
    },
    {
      id: 'jackson_jr',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2 && alive(s, 'c_jackson'),
      lines: [
        { speaker: 'narrator', text: "Captain Andrew Jackson Jr. commands one of the Confederate batteries. President Andrew Jackson raised him as a son, and once threatened to hang anybody who tried to leave the Union." },
        { speaker: 'igwsteedman', text: 'We do not bring that up with Captain Jackson.' },
      ],
    },
    {
      id: 'late',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12 && s.ferried === undefined,
      lines: [
        { speaker: 'pope', text: 'It is broad daylight, Commodore Foote, and I can see the whole river at Watson\'s Landing. There is still no gunboat on it.', to: 'foote' },
        { speaker: 'foote', text: 'You are welcome to swim across, General Pope.', to: 'pope' },
      ],
    },
    {
      id: 'lake',
      trigger: 'afterAction',
      when: (s) => s.ferried !== undefined && left(s, 'confederate') < 0.6,
      lines: [
        { speaker: 'lmwalker', text: 'Some of our men are trying to get away by wading into Reelfoot Lake, General Mackall. They say that there is still a Confederacy on the other side.', to: 'mackall', places: ['Reelfoot Lake'] },
        { speaker: 'mackall', text: 'How deep is the lake, General Walker?', to: 'lmwalker' },
        { speaker: 'lmwalker', text: 'The men have not come back to say, General Mackall.', to: 'mackall' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because the Texans were stopped at Glorieta Pass, nobody has to send troops to Colorado, and the crews and the money go to the rivers: the ironclad Cincinnati is repaired in time, and joins Flag Officer Foote's flotilla.",
      unit: { id: 'u_cincinnati', side: 'union', type: 'ironclad', name: 'USS Cincinnati', leader: 'Cmdr. Roger Stembel', x: 17, y: 0, hp: 80, order: above(17, 5) },
    },
    confederate: {
      text: 'Because the way to the gold fields of Colorado is open, nobody dares to call the river squadron away from the Mississippi: the Livingston stays below the island with the others.',
      unit: { id: 'c_livingston', side: 'confederate', type: 'gunboat', name: 'CSS Livingston', leader: 'Cmdr. R. F. Pinkney', x: 2, y: 14, hp: 54, order: post(2, 10, 2) },
    },
  },

  outro: {
    union: [
      { speaker: 'mackall', text: 'There is an army in front of me, the river beside me, and a lake behind me, and you have captured Tiptonville. I believe that is everything. General Pope, I surrender.', to: 'pope' },
      { speaker: 'pope', text: 'I have captured a whole army by going around behind it. I wonder that nobody has thought of doing it this way in Virginia.' },
      { speaker: 'narrator', text: 'On the same two days in April, at a church in Tennessee called Shiloh, more than twenty-three thousand men were killed, wounded or missing. Hardly any newspaper had room for Island No. 10.' },
    ],
    confederate: [
      { speaker: 'foote', text: 'I did say that Island No. 10 was too strong for my gunboats, General Pope. I have it in writing.', to: 'pope' },
      { speaker: 'mackall', text: 'Tell General Beauregard in Corinth that we have shut the Mississippi River to the Yankees. Ask him also for something to eat.' },
      { speaker: 'narrator', text: 'Tiptonville is still Confederate, and the Mississippi is still closed. In the real battle, two gunboats got past the island, General Pope crossed the river, and Mackall surrendered his whole garrison on April 8.' },
    ],
  },
};
