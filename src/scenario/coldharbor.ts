// Battle of Cold Harbor, June 1-3, 1864
//
// One tile is very roughly 300 yards. North is up. The armies have slid south from
// Spotsylvania to within ten miles of Richmond. The Union army is on the right, around
// the crossroads of Old Cold Harbor. Lee's trenches run down the middle, with New Cold
// Harbor behind them. This is almost the same ground as Gaines's Mill, two years before.
//
// Warren's and Burnside's corps, farther north, are left out, and so are the nine days
// in the trenches that followed.
//
// Dialog is dramatized, with several lines adapted from what people wrote.
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=river  F=ford  B=bridge  W=trench
//              *=Old Cold Harbor and New Cold Harbor

import type { GameState, Scenario, Side } from '../engine/types';
import { COLD_HARBOR_HISTORY } from './coldharborHistory';

const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const COLD_HARBOR: Scenario = {
  id: 'cold-harbor-1864',
  title: 'Cold Harbor',
  date: 'June 1-3, 1864',
  blurb:
    'General Grant has gone around General Lee\'s army twice more, and is ten miles from Richmond. The next crossroads is called Cold Harbor. It has no harbor, and the weather is hot. ' +
    "Whoever is quick may break through here before Lee's men finish digging. On June 3 it was too late for that, and Grant attacked anyway.",
  history: COLD_HARBOR_HISTORY,
  terrainNames: { river: 'Swampy creek', ford: 'Ford', fort: 'Trench', hill: 'Turkey Hill', road: 'Road', bridge: 'Bridge' },
  width: 22,
  height: 15,
  map: [
    'f..f.=..W..f...f..f=..',
    '.f...=.fW.f..f.....=f.',
    '.....=..W......f.f.==.',
    'f..f.==..W..f~.....f=.',
    '......=..W.f.F..f...=.',
    '.f..f.=.fW..f~.f..===.',
    '......=..W...~.f..=.f.',
    'f..===*======B====*===',
    '.f..=...f.W..~..f.=.f.',
    '....=.h...W...f...=...',
    'f...=..f..W...f..f==.f',
    '.f..=.f...W..h..f..=..',
    '....==..f..W.h...f.=.f',
    'f.f..=.....W.hf....=..',
    '~~~~.=.f..f....f..f=..',
  ],
  labels: [
    { text: 'Old Cold Harbor', aka: ['the crossroads'], x: 18, y: 6.5, area: [[18, 7, 18, 7]] },
    { text: 'New Cold Harbor', x: 6, y: 7.6, area: [[6, 7, 6, 7]] },
    { text: "Hoke's line", x: 9, y: 9.5, area: [[10, 8, 10, 11]] },
    { text: "Kershaw's line", x: 8, y: 4.5, area: [[8, 3, 9, 6, 'W']] },
    { text: 'The ravine', aka: ['the gap'], x: 13, y: 5, area: [[13, 3, 13, 8]] },
    { text: 'Turkey Hill', aka: ['that hill'], x: 13, y: 12, area: [[13, 11, 13, 13]] },
    { text: 'to Bethesda Church', x: 19, y: 0 },
    { text: 'to Richmond', x: 3, y: 7 },
    { text: 'Chickahominy River', x: 2, y: 13.6, area: [[0, 14, 3, 14]] },
  ],
  firstSide: 'confederate',
  turnLimit: 15,
  turnLimitWinner: 'confederate',
  nights: [5, 15],
  routThreshold: { union: 0.1, confederate: 0.13 },
  noRoutWhileWaiting: ['union'],
  // Real: Lee's men dug a maze of trenches on June 2, and Grant's dug in where they lay on June 3, with cups and bayonets.
  allDig: 6,
  objectives: [
    { id: 'new', name: 'New Cold Harbor', x: 6, y: 7, owner: 'confederate', capturedBy: 'union' },
    { id: 'old', name: 'Old Cold Harbor', x: 18, y: 7, owner: 'union', capturedBy: 'confederate' },
  ],

  units: [
    // ---- Union: cavalry at the crossroads ----
    { id: 'u_merritt', side: 'union', type: 'cavalry', name: "Torbert's Reserve Brigade (Merritt)", leader: 'Brig. Gen. Wesley Merritt', x: 17, y: 7, hp: 86 },
    { id: 'u_custer', side: 'union', type: 'cavalry', name: "Torbert's Michigan Brigade (Custer)", leader: 'Brig. Gen. George Custer', x: 17, y: 8, hp: 86 },
    // ---- Union: Wright's VI Corps, marching in ----
    { id: 'u_upton', side: 'union', type: 'infantry', name: "Russell's 2nd Brigade (Upton)", leader: 'Brig. Gen. Emory Upton', x: 19, y: 6, hp: 86 },
    { id: 'u_truex', side: 'union', type: 'infantry', name: "Ricketts's 1st Brigade (Truex)", leader: 'Col. William Truex', x: 20, y: 6, hp: 86 },
    { id: 'u_bfsmith', side: 'union', type: 'infantry', name: "Ricketts's 2nd Brigade (B. Smith)", leader: 'Col. Benjamin Smith', x: 20, y: 7, hp: 86 },
    { id: 'u_penrose', side: 'union', type: 'infantry', name: "Russell's 1st Brigade (Penrose)", leader: 'Col. William Penrose', x: 19, y: 8, hp: 86 },
    { id: 'u_lagrant', side: 'union', type: 'infantry', name: "Neill's Vermont Brigade (L. Grant)", leader: 'Brig. Gen. Lewis Grant', x: 20, y: 9, hp: 86 },
    { id: 'u_tompkins', side: 'union', type: 'artillery', name: 'VI Corps Guns (Tompkins)', leader: 'Col. Charles Tompkins', x: 21, y: 7, hp: 86 },

    // ---- Confederate: Anderson's First Corps ----
    { id: 'c_keitt', side: 'confederate', type: 'infantry', name: "Kershaw's Brigade (Keitt)", leader: 'Col. Lawrence Keitt', x: 12, y: 7 },
    { id: 'c_wofford', side: 'confederate', type: 'infantry', name: "Kershaw's Georgians (Wofford)", leader: 'Brig. Gen. William Wofford', x: 9, y: 6, order: { kind: 'defend', x: 9, y: 6, radius: 0 } },
    { id: 'c_bryan', side: 'confederate', type: 'infantry', name: "Kershaw's Georgians (Bryan)", leader: 'Brig. Gen. Goode Bryan', x: 9, y: 5, order: { kind: 'defend', x: 9, y: 5, radius: 0 } },
    { id: 'c_humphreys', side: 'confederate', type: 'infantry', name: "Kershaw's Mississippians (Humphreys)", leader: 'Brig. Gen. Benjamin Humphreys', x: 9, y: 4, order: { kind: 'defend', x: 9, y: 4, radius: 0 } },
    { id: 'c_gtanderson', side: 'confederate', type: 'infantry', name: "Field's Georgians (G. Anderson)", leader: 'Brig. Gen. George T. Anderson', x: 9, y: 3, order: { kind: 'defend', x: 9, y: 3, radius: 0 } },
    { id: 'c_law', side: 'confederate', type: 'infantry', name: "Field's Alabamians (Law)", leader: 'Brig. Gen. Evander Law', x: 8, y: 2, order: { kind: 'defend', x: 8, y: 2, radius: 1 } },
    { id: 'c_hunton', side: 'confederate', type: 'infantry', name: "Pickett's Virginians (Hunton)", leader: 'Brig. Gen. Eppa Hunton', x: 7, y: 7, order: { kind: 'defend', x: 6, y: 7, radius: 1 } },
    { id: 'c_cabell', side: 'confederate', type: 'artillery', name: 'First Corps Guns (Cabell)', leader: 'Col. Henry Cabell', x: 8, y: 4, order: { kind: 'defend', x: 8, y: 4, radius: 1 } },
    { id: 'c_sharpshooters', side: 'confederate', type: 'sharpshooter', name: "Kershaw's Sharpshooters", leader: "Sharpshooter battalion of Kershaw's division", x: 7, y: 5, hp: 60, order: { kind: 'defend', x: 7, y: 5, radius: 0 } },
    // ---- Confederate: Hoke's Division ----
    { id: 'c_clingman', side: 'confederate', type: 'infantry', name: "Hoke's North Carolinians (Clingman)", leader: 'Brig. Gen. Thomas Clingman', x: 10, y: 8, order: { kind: 'defend', x: 10, y: 8, radius: 1 } },
    { id: 'c_colquitt', side: 'confederate', type: 'infantry', name: "Hoke's Georgians (Colquitt)", leader: 'Brig. Gen. Alfred Colquitt', x: 10, y: 9, order: { kind: 'defend', x: 10, y: 9, radius: 0 } },
    { id: 'c_hagood', side: 'confederate', type: 'infantry', name: "Hoke's South Carolinians (Hagood)", leader: 'Brig. Gen. Johnson Hagood', x: 10, y: 10, order: { kind: 'defend', x: 10, y: 10, radius: 0 } },
    { id: 'c_martin', side: 'confederate', type: 'infantry', name: "Hoke's North Carolinians (Martin)", leader: 'Brig. Gen. James Martin', x: 10, y: 11, order: { kind: 'defend', x: 10, y: 11, radius: 0 } },
    { id: 'c_read', side: 'confederate', type: 'artillery', name: "Hoke's Guns (Read)", leader: 'Maj. John Read', x: 9, y: 9, order: { kind: 'defend', x: 9, y: 9, radius: 1 } },
    { id: 'c_flee', side: 'confederate', type: 'cavalry', name: "F. Lee's Cavalry", leader: 'Maj. Gen. Fitzhugh Lee', x: 13, y: 12, order: { kind: 'defend', x: 12, y: 12, radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 3, side: 'union',
      units: [
        { id: 'u_burnham', side: 'union', type: 'infantry', name: "Brooks's 2nd Brigade (Burnham)", leader: 'Brig. Gen. Hiram Burnham', x: 21, y: 4, hp: 86 },
        { id: 'u_henry', side: 'union', type: 'infantry', name: "Brooks's 3rd Brigade (Henry)", leader: 'Col. Guy Henry', x: 21, y: 5, hp: 86 },
        { id: 'u_stannard', side: 'union', type: 'infantry', name: "Martindale's 1st Brigade (Stannard)", leader: 'Brig. Gen. George Stannard', x: 21, y: 3, hp: 86 },
        { id: 'u_stedman', side: 'union', type: 'infantry', name: "Martindale's 2nd Brigade (Stedman)", leader: 'Col. Griffin Stedman', x: 21, y: 2, hp: 86 },
        { id: 'u_drake', side: 'union', type: 'infantry', name: "Devens's 2nd Brigade (Drake)", leader: 'Col. Jeremiah Drake', x: 21, y: 6, hp: 86 },
        { id: 'u_elder', side: 'union', type: 'artillery', name: 'XVIII Corps Guns (Elder)', leader: 'Capt. Samuel Elder', x: 21, y: 1, hp: 86 },
      ],
    },
    {
      turn: 6, side: 'union',
      units: [
        { id: 'u_miles', side: 'union', type: 'infantry', name: "Barlow's 1st Brigade (Miles)", leader: 'Brig. Gen. Nelson Miles', x: 21, y: 12, hp: 86 },
        { id: 'u_brooke', side: 'union', type: 'infantry', name: "Barlow's 4th Brigade (Brooke)", leader: 'Brig. Gen. John Brooke', x: 21, y: 13, hp: 86 },
        { id: 'u_byrnes', side: 'union', type: 'infantry', name: "Barlow's Irish Brigade (Byrnes)", leader: 'Col. Richard Byrnes', x: 21, y: 14, hp: 86 },
        { id: 'u_mckeen', side: 'union', type: 'infantry', name: "Gibbon's 1st Brigade (McKeen)", leader: 'Col. Boyd McKeen', x: 21, y: 11, hp: 86 },
        { id: 'u_tyler', side: 'union', type: 'infantry', name: "Gibbon's 4th Brigade (Tyler)", leader: 'Brig. Gen. Robert Tyler', x: 21, y: 10, hp: 86 },
        { id: 'u_smyth', side: 'union', type: 'infantry', name: "Gibbon's 3rd Brigade (Smyth)", leader: 'Col. Thomas Smyth', x: 21, y: 9, hp: 86 },
        { id: 'u_tidball', side: 'union', type: 'artillery', name: 'II Corps Guns (Tidball)', leader: 'Col. John Tidball', x: 20, y: 14, hp: 86 },
        { id: 'u_sharpshooters', side: 'union', type: 'sharpshooter', name: '1st U.S. Sharpshooters', leader: "Birney's division, II Corps", x: 20, y: 12, hp: 58 },
      ],
    },
    {
      // the engineers come up to dig across the gap where the road runs through the line
      turn: 3, side: 'confederate',
      units: [
        { id: 'c_engineers', side: 'confederate', type: 'engineer', name: '1st Confederate Engineers', leader: 'Col. Thomas Talcott', x: 0, y: 7, hp: 50, order: { kind: 'defend', x: 9, y: 7, radius: 1 } },
      ],
    },
    {
      turn: 6, side: 'confederate',
      units: [
        { id: 'c_echols', side: 'confederate', type: 'infantry', name: "Breckinridge's Virginians (Echols)", leader: 'Brig. Gen. John Echols', x: 5, y: 14, order: { kind: 'defend', x: 11, y: 12, radius: 1 } },
        { id: 'c_wharton', side: 'confederate', type: 'infantry', name: "Breckinridge's Virginians (Wharton)", leader: 'Brig. Gen. Gabriel Wharton', x: 6, y: 14, order: { kind: 'defend', x: 11, y: 13, radius: 1 } },
        { id: 'c_finegan', side: 'confederate', type: 'infantry', name: "Mahone's Floridians (Finegan)", leader: 'Brig. Gen. Joseph Finegan', x: 8, y: 14, order: { kind: 'defend', x: 7, y: 8, radius: 1 } },
        { id: 'c_lane', side: 'confederate', type: 'infantry', name: "Wilcox's Division (Lane)", leader: 'Brig. Gen. James Lane', x: 9, y: 14, order: { kind: 'defend', x: 7, y: 6, radius: 1 } },
        { id: 'c_king', side: 'confederate', type: 'artillery', name: "Breckinridge's Guns (King)", leader: 'Lt. Col. J. Floyd King', x: 7, y: 14, order: { kind: 'defend', x: 10, y: 12, radius: 1 } },
      ],
    },
    { turn: 6, side: 'union', units: [{ id: 'u_coehorns', side: 'union', type: 'mortar', name: 'Coehorn Mortars', leader: '15th New York Heavy Artillery', x: 19, y: 13, hp: 50 }] },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Lt. Gen., all Union armies', side: 'union', at: { x: 22, y: 5 } },
    { id: 'meade', name: 'George Meade', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 22, y: 6 } },
    { id: 'sheridan', name: 'Philip Sheridan', title: 'Maj. Gen., Cavalry Corps', side: 'union', units: ['u_merritt', 'u_custer'] },
    { id: 'wright', name: 'Horatio Wright', title: 'Maj. Gen., VI Corps', side: 'union', units: ['u_truex', 'u_bfsmith', 'u_penrose', 'u_lagrant', 'u_tompkins'] },
    { id: 'upton', name: 'Emory Upton', title: 'Brig. Gen., VI Corps', side: 'union', units: ['u_upton'] },
    { id: 'wfsmith', name: 'William F. Smith', title: 'Maj. Gen., XVIII Corps', side: 'union', units: ['u_burnham', 'u_henry', 'u_stannard', 'u_stedman', 'u_drake', 'u_elder'], at: { x: 22, y: 3 } },
    { id: 'hancock', name: 'Winfield S. Hancock', title: 'Maj. Gen., II Corps', side: 'union', units: ['u_mckeen', 'u_tyler', 'u_smyth', 'u_miles', 'u_brooke', 'u_byrnes', 'u_tidball', 'u_sharpshooters'], at: { x: 22, y: 12 } },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 5, y: 6 } },
    { id: 'rhanderson', name: 'Richard H. Anderson', title: 'Lt. Gen., First Corps', side: 'confederate', units: ['c_wofford', 'c_bryan', 'c_humphreys', 'c_gtanderson', 'c_law', 'c_cabell', 'c_hunton', 'c_keitt', 'c_sharpshooters'] },
    { id: 'hoke', name: 'Robert Hoke', title: "Maj. Gen., Hoke's Division", side: 'confederate', units: ['c_clingman', 'c_colquitt', 'c_hagood', 'c_martin', 'c_read'] },
    { id: 'breckinridge', name: 'John C. Breckinridge', title: "Maj. Gen., Breckinridge's Division", side: 'confederate', units: ['c_echols', 'c_wharton', 'c_finegan', 'c_lane', 'c_king'], at: { x: 5, y: 14 } },
    { id: 'barlow', name: 'Francis C. Barlow', title: 'Commanding 1st Division', side: 'union', units: ['u_miles', 'u_brooke', 'u_byrnes'] },
    { id: 'ricketts', name: 'James B. Ricketts', title: 'Commanding 3rd Division', side: 'union', units: ['u_truex', 'u_bfsmith'] },
    { id: 'torbert', name: 'Alfred T. A. Torbert', title: 'Commanding 1st Cavalry Division', side: 'union', units: ['u_merritt', 'u_custer'] },
    { id: 'kershaw', name: 'Joseph B. Kershaw', title: 'Commanding Kershaw\'s Division', side: 'confederate', units: ['c_keitt', 'c_wofford', 'c_bryan', 'c_humphreys'] },
    { id: 'field', name: 'Charles W. Field', title: 'Commanding Field\'s Division', side: 'confederate', units: ['c_gtanderson', 'c_law'] },
    { id: 'cwilcox', name: 'Cadmus M. Wilcox', title: 'Commanding Wilcox\'s Division', side: 'confederate', units: ['c_lane'] },
    { id: 'merritt', name: 'Wesley Merritt', title: 'Brig. Gen., the Reserve Brigade', side: 'union', units: ['u_merritt'] },
    { id: 'narrator', name: 'June 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Lt. Gen. Ulysses S. Grant. Richmond is ten miles away, off the left edge of the map, and only General Robert E. Lee's trench is in between.",
      "Take New Cold Harbor, the crossroads behind his trench. Maj. Gen. William Smith's corps arrives from the north on turn 3, and Maj. Gen. Winfield Hancock's from the south on turn 6.",
      'There is a gap in the Confederate line by the swampy ravine, in the middle of the map. Nobody over there has noticed it yet.',
      'From turn 6 on your infantry can dig itself in without engineers, wherever it stands. So can the Confederates, so do not give them much time.',
      'Do not attack everywhere at once. Grant really did that on June 3, and lost thousands of men in one morning.',
      'VICTORY: If your infantry captures New Cold Harbor (which takes two or more turns), or you break the Confederate army (reduce it below 13% strength), then you have won.',
      'DEFEAT: If you lose Old Cold Harbor, the crossroads behind you, or fail to win within 15 turns, or fall below 10% strength after turn 6, then you will lose.',
    ],
    confederate: [
      "You are General Robert E. Lee. You cannot go back any farther. Behind you, off the left edge of the map, is Richmond.",
      'At dawn there is only Union cavalry at the Old Cold Harbor crossroads, on the right of the map, but it has rifles that fire many shots before they must be loaded again. Attack it, or stay in your trench.',
      "Watch the road in the middle, and the gap by the swampy ravine. Brig. Gen. Eppa Hunton's brigade is your only reserve.",
      'From turn 6 on your infantry can dig itself in without engineers, wherever it stands. Dig a second line behind the first, and close the gap. The Union infantry can dig too.',
      "Maj. Gen. John Breckinridge's division comes up in the south, by Turkey Hill, on turn 6, at the same time as a whole Union corps under Maj. Gen. Winfield Hancock.",
      'VICTORY: If you hold New Cold Harbor for 15 turns, or your infantry captures Old Cold Harbor (which takes two or more turns), or you break the Union army (reduce it below 10% strength after turn 6), then you have won.',
      'DEFEAT: If you lose New Cold Harbor, or fall below 13% strength, then the road to Richmond is open and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Cold Harbor is a tavern at a crossroads. There is no harbor for miles, and it serves no hot meals, which is how it got the name. In the fields the men find bones from the battle of Gaines\'s Mill, two years ago.' },
        { speaker: 'sheridan', text: 'My orders are to hold the crossroads of Old Cold Harbor at all hazards. With cavalry, against infantry! Very well. Show them what a repeating rifle is for.', places: ['Old Cold Harbor'] },
        { speaker: 'rhanderson', text: 'Colonel Keitt, take your brigade and brush those horsemen away from the crossroads.', places: ['Old Cold Harbor'] },
      ],
    },
    {
      id: 'keitt',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2,
      lines: [
        { speaker: 'rhanderson', text: 'Colonel Keitt went at that crossroads in front of his men on a gray horse, like a knight in a book. It is his first battle in command. Where was your division, General Hoke?' },
        { speaker: 'hoke', text: 'Waiting for your attack to begin, General. Was that it?', to: 'rhanderson' },
      ],
    },
    {
      id: 'evening',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'wright', text: 'My corps has marched all night in the dust, and General Smith\'s was sent to the wrong place first. But it is evening, and we are both here now.' },
        { speaker: 'upton', text: 'Lie down! Lie down and return their fire! ... This is not an attack, General Wright. This is standing in front of a furnace.', to: 'wright', places: ["Hoke's line"] },
        { speaker: 'wright', text: 'Colonel Truex has found a hole in the rebel line, down in the ravine. Follow him!', places: ['The ravine'] },
      ],
    },
    {
      id: 'labyrinth',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'relee', text: 'The Yankees will attack again, and we have a day to get ready. Dig trenches behind the trenches, and place every cannon so that it can fire across the front of the next one.', to: 'hoke', aside: '(From now on the infantry can dig in too, on both sides: 3 stars of cover where it stands. It must not have moved, and it takes the whole turn.)' },
        { speaker: 'breckinridge', text: 'My division is coming up at the south end of the line, General Lee, by Turkey Hill.', to: 'relee', places: ['Turkey Hill'] },
      ],
    },
    {
      id: 'aghast',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'hancock', text: 'My corps marched all night, General Meade, and the guide took it down a road too narrow for the cannon. My men are asleep on their feet. Give them until tomorrow, and let them dig in.', to: 'meade', aside: '(The infantry can dig in now, on both sides: 3 stars of cover where it stands. It must not have moved, and it takes the whole turn.)' },
        { speaker: 'wfsmith', text: 'General Meade, I have the order to attack along the whole line at dawn. Where? With whom? Has anybody looked at those trenches? This is simply an order to slaughter my best men.', to: 'meade' },
        { speaker: 'meade', text: 'It will be at half past four, General Smith.', to: 'wfsmith' },
      ],
    },
    {
      id: 'names',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'narrator', text: "One of General Grant's officers sees men sewing in the rain. He thinks that they are mending their coats. They are writing their names on bits of paper, and pinning them on their backs, so that somebody at home will know." },
        { speaker: 'grant', text: 'It is time to attack.' },
      ],
    },
    {
      id: 'breakthrough',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'breckinridge', text: 'If the Yankees get into my trench, General Finegan, take your Floridians, and throw them out!', places: ['Turkey Hill'] },
        { speaker: 'hoke', text: 'General Lee asks how it stands here? Tell him that the ground in front of me is blue with Yankees, and that my men are still in their trench.' },
      ],
    },
    {
      id: 'refuse',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 12,
      lines: [
        { speaker: 'meade', text: 'General Smith, you are to attack again at once, without waiting for the corps on either side.', to: 'wfsmith' },
        { speaker: 'wfsmith', text: 'No, General Meade. That would be a wanton waste of life.', to: 'meade' },
        { speaker: 'narrator', text: 'In the real battle nobody else refused. The men simply did not get up. They lay on the ground and shot, and dug with tin cups.' },
      ],
    },
    {
      id: 'no_reserve',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 13,
      lines: [
        { speaker: 'narrator', text: 'Some gentlemen from Richmond have ridden out to hear the guns. One of them asks General Lee what reserve he has, if the enemy breaks his line.' },
        { speaker: 'relee', text: 'Not a regiment. If I shorten my line to make one, he will go around me. If I weaken it to make one, he will go through me.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 7 && left(s, 'union') < 0.45,
      lines: [
        { speaker: 'meade', text: 'The corps commanders do not expect any success from another attack, General Grant.', to: 'grant' },
        { speaker: 'grant', text: "I thought that Lee's army was whipped already. I told the government in Washington so.", to: 'meade' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'relee', text: 'There is no other line between here and Richmond, General Anderson. Every man who can hold a gun goes into the trench.', to: 'rhanderson' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because General Sherman broke the Confederate line at Resaca, the government in Richmond has had to send men to Georgia, and you can thin your lines elsewhere: General Frank Wheaton's Pennsylvanians join General Wright's corps.",
      unit: { id: 'u_wheaton', side: 'union', type: 'infantry', name: "Neill's 1st Brigade (Wheaton)", leader: 'Brig. Gen. Frank Wheaton', x: 21, y: 8, hp: 77 },
    },
    confederate: {
      text: "Because General Johnston held at Resaca, Georgia needs no help from Virginia, and you have men to spare for the gap in the line: General John Gregg's Texans stand behind it.",
      unit: { id: 'c_gregg', side: 'confederate', type: 'infantry', name: "Field's Texas Brigade (Gregg)", leader: 'Brig. Gen. John Gregg', x: 8, y: 6, hp: 50, order: { kind: 'defend', x: 8, y: 6, radius: 1 } },
    },
  },

  outro: {
    union: [
      { speaker: 'grant', text: 'New Cold Harbor is ours, and Lee has no ground left to stand on but the streets of Richmond.', to: 'meade', places: ['New Cold Harbor'] },
      { speaker: 'wfsmith', text: 'We found the one place where it could be done, General Grant. I ask that next time somebody looks for it beforehand.', to: 'grant' },
      { speaker: 'narrator', text: 'In the real battle General Lee kept New Cold Harbor. The attack at dawn on June 3 was over in less than an hour, and General Grant said for the rest of his life that he regretted it.' },
    ],
    confederate: [
      { speaker: 'grant', text: 'I regret this assault more than any one that I have ever ordered.', to: 'meade' },
      { speaker: 'narrator', text: 'In the real battle too, the trenches held. For four days the two commanders wrote polite letters about a truce, and between the lines the wounded waited. When the stretchers came at last, they found two men alive.' },
      { speaker: 'relee', text: "General Anderson, we must destroy this army of Grant's before he gets to the James River. If he gets there, it will become a siege of Richmond and Petersburg, and then it will be a mere question of time.", to: 'rhanderson' },
    ],
  },
};
