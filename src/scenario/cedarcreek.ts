// Battle of Cedar Creek, October 19, 1864
//
// One tile is very roughly 400 yards; one unit is a brigade or a group of guns.
// North is up. The Valley Pike climbs from Strasburg in the lower left corner,
// over Cedar Creek and through Middletown, toward Winchester in the north. The
// Union camps lie between the creek and the town. Early's army crosses the river in
// the dark and attacks them from the south, at five in the morning.
//
// The Confederates have to drive the Union army off the Pike north of Middletown
// before it can recover. "Sheridan's line" is where he rallied it that afternoon.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields  ==Valley Pike  f=woods  h=hill  ~=creek or river  F=ford
//              B=bridge  s=earthworks  o=house  t=Middletown  *=Sheridan's line

import { tents } from './scenery';
import type { GameState, Scenario, Side } from '../engine/types';
import { CEDAR_CREEK_HISTORY } from './cedarcreekHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const CEDAR_CREEK: Scenario = {
  id: 'cedar-creek-1864',
  title: 'Cedar Creek',
  date: 'October 19, 1864',
  blurb:
    "At Cedar Creek, in the Shenandoah Valley of Virginia, a Union army is asleep in its tents, and its commander is away. The Confederate Lt. Gen. Jubal Early's men have crept along " +
    'a mountain in single file to reach it. The morning will be theirs. But the Union commander, Maj. Gen. Philip Sheridan, is only twelve miles away, and he has a fast horse.',
  history: CEDAR_CREEK_HISTORY,
  terrainNames: { river: 'Creek and river', lane: 'Earthworks', road: 'Valley Pike', town: 'Middletown' },
  width: 22,
  height: 15,
  map: [
    'f..~.f.f..f..f..=.f..f',
    '.f.~..f..f....f==..f..',
    'f..~f...f....f.*.f...f',
    '.f.~~..f..f...==..f...',
    'f...~f..f...h.=.o..f.f',
    '.ff.F..f..fh.tt..f..f.',
    'f...~~.f.f..=tt.f...f.',
    '.f.f.~..o..==..f..f...',
    '..f..~.f..==..f..f..f.',
    'f.f..~~s.==...f.f...ff',
    '.f.f..~s==..s..f..f..f',
    '..f..=B==.s..f..f..f..',
    'f..===~~.s.f..f..f..f.',
    '.===f..F..f..f.f..f..f',
    '==.f...~~~~~~F~~~~~~~~',
  ],
  labels: [
    { text: 'Cedar Creek', aka: ['the creek'], x: 3, y: 1, area: [[3, 0, 7, 13, '~FB']] },
    { text: "Cupp's Ford", x: 4, y: 5 },
    { text: 'Valley Pike', aka: ['the Pike', 'the pike'], x: 17.3, y: 0, area: [[0, 0, 17, 14, '=*t'], [6, 11, 6, 11]] },
    { text: "Sheridan's line", x: 15, y: 2 },
    { text: 'Cemetery Hill', aka: ['the cemetery'], x: 11.5, y: 4, area: [[11, 4, 12, 5, 'h']] },
    { text: 'Middletown', aka: ['the town'], x: 14, y: 6, area: [[13, 5, 14, 6]] },
    { text: 'Belle Grove', x: 8, y: 7 },
    { text: 'Cedar Creek bridge', aka: ['the bridge'], x: 6, y: 11 },
    { text: "Bowman's Mill Ford", x: 7, y: 13 },
    { text: "Bowman's Ford", x: 13, y: 14 },
    { text: 'Shenandoah River', aka: ['the river'], x: 18, y: 14, area: [[7, 14, 21, 14]] },
    { text: 'to Strasburg', x: 1.2, y: 14, area: [[0, 14, 0, 14]] },
  ],
  // the camps of the Union army, asleep when the attack began; just where each tent stood is a guess
  scenery: tents([11, 11], [11, 10], [11, 9], [8, 9], [8, 8], [9, 7], [7, 7], [9, 5], [9, 3]),
  firstSide: 'confederate',
  turnLimit: 16,
  turnLimitWinner: 'union',
  routThreshold: { union: 0.2, confederate: 0.2 },
  objectives: [{ id: 'line', name: "Sheridan's line", x: 15, y: 2, owner: 'union', capturedBy: 'confederate' }],

  units: [
    // ---- Union: Crook's men, asleep in their camps ----
    { id: 'u_wildes', side: 'union', type: 'infantry', name: "Thoburn's 1st Brigade (Wildes)", leader: 'Lt. Col. Thomas Wildes', x: 9, y: 12, hp: 70, under: 'surprised asleep in its camp', order: { kind: 'defend', x: 12, y: 4, radius: 1, untilTurn: 10 } },
    { id: 'u_harris', side: 'union', type: 'infantry', name: "Thoburn's 3rd Brigade (Harris)", leader: 'Col. Thomas Harris', x: 10, y: 11, hp: 60, under: 'surprised asleep in its camp', order: { kind: 'defend', x: 13, y: 3, radius: 1, untilTurn: 10 } },
    { id: 'u_devol', side: 'union', type: 'infantry', name: "Hayes's 1st Brigade (Devol)", leader: 'Col. Hiram Devol', x: 12, y: 10, hp: 70, under: 'surprised asleep in its camp', order: { kind: 'defend', x: 13, y: 4, radius: 1, untilTurn: 10 } },
    { id: 'u_coates', side: 'union', type: 'infantry', name: "Hayes's 2nd Brigade (Coates)", leader: 'Lt. Col. Benjamin Coates', x: 11, y: 10, hp: 60, under: 'surprised asleep in its camp', order: { kind: 'defend', x: 12, y: 3, radius: 1, untilTurn: 10 } },
    { id: 'u_kitching', side: 'union', type: 'infantry', name: "Kitching's Division", leader: 'Col. J. Howard Kitching', x: 13, y: 8, hp: 60, under: 'surprised asleep in its camp', order: { kind: 'defend', x: 14, y: 5, radius: 1, untilTurn: 10 } },
    { id: 'u_dupont', side: 'union', type: 'artillery', name: "Crook's Guns (du Pont)", leader: 'Capt. Henry du Pont', x: 9, y: 11, order: { kind: 'defend', x: 10, y: 9, radius: 2 } },
    // ---- Union: Emory's Nineteenth Corps ----
    { id: 'u_davis', side: 'union', type: 'infantry', name: "McMillan's 1st Brigade (Davis)", leader: 'Col. Edwin Davis', x: 7, y: 9, order: { kind: 'defend', x: 8, y: 6, radius: 1, untilTurn: 10 } },
    { id: 'u_thomas', side: 'union', type: 'infantry', name: 'Vermonters and others (Thomas)', leader: 'Col. Stephen Thomas', x: 8, y: 9, order: { kind: 'defend', x: 9, y: 6, radius: 1, untilTurn: 10 } },
    { id: 'u_birge', side: 'union', type: 'infantry', name: "Grover's 1st Brigade (Birge)", leader: 'Brig. Gen. Henry Birge', x: 7, y: 10, order: { kind: 'defend', x: 8, y: 5, radius: 1, untilTurn: 10 } },
    { id: 'u_molineux', side: 'union', type: 'infantry', name: "Grover's 2nd Brigade (Molineux)", leader: 'Col. Edward Molineux', x: 7, y: 11, order: { kind: 'defend', x: 9, y: 5, radius: 1, untilTurn: 10 } },
    { id: 'u_macauley', side: 'union', type: 'infantry', name: "Grover's 3rd Brigade (Macauley)", leader: 'Col. Daniel Macauley', x: 8, y: 8, order: { kind: 'defend', x: 10, y: 5, radius: 1, untilTurn: 10 } },
    { id: 'u_shunk', side: 'union', type: 'infantry', name: "Grover's 4th Brigade (Shunk)", leader: 'Col. David Shunk', x: 9, y: 8, order: { kind: 'defend', x: 11, y: 4, radius: 1, untilTurn: 10 } },
    { id: 'u_bradbury', side: 'union', type: 'artillery', name: 'Nineteenth Corps Guns', leader: 'Maj. Albert Bradbury', x: 8, y: 10, order: { kind: 'defend', x: 9, y: 7, radius: 2 } },
    // ---- Union: the Sixth Corps ----
    { id: 'u_ball', side: 'union', type: 'infantry', name: "Keifer's 2nd Brigade (Ball)", leader: 'Col. William Ball', x: 7, y: 7, order: { kind: 'defend', x: 9, y: 3, radius: 2, untilTurn: 10 } },
    { id: 'u_emerson', side: 'union', type: 'infantry', name: "Keifer's 1st Brigade (Emerson)", leader: 'Col. William Emerson', x: 7, y: 6, order: { kind: 'defend', x: 13, y: 3, radius: 1, untilTurn: 10 } },
    { id: 'u_penrose', side: 'union', type: 'infantry', name: 'New Jersey Brigade (Penrose)', leader: 'Col. William Penrose', x: 9, y: 6, order: { kind: 'defend', x: 10, y: 4, radius: 2, untilTurn: 10 } },
    { id: 'u_hamblin', side: 'union', type: 'infantry', name: "Wheaton's 2nd Brigade (Hamblin)", leader: 'Col. Joseph Hamblin', x: 9, y: 5, order: { kind: 'defend', x: 14, y: 4, radius: 1, untilTurn: 10 } },
    { id: 'u_warner', side: 'union', type: 'infantry', name: "Getty's 1st Brigade (Warner)", leader: 'Col. James Warner', x: 11, y: 5, order: { kind: 'defend', x: 12, y: 4, radius: 1, untilTurn: 10 } },
    { id: 'u_lagrant', side: 'union', type: 'infantry', name: 'Vermont Brigade', leader: 'Brig. Gen. Lewis Grant', x: 11, y: 4, order: { kind: 'defend', x: 11, y: 5, radius: 1, untilTurn: 10 } },
    { id: 'u_bidwell', side: 'union', type: 'infantry', name: "Getty's 3rd Brigade (Bidwell)", leader: 'Brig. Gen. Daniel Bidwell', x: 12, y: 5, order: { kind: 'defend', x: 15, y: 3, radius: 1, untilTurn: 10 } },
    { id: 'u_tompkins', side: 'union', type: 'artillery', name: 'Sixth Corps Guns', leader: 'Col. Charles Tompkins', x: 10, y: 5, order: { kind: 'defend', x: 14, y: 1, radius: 1, untilTurn: 10 } },
    // ---- Union: Torbert's cavalry ----
    { id: 'u_kidd', side: 'union', type: 'cavalry', name: 'Michigan Brigade (Kidd)', leader: 'Col. James Kidd', x: 8, y: 3, order: { kind: 'defend', x: 15, y: 2, radius: 0, untilTurn: 10 } },
    { id: 'u_devin', side: 'union', type: 'cavalry', name: "Merritt's 2nd Brigade (Devin)", leader: 'Col. Thomas Devin', x: 9, y: 3, order: { kind: 'defend', x: 16, y: 3, radius: 1, untilTurn: 10 } },
    { id: 'u_lowell', side: 'union', type: 'cavalry', name: 'Reserve Brigade (Lowell)', leader: 'Col. Charles Russell Lowell', x: 10, y: 3, order: { kind: 'defend', x: 14, y: 3, radius: 1, untilTurn: 10 } },
    { id: 'u_pennington', side: 'union', type: 'cavalry', name: "Custer's 1st Brigade (Pennington)", leader: 'Col. Alexander Pennington', x: 6, y: 3, order: { kind: 'defend', x: 7, y: 3, radius: 2, untilTurn: 10 } },
    { id: 'u_wells', side: 'union', type: 'cavalry', name: "Custer's 2nd Brigade (Wells)", leader: 'Col. William Wells', x: 6, y: 2, order: { kind: 'defend', x: 8, y: 2, radius: 2, untilTurn: 10 } },
    { id: 'u_horse', side: 'union', type: 'horse', name: 'Cavalry Corps Horse Artillery', leader: 'Horse batteries of the Cavalry Corps', x: 7, y: 2, hp: 80, order: { kind: 'defend', x: 8, y: 2, radius: 2, untilTurn: 10 } },

    // ---- Confederate: Gordon's column, on the Union side of the river already ----
    { id: 'c_evans', side: 'confederate', type: 'infantry', name: "Evans's Georgians", leader: 'Brig. Gen. Clement Evans', x: 13, y: 12, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_peck', side: 'confederate', type: 'infantry', name: 'Louisiana Brigade (Peck)', leader: 'Col. William Peck', x: 12, y: 12, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_terry', side: 'confederate', type: 'infantry', name: "Terry's Virginians", leader: 'Brig. Gen. William Terry', x: 14, y: 12, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_battle', side: 'confederate', type: 'infantry', name: "Battle's Alabamians", leader: 'Brig. Gen. Cullen Battle', x: 14, y: 11, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_grimes', side: 'confederate', type: 'infantry', name: "Grimes's North Carolinians", leader: 'Brig. Gen. Bryan Grimes', x: 15, y: 11, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_cook', side: 'confederate', type: 'infantry', name: "Cook's Georgians", leader: 'Brig. Gen. Philip Cook', x: 15, y: 12, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_cox', side: 'confederate', type: 'infantry', name: "Cox's North Carolinians", leader: 'Brig. Gen. William Cox', x: 16, y: 12, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_hoffman', side: 'confederate', type: 'infantry', name: "Pegram's Virginians (Hoffman)", leader: 'Col. John Hoffman', x: 13, y: 13, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_rjohnston', side: 'confederate', type: 'infantry', name: "Johnston's North Carolinians", leader: 'Brig. Gen. Robert D. Johnston', x: 14, y: 13, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_wtdavis', side: 'confederate', type: 'infantry', name: "Godwin's Brigade (Davis)", leader: 'Lt. Col. William T. Davis', x: 16, y: 13, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_payne', side: 'confederate', type: 'cavalry', name: "Payne's Cavalry", leader: 'Col. William Payne', x: 18, y: 12, hp: 60, under: 'a very small brigade', order: { kind: 'defend', x: 17, y: 6, radius: 3 } },
    // ---- Confederate: Kershaw's division, at the ford ----
    { id: 'c_simms', side: 'confederate', type: 'infantry', name: "Bryan's Georgians (Simms)", leader: 'Col. James Simms', x: 6, y: 13, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_goggin', side: 'confederate', type: 'infantry', name: "Conner's South Carolinians (Goggin)", leader: 'Maj. James Goggin', x: 5, y: 13, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_moody', side: 'confederate', type: 'infantry', name: "Humphreys's Mississippians (Moody)", leader: 'Col. Daniel Moody', x: 6, y: 14, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_sanders', side: 'confederate', type: 'infantry', name: "Wofford's Georgians (Sanders)", leader: 'Col. Christopher Sanders', x: 5, y: 14, order: { kind: 'attack', halt: { from: 6 } } },
    // ---- Confederate: Wharton's division, the guns and Rosser ----
    { id: 'c_wharton', side: 'confederate', type: 'infantry', name: "Wharton's Virginians", leader: 'Brig. Gen. Gabriel Wharton', x: 2, y: 13, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_smitht', side: 'confederate', type: 'infantry', name: "Smith's Virginians", leader: 'Col. Thomas Smith', x: 1, y: 13, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_carter', side: 'confederate', type: 'artillery', name: "Carter's Guns", leader: 'Col. Thomas Carter', x: 4, y: 12, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_nelson', side: 'confederate', type: 'artillery', name: "Nelson's Guns", leader: 'Lt. Col. William Nelson', x: 3, y: 12, order: { kind: 'attack', halt: { from: 6 } } },
    { id: 'c_wickham', side: 'confederate', type: 'cavalry', name: "Wickham's Virginia Cavalry", leader: 'Brig. Gen. Thomas Rosser', x: 2, y: 4, order: { kind: 'defend', x: 3, y: 5, radius: 3 } },
    { id: 'c_funsten', side: 'confederate', type: 'cavalry', name: 'Laurel Brigade (Funsten)', leader: 'Col. Oliver Funsten', x: 2, y: 5, order: { kind: 'defend', x: 3, y: 5, radius: 3 } },
    { id: 'c_thomson', side: 'confederate', type: 'horse', name: "Rosser's Horse Artillery", leader: 'Maj. James W. Thomson', x: 1, y: 4, hp: 80, order: { kind: 'defend', x: 3, y: 5, radius: 3 } },
    { id: 'c_signal', side: 'confederate', type: 'signal', name: 'Hotchkiss\'s Signal Party', leader: 'Capt. Jedediah Hotchkiss', x: 5, y: 12, hp: 40 },
  ],

  reinforcements: [
    {
      turn: 8, side: 'union',
      units: [
        { id: 'u_currie', side: 'union', type: 'infantry', name: "McMillan's 3rd Brigade (Currie)", leader: 'Col. Leonard Currie', x: 16, y: 0, order: { kind: 'defend', x: 15, y: 2, radius: 0, untilTurn: 11 } },
        { id: 'u_rallied', side: 'union', type: 'infantry', name: 'Stragglers Who Turned Back', leader: 'Brig. Gen. George Crook', x: 15, y: 0, hp: 80, under: 'stragglers who came back', order: { kind: 'defend', x: 14, y: 2, radius: 1, untilTurn: 11 } },
        { id: 'u_spera', side: 'union', type: 'cavalry', name: "Sheridan's Escort (Spera)", leader: 'Maj. Weidner Spera', x: 17, y: 0, hp: 70, under: 'only an escort', order: { kind: 'defend', x: 16, y: 2, radius: 1, untilTurn: 11 } },
      ],
    },
  ],

  characters: [
    { id: 'sheridan', name: 'Philip Sheridan', title: 'Maj. Gen., Army of the Shenandoah', side: 'union', at: { x: 16, y: -3 } },
    { id: 'wright', name: 'Horatio Wright', title: 'Maj. Gen., in command while Sheridan is away', side: 'union', units: ['u_ball', 'u_emerson', 'u_penrose', 'u_hamblin', 'u_tompkins'] },
    { id: 'emory', name: 'William Emory', title: 'Brig. Gen., Nineteenth Corps', side: 'union', units: ['u_davis', 'u_thomas', 'u_birge', 'u_molineux', 'u_macauley', 'u_shunk', 'u_bradbury', 'u_currie'] },
    { id: 'hayes', name: 'Rutherford B. Hayes', title: "Col., Crook's command", side: 'union', units: ['u_devol', 'u_coates'] },
    { id: 'getty', name: 'George W. Getty', title: 'Brig. Gen., Sixth Corps', side: 'union', units: ['u_warner', 'u_lagrant', 'u_bidwell'] },
    { id: 'custer', name: 'George A. Custer', title: 'Brig. Gen., cavalry division', side: 'union', units: ['u_pennington', 'u_wells', 'u_horse'] },
    { id: 'early', name: 'Jubal Early', title: 'Lt. Gen., Army of the Valley', side: 'confederate', units: ['c_wharton', 'c_smitht', 'c_carter', 'c_nelson'] },
    { id: 'gordon', name: 'John B. Gordon', title: 'Maj. Gen., commanding the flank march', side: 'confederate', units: ['c_evans', 'c_peck', 'c_terry'] },
    { id: 'ramseur', name: 'Stephen Ramseur', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_battle', 'c_grimes', 'c_cook', 'c_cox'] },
    { id: 'ricketts', name: 'James B. Ricketts', title: 'Commanding VI Corps', side: 'union', units: ['u_tompkins', 'u_penrose', 'u_hamblin', 'u_warner', 'u_lagrant', 'u_bidwell', 'u_ball', 'u_emerson'] },
    { id: 'crook', name: 'George Crook', title: 'Commanding VIII Corps', side: 'union', units: ['u_dupont', 'u_rallied', 'u_wildes', 'u_harris', 'u_devol', 'u_coates', 'u_kitching'] },
    { id: 'torbert', name: 'Alfred T. A. Torbert', title: 'Commanding Cavalry Corps', side: 'union', units: ['u_spera', 'u_kidd', 'u_devin', 'u_lowell', 'u_pennington', 'u_wells'] },
    { id: 'merritt', name: 'Wesley Merritt', title: 'Commanding 1st Cavalry Division', side: 'union', units: ['u_kidd', 'u_devin', 'u_lowell'] },
    { id: 'kershaw', name: 'Joseph B. Kershaw', title: 'Commanding Kershaw\'s Division', side: 'confederate', units: ['c_simms', 'c_goggin', 'c_moody', 'c_sanders'] },
    { id: 'narrator', name: 'October 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command the Union Army of the Shenandoah, camped around Belle Grove, in the middle of the map. Maj. Gen. Philip Sheridan is on his way back from Washington, and until he comes Maj. Gen. Horatio Wright is in charge. It is five in the morning, and foggy.",
      "The camps at the bottom of the map are about to be overrun. Do not try to save them. Win time.",
      "The Sixth Corps is your best. Cemetery Hill, beside Middletown, is a good place to stand.",
      'Sheridan arrives on turn 8, at the top of the map, with men who had run away. Then it is your turn to attack.',
      "VICTORY: If you still hold Sheridan's line, on the Valley Pike at the top of the map, after 16 turns, or if you reduce the Confederate army below 20% of its strength, then you have won.",
      "DEFEAT: If you lose Sheridan's line, or if your army falls below 20% of its strength, then you will lose.",
    ],
    confederate: [
      "You are Lt. Gen. Jubal Early. Your army is half the size of Maj. Gen. Philip Sheridan's, hungry, and where nobody expects it.",
      "Maj. Gen. John B. Gordon's and Maj. Gen. Joseph Kershaw's men, at the bottom of the map, stand right beside the sleeping Union camps. Hit hard, and do not stop.",
      "Get through Middletown and up the Valley Pike, to the top of the map, before Sheridan comes back on turn 8. After that, time is against you.",
      "VICTORY: If you capture Sheridan's line, on the Valley Pike at the top of the map, with infantry (it takes two or more turns), or if you reduce the Union army below 20% of its strength, then you have won.",
      'DEFEAT: If you fail to win within 16 turns, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is five in the morning in the Shenandoah Valley. All night, three Confederate divisions have walked along the foot of a mountain in single file, to reach the Union camps. Canteens were left behind, as they rattle. The river was cold and waist-deep.' },
        { speaker: 'ramseur', text: 'General Gordon, I heard last night that I am a father. The message did not say whether it is a girl or a boy.' },
        { speaker: 'gordon', text: 'Then let us win early, General Ramseur, so that you can go home and find out. Attack the camps!' },
        { speaker: 'hayes', text: 'What is that noise? The Confederates are in our camp! Get the men out of their tents!', to: '' },
      ],
    },
    {
      id: 'fog',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'emory', text: "Half of General Crook's men are running through my camp, General Wright, and I cannot see a thing in this fog." },
        { speaker: 'wright', text: 'Somebody has to hold the Confederates while we turn the army around, General Emory. Send whoever is ready.' },
        { speaker: 'emory', text: 'Then I am sending them to their deaths. Colonel Thomas, take your brigade across the Valley Pike, and hold them as long as you can.' },
      ],
    },
    {
      id: 'sheridan_hears',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'narrator', text: "In Winchester, twelve miles to the north, an officer wakes General Sheridan: he can hear cannon in the south. Sheridan says that it will be one of his own patrols. He cannot go back to sleep." },
        { speaker: 'sheridan', text: 'The cannon are getting louder too fast. My army is falling back toward us. Saddle my horse.', to: '' },
      ],
    },
    {
      id: 'glory_enough',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'early', text: 'Well, General Gordon, this is glory enough for one day!' },
        { speaker: 'gordon', text: 'It is very well so far, General Early. But there is one more blow to strike, and then nothing will be left of the Yankee army.' },
        { speaker: 'early', text: 'There is no use in that. The Yankees will all leave soon.' },
        { speaker: 'gordon', text: 'That is their Sixth Corps, by Cemetery Hill, sir. It will not leave unless we drive it.', places: ['Cemetery Hill'] },
      ],
    },
    {
      id: 'getty_stands',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6 && !!(unit(s, 'u_warner') || unit(s, 'u_lagrant') || unit(s, 'u_bidwell')),
      lines: [
        { speaker: 'getty', text: 'Lie down, men, and wait until the Confederates are thirty yards away.', to: '' },
        { speaker: 'wright', text: 'General Getty, yours is the only division near Middletown that has not been driven back.' },
      ],
    },
    {
      id: 'sheridans_ride',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'narrator', text: 'Along the Valley Pike, Union men who have run away sit and boil their coffee. They look up. A small man on a huge black horse comes by at a gallop, waving his hat.' },
        { speaker: 'sheridan', text: 'Turn back! Face the other way, boys! We will be back in our camps tonight!', to: '' },
        { speaker: 'narrator', text: 'They cheer General Sheridan. "Do not cheer me!" he shouts. "Fight!" And they kick over the coffee pots and follow him.' },
      ],
    },
    {
      id: 'fatal_halt',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'early', text: 'Where are my men, General Gordon? Half of them are missing.', to: 'gordon' },
        { speaker: 'gordon', text: 'They are in the Yankee camps, General Early. They have not had a real breakfast since August.' },
        { speaker: 'narrator', text: 'In the real battle the Confederate attack stopped here. General Gordon said that General Early had stopped it, and Early said that the men had stopped to plunder. They were still writing angry letters about it thirty years later.' },
      ],
    },
    {
      id: 'counterattack',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 11,
      lines: [
        { speaker: 'sheridan', text: 'The whole army will attack now, General Custer. We are going back to our camps.', from: { x: 15, y: 1 }, to: 'custer' },
        { speaker: 'custer', text: 'Let me ride around the end of their line, General Sheridan, and get to the Cedar Creek bridge before they do!', to: 'sheridan' },
      ],
    },
    {
      id: 'ramseur_stands',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 13 && !!(unit(s, 'c_battle') || unit(s, 'c_grimes') || unit(s, 'c_cook') || unit(s, 'c_cox')),
      lines: [
        { speaker: 'ramseur', text: 'We can hold this wall until dark. Who will stay with me?', to: '' },
        { speaker: 'narrator', text: 'General Stephen Ramseur has a flower on his coat for the baby. In the real battle he was shot through both lungs here. He died the next morning at Belle Grove, with his old West Point friends from the Union army beside him. The baby was a girl.' },
      ],
    },
    {
      id: 'line_taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [
        { speaker: 'gordon', text: 'We have captured the Valley Pike. There is nothing between us and Winchester!' },
        { speaker: 'wright', text: 'Then the army is finished, and so is the campaign.', to: '' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 2 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'emory', text: 'My men can hold the Confederates up for a while, General Wright. That is all that they can do.' },
        { speaker: 'wright', text: 'It is all that I ask, General Emory.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'gordon', text: 'There is a gap in my line, General Early, and the Yankees are coming around the end of it.' },
        { speaker: 'early', text: 'Then close it! If we run now, we will not stop before Richmond.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because General Sheridan won at Winchester, General Grant sends him all that he asks for: Colonel Oliver Edwards's brigade is in camp with the Sixth Corps.",
      unit: { id: 'u_edwards', side: 'union', type: 'infantry', name: "Wheaton's 3rd Brigade (Edwards)", leader: 'Col. Oliver Edwards', x: 10, y: 4, order: { kind: 'defend', x: 11, y: 4, radius: 1, untilTurn: 10 } },
    },
    confederate: {
      text: "Because General Early held at Winchester, General Lee dares to send him some more men: General John Echols's brigade marches with General Wharton.",
      unit: { id: 'c_read', side: 'confederate', type: 'infantry', name: "Echols's Virginians (Read)", leader: 'Capt. Edmund Read', x: 2, y: 12, order: { kind: 'attack', halt: { from: 6 } } },
    },
  },

  outro: {
    union: [
      { speaker: 'custer', text: 'General Early is beaten! It is the best day of my life, General Sheridan.' },
      { speaker: 'sheridan', text: 'I told the men that they would sleep in their own camps tonight, General Custer.' },
      { speaker: 'narrator', text: 'It ended like this in the real battle too. Three weeks later, President Lincoln won the election. There was a poem about the ride from Winchester, and General Sheridan gave his horse a new name: Winchester.' },
    ],
    confederate: [
      { speaker: 'gordon', text: 'The Yankees had twice our numbers, General Early, and we have beaten them!' },
      { speaker: 'early', text: 'A month ago they beat us. Now get my men out of the Yankee food wagons.' },
      { speaker: 'narrator', text: 'In the real battle General Sheridan came back, attacked in the afternoon, and drove General Early\'s army out of the camps again. It never fought a great battle after that.' },
    ],
  },
};
