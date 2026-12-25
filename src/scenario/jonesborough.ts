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
    "The Union Maj. Gen. William T. Sherman has taken his army around Atlanta to cut the last railroad into it. The Confederate Lt. Gen. William Hardee is in the way at Jonesborough with one corps, strung out so thin that the men can hardly touch hands. " +
    'If he holds until dark, the Confederate army in Atlanta gets away. At one corner of his line, the enemy can come from two sides.',
  history: JONESBOROUGH_HISTORY,
  terrainNames: { river: 'Flint River', mud: 'Swamp', wire: 'Sharpened stakes', lane: 'Trenches', town: 'Jonesborough', rail: 'Macon & Western Railroad' },
  width: 22,
  height: 15,
  map: [
    'f.~..f..f....f=#..f..f',
    '..~.f...o..f..=#f....f',
    '.~~...f...f...=#..f.f.',
    '~~...f.f...f.f=#.f...f',
    '.~.f.....f..f.=#f.f.f.',
    '.~~...f...f.o.=#...f..',
    'f.~.....fh..xx=#xxf.f.',
    '.~~.f.....x.ss=#s.....',
    '.~...h.fu..*..=#.ss..f',
    '.~~..h..u.hs..=#..os..',
    '..~..fsu...sf.=#......',
    '.~~...s.f..s..=#t...f.',
    '.~..f.s....s..t#t.....',
    '=B====s====s==t#===...',
    '~~.....f...s.==#..=f..',
  ],
  labels: [
    { text: 'The angle', aka: ['the angle', 'the corner'], x: 10.6, y: 9.2, area: [[11, 8, 11, 8]] },
    { text: 'Jonesborough', aka: ['the town'], x: 17.4, y: 11.4, area: [[14, 11, 16, 13, 't']] },
    { text: 'Macon & Western Railroad', aka: ['the railroad'], x: 17.8, y: 9.9, area: [[15, 0, 15, 14, '#']] },
    { text: 'Flint River', aka: ['the river'], x: 1.6, y: 14.6, area: [[0, 0, 2, 14, '~B']] },
    { text: 'To Atlanta', x: 13.2, y: 0.4, area: [[14, 0, 14, 6]] },
    { text: "Logan's works", x: 3.9, y: 12.2, area: [[5, 9, 6, 13]] },
    { text: 'To Lovejoy\'s Station', x: 19.6, y: 14.2, area: [[18, 13, 18, 14]] },
  ],
  firstSide: 'union',
  turnLimit: 10,
  turnLimitWinner: 'confederate',
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.35, confederate: 0.25 },
  objectives: [{ id: 'angle', name: 'the angle', x: 11, y: 8, owner: 'confederate', capturedBy: 'union' }],
  nightfall: 'It is too dark to see the sights of a rifle, and General Hardee still holds his line.',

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
    { id: 'u_walcutt', side: 'union', type: 'infantry', name: "Walcutt's Brigade", leader: 'Brig. Gen. Charles Walcutt', x: 6, y: 13, hp: 69, order: until(6, 13, 8) },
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
    { id: 'c_hrjackson', side: 'confederate', type: 'infantry', name: "Jackson's Georgians", leader: 'Brig. Gen. Henry R. Jackson', x: 11, y: 13, hp: 76, order: hold(11, 13, 1) },
    { id: 'c_finley', side: 'confederate', type: 'infantry', name: "Finley's Floridians", leader: 'Lt. Col. Daniel Kenan', x: 11, y: 14, hp: 63, order: hold(11, 14, 1) },
    { id: 'c_hoxton', side: 'confederate', type: 'artillery', name: "Hoxton's Guns", leader: 'Maj. Llewelyn Hoxton', x: 12, y: 12, hp: 79, order: hold(12, 12, 1) },
    { id: 'c_vaughan', side: 'confederate', type: 'infantry', name: "Vaughan's Tennesseans (Magevney)", leader: 'Col. Michael Magevney', x: 13, y: 11, hp: 82, order: { kind: 'defend', x: 13, y: 10, radius: 1, reserveFor: 'angle' } },
    { id: 'c_maney', side: 'confederate', type: 'infantry', name: "Maney's Tennesseans (Porter)", leader: 'Col. George C. Porter', x: 13, y: 13, hp: 79, order: hold(17, 8, 1) },
    { id: 'c_carter', side: 'confederate', type: 'infantry', name: "Wright's Tennesseans (Carter)", leader: 'Brig. Gen. John C. Carter', x: 13, y: 14, hp: 79, order: hold(18, 8, 1) },
    { id: 'c_strahl', side: 'confederate', type: 'infantry', name: "Strahl's Tennesseans (Tillman)", leader: 'Col. James Tillman', x: 12, y: 14, hp: 79, order: hold(19, 9, 1) },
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
        { id: 'u_opdycke', side: 'union', type: 'infantry', name: "Newton's 1st Brigade (Opdycke)", leader: 'Col. Emerson Opdycke', x: 21, y: 0, hp: 62 },
        { id: 'u_wagner', side: 'union', type: 'infantry', name: "Wagner's Brigade", leader: 'Brig. Gen. George Wagner', x: 21, y: 1, hp: 62 },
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
      "You are Maj. Gen. William T. Sherman, and your army stands before Jonesborough, Georgia. The railroad to Atlanta is cut already. What is left to do is to catch the men who were guarding it.",
      "Lt. Gen. William Hardee's line faces you, down the middle of the map, and turns a corner at the angle. Brig. Gen. Jefferson C. Davis's corps is in front of that corner, and can come at it from two sides at once.",
      "Maj. Gen. John Logan holds the trenches at the bottom left. Brig. Gen. Absalom Baird's other brigades come up behind Davis on turn 3. Maj. Gen. David Stanley's corps is on its way down the railroad, from the top of the map, and should be here on turns 5 and 6. It has been told to hurry.",
      'The enemy is in trenches everywhere but at the angle, where your cannon have spoiled them. Fire your cannon first, and then attack.',
      'VICTORY: If you capture the angle, or if you reduce the Confederate army below 25% of its strength, then you have won.',
      'DEFEAT: If you fail to win before it gets dark (the end of turn 10), or if your army falls below 35% of its strength, then you will lose.',
    ],
    confederate: [
      'You are Lt. Gen. William Hardee, and you command one corps at Jonesborough, Georgia. Yesterday there were two, and they were not enough. In front of you are five Union corps, though not all of them know the way.',
      'Gen. John Bell Hood is leaving Atlanta with the rest of the army tonight. If your line breaks, Maj. Gen. William T. Sherman will be on his road before he is.',
      "Brig. Gen. Daniel Govan holds the angle, in the middle of the map, with his Arkansans and two batteries, and the Orphan Brigade of Kentucky is beside him. Vaughan's brigade is your reserve: keep it close.",
      "Another Union corps will come down the railroad, from the top of the map, from turn 5 on. You have three Tennessee brigades to put in its way, to the right of the tracks.",
      'VICTORY: If you still hold the angle when it gets dark (the end of turn 10), or if you reduce the Union army below 35% of its strength, then you have won.',
      'DEFEAT: If the Union captures the angle, or if your army falls below 25% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is four in the afternoon at Jonesborough, south of Atlanta. Behind the Union lines, thousands of men are heating rails over fires and tying them around trees. It is the best day that they have had in weeks.' },
        { speaker: 'thomas', text: 'What are you doing, my man?', to: '', aside: '(To a soldier roasting corn.)' },
        { speaker: 'narrator', text: '"Why, General, I am laying in a supply of provisions."' },
        { speaker: 'thomas', text: "That is right, my man, but don't waste your provisions.", aside: '("There goes the old man," said the soldier, "economizing as usual.")' },
        { speaker: 'sherman', text: 'General Davis, there is a corner in the Confederate line, called the angle. I should like you to capture it before supper.', to: 'jcdavis' },
      ],
    },
    {
      id: 'hood',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'hood', text: 'General Hardee, I ordered you to go at the enemy with bayonets fixed.', to: 'hardee' },
        { speaker: 'hardee', text: 'We did, General Hood. That was yesterday. Then you sent for half of my army, and today the enemy is going at me.' },
        { speaker: 'cleburne', text: 'My men are standing six feet apart, General Hardee. They can pass a canteen along, if everybody leans.', to: 'hardee' },
      ],
    },
    {
      id: 'davis_name',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2,
      lines: [
        { speaker: 'dgovan', text: 'We have a Yankee prisoner, General Cleburne. He says that he was sent here by Jeff Davis.', to: 'cleburne' },
        { speaker: 'cleburne', text: 'So was I. He is our President.' },
        { speaker: 'dgovan', text: 'I told him that. He says that his is a Union general who is also called Jefferson Davis, and that his is winning.' },
      ],
    },
    {
      id: 'baird',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'jcdavis', text: 'The first attack is stuck in the bushes, General Baird. Send Colonel Este\'s brigade straight at the angle.', to: 'baird' },
        { speaker: 'baird', text: 'General Sherman has been saying that my division does not like to attack, Colonel Este.', to: 'gpeste' },
        { speaker: 'gpeste', text: 'Did he say it to you, General Baird?' },
        { speaker: 'baird', text: 'He said it to everybody else. I am coming with you to the angle, and I am bringing the horse.' },
      ],
    },
    {
      id: 'orphans',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3 && !!unit(s, 'c_lewis'),
      lines: [
        { speaker: 'jhlewis', text: 'Kentucky is behind the Yankee lines, General Hardee, and has been for three years. My boys have to go through that army to get home.', to: 'hardee' },
        { speaker: 'hardee', text: 'I would be content if they stayed in their trenches today, General Lewis.' },
      ],
    },
    {
      id: 'stanley1',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'sherman', text: 'Where is General Stanley? If his corps comes down the railroad, we can catch all of the Confederates. Captain Audenried, go and hurry him.', to: '' },
      ],
    },
    {
      id: 'stanley2',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'sherman', text: 'Colonel Poe, go and hurry General Stanley. And find Captain Audenried.', to: '' },
        { speaker: 'howard', text: 'What is keeping General Stanley?' },
        { speaker: 'sherman', text: 'He was told to tear up the railroad on the way, and he is a thorough man.' },
      ],
    },
    {
      id: 'stanley3',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'sherman', text: 'General Thomas, would you go and fetch General Stanley yourself?', to: 'thomas' },
        { speaker: 'howard', text: 'General Sherman, look. General Thomas is galloping.' },
        { speaker: 'sherman', text: 'So he is. Make a note of the time. Nobody will believe us.', aside: '(In his memoirs General Sherman said that it was the only time in the whole campaign.)' },
      ],
    },
    {
      id: 'stanley4',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 6,
      lines: [
        { speaker: 'stanley', text: 'My corps is here, General Sherman. There is hardly a yard of that railroad left behind us.' },
        { speaker: 'sherman', text: 'Splendid. There is hardly an hour of daylight left, either. Get around the end of their line, east of the railroad!' },
      ],
    },
    {
      id: 'right',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'hardee', text: 'There is dust up the railroad, to the north. That is another Yankee corps. I had been wondering where they kept it.' },
        { speaker: 'cleburne', text: 'How many corps is that, General Hardee?' },
        { speaker: 'hardee', text: 'I stopped counting at the third. Send the Tennessee brigades to stop it, General Cleburne.' },
      ],
    },
    {
      id: 'flag_down',
      trigger: 'afterAction',
      when: (s) => s.objectives[0].capturePoints <= 10,
      lines: [
        { speaker: 'baird', text: 'We are over the wall, and capturing the angle! Bring everybody up, Colonel Este!', to: 'gpeste' },
        { speaker: 'cleburne', text: "The Yankees are capturing the angle! Turn the Texans around! Vaughan's men, come with me and throw them out!", to: '' },
      ],
    },
    {
      id: 'govan_gone',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'c_govan'),
      lines: [
        { speaker: 'gpeste', text: 'We have captured General Govan, General Baird, and most of his brigade.', to: 'baird' },
        { speaker: 'dgovan', text: 'You came at us from three sides, Colonel Este. I was only expecting two.', to: 'gpeste', aside: '(In the real battle General Govan was captured here. He was exchanged within a month, for the Union general George Stoneman.)' },
      ],
    },
    {
      id: 'dusk',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9,
      lines: [
        { speaker: 'hardee', text: 'What time is it, General Cleburne?' },
        { speaker: 'cleburne', text: 'It is five minutes later than the last time that you asked, General Hardee.' },
        { speaker: 'hardee', text: 'Then the sun is not doing its duty. Hold the angle until dark, boys. The sun has to go down eventually.' },
      ],
    },
    {
      id: 'dusk_union',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10,
      lines: [{ speaker: 'sherman', text: 'There are twenty minutes of daylight left to capture that angle! If General Hardee gets away in the dark I shall have to march after him, and I have walked far enough this summer!' }],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'howard', text: 'Our men are paying dearly for a railroad that is already cut, General Sherman.' },
        { speaker: 'sherman', text: 'It is not the railroad that I want, General Howard. It is the gentlemen sitting on it.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'cleburne', text: 'Our line is getting short of men, General Hardee.' },
        { speaker: 'hardee', text: 'Then make it look long, as we have done since May.' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because Admiral Farragut won at Mobile Bay, no men from the coast can come to General Hood, and nobody troubles your wagons: General William Carlin has a brigade back from guarding them.',
      unit: { id: 'u_mtaylor', side: 'union', type: 'infantry', name: "Carlin's 1st Brigade (Taylor)", leader: 'Col. Marion Taylor', x: 12, y: 0, hp: 78 },
    },
    confederate: {
      text: "Because Admiral Farragut was turned back at Mobile Bay, men can be spared from the coast to hold Atlanta's trenches, and General Hood lets General Hardee keep one more brigade: General Edmund Pettus's Alabamians.",
      unit: { id: 'c_pettus', side: 'confederate', type: 'infantry', name: "Pettus's Alabamians", leader: 'Brig. Gen. Edmund Pettus', x: 13, y: 9, hp: 70, order: { kind: 'defend', x: 13, y: 9, radius: 1, reserveFor: 'angle' } },
    },
  },

  outro: {
    union: [
      { speaker: 'jcdavis', text: 'The Confederate line is broken, General Sherman, corner and all.', to: 'sherman' },
      { speaker: 'narrator', text: 'It ended like this in the real battle too. General Hardee slipped away after dark. General Sherman could not sleep. About midnight there were explosions, twenty miles to the north. He woke a farmer, and asked what he thought they were.' },
      { speaker: 'narrator', text: 'The farmer had lived there a long time. He said that it sounded just like a battle.' },
      { speaker: 'narrator', text: 'It was General Hood, blowing up his ammunition trains in Atlanta, 28 cars of them. In the morning Union troops walked into the city.' },
      { speaker: 'thomas', text: 'Let me see that note from Atlanta again, General Sherman.', to: 'sherman', aside: '(When he read it, General Thomas snapped his fingers, whistled, and almost danced.)' },
      { speaker: 'sherman', text: 'Atlanta is ours, and fairly won. That is a gallop and a dance in two days, General Thomas. You want to be careful.' },
    ],
    confederate: [
      { speaker: 'hardee', text: 'It is dark. I have never been so fond of it.' },
      { speaker: 'cleburne', text: 'The Yankees will be back in the morning, General Hardee.' },
      { speaker: 'hardee', text: 'We will not be here in the morning. We are leaving, quietly. Tell the men to carry their canteens in their hands.' },
      { speaker: 'narrator', text: 'In the real battle the Union captured the angle about five o\'clock, and General Cleburne closed the gap behind it. General Hardee did get away in the dark, and so did General Hood, but Atlanta was lost. President Lincoln, who had expected to be voted out in November, was not.' },
    ],
  },
};
