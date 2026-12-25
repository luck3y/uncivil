// Battle of Stones River (Murfreesboro), December 31, 1862 - January 3, 1863
//
// One tile is very roughly 350 yards. North is up. Stones River winds down the right
// side of the map. The Nashville Pike, Rosecrans's only road home, runs from Murfreesboro
// in the lower right to the upper left. Both generals planned to attack with their left.
// Bragg got up earlier.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields  ==road  f=cedar woods  h=hill  ~=river  F=ford  B=bridge
//              o=house  *=Nashville Pike and Murfreesboro

import { tents } from './scenery';
import type { GameState, Scenario, Side } from '../engine/types';
import { STONES_RIVER_HISTORY } from './stonesriverHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const STONES_RIVER: Scenario = {
  id: 'stones-river-1862',
  title: 'Stones River',
  date: 'Dec 31 - Jan 3, 1863',
  blurb:
    "It is New Year's Eve at Murfreesboro, Tennessee. The Union Maj. Gen. William Rosecrans has marched down from Nashville to fight the Confederate Gen. Braxton Bragg, and has ordered an attack for after breakfast. Bragg has ordered one for before breakfast. " +
    "At dawn ten thousand Confederates come out of the cedar woods, where the southern end of the Union army is still making coffee.",
  history: STONES_RIVER_HISTORY,
  terrainNames: { river: 'Stones River', ford: 'Ford', woods: 'Cedars', road: 'Road', bridge: 'Bridge' },
  width: 22,
  height: 15,
  map: [
    '..f..=...f.f...~..f...',
    '.f..f==..f.....~...f..',
    'f..f..==..f.f..~~..h..',
    '.f.f.f.==..f..f.F.hh..',
    '..f..f..*=.f....~~.h.f',
    'f..f..f..==..f.f.~..f.',
    '.f..ff.f..==..f..~h...',
    '..f.f.ff.f.==.ff.~.h.f',
    'f..f.f.fff.f==ff.F.f..',
    '===============..~..f.',
    '..f..f.ff..f.f==.~.f..',
    'f...f..f..f..f.==~f..f',
    '=================B===*',
    '.f..f..f..f..f.f.~..o.',
    'f..f..f..f..f..f.~.f..',
  ],
  labels: [
    { text: 'Nashville Pike', aka: ['the pike', 'our road'], x: 8, y: 4.6, area: [[5, 0, 15, 8, '=*'], [13, 9, 16, 11, '=']] },
    { text: 'Murfreesboro', x: 20.5, y: 12.6, area: [[21, 12, 21, 12]] },
    { text: 'Franklin Road', x: 3, y: 12, area: [[0, 12, 15, 12]] },
    { text: 'Wilkinson Pike', x: 3, y: 9, area: [[0, 9, 12, 9]] },
    { text: 'Round Forest', x: 14.5, y: 7.6, area: [[14, 7, 15, 8]] },
    { text: 'The Slaughter Pen', x: 8.5, y: 8, area: [[6, 7, 9, 8, 'f']] },
    { text: "McFadden's Ford", aka: ['the ford'], x: 16, y: 3 },
    { text: 'Stones River', aka: ['the river'], x: 17, y: 6, area: [[15, 0, 17, 14, '~FB']] },
  ],
  // the camps of McCook's corps, which the attack overran; just where each tent stood is a guess
  scenery: tents([3, 11], [4, 10], [6, 10], [8, 11], [9, 10]),
  firstSide: 'confederate',
  turnLimit: 14,
  turnLimitWinner: 'union',
  assault: 8,
  routThreshold: { union: 0.08, confederate: 0.06 },
  objectives: [
    { id: 'pike', name: 'Nashville Pike', x: 8, y: 4, owner: 'union', capturedBy: 'confederate' },
    { id: 'murfreesboro', name: 'Murfreesboro', x: 21, y: 12, owner: 'confederate', capturedBy: 'union' },
  ],

  units: [
    // ---- Union: McCook's right wing, at breakfast ----
    { id: 'u_willich', side: 'union', type: 'infantry', name: "Johnson's 1st Brigade (Willich)", leader: 'Brig. Gen. August Willich', x: 4, y: 11, hp: 87, order: { kind: 'defend', x: 6, y: 4, radius: 1 } },
    { id: 'u_kirk', side: 'union', type: 'infantry', name: "Johnson's 2nd Brigade (Kirk)", leader: 'Brig. Gen. Edward Kirk', x: 5, y: 11, hp: 87, order: { kind: 'defend', x: 7, y: 4, radius: 1 } },
    { id: 'u_baldwin', side: 'union', type: 'infantry', name: "Johnson's 3rd Brigade (Baldwin)", leader: 'Col. Philemon Baldwin', x: 5, y: 8, hp: 87, order: { kind: 'defend', x: 7, y: 5, radius: 1 } },
    { id: 'u_post', side: 'union', type: 'infantry', name: "Davis's 1st Brigade (Post)", leader: 'Col. Sidney Post', x: 6, y: 11, hp: 87, order: { kind: 'defend', x: 8, y: 5, radius: 1 } },
    { id: 'u_carlin', side: 'union', type: 'infantry', name: "Davis's 2nd Brigade (Carlin)", leader: 'Col. William Carlin', x: 7, y: 11, hp: 87, order: { kind: 'defend', x: 9, y: 6, radius: 1 } },
    { id: 'u_sill', side: 'union', type: 'infantry', name: "Sheridan's 1st Brigade (Sill)", leader: 'Brig. Gen. Joshua Sill', x: 8, y: 10, hp: 87, order: { kind: 'defend', x: 9, y: 6, radius: 1 } },
    { id: 'u_schaefer', side: 'union', type: 'infantry', name: "Sheridan's 2nd Brigade (Schaefer)", leader: 'Col. Frederick Schaefer', x: 9, y: 9, hp: 87, order: { kind: 'defend', x: 10, y: 6, radius: 1 } },
    { id: 'u_roberts', side: 'union', type: 'infantry', name: "Sheridan's 3rd Brigade (Roberts)", leader: 'Col. George Roberts', x: 10, y: 9, hp: 87, order: { kind: 'defend', x: 10, y: 7, radius: 1 } },
    { id: 'u_houghtaling', side: 'union', type: 'artillery', name: "Sheridan's Guns (Houghtaling)", leader: 'Capt. Charles Houghtaling', x: 8, y: 9, hp: 87, order: { kind: 'defend', x: 9, y: 5, radius: 1 } },
    { id: 'u_zahm', side: 'union', type: 'cavalry', name: "Zahm's Cavalry", leader: 'Col. Lewis Zahm', x: 3, y: 9, hp: 87, order: { kind: 'defend', x: 6, y: 3, radius: 1 } },
    // ---- Union: Thomas's center ----
    { id: 'u_miller', side: 'union', type: 'infantry', name: "Negley's 3rd Brigade (Miller)", leader: 'Col. John Miller', x: 11, y: 9, hp: 87, order: { kind: 'defend', x: 11, y: 7, radius: 1 } },
    { id: 'u_stanley', side: 'union', type: 'infantry', name: "Negley's 2nd Brigade (Stanley)", leader: 'Col. Timothy Stanley', x: 12, y: 10, hp: 87, order: { kind: 'defend', x: 12, y: 7, radius: 1 } },
    { id: 'u_shepherd', side: 'union', type: 'infantry', name: "Rousseau's Regulars (Shepherd)", leader: 'Lt. Col. Oliver Shepherd', x: 11, y: 6, hp: 87, order: { kind: 'defend', x: 9, y: 6, radius: 1 } },
    { id: 'u_scribner', side: 'union', type: 'infantry', name: "Rousseau's 1st Brigade (Scribner)", leader: 'Col. Benjamin Scribner', x: 10, y: 5, hp: 87, order: { kind: 'defend', x: 8, y: 5, radius: 1 } },
    { id: 'u_loomis', side: 'union', type: 'artillery', name: "Rousseau's Guns (Loomis)", leader: 'Capt. Cyrus Loomis', x: 11, y: 5, hp: 87, order: { kind: 'defend', x: 9, y: 5, radius: 1 } },
    { id: 'u_morton', side: 'union', type: 'infantry', name: 'Pioneer Brigade (Morton)', leader: 'Capt. James St. Clair Morton', x: 8, y: 3, hp: 47, order: { kind: 'defend', x: 8, y: 4, radius: 1 } },
    // ---- Union: Crittenden's left wing ----
    { id: 'u_cruft', side: 'union', type: 'infantry', name: "Palmer's 1st Brigade (Cruft)", leader: 'Brig. Gen. Charles Cruft', x: 13, y: 10, hp: 87, order: { kind: 'defend', x: 13, y: 9, radius: 1 } },
    { id: 'u_hazen', side: 'union', type: 'infantry', name: "Palmer's 2nd Brigade (Hazen)", leader: 'Col. William Hazen', x: 14, y: 9, hp: 87, order: { kind: 'defend', x: 14, y: 8, radius: 0 } },
    { id: 'u_grose', side: 'union', type: 'infantry', name: "Palmer's 3rd Brigade (Grose)", leader: 'Col. William Grose', x: 13, y: 8, hp: 87, order: { kind: 'defend', x: 14, y: 7, radius: 1 } },
    { id: 'u_wagner', side: 'union', type: 'infantry', name: "Wood's 2nd Brigade (Wagner)", leader: 'Col. George Wagner', x: 15, y: 8, hp: 87, order: { kind: 'defend', x: 15, y: 7, radius: 1 } },
    { id: 'u_harker', side: 'union', type: 'infantry', name: "Wood's 3rd Brigade (Harker)", leader: 'Col. Charles Harker', x: 14, y: 5, hp: 87, order: { kind: 'defend', x: 8, y: 3, radius: 2 } },
    { id: 'u_sbeatty', side: 'union', type: 'infantry', name: "Van Cleve's 1st Brigade (S. Beatty)", leader: 'Col. Samuel Beatty', x: 15, y: 3, hp: 87, order: { kind: 'defend', x: 9, y: 4, radius: 2 } },
    { id: 'u_fyffe', side: 'union', type: 'infantry', name: "Van Cleve's 2nd Brigade (Fyffe)", leader: 'Col. James Fyffe', x: 14, y: 3, hp: 87, order: { kind: 'defend', x: 7, y: 3, radius: 2 } },
    { id: 'u_mendenhall', side: 'union', type: 'artillery', name: "Crittenden's Guns (Mendenhall)", leader: 'Capt. John Mendenhall', x: 13, y: 6, hp: 87, order: { kind: 'defend', x: 12, y: 6, radius: 2 } },

    // ---- Confederate: Hardee, coming out of the cedars at dawn ----
    { id: 'c_rains', side: 'confederate', type: 'infantry', name: "McCown's 2nd Brigade (Rains)", leader: 'Brig. Gen. James Rains', x: 2, y: 13 },
    { id: 'c_ector', side: 'confederate', type: 'infantry', name: "McCown's 1st Brigade (Ector)", leader: 'Brig. Gen. Mathew Ector', x: 3, y: 13 },
    { id: 'c_mcnair', side: 'confederate', type: 'infantry', name: "McCown's 3rd Brigade (McNair)", leader: 'Brig. Gen. Evander McNair', x: 5, y: 13 },
    { id: 'c_liddell', side: 'confederate', type: 'infantry', name: "Cleburne's 2nd Brigade (Liddell)", leader: 'Brig. Gen. St. John Liddell', x: 3, y: 14 },
    { id: 'c_johnson', side: 'confederate', type: 'infantry', name: "Cleburne's 3rd Brigade (B. Johnson)", leader: 'Brig. Gen. Bushrod Johnson', x: 5, y: 14 },
    { id: 'c_lpolk', side: 'confederate', type: 'infantry', name: "Cleburne's 1st Brigade (L. Polk)", leader: 'Brig. Gen. Lucius Polk', x: 6, y: 14 },
    { id: 'c_wharton', side: 'confederate', type: 'cavalry', name: "Wharton's Cavalry", leader: 'Brig. Gen. John Wharton', x: 0, y: 13 },
    { id: 'c_darden', side: 'confederate', type: 'artillery', name: "Hardee's Guns (Darden)", leader: 'Capt. Putnam Darden', x: 4, y: 14 },
    // ---- Confederate: Polk, in the center ----
    { id: 'c_loomis', side: 'confederate', type: 'infantry', name: "Withers's 1st Brigade (Loomis)", leader: 'Col. John Loomis', x: 8, y: 13 },
    { id: 'c_manigault', side: 'confederate', type: 'infantry', name: "Withers's 4th Brigade (Manigault)", leader: 'Col. Arthur Manigault', x: 9, y: 13 },
    { id: 'c_vaughan', side: 'confederate', type: 'infantry', name: "Cheatham's 4th Brigade (Vaughan)", leader: 'Col. Alfred Vaughan', x: 8, y: 14 },
    { id: 'c_anderson', side: 'confederate', type: 'infantry', name: "Withers's 3rd Brigade (Anderson)", leader: 'Brig. Gen. Patton Anderson', x: 11, y: 13, order: { kind: 'hold', radius: 1, untilTurn: 2 } },
    { id: 'c_stewart', side: 'confederate', type: 'infantry', name: "Cheatham's 2nd Brigade (Stewart)", leader: 'Brig. Gen. Alexander P. Stewart', x: 11, y: 14, order: { kind: 'hold', radius: 1, untilTurn: 3 } },
    { id: 'c_chalmers', side: 'confederate', type: 'infantry', name: "Withers's 2nd Brigade (Chalmers)", leader: 'Brig. Gen. James Chalmers', x: 14, y: 12, order: { kind: 'hold', radius: 1, untilTurn: 4 } },
    { id: 'c_donelson', side: 'confederate', type: 'infantry', name: "Cheatham's 1st Brigade (Donelson)", leader: 'Brig. Gen. Daniel Donelson', x: 14, y: 13, order: { kind: 'hold', radius: 1, untilTurn: 5 } },
    { id: 'c_robertson', side: 'confederate', type: 'artillery', name: "Polk's Guns (Robertson)", leader: 'Capt. Felix Robertson', x: 12, y: 13, order: { kind: 'hold', radius: 1, untilTurn: 3 } },
    // ---- Confederate: Breckinridge, across the river ----
    { id: 'c_hanson', side: 'confederate', type: 'infantry', name: "Breckinridge's Orphan Brigade (Hanson)", leader: 'Brig. Gen. Roger Hanson', x: 18, y: 7, order: { kind: 'defend', x: 18, y: 8, radius: 1, untilTurn: 8 } },
    { id: 'c_palmer', side: 'confederate', type: 'infantry', name: "Breckinridge's 2nd Brigade (Palmer)", leader: 'Col. Joseph Palmer', x: 19, y: 6, order: { kind: 'hold', radius: 1, untilTurn: 7 } },
    { id: 'c_adams', side: 'confederate', type: 'infantry', name: "Breckinridge's 1st Brigade (Adams)", leader: 'Brig. Gen. Daniel Adams', x: 19, y: 8, order: { kind: 'hold', radius: 1, untilTurn: 6 } },
    { id: 'c_cobb', side: 'confederate', type: 'artillery', name: "Breckinridge's Guns (Cobb)", leader: 'Capt. Robert Cobb', x: 18, y: 6, order: { kind: 'hold', radius: 1, untilTurn: 8 } },
    { id: 'u_pioneers', side: 'union', type: 'engineer', name: 'Bridge Party, Pioneer Brigade', leader: 'Details from forty regiments', x: 14, y: 2, hp: 55, order: { kind: 'defend', x: 15, y: 3, radius: 2 } },
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ambulances', leader: 'Surg. Eben Swift', x: 11, y: 3, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Infirmary Corps', leader: 'Surgeons of the army', x: 7, y: 14, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [],

  characters: [
    { id: 'rosecrans', name: 'William Rosecrans', title: 'Maj. Gen., XIV Corps', side: 'union', at: { x: 9, y: 3 } },
    { id: 'thomas', name: 'George Thomas', title: 'Maj. Gen., center', side: 'union', units: ['u_shepherd', 'u_scribner', 'u_miller', 'u_stanley', 'u_loomis'] },
    { id: 'mccook', name: 'Alexander McCook', title: 'Maj. Gen., right wing', side: 'union', units: ['u_kirk', 'u_willich', 'u_baldwin', 'u_post', 'u_carlin'] },
    { id: 'sheridan', name: 'Philip Sheridan', title: 'Brig. Gen., right wing', side: 'union', units: ['u_schaefer', 'u_sill', 'u_roberts', 'u_houghtaling'] },
    { id: 'hazen', name: 'William Hazen', title: 'Col., left wing', side: 'union', units: ['u_hazen'] },
    { id: 'bragg', name: 'Braxton Bragg', title: 'Gen., Army of Tennessee', side: 'confederate', at: { x: 18, y: 12 } },
    { id: 'hardee', name: 'William Hardee', title: 'Lt. Gen., Hardee\'s Corps', side: 'confederate', units: ['c_lpolk', 'c_johnson', 'c_liddell', 'c_ector', 'c_mcnair', 'c_rains'] },
    { id: 'cheatham', name: 'Benjamin Cheatham', title: 'Maj. Gen., Polk\'s Corps', side: 'confederate', units: ['c_vaughan', 'c_stewart', 'c_donelson'] },
    { id: 'breckinridge', name: 'John C. Breckinridge', title: 'Maj. Gen., Hardee\'s Corps', side: 'confederate', units: ['c_hanson', 'c_palmer', 'c_adams', 'c_cobb'] },
    { id: 'rousseau', name: 'Lovell H. Rousseau', title: 'Commanding Rousseau\'s Division', side: 'union', units: ['u_shepherd', 'u_scribner', 'u_loomis'] },
    { id: 'crittenden', name: 'Thomas L. Crittenden', title: 'Commanding Left Wing', side: 'union', units: ['u_mendenhall', 'u_cruft', 'u_hazen', 'u_grose', 'u_wagner', 'u_harker', 'u_sbeatty', 'u_fyffe'] },
    { id: 'vancleve', name: 'Horatio P. Van Cleve', title: 'Commanding Van Cleve\'s Division', side: 'union', units: ['u_sbeatty', 'u_fyffe'] },
    { id: 'bjohnson', name: 'Bushrod R. Johnson', title: 'Brig. Gen., Cleburne\'s 3rd Brigade (B. Johnson)', side: 'confederate', units: ['c_johnson'] },
    { id: 'narrator', name: "New Year's Eve 1862", title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. William Rosecrans. Your attack was planned for seven o'clock. It is six, and the Confederates are coming.",
      "Maj. Gen. Alexander McCook's corps, at the bottom left of the map, is about to be overrun. Do not try to save the ground. Save as many men as you can, and bring them back to the Nashville Pike, at the top left.",
      'Bring the corps of Maj. Gen. George Thomas and Maj. Gen. Thomas Crittenden over to the road from the middle and the right. Put your cannon beside the road, all of them together.',
      'Hold the Round Forest, by the river, where Col. William Hazen\'s brigade is. The whole line hangs on it.',
      'VICTORY: If you still hold the Nashville Pike after 14 turns, if you capture Murfreesboro with infantry (it takes two or more turns), or if you reduce the Confederate army below 6% of its strength, then you have won.',
      'DEFEAT: If you lose the Nashville Pike, or if your army falls below 8% of its strength, then you will lose.',
    ],
    confederate: [
      "You are Gen. Braxton Bragg, and your army is up before the enemy's.",
      'Lt. Gen. William Hardee is at the bottom left of the map with the best troops you have. Hit that end of the Union line before it has had its coffee, and fold it back like the blade of a pocketknife.',
      "The Nashville Pike, at the top left, is Maj. Gen. William Rosecrans's only road home. Capture it, and his whole army is cut off.",
      'Lt. Gen. Leonidas Polk joins in a little later, in the middle. Maj. Gen. John C. Breckinridge is on the right, across Stones River, and will need some persuading.',
      'VICTORY: If you capture the Nashville Pike with infantry (it takes two or more turns), or if you reduce the Union army below 8% of its strength, then you have won.',
      'DEFEAT: If you lose Murfreesboro, if you fail to win within 14 turns, or if your army falls below 6% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Last night, near Murfreesboro in Tennessee, the bands of both armies played against each other, Yankee Doodle against Dixie. Then one of them began Home, Sweet Home. The others joined in, and eighty thousand men sang it together in the dark.' },
        { speaker: 'narrator', text: 'It is six in the morning now. General Hardee\'s Confederates are walking quietly through the mist toward the Union camps.' },
        { speaker: 'hardee', text: 'No shouting, boys, and no shooting, before you can see what the Yankees are having for breakfast.' },
      ],
    },
    {
      id: 'breakfast',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'mccook', text: 'The Confederates are attacking my camps by the Franklin Road, General Rosecrans. It is nothing. I can hold them for three hours.', to: 'rosecrans', places: ['Franklin Road'] },
        { speaker: 'rosecrans', text: 'Contest every inch of ground, General McCook. In an hour I shall attack them on the other side of the river, as planned.', to: 'mccook' },
      ],
    },
    {
      id: 'sheridan_ready',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && !!unit(s, 'u_schaefer'),
      lines: [
        { speaker: 'sheridan', text: 'I had my division up at four this morning, because I did not like the quiet. Let the Confederates come.' },
        { speaker: 'rosecrans', text: 'There will be no attack over the river. Call everybody back, General Thomas! Every man to the Nashville Pike, or we have no road home!', to: 'thomas', places: ['Nashville Pike'] },
      ],
    },
    {
      id: 'slaughter_pen',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'cheatham', text: 'The Yankees hold the rocks and cedars in front of my division, General Hardee. Whoever commands in there got up early.', to: 'hardee', places: ['The Slaughter Pen'] },
        { speaker: 'hardee', text: 'Then I will go around him, General Cheatham.', to: 'cheatham' },
      ],
    },
    {
      id: 'sheridan_out',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'sheridan', text: 'Here is what is left of my division, General Rosecrans. We have fought since dawn, and we have no cartridges, damn it.', to: 'rosecrans' },
        { speaker: 'rosecrans', text: 'Watch your language, General, if you feel like swearing. The first bullet may send you to eternity.', to: 'sheridan' },
        { speaker: 'sheridan', text: 'I must swear, sir. They would not think that I was in earnest.', to: 'rosecrans' },
      ],
    },
    {
      id: 'breckinridge_slow',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'bragg', text: 'General Breckinridge, bring two of your brigades over the river to me!', to: 'breckinridge' },
        { speaker: 'breckinridge', text: 'I cannot, General Bragg. There are a great many Yankees in front of me on this side of the river.', to: 'bragg' },
        { speaker: 'bragg', text: 'Then attack them, General Breckinridge!', to: 'breckinridge' },
        { speaker: 'narrator', text: 'In the real battle General Breckinridge attacked. There was nobody there.' },
      ],
    },
    {
      id: 'half_acre',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8 && !!unit(s, 'u_hazen'),
      lines: [
        { speaker: 'hazen', text: 'My brigade still holds the Round Forest, General Rosecrans. The noise is so loud that my men have picked cotton and put it in their ears.', to: 'rosecrans', places: ['Round Forest'] },
      ],
    },
    {
      id: 'council',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 9,
      lines: [
        { speaker: 'narrator', text: 'It is midnight. The Union generals meet in a log cabin by the Nashville Pike, with rain coming through the roof. General Thomas has fallen asleep in his chair.' },
        { speaker: 'rosecrans', text: 'General Thomas, if we go back to Nashville, will you cover the retreat?', to: 'thomas' },
        { speaker: 'thomas', text: 'This army does not retreat.', to: 'rosecrans' },
        { speaker: 'narrator', text: 'General Thomas goes back to sleep.' },
      ],
    },
    {
      id: 'new_year',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'bragg', text: 'God has granted us a happy New Year. The enemy is falling back.' },
        { speaker: 'cheatham', text: 'The enemy does not seem to know it yet, General Bragg.', to: 'bragg' },
      ],
    },
    {
      id: 'orphans',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 12 && !!unit(s, 'c_hanson'),
      lines: [
        { speaker: 'bragg', text: 'Capture the hill by McFadden\'s Ford, General Breckinridge.', to: 'breckinridge', places: ["McFadden's Ford"] },
        { speaker: 'breckinridge', text: 'The Yankees have rows of cannon across the river from that hill, General Bragg. This is murder.', to: 'bragg', places: ["McFadden's Ford"] },
        { speaker: 'bragg', text: 'I have given the order, and I expect it to be obeyed.', to: 'breckinridge' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'rosecrans', text: 'We have lost half of the army. But Brag is a good dog, and Hold Fast is a better one.' },
        { speaker: 'thomas', text: 'I can think of no better place to die, General Rosecrans.', to: 'rosecrans' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'hardee', text: 'My men have fought since dawn, General Bragg, and half of them are gone. I have nobody left to attack with.', to: 'bragg' },
        { speaker: 'breckinridge', text: 'My poor Kentuckians. My poor Orphan Brigade.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Your win at Fredericksburg has given everybody new courage: Colonel Moses Walker's brigade has marched through the night, and is already on the Nashville Pike.",
      unit: { id: 'u_walker', side: 'union', type: 'infantry', name: "Fry's 1st Brigade (Walker)", leader: 'Col. Moses Walker', x: 6, y: 1, hp: 57, order: { kind: 'defend', x: 8, y: 4, radius: 2 } },
    },
    confederate: {
      text: "Your win at Fredericksburg means that nobody has to be sent to Virginia: General Sterling Wood's brigade is back with General Cleburne.",
      unit: { id: 'c_wood', side: 'confederate', type: 'infantry', name: "Cleburne's 4th Brigade (Wood)", leader: 'Brig. Gen. Sterling Wood', x: 7, y: 14, hp: 80 },
    },
  },

  outro: {
    union: [
      { speaker: 'rosecrans', text: 'The Confederates are beaten, General Thomas. Murfreesboro is ours!', places: ['Murfreesboro'] },
      { speaker: 'thomas', text: 'I said that this army does not retreat, General Rosecrans.', to: 'rosecrans' },
      { speaker: 'narrator', text: 'President Lincoln wrote to General Rosecrans: you gave us a hard-earned victory, which, had there been a defeat instead, the nation could scarcely have lived over.' },
    ],
    confederate: [
      { speaker: 'hardee', text: 'The Yankees are beaten, General Bragg. They will not see Nashville again.', to: 'bragg', places: ['Nashville Pike'] },
      { speaker: 'bragg', text: 'For once I shall have a victory to report to Richmond, General Hardee, and it will even be true.', to: 'hardee' },
      { speaker: 'cheatham', text: 'A happy New Year, General Bragg!', to: 'bragg' },
      { speaker: 'narrator', text: 'In the real battle General Bragg really did write to Richmond that he had won. But the Union army stayed on the Nashville Pike, and three days later it was General Bragg who marched away.' },
    ],
  },
};
