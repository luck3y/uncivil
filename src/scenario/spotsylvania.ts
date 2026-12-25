// Battle of Spotsylvania Court House, May 8-12, 1864
//
// One tile is very roughly 350 yards. North is up. Lee has won the race to the little
// court house by a few minutes, and has dug in around it. His trench goes around a hill
// in the middle of the map and makes a big bulge to the north, which the soldiers call
// the Mule Shoe. Its tip became the Bloody Angle. The Brock Road comes in from the upper
// left, and the Fredericksburg Road from the right.
//
// The last fights, from May 13 to May 21, are left out.
//
// Dialog is dramatized, with several lines adapted from what people remembered.
//
// Map legend:  .=fields  ==road  f=woods  ~=river  F=ford  B=bridge  W=trench
//              o=house  *=Spotsylvania Court House and Piney Branch Church

import type { GameState, Scenario, Side } from '../engine/types';
import { SPOTSYLVANIA_HISTORY } from './spotsylvaniaHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

export const SPOTSYLVANIA: Scenario = {
  id: 'spotsylvania-1864',
  title: 'Spotsylvania',
  date: 'May 8-12, 1864',
  blurb:
    "General Grant has not gone home after the Wilderness. He has marched south all night, to get between General Lee's Confederate army and Richmond at a crossroads called Spotsylvania Court House. Lee's men got there first, by a few minutes, and have begun to dig. " +
    'Their trench has one weak spot: a great bulge in the middle, shaped like the shoe of a mule.',
  history: SPOTSYLVANIA_HISTORY,
  terrainNames: { river: 'River', ford: 'Ford', fort: 'Trench', road: 'Road', bridge: 'Bridge' },
  width: 22,
  height: 15,
  map: [
    'f..f...f...f...f..~.f.',
    '.*=.f.....f..f....~...',
    '..==.f.o....f...f.~f..',
    'f..==..f.WWW..f...~..f',
    '.f..==..W.f.W..f.~~.f.',
    '..f..=..Wf.fW..f.~.f..',
    'f..f.=f.W.f.W.f.=B====',
    '.f...==.W..f.W.f=~.f..',
    '..WWWW=WW...f.W.=~~.f.',
    '~~f..f=.f.f..fW.=.~f..',
    '.F..f.===..f..W.=.~..f',
    'f~.f....====f..f=.~~..',
    '.~~..f.f...===*==..~f.',
    '..~f....f.f...=...f~..',
    'f.~..f.....f..=.f..~f.',
  ],
  labels: [
    { text: 'Spotsylvania Court House', aka: ['the court house', 'the crossroads'], x: 13.5, y: 12.6, area: [[14, 12, 14, 12]] },
    { text: 'Piney Branch Church', x: 2.5, y: 0.6, area: [[1, 1, 1, 1]] },
    { text: 'Laurel Hill', aka: ['that hill'], x: 4, y: 8.6, area: [[2, 8, 5, 8]] },
    { text: 'The Mule Shoe', aka: ['the salient'], x: 10.5, y: 5, area: [[8, 3, 12, 7]] },
    { text: 'The Bloody Angle', aka: ['the angle'], x: 9, y: 2.5, area: [[8, 3, 9, 4, 'W']] },
    { text: 'Brock Road', x: 4, y: 4, area: [[2, 1, 13, 12, '=']] },
    { text: 'Fredericksburg Road', x: 20, y: 6, area: [[16, 6, 21, 6]] },
    { text: 'Landrum house', x: 7, y: 1.5, area: [[7, 2, 7, 2]] },
    { text: 'Ni River', x: 18, y: 2, area: [[16, 0, 20, 14, '~B']] },
    { text: 'Po River', x: 2, y: 12, area: [[0, 9, 4, 14, '~F']] },
  ],
  firstSide: 'union',
  turnLimit: 14,
  turnLimitWinner: 'confederate',
  nights: [14],
  routThreshold: { union: 0.1, confederate: 0.1 },
  noRoutWhileWaiting: ['union'],
  // Real: Upton's men on May 10 and Barlow's on May 12 ran at the trench with nothing to fire, Gordon's threw them out of the Mule Shoe again,
  // and Lee had sent the guns at its tip away for the night. They came back just in time to be captured.
  charges: [
    { from: 5, until: 6, units: ['u_upton'], more: 0.25 },
    { from: 7, until: 8, units: ['u_miles', 'u_brooke'], more: 0.25 },
    { from: 8, until: 9, units: ['c_evans', 'c_hoffman'], more: 0.25 },
  ],
  hitched: { units: ['c_page'], from: 5, until: 7 },
  objectives: [
    { id: 'courthouse', name: 'Spotsylvania Court House', x: 14, y: 12, owner: 'confederate', capturedBy: 'union' },
    { id: 'church', name: 'Piney Branch Church', x: 1, y: 1, owner: 'union', capturedBy: 'confederate' },
  ],

  units: [
    // ---- Union: Warren's V Corps, in front of Laurel Hill ----
    { id: 'u_ayres', side: 'union', type: 'infantry', name: "Griffin's 1st Brigade (Ayres)", leader: 'Brig. Gen. Romeyn Ayres', x: 3, y: 5, hp: 82 },
    { id: 'u_bartlett', side: 'union', type: 'infantry', name: "Griffin's 3rd Brigade (Bartlett)", leader: 'Brig. Gen. Joseph Bartlett', x: 4, y: 5, hp: 82 },
    { id: 'u_cutler', side: 'union', type: 'infantry', name: "Wadsworth's Iron Brigade (Cutler)", leader: 'Brig. Gen. Lysander Cutler', x: 2, y: 4, hp: 82 },
    { id: 'u_wainwright', side: 'union', type: 'artillery', name: 'V Corps Guns (Wainwright)', leader: 'Col. Charles Wainwright', x: 3, y: 4, hp: 82 },
    // ---- Union: Sedgwick's VI Corps ----
    { id: 'u_upton', side: 'union', type: 'infantry', name: "Wright's 2nd Brigade (Upton)", leader: 'Col. Emory Upton', x: 6, y: 3 },
    { id: 'u_edwards', side: 'union', type: 'infantry', name: "Getty's 4th Brigade (Edwards)", leader: 'Col. Oliver Edwards', x: 6, y: 4 },
    { id: 'u_lagrant', side: 'union', type: 'infantry', name: "Getty's Vermont Brigade (L. Grant)", leader: 'Col. Lewis Grant', x: 5, y: 3 },
    { id: 'u_cowan', side: 'union', type: 'artillery', name: 'VI Corps Guns (Cowan)', leader: 'Capt. Andrew Cowan', x: 5, y: 2 },

    // ---- Confederate: Anderson's First Corps, on Laurel Hill ----
    { id: 'c_henagan', side: 'confederate', type: 'infantry', name: "Kershaw's Brigade (Henagan)", leader: 'Col. John Henagan', x: 4, y: 8, hp: 98, order: { kind: 'defend', x: 4, y: 8, radius: 0 } },
    { id: 'c_humphreys', side: 'confederate', type: 'infantry', name: "Kershaw's Mississippians (Humphreys)", leader: 'Brig. Gen. Benjamin Humphreys', x: 5, y: 8, hp: 98, order: { kind: 'defend', x: 5, y: 8, radius: 0 } },
    { id: 'c_gregg', side: 'confederate', type: 'infantry', name: "Field's Texas Brigade (Gregg)", leader: 'Brig. Gen. John Gregg', x: 3, y: 8, hp: 98, order: { kind: 'defend', x: 3, y: 8, radius: 0 } },
    { id: 'c_bratton', side: 'confederate', type: 'infantry', name: "Field's Division (Bratton)", leader: 'Col. John Bratton', x: 2, y: 8, hp: 98, order: { kind: 'defend', x: 2, y: 8, radius: 0 } },
    { id: 'c_haskell', side: 'confederate', type: 'artillery', name: 'First Corps Guns (Haskell)', leader: 'Maj. John Haskell', x: 4, y: 9, hp: 98, order: { kind: 'defend', x: 4, y: 9, radius: 1 } },
    { id: 'c_sharpshooters', side: 'confederate', type: 'sharpshooter', name: 'Laurel Hill Sharpshooters', leader: "Marksmen of Anderson's corps", x: 3, y: 9, hp: 59, order: { kind: 'defend', x: 3, y: 8, radius: 1 } },
    // ---- Confederate: Ewell's Second Corps, in the Mule Shoe ----
    { id: 'c_doles', side: 'confederate', type: 'infantry', name: "Rodes's Division (Doles)", leader: 'Brig. Gen. George Doles', x: 8, y: 6, hp: 98, order: { kind: 'defend', x: 8, y: 6, radius: 0 } },
    { id: 'c_daniel', side: 'confederate', type: 'infantry', name: "Rodes's Division (Daniel)", leader: 'Brig. Gen. Junius Daniel', x: 8, y: 7, hp: 98, order: { kind: 'defend', x: 8, y: 7, radius: 0 } },
    { id: 'c_ramseur', side: 'confederate', type: 'infantry', name: "Rodes's Division (Ramseur)", leader: 'Brig. Gen. Stephen Ramseur', x: 7, y: 8, hp: 98, order: { kind: 'defend', x: 7, y: 8, radius: 1 } },
    { id: 'c_walker', side: 'confederate', type: 'infantry', name: 'Stonewall Brigade (Walker)', leader: 'Brig. Gen. James Walker', x: 8, y: 4, hp: 98, order: { kind: 'defend', x: 8, y: 4, radius: 0 } },
    { id: 'c_witcher', side: 'confederate', type: 'infantry', name: "Johnson's Division (Witcher)", leader: 'Col. William Witcher', x: 10, y: 3, hp: 98, order: { kind: 'defend', x: 10, y: 3, radius: 0 } },
    { id: 'c_steuart', side: 'confederate', type: 'infantry', name: "Johnson's Division (Steuart)", leader: 'Brig. Gen. George Steuart', x: 11, y: 3, hp: 98, order: { kind: 'defend', x: 12, y: 4, radius: 1 } },
    { id: 'c_page', side: 'confederate', type: 'artillery', name: 'Second Corps Guns (Page)', leader: 'Maj. Richard Page', x: 10, y: 4, hp: 98, order: { kind: 'defend', x: 10, y: 4, radius: 1 } },
    { id: 'c_rjohnston', side: 'confederate', type: 'infantry', name: "Gordon's Division (R. Johnston)", leader: 'Brig. Gen. Robert Johnston', x: 10, y: 7, hp: 98, order: { kind: 'defend', x: 10, y: 6, radius: 2 } },
    { id: 'c_evans', side: 'confederate', type: 'infantry', name: "Gordon's Georgians (Evans)", leader: 'Col. Clement Evans', x: 11, y: 8, hp: 98, order: { kind: 'defend', x: 11, y: 7, radius: 2 } },
    { id: 'c_hoffman', side: 'confederate', type: 'infantry', name: "Gordon's Virginians (Hoffman)", leader: 'Col. John Hoffman', x: 9, y: 8, hp: 98, order: { kind: 'defend', x: 9, y: 7, radius: 2 } },
    // ---- Confederate: Early's Third Corps, in front of the court house ----
    { id: 'c_lane', side: 'confederate', type: 'infantry', name: "Wilcox's Division (Lane)", leader: 'Brig. Gen. James Lane', x: 13, y: 7, hp: 98, order: { kind: 'defend', x: 13, y: 7, radius: 1 } },
    { id: 'c_scales', side: 'confederate', type: 'infantry', name: "Wilcox's Division (Scales)", leader: 'Brig. Gen. Alfred Scales', x: 14, y: 9, hp: 98, order: { kind: 'defend', x: 14, y: 9, radius: 1 } },
    { id: 'c_flee', side: 'confederate', type: 'cavalry', name: "F. Lee's Cavalry", leader: 'Maj. Gen. Fitzhugh Lee', x: 16, y: 8, hp: 98, order: { kind: 'defend', x: 16, y: 10, radius: 2 } },
    // ---- the wounded ----
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Ambulance Corps', leader: 'Surg. Thomas McParlin', x: 4, y: 2, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Infirmary Corps', leader: 'Surg. LaFayette Guild', x: 11, y: 10, order: { kind: 'hold', radius: 2 } },
    { id: 'c_engineers', side: 'confederate', type: 'engineer', name: '1st Confederate Engineers', leader: 'Col. Thomas Talcott', x: 11, y: 6, hp: 55, order: { kind: 'defend', x: 10, y: 5, radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_hartranft', side: 'union', type: 'infantry', name: "Willcox's 1st Brigade (Hartranft)", leader: 'Brig. Gen. John Hartranft', x: 21, y: 6 },
        { id: 'u_curtin', side: 'union', type: 'infantry', name: "Potter's 1st Brigade (Curtin)", leader: 'Col. John Curtin', x: 21, y: 5 },
        { id: 'u_leasure', side: 'union', type: 'infantry', name: "Stevenson's 2nd Brigade (Leasure)", leader: 'Col. Daniel Leasure', x: 21, y: 7 },
        { id: 'u_roemer', side: 'union', type: 'artillery', name: 'IX Corps Guns (Roemer)', leader: 'Capt. Jacob Roemer', x: 21, y: 4 },
      ],
    },
    {
      turn: 4, side: 'union',
      units: [
        { id: 'u_miles', side: 'union', type: 'infantry', name: "Barlow's 1st Brigade (Miles)", leader: 'Col. Nelson Miles', x: 4, y: 0 },
        { id: 'u_brooke', side: 'union', type: 'infantry', name: "Barlow's 4th Brigade (Brooke)", leader: 'Col. John Brooke', x: 5, y: 0 },
        { id: 'u_ward', side: 'union', type: 'infantry', name: "Birney's 1st Brigade (Ward)", leader: 'Brig. Gen. Hobart Ward', x: 6, y: 0 },
        { id: 'u_crocker', side: 'union', type: 'infantry', name: "Birney's 2nd Brigade (Crocker)", leader: 'Col. John Crocker', x: 2, y: 0 },
        { id: 'u_webb', side: 'union', type: 'infantry', name: "Gibbon's 1st Brigade (Webb)", leader: 'Brig. Gen. Alexander Webb', x: 1, y: 0 },
        { id: 'u_carroll', side: 'union', type: 'infantry', name: "Gibbon's 3rd Brigade (Carroll)", leader: 'Col. Samuel Carroll', x: 0, y: 1 },
        { id: 'u_tidball', side: 'union', type: 'artillery', name: 'II Corps Guns (Tidball)', leader: 'Col. John Tidball', x: 0, y: 0 },
      ],
    },
    {
      turn: 5, side: 'confederate',
      units: [
        { id: 'c_mcgowan', side: 'confederate', type: 'infantry', name: "Wilcox's South Carolinians (McGowan)", leader: 'Brig. Gen. Samuel McGowan', x: 14, y: 14, hp: 98 },
        { id: 'c_harris', side: 'confederate', type: 'infantry', name: "Mahone's Mississippians (Harris)", leader: 'Brig. Gen. Nathaniel Harris', x: 13, y: 14, hp: 98 },
      ],
    },
    { turn: 4, side: 'union', units: [{ id: 'u_coehorns', side: 'union', type: 'mortar', name: 'Coehorn Mortars', leader: '15th New York Heavy Artillery', x: 3, y: 1, hp: 51 }] },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Lt. Gen., all Union armies', side: 'union', at: { x: 1, y: 1 } },
    { id: 'meade', name: 'George Meade', title: 'Maj. Gen., Army of the Potomac', side: 'union', at: { x: 2, y: 1 } },
    { id: 'warren', name: 'Gouverneur Warren', title: 'Maj. Gen., V Corps', side: 'union', units: ['u_ayres', 'u_bartlett', 'u_cutler', 'u_wainwright'] },
    { id: 'sedgwick', name: 'John Sedgwick', title: 'Maj. Gen., VI Corps', side: 'union', at: { x: 5, y: 4 }, units: ['u_edwards', 'u_lagrant', 'u_cowan'] },
    { id: 'upton', name: 'Emory Upton', title: 'Col., VI Corps', side: 'union', units: ['u_upton'] },
    { id: 'hancock', name: 'Winfield S. Hancock', title: 'Maj. Gen., II Corps', side: 'union', units: ['u_miles', 'u_brooke', 'u_ward', 'u_crocker', 'u_webb', 'u_carroll'], at: { x: 4, y: -1 } },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: 11, y: 10 } },
    { id: 'ewell', name: 'Richard S. Ewell', title: 'Lt. Gen., Second Corps', side: 'confederate', units: ['c_doles', 'c_daniel', 'c_ramseur', 'c_walker', 'c_witcher', 'c_steuart', 'c_page'] },
    { id: 'gordon', name: 'John B. Gordon', title: 'Brig. Gen., Second Corps', side: 'confederate', units: ['c_evans', 'c_hoffman', 'c_rjohnston'] },
    { id: 'rhanderson', name: 'Richard H. Anderson', title: 'Maj. Gen., First Corps', side: 'confederate', units: ['c_henagan', 'c_humphreys', 'c_gregg', 'c_bratton', 'c_haskell', 'c_sharpshooters'] },
    { id: 'barlow', name: 'Francis C. Barlow', title: 'Commanding 1st Division', side: 'union', units: ['u_miles', 'u_brooke'] },
    { id: 'birney', name: 'David B. Birney', title: 'Commanding 3rd Division', side: 'union', units: ['u_ward', 'u_crocker'] },
    { id: 'tgstevenson', name: 'Thomas G. Stevenson', title: 'Commanding 1st Division', side: 'union', units: ['u_leasure'] },
    { id: 'potter', name: 'Robert B. Potter', title: 'Commanding 2nd Division', side: 'union', units: ['u_curtin'] },
    { id: 'willcox', name: 'Orlando B. Willcox', title: 'Commanding 3rd Division', side: 'union', units: ['u_hartranft'] },
    { id: 'kershaw', name: 'Joseph B. Kershaw', title: 'Commanding Kershaw\'s Division', side: 'confederate', units: ['c_henagan', 'c_humphreys'] },
    { id: 'field', name: 'Charles W. Field', title: 'Commanding Field\'s Division', side: 'confederate', units: ['c_gregg', 'c_bratton'] },
    { id: 'ejohnson', name: 'Edward "Allegheny" Johnson', title: 'Commanding Johnson\'s Division', side: 'confederate', units: ['c_walker', 'c_witcher', 'c_steuart'] },
    { id: 'cwilcox', name: 'Cadmus M. Wilcox', title: 'Commanding Wilcox\'s Division', side: 'confederate', units: ['c_lane', 'c_scales', 'c_mcgowan'] },
    { id: 'ayres', name: 'Romeyn B. Ayres', title: 'Brig. Gen., Griffin\'s 1st Brigade (Ayres)', side: 'union', units: ['u_ayres'] },
    { id: 'narrator', name: 'May 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Lt. Gen. Ulysses S. Grant. General Robert E. Lee was faster than you, and now his trench stands between you and the crossroads at Spotsylvania Court House, on the way to Richmond.",
      "Maj. Gen. Gouverneur Warren's men, on the left of the map, are worn out from the Wilderness. Maj. Gen. Ambrose Burnside's corps comes down the Fredericksburg Road, on the right, on turn 2, and Maj. Gen. Winfield Hancock's from the north on turn 4.",
      "The Mule Shoe is the bulge in the middle of Lee's trench, and its tip can be attacked from three sides. One brigade alone may get in. It takes many to stay in.",
      "Col. Emory Upton's brigade charges on turns 5 and 6, without stopping to shoot, and two of General Hancock's do on turns 7 and 8. Lee's cannon in the Mule Shoe cannot fire on turns 5 to 7, because he is sending them away.",
      'VICTORY: If your infantry captures Spotsylvania Court House (which takes two or more turns), or you break the Confederate army (reduce it below 10% strength), then you have won.',
      'DEFEAT: If you lose Piney Branch Church, behind you at the top left of the map, or fail to win within 14 turns, or fall below 10% strength after turn 4, then you will lose.',
    ],
    confederate: [
      "You are General Robert E. Lee. Your army got to Spotsylvania Court House first. Hold the trench in front of it, from Laurel Hill on the left of the map around the Mule Shoe, the bulge in the middle.",
      "Keep Brig. Gen. John Gordon's brigades in reserve inside the Mule Shoe, and send them to wherever the line breaks. Two more brigades come up the road from the south on turn 5.",
      "The cannon in the Mule Shoe cannot fire on turns 5 to 7, while they are on the road. Have Gordon's men close behind the trench then: on turns 8 and 9 two of his brigades charge with the bayonet.",
      "Do not forget the right side of the map. Maj. Gen. Ambrose Burnside's Union corps comes down the Fredericksburg Road on turn 2, and hardly anybody is there to stop it.",
      "VICTORY: If you hold Spotsylvania Court House for 14 turns, or your infantry captures Piney Branch Church (which takes two or more turns), or you break the Union army (reduce it below 10% strength after turn 4), then you have won.",
      'DEFEAT: If you lose Spotsylvania Court House, or fall below 10% strength, then Grant is between you and Richmond and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Both armies have marched all night through burning woods, toward the crossroads at Spotsylvania Court House. The first Confederates ran the last few hundred yards, and reached Laurel Hill a minute before the Union men did.' },
        { speaker: 'warren', text: 'There is only rebel cavalry in front of us on Laurel Hill, boys! Never mind the cannon! Come on, if you want your breakfast!', places: ['Laurel Hill'] },
        { speaker: 'rhanderson', text: 'There was only cavalry here until a minute ago. Now there is my infantry. Dig, men!', places: ['Laurel Hill'] },
      ],
    },
    {
      id: 'elephant',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'sedgwick', text: 'What, men dodging like this for single bullets? What will you do when they open fire along the whole line? They could not hit an elephant at this distance.' },
        { speaker: 'narrator', text: 'A shrill whistle, and then a dull sound. General John Sedgwick, the kindest general in the army, whom his men call Uncle John, is dead. General Horatio Wright takes over his corps.' },
        { speaker: 'grant', text: 'Is he really dead? ... His loss is greater than the loss of a whole division.', to: 'meade' },
      ],
    },
    {
      id: 'upton_charge',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5 && !!unit(s, 'u_upton'),
      lines: [
        { speaker: 'upton', text: 'We attack the Mule Shoe, the bulge in the rebel trench, in four lines, one behind the other. Load your muskets, but leave off the caps, so that they cannot fire yet. Nobody stops to shoot, and nobody stops to help a friend. Run!', places: ['The Mule Shoe'], units: ['u_upton'], aside: "(On turns 5 and 6 Upton's brigade can go 1 tile farther, does 25% more damage to whoever is beside it, and gets no fire back.)" },
        { speaker: 'grant', text: 'If Colonel Upton can break into that trench with twelve regiments, then I will try it with a whole corps.', to: 'meade' },
      ],
    },
    {
      id: 'guns_away',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'relee', text: 'I think that the Yankees are leaving. General Ewell, take the cannon out of the Mule Shoe tonight, so that we can follow them.', to: 'ewell', places: ['The Mule Shoe'], units: ['c_page'], aside: "(On turns 5 to 7 Page's guns are hitched to their horses, and cannot fire.)" },
        { speaker: 'ewell', text: 'All of them, sir? It is raining, and my men hear something moving in front of us.', to: 'relee' },
        { speaker: 'narrator', text: 'What they hear is twenty thousand men, finding their places in the dark.' },
      ],
    },
    {
      id: 'all_summer',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'grant', text: 'Tell the government in Washington that I propose to fight it out on this line, if it takes all summer.' },
        // that they heard the guns leave is made up
        { speaker: 'meade', text: "General Hancock's corps attacks the Mule Shoe at half past four, as soon as a man can see his hand. Our pickets have heard wheels in there all night. We think that the rebels are taking their cannon away.", to: 'grant', places: ['The Bloody Angle'], aside: "(On turns 7 and 8 Miles's and Brooke's brigades charge with the bayonet. The cannon in the Mule Shoe cannot fire before turn 8.)" },
      ],
    },
    {
      id: 'hancock_in',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'hancock', text: 'We have captured a Confederate general in the Mule Shoe, and he happens to be an old friend of mine. General Steuart, how are you? Here is my hand.' },
        { speaker: 'narrator', text: '"Under the circumstances, sir," said General George Steuart, "I decline to take your hand."' },
        { speaker: 'hancock', text: 'Under any other circumstances, sir, I should not have offered it.' },
      ],
    },
    {
      id: 'lee_rear',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8 && !!(unit(s, 'c_evans') || unit(s, 'c_hoffman')),
      lines: [
        { speaker: 'gordon', text: 'General Lee, you shall not lead my men into the Mule Shoe yourself. No man can do that, sir. Is it necessary, boys?', to: 'relee' },
        { speaker: 'narrator', text: '"No, no! Lee to the rear!" A sergeant takes his horse by the bridle, and leads him back.' },
        { speaker: 'gordon', text: 'Forward! Guide right! Throw them out of the Mule Shoe with the bayonet!', places: ['The Mule Shoe'], units: ['c_evans', 'c_hoffman'], aside: "(On turns 8 and 9 Evans's and Hoffman's brigades can go 1 tile farther, do 25% more damage to whoever is beside them, and get no fire back.)" },
      ],
    },
    {
      id: 'angle',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 11,
      lines: [
        { speaker: 'narrator', text: 'In the real battle it rained all day. At the bend in the trench that has been called the Bloody Angle ever since, the two armies stood on both sides of the same pile of logs, and shot between them. An oak tree as thick as a man fell over. Nothing but bullets had cut it down.', places: ['The Bloody Angle'] },
        { speaker: 'relee', text: 'We need a new trench behind the Mule Shoe, General Ewell. Can your men hold this one until midnight?', to: 'ewell' },
        { speaker: 'ewell', text: 'They have held since five this morning, General Lee. I have stopped asking how.', to: 'relee' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 5 && left(s, 'union') < 0.5,
      lines: [
        { speaker: 'meade', text: 'We are knocking our heads against a wall, General Grant.', to: 'grant' },
        { speaker: 'grant', text: 'The wall is getting thinner too.', to: 'meade' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'relee', text: 'General Grant can fill his ranks again, and I cannot. We must not let it become a question of numbers.', to: 'ewell' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because you won in the Wilderness, the army is less tired than Lee's: General Frank Wheaton's Pennsylvanians march with the Sixth Corps.",
      unit: { id: 'u_wheaton', side: 'union', type: 'infantry', name: "Getty's 1st Brigade (Wheaton)", leader: 'Brig. Gen. Frank Wheaton', x: 7, y: 3, hp: 82 },
    },
    confederate: {
      text: "Because you stopped General Grant in the Wilderness, you have an hour more to dig: General William Wofford's Georgians are in the trench too.",
      unit: { id: 'c_wofford', side: 'confederate', type: 'infantry', name: "Kershaw's Georgians (Wofford)", leader: 'Brig. Gen. William Wofford', x: 8, y: 8, hp: 78, order: { kind: 'defend', x: 8, y: 8, radius: 1 } },
    },
  },

  outro: {
    union: [
      { speaker: 'grant', text: 'We have Spotsylvania Court House, General Meade, and the road to Richmond is open. Feed the men, and then move on.', to: 'meade', places: ['Spotsylvania Court House'] },
      { speaker: 'upton', text: 'We lost our best men in front of that trench, sir. I hope that somebody will think before the next one.', to: 'grant' },
      { speaker: 'grant', text: 'So do I, General Upton. You are a general now.', to: 'upton' },
      { speaker: 'narrator', text: 'In the real battle the Union army never got to the court house. After two weeks General Grant marched around it, to the south, and General Lee went along in front of him.' },
    ],
    confederate: [
      { speaker: 'relee', text: 'The line has held, General Ewell. Who is missing?', to: 'ewell' },
      { speaker: 'ewell', text: 'Three thousand men, sir, and some generals. It is quicker to count who is not.', to: 'relee' },
      { speaker: 'narrator', text: 'In the real battle too, General Lee held the crossroads. General Grant lost eighteen thousand men here. A week later he marched on again, around Lee, to the south, toward Richmond.' },
    ],
  },
};
