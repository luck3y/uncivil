// Battle of Jonesborough, September 1, 1864
//
// One tile is very roughly 200 yards, and north is up. A unit is a brigade. This is the second day. On the first, Hardee attacked the Union
// works west of the town with two corps, and was thrown back. Hood then called one of the two away, so Hardee holds with one corps what he
// could not take with two. His line faces west, and is bent back at its north end across the railroad. The bend is the weak place.
//
// Not here: Lee's corps, on its way back to Atlanta; Blair's corps, sent around by the south, which got as far as a bridge; Carlin's first
// brigade, with the wagons; Schofield, still up the railroad; and the cavalry.
//
// Real, or told by those who were there: Thomas and the man with the corn, with Sherman's "economizing as usual" from another soldier (a day
// or two earlier); Sherman sending one officer after another to hurry Stanley, and at last Thomas, at a gallop, which he saw only that once
// in the whole campaign; the farmer who said that it sounded like a battle; Thomas almost dancing at the news; "Atlanta is ours, and fairly
// won" (all from Sherman's memoirs or his messages); that Sherman had grumbled about Baird's division, and that Baird rode in the charge; that
// Hood told Hardee to attack with bayonets fixed; and that Govan was exchanged for George Stoneman. The rest is made up.
//
// Main sources: Wikipedia's "Battle of Jonesborough" and its two orders of battle; Stephen Davis, "Final Attack at Jonesboro" (American
// Battlefield Trust); Sherman's memoirs.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=Flint River  B=bridge  u=swamp  x=stakes  s=trenches  t=Jonesborough  o=house  *=the angle

import type { GameState, Scenario, Side } from '../engine/types';
import { JONESBOROUGH_HISTORY } from './jonesboroughHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const hold = (x: number, y: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius });
/** Waits here until turn `untilTurn`, as it did in the real battle, when the computer plays. */
const until = (x: number, y: number, untilTurn: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius, untilTurn });

export const JONESBOROUGH: Scenario = {
  id: 'jonesborough-1864',
  title: 'Jonesborough',
  date: 'September 1, 1864',
  blurb:
    "Sherman has taken his whole army around Atlanta to cut the last railroad into it. Hardee is in the way with one corps, strung out so thin that the men can hardly touch hands. " +
    'If he holds until dark, the army in Atlanta gets away. At one corner of his line, the enemy can come from two sides.',
  history: JONESBOROUGH_HISTORY,
  terrainNames: { river: 'Flint River', mud: 'Swamp', wire: 'Sharpened stakes', lane: 'Trenches', town: 'Jonesborough', rail: 'Macon & Western Railroad' },
  width: 24,
  height: 18,
  map: [
    'f.~..f..f....f=#..f..f.f',
    '..~.f...o..f..=#f....f..',
    '.~~...f...f...=#..f.f...',
    '~~...f.f...f.f=#.f...f..',
    '.~.f.....f..f.=#f.f.f...',
    '.~~...f...f.o.=#...f..f.',
    'f.~.....fh..xx=#xxf.f...',
    '.~~.f.....x.ss=#s......f',
    '.~...h.fu..*..=#.ss..f..',
    '.~~..h..u.hs..=#..os....',
    '..~..fsu...sf.=#.......f',
    '.~~...s.f..s..=#t...f...',
    '.~..f.s....s..t#t.......',
    '=B============t#=.f...f.',
    '.~..o.s..f.s..t#===.....',
    '~~.....f...s.==#..=f....',
    '~....f.....s.f=#..=..f..',
    '~..f.....f...==#.f=.....',
  ],
  labels: [
    { text: 'The angle', aka: ['the angle', 'the corner'], x: 10.6, y: 9.2, area: [[11, 8, 11, 8]] },
    { text: 'Jonesborough', aka: ['the town'], x: 17.4, y: 11.4, area: [[14, 11, 16, 14, 't']] },
    { text: 'Macon & Western Railroad', aka: ['the railroad'], x: 17.6, y: 16.3, area: [[15, 0, 15, 17, '#']] },
    { text: 'Flint River', aka: ['the river'], x: 1.6, y: 15.6, area: [[0, 0, 2, 17, '~B']] },
    { text: 'To Atlanta', x: 13.2, y: 0.4, area: [[14, 0, 14, 6]] },
    { text: "Logan's works", x: 3.9, y: 12.2, area: [[5, 9, 6, 14]] },
    { text: 'To Lovejoy\'s Station', x: 19.4, y: 16.9, area: [[18, 14, 18, 17]] },
  ],
  firstSide: 'union',
  turnLimit: 10,
  turnLimitWinner: 'confederate',
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.35, confederate: 0.25 },
  objectives: [{ id: 'angle', name: 'the angle', x: 11, y: 8, owner: 'confederate', capturedBy: 'union' }],
  nightfall: 'It is too dark to see the sights of a rifle, and Hardee still has the railroad.',

  units: [
    // ---- Union: the Fourteenth Corps. Carlin on the left, Morgan on the right, and Baird behind them ----
    { id: 'u_edie', side: 'union', type: 'infantry', name: 'The Regulars (Edie)', leader: 'Maj. John R. Edie', x: 10, y: 1, hp: 69 },
    { id: 'u_moore', side: 'union', type: 'infantry', name: "Carlin's 3rd Brigade (Moore)", leader: 'Col. Marshall Moore', x: 13, y: 1, hp: 70 },
    { id: 'u_prescott', side: 'union', type: 'artillery', name: "Carlin's Guns", leader: 'Capt. Mark Prescott', x: 11, y: 1, hp: 70 },
    { id: 'u_lum', side: 'union', type: 'infantry', name: "Morgan's 1st Brigade (Lum)", leader: 'Col. Charles Lum', x: 6, y: 6, hp: 70 },
    { id: 'u_mitchell', side: 'union', type: 'infantry', name: "Morgan's 2nd Brigade (Mitchell)", leader: 'Col. John G. Mitchell', x: 5, y: 7, hp: 70 },
    { id: 'u_dilworth', side: 'union', type: 'infantry', name: "Morgan's 3rd Brigade (Dilworth)", leader: 'Col. Caleb Dilworth', x: 4, y: 8, hp: 70 },
    { id: 'u_barnett', side: 'union', type: 'artillery', name: "Barnett's Illinois Battery", leader: 'Capt. Charles Barnett', x: 5, y: 6, hp: 68 },
    { id: 'u_este', side: 'union', type: 'infantry', name: "Baird's 3rd Brigade (Este)", leader: 'Col. George P. Este', x: 10, y: 0, hp: 69, order: until(10, 4, 2) },

    // ---- Union: Logan's Fifteenth Corps, in the works from the day before ----
    { id: 'u_tjones', side: 'union', type: 'infantry', name: "Hazen's 1st Brigade (T. Jones)", leader: 'Col. Theodore Jones', x: 6, y: 10, hp: 69, order: until(6, 10, 8) },
    { id: 'u_oliver', side: 'union', type: 'infantry', name: "Harrow's 1st Brigade (Oliver)", leader: 'Col. John M. Oliver', x: 6, y: 12, hp: 69, order: until(6, 12, 8) },
    { id: 'u_walcutt', side: 'union', type: 'infantry', name: "Walcutt's Brigade", leader: 'Brig. Gen. Charles Walcutt', x: 6, y: 14, hp: 69, order: until(6, 14, 8) },
    { id: 'u_degress', side: 'union', type: 'artillery', name: "DeGress's Battery", leader: 'Capt. Francis DeGress', x: 5, y: 11, hp: 66, order: until(6, 11, 8) },

    // ---- Confederate: Cleburne's division, at the angle and south of it ----
    { id: 'c_govan', side: 'confederate', type: 'infantry', name: "Govan's Arkansans", leader: 'Brig. Gen. Daniel Govan', x: 11, y: 8, hp: 89, order: hold(11, 8) },
    { id: 'c_angleguns', side: 'confederate', type: 'artillery', name: "Key's and Swett's Guns", leader: 'Capt. Thomas Key', x: 12, y: 8, hp: 79, order: hold(12, 8) },
    { id: 'c_granbury', side: 'confederate', type: 'infantry', name: "Granbury's Texans", leader: 'Brig. Gen. Hiram Granbury', x: 11, y: 9, hp: 89, order: hold(11, 9) },
    { id: 'c_lowrey', side: 'confederate', type: 'infantry', name: "Lowrey's Brigade (Weir)", leader: 'Col. John Weir', x: 11, y: 10, hp: 82, order: hold(11, 10) },
    { id: 'c_mercer', side: 'confederate', type: 'infantry', name: "Mercer's Georgians (Olmstead)", leader: 'Col. Charles Olmstead', x: 11, y: 11, hp: 74, order: hold(11, 11) },

    // ---- Confederate: the bent-back line, facing north ----
    { id: 'c_lewis', side: 'confederate', type: 'infantry', name: 'The Orphan Brigade (Lewis)', leader: 'Brig. Gen. Joseph H. Lewis', x: 13, y: 7, hp: 82, order: hold(13, 7) },
    { id: 'c_gist', side: 'confederate', type: 'infantry', name: "Gist's Brigade (McCullough)", leader: 'Col. James McCullough', x: 16, y: 7, hp: 79, order: hold(16, 7) },

    // ---- Confederate: Bate's and Cheatham's divisions, on the left ----
    { id: 'c_tbsmith', side: 'confederate', type: 'infantry', name: "Tyler's Brigade (T. B. Smith)", leader: 'Brig. Gen. Thomas Benton Smith', x: 11, y: 12, hp: 76, order: hold(11, 12) },
    { id: 'c_hrjackson', side: 'confederate', type: 'infantry', name: "Jackson's Georgians", leader: 'Brig. Gen. Henry R. Jackson', x: 11, y: 14, hp: 76, order: hold(11, 14, 1) },
    { id: 'c_finley', side: 'confederate', type: 'infantry', name: "Finley's Floridians", leader: 'Lt. Col. Daniel Kenan', x: 11, y: 15, hp: 63, order: hold(11, 15, 1) },
    { id: 'c_hoxton', side: 'confederate', type: 'artillery', name: "Hoxton's Guns", leader: 'Maj. Llewelyn Hoxton', x: 12, y: 12, hp: 79, order: hold(12, 12, 1) },
    { id: 'c_vaughan', side: 'confederate', type: 'infantry', name: "Vaughan's Tennesseans (Magevney)", leader: 'Col. Michael Magevney', x: 13, y: 11, hp: 82, order: { kind: 'defend', x: 13, y: 10, radius: 1, reserveFor: 'angle' } },
    { id: 'c_maney', side: 'confederate', type: 'infantry', name: "Maney's Tennesseans (Porter)", leader: 'Col. George C. Porter', x: 13, y: 14, hp: 79, order: hold(17, 8, 1) },
    { id: 'c_carter', side: 'confederate', type: 'infantry', name: "Wright's Tennesseans (Carter)", leader: 'Brig. Gen. John C. Carter', x: 13, y: 15, hp: 79, order: hold(18, 8, 1) },
    { id: 'c_strahl', side: 'confederate', type: 'infantry', name: "Strahl's Tennesseans (Tillman)", leader: 'Col. James Tillman', x: 13, y: 16, hp: 79, order: hold(19, 9, 1) },
  ],

  reinforcements: [
    {
      turn: 3, side: 'union',
      units: [
        { id: 'u_walker', side: 'union', type: 'infantry', name: "Baird's 1st Brigade (Walker)", leader: 'Col. Moses Walker', x: 9, y: 0, hp: 69 },
        { id: 'u_gleason', side: 'union', type: 'infantry', name: "Baird's 2nd Brigade (Gleason)", leader: 'Col. Newell Gleason', x: 8, y: 0, hp: 69 },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_kirby', side: 'union', type: 'infantry', name: "Kimball's 1st Brigade (Kirby)", leader: 'Col. Isaac Kirby', x: 17, y: 0, hp: 62 },
        { id: 'u_jtaylor', side: 'union', type: 'infantry', name: "Kimball's 2nd Brigade (Taylor)", leader: 'Col. Jacob Taylor', x: 18, y: 0, hp: 62 },
        { id: 'u_grose', side: 'union', type: 'infantry', name: "Grose's Brigade", leader: 'Brig. Gen. William Grose', x: 19, y: 0, hp: 62 },
      ],
    },
    {
      turn: 6, side: 'union',
      units: [
        { id: 'u_opdycke', side: 'union', type: 'infantry', name: "Newton's 1st Brigade (Opdycke)", leader: 'Col. Emerson Opdycke', x: 22, y: 0, hp: 62 },
        { id: 'u_wagner', side: 'union', type: 'infantry', name: "Wagner's Brigade", leader: 'Brig. Gen. George Wagner', x: 23, y: 1, hp: 62 },
      ],
    },
  ],

  characters: [
    { id: 'sherman', name: 'William T. Sherman', title: 'Maj. Gen., commanding in the West', side: 'union', at: { x: 3, y: -1 } },
    { id: 'thomas', name: 'George H. Thomas', title: 'Maj. Gen., Army of the Cumberland', side: 'union', at: { x: 4, y: -1 } },
    { id: 'howard', name: 'Oliver O. Howard', title: 'Maj. Gen., Army of the Tennessee', side: 'union', at: { x: 0, y: 11 } },
    { id: 'jcdavis', name: 'Jefferson C. Davis', title: 'Brig. Gen., Fourteenth Corps', side: 'union', units: ['u_lum', 'u_mitchell', 'u_dilworth', 'u_barnett', 'u_edie', 'u_moore', 'u_prescott'] },
    { id: 'baird', name: 'Absalom Baird', title: 'Brig. Gen., 3rd Division, Fourteenth Corps', side: 'union', units: ['u_walker', 'u_gleason'] },
    { id: 'gpeste', name: 'George P. Este', title: "Col., Baird's 3rd Brigade", side: 'union', units: ['u_este'] },
    { id: 'logan', name: 'John A. Logan', title: 'Maj. Gen., Fifteenth Corps', side: 'union', units: ['u_tjones', 'u_oliver', 'u_walcutt', 'u_degress'] },
    { id: 'stanley', name: 'David S. Stanley', title: 'Maj. Gen., Fourth Corps', side: 'union', units: ['u_kirby', 'u_jtaylor', 'u_grose', 'u_opdycke', 'u_wagner'] },
    { id: 'hardee', name: 'William J. Hardee', title: 'Lt. Gen., commanding at Jonesborough', side: 'confederate', units: ['c_gist', 'c_vaughan', 'c_maney', 'c_carter', 'c_strahl', 'c_tbsmith', 'c_hrjackson', 'c_finley', 'c_hoxton'] },
    { id: 'cleburne', name: 'Patrick Cleburne', title: "Maj. Gen., Hardee's Corps", side: 'confederate', units: ['c_govan', 'c_granbury', 'c_lowrey', 'c_mercer', 'c_angleguns'] },
    { id: 'dgovan', name: 'Daniel C. Govan', title: 'Brig. Gen., the Arkansas brigade', side: 'confederate', at: { x: 12, y: 9 } },
    { id: 'jhlewis', name: 'Joseph H. Lewis', title: 'Brig. Gen., the Orphan Brigade', side: 'confederate', units: ['c_lewis'] },
    { id: 'hood', name: 'John Bell Hood', title: 'Gen., Army of Tennessee, in Atlanta', side: 'confederate', at: { x: 14, y: -1 } },
    { id: 'narrator', name: 'September 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command Sherman's army before Jonesborough. The railroad to Atlanta is cut already. What is left to do is to catch the men who were guarding it.",
      "Hardee's line faces west, and bends back to the east at the angle. Davis's Fourteenth Corps is in front of the bend, and can come at it from two sides at once.",
      "Logan holds the works that he held yesterday. Baird's other brigades come up behind Davis on turn 3. Stanley's Fourth Corps is on its way down the railroad, and should be here on turns 5 and 6. It has been told to hurry.",
      'The enemy is in trenches everywhere but at the angle, where the guns have spoiled them. Use yours first.',
      'VICTORY: Capture the angle, or break the Confederate army (reduce it below 25% strength).',
      'DEFEAT: It gets dark (the end of turn 10), or your army falls below 35% strength.',
    ],
    confederate: [
      'You command one corps at Jonesborough. Yesterday there were two, and they were not enough. In front of you are five, though not all of them know the way.',
      'Hood is leaving Atlanta tonight. If you break, Sherman will be on the road before he is.',
      "Govan holds the angle with his Arkansans and two batteries, and the Orphan Brigade is beside him. Vaughan's brigade is your reserve: keep it close.",
      "Stanley will come down the railroad from turn 5 on. You have three Tennessee brigades to put in his way, east of the tracks.",
      'VICTORY: Hold the angle until dark (the end of turn 10), or break the Union army (reduce it below 35% strength).',
      'DEFEAT: The Union captures the angle, or your army falls below 25% strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Four in the afternoon, south of Atlanta. Behind the Union lines, thousands of men are heating rails over fires and tying them around trees. It is the best day that they have had in weeks.' },
        { speaker: 'thomas', text: 'What are you doing, my man?', to: '', aside: '(To a soldier roasting corn.)' },
        { speaker: 'narrator', text: '"Why, General, I am laying in a supply of provisions."' },
        { speaker: 'thomas', text: "That is right, my man, but don't waste your provisions.", aside: '("There goes the old man," said the soldier, "economizing as usual.")' },
        { speaker: 'sherman', text: 'Davis, there is a corner in that line. I should like it knocked off before supper.', to: 'jcdavis' },
      ],
    },
    {
      id: 'hood',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'hood', text: 'I ordered you to go at the enemy with bayonets fixed.', to: 'hardee' },
        { speaker: 'hardee', text: 'We did, General. That was yesterday. Then you sent for half of my army, and today the enemy is going at me.' },
        { speaker: 'cleburne', text: 'My men are standing six feet apart, sir. They can pass a canteen along, if everybody leans.', to: 'hardee' },
      ],
    },
    {
      id: 'davis_name',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2,
      lines: [
        { speaker: 'dgovan', text: 'We have a prisoner, General. He says that he was sent here by Jeff Davis.', to: 'cleburne' },
        { speaker: 'cleburne', text: 'So was I.' },
        { speaker: 'dgovan', text: 'I told him that. He says it is a different one, and that his is winning.' },
      ],
    },
    {
      id: 'baird',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'jcdavis', text: 'Carlin is held up in the brush. Send Este straight at the corner.', to: 'baird' },
        { speaker: 'baird', text: 'General Sherman has been saying that my division lacks an offensive spirit.', to: 'gpeste' },
        { speaker: 'gpeste', text: 'Did he say it to you, sir?' },
        { speaker: 'baird', text: 'He said it to everybody else. I am coming with you, and I am bringing the horse.' },
      ],
    },
    {
      id: 'orphans',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3 && !!unit(s, 'c_lewis'),
      lines: [
        { speaker: 'jhlewis', text: 'Kentucky is behind their lines, and has been for three years. My boys have to go through that army to get home.', to: 'hardee' },
        { speaker: 'hardee', text: 'I would be content if they stayed where they are, General.' },
      ],
    },
    {
      id: 'stanley1',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'sherman', text: 'Where is Stanley? If he comes down on the left we have the whole lot. Captain Audenried, go and hurry him.', to: '' },
      ],
    },
    {
      id: 'stanley2',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'sherman', text: 'Colonel Poe, go and hurry General Stanley. And find Captain Audenried.', to: '' },
        { speaker: 'howard', text: 'What is keeping him?' },
        { speaker: 'sherman', text: 'He was told to tear up the railroad on the way, and he is a thorough man.' },
      ],
    },
    {
      id: 'stanley3',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'sherman', text: 'George, would you go and fetch Stanley?', to: 'thomas' },
        { speaker: 'howard', text: 'General Sherman. General Thomas is galloping.' },
        { speaker: 'sherman', text: 'So he is. Make a note of the time. Nobody will believe us.', aside: '(In his memoirs he said that it was the only time in the whole campaign.)' },
      ],
    },
    {
      id: 'stanley4',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'stanley', text: 'The Fourth Corps, sir. There is hardly a yard of that railroad left.' },
        { speaker: 'sherman', text: 'Splendid. There is hardly an hour of daylight left, either. Get around their right!' },
      ],
    },
    {
      id: 'right',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'hardee', text: 'Dust, east of the railroad. That is another corps. I had been wondering where they kept it.' },
        { speaker: 'cleburne', text: 'How many is that, sir?' },
        { speaker: 'hardee', text: 'I stopped counting at the third. Get the Tennesseans over there.' },
      ],
    },
    {
      id: 'flag_down',
      trigger: 'afterAction',
      when: (s) => s.objectives[0].capturePoints <= 10,
      lines: [
        { speaker: 'baird', text: 'We are over the works! Bring everybody up!', to: 'gpeste' },
        { speaker: 'cleburne', text: "Turn the Texans around! Vaughan's men, with me, into the gap!", to: '' },
      ],
    },
    {
      id: 'govan_gone',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'c_govan'),
      lines: [
        { speaker: 'gpeste', text: 'We have got Govan, sir, and most of his brigade, and the guns.', to: 'baird' },
        { speaker: 'dgovan', text: 'You came over the wall from three sides, sir. I was only expecting two.', to: 'gpeste', aside: '(He was exchanged within a month, for the Union general George Stoneman.)' },
      ],
    },
    {
      id: 'dusk',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9,
      lines: [
        { speaker: 'hardee', text: 'What time is it?' },
        { speaker: 'cleburne', text: 'Five minutes later than the last time that you asked, sir.' },
        { speaker: 'hardee', text: 'Then the sun is not doing its duty. Hold on, boys. It has to go down eventually.' },
      ],
    },
    {
      id: 'dusk_union',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10,
      lines: [{ speaker: 'sherman', text: 'Twenty minutes of light! If he gets away in the dark I shall have to march after him, and I have walked far enough this summer!' }],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'howard', text: 'They are paying dearly for a railroad that is already cut.' },
        { speaker: 'sherman', text: 'It is not the railroad that I want, Howard. It is the gentlemen sitting on it.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'cleburne', text: 'The line is getting short of men, General.' },
        { speaker: 'hardee', text: 'Then make it look long, as we have done since May.' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because Farragut won at Mobile Bay, no men from the coast can come to Hood, and nobody troubles your wagons: Carlin has his first brigade back from guarding them.',
      unit: { id: 'u_mtaylor', side: 'union', type: 'infantry', name: "Carlin's 1st Brigade (Taylor)", leader: 'Col. Marion Taylor', x: 12, y: 0, hp: 78 },
    },
    confederate: {
      text: "Because Farragut was turned back at Mobile Bay, men can be spared from the coast to hold Atlanta's trenches, and Hood lets Hardee keep one of Lee's brigades: Pettus's Alabamians.",
      unit: { id: 'c_pettus', side: 'confederate', type: 'infantry', name: "Pettus's Alabamians", leader: 'Brig. Gen. Edmund Pettus', x: 13, y: 9, hp: 70, order: { kind: 'defend', x: 13, y: 9, radius: 1, reserveFor: 'angle' } },
    },
  },

  outro: {
    union: [
      { speaker: 'jcdavis', text: 'The corner is off, General. So is the general who was in it.', to: 'sherman' },
      { speaker: 'narrator', text: 'Hardee closed the gap, and slipped away after dark. Sherman could not sleep. About midnight there were explosions, twenty miles to the north. He woke a farmer, and asked what he thought they were.' },
      { speaker: 'narrator', text: 'The farmer had lived there a long time. He said that it sounded just like a battle.' },
      { speaker: 'narrator', text: 'It was Hood, blowing up his ammunition trains, 28 cars of them. In the morning Union troops walked into Atlanta.' },
      { speaker: 'thomas', text: 'Let me see that note again.', to: 'sherman', aside: '(He snapped his fingers, whistled, and almost danced.)' },
      { speaker: 'sherman', text: 'Atlanta is ours, and fairly won. That is a gallop and a dance in two days, George. You want to be careful.' },
    ],
    confederate: [
      { speaker: 'hardee', text: 'It is dark. I have never been so fond of it.' },
      { speaker: 'cleburne', text: 'They will be back in the morning, sir.' },
      { speaker: 'hardee', text: 'We will not be here in the morning. Quietly, now. Tell the men to carry their canteens in their hands.' },
      { speaker: 'narrator', text: 'In the real battle the angle fell about five o\'clock, and Cleburne closed the gap behind it. Hardee did get away in the dark, and so did Hood, but Atlanta was lost. Lincoln, who had expected to be voted out in November, was not.' },
    ],
  },
};
