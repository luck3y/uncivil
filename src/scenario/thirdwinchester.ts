// The Third Battle of Winchester, or Opequon, September 19, 1864
//
// One tile is roughly 300 yards, and north is up. A unit is a brigade. The day comes in three parts: the attack from the east, which is late, because
// the whole army was sent through one ravine; the Confederate counterattack at the gap between the two Union corps, which nearly won; and then
// Crook on the flank and five brigades of cavalry down the pike from the north.
//
// Not here: the fighting at the Opequon fords in the morning, and Breckinridge's men holding the cavalry off north of the town until two o'clock.
//
// Real: that Hayes (23rd Ohio, afterward President) waded a swamp at the head of his brigade, that McKinley, another President, was on Crook's staff, and
// that Harrison, a third, was with Sherman at the time; that Crook had shared a room with Sheridan at West Point; that Rodes was killed in the
// counterattack and Russell in stopping it; that Colonel Patton, mortally wounded here, was the grandfather of the general of the next century; that
// seven guns were hidden in haystacks; that Custer charged with his band playing; that Early afterward blamed the cavalry; and that Rodes had
// saved Mrs. Gordon from capture in the town. Averell did make a fortune in asphalt. What they say here is made up.
//
// Main source: Wikipedia's "Third Battle of Winchester", and its articles on the men.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=creeks  F=ford  u=swamp  W=forts  s=stone walls  o=farm  t=Winchester  *=the redoubt

import type { GameState, Scenario, Side } from '../engine/types';
import { THIRD_WINCHESTER_HISTORY } from './thirdwinchesterHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const hold = (x: number, y: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius });
/** Stays near here until turn `untilTurn`, as it did in the real battle, when the computer plays. */
const until = (x: number, y: number, untilTurn: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius, untilTurn });

export const THIRD_WINCHESTER: Scenario = {
  id: 'third-winchester-1864',
  title: 'Third Winchester',
  date: 'September 19, 1864',
  blurb:
    'Nobody has ever beaten the Confederates in the Shenandoah Valley for long. Phil Sheridan has forty thousand men, and has sent them all through one narrow ravine to do it. ' +
    'Jubal Early has fifteen thousand, and a few hours before the rest come out at the other end.',
  history: THIRD_WINCHESTER_HISTORY,
  terrainNames: { river: 'Creek', fort: 'Old fort', lane: 'Stone wall', town: 'Winchester', mud: 'Swamp', objective: 'The redoubt', house: 'Farm', rail: 'Railroad' },
  width: 22,
  height: 15,
  map: [
    'f...=.#..f....f...f..f',
    '.f..=.#....f......f...',
    '....=.#.f....o..f....f',
    '.W..=.#.....f.....f...',
    '...hW.#..uF~~~~F~~~~F~',
    '....=.#..u.fff..fff...',
    '.h..=.#.f..fff...ff..f',
    '..tt=s#....fff..ff....',
    '.ttt=*s..h......f..h=.',
    '..tt==================',
    '..tt..s.fo.h...f..h.h.',
    '.f=....h.f.....h..f..f',
    'F~~~~~F~~~F~~~~~F~~~~~',
    '..====================',
    'f.=...f..f....f...f..f',
  ],
  labels: [
    { text: 'Winchester', aka: ['the town'], x: 1.9, y: 6.4, area: [[1, 7, 3, 10, 't']] },
    { text: 'The redoubt', aka: ['the fort'], x: 6.4, y: 9.4, area: [[5, 8, 5, 8]] },
    { text: 'Berryville Pike', aka: ['the pike'], x: 13.6, y: 8.6, area: [[4, 9, 21, 9]] },
    { text: 'Martinsburg Pike', x: 2.4, y: 1.4, area: [[4, 0, 4, 7]] },
    { text: 'Red Bud Run', aka: ['the run'], x: 14, y: 3.4, area: [[9, 4, 21, 5, '~Fu']] },
    { text: 'Second Woods', aka: ['the woods'], x: 12, y: 7.6, area: [[11, 5, 13, 7, 'f']] },
    { text: 'First Woods', x: 17.4, y: 4.7, area: [[16, 5, 18, 7, 'f']] },
    { text: 'Fort Collier', x: 4.2, y: 3.5, area: [[4, 4, 4, 4]] },
    { text: 'Star Fort', x: 1.2, y: 2.5, area: [[1, 3, 1, 3]] },
    { text: "Abram's Creek", x: 13, y: 11.6, area: [[0, 12, 21, 12, '~F']] },
    { text: 'Senseny Road', x: 14.5, y: 13.6, area: [[3, 13, 21, 13]] },
  ],
  firstSide: 'union',
  turnLimit: 11,
  turnLimitWinner: 'confederate',
  nightfall: 'It is dark, and Early is still in Winchester.',
  noRoutWhileWaiting: ['union', 'confederate'],
  routThreshold: { union: 0.2, confederate: 0.15 },
  objectives: [{ id: 'redoubt', name: 'the redoubt', x: 5, y: 8, owner: 'confederate', capturedBy: 'union' }],

  units: [
    // ---- Union: Wright's Sixth Corps, across the Berryville Pike ----
    { id: 'u_wheaton', side: 'union', type: 'infantry', name: "Getty's 1st Brigade (Wheaton)", leader: 'Brig. Gen. Frank Wheaton', x: 16, y: 11, hp: 69 },
    { id: 'u_warner', side: 'union', type: 'infantry', name: "Getty's Vermonters (Warner)", leader: 'Col. James Warner', x: 16, y: 10, hp: 71 },
    { id: 'u_emerson', side: 'union', type: 'infantry', name: "Ricketts's 1st Brigade (Emerson)", leader: 'Col. William Emerson', x: 16, y: 9, hp: 67 },
    { id: 'u_keifer', side: 'union', type: 'infantry', name: "Ricketts's 2nd Brigade (Keifer)", leader: 'Col. J. Warren Keifer', x: 16, y: 8, hp: 67 },
    { id: 'u_tompkins', side: 'union', type: 'artillery', name: 'Sixth Corps Guns (Tompkins)', leader: 'Col. Charles Tompkins', x: 17, y: 9, hp: 71 },
    { id: 'u_edwards', side: 'union', type: 'infantry', name: "Russell's 3rd Brigade (Edwards)", leader: 'Col. Oliver Edwards', x: 19, y: 9, hp: 74, order: until(19, 9, 3) },
    { id: 'u_upton', side: 'union', type: 'infantry', name: "Russell's 2nd Brigade (Upton)", leader: 'Brig. Gen. Emory Upton', x: 19, y: 8, hp: 74, order: until(19, 8, 3) },

    // ---- Union: Emory's Nineteenth Corps, in the First Woods ----
    { id: 'u_sharpe', side: 'union', type: 'infantry', name: "Grover's 3rd Brigade (Sharpe)", leader: 'Col. Jacob Sharpe', x: 16, y: 7, hp: 62 },
    { id: 'u_birge', side: 'union', type: 'infantry', name: "Grover's 1st Brigade (Birge)", leader: 'Brig. Gen. Henry Birge', x: 16, y: 6, hp: 64 },
    { id: 'u_molineux', side: 'union', type: 'infantry', name: "Grover's 2nd Brigade (Molineux)", leader: 'Col. Edward Molineux', x: 16, y: 5, hp: 64 },
    { id: 'u_beal', side: 'union', type: 'infantry', name: "Dwight's 1st Brigade (Beal)", leader: 'Col. George Beal', x: 18, y: 6, hp: 62 },
    { id: 'u_mcmillan', side: 'union', type: 'infantry', name: "Dwight's 2nd Brigade (McMillan)", leader: 'Brig. Gen. James McMillan', x: 18, y: 5, hp: 62 },

    // ---- Union: Wilson's cavalry, on the Senseny Road ----
    { id: 'u_mcintosh', side: 'union', type: 'cavalry', name: "Wilson's 1st Brigade (McIntosh)", leader: 'Brig. Gen. John McIntosh', x: 17, y: 13, hp: 66 },
    { id: 'u_chapman', side: 'union', type: 'cavalry', name: "Wilson's 2nd Brigade (Chapman)", leader: 'Brig. Gen. George Chapman', x: 18, y: 14, hp: 64 },

    // ---- Confederate: Ramseur's division, which has held the pike alone since dawn ----
    { id: 'c_rdjohnston', side: 'confederate', type: 'infantry', name: "Johnston's North Carolinians", leader: 'Brig. Gen. Robert Johnston', x: 11, y: 9, hp: 73, order: until(11, 9, 8, 1) },
    { id: 'c_pegram', side: 'confederate', type: 'infantry', name: "Pegram's Virginians", leader: 'Brig. Gen. John Pegram', x: 11, y: 8, hp: 73, order: until(11, 8, 8, 1) },
    { id: 'c_godwin', side: 'confederate', type: 'infantry', name: "Godwin's North Carolinians", leader: 'Brig. Gen. Archibald Godwin', x: 11, y: 10, hp: 73, order: until(11, 10, 8, 1) },
    { id: 'c_nelson', side: 'confederate', type: 'artillery', name: "Nelson's Guns", leader: 'Lt. Col. William Nelson', x: 9, y: 9, hp: 82, order: hold(9, 9, 1) },

    // ---- Confederate: Gordon's division, in the Second Woods ----
    { id: 'c_atkinson', side: 'confederate', type: 'infantry', name: "Evans's Georgians (Atkinson)", leader: 'Col. Edmund Atkinson', x: 12, y: 5, hp: 82, order: until(12, 5, 8, 1) },
    { id: 'c_terry', side: 'confederate', type: 'infantry', name: "Terry's Virginians", leader: 'Brig. Gen. William Terry', x: 12, y: 6, hp: 80, order: until(12, 6, 8, 1) },
    { id: 'c_york', side: 'confederate', type: 'infantry', name: "York's Louisianians", leader: 'Brig. Gen. Zebulon York', x: 12, y: 7, hp: 78, order: until(12, 7, 8, 1) },
    { id: 'c_braxton', side: 'confederate', type: 'artillery', name: "Braxton's Guns, in the haystacks", leader: 'Lt. Col. Carter Braxton', x: 10, y: 6, hp: 82, order: hold(10, 6, 1) },

    // ---- Confederate: Rodes's division, just come ----
    { id: 'c_battle', side: 'confederate', type: 'infantry', name: "Battle's Alabamians", leader: 'Brig. Gen. Cullen Battle', x: 9, y: 7, hp: 88 },
    { id: 'c_grimes', side: 'confederate', type: 'infantry', name: "Grimes's North Carolinians", leader: 'Brig. Gen. Bryan Grimes', x: 9, y: 8, hp: 88 },
    { id: 'c_cook', side: 'confederate', type: 'infantry', name: "Cook's Georgians", leader: 'Brig. Gen. Philip Cook', x: 8, y: 7, hp: 84 },

    // ---- Confederate: cavalry on both ends ----
    { id: 'c_wickham', side: 'confederate', type: 'cavalry', name: "Wickham's Virginians (Munford)", leader: 'Col. Thomas Munford', x: 11, y: 3, hp: 73, order: hold(11, 3, 1) },
    { id: 'c_breathed', side: 'confederate', type: 'horse', name: "Breathed's Horse Artillery", leader: 'Maj. James Breathed', x: 12, y: 2, hp: 73, order: hold(12, 2, 1) },
    { id: 'c_bjohnson', side: 'confederate', type: 'cavalry', name: "Lomax's Cavalry (Johnson)", leader: 'Brig. Gen. Bradley Johnson', x: 11, y: 13, hp: 69, order: hold(11, 13, 1) },
  ],

  reinforcements: [
    {
      turn: 4,
      side: 'union',
      units: [
        { id: 'u_wells', side: 'union', type: 'infantry', name: "Thoburn's 1st Brigade (Wells)", leader: 'Col. George Wells', x: 21, y: 6, hp: 69 },
        { id: 'u_tharris', side: 'union', type: 'infantry', name: "Thoburn's 3rd Brigade (Harris)", leader: 'Col. Thomas Harris', x: 21, y: 7, hp: 67 },
      ],
    },
    {
      turn: 4,
      side: 'union',
      units: [
        { id: 'u_hayes', side: 'union', type: 'infantry', name: "Duval's 1st Brigade (Hayes)", leader: 'Col. Rutherford B. Hayes', x: 21, y: 2, hp: 71 },
        { id: 'u_ddjohnson', side: 'union', type: 'infantry', name: "Duval's 2nd Brigade (Johnson)", leader: 'Col. Daniel Johnson', x: 21, y: 3, hp: 69 },
        { id: 'u_dupont', side: 'union', type: 'artillery', name: "du Pont's Guns", leader: 'Capt. Henry A. du Pont', x: 20, y: 2, hp: 71 },
      ],
    },
    {
      turn: 6,
      side: 'union',
      from: 'north',
      units: [
        { id: 'u_custer', side: 'union', type: 'cavalry', name: "Merritt's 1st Brigade (Custer)", leader: 'Brig. Gen. George A. Custer', x: 5, y: 0, hp: 73 },
        { id: 'u_devin', side: 'union', type: 'cavalry', name: "Merritt's 2nd Brigade (Devin)", leader: 'Brig. Gen. Thomas Devin', x: 7, y: 0, hp: 71 },
        { id: 'u_lowell', side: 'union', type: 'cavalry', name: "Merritt's Reserve Brigade (Lowell)", leader: 'Col. Charles Russell Lowell', x: 8, y: 0, hp: 69 },
        { id: 'u_schoonmaker', side: 'union', type: 'cavalry', name: "Averell's 1st Brigade (Schoonmaker)", leader: 'Col. James Schoonmaker', x: 3, y: 0, hp: 67 },
      ],
    },
    {
      turn: 4,
      side: 'confederate',
      from: 'north',
      units: [
        { id: 'c_patton', side: 'confederate', type: 'infantry', name: "Wharton's Virginians (Patton)", leader: 'Col. George S. Patton', x: 4, y: 0, hp: 80 },
        { id: 'c_forsberg', side: 'confederate', type: 'infantry', name: "Wharton's Virginians (Forsberg)", leader: 'Col. Augustus Forsberg', x: 4, y: 1, hp: 78 },
      ],
    },
    {
      turn: 5,
      side: 'confederate',
      from: 'north',
      units: [
        { id: 'c_payne', side: 'confederate', type: 'cavalry', name: "Payne's Virginians", leader: 'Col. William Payne', x: 4, y: 0, hp: 67 },
      ],
    },
    { turn: 8, side: 'union', units: [{ id: 'u_horse', side: 'union', type: 'horse', name: 'Cavalry Corps Horse Artillery', leader: 'Horse batteries of Merritt\'s division', x: 6, y: 0, hp: 59 }] },
  ],

  characters: [
    { id: 'sheridan', name: 'Philip Sheridan', title: 'Maj. Gen., Army of the Shenandoah', side: 'union', at: { x: 20, y: 8 } },
    { id: 'wright', name: 'Horatio Wright', title: 'Maj. Gen., Sixth Corps', side: 'union', units: ['u_wheaton', 'u_warner', 'u_emerson', 'u_keifer', 'u_tompkins'] },
    { id: 'darussell', name: 'David A. Russell', title: 'Brig. Gen., 1st Division, Sixth Corps', side: 'union', units: ['u_edwards', 'u_upton'], at: { x: 19, y: 10 } },
    { id: 'emory', name: 'William Emory', title: 'Brig. Gen., Nineteenth Corps', side: 'union', units: ['u_sharpe', 'u_birge', 'u_molineux', 'u_beal', 'u_mcmillan'] },
    { id: 'crook', name: 'George Crook', title: 'Maj. Gen., Army of West Virginia', side: 'union', units: ['u_wells', 'u_tharris', 'u_ddjohnson', 'u_dupont'] },
    { id: 'hayes', name: 'Rutherford B. Hayes', title: "Col., Crook's command", side: 'union', units: ['u_hayes'] },
    { id: 'custer', name: 'George A. Custer', title: "Brig. Gen., Merritt's Division", side: 'union', units: ['u_custer', 'u_devin', 'u_lowell'] },
    { id: 'averell', name: 'William W. Averell', title: 'Brig. Gen., 2nd Cavalry Division', side: 'union', units: ['u_schoonmaker'] },
    { id: 'early', name: 'Jubal Early', title: 'Lt. Gen., Army of the Valley', side: 'confederate', at: { x: 5, y: 9 } },
    { id: 'ramseur', name: 'Stephen Ramseur', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_rdjohnston', 'c_pegram', 'c_godwin', 'c_nelson'] },
    { id: 'gordon', name: 'John B. Gordon', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_atkinson', 'c_terry', 'c_york', 'c_braxton'] },
    { id: 'rodes', name: 'Robert Rodes', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_battle', 'c_grimes', 'c_cook'] },
    { id: 'breckinridge', name: 'John C. Breckinridge', title: 'Maj. Gen., once Vice President', side: 'confederate', units: ['c_forsberg'] },
    { id: 'gspatton', name: 'George S. Patton', title: "Col., Wharton's Division", side: 'confederate', units: ['c_patton'] },
    { id: 'fitzlee', name: 'Fitzhugh Lee', title: 'Maj. Gen., cavalry', side: 'confederate', units: ['c_wickham', 'c_breathed', 'c_bjohnson', 'c_payne'] },
    { id: 'narrator', name: 'September 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You command the Army of the Shenandoah. It should have been in front of Winchester at dawn. The whole of it came through Berryville Canyon, with its wagons, and it is nearly noon.',
      'Wright is on the pike and Emory in the woods to the right of him. The pike bends away to the left. If Wright follows it, a gap opens between them, and somebody will come through it.',
      "Russell's two brigades are behind the center. Keep them for that.",
      "Crook comes on turn 4, on both sides of Red Bud Run. The run can be crossed at the fords, and at its head there is a swamp.",
      'Four brigades of cavalry come down the Martinsburg Pike from the north on turn 6, behind everybody.',
      'VICTORY: Capture the redoubt in front of Winchester, or break the Confederate army (reduce it below 15% strength, once all of it has come).',
      'DEFEAT: Night falls (the end of turn 11), or your army falls below 20% strength once all of it has come.',
    ],
    confederate: [
      'You command the Army of the Valley, or as much of it as is here. Yesterday it was spread over twenty miles, and Sheridan knew it. You have marched all night to put that right.',
      "Ramseur has held the pike by himself since dawn. Gordon is in the woods to his left. Rodes has just come up, behind the place where the two enemy corps are drifting apart.",
      "Breckinridge's men come in from the north on turn 4. Something will be coming after them.",
      "The enemy has more than twice your numbers. Hit him now, while a third of him is still in the ravine. Then stand behind the stone walls.",
      'VICTORY: Hold the redoubt until night (the end of turn 11), or break the Union army (reduce it below 20% strength, once all of it has come).',
      'DEFEAT: The Union captures the redoubt, or your army falls below 15% strength once all of it has come.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Twenty minutes to twelve. Sheridan planned to beat one Confederate division at breakfast, before the others could come. Then his army met its own wagons in a ravine.' },
        { speaker: 'sheridan', text: 'Who let the baggage go first?', to: 'wright' },
        { speaker: 'wright', text: 'It was my baggage, General.' },
        { speaker: 'sheridan', text: 'I know that it was your baggage! I have been reading your name on it since six o\'clock! Forward!' },
      ],
    },
    {
      id: 'early_morning',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'early', text: 'They have given us the whole morning. I call that handsome.' },
        { speaker: 'rodes', text: 'There is a gap opening between their two corps, sir. One could drive a wagon through it.' },
        { speaker: 'early', text: 'They have tried wagons. Drive a division through it.', to: 'rodes' },
      ],
    },
    {
      id: 'haystacks',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && !!unit(s, 'c_braxton'),
      lines: [
        { speaker: 'emory', text: 'We have pushed them out of the woods! There is nothing in front of us but haystacks!' },
        { speaker: 'sheridan', text: 'How many haystacks?' },
        { speaker: 'emory', text: 'Seven. Very evenly spaced.' },
        { speaker: 'gordon', text: 'Good morning, gentlemen.', aside: '(There were seven guns in them. This is real.)' },
      ],
    },
    {
      id: 'gap',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && (!!unit(s, 'u_edwards') || !!unit(s, 'u_upton')),
      lines: [
        { speaker: 'wright', text: 'They are through between us and Emory! Two thousand men are going to the rear, and I believe some of them are officers!' },
        { speaker: 'darussell', text: 'Then I had better go to the front, and make room.' },
        { speaker: 'narrator', text: 'In the real battle Russell was shot in the chest here, told nobody, and went on until a shell killed him. His division closed the gap.' },
      ],
    },
    {
      id: 'crook_comes',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'crook', text: 'You said to stay in reserve, Phil. I have stayed, and I did not care for it.', to: 'sheridan' },
        { speaker: 'sheridan', text: 'You never did as you were told at West Point either.' },
        { speaker: 'crook', text: 'We shared a room. One of us had to tidy up. I am going around by the creek.' },
      ],
    },
    {
      id: 'swamp',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5 && !!unit(s, 'u_hayes'),
      lines: [
        { speaker: 'hayes', text: 'The map says that this is a creek, General.', to: 'crook' },
        { speaker: 'crook', text: 'What do you say that it is, Colonel?' },
        { speaker: 'hayes', text: 'I should not like to commit myself. My horse has gone in up to the saddle, and I am going to walk.' },
        { speaker: 'narrator', text: 'Hayes became President in 1877. Young Captain McKinley of the same staff became President in 1897. The water was not good, but it was very well attended.' },
      ],
    },
    {
      id: 'breckinridge_comes',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'breckinridge', text: 'I have brought you two brigades, General, and I am sorry to say that I have been followed.', to: 'early' },
        { speaker: 'early', text: 'By what?' },
        { speaker: 'gspatton', text: 'By cavalry, sir. All of it.' },
      ],
    },
    {
      id: 'band',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'custer', text: 'Is the band ready?' },
        { speaker: 'averell', text: 'You are taking a band into a charge?' },
        { speaker: 'custer', text: 'It would be a poor sort of charge without one!' },
        { speaker: 'averell', text: 'What they need in this valley is a decent road. Somebody ought to look into it.', aside: '(He did. After the war he made a fortune in asphalt.)' },
      ],
    },
    {
      id: 'cavalry_seen',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'fitzlee', text: 'There are four brigades of them coming down the pike, General, at a walk, with music.' },
        { speaker: 'early', text: 'And where is our cavalry?' },
        { speaker: 'fitzlee', text: 'You are looking at him, sir.' },
      ],
    },
    {
      id: 'redoubt_shaken',
      trigger: 'afterAction',
      when: (s) => s.objectives[0].capturePoints <= 10,
      lines: [
        { speaker: 'sheridan', text: 'They are going! Come on, boys, over the wall, every man that can still climb!' },
        { speaker: 'early', text: 'Nobody is going anywhere! Sit down behind that wall and be unpleasant!' },
      ],
    },
    {
      id: 'dusk',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11,
      lines: [
        { speaker: 'sheridan', text: 'There is half an hour of daylight, and that is all I ever asked for!' },
        { speaker: 'crook', text: 'You asked for a whole day of it, Phil.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'gordon', text: 'My wife is in the street in Winchester, General, telling my own men that they ought to be ashamed.' },
        { speaker: 'early', text: 'Is it working?' },
        { speaker: 'gordon', text: 'Better than I was, sir.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because Sherman broke Hardee at Jonesborough, Atlanta has fallen, the North has taken heart, and the ravine has been cleared in time for one more brigade: Shunk's.",
      unit: { id: 'u_shunk', side: 'union', type: 'infantry', name: "Grover's 4th Brigade (Shunk)", leader: 'Col. David Shunk', x: 17, y: 7, hp: 65 },
    },
    confederate: {
      text: "Because Hardee held at Jonesborough, Lee is less pressed, and has not called all of Kershaw's men back: Conner's South Carolinians are still with Early.",
      unit: { id: 'c_conner', side: 'confederate', type: 'infantry', name: "Kershaw's South Carolinians (Conner)", leader: 'Brig. Gen. James Conner', x: 7, y: 8, hp: 66, order: hold(6, 8, 1) },
    },
  },

  outro: {
    union: [
      { speaker: 'sheridan', text: 'Send this to General Grant: we have beaten them, and we are after them tomorrow.' },
      { speaker: 'crook', text: 'Will you say who went around by the creek?' },
      { speaker: 'sheridan', text: 'I shall say that it was done.', aside: '(Crook minded about this for the rest of his life.)' },
      { speaker: 'narrator', text: 'Winchester had changed hands dozens of times. It never changed hands again. Three days later Sheridan beat Early again. A month later Early came back, at Cedar Creek.' },
    ],
    confederate: [
      { speaker: 'early', text: 'Forty thousand men, and they have got as far as a barn.' },
      { speaker: 'breckinridge', text: 'It was the horsemen that I did not like, General.' },
      { speaker: 'early', text: 'I have never liked horsemen. Theirs have too many guns, and ours have too few horses.' },
      { speaker: 'narrator', text: 'In the real battle the horsemen were enough. Early always said that he had deserved to win it, and would have, except for the cavalry.' },
    ],
  },
};
