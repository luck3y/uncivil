// First Battle of Bull Run (First Manassas) — July 21, 1861
//
// A scaled-down version of the battle. One tile is very roughly 300 yards;
// one unit is a brigade, a battery or a cavalry regiment. The geography is
// simplified, but the major features are where they were relative to each
// other: Sudley Ford on the Confederate left, Matthews Hill north of the
// Warrenton Turnpike, Henry House Hill south of it, the Stone Bridge, and the
// lower fords where most of Beauregard's army waited for an attack that
// never came.
//
// Dialog is dramatized. A few lines are drawn from period accounts (Alexander's
// signal to Evans, Bee's "stone wall" remark, Jackson's "yell like furies");
// the rest is written for the game.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=Bull Run
//              F=ford  B=bridge  o=farmhouse  t=village  *=objective

import type { DialogLine, GameState, Scenario, Unit } from '../engine/types';
import { BULL_RUN_HISTORY } from './bullrunHistory';

/** Column of Bull Run in each row (west bank is x < riverX[y]). */
const RIVER_X = [7, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
const HENRY = { x: 7, y: 7 };
const MANASSAS = { x: 10, y: 13 };

const westBank = (u: Unit) => u.x < RIVER_X[u.y];
const near = (u: { x: number; y: number }, p: { x: number; y: number }, r: number) =>
  Math.abs(u.x - p.x) + Math.abs(u.y - p.y) <= r;
const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: 'union' | 'confederate') => s.units.filter((u) => u.side === sd);

export const BULL_RUN: Scenario = {
  id: 'bull-run-1861',
  title: 'First Bull Run',
  date: 'July 21, 1861',
  blurb:
    'Three months after Fort Sumter, General McDowell marches 35,000 untested volunteers against the Confederate army along Bull Run. ' +
    'Instead of attacking head-on, he sends a column on a long flanking march to cross upstream at Sudley Ford and roll up the Confederate left.',
  history: BULL_RUN_HISTORY,
  terrainNames: { river: 'Bull Run (creek)' },
  width: 22,
  height: 15,
  map: [
    'ff.....~..............',
    '.ff..t=F==============',
    '.f..h.=.~f......ff....',
    'f...hh=.f~f.ff.o.f....',
    '....o.=h.f~.........t.',
    '======o====B==========',
    '.f....=...=f~...hh..hh',
    'f.ho..h*ho=ff~........',
    '..hh..hhh.=..o~...ff..',
    '..h..fffff=....F..f...',
    '....ff=.f.=.hff.~....f',
    'ff.f..=...=.f..f.F.ff.',
    '......=====..f.ff.~...',
    '##########*#######.F..',
    '....................~.',
  ],
  labels: [
    { text: 'Sudley Ford', aka: ['Sudley'], x: 7, y: 1 },
    { text: 'Matthews Hill', x: 4.5, y: 2.5, area: [[4, 2, 5, 3, 'h']] },
    { text: 'Stone House', x: 6, y: 5 },
    { text: 'Stone Bridge', x: 11, y: 5 },
    { text: 'Henry House', aka: ['Henry plateau'], x: 7, y: 7, area: [[6, 7, 8, 8, 'h*']] },
    { text: 'Chinn Ridge', x: 2.5, y: 8, area: [[2, 7, 3, 9, 'h']] },
    { text: 'Signal Hill', aka: ['Wilcoxen\'s Hill'], x: 12.5, y: 9.6, area: [[12, 10, 12, 10, 'h']] },
    { text: 'Lewis Ford', x: 15, y: 9 },
    { text: "Mitchell's Ford", x: 17, y: 11 },
    { text: "Blackburn's Ford", x: 19, y: 13 },
    { text: 'Manassas Junction', aka: ['Manassas', 'the junction'], x: 10, y: 13 },
    { text: 'to Centreville', x: 20, y: 4 },
    { text: 'Bull Run', x: 8.6, y: 3.4, area: [[0, 0, 21, 14, '~FB']] },
  ],
  firstSide: 'union',
  turnLimit: 14,
  turnLimitWinner: 'confederate',
  routThreshold: { union: 0.39, confederate: 0.2 },
  objectives: [
    { id: 'henry', name: 'Henry House Hill', x: HENRY.x, y: HENRY.y, owner: 'confederate', capturedBy: 'union' },
    { id: 'manassas', name: 'Manassas Junction', x: MANASSAS.x, y: MANASSAS.y, owner: 'confederate', capturedBy: 'union' },
  ],

  units: [
    // ---- Union: Hunter's and Heintzelman's divisions, the flanking column ----
    { id: 'u_burnside', side: 'union', type: 'infantry', name: '2nd Brigade (Burnside)', leader: 'Col. Ambrose Burnside', x: 9, y: 1, hp: 97 },
    { id: 'u_porter', side: 'union', type: 'infantry', name: '1st Brigade (Porter)', leader: 'Col. Andrew Porter', x: 10, y: 1, hp: 97 },
    { id: 'u_griffin', side: 'union', type: 'artillery', name: "Griffin's Battery", leader: 'Capt. Charles Griffin', x: 11, y: 1, hp: 97 },
    { id: 'u_palmer', side: 'union', type: 'cavalry', name: 'Regular Cavalry Battalion', leader: 'Maj. Innis Palmer', x: 12, y: 1, hp: 97 },
    { id: 'u_franklin', side: 'union', type: 'infantry', name: '1st Brigade (Franklin)', leader: 'Col. William B. Franklin', x: 13, y: 1, hp: 97 },
    { id: 'u_willcox', side: 'union', type: 'infantry', name: '2nd Brigade (Willcox)', leader: 'Col. Orlando Willcox', x: 14, y: 1, hp: 97 },
    { id: 'u_ricketts', side: 'union', type: 'artillery', name: "Ricketts' Battery", leader: 'Capt. James Ricketts', x: 15, y: 1, hp: 97 },
    // ---- Union: Tyler's division at the Stone Bridge ----
    { id: 'u_sherman', side: 'union', type: 'infantry', name: '3rd Brigade (Sherman)', leader: 'Col. William T. Sherman', x: 13, y: 5, hp: 97,
      order: { kind: 'hold', radius: 2, untilTurn: 3 } },
    { id: 'u_keyes', side: 'union', type: 'infantry', name: '1st Brigade (Keyes)', leader: 'Col. Erasmus Keyes', x: 13, y: 6, hp: 97,
      order: { kind: 'hold', radius: 2, untilTurn: 3 } },
    { id: 'u_schenck', side: 'union', type: 'infantry', name: '2nd Brigade (Schenck)', leader: 'Brig. Gen. Robert Schenck', x: 14, y: 5, hp: 97,
      order: { kind: 'hold', radius: 2, untilTurn: 3 } },
    { id: 'u_carlisle', side: 'union', type: 'artillery', name: "Carlisle's Battery", leader: 'Capt. J. Howard Carlisle', x: 13, y: 4, hp: 97 },
    // ---- Union: demonstration at Blackburn's Ford ----
    {
      id: 'u_richardson', side: 'union', type: 'infantry', name: '4th Brigade (Richardson)', leader: 'Col. Israel Richardson', x: 21, y: 12, hp: 97,
      order: { kind: 'hold', radius: 1, untilTurn: 8 },
    },

    // ---- Confederate: the left, near the Stone Bridge ----
    {
      id: 'c_evans', side: 'confederate', type: 'infantry', name: "Evans' Demi-Brigade", leader: 'Col. Nathan Evans', x: 10, y: 5, hp: 60,
      order: { kind: 'hold', radius: 1, untilTurn: 9 },
    },
    {
      id: 'c_cocke', side: 'confederate', type: 'infantry', name: '5th Brigade (Cocke)', leader: 'Col. Philip St. George Cocke', x: 12, y: 7,
      order: { kind: 'hold', radius: 2, untilTurn: 9 },
    },
    // ---- Confederate: Johnston's men from the Shenandoah, in reserve ----
    {
      id: 'c_bee', side: 'confederate', type: 'infantry', name: '3rd Brigade (Bee)', leader: 'Brig. Gen. Barnard Bee', x: 8, y: 10,
      order: { kind: 'defend', x: 5, y: 3, radius: 2, untilTurn: 9 },
    },
    {
      id: 'c_bartow', side: 'confederate', type: 'infantry', name: '2nd Brigade (Bartow)', leader: 'Col. Francis Bartow', x: 9, y: 10,
      order: { kind: 'defend', x: 6, y: 4, radius: 3, untilTurn: 9 },
    },
    {
      id: 'c_jackson', side: 'confederate', type: 'infantry', name: '1st Brigade (Jackson)', leader: 'Brig. Gen. Thomas J. Jackson', x: 10, y: 11,
      order: { kind: 'defend', x: 7, y: 7, radius: 1, untilTurn: 10 },
    },
    {
      id: 'c_imboden', side: 'confederate', type: 'artillery', name: "Imboden's Battery", leader: 'Capt. John Imboden', x: 8, y: 8,
      order: { kind: 'defend', x: 8, y: 8, radius: 1 },
    },
    {
      id: 'c_pendleton', side: 'confederate', type: 'artillery', name: 'Rockbridge Artillery', leader: 'Col. William N. Pendleton', x: 9, y: 12,
      order: { kind: 'defend', x: 6, y: 8, radius: 1 },
    },
    {
      id: 'c_stuart', side: 'confederate', type: 'cavalry', name: '1st Virginia Cavalry', leader: 'Col. J. E. B. Stuart', x: 4, y: 11,
      order: { kind: 'defend', x: 3, y: 8, radius: 3, untilTurn: 8 },
    },
    // ---- Confederate: Beauregard's right, guarding the lower fords ----
    {
      id: 'c_bonham', side: 'confederate', type: 'infantry', name: '1st Brigade (Bonham)', leader: 'Brig. Gen. Milledge Bonham', x: 16, y: 11,
      order: { kind: 'defend', x: 9, y: 8, radius: 2, untilTurn: 10 },
    },
    {
      id: 'c_longstreet', side: 'confederate', type: 'infantry', name: '4th Brigade (Longstreet)', leader: 'Brig. Gen. James Longstreet', x: 18, y: 13,
      order: { kind: 'hold', radius: 3, untilTurn: 10 },
    },
    {
      id: 'c_washington', side: 'confederate', type: 'artillery', name: 'Washington Artillery', leader: 'Maj. J. B. Walton', x: 16, y: 12,
      order: { kind: 'defend', x: 8, y: 7, radius: 1 },
    },
    {
      id: 'c_garrison', side: 'confederate', type: 'infantry', name: 'Manassas Garrison', leader: 'Col. George Terrett', x: 10, y: 13, hp: 50,
      order: { kind: 'hold', radius: 0 },
    },
    {
      id: 'c_radford', side: 'confederate', type: 'cavalry', name: '30th Virginia Cavalry', leader: 'Col. Richard Radford', x: 14, y: 12,
      order: { kind: 'defend', x: 4, y: 9, radius: 3, untilTurn: 8 },
    },
    { id: 'u_engineers', side: 'union', type: 'engineer', name: 'Tyler\'s Engineers', leader: 'Capt. Barton S. Alexander', x: 14, y: 6, hp: 60 },
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ambulances', leader: 'Surg. William King', x: 16, y: 1, order: { kind: 'hold', radius: 2 } },
    { id: 'c_signal', side: 'confederate', type: 'signal', name: 'Signal Station', leader: 'Capt. E. Porter Alexander', x: 12, y: 10, hp: 40, order: { kind: 'hold', radius: 0 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Ambulances', leader: 'Surg. Thomas H. Williams', x: 9, y: 11, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 2, side: 'confederate',
      units: [{
        id: 'c_hampton', side: 'confederate', type: 'infantry', name: "Hampton's Legion", leader: 'Col. Wade Hampton', x: 10, y: 12, hp: 60,
        order: { kind: 'defend', x: 7, y: 6, radius: 2, untilTurn: 9 },
      }],
    },
    {
      turn: 4, side: 'union',
      units: [{ id: 'u_howard', side: 'union', type: 'infantry', name: '3rd Brigade (Howard)', leader: 'Col. Oliver O. Howard', x: 21, y: 1, hp: 97 }],
    },
    {
      // about 350 men, most of them a few weeks in uniform, sent up to the guns on Henry Hill
      turn: 8, side: 'union',
      units: [{ id: 'u_marines', side: 'union', type: 'infantry', name: 'Marine Battalion (Reynolds)', leader: 'Maj. John G. Reynolds', x: 7, y: 1, hp: 24 }],
    },
    {
      turn: 5, side: 'confederate',
      units: [{ id: 'c_smith', side: 'confederate', type: 'infantry', name: '4th Brigade (Kirby Smith)', leader: 'Brig. Gen. E. Kirby Smith', x: 0, y: 13 }],
    },
    {
      turn: 7, side: 'confederate',
      units: [{ id: 'c_early', side: 'confederate', type: 'infantry', name: '6th Brigade (Early)', leader: 'Col. Jubal Early', x: 0, y: 12 }],
    },
  ],

  characters: [
    { id: 'mcdowell', name: 'Irvin McDowell', title: 'Brig. Gen., Army of Northeastern Virginia', side: 'union', at: { x: 6, y: 0 } },
    { id: 'hunter', name: 'David Hunter', title: 'Col., 2nd Division', side: 'union', units: ['u_burnside', 'u_porter', 'u_griffin', 'u_palmer', 'u_marines'] },
    { id: 'heintzelman', name: 'Samuel Heintzelman', title: 'Col., 3rd Division', side: 'union', units: ['u_franklin', 'u_willcox', 'u_ricketts', 'u_howard'] },
    { id: 'tyler', name: 'Daniel Tyler', title: 'Brig. Gen., 1st Division', side: 'union', units: ['u_sherman', 'u_keyes', 'u_schenck', 'u_carlisle', 'u_richardson'] },
    { id: 'sherman', name: 'William T. Sherman', title: 'Col., 3rd Brigade', side: 'union', units: ['u_sherman'] },
    { id: 'burnside', name: 'Ambrose Burnside', title: 'Col., 2nd Brigade', side: 'union', units: ['u_burnside'] },
    { id: 'griffin', name: 'Charles Griffin', title: 'Capt., Battery D, 5th U.S. Artillery', side: 'union', units: ['u_griffin'] },
    { id: 'barry', name: 'William Barry', title: 'Maj., Chief of Artillery', side: 'union', at: 'u_griffin' },
    { id: 'howard', name: 'Oliver O. Howard', title: 'Col., 3rd Brigade', side: 'union', units: ['u_howard'] },
    { id: 'beauregard', name: 'P. G. T. Beauregard', title: 'Brig. Gen., Army of the Potomac', side: 'confederate', at: { x: 12, y: 12 } },
    { id: 'johnston', name: 'Joseph E. Johnston', title: 'Brig. Gen., Army of the Shenandoah', side: 'confederate', at: { x: 12, y: 9 } },
    { id: 'jackson', name: 'Thomas J. Jackson', title: 'Brig. Gen., 1st Brigade', side: 'confederate', units: ['c_jackson'] },
    { id: 'bee', name: 'Barnard Bee', title: 'Brig. Gen., 3rd Brigade', side: 'confederate', units: ['c_bee'] },
    { id: 'evans', name: 'Nathan Evans', title: 'Col., 7th Brigade', side: 'confederate', units: ['c_evans'] },
    { id: 'alexander', name: 'E. Porter Alexander', title: 'Capt., Signal Officer', side: 'confederate', units: ['c_signal'] },
    { id: 'kirbysmith', name: 'E. Kirby Smith', title: 'Brig. Gen., 4th Brigade', side: 'confederate', units: ['c_smith'] },
    { id: 'early', name: 'Jubal Early', title: 'Col., 6th Brigade', side: 'confederate', units: ['c_early'] },
    { id: 'hampton', name: 'Wade Hampton', title: "Col., Hampton's Legion", side: 'confederate', units: ['c_hampton'] },
    { id: 'stuart', name: 'J. E. B. Stuart', title: 'Col., 1st Virginia Cavalry', side: 'confederate', units: ['c_stuart'] },
    { id: 'richardson', name: 'Israel B. Richardson', title: 'Col., 4th Brigade (Richardson)', side: 'union', units: ['u_richardson'] },
    { id: 'narrator', name: 'July 21, 1861', title: '', side: 'neutral' },
  ],

  briefing: {
    union:
      [
        'You command the Union army under Brig. Gen. Irvin McDowell.',
        'Your flanking column (Hunter and Heintzelman) is massed at the top of the map. Cross Bull Run at Sudley Ford and drive south.',
        "Tyler's division faces the Stone Bridge. Pin the defenders there, or force a crossing.",
        'VICTORY: Seize Henry House Hill or Manassas Junction with infantry (capturing takes two or more turns), or break the Confederate army.',
        'DEFEAT: Fail to win within 14 turns, or lose 61% of your strength and the army will flee the field.',
        "Watch the southwest. Johnston's brigades are coming by rail.",
      ],
    confederate:
      [
        'You command the Confederate armies of Beauregard and Johnston.',
        'The Federals are coming around your left, across Sudley Ford. Only Evans stands near the Stone Bridge to meet them.',
        "Bee, Bartow and Jackson wait in reserve. Brigades on the lower fords are far from the fight. Shift them west in time.",
        'VICTORY: Hold Henry House Hill and Manassas Junction for 14 turns, or break the Union army (reduce it below 39% strength).',
        'DEFEAT: Lose either objective, or fall below 20% strength.',
        'Reinforcements arrive by rail at Manassas Junction and from the west on turns 2, 5 and 7. A small garrison guards the junction itself.',
      ],
  },

  edge: {
    union: {
      text: 'Because you held Fort Sumter, every town in the North wants to see the men who did it. Captain Doubleday would sooner fight: he brings his company and its guns to McDowell.',
      unit: { id: 'u_sumter', side: 'union', type: 'artillery', name: "Doubleday's Company", leader: 'Capt. Abner Doubleday', x: 16, y: 1, hp: 49 },
    },
    confederate: {
      text: 'Because you took Fort Sumter, the harbor batteries at Charleston have nothing left to aim at. Some of the gunners come north with Beauregard.',
      unit: { id: 'c_charleston', side: 'confederate', type: 'artillery', name: 'Charleston Gunners', leader: 'From the harbor batteries', x: 11, y: 12, hp: 50, order: { kind: 'defend', x: 8, y: 9, radius: 1 } },
    },
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Dawn, Sunday, July 21, 1861. Spectators from Washington have driven out in carriages to watch what many expect to be the only battle of the war.' },
        { speaker: 'mcdowell', text: "Tyler will make a show at the Stone Bridge. Meanwhile Hunter and Heintzelman march around their left and cross at Sudley. If we're quick, we roll them up before Johnston arrives." },
        { speaker: 'hunter', text: 'The march has taken longer than planned, General. The men are tired, but they are in high spirits.' },
        { speaker: 'beauregard', text: "I mean to strike their left across the lower fords at Centreville. Let them come to the Stone Bridge. Evans can hold it.", places: ["Mitchell's Ford", "Blackburn's Ford"] },
        { speaker: 'johnston', text: "Half my army is still on the railroad from the Valley. I'd sooner not stake everything on the enemy doing what we expect." },
        { speaker: 'evans', text: "Firing at the bridge, but it's half-hearted. They're not really trying to cross here. I don't like it.", to: '', places: ['Stone Bridge'] },
      ],
    },
    {
      id: 'signal',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'move' && ctx.unit?.side === 'union' && westBank(ctx.unit) && ctx.unit.y <= 4,
      lines: [
        { speaker: 'alexander', text: 'Signal to Colonel Evans, by flag: "Look out for your left; your position is turned."' },
        { speaker: 'evans', text: 'Leave four companies at the bridge. Everyone else, double-quick to Matthews Hill. We hold them there as long as we can.', places: ['Stone Bridge'] },
        { speaker: 'burnside', text: "We're over Bull Run! Rhode Island, form line of battle. Skirmishers forward!" },
      ],
    },
    {
      id: 'first_blood',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack',
      lines: (s) => [
        { speaker: 'narrator', text: 'The first volleys crash across the fields. For most of the men on both sides, this is the first time they have been under fire.' },
        side(s, 'union').length >= side(s, 'confederate').length
          ? { speaker: 'mcdowell', text: 'Keep the column moving. Every hour we give them, more of Johnston\'s men come off the trains.' }
          : { speaker: 'mcdowell', text: 'Press them hard. We cannot let this become a slugging match.' },
        { speaker: 'beauregard', text: "So the real attack is on our left. Send Bee and Bartow toward the firing. And tell Jackson to bring up his Virginians." },
      ],
    },
    {
      id: 'bridge',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'move' && ctx.unit?.side === 'union' && ctx.unit.y >= 4 && ctx.unit.y <= 6 && westBank(ctx.unit) && ctx.unit.x >= 8,
      lines: [
        { speaker: 'sherman', text: "We're across. I saw a man ride over at a farm ford upstream, so there's a way. Close up and follow me.", places: [{ x: 10, y: 4 }] },
        { speaker: 'tyler', text: 'Good. Get onto their flank and join Hunter. Do not wait for orders.' },
        { speaker: 'evans', text: 'They have found a way over at the bridge as well. We are being squeezed from two sides.', places: ['Stone Bridge'] },
      ],
    },
    {
      id: 'hampton',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && !!unit(s, 'c_hampton') && s.turn === 2,
      lines: [
        { speaker: 'hampton', text: 'The Legion has come off the cars at Manassas. Six hundred South Carolinians, ready to march to the sound of the guns.' },
        { speaker: 'beauregard', text: 'Take them up to the Henry plateau. The Warrenton Turnpike must be held.' },
      ],
    },
    {
      id: 'bee_rally',
      trigger: 'afterAction',
      when: (s, ctx) =>
        ctx?.kind === 'attack' &&
        (ctx.target?.id === 'c_bee' || ctx.target?.id === 'c_bartow' || ctx.target?.id === 'c_evans') &&
        !!ctx.attackResult && ctx.attackResult.damage >= 25 && !!unit(s, 'c_bee'),
      lines: [
        { speaker: 'bee', text: "We can't hold this ground much longer. Fall back across the turnpike! Re-form on the Henry plateau!" },
        { speaker: 'burnside', text: "They're giving way! Keep on them, boys. Don't give them time to form again!" },
      ],
    },
    {
      id: 'stonewall',
      trigger: 'afterAction',
      when: (s) => {
        const j = unit(s, 'c_jackson');
        if (!j || !near(j, HENRY, 2)) return false;
        return side(s, 'union').some((u) => near(u, HENRY, 3));
      },
      lines: (s) =>
        unit(s, 'c_bee')
          ? [
              { speaker: 'bee', text: 'There is Jackson standing like a stone wall! Rally behind the Virginians!' },
              { speaker: 'jackson', text: 'Steady, men. Hold your fire until they are close. Then give them the bayonet.' },
              { speaker: 'heintzelman', text: "There's a fresh brigade on that hilltop, and it isn't moving. Bring up the guns. We have to clear that plateau.", places: ['Henry House'] },
            ]
          : [
              { speaker: 'jackson', text: 'Steady, men. Hold your fire until they are close. Then give them the bayonet.' },
              { speaker: 'heintzelman', text: "There's a fresh brigade on that hilltop, and it isn't moving. Bring up the guns. We have to clear that plateau.", places: ['Henry House'] },
            ],
    },
    {
      id: 'blue_regiment',
      trigger: 'afterAction',
      when: (_s, ctx) =>
        ctx?.kind === 'attack' && ctx.unit?.side === 'confederate' && ctx.unit.type === 'infantry' &&
        (ctx.target?.id === 'u_griffin' || ctx.target?.id === 'u_ricketts'),
      lines: [
        { speaker: 'griffin', text: "A regiment's coming out of the woods on our right. Those are Confederates! Let me give them canister!" },
        { speaker: 'barry', text: "Hold your fire, Captain. Those men are your battery support." },
        { speaker: 'narrator', text: 'The regiment in blue coats was the 33rd Virginia. Uniforms in 1861 had not been standardized, and mistakes like this happened on both sides all day.' },
        { speaker: 'narrator', text: "The real battery support, the Fire Zouaves and Major Reynolds' battalion of Marines, broke at the volley. The Marines rallied, and broke twice more." },
        // The 33rd Virginia mix-up, Barry's order, and the Marines breaking three times are real.
        // Griffin's "good afternoon" and Barry's reply are invented.
        { speaker: 'griffin', text: 'Major Barry.', to: 'barry' },
        { speaker: 'barry', text: 'Captain?', to: 'griffin' },
        { speaker: 'griffin', text: 'I wish you a very good afternoon, sir.', to: 'barry' },
        { speaker: 'barry', text: 'There is no call for that kind of language, Captain. There are Marines present.', to: 'griffin' },
      ],
    },
    {
      id: 'howard',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && !!unit(s, 'u_howard') && s.turn === 4,
      lines: [
        { speaker: 'howard', text: 'My brigade has come up from the rear. The men ran much of the way in this heat. Where do you want us?' },
        { speaker: 'mcdowell', text: 'Down the Sudley road, Colonel. Go wherever the line is thinnest.' },
      ],
    },
    {
      id: 'kirby_smith',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && !!unit(s, 'c_smith'),
      lines: [
        { speaker: 'johnston', text: 'The last of the Valley army is off the trains. General Smith, march to the left by the sound of the firing.' },
        { speaker: 'kirbysmith', text: 'My men have been on the cars all night, but they are ready.' },
        { speaker: 'mcdowell', text: 'Dust rising to the southwest. Is that ours or theirs? Find out, now!' },
      ],
    },
    {
      id: 'early',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && !!unit(s, 'c_early'),
      lines: [
        { speaker: 'early', text: "Sixth Brigade reporting. We've marched from the lower fords. Point us at their flank." },
        { speaker: 'beauregard', text: 'Past Chinn Ridge, Colonel. Get around their right and hit it hard.' },
      ],
    },
    {
      id: 'capturing',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: (s) => {
        const henry = s.objectives.find((o) => o.id === 'henry');
        const lines: DialogLine[] =
          henry && henry.capturePoints < 20
            ? [
                { speaker: 'heintzelman', text: "We're on the plateau! Hold it, and the day is ours!", places: ['Henry House'] },
                { speaker: 'jackson', text: 'Drive them off that hill. Every man forward!', places: ['Henry House'] },
              ]
            : [
                { speaker: 'mcdowell', text: 'Our men are at the junction! Cut the railroad, and Johnston is cut off!' },
                { speaker: 'johnston', text: 'Federals at the junction? Everything we have, back there now!' },
              ];
        return lines;
      },
    },
    {
      id: 'counterattack',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn >= 9,
      lines: [
        { speaker: 'beauregard', text: 'The enemy is spent. Order the whole line forward!' },
        { speaker: 'jackson', text: "Reserve your fire until they're within fifty yards. Then fire, and give them the bayonet. And when you charge, yell like furies!" },
        { speaker: 'sherman', text: "They're coming on along the whole line. Close up. Close up!" },
      ],
    },
    {
      id: 'late_day',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn >= 12,
      lines: [
        { speaker: 'narrator', text: 'Late afternoon. The heat is fierce, canteens are empty, and both armies are close to exhaustion.' },
        { speaker: 'mcdowell', text: 'One more push. If we cannot take that hill before dark, we have lost.', places: ['Henry House'] },
        { speaker: 'beauregard', text: 'Hold until sundown, and the field is ours.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => {
        const left = side(s, 'union').reduce((a, u) => a + u.hp, 0);
        return left < s.fielded.union * 0.5;
      },
      lines: [
        { speaker: 'heintzelman', text: "The men are leaving the ranks by companies. They aren't panicked yet, just used up. We can't take much more." },
        { speaker: 'mcdowell', text: 'Form a rear guard. If we lose cohesion now, nothing will stop them short of the Potomac.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => {
        const left = side(s, 'confederate').reduce((a, u) => a + u.hp, 0);
        return left < s.fielded.confederate * 0.35;
      },
      lines: [
        { speaker: 'johnston', text: 'Our line is breaking up. Gather the stragglers and rally on every colour you can find.' },
        { speaker: 'beauregard', text: 'Every man who can carry a musket, to the Henry plateau!' },
      ],
    },
  ],

  outro: {
    union: [
      { speaker: 'mcdowell', text: 'The plateau is ours, and the Confederate army is falling back toward the Rappahannock. Wire Washington. The road to Richmond is open.', places: ['Henry House'] },
      { speaker: 'johnston', text: 'We came too late and in too few numbers. Fall back, and save what we can.' },
    ],
    confederate: [
      { speaker: 'beauregard', text: 'They are running! Their whole army is streaming back across Bull Run.' },
      { speaker: 'mcdowell', text: 'The army is gone. Not beaten so much as dissolved. Get them back to the Washington forts.' },
      { speaker: 'narrator', text: 'This is how the real battle ended. The Union retreat became a rout, mixed up with the fleeing spectators. The Confederates were too disorganized to pursue, and both sides now knew the war would be long and bloody.' },
    ],
  },
};
