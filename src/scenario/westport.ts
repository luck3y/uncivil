// The Battle of Westport, October 23, 1864
//
// One tile is roughly 350 yards, and north is up. A unit is a brigade, nearly all of them on horses. Price has an army in front of him and an army behind
// him, and means to beat them one at a time. The Union side wants the crossroads where his wagons are going by; the Confederate side wants Westport.
//
// Left out: Price's five hundred wagons and five thousand cattle, which would cover the southern third of the map. They are going past the crossroads all day.
// Tyler's men, who had joined on the way and mostly had no guns, really were kept with the wagons.
//
// Real: that the Kansas governor thought the invasion was a trick to keep voters from the polls; that Blunt arrested the militia's general, Fishback; that a
// farmer whose horse had been stolen, George Thoman, showed Curtis the way around Shelby's flank; that Pleasonton arrested Brown in the middle of the
// battle; that Wild Bill Hickok scouted for Curtis and Buffalo Bill Cody was a private in the 7th Kansas; that Johnson and McGhee shot each other with
// revolvers in Wornall's Lane; that Price's men set fire to the prairie for its smoke; and that Marmaduke had killed another Confederate general in a duel
// the year before. What they say here is made up.
//
// Main source: Wikipedia's "Battle of Westport" and "Second Battle of Independence", and its articles on the men.
//
// Map legend:  .=prairie  ==road  f=woods  h=hill  ~=Brush Creek and the Big Blue  F=ford  B=bridge  s=stone walls  o=farms  t=Westport
//              *=the two objectives: Westport, and the crossroads

import type { GameState, Scenario, Side } from '../engine/types';
import { WESTPORT_HISTORY } from './westportHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const hold = (x: number, y: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius });
/** Stays near here until turn `untilTurn`, as it did in the real battle, when the computer plays. */
const until = (x: number, y: number, untilTurn: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius, untilTurn });

export const WESTPORT: Scenario = {
  id: 'westport-1864',
  title: 'Westport',
  date: 'October 23, 1864',
  blurb:
    'Sterling Price has ridden across Missouri with the last Confederate army in the West, five hundred wagons and five thousand cows. ' +
    'One Union army is in front of him and another is behind. He will have to beat the first before breakfast is over, and the second before it notices.',
  history: WESTPORT_HISTORY,
  terrainNames: { plain: 'Prairie', river: 'Creek', town: 'Westport', lane: 'Stone wall', house: 'Farm' },
  width: 22,
  height: 15,
  map: [
    '...f...tt=t....f.~....',
    'f....f..t*t..f...~.f..',
    '........t=....f..~....',
    '~~~F~~F~~B~~F~~~~~...f',
    '..fff..f.=.ff.f..~....',
    '.h....hhh=hh....f~....',
    '.....o...=....hh.~..f.',
    '...f.....========F====',
    '.........=o..o.h.~....',
    '.f......s=s.....f~...f',
    '......f..=..f....~.f..',
    '........h=.h...f.~....',
    '..f======*=======F====',
    '...=.f...=.......~f...',
    'f..=.....=...f...~..f.',
  ],
  labels: [
    { text: 'Westport', aka: ['the town'], x: 9, y: 1.65, area: [[7, 0, 10, 2, 't*']] },
    { text: 'Brush Creek', aka: ['the creek'], x: 13.6, y: 2.6, area: [[0, 3, 16, 3, '~FB']] },
    { text: "Wornall's Lane", aka: ['the lane'], x: 9, y: 10.4, area: [[9, 3, 9, 14]] },
    { text: "Wornall's house", aka: ['the house'], x: 11, y: 8.6, area: [[10, 8, 10, 8]] },
    { text: 'Big Blue River', aka: ['the Big Blue'], x: 18, y: 4.5, area: [[17, 0, 17, 14, '~F']] },
    { text: "Byram's Ford", aka: ['the ford'], x: 18.2, y: 7.7, area: [[17, 7, 17, 7]] },
    { text: 'The crossroads', aka: ['the wagons'], x: 7.6, y: 12.7, area: [[9, 12, 9, 12]] },
    { text: 'Hickman Mills road', x: 13, y: 12.7, area: [[10, 12, 21, 12]] },
    { text: 'Kansas', x: 0.8, y: 6.6 },
  ],
  firstSide: 'union',
  turnLimit: 11,
  turnLimitWinner: 'confederate',
  nightfall: 'The last wagon rolls south past the crossroads, and Price goes after it.',
  routThreshold: { union: 0.2, confederate: 0.15 },
  objectives: [
    { id: 'crossroads', name: 'the crossroads', x: 9, y: 12, owner: 'confederate', capturedBy: 'union' },
    { id: 'westport', name: 'Westport', x: 9, y: 1, owner: 'union', capturedBy: 'confederate' },
  ],

  units: [
    // ---- Union: Blunt's division, south of Brush Creek ----
    { id: 'u_jennison', side: 'union', type: 'cavalry', name: "Jennison's Brigade", leader: 'Col. Charles Jennison', x: 7, y: 4, hp: 78, order: until(6, 2, 3, 1) },
    { id: 'u_moonlight', side: 'union', type: 'cavalry', name: "Moonlight's Brigade", leader: 'Col. Thomas Moonlight', x: 3, y: 5, hp: 76, order: until(3, 4, 4, 1) },
    { id: 'u_ford', side: 'union', type: 'cavalry', name: "Ford's Coloradans", leader: 'Col. James Ford', x: 11, y: 4, hp: 78, order: until(11, 2, 3, 1) },
    { id: 'u_mclain', side: 'union', type: 'horse', name: "McLain's Colorado Battery", leader: 'Capt. William McLain', x: 9, y: 4, hp: 76, order: until(9, 2, 3) },
    { id: 'u_dodge', side: 'union', type: 'artillery', name: '9th Wisconsin Battery (Dodge)', leader: 'Capt. James Dodge', x: 6, y: 2, hp: 76, order: until(6, 2, 4) },

    // ---- Union: the Kansas militia, in and around Westport ----
    { id: 'u_dietzler', side: 'union', type: 'infantry', name: "Dietzler's Kansas Militia", leader: 'Maj. Gen. George Dietzler', x: 9, y: 1, hp: 61, order: hold(9, 1) },
    { id: 'u_grant', side: 'union', type: 'infantry', name: "Grant's Topeka Militia", leader: 'Col. Melvin Grant', x: 11, y: 2, hp: 57, order: until(11, 2, 4) },

    // ---- Confederate: Shelby's division, before Westport ----
    { id: 'c_thompson', side: 'confederate', type: 'cavalry', name: 'The Iron Brigade (Thompson)', leader: 'Brig. Gen. M. Jeff Thompson', x: 9, y: 6, hp: 92 },
    { id: 'c_jackman', side: 'confederate', type: 'cavalry', name: "Jackman's Missourians", leader: 'Col. Sidney Jackman', x: 7, y: 6, hp: 82 },
    { id: 'c_slayback', side: 'confederate', type: 'cavalry', name: "Slayback's Missourians", leader: 'Lt. Col. Alonzo Slayback', x: 5, y: 7, hp: 67 },
    { id: 'c_collins', side: 'confederate', type: 'horse', name: "Collins's Battery", leader: 'Capt. Richard Collins', x: 8, y: 7, hp: 80 },

    // ---- Confederate: Fagan's division, on Shelby's right ----
    { id: 'c_slemons', side: 'confederate', type: 'cavalry', name: "Slemons's Arkansans", leader: 'Col. William Slemons', x: 11, y: 6, hp: 75, order: until(11, 8, 7, 2) },
    { id: 'c_dobbin', side: 'confederate', type: 'cavalry', name: "Dobbin's Arkansans", leader: 'Col. Archibald Dobbin', x: 12, y: 7, hp: 73, order: until(13, 8, 7, 2) },
    { id: 'c_mccray', side: 'confederate', type: 'cavalry', name: "McCray's Arkansans", leader: 'Col. Thomas McCray', x: 10, y: 9, hp: 67, order: until(10, 9, 8, 2) },

    // ---- Confederate: Marmaduke's division, at Byram's Ford ----
    { id: 'c_clark', side: 'confederate', type: 'infantry', name: "Clark's Missourians, dismounted", leader: 'Brig. Gen. John B. Clark Jr.', x: 15, y: 7, hp: 80, order: hold(15, 7, 1) },
    { id: 'c_freeman', side: 'confederate', type: 'infantry', name: "Freeman's Missourians, dismounted", leader: 'Col. Thomas Freeman', x: 15, y: 6, hp: 65, order: hold(15, 6, 1) },
    { id: 'c_pratt', side: 'confederate', type: 'artillery', name: "Pratt's Battery", leader: 'Maj. Joseph Pratt', x: 14, y: 8, hp: 80, order: hold(14, 8, 1) },

    // ---- Confederate: with the wagons ----
    { id: 'c_cabell', side: 'confederate', type: 'cavalry', name: "Cabell's Arkansans", leader: 'Brig. Gen. William L. Cabell', x: 15, y: 12, hp: 75, order: hold(15, 12, 1) },
    { id: 'c_tyler', side: 'confederate', type: 'infantry', name: "Tyler's Recruits, mostly unarmed", leader: 'Col. Charles Tyler', x: 9, y: 12, hp: 49, order: hold(9, 12) },
  ],

  reinforcements: [
    {
      turn: 2,
      side: 'union',
      units: [
        { id: 'u_phillips', side: 'union', type: 'cavalry', name: "Pleasonton's 1st Brigade (Philips)", leader: 'Col. John F. Philips', x: 21, y: 7, hp: 76 },
        { id: 'u_winslow', side: 'union', type: 'cavalry', name: "Pleasonton's 4th Brigade (Winslow)", leader: 'Col. Edward Winslow', x: 21, y: 6, hp: 80 },
        { id: 'u_thurber', side: 'union', type: 'horse', name: "Thurber's Missouri Guns", leader: 'Capt. Charles Thurber', x: 21, y: 8, hp: 74 },
      ],
    },
    {
      turn: 3,
      side: 'union',
      from: 'north',
      units: [
        { id: 'u_blair', side: 'union', type: 'infantry', name: "Blair's Brigade", leader: 'Col. Charles Blair', x: 9, y: 0, hp: 74 },
      ],
    },
    {
      turn: 4,
      side: 'union',
      units: [
        { id: 'u_sanborn', side: 'union', type: 'cavalry', name: "Pleasonton's 3rd Brigade (Sanborn)", leader: 'Brig. Gen. John Sanborn', x: 21, y: 7, hp: 74 },
      ],
    },
    {
      turn: 5,
      side: 'union',
      units: [
        { id: 'u_mcneil', side: 'union', type: 'cavalry', name: "Pleasonton's 2nd Brigade (McNeil)", leader: 'Brig. Gen. John McNeil', x: 21, y: 12, hp: 74 },
      ],
    },
  ],

  characters: [
    { id: 'curtis', name: 'Samuel R. Curtis', title: 'Maj. Gen., Army of the Border', side: 'union', units: ['u_dietzler', 'u_grant', 'u_blair', 'u_dodge'] },
    { id: 'blunt', name: 'James G. Blunt', title: 'Maj. Gen., 1st Division, Army of the Border', side: 'union', units: ['u_moonlight', 'u_ford', 'u_mclain'] },
    { id: 'jennison', name: 'Charles Jennison', title: 'Col., 1st Brigade, "Doc"', side: 'union', units: ['u_jennison'] },
    { id: 'pleasonton', name: 'Alfred Pleasonton', title: 'Maj. Gen., cavalry, from the east', side: 'union', units: ['u_phillips', 'u_winslow', 'u_thurber', 'u_sanborn', 'u_mcneil'] },
    { id: 'price', name: 'Sterling Price', title: 'Maj. Gen., Army of Missouri', side: 'confederate', units: ['c_tyler'], at: { x: 9, y: 13 } },
    { id: 'shelby', name: 'Jo Shelby', title: 'Brig. Gen., cavalry division', side: 'confederate', units: ['c_thompson', 'c_jackman', 'c_slayback', 'c_collins'] },
    { id: 'marmaduke', name: 'John S. Marmaduke', title: 'Brig. Gen., cavalry division', side: 'confederate', units: ['c_clark', 'c_freeman', 'c_pratt'] },
    { id: 'fagan', name: 'James F. Fagan', title: 'Maj. Gen., cavalry division', side: 'confederate', units: ['c_slemons', 'c_dobbin', 'c_mccray', 'c_cabell'] },
    { id: 'narrator', name: 'October 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command everybody, which nobody did on the day. Curtis has Blunt's cavalry on Brush Creek, and a town full of Kansas farmers who were told to bring a gun and be home by the election.",
      "Price's wagons are going south past the crossroads. Take it, and he has nothing to eat and nothing to sell.",
      "Pleasonton's cavalry comes to Byram's Ford, behind Price, from turn 2. Blair's brigade comes to Westport on turn 3.",
      'McNeil comes by the southern ford on turn 5. It is the shortest way to the wagons.',
      'Shelby will come straight at you first. Do not let him into Westport.',
      'VICTORY: Capture the crossroads, or break the Confederate army (reduce it below 15% strength).',
      'DEFEAT: The Confederates capture Westport, the wagons get away (the end of turn 11), or your army falls below 20% strength once all of it has come.',
    ],
    confederate: [
      'You command the Army of Missouri: 8,500 horsemen, not all of them armed, and more cattle than anyone has counted.',
      'There is one army in front of you, at Westport, and another behind you, at the Big Blue. Beat the first one before the second one is over the river.',
      "Shelby and Fagan face Westport. Marmaduke holds Byram's Ford, and Cabell the southern ford.",
      'The wagons need until the end of turn 11 to get past the crossroads. You may take Westport, or you may simply last.',
      'Pleasonton comes to the ford from turn 2, and to the southern one on turn 5.',
      'VICTORY: Capture Westport, hold the crossroads until the wagons are gone (the end of turn 11), or break the Union army (reduce it below 20% strength, once all of it has come).',
      'DEFEAT: The Union captures the crossroads, or your army falls below 15% strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Sunday morning, with ice on the creek. The governor of Kansas has thought for a month that there was no invasion, only a trick to keep his voters away from home. This morning he can see it from the roof of the hotel.' },
        { speaker: 'curtis', text: 'Is the militia ready, General?', to: 'blunt' },
        { speaker: 'blunt', text: 'Yes, sir. I had to arrest their general first. He would not take orders.' },
        { speaker: 'curtis', text: 'And whose orders are they taking now?' },
        { speaker: 'blunt', text: 'His. You let him out again.' },
      ],
    },
    {
      id: 'price_morning',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'price', text: 'There is an army in front of us, and another behind us. What would you do, General?', to: 'shelby' },
        { speaker: 'shelby', text: 'Whip the one in front, turn around, and whip the other one.' },
        { speaker: 'price', text: 'And the cattle?' },
        { speaker: 'shelby', text: 'I had not planned to whip the cattle, sir.' },
      ],
    },
    {
      id: 'the_farmer',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && !!unit(s, 'u_dodge'),
      lines: [
        { speaker: 'curtis', text: 'There is a farmer here who knows a gully that comes out behind Shelby. Why are you helping us, sir? For the Union?' },
        { speaker: 'narrator', text: 'Mr. George Thoman explains that it is for a horse. They took his horse.', aside: '(He is real, and so was the horse.)' },
        { speaker: 'curtis', text: 'Then forward, for the horse!' },
      ],
    },
    {
      id: 'arrest',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'pleasonton', text: 'Who commands here, and why is he not in the river?' },
        { speaker: 'narrator', text: 'It was General Brown. Pleasonton arrested him on the spot, and his colonel, Philips, led the brigade into the river instead.' },
        { speaker: 'pleasonton', text: 'Does anybody else wish to be arrested? No? Then you will find that the water is lovely.' },
      ],
    },
    {
      id: 'ford_seen',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2 && !!unit(s, 'c_clark'),
      lines: [
        { speaker: 'marmaduke', text: 'Pleasonton is at the ford, with three times my number. I shall demand satisfaction.' },
        { speaker: 'fagan', text: 'Please do not. The last general that you got satisfaction from was one of ours.', aside: '(General Walker, in September 1863.)' },
      ],
    },
    {
      id: 'jayhawkers',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4 && !!unit(s, 'u_jennison'),
      lines: [
        { speaker: 'blunt', text: 'Colonel, whose horses are those?', to: 'jennison' },
        { speaker: 'jennison', text: 'The Union\'s, sir. They have just enlisted.' },
        { speaker: 'blunt', text: 'And the piano?' },
        { speaker: 'jennison', text: 'It had Southern sympathies.', aside: '(He was thrown out of the army for it in 1865. The piano is a guess.)' },
      ],
    },
    {
      id: 'famous_men',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'curtis', text: 'I have a scout here who has come through the enemy lines, with hair down to his shoulders. He says that his name is Wild Bill.' },
        { speaker: 'pleasonton', text: 'I have a private called Buffalo Bill.' },
        { speaker: 'curtis', text: 'Have we nobody called William?', aside: '(Hickok and Cody. Both were really with this army.)' },
      ],
    },
    {
      id: 'lane_duel',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'fagan', text: "McGhee has charged a battery, straight up Wornall's Lane, and a Kansas captain has charged McGhee!" },
        { speaker: 'shelby', text: 'Who won?' },
        { speaker: 'fagan', text: 'They shot each other, General. Both are doing well.' },
      ],
    },
    {
      id: 'smoke',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9,
      lines: [
        { speaker: 'shelby', text: 'Set fire to the grass! Let them come through that!' },
        { speaker: 'price', text: 'Which way is the wind, Shelby?' },
        { speaker: 'shelby', text: 'We shall know in a minute, sir.' },
      ],
    },
    {
      id: 'westport_shaken',
      trigger: 'afterAction',
      when: (s) => s.objectives[1].capturePoints <= 10,
      lines: [
        { speaker: 'curtis', text: 'They are in the streets! Where is the militia?' },
        { speaker: 'blunt', text: 'Voting with its feet, General!' },
      ],
    },
    {
      id: 'crossroads_shaken',
      trigger: 'afterAction',
      when: (s) => s.objectives[0].capturePoints <= 10,
      lines: [
        { speaker: 'price', text: 'They are among the wagons! Shelby! Shelby!' },
        { speaker: 'shelby', text: 'Coming, General! Keep behind a cow!' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'price', text: 'Can you hold them, Shelby, until the train is away?' },
        { speaker: 'shelby', text: 'I can hold one of them, General. You have brought me two.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because Sheridan won at Cedar Creek, the governor believes in winning again, and has let more of his militia over the state line: Fishback's Kansans are behind Brush Creek.",
      unit: { id: 'u_fishback', side: 'union', type: 'infantry', name: "Fishback's Kansas Militia", leader: 'Brig. Gen. William Fishback', x: 7, y: 2, hp: 60 },
    },
    confederate: {
      text: "Because Early won at Cedar Creek, recruits have been coming in all along the road, and some have brought guns: Hunter's Missourians are with Shelby.",
      unit: { id: 'c_dhunter', side: 'confederate', type: 'cavalry', name: "Hunter's Missourians", leader: 'Col. DeWitt Hunter', x: 6, y: 8, hp: 60 },
    },
  },

  outro: {
    union: [
      { speaker: 'curtis', text: 'I shall write to General Halleck that the victory was most decisive.' },
      { speaker: 'pleasonton', text: 'Will you mention who came over the river?' },
      { speaker: 'curtis', text: 'I shall mention the river.' },
      { speaker: 'narrator', text: 'People have called it the Gettysburg of the West. Price got away with his wagons, was beaten again two days later at Mine Creek, and came home to Arkansas with less than half of his army. There were no more campaigns in Missouri. Mr. Thoman did not get a new horse from anybody that we know of.' },
    ],
    confederate: [
      { speaker: 'shelby', text: 'We have whipped the one in front, General.' },
      { speaker: 'price', text: 'And the one behind?' },
      { speaker: 'shelby', text: 'It has stopped to look at the cows.' },
      { speaker: 'narrator', text: 'In the real battle Shelby nearly got into Westport, ran out of ammunition, and was caught between the two armies. He never surrendered. In 1865 he rode to Mexico with his men, and offered them to the emperor.' },
    ],
  },
};
