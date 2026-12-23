// First Battle of Winchester, Virginia, May 25, 1862
//
// One tile is roughly 200 yards. North is up. The town is at the top, with the depot, and the Martinsburg Pike goes out of it to the west edge
// and on to the Potomac. The Valley Pike comes up from the south, and the Front Royal Road from the southeast. Bower's Hill is west of the
// Valley Pike, and Camp Hill between the two roads. A unit is a regiment or two, or a battery or two.
//
// Stonewall Jackson had taken Front Royal behind Nathaniel Banks's back, and Banks had raced him to Winchester with 500 wagons. He got there
// first, by a few hours. At dawn he had to keep about 16,000 men away from the road north with about 6,500, until the wagons were gone. So the
// wagons decide the battle: four of the six have to leave by the Martinsburg Pike. In the real battle his line broke, and most of the wagons
// got away in spite of it: he counted 55 lost.
//
// Dialog is dramatized. The real words in it, as they were reported:
//   Jackson: "Attack at daylight" (his note to Ewell, under a sketch of the ground); "Very well, I will send you up Taylor" (to Winder); "You must
//     carry it" and "I am afraid you are a wicked fellow" (to Taylor); "Never was there such a chance for cavalry. Oh that my cavalry was in place!"
//   Taylor: "What the hell are you dodging for? If there is any more of it, you will be halted under this fire for an hour!"
//   Williams: his men were "as cool and cheerful as if preparing for a review"
//   The lady who said "Oh! you are too late--too late!", and the soldier of the 8th Louisiana who kissed her and said "Madame! je n'arrive jamais trop
//     tard" (I never come too late), are in Taylor's memoirs. So is the bluebird with the worm.
//   Wheat's "I will put my case on record" is what he told a surgeon after Bull Run.
// The rest is made up.
//
// Main sources: Wikipedia's "First Battle of Winchester", its orders of battle and "Jackson's Valley campaign"; Richard Taylor's "Destruction
// and Reconstruction" (1879); and "Stonewall in Town" by Peter Cozzens on HistoryNet.
//
// Map legend:  .=wheat and grass  f=woods  h=hill  s=stone walls  o=farms  t=Winchester  ==the pikes  #=railroad  B=bridges  ~=Abrams Creek  F=shallow places

import type { AIOrder, GameState, Scenario, Side, UnitSpec } from '../engine/types';
import { WINCHESTER_HISTORY } from './winchesterHistory';

const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const guard = (x: number, y: number, radius = 1): AIOrder => ({ kind: 'defend', x, y, radius });
const waits = (x: number, y: number, untilTurn: number, then?: AIOrder): AIOrder => ({ kind: 'defend', x, y, radius: 1, untilTurn, then });
const GO: AIOrder = { kind: 'exit' };
const wagon = (n: number, name: string, leader: string, x: number): UnitSpec => ({ id: `u_wagons${n}`, side: 'union', type: 'wagon', name, leader, x, y: 0, hp: 60, order: GO });
/** Whether a wagon has been taken: it came out on an earlier turn, and is neither on the map nor away. */
const caught = (s: GameState) => [4, 4, 5, 5, 7, 7].some((due, i) => s.turn > due && !at(s, `u_wagons${i + 1}`) && !s.escaped.includes(`u_wagons${i + 1}`));
/** Around Bower's Hill to the Martinsburg Pike, to catch wagons. */
const PIKE: AIOrder = { kind: 'defend', x: 4, y: 2, radius: 3 };
/** Over the creek and up Bower's Hill. */
const LOUISIANA = ['c_8la', 'c_6la', 'c_tigers'];
const upTheHill = (s: GameState) => LOUISIANA.some((id) => { const u = at(s, id); return !!u && u.y <= 9; });

export const WINCHESTER: Scenario = {
  id: 'winchester-1862',
  title: 'First Winchester',
  date: 'May 25, 1862',
  blurb:
    'Stonewall Jackson has come round behind Nathaniel Banks, and Banks has run for Winchester with every wagon he owns. ' +
    'It is Sunday, before breakfast, there is fog in the wheat, and one road north is still open. Six thousand men have to keep it open until the wagons are gone.',
  history: WINCHESTER_HISTORY,
  terrainNames: { river: 'Abrams Creek', town: 'Winchester', house: 'Farm', hill: 'Hills', lane: 'Stone walls', ford: 'Shallow place', rail: 'Winchester & Potomac Railroad' },
  width: 22,
  height: 15,
  map: [
    'f..f...f..tt.t#tt..f..',
    '==========t====tt...f.',
    '..f..f..f..t=t=.tf....',
    'f....f....t==t==t.f...',
    '.f..h...hh.=tt.==...ff',
    '...hh..hh..=hh..==.f..',
    '.f.hhsssh.==.h...==.s.',
    'f.hhh.....=..sss..====',
    '..hhh.f..==.o...s.=..f',
    '~~~.hh..f=..f....h=.f.',
    '..~F~F~~FB~~F~~F~~B~F~',
    'f..h.hh.h=h..f...h=.f.',
    '..f.hh..h=h.f..hh.=o..',
    '.f....f..=...f....==.f',
    'f..f..f..=..f..f...=..',
  ],
  labels: [
    { text: 'Winchester', aka: ['the town'], x: 12, y: 1.4, area: [[10, 0, 16, 4]] },
    { text: 'Depot', aka: ['the depot'], x: 17.6, y: 0.5, area: [[13, 0, 15, 1]] },
    { text: 'Martinsburg Pike', aka: ['the Martinsburg Pike', 'the road north'], x: 4, y: 0.4, area: [[0, 1, 9, 1]] },
    { text: "Bower's Hill", aka: ['that hill', 'the ridge'], x: 3.6, y: 7.6, area: [[2, 5, 8, 9]] },
    { text: 'Camp Hill', x: 13, y: 5.4, area: [[12, 5, 13, 6]] },
    { text: 'Valley Pike', aka: ['the Valley Pike'], x: 9.4, y: 13.4, area: [[9, 5, 11, 14, '=B']] },
    { text: 'Front Royal Road', aka: ['the Front Royal Road'], x: 18.4, y: 13.6, area: [[15, 3, 19, 14, '=B']] },
    { text: 'Abrams Creek', aka: ['the creek'], x: 13.4, y: 10.4, area: [[2, 10, 21, 10]] },
  ],
  firstSide: 'confederate',
  turnLimit: 10,
  turnLimitWinner: 'confederate',
  routThreshold: { union: 0.12, confederate: 0.15 },
  objectives: [],
  dark: { until: 3, cut: 0.4, fog: true },
  exit: { side: 'union', x: 0, rows: [0, 2], by: 'the west edge', need: 4, civilians: true, what: "Banks's wagons" },
  nightfall: "Jackson's whole army has come up, and Banks's wagons are still in Winchester. The Confederates will be eating out of them for a month.",

  units: [
    // ---- Confederate: Jackson's division, on the Valley Pike ----
    { id: 'c_5va', side: 'confederate', type: 'infantry', name: '2nd and 5th Virginia', leader: 'Col. William Baylor', x: 8, y: 12, hp: 82 },
    { id: 'c_27va', side: 'confederate', type: 'infantry', name: '4th, 27th and 33rd Virginia', leader: 'Col. John Neff', x: 10, y: 12, hp: 84 },
    { id: 'c_campbell', side: 'confederate', type: 'infantry', name: "Campbell's Virginians", leader: 'Col. John Campbell', x: 11, y: 13, hp: 76, order: waits(10, 11, 3) },
    { id: 'c_fulkerson', side: 'confederate', type: 'infantry', name: "Fulkerson's Virginians", leader: 'Col. Samuel Fulkerson', x: 7, y: 13, hp: 78, order: waits(6, 11, 3) },
    { id: 'c_elzey', side: 'confederate', type: 'infantry', name: "Elzey's Brigade", leader: 'Brig. Gen. Arnold Elzey', x: 9, y: 14, hp: 86, order: waits(9, 12, 5) },
    // ---- Confederate: Taylor's Louisianans, behind the hill ----
    { id: 'c_8la', side: 'confederate', type: 'infantry', name: '8th and 9th Louisiana', leader: 'Col. Henry Kelly', x: 5, y: 13, hp: 90, order: waits(4, 11, 2, PIKE) },
    { id: 'c_6la', side: 'confederate', type: 'infantry', name: '6th and 7th Louisiana', leader: 'Col. Isaac Seymour', x: 6, y: 14, hp: 90, order: waits(5, 11, 2, PIKE) },
    { id: 'c_tigers', side: 'confederate', type: 'infantry', name: "Wheat's Louisiana Tigers", leader: 'Maj. Roberdeau Wheat', x: 4, y: 14, hp: 61, order: waits(3, 11, 2, PIKE) },
    { id: 'c_scott', side: 'confederate', type: 'infantry', name: "Scott's Virginians", leader: 'Col. William Scott', x: 3, y: 13, hp: 71, order: waits(3, 12, 4) },
    // ---- Confederate: Ewell, on the Front Royal Road ----
    { id: 'c_21nc', side: 'confederate', type: 'infantry', name: '21st North Carolina', leader: 'Col. William Kirkland', x: 18, y: 11, hp: 76 },
    { id: 'c_21ga', side: 'confederate', type: 'infantry', name: '21st Georgia', leader: 'Col. John Mercer', x: 17, y: 13, hp: 74 },
    { id: 'c_15al', side: 'confederate', type: 'infantry', name: '15th Alabama and 16th Mississippi', leader: 'Col. James Cantey', x: 19, y: 13, hp: 84, order: waits(19, 11, 3) },
    { id: 'c_1md', side: 'confederate', type: 'infantry', name: '1st Maryland (C.S.)', leader: 'Col. Bradley Johnson', x: 15, y: 13, hp: 63 },
    // ---- Confederate: guns ----
    { id: 'c_poague', side: 'confederate', type: 'artillery', name: 'Rockbridge Artillery', leader: 'Capt. William Poague', x: 8, y: 11, hp: 76 },
    { id: 'c_carpenter', side: 'confederate', type: 'artillery', name: "Carpenter's and Cutshaw's Batteries", leader: 'Capt. Joseph Carpenter', x: 10, y: 13, hp: 74 },
    { id: 'c_courtney', side: 'confederate', type: 'artillery', name: "Courtney's Battery", leader: 'Lt. Joseph Latimer', x: 17, y: 11, hp: 74 },

    // ---- Union: Gordon's brigade, by Bower's Hill ----
    { id: 'u_2ma', side: 'union', type: 'infantry', name: '2nd Massachusetts', leader: 'Lt. Col. George Andrews', x: 6, y: 6, hp: 76, order: guard(6, 6) },
    { id: 'u_3wi', side: 'union', type: 'infantry', name: '3rd Wisconsin', leader: 'Col. Thomas Ruger', x: 8, y: 6, hp: 74, order: guard(8, 6) },
    { id: 'u_27in', side: 'union', type: 'infantry', name: '27th Indiana', leader: 'Col. Silas Colgrove', x: 7, y: 5, hp: 72, order: guard(5, 5) },
    { id: 'u_29pa', side: 'union', type: 'infantry', name: '29th Pennsylvania', leader: 'Col. John Murphy', x: 9, y: 5, hp: 68, order: guard(4, 5) },
    // ---- Union: Donnelly's brigade, by the Front Royal Road ----
    { id: 'u_5ct', side: 'union', type: 'infantry', name: '5th Connecticut', leader: 'Lt. Col. George Chapman', x: 15, y: 7, hp: 70, order: guard(15, 7) },
    { id: 'u_28ny', side: 'union', type: 'infantry', name: '28th New York', leader: 'Lt. Col. Edwin Brown', x: 14, y: 7, hp: 68, order: guard(14, 7) },
    { id: 'u_46pa', side: 'union', type: 'infantry', name: '46th Pennsylvania', leader: 'Col. Joseph Knipe', x: 16, y: 8, hp: 70, order: guard(16, 7) },
    // ---- Union: whoever else was in the town ----
    { id: 'u_10me', side: 'union', type: 'infantry', name: '10th Maine', leader: 'Col. George Beal', x: 11, y: 5, hp: 68, order: guard(10, 6) },
    { id: 'u_8ny', side: 'union', type: 'sharpshooter', name: '8th New York Cavalry, on foot', leader: 'Lt. Col. Charles Babbitt', x: 12, y: 4, hp: 48, order: guard(11, 4) },
    // ---- Union: Hatch's horsemen and the guns ----
    { id: 'u_1vt', side: 'union', type: 'cavalry', name: '1st Vermont and 1st Maryland Cavalry', leader: 'Col. Charles Tompkins', x: 4, y: 3, hp: 62, order: guard(3, 4, 2) },
    { id: 'u_5ny', side: 'union', type: 'cavalry', name: '5th New York and 1st Michigan Cavalry', leader: 'Col. Othniel De Forest', x: 9, y: 3, hp: 62, order: guard(6, 3, 2) },
    { id: 'u_peabody', side: 'union', type: 'artillery', name: 'Battery M, 1st New York', leader: 'Lt. James Peabody', x: 8, y: 5, hp: 70, order: guard(8, 5) },
    { id: 'u_crosby', side: 'union', type: 'artillery', name: 'Battery F, 4th U.S. Artillery', leader: 'Lt. Franklin Crosby', x: 13, y: 5, hp: 70, order: guard(13, 5) },
  ],

  reinforcements: [
    { turn: 4, side: 'union', units: [wagon(1, 'Hospital Wagons', 'The sick, sent off first', 13), wagon(2, 'Ammunition Train', 'Quite a lot, now', 15)] },
    { turn: 5, side: 'union', units: [wagon(3, 'Commissary Wagons', 'Three hundred kinds of beans', 13), wagon(4, "Quartermaster's Wagons", 'Boots, for people who have some', 15)] },
    { turn: 7, side: 'union', units: [wagon(5, 'Headquarters Wagons', "General Banks's speeches", 13), wagon(6, "Sutlers' Wagons", 'Unpaid bills', 15)] },
    {
      turn: 7, side: 'confederate',
      units: [
        { id: 'c_steuart', side: 'confederate', type: 'cavalry', name: '2nd and 6th Virginia Cavalry', leader: 'Brig. Gen. George Steuart', x: 21, y: 7, hp: 69 },
      ],
    },
  ],

  characters: [
    { id: 'banks', name: 'Nathaniel P. Banks', title: 'Maj. Gen., Department of the Shenandoah', side: 'union', at: { x: 12, y: 2 } },
    { id: 'aswilliams', name: 'Alpheus S. Williams', title: 'Brig. Gen., First Division', side: 'union', units: ['u_5ct', 'u_28ny', 'u_46pa', 'u_10me', 'u_crosby'] },
    { id: 'ghgordon', name: 'George H. Gordon', title: 'Col., Third Brigade', side: 'union', units: ['u_2ma', 'u_3wi', 'u_27in', 'u_29pa', 'u_peabody'] },
    { id: 'jackson', name: 'Stonewall Jackson', title: 'Maj. Gen., Army of the Valley', side: 'confederate', at: { x: 9, y: 12 } },
    { id: 'cswinder', name: 'Charles S. Winder', title: 'Brig. Gen., Stonewall Brigade', side: 'confederate', units: ['c_5va', 'c_27va', 'c_poague'] },
    { id: 'rtaylor', name: 'Richard Taylor', title: 'Brig. Gen., Louisiana brigade', side: 'confederate', units: ['c_8la', 'c_6la'] },
    { id: 'crwheat', name: 'Roberdeau Wheat', title: 'Maj., Louisiana Tigers', side: 'confederate', units: ['c_tigers'] },
    { id: 'ewell', name: 'Richard S. Ewell', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_21nc', 'c_21ga', 'c_15al', 'c_1md'] },
    { id: 'jwlatimer', name: 'Joseph W. Latimer', title: "Lt., Courtney's Battery, aged 18", side: 'confederate', units: ['c_courtney'] },
    { id: 'narrator', name: 'May 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command General Banks's army, which has been running since yesterday morning. Stonewall Jackson is south of the town with more than twice as many men. You cannot beat him. You can be slow to leave.",
      'The wagons are being loaded at the depot, and come out on turns 4, 5 and 7, two at a time. They go through the town and out by the Martinsburg Pike, off the west edge of the map.',
      "Gordon's brigade is on the right, behind the stone walls by Bower's Hill. Donnelly's is on the left, across the Front Royal Road. In between are the Valley Pike and not very much.",
      'The hill is higher than you are. If the enemy goes around it, he comes out on the Martinsburg Pike, among the wagons. Any attack takes one, so keep the cavalry near the road.',
      'There is fog until the end of turn 3. Nobody can shoot straight beyond the next tile.',
      'VICTORY: Get four of the six wagons away by the Martinsburg Pike before the end of turn 10, or break the Confederate army (reduce it below 15% strength).',
      'DEFEAT: Three of the wagons are caught, or too few are away by then, or your army falls below 12% strength.',
    ],
    confederate: [
      "You command Stonewall Jackson's army. It marched until one in the morning, slept for two hours, and is not in the mood for a long battle.",
      "Banks is in Winchester with all the stores of the Shenandoah Valley, and he is loading them on wagons. They come out of the depot on turns 4, 5 and 7, and leave by the Martinsburg Pike, off the west edge of the map.",
      'Winder is on the Valley Pike, and Ewell on the Front Royal Road. They have the front door and the side door.',
      "Taylor's Louisianans are behind the hills on your left. Send them over the creek and around Bower's Hill, and they will come out on the Martinsburg Pike. Any attack takes a wagon.",
      'There is fog until the end of turn 3. Ashby and most of your cavalry are somewhere behind you, with some wagons that they found yesterday. A little of the rest comes on turn 7.',
      'VICTORY: Catch three of the six wagons, or keep them from getting away until the end of turn 10, or break the Union army (reduce it below 12% strength).',
      'DEFEAT: Four of the wagons leave by the Martinsburg Pike, or your army falls below 15% strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "Four o'clock on Sunday morning. General Ewell has a piece of paper from General Jackson. There is a map on it, and under the map three words." },
        { speaker: 'ewell', text: '"Attack at daylight." I cannot see my own horse. How will I know when it is daylight?', places: ['Front Royal Road'] },
        { speaker: 'jwlatimer', text: 'I could fire at the town, sir, and see whether anybody gets up.', to: 'ewell' },
        { speaker: 'ewell', text: 'How old are you, Lieutenant?', to: 'jwlatimer' },
        { speaker: 'jwlatimer', text: 'Eighteen, sir.', to: 'ewell' },
        { speaker: 'ewell', text: 'Then you will have the best eyes here. Go on.', to: 'jwlatimer' },
      ],
    },
    {
      id: 'banks_plans',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'ghgordon', text: "They are on Bower's Hill already, General. There was nobody up there but pickets.", to: 'banks', places: ["Bower's Hill"] },
        { speaker: 'banks', text: 'Why was there nobody up there but pickets?', to: 'ghgordon' },
        { speaker: 'ghgordon', text: 'You were having a bath, sir, and I did not like to ask.', to: 'banks' },
        { speaker: 'banks', text: 'We must develop their strength, gentlemen, until the wagons are clear.', to: 'aswilliams', places: ['Martinsburg Pike'] },
        { speaker: 'aswilliams', text: 'I believe that it is developed, General.', to: 'banks' },
      ],
    },
    {
      id: 'wagons_out',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'banks', text: 'There go the first of them. Keep to the right, and do not stop for anybody who offers you a drink of water!', places: ['Depot', 'Martinsburg Pike'] },
        { speaker: 'narrator', text: 'The people of Winchester have been looking forward to this morning for ten weeks. Some of them are at the windows, with pistols.', places: ['Winchester'] },
      ],
    },
    {
      id: 'winder_asks',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2 && LOUISIANA.some((id) => !!at(s, id)),
      lines: [
        { speaker: 'cswinder', text: 'He ought to be attacked on his right flank, General.', to: 'jackson', places: ["Bower's Hill"] },
        { speaker: 'jackson', text: 'Very well. I will send you up Taylor.', to: 'cswinder' },
        { speaker: 'jackson', text: 'You must carry it.', to: 'rtaylor', places: ["Bower's Hill"] },
        { speaker: 'rtaylor', text: 'By breakfast, sir. I am told that you have invited me to have it in Winchester.', to: 'jackson', places: ['Winchester'] },
        { speaker: 'narrator', text: 'General Jackson considers this. He does not remember inviting anybody.' },
      ],
    },
    {
      id: 'dodging',
      trigger: 'afterAction',
      when: (s) => upTheHill(s),
      lines: [
        { speaker: 'rtaylor', text: 'What the hell are you dodging for? If there is any more of it, you will be halted under this fire for an hour!', places: ["Bower's Hill"] },
        { speaker: 'jackson', text: 'I am afraid you are a wicked fellow.', to: 'rtaylor' },
        { speaker: 'narrator', text: 'A bluebird flies along the line with a worm in its beak, going home to breakfast. General Taylor will remember it better than the battle.' },
      ],
    },
    {
      id: 'cool',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && !!(at(s, 'u_5ct') || at(s, 'u_28ny') || at(s, 'u_46pa')),
      lines: [
        { speaker: 'aswilliams', text: "Look at Donnelly's men, General. As cool and cheerful as if preparing for a review.", to: 'banks', places: ['Front Royal Road'] },
        { speaker: 'banks', text: 'Then the fog is lifting?', to: 'aswilliams' },
        { speaker: 'aswilliams', text: 'It is, sir. I have counted nine regiments behind it, and I would have liked the fog to stay.', to: 'banks' },
      ],
    },
    {
      id: 'tigers',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5 && !!at(s, 'c_tigers') && s.units.some((u) => u.type === 'wagon'),
      lines: [
        { speaker: 'crwheat', text: 'Tigers! Those are wagons!', places: ['Martinsburg Pike'] },
        { speaker: 'rtaylor', text: 'Major Wheat, your men were in the wagons yesterday, and it took me two hours to get them out.', to: 'crwheat' },
        { speaker: 'crwheat', text: 'They went in to look for the enemy, General.', to: 'rtaylor' },
        { speaker: 'rtaylor', text: 'They came out in his trousers.', to: 'crwheat' },
      ],
    },
    {
      id: 'last_wagons',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'banks', text: 'Is that the last of it?', to: 'ghgordon', places: ['Depot'] },
        { speaker: 'ghgordon', text: 'All that has wheels, sir. The rest is on fire, or it is about to be Confederate.', to: 'banks' },
      ],
    },
    {
      id: 'first_away',
      trigger: 'afterAction',
      when: (s) => s.escaped.length === 1,
      lines: [
        { speaker: 'banks', text: 'One is away! The Potomac is that way, thirty-five miles. You cannot miss it!', places: ['Martinsburg Pike'] },
      ],
    },
    {
      id: 'three_away',
      trigger: 'afterAction',
      when: (s) => s.escaped.length === 3,
      lines: [
        { speaker: 'aswilliams', text: 'Three. One more, and we may all go home.', to: 'banks', places: ['Martinsburg Pike'] },
      ],
    },
    {
      id: 'wagon_caught',
      trigger: 'afterAction',
      when: (s) => caught(s),
      lines: [
        { speaker: 'cswinder', text: 'We have some of his wagons, General. There is a great deal of cheese.', to: 'jackson' },
        { speaker: 'jackson', text: 'Is there any ammunition?', to: 'cswinder' },
        { speaker: 'cswinder', text: 'It is under the cheese.', to: 'jackson' },
      ],
    },
    {
      id: 'cavalry',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'jackson', text: 'Never was there such a chance for cavalry. Oh that my cavalry was in place!', to: 'cswinder', places: ['Martinsburg Pike'] },
        { speaker: 'cswinder', text: "Steuart is coming, sir. He would not take the order from my staff officer. He said that it had to come from General Ewell.", to: 'jackson' },
        { speaker: 'jackson', text: 'And what did General Ewell say?', to: 'cswinder' },
        { speaker: 'ewell', text: 'I cannot repeat it on a Sunday.', to: 'jackson' },
      ],
    },
    {
      id: 'too_late',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'confederate' && u.x >= 10 && u.x <= 16 && u.y <= 3),
      lines: [
        { speaker: 'narrator', text: 'The Louisianans are in the streets. A lady runs out to them. "Oh! You are too late, too late!" A tall soldier of the 8th kisses her. "Madame," he says, "je n\'arrive jamais trop tard." I never come too late.', places: ['Winchester'] },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 2 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'ghgordon', text: 'My men are going through the town, General, and the ladies are shooting at them.', to: 'banks', places: ['Winchester'] },
        { speaker: 'banks', text: 'Have they no respect for the uniform?', to: 'ghgordon' },
        { speaker: 'ghgordon', text: 'I believe that it is what they aim at.', to: 'banks' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 2 && left(s, 'confederate') < 0.6,
      lines: [
        { speaker: 'ewell', text: 'Half of my men are asleep, sir. Some of them are asleep and advancing.', to: 'jackson' },
        { speaker: 'jackson', text: 'Then do not wake them.', to: 'ewell' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because the river fleet came through at Plum Point, there is somebody in Washington who is glad to answer a telegram: Collis and his Zouaves, who were cut off yesterday, are told the way round and are back in time.',
      unit: { id: 'u_collis', side: 'union', type: 'infantry', name: "Collis's Zouaves d'Afrique", leader: 'Capt. Charles Collis', x: 6, y: 3, hp: 56, order: guard(4, 4, 2) },
    },
    confederate: {
      text: 'Because the Yankee ironclads were beaten at Plum Point, there is good news to read to the troops, and Ashby has read it to his: some of the 7th Virginia Cavalry have come away from the captured wagons.',
      unit: { id: 'c_ashby', side: 'confederate', type: 'cavalry', name: "Ashby's 7th Virginia Cavalry", leader: 'Brig. Gen. Turner Ashby', x: 2, y: 14, hp: 61, order: waits(2, 12, 4) },
    },
  },

  outro: {
    union: [
      { speaker: 'aswilliams', text: 'The wagons are away, sir. So is most of the army. I cannot say in which order.', to: 'banks', places: ['Martinsburg Pike'] },
      { speaker: 'banks', text: 'I shall not call it a retreat, Williams.', to: 'aswilliams' },
      { speaker: 'aswilliams', text: 'What shall you call it?', to: 'banks' },
      { speaker: 'narrator', text: 'In the real battle the line broke by half past nine in the morning, and the army ran 35 miles to the Potomac in 14 hours. But of 500 wagons, Banks reported, only 55 were lost.' },
    ],
    confederate: [
      { speaker: 'jackson', text: 'Go back and tell the whole army to press forward to the Potomac!', to: 'cswinder' },
      { speaker: 'cswinder', text: 'The whole army has sat down, sir.', to: 'jackson' },
      { speaker: 'rtaylor', text: 'I believe that I was promised breakfast.', to: 'jackson', places: ['Winchester'] },
      { speaker: 'narrator', text: 'Jackson lost 400 men, and Banks more than 2,000 in three days, most of them prisoners. Lincoln kept back the troops who were on their way to help McClellan take Richmond. Jackson\'s men took so much food that they called Banks their commissary.' },
    ],
  },
};
