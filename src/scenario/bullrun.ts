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

/** Tyler's First Division, which starts across from the Stone Bridge. */
const TYLERS = ['u_sherman', 'u_keyes', 'u_schenck', 'u_carlisle', 'u_engineers', 'u_richardson'];
/** Those of the Union who have crossed near Sudley Ford, and those of Tyler's division who have near the bridge. */
const crossedNorth = (u: Unit) => u.side === 'union' && !TYLERS.includes(u.id) && westBank(u) && u.y >= 1 && u.y <= 4;
const crossedAtBridge = (u: Unit) => TYLERS.includes(u.id) && westBank(u) && u.x >= 8 && u.y >= 4 && u.y <= 6;

/** Who speaks for the Union infantry that is nearest to a place: its own commander if they are in the battle, or else the division's. */
function officer(s: GameState, at: { x: number; y: number }, of: (u: Unit) => boolean = () => true): { id: string; command: 'brigade' | 'division' } {
  const away = (u: Unit) => Math.abs(u.x - at.x) + Math.abs(u.y - at.y);
  const [closest] = side(s, 'union').filter((u) => u.type === 'infantry' && of(u)).sort((a, b) => away(a) - away(b));
  const [boss] = s.scenario.characters.filter((c) => c.side === 'union' && c.units?.includes(closest?.id)).sort((a, b) => a.units!.length - b.units!.length);
  return boss ? { id: boss.id, command: boss.units!.length > 1 ? 'division' : 'brigade' } : { id: 'heintzelman', command: 'division' };
}

const SHERMAN_CROSSES: DialogLine[] = [
  { speaker: 'sherman', text: "We're across Bull Run. This morning I saw a rider cross the creek at a farm ford above the bridge, so I knew there was a way. Close up and follow me.", places: [{ x: 10, y: 4 }] },
  { speaker: 'tyler', text: "Good. Get onto the Confederates' flank and join Colonel Hunter's division, on our right. Do not wait for orders." },
];
const TYLER_CROSSES: DialogLine[] = [
  { speaker: 'tyler', text: "Part of my division is across Bull Run, General McDowell. I am sending it against the Confederates' flank, to join Colonel Hunter's division on our right." },
];

export const BULL_RUN: Scenario = {
  id: 'bull-run-1861',
  title: 'First Bull Run',
  date: 'July 21, 1861',
  blurb:
    'Three months after Fort Sumter, General McDowell marches 35,000 untested volunteers against the Confederate army along Bull Run. ' +
    'Instead of attacking head-on, he sends a column on a long flanking march to cross upstream at Sudley Ford, and attack the left end of the Confederate line from the side.',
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
    { text: 'Sudley Road', x: 6, y: 3.6, area: [[6, 1, 6, 6]] },
    { text: 'Warrenton Turnpike', aka: ['the turnpike'], x: 16, y: 5, area: [[0, 5, 21, 5]] },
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
  routThreshold: { union: 0.2, confederate: 0.2 },
  objectives: [
    { id: 'henry', name: 'Henry House Hill', x: HENRY.x, y: HENRY.y, owner: 'confederate', capturedBy: 'union' },
    { id: 'manassas', name: 'Manassas Junction', x: MANASSAS.x, y: MANASSAS.y, owner: 'confederate', capturedBy: 'union' },
  ],

  units: [
    // ---- Union: Hunter's and Heintzelman's divisions, the flanking column ----
    { id: 'u_burnside', side: 'union', type: 'infantry', name: '2nd Brigade (Burnside)', leader: 'Col. Ambrose Burnside', x: 9, y: 1 },
    { id: 'u_porter', side: 'union', type: 'infantry', name: '1st Brigade (Porter)', leader: 'Col. Andrew Porter', x: 10, y: 1 },
    { id: 'u_griffin', side: 'union', type: 'artillery', name: "Griffin's Battery", leader: 'Capt. Charles Griffin', x: 11, y: 1 },
    { id: 'u_palmer', side: 'union', type: 'cavalry', name: 'Regular Cavalry Battalion', leader: 'Maj. Innis Palmer', x: 12, y: 1 },
    { id: 'u_franklin', side: 'union', type: 'infantry', name: '1st Brigade (Franklin)', leader: 'Col. William B. Franklin', x: 13, y: 1 },
    { id: 'u_willcox', side: 'union', type: 'infantry', name: '2nd Brigade (Willcox)', leader: 'Col. Orlando Willcox', x: 14, y: 1 },
    { id: 'u_ricketts', side: 'union', type: 'artillery', name: "Ricketts' Battery", leader: 'Capt. James Ricketts', x: 15, y: 1 },
    // ---- Union: Tyler's division at the Stone Bridge ----
    { id: 'u_sherman', side: 'union', type: 'infantry', name: '3rd Brigade (Sherman)', leader: 'Col. William T. Sherman', x: 13, y: 5,
      order: { kind: 'hold', radius: 2, untilTurn: 3 } },
    { id: 'u_keyes', side: 'union', type: 'infantry', name: '1st Brigade (Keyes)', leader: 'Col. Erasmus Keyes', x: 13, y: 6,
      order: { kind: 'hold', radius: 2, untilTurn: 3 } },
    { id: 'u_schenck', side: 'union', type: 'infantry', name: '2nd Brigade (Schenck)', leader: 'Brig. Gen. Robert Schenck', x: 14, y: 5,
      order: { kind: 'hold', radius: 2, untilTurn: 3 } },
    { id: 'u_carlisle', side: 'union', type: 'artillery', name: "Carlisle's Battery", leader: 'Capt. J. Howard Carlisle', x: 13, y: 4 },
    // ---- Union: demonstration at Blackburn's Ford ----
    {
      id: 'u_richardson', side: 'union', type: 'infantry', name: '4th Brigade (Richardson)', leader: 'Col. Israel Richardson', x: 21, y: 12,
      order: { kind: 'hold', radius: 1, untilTurn: 8 },
    },

    // ---- Confederate: the left, near the Stone Bridge ----
    {
      id: 'c_evans', side: 'confederate', type: 'infantry', name: "Evans' Demi-Brigade", leader: 'Col. Nathan Evans', x: 10, y: 5, hp: 60, under: 'only half a brigade',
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
      id: 'c_garrison', side: 'confederate', type: 'infantry', name: 'Manassas Garrison', leader: 'Col. George Terrett', x: 10, y: 13, hp: 50, under: 'only the men left behind to guard the junction',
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
        id: 'c_hampton', side: 'confederate', type: 'infantry', name: "Hampton's Legion", leader: 'Col. Wade Hampton', x: 10, y: 12, hp: 60, under: 'only about 600 men',
        order: { kind: 'defend', x: 7, y: 6, radius: 2, untilTurn: 9 },
      }],
    },
    {
      turn: 4, side: 'union',
      units: [{ id: 'u_howard', side: 'union', type: 'infantry', name: '3rd Brigade (Howard)', leader: 'Col. Oliver O. Howard', x: 21, y: 1 }],
    },
    {
      // about 350 men, most of them a few weeks in uniform, sent up to the guns on Henry Hill
      turn: 8, side: 'union',
      units: [{ id: 'u_marines', side: 'union', type: 'infantry', name: 'Marine Battalion (Reynolds)', leader: 'Maj. John G. Reynolds', x: 7, y: 1, hp: 25, under: 'only about 350 men, most of them recruits' }],
    },
    {
      // off the train at Manassas Junction: closer to the fight than the edge of the map, so a turn later than when they came from there
      turn: 6, side: 'confederate',
      units: [{ id: 'c_smith', side: 'confederate', type: 'infantry', name: '4th Brigade (Kirby Smith)', leader: 'Brig. Gen. E. Kirby Smith', x: 8, y: 12 }],
    },
    {
      turn: 7, side: 'confederate',
      units: [{ id: 'c_early', side: 'confederate', type: 'infantry', name: '6th Brigade (Early)', leader: 'Col. Jubal Early', x: 0, y: 12 }],
    },
  ],

  // Hampton's train and Kirby Smith's: each has its cars in the station the turn before its men get off, and backs out the turn after
  trains: [
    { side: 'confederate', y: 13, stops: [{ turn: 0, x: 6 }, { turn: 1, x: 13 }, { turn: 3, x: null }] },
    { side: 'confederate', y: 13, stops: [{ turn: 4, x: 6 }, { turn: 5, x: 13 }, { turn: 7, x: null }] },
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
        'You are Brig. Gen. Irvin McDowell, and you command the Union army.',
        "Most of your army, the Second Division under Col. David Hunter and the Third under Col. Samuel Heintzelman, start at the top of the map. Cross the creek, Bull Run, at Sudley Ford and drive south, into the enemy's flank.",
        "The First Division, under Brig. Gen. Daniel Tyler, faces the Stone Bridge. Keep the Confederates there busy, or fight your way across.",
        'VICTORY: If your infantry captures Henry House Hill or Manassas Junction (which takes two or more turns), or you break the Confederate army, then you have won.',
        'DEFEAT: If you fail to win within 14 turns, or lose 80% of your strength, then your army will flee the field and you will lose.',
        "Watch the railroad at the bottom of the map. Trains bring fresh Confederate brigades in from the left to Manassas Junction, on turns 2 and 6. One more brigade marches in from the bottom left on turn 7.",
      ],
    confederate:
      [
        'You command two Confederate armies: that of Brig. Gen. P. G. T. Beauregard, along Bull Run, and that of Brig. Gen. Joseph E. Johnston, which is still arriving from the Shenandoah Valley.',
        "The Union army is coming around the left end of your line, across Sudley Ford at the top of the map. Only Col. Nathan Evans's brigade, near the Stone Bridge, is there to meet it.",
        'The brigades of Brig. Gen. Barnard Bee, Col. Francis Bartow and Brig. Gen. Thomas Jackson wait in reserve. Others guard the fords further down Bull Run, far from the fight. Move them to the left of the map in time.',
        'VICTORY: If you hold Henry House Hill and Manassas Junction for 14 turns, or break the Union army (reduce it below 20% strength), then you have won.',
        'DEFEAT: If you lose Henry House Hill or Manassas Junction, or fall below 20% strength, then your army will flee and you will lose.',
        'Reinforcements arrive by train at Manassas Junction on turns 2 and 6, and on foot from the bottom left on turn 7. A small garrison guards the junction itself.',
      ],
  },

  edge: {
    union: {
      text: 'Because you held Fort Sumter, every town in the North wants to see the men who did it. Captain Doubleday would sooner fight: he brings his company and its guns to McDowell.',
      unit: { id: 'u_sumter', side: 'union', type: 'artillery', name: "Doubleday's Company", leader: 'Capt. Abner Doubleday', x: 16, y: 1, hp: 50, under: 'a single company' },
    },
    confederate: {
      text: 'Because you took Fort Sumter, the harbor batteries at Charleston have nothing left to aim at. Some of the gunners come north with Beauregard.',
      unit: { id: 'c_charleston', side: 'confederate', type: 'artillery', name: 'Charleston Gunners', leader: 'From the harbor batteries', x: 11, y: 12, hp: 50, under: 'only some of the gunners', order: { kind: 'defend', x: 8, y: 9, radius: 1 } },
    },
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Dawn, Sunday, July 21, 1861. Spectators from Washington have driven out in carriages, with picnic baskets, to watch the Union army win. They expect it to be easy, and to be the only battle of the war.' },
        { speaker: 'mcdowell', text: "Brigadier General Tyler, who commands our First Division, will pretend to attack at the Stone Bridge with his men. Meanwhile Colonel Hunter's Second Division and Colonel Heintzelman's Third Division will march around the Confederates' left and cross at Sudley Ford." },
        { speaker: 'mcdowell', text: 'General Beauregard commands the Confederate army here, along Bull Run. General Johnston has a second one, in the Shenandoah Valley. If we are quick, we can beat Beauregard before Johnston arrives to help him.' },
        { speaker: 'hunter', text: 'We left our camps around Centreville at two in the morning, General, and it is more than ten miles by the back roads to Sudley Ford. Tyler\'s division was on the turnpike ahead of us, and we had to wait for it to clear the road.' },
        { speaker: 'hunter', text: 'We meant to cross Bull Run at seven, and we are more than two hours late. The men are tired, but they are in high spirits.' },
        { speaker: 'beauregard', text: 'I mean to cross Bull Run at the fords in the southeast and strike the left end of the Union army, toward its camps at Centreville. Let the Yankees come to the Stone Bridge. Colonel Evans has a small brigade there, and can hold it.', places: ["Mitchell's Ford", "Blackburn's Ford"] },
        { speaker: 'johnston', text: "Half my army is still on the trains from the Shenandoah Valley. I'd sooner not stake everything on the enemy doing what we expect." },
        { speaker: 'evans', text: "The Yankees are firing at the bridge, but it's half-hearted. They're not really trying to cross here, so they must be crossing somewhere else. I don't like it.", to: '', places: ['Stone Bridge'] },
      ],
    },
    {
      id: 'signal',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'move' && !!ctx.unit && crossedNorth(ctx.unit),
      lines: (s) => [
        { speaker: 'alexander', text: 'This is Captain Alexander, the signal officer, on Signal Hill. I can see the sun flash on a brass cannon near Sudley Ford. The Yankees have crossed Bull Run beyond the left end of our line.' },
        { speaker: 'alexander', text: 'Signal to Colonel Evans, by flag: "Look out for your left; your position is turned."' },
        { speaker: 'evans', text: 'Run to Matthews Hill! The Yankees have crossed Bull Run and are coming around behind us, and we must stop them there for as long as we can. Leave a few men at the bridge, so that it looks guarded.', places: ['Matthews Hill', 'Stone Bridge'] },
        s.units.some((u) => u.id === 'u_burnside' && crossedNorth(u))
          ? { speaker: 'burnside', text: 'This is Colonel Burnside. My brigade, half of it from Rhode Island, is over Bull Run, and there are Confederates ahead of us! Form a line of battle!' }
          : { speaker: officer(s, { x: 6, y: 2 }, crossedNorth).id, text: `My ${officer(s, { x: 6, y: 2 }, crossedNorth).command} is over Bull Run, and there are Confederates ahead of us! Form a line of battle!` },
      ],
    },
    {
      id: 'first_blood',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'attack',
      lines: (s) => [
        { speaker: 'narrator', text: 'The first volleys crash across the fields. For most of the men on both sides, this is the first time they have been under fire.' },
        side(s, 'union').length >= side(s, 'confederate').length
          ? { speaker: 'mcdowell', text: "Keep Colonel Hunter's and Colonel Heintzelman's divisions moving south. Every hour we give the Confederates, more of Johnston's men come off the trains." }
          : { speaker: 'mcdowell', text: "Press the Confederates hard. The longer this takes, the more of Johnston's men will be here." },
        { speaker: 'beauregard', text: "So the real Union attack is on our left, not at the Stone Bridge. Send General Bee's and Colonel Bartow's brigades toward the firing. They have come from the Valley with General Johnston. And tell General Jackson to bring up his brigade of Virginians from the reserve.", units: ['c_bee', 'c_bartow', 'c_jackson'] },
      ],
    },
    {
      id: 'bridge',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'move' && !!ctx.unit && crossedAtBridge(ctx.unit),
      lines: (s) => [
        ...(s.units.some((u) => u.id === 'u_sherman' && crossedAtBridge(u)) ? SHERMAN_CROSSES : TYLER_CROSSES),
        s.firedEvents.has('signal')
          ? { speaker: 'evans', text: 'The Yankees have found a way over Bull Run near the bridge as well. We are being squeezed from two sides.', places: ['Stone Bridge'] }
          : { speaker: 'evans', text: 'The Yankees have found a way over Bull Run near the bridge. They will come at us from the side.', places: ['Stone Bridge'] },
      ],
    },
    {
      id: 'hampton',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && !!unit(s, 'c_hampton') && s.turn === 2,
      lines: [
        { speaker: 'hampton', text: 'My Legion has come off the train from Richmond, General Beauregard. That is six hundred South Carolinians, ready to march to the sound of the guns.' },
        { speaker: 'beauregard', text: 'Take them up to Henry House Hill. We must hold the Warrenton Turnpike, the road just north of it. It is the way the Union army wants to come.' },
      ],
    },
    {
      id: 'bee_rally',
      trigger: 'afterAction',
      when: (s, ctx) =>
        ctx?.kind === 'attack' &&
        (ctx.target?.id === 'c_bee' || ctx.target?.id === 'c_bartow' || ctx.target?.id === 'c_evans') &&
        !!ctx.attackResult && ctx.attackResult.damage >= 25 && !!unit(s, 'c_bee'),
      lines: (s) => [
        { speaker: 'bee', text: "General Bee here, with a brigade from the Shenandoah Valley. We can't hold this ground much longer. Fall back across the turnpike! Form up again on Henry House Hill!" },
        { speaker: officer(s, unit(s, 'c_bee') ?? HENRY).id, text: "The rebels are giving way! Keep after them, boys. Don't give them time to form again!" },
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
              ...(s.firedEvents.has('bee_rally') ? [] : [{ speaker: 'narrator', text: "General Barnard Bee, who has brought a brigade from the Shenandoah Valley, points at General Jackson's men." }]),
              { speaker: 'bee', text: 'There is Jackson standing like a stone wall! Rally behind the Virginians!' },
              { speaker: 'jackson', text: 'Steady, men. Hold your fire until the Yankees are close. Then give them the bayonet.' },
              { speaker: officer(s, HENRY).id, text: "There's a fresh Confederate brigade on Henry House Hill, and it isn't moving. Bring up the cannon. We have to capture that hill.", places: ['Henry House'] },
            ]
          : [
              { speaker: 'jackson', text: 'Steady, men. Hold your fire until the Yankees are close. Then give them the bayonet.' },
              { speaker: officer(s, HENRY).id, text: "There's a fresh Confederate brigade on Henry House Hill, and it isn't moving. Bring up the cannon. We have to capture that hill.", places: ['Henry House'] },
            ],
    },
    {
      id: 'blue_regiment',
      trigger: 'afterAction',
      // as the first Confederate infantry comes up close to his cannon, before it can have attacked them
      when: (s, ctx) => {
        const guns = unit(s, 'u_griffin');
        const close = guns ? side(s, 'confederate').filter((u) => u.type === 'infantry' && near(u, guns, 2)) : [];
        return ctx?.kind === 'move' && close.length === 1 && close[0].id === ctx.unit?.id;
      },
      lines: [
        { speaker: 'griffin', text: 'Major Barry, a regiment in blue coats is coming out of the woods on our right. They are not our men, they are Confederates! Let me fire my cannon at them!' },
        { speaker: 'barry', text: 'Hold your fire, Captain Griffin. They are wearing blue, so they are Union infantry, sent to protect your cannon.' },
        { speaker: 'narrator', text: 'They were Confederates, the 33rd Virginia. Uniforms had not been standardized in 1861, and some Confederate regiments wore blue.' },
        { speaker: 'narrator', text: "In the real battle, because of Major Barry's order, nobody fired as the Virginians came up close. Then they shot down the gunners and more than fifty of the horses that pulled the cannon, and captured two of Captain Griffin's cannon." },
        { speaker: 'narrator', text: 'The Union infantry that really had been sent to protect the cannon, the New York Fire Zouaves and a battalion of Marines, ran away. The Marines came back, and ran away twice more.' },
        { speaker: 'narrator', text: "So Captain Griffin had been right, and Major Barry, the Union army's chief of artillery, had been wrong. But a captain who insulted a major could be court-martialed, and Captain Griffin had to choose his words with care." },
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
        { speaker: 'howard', text: 'My brigade marched last in the column that crossed at Sudley Ford, General McDowell. The men ran much of the way in this heat. Where do you want us?' },
        { speaker: 'mcdowell', text: 'Down the Sudley Road to Henry House Hill, Colonel Howard. That is the ground we have to capture.', places: ['Sudley Road', 'Henry House'] },
      ],
    },
    {
      id: 'train',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'tyler', text: 'There is a train on the railroad, General, going to Manassas Junction. Its cars are full of Confederate soldiers.', places: ['Manassas Junction'] },
        { speaker: 'mcdowell', text: "Those are more of General Johnston's men, from the Shenandoah Valley. We must take Henry House Hill before they can march to it.", places: ['Henry House'] },
      ],
    },
    {
      id: 'kirby_smith',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && !!unit(s, 'c_smith'),
      lines: [
        { speaker: 'johnston', text: 'The last of my army from the Shenandoah Valley is off the trains. General Kirby Smith, march your brigade to the left, toward the sound of the firing.' },
        { speaker: 'kirbysmith', text: 'An engine broke down on the way, and we have heard the cannon for miles. My men are ready, General Johnston.' },
      ],
    },
    {
      id: 'early',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && !!unit(s, 'c_early'),
      lines: [
        { speaker: 'early', text: "My brigade is here, General Beauregard. We have marched all the way from the fords in the southeast, farther down Bull Run. Where do you want us?" },
        { speaker: 'beauregard', text: 'Go past Chinn Ridge, west of Henry House Hill, Colonel Early. Get around the right end of the Union line and hit it hard.' },
        { speaker: 'mcdowell', text: "There is dust to the southwest, the kind that marching men raise. Are they ours or the enemy's? Find out, now!" },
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
                { speaker: officer(s, HENRY).id, text: `General McDowell, my ${officer(s, HENRY).command} is on Henry House Hill! If we can capture and hold it, the Union has won the battle!`, places: ['Henry House'] },
                { speaker: 'jackson', text: 'Drive the Yankees off Henry House Hill before they capture it. Every man forward!', places: ['Henry House'] },
              ]
            : [
                { speaker: 'mcdowell', text: "Our men are at Manassas Junction! Capture and hold it, and we have won the battle! Then tear up the railroad, so that no more of Johnston's men can come!" },
                { speaker: 'johnston', text: 'Union troops at Manassas Junction? Send everything we have back there, now, before they capture it!' },
              ];
        return lines;
      },
    },
    {
      id: 'counterattack',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn >= 9,
      lines: [
        { speaker: 'beauregard', text: 'The Union army is worn out. It has been marching and fighting since two in the morning. Order our whole line forward!' },
        { speaker: 'jackson', text: "Reserve your fire until they're within fifty yards. Then fire, and give them the bayonet. And when you charge, yell like furies!" },
        { speaker: 'sherman', text: 'The rebels are coming on along the whole line. Close up. Close up!' },
      ],
    },
    {
      id: 'late_day',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn >= 12,
      lines: [
        { speaker: 'narrator', text: 'Late afternoon. The heat is fierce, canteens are empty, and both armies are close to exhaustion.' },
        { speaker: 'mcdowell', text: 'One more push. If we cannot capture Henry House Hill or Manassas Junction before dark, we have lost.', places: ['Henry House'] },
        { speaker: 'beauregard', text: 'Hold Henry House Hill and Manassas Junction until sundown, and we have won.' },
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
        { speaker: 'heintzelman', text: "Our men are leaving the line a hundred at a time. They haven't panicked yet, they're just worn out. We can't take much more." },
        { speaker: 'mcdowell', text: "Pull back the brigades that are hurt the worst, and keep the rest together. If the army falls apart now, our men won't stop running until they reach the Potomac River." },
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
        { speaker: 'johnston', text: 'Our line is breaking up. Gather the stragglers and rally them around every flag you can find.' },
        { speaker: 'beauregard', text: 'Every man who can carry a musket, to Henry House Hill!' },
      ],
    },
  ],

  outro: {
    union: [
      { speaker: 'mcdowell', text: 'We have won the battle, and the Confederate army is falling back toward the Rappahannock River. Wire Washington. The road to Richmond is open.' },
      { speaker: 'johnston', text: 'My men came too late, and there were too few of them. Fall back, and save what we can.' },
    ],
    confederate: (s) => s.result?.reason === 'turnLimit' ? [
      { speaker: 'beauregard', text: 'The day is over, and we still hold Henry House Hill and Manassas Junction. The Yankees are going back across Bull Run.' },
      { speaker: 'mcdowell', text: 'We could not capture Henry House Hill or Manassas Junction, and the men can do no more. March them back to the forts around Washington.' },
      { speaker: 'narrator', text: 'The real battle ended worse for the Union. Its retreat became a rout, mixed up with the fleeing spectators. The Confederates were too disorganized to pursue, and both sides now knew the war would be long and bloody.' },
    ] : [
      { speaker: 'beauregard', text: 'The Yankees are running! Their whole army is streaming back across Bull Run.' },
      { speaker: 'mcdowell', text: 'My army is gone. It was not beaten so much as dissolved. Get the men back to the forts around Washington.' },
      { speaker: 'narrator', text: 'This is how the real battle ended. The Union retreat became a rout, mixed up with the fleeing spectators. The Confederates were too disorganized to pursue, and both sides now knew the war would be long and bloody.' },
    ],
  },
};
