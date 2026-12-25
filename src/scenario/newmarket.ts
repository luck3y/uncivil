// New Market, Virginia, May 15, 1864
//
// One tile is roughly 130 yards. North is up, down the Shenandoah Valley. The river is on the left under its bluffs, the Valley Pike runs up
// the middle right, and Smith's Creek, in flood, is on the right. A unit is a regiment, a battalion or a battery.
//
// Breckinridge came north looking for a fight, and took Shirley's Hill, Manor's Hill and the town by noon. Sigel made his stand on Bushong's
// Hill with a third of his army still on the road behind him. When the middle of the Confederate line broke in front of the guns, the
// only men left to fill it were the 257 cadets of the Virginia Military Institute. They had walked eighty miles in the rain to get there.
//
// Dialog is dramatized. The real words in it, as they were reported:
//   Breckinridge: "They are only children" (Encyclopedia Virginia); "This will not do. ... I cannot expose them to such a fire as our center will
//     receive" (VMI); and "may God forgive me for the order" (American Battlefield Trust)
//   Sigel: "I dinks we fight him a little", to one of his gunners (Encyclopedia Virginia), here without the accent
//   Shipp: "it seemed impossible that any living creature could escape" (his report)
//   Halleck, of Sigel: "He will do nothing but run" (to Grant, May 17)
// The rest is made up.
//
// Main sources: Wikipedia's "Battle of New Market" and its orders of battle; Encyclopedia Virginia; the Virginia Museum of the Civil War; Sigel's
// letter in the history of the 12th West Virginia; and Charles Fitz-Simons, "Sigel's Fight at New Market".
//
// Map legend:  .=fields  f=woods and orchard  h=hill  u=deep mud  o=Bushong farm  t=New Market  ==Valley Pike  w=North Fork  ~=Smith's Creek  *=Bushong's Hill

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { NEW_MARKET_HISTORY } from './newmarketHistory';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const guard = (x: number, y: number, radius = 1, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
/** Holds its place in the line, until the enemy is on the hill. */
const line = (x: number, y: number, radius = 1): AIOrder => ({ kind: 'defend', x, y, radius, reserveFor: 'bushong', alarm: 1 });
const inMud = (s: GameState, id: string) => { const u = at(s, id); return !!u && s.terrain[u.y][u.x] === 'mud'; };

export const NEW_MARKET: Scenario = {
  id: 'new-market-1864',
  title: 'New Market',
  date: 'May 15, 1864',
  blurb:
    'The Union Maj. Gen. Franz Sigel is coming up the Shenandoah Valley of Virginia in the rain, with an army strung out for miles behind him. The Confederate Maj. Gen. John C. Breckinridge has fewer men and has decided to attack him anyway, at New Market. ' +
    'At the back of the Confederate line, in very clean uniforms, is a school.',
  history: NEW_MARKET_HISTORY,
  terrainNames: { water: 'North Fork of the Shenandoah', river: "Smith's Creek, in flood", road: 'Valley Pike', house: 'Bushong farm', town: 'New Market', mud: 'Field of Lost Shoes' },
  width: 20,
  height: 15,
  map: [
    'wwhf.....f..=....f~f',
    'wwh.........=.....~f',
    'wwhh...hh...=..h..~.',
    'wwhhhhh*hhh.=.hh..~f',
    'wwfhhhhhhhh.=..h..~f',
    'wwf.uuuuuuu.=.....~f',
    'wwf.uuuuuuu.=....f~f',
    'wwf..ffoff..=.....~.',
    'wwh..f..f...=..f..~f',
    'wwff..hh....=.....~f',
    'wwf..hhhh...=....f~.',
    'wwf...hh...t=t....~f',
    'wwf........t=t..f.~f',
    'wwf..hhh...t=t....~f',
    'wwfhhhhhh...=.....~f',
  ],
  labels: [
    { text: "Bushong's Hill", aka: ['the hill', 'that hill'], x: 7, y: 2.6, area: [[2, 2, 10, 4, 'h*']] },
    { text: 'Field of Lost Shoes', aka: ['the mud', 'the field', 'that field'], x: 7, y: 6.6, area: [[4, 5, 10, 6]] },
    { text: 'Bushong farm', aka: ['the orchard', 'the farm'], x: 7, y: 8.6, area: [[5, 7, 9, 8]] },
    { text: "Manor's Hill", x: 6.5, y: 10.6, area: [[5, 9, 8, 11, 'h']] },
    { text: "Shirley's Hill", x: 5.5, y: 14.4, area: [[3, 13, 8, 14, 'h']] },
    { text: 'New Market', aka: ['the town'], x: 12, y: 10.5, area: [[11, 11, 13, 13]] },
    { text: 'Valley Pike', aka: ['the pike'], x: 13.4, y: 5.6, area: [[12, 0, 12, 10]] },
    { text: "Smith's Creek", aka: ['the creek'], x: 17.4, y: 8.6, area: [[18, 0, 18, 14]] },
  ],
  firstSide: 'confederate',
  turnLimit: 12,
  turnLimitWinner: 'union',
  noRoutWhileWaiting: ['union'],
  storm: { from: 5, cut: 0.2 },
  routThreshold: { union: 0.18, confederate: 0.22 },
  objectives: [{ id: 'bushong', name: "Bushong's Hill", x: 7, y: 3, owner: 'union', capturedBy: 'confederate' }],
  nightfall: "General Breckinridge is out of ammunition and out of daylight. General Sigel still has Bushong's Hill, and nobody is more surprised than he is.",

  units: [
    // ---- Confederate: Wharton's brigade, on the left ----
    { id: 'c_51va', side: 'confederate', type: 'infantry', name: '51st Virginia', leader: 'Lt. Col. John Wolfe', x: 5, y: 13, hp: 98 },
    { id: 'c_62va', side: 'confederate', type: 'infantry', name: '62nd Virginia, Dismounted', leader: 'Col. George Smith', x: 8, y: 13, hp: 92 },
    { id: 'c_30va', side: 'confederate', type: 'sharpshooter', name: '30th Virginia Battalion, Sharpshooters', leader: 'Lt. Col. Lyle Clark', x: 7, y: 12, hp: 75 },
    { id: 'c_missouri', side: 'confederate', type: 'sharpshooter', name: "Woodson's Missourians", leader: 'Capt. Charles Woodson', x: 9, y: 12, hp: 46 },
    // ---- Confederate: Echols's brigade, under Patton, along the pike ----
    { id: 'c_22va', side: 'confederate', type: 'infantry', name: '22nd Virginia', leader: 'Col. George S. Patton', x: 10, y: 13, hp: 92 },
    { id: 'c_23va', side: 'confederate', type: 'infantry', name: '23rd Virginia Battalion', leader: 'Lt. Col. Clarence Derrick', x: 14, y: 13, hp: 86 },
    { id: 'c_26va', side: 'confederate', type: 'infantry', name: '26th Virginia Battalion', leader: 'Lt. Col. George Edgar', x: 6, y: 14, hp: 86 },
    // ---- Confederate: the cadets, kept back as long as possible ----
    { id: 'c_vmi', side: 'confederate', type: 'infantry', name: 'VMI Cadets', leader: 'Lt. Col. Scott Shipp', x: 8, y: 14, hp: 69, order: guard(8, 10, 1, 6) },
    // ---- Confederate: guns and horsemen ----
    { id: 'c_chapman', side: 'confederate', type: 'artillery', name: "Chapman's Battery", leader: 'Capt. George Chapman', x: 11, y: 14, hp: 86 },
    { id: 'c_blain', side: 'confederate', type: 'artillery', name: "Jackson's Battery and the VMI Guns", leader: 'Lt. Randolph Blain', x: 12, y: 14, hp: 81 },
    { id: 'c_mcclanahan', side: 'confederate', type: 'horse', name: "McClanahan's Horse Artillery", leader: 'Capt. John McClanahan', x: 15, y: 14, hp: 75 },
    { id: 'c_18cav', side: 'confederate', type: 'cavalry', name: '18th Virginia Cavalry', leader: 'Col. George Imboden', x: 16, y: 13, hp: 81 },

    // ---- Union: Moor's advance guard, already too far forward ----
    { id: 'u_18ct', side: 'union', type: 'infantry', name: '18th Connecticut', leader: 'Maj. Henry Peale', x: 6, y: 9, hp: 60, order: line(9, 4) },
    { id: 'u_123oh', side: 'union', type: 'infantry', name: '123rd Ohio', leader: 'Maj. Horace Kellogg', x: 8, y: 10, hp: 60, order: line(11, 4) },
    { id: 'u_wynkoop', side: 'union', type: 'cavalry', name: "Wynkoop's Cavalry", leader: 'Col. John Wynkoop', x: 14, y: 10, hp: 55, order: line(14, 4, 2) },
    // ---- Union: Thoburn's brigade on the hill ----
    { id: 'u_34ma', side: 'union', type: 'infantry', name: '34th Massachusetts', leader: 'Col. George Wells', x: 5, y: 4, hp: 72, order: line(5, 4) },
    { id: 'u_1wv', side: 'union', type: 'infantry', name: '1st West Virginia', leader: 'Lt. Col. Jacob Weddle', x: 7, y: 4, hp: 64, order: line(7, 4) },
    { id: 'u_54pa', side: 'union', type: 'infantry', name: '54th Pennsylvania', leader: 'Col. Jacob Campbell', x: 10, y: 4, hp: 68, order: line(10, 4) },
    { id: 'u_12wv', side: 'union', type: 'infantry', name: '12th West Virginia', leader: 'Col. William Curtis', x: 5, y: 2, hp: 60, order: line(6, 2) },
    // ---- Union: the guns ----
    { id: 'u_carlin', side: 'union', type: 'artillery', name: "Carlin's Battery, West Virginia Artillery", leader: 'Capt. John Carlin', x: 3, y: 4, hp: 64, order: line(3, 4) },
    { id: 'u_snow', side: 'union', type: 'artillery', name: "Snow's Battery, Maryland Artillery", leader: 'Capt. Alonzo Snow', x: 4, y: 3, hp: 64, order: line(4, 3) },
    { id: 'u_kleiser', side: 'union', type: 'artillery', name: "Von Kleiser's Battery, New York Artillery", leader: 'Capt. Alfred von Kleiser', x: 8, y: 4, hp: 64, order: line(8, 4) },
    { id: 'u_ewing', side: 'union', type: 'artillery', name: "Ewing's Battery, West Virginia Artillery", leader: 'Capt. Chatham Ewing', x: 13, y: 4, hp: 55, order: line(13, 3) },
    // ---- Union: Stahel's cavalry, by the pike ----
    { id: 'u_tibbits', side: 'union', type: 'cavalry', name: "Tibbits's New York Cavalry", leader: 'Col. William Tibbits', x: 14, y: 2, hp: 64, order: line(14, 3, 2) },
    { id: 'u_signal', side: 'union', type: 'signal', name: 'Signal Station, Bushong\'s Hill', leader: 'Signal officers of the department', x: 4, y: 4, hp: 40, order: { kind: 'hold', radius: 0 } },
  ],

  reinforcements: [
    {
      turn: 7, side: 'union',
      units: [{ id: 'u_dupont', side: 'union', type: 'artillery', name: "Du Pont's Battery, 5th U.S. Artillery", leader: 'Capt. Henry du Pont', x: 12, y: 0, hp: 72, order: line(10, 2) }],
    },
    {
      turn: 9, side: 'union',
      units: [{ id: 'u_116oh', side: 'union', type: 'infantry', name: '116th Ohio', leader: 'Col. James Washburn', x: 12, y: 0, hp: 68, order: guard(7, 3, 2) }],
    },
  ],

  characters: [
    { id: 'sigel', name: 'Franz Sigel', title: 'Maj. Gen., Department of West Virginia', side: 'union', at: { x: 6, y: 3 } },
    { id: 'stahel', name: 'Julius Stahel', title: 'Maj. Gen., cavalry', side: 'union', units: ['u_wynkoop', 'u_tibbits'], at: { x: 13, y: 2 } },
    { id: 'thoburn', name: 'Joseph Thoburn', title: 'Col., 2nd Brigade', side: 'union', units: ['u_34ma', 'u_1wv', 'u_54pa', 'u_12wv'], at: { x: 8, y: 3 } },
    { id: 'hadupont', name: 'Henry A. du Pont', title: 'Capt., 5th U.S. Artillery', side: 'union', units: ['u_dupont'], at: { x: 12, y: 0 } },
    { id: 'breckinridge', name: 'John C. Breckinridge', title: 'Maj. Gen., commanding in the Valley', side: 'confederate', at: { x: 9, y: 14 } },
    { id: 'wharton', name: 'Gabriel C. Wharton', title: 'Brig. Gen., brigade commander', side: 'confederate', units: ['c_51va', 'c_62va', 'c_30va', 'c_missouri'] },
    { id: 'gspatton', name: 'George S. Patton', title: "Col., Echols's Brigade", side: 'confederate', units: ['c_22va', 'c_23va', 'c_26va'] },
    { id: 'imboden', name: 'John D. Imboden', title: 'Brig. Gen., cavalry', side: 'confederate', units: ['c_18cav', 'c_mcclanahan'] },
    { id: 'shipp', name: 'Scott Shipp', title: 'Lt. Col., Commandant of Cadets', side: 'confederate', units: ['c_vmi'] },
    { id: 'narrator', name: 'May 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Franz Sigel, and you command the Union army in the Shenandoah Valley, or the part of it that is here. The rest is on the road behind you, and everybody says that it is just coming.",
      "Two regiments and some cavalry are far out in front, near the town of New Market. They were told to come back. Bring them to Bushong's Hill, at the top left of the map, before they are caught.",
      "Your cannon are on Bushong's Hill. In front of it is a plowed field after days of rain. It takes foot soldiers 2 moves to cross each tile of it, and there is no cover there at all.",
      'A thunderstorm breaks on turn 5. After that, fire from more than one tile away and all fire back at an attacker does 20% less damage.',
      "Capt. Henry du Pont's battery comes down the Valley Pike on turn 7, and the 116th Ohio on turn 9.",
      "VICTORY: If you still hold Bushong's Hill at the end of turn 12, or if you reduce the Confederates below 22% of their strength, then you have won.",
      "DEFEAT: If you lose Bushong's Hill, or if your army falls below 18% of its strength after turn 9, then you will lose.",
    ],
    confederate: [
      'You are Maj. Gen. John C. Breckinridge, and you command what there is of a Confederate army in the Shenandoah Valley. General Lee needs the wheat that is growing here, and cannot send you anybody.',
      "The Union Maj. Gen. Franz Sigel has more men, but they are not all here yet. Catch his two regiments near New Market if you can, and then capture Bushong's Hill, at the top left of the map, where his cannon are.",
      'In front of the hill is a plowed field after days of rain. It takes foot soldiers 2 moves to cross each tile of it, and there is no cover there at all. The orchard and the Bushong farm are the last cover before it.',
      'A thunderstorm breaks on turn 5. After that, fire from more than one tile away and all fire back at an attacker does 20% less damage. Get close.',
      'The cadets of the Virginia Military Institute are in reserve. Their average age is eighteen. You would rather not use them.',
      "VICTORY: If you capture Bushong's Hill with infantry (it takes two or more turns) by the end of turn 12, or if you reduce the Union army below 18% of its strength after turn 9, then you have won.",
      'DEFEAT: If you have not captured the hill by then, or if your army falls below 22% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is a wet Sunday morning in the Shenandoah Valley of Virginia. In New Market the people are in their cellars instead of in church.', places: ['New Market'] },
        { speaker: 'breckinridge', text: 'I have waited all morning for General Sigel to attack us, and he will not. Well, then. I can attack and whip him here, and I will do it.', to: 'wharton' },
        { speaker: 'wharton', text: 'And the boys from the Virginia Military Institute, General Breckinridge? They have marched eighty miles, and they would like to know what for.', to: 'breckinridge' },
        { speaker: 'breckinridge', text: 'They are only children, General Wharton. Keep them in the rear.', to: 'wharton' },
      ],
    },
    {
      id: 'sigel_plans',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'sigel', text: 'General Stahel, I sent you to New Market with an order for everybody to go back.', to: 'stahel' },
        { speaker: 'stahel', text: 'Yes, General Sigel. But the position here was so good.', to: 'sigel' },
        { speaker: 'sigel', text: 'So. Then I think we stay on Bushong\'s Hill, and fight them a little.', to: 'stahel', places: ["Bushong's Hill"] },
      ],
    },
    {
      id: 'patton',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3 && !!at(s, 'c_22va'),
      lines: [
        { speaker: 'gspatton', text: 'General Breckinridge, my regiment is on its way through New Market. A lady has offered my whole regiment breakfast, and I have had to tell her that we are attacking.', to: 'breckinridge', places: ['New Market'] },
        { speaker: 'narrator', text: 'Colonel George Patton has a son of seven at home. The son will have a son of his own, also called George, who will command tanks in another war, and will also be in a hurry.' },
      ],
    },
    {
      id: 'where_are_they',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'sigel', text: 'The 28th and the 116th Ohio have arrived, yes? It has been reported to me that they have arrived.', to: 'thoburn' },
        { speaker: 'thoburn', text: 'I would have noticed them, General Sigel. That is fifteen hundred men.', to: 'sigel' },
        { speaker: 'narrator', text: 'The two regiments are still on the road, waiting for somebody to send them an order.' },
      ],
    },
    {
      id: 'storm',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [{ speaker: 'narrator', text: 'The storm breaks over the valley. The thunder is so loud that nobody can tell which of it is Sigel.' }],
    },
    {
      id: 'german',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'sigel', text: 'Vorwärts! Die Kanonen dort hinüber! Schnell, schnell!', to: 'thoburn' },
        { speaker: 'thoburn', text: 'Does anybody here know what we have just been ordered to do?' },
        { speaker: 'narrator', text: 'General Sigel said: "Forward! The cannon over there! Quickly!" In the excitement he gave his orders in German. His staff that day was mostly from West Virginia.' },
      ],
    },
    {
      id: 'the_boys',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6 && !!at(s, 'c_vmi'),
      lines: [
        { speaker: 'wharton', text: 'There is a gap in the middle of our line, by the Bushong farm, General Breckinridge, and nobody left to fill it. Only the cadets.', to: 'breckinridge', places: ['Bushong farm'] },
        { speaker: 'breckinridge', text: 'I cannot send boys into such a fire, General Wharton.', to: 'wharton' },
        { speaker: 'wharton', text: 'Then the battle is lost, sir.', to: 'breckinridge' },
        { speaker: 'breckinridge', text: 'Put the boys in, Colonel Shipp. And may God forgive me for the order.', to: 'shipp' },
      ],
    },
    {
      id: 'lost_shoes',
      trigger: 'afterAction',
      when: (s) => inMud(s, 'c_vmi'),
      lines: [
        { speaker: 'shipp', text: 'Stay together, gentlemen! Never mind your shoes!', places: ['Field of Lost Shoes'] },
        { speaker: 'narrator', text: 'The mud pulls the shoes off the cadets\' feet, and they go on in their socks. It has been the Field of Lost Shoes ever since.' },
      ],
    },
    {
      id: 'mud_others',
      trigger: 'afterAction',
      when: (s) => ['c_51va', 'c_62va', 'c_22va', 'c_26va'].some((id) => inMud(s, id)),
      lines: [{ speaker: 'wharton', text: 'Keep moving! If you stop in this field you will have to be planted!', places: ['Field of Lost Shoes'] }],
    },
    {
      id: 'dupont_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'hadupont', text: 'I bring my battery of cannon, General Sigel. Nobody has sent for us, so I thought that we had better come.', to: 'sigel', places: ['Valley Pike'] },
        { speaker: 'narrator', text: 'Captain Henry du Pont was first in his class at West Point. His family makes the gunpowder.' },
      ],
    },
    {
      id: 'stahel_charge',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6 && !!(at(s, 'u_tibbits') || at(s, 'u_wynkoop')),
      lines: [
        { speaker: 'stahel', text: 'Now my cavalry could charge the Confederates, General Sigel. The Valley Pike is a beautiful road for it.', to: 'sigel', places: ['Valley Pike'] },
        { speaker: 'sigel', text: 'And their cannon, General Stahel?', to: 'stahel' },
        { speaker: 'stahel', text: 'Yes, their cannon are on the road also.', to: 'sigel' },
      ],
    },
    {
      id: 'creek',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8 && !!at(s, 'c_18cav'),
      lines: [
        { speaker: 'imboden', text: 'I meant to cross Smith\'s Creek with my cavalry, ride around the Yankees and burn the bridge behind them, General Breckinridge. The creek is over its banks. So is the plan.', to: 'breckinridge', places: ["Smith's Creek"] },
      ],
    },
    {
      id: 'capturing',
      trigger: 'afterAction',
      when: (s) => { const o = s.objectives[0]; return o.capturePoints < 20 && o.owner !== o.capturedBy; },
      lines: [
        { speaker: 'sigel', text: 'The Confederates are capturing Bushong\'s Hill! How can they be here, Colonel Thoburn? There is a field of mud there!', to: 'thoburn', places: ["Bushong's Hill"] },
        { speaker: 'thoburn', text: 'They have walked across it, General Sigel. Some of them have no shoes on.', to: 'sigel' },
      ],
    },
    {
      id: 'cadets_lost',
      trigger: 'afterAction',
      when: (s) => s.fielded.confederate > 0 && !at(s, 'c_vmi'),
      lines: [
        { speaker: 'narrator', text: 'The cadets of the Virginia Military Institute are out of the fight. The youngest of them is fifteen.' },
        { speaker: 'breckinridge', text: 'I gave that order. Nobody else did.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'shipp', text: 'It seemed impossible that any living creature could escape that fire.', to: 'breckinridge' },
        { speaker: 'breckinridge', text: 'A good many have not, Colonel Shipp. Close the gaps in the line.', to: 'shipp' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'union') < 0.5,
      lines: [
        { speaker: 'thoburn', text: 'Half of our men are gone, General Sigel, and the other half are looking at the road.', to: 'sigel', places: ['Valley Pike'] },
        { speaker: 'sigel', text: 'I know this road, Colonel Thoburn. I have retreated on it before.', to: 'thoburn' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because General Lee was beaten at Spotsylvania, nobody is watching the roads for him, and for once an order reaches everybody: the 28th Ohio is on Bushong\'s Hill from the start.',
      unit: { id: 'u_28oh', side: 'union', type: 'infantry', name: '28th Ohio', leader: 'Lt. Col. Gottfried Becker', x: 9, y: 2, hp: 60, order: line(9, 3) },
    },
    confederate: {
      text: 'Because General Lee held on at Spotsylvania, he does not have to call for the last men in the Valley: the farmers of the Augusta and Rockingham Reserves are here with their own rifles.',
      unit: { id: 'c_reserves', side: 'confederate', type: 'infantry', name: 'Augusta and Rockingham Reserves', leader: 'Col. William Harman', x: 15, y: 12, hp: 57 },
    },
  },

  outro: {
    union: [
      { speaker: 'sigel', text: 'We have won? Send to General Grant that we have won. Send it twice. He will not believe the first one.', to: 'stahel' },
      { speaker: 'thoburn', text: 'There are boys among the Confederates we fought today, General Sigel. I mean boys.', to: 'sigel', places: ['Field of Lost Shoes'] },
      { speaker: 'narrator', text: 'In the real battle General Sigel was beaten. He lost 841 men and five cannon, and did not stop until Strasburg, thirty miles away. "He will do nothing but run," General Halleck wrote to General Grant. "He never did anything else." Four days later he was replaced.' },
    ],
    confederate: [
      { speaker: 'breckinridge', text: 'Young gentlemen, I have you to thank for this victory. I wish that I did not.', to: 'shipp' },
      { speaker: 'shipp', text: 'They would like to know whether they may keep one of the Yankee cannon, General Breckinridge.', to: 'breckinridge' },
      { speaker: 'narrator', text: 'In the real battle ten of the 257 cadets were killed or died of their wounds. Every May 15 the Institute calls their names, and for each of them a cadet answers: "Died on the field of honor, sir."' },
    ],
  },
};
