// The assault on Petersburg, June 15, 1864: the night when the city was open
//
// One tile is roughly a quarter of a mile, and north is up. A turn is an hour, from one in the afternoon to midnight. A Union unit is a
// brigade; a Confederate one is mostly a regiment, and is spread out. The line had been built for twenty-five thousand men. There were about 2,200 in it.
//
// The guns are the two halves of the clock: Smith's artillery horses were sent to water all at once, so his guns come late; Hoke's division comes
// late too, on the other side. In the real battle Smith took more than a mile of the line at seven, and stopped. Here he need not.
//
// Not here: the fight at Baylor's farm in the morning, where Hinks's men took their first gun; the three days that followed, in which more and more men
// attacked more and more trenches, and Chamberlain was thought to be dying.
//
// Real: the horses; that infantrymen in the trench stood ten feet apart; that Hancock's orders did not tell him about an attack, and that he let Smith
// decide; that Beauregard emptied the line at Bermuda Hundred on his own authority, and wrote afterward that the city was at Smith's mercy; that Grant
// believed all his life that it could have been taken; that Wise had been governor when John Brown was hanged; that Hinks spelled his name Hincks
// before and after the war. What they say here is made up.
//
// Main sources: Wikipedia's "Second Battle of Petersburg", and its articles on Smith, Hincks, Beauregard and Wise.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=creek  w=river  B=bridge  F=ford  W=the Dimmock Line  o=house  t=Petersburg  *=the courthouse

import type { GameState, Scenario, Side } from '../engine/types';
import { PETERSBURG_HISTORY } from './petersburgHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const hold = (x: number, y: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius });
/** Stays in the line until turn `untilTurn`, when the computer plays; then goes where it is needed. */
const until = (x: number, y: number, untilTurn: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius, untilTurn });

export const PETERSBURG: Scenario = {
  id: 'petersburg-1864',
  title: 'Petersburg',
  date: 'June 15, 1864',
  blurb:
    'General Grant has slipped away from General Lee and crossed the James River. In front of him is the city of Petersburg, where the railroads to Richmond meet, and in its ten miles of trenches is almost nobody. ' +
    'The Union general William Smith has until midnight to walk in. General Beauregard has until midnight to find somebody to stop him.',
  history: PETERSBURG_HISTORY,
  terrainNames: { river: "Harrison's Creek", water: 'Appomattox River', fort: 'Dimmock Line', town: 'Petersburg', objective: 'The courthouse', rail: 'Railroad', house: 'House' },
  width: 22,
  height: 15,
  map: [
    'wwwwwwwwwwwwwwwwwwwwww',
    'wwwwww..~.....W......f',
    '########B######W######',
    'tt.=..f..~f....W.f....',
    'ttt=..h..F....W..f....',
    'tt*=....~..o..W.....f.',
    'ttt=====B=====W=======',
    'tt#.=...~.....W...f.o.',
    '..#.=.hF...f..W....h..',
    '..##=.f~.f.f.W...ff...',
    '...#===B=====W========',
    '...##.~......W........',
    '...f##.......Wf...o.f.',
    '.....#....f.W.........',
    '.f...#######W#########',
  ],
  labels: [
    { text: 'Petersburg', aka: ['the city', 'the courthouse'], x: 0.8, y: 7.7, area: [[0, 3, 2, 7, 't*']] },
    { text: 'Appomattox River', aka: ['the river'], x: 11.5, y: 0.3, area: [[0, 0, 21, 1, 'w']] },
    { text: "Harrison's Creek", aka: ['the creek'], x: 7.4, y: 6.7, area: [[6, 1, 9, 11, '~BF']] },
    { text: 'Battery 5', x: 16.6, y: 3.6, area: [[15, 2, 15, 3]] },
    { text: 'The Dimmock Line', aka: ['the line', 'the trenches'], x: 13.6, y: 8.5, area: [[12, 1, 15, 14, 'W']] },
    { text: 'Railroad from Richmond', x: 2, y: 1.6, area: [[0, 2, 3, 2, '#']] },
    { text: 'City Point Railroad', x: 19, y: 1.6, area: [[9, 2, 21, 2]] },
    { text: 'Jordan Point Road', x: 18.5, y: 5.6, area: [[9, 6, 21, 6]] },
    { text: 'Norfolk Railroad', x: 17, y: 13.6, area: [[5, 14, 21, 14]] },
  ],
  firstSide: 'union',
  turnLimit: 12,
  turnLimitWinner: 'confederate',
  nights: [8, 9, 10, 11, 12],
  nightfall: "Midnight. The road into Petersburg is full of Hoke's division.",
  noRoutWhileWaiting: ['confederate'],
  routThreshold: { union: 0.2, confederate: 0.2 },
  objectives: [{ id: 'courthouse', name: 'the courthouse', x: 2, y: 5, owner: 'confederate', capturedBy: 'union' }],

  units: [
    // ---- Union: Smith's Eighteenth Corps, in front of the line ----
    { id: 'u_marston', side: 'union', type: 'infantry', name: "Brooks's 1st Brigade (Marston)", leader: 'Brig. Gen. Gilman Marston', x: 19, y: 1 },
    { id: 'u_burnham', side: 'union', type: 'infantry', name: "Brooks's 2nd Brigade (Burnham)", leader: 'Brig. Gen. Hiram Burnham', x: 19, y: 3 },
    { id: 'u_henry', side: 'union', type: 'infantry', name: "Brooks's 3rd Brigade (Henry)", leader: 'Col. Guy Henry', x: 20, y: 4 },
    { id: 'u_stannard', side: 'union', type: 'infantry', name: "Martindale's 1st Brigade (Stannard)", leader: 'Brig. Gen. George Stannard', x: 20, y: 2 },
    { id: 'u_stedman', side: 'union', type: 'infantry', name: "Martindale's 2nd Brigade (Stedman)", leader: 'Col. Griffin Stedman', x: 21, y: 4 },

    // ---- Union: Hinks's division, United States Colored Troops ----
    { id: 'u_duncan', side: 'union', type: 'infantry', name: "Hinks's 2nd Brigade, U.S.C.T. (Duncan)", leader: 'Col. Samuel Duncan', x: 20, y: 6 },
    { id: 'u_holman', side: 'union', type: 'infantry', name: "Hinks's 1st Brigade, U.S.C.T. (Holman)", leader: 'Col. John Holman', x: 20, y: 8 },

    // ---- Union: Kautz's cavalry, far off on the left ----
    { id: 'u_mix', side: 'union', type: 'cavalry', name: "Kautz's 1st Brigade (Mix)", leader: 'Col. Simon Mix', x: 20, y: 13 },
    { id: 'u_spear', side: 'union', type: 'cavalry', name: "Kautz's 2nd Brigade (Spear)", leader: 'Col. Samuel Spear', x: 20, y: 14 },

    // ---- Confederate: Wise's brigade and whatever else there was, along miles of trench ----
    { id: 'c_26va', side: 'confederate', type: 'infantry', name: '26th Virginia', leader: 'Capt. N. B. Street', x: 14, y: 1, hp: 65, under: 'a single regiment', order: until(14, 1, 8) },
    { id: 'c_sturdivant', side: 'confederate', type: 'artillery', name: 'Battery 5 (Sturdivant)', leader: 'Capt. Nathaniel Sturdivant', x: 15, y: 3, order: hold(15, 3) },
    { id: 'c_64ga', side: 'confederate', type: 'infantry', name: '64th Georgia', leader: 'Col. John W. Evans', x: 14, y: 4, hp: 65, under: 'a single regiment', order: until(14, 4, 8) },
    { id: 'c_46va', side: 'confederate', type: 'infantry', name: '46th Virginia', leader: 'Col. Randolph Harrison', x: 14, y: 6, hp: 70, under: 'a single regiment', order: until(14, 6, 8) },
    { id: 'c_martin', side: 'confederate', type: 'artillery', name: "Martin's Battery", leader: 'Capt. S. Taylor Martin', x: 14, y: 7, order: until(14, 7, 8) },
    { id: 'c_34va', side: 'confederate', type: 'infantry', name: '34th Virginia', leader: 'Col. J. Thomas Goode', x: 14, y: 8, hp: 70, under: 'a single regiment', order: until(14, 8, 8) },
    { id: 'c_23sc', side: 'confederate', type: 'infantry', name: '23rd South Carolina', leader: 'Col. Henry Benbow', x: 13, y: 10, hp: 65, under: 'a single regiment', order: until(13, 10, 8) },
    { id: 'c_dearing', side: 'confederate', type: 'cavalry', name: "Dearing's Cavalry", leader: 'Brig. Gen. James Dearing', x: 13, y: 12, order: until(13, 12, 7) },
    { id: 'c_graham', side: 'confederate', type: 'horse', name: "Graham's Petersburg Battery", leader: 'Capt. Edward Graham', x: 12, y: 14, hp: 60, order: until(12, 14, 7) },

    // ---- Confederate: everybody who could stand up, in the city ----
    { id: 'c_archer', side: 'confederate', type: 'infantry', name: "Archer's Militia", leader: 'Maj. Fletcher Archer', x: 4, y: 6, hp: 50, under: 'old men and boys', order: hold(3, 5, 1) },
    { id: 'c_hospital', side: 'confederate', type: 'infantry', name: 'Men from the Hospitals', leader: 'whoever was least ill', x: 3, y: 5, hp: 40, under: 'sick and wounded men out of the hospitals', order: hold(3, 5, 1) },
    // ---- both armies: the ambulances ----
    { id: 'u_ambulance', side: 'union', type: 'ambulance', name: 'Eighteenth Corps Ambulances', leader: 'Surgeons of the corps', x: 21, y: 5, order: { kind: 'hold', radius: 2 } },
    { id: 'c_ambulance', side: 'confederate', type: 'ambulance', name: 'Hospitals of Petersburg', leader: 'Surg. John Claiborne', x: 4, y: 5, order: { kind: 'hold', radius: 2 } },
  ],

  reinforcements: [
    {
      turn: 4,
      side: 'union',
      units: [
        { id: 'u_follett', side: 'union', type: 'artillery', name: 'Eighteenth Corps Guns', leader: 'Capt. Frederick Follett', x: 21, y: 2 },
        { id: 'u_james', side: 'union', type: 'artillery', name: "Hinks's Guns", leader: 'Capt. James Angel', x: 21, y: 6 },
      ],
    },
    {
      turn: 7,
      side: 'union',
      units: [
        { id: 'u_egan', side: 'union', type: 'infantry', name: "Birney's 1st Brigade (Egan)", leader: 'Col. Thomas Egan', x: 21, y: 6 },
        { id: 'u_mott', side: 'union', type: 'infantry', name: "Birney's 3rd Brigade (Mott)", leader: 'Brig. Gen. Gershom Mott', x: 21, y: 10 },
      ],
    },
    {
      turn: 6,
      side: 'confederate',
      from: 'west', // by train
      units: [
        { id: 'c_hagood', side: 'confederate', type: 'infantry', name: "Hagood's South Carolinians", leader: 'Brig. Gen. Johnson Hagood', x: 3, y: 3 },
      ],
    },
    {
      turn: 7,
      side: 'confederate',
      from: 'north',
      units: [
        { id: 'c_colquitt', side: 'confederate', type: 'infantry', name: "Colquitt's Georgians", leader: 'Brig. Gen. Alfred Colquitt', x: 3, y: 3 },
      ],
    },
    {
      turn: 8,
      side: 'confederate',
      from: 'north',
      units: [
        { id: 'c_clingman', side: 'confederate', type: 'infantry', name: "Clingman's North Carolinians", leader: 'Brig. Gen. Thomas Clingman', x: 3, y: 3 },
      ],
    },
  ],

  // Hagood's men got there partly by train. The real railroad crosses the river a little west of the map.
  trains: [{ side: 'confederate', y: 2, stops: [{ turn: 4, x: 1 }, { turn: 5, x: 6 }, { turn: 7, x: null }] }],

  characters: [
    { id: 'wfsmith', name: 'William F. Smith', title: 'Maj. Gen., Eighteenth Corps', side: 'union', units: ['u_marston', 'u_burnham', 'u_henry', 'u_stannard', 'u_stedman', 'u_follett'], at: { x: 21, y: 3 } },
    { id: 'hinks', name: 'Edward W. Hinks', title: 'Brig. Gen., U.S. Colored Troops', side: 'union', units: ['u_duncan', 'u_holman', 'u_james'] },
    { id: 'kautz', name: 'August Kautz', title: 'Brig. Gen., cavalry', side: 'union', units: ['u_mix', 'u_spear'] },
    { id: 'hancock', name: 'Winfield S. Hancock', title: 'Maj. Gen., II Corps', side: 'union', units: ['u_egan', 'u_mott'], at: { x: 21, y: 8 } },
    { id: 'beauregard', name: 'P. G. T. Beauregard', title: 'Gen., commanding at Petersburg', side: 'confederate', at: { x: 1, y: 5 } },
    { id: 'hawise', name: 'Henry A. Wise', title: 'Brig. Gen., once governor of Virginia', side: 'confederate', units: ['c_26va', 'c_sturdivant', 'c_64ga', 'c_46va', 'c_martin', 'c_34va', 'c_23sc', 'c_archer', 'c_hospital'] },
    { id: 'dearing', name: 'James Dearing', title: 'Brig. Gen., cavalry', side: 'confederate', units: ['c_dearing', 'c_graham'] },
    { id: 'hoke', name: 'Robert Hoke', title: "Maj. Gen., Hoke's Division", side: 'confederate', units: ['c_hagood', 'c_colquitt', 'c_clingman'] },
    { id: 'narrator', name: 'June 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Maj. Gen. William Smith, whom everybody calls Baldy. General Grant has sent you ahead to take the city of Petersburg, on the left of the map. General Lee does not know where you are. For one afternoon, neither does anybody else who matters.',
      'The trenches in front of you, called the Dimmock Line, are deep, with cannon in them, and hardly any infantry. They were made for ten times as many men.',
      "Go through the line, over Harrison's Creek, and into the city. Brig. Gen. August Kautz's cavalry can go around by the south.",
      "Your cannon come up on turn 4, when their horses have finished drinking. Two brigades of Maj. Gen. Winfield Hancock's corps come on turn 7.",
      "The Confederate division of Maj. Gen. Robert Hoke is on its way to Petersburg from the north. Its first brigade comes by train, and gets off in the city on turn 6. Two more march in on turns 7 and 8. Be there first.",
      'VICTORY: If you capture the courthouse in Petersburg, or break the Confederate army (reduce it below 20% strength, once all of it has come), then you have won.',
      'DEFEAT: If you have not won by midnight (the end of turn 12), or you fall below 20% strength, then the city is safe and you will lose.',
    ],
    confederate: [
      'You are General P. G. T. Beauregard, and you command the defense of Petersburg, on the left of the map, with about one man for every ten feet of trench.',
      "Brig. Gen. Henry Wise's men are in the trenches, called the Dimmock Line. Behind them, in the city, are the militia, who are too old or too young, and some men from the hospitals, who are too ill.",
      "You can not hold the trenches all day. Make every hour cost something. Harrison's Creek is the next place to stand, and after that there is only the city.",
      "Maj. Gen. Robert Hoke's division is coming from the north, one brigade at a time: by train on turn 6, and on foot on turns 7 and 8.",
      'VICTORY: If you hold the courthouse in Petersburg until midnight (the end of turn 12), or break the Union army (reduce it below 20% strength), then you have won.',
      'DEFEAT: If the Union captures the courthouse, or you fall below 20% strength once all of your men have come, then the city is lost and you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is one in the afternoon. A hundred thousand Union soldiers have vanished from in front of General Lee, and he is still looking for them near Richmond, twenty miles north of here. The first sixteen thousand are here, in front of Petersburg.' },
        { speaker: 'hinks', text: 'My division took a rebel cannon this morning, General Smith, and they would like some more. The trenches in front of Petersburg look empty to me.', to: 'wfsmith' },
        { speaker: 'wfsmith', text: 'They looked empty at Cold Harbor too. I shall have a look first.' },
        { speaker: 'hinks', text: 'How long a look, sir?' },
        { speaker: 'wfsmith', text: 'A thorough one.', aside: '(In the real battle it took until seven in the evening.)' },
      ],
    },
    {
      id: 'ten_feet',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'hawise', text: 'My men in the trenches are standing ten feet apart, General Beauregard. They have to shout to borrow tobacco.', to: 'beauregard' },
        { speaker: 'beauregard', text: 'Then let them shout, Governor Wise! It will sound like more of them!' },
        { speaker: 'hawise', text: 'What does General Lee say?' },
        { speaker: 'beauregard', text: "General Lee says that Grant's army is not here. So I have been attacked by nobody since breakfast." },
      ],
    },
    {
      id: 'horses',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'wfsmith', text: 'Bring up the artillery.' },
        { speaker: 'narrator', text: 'The chief of artillery reports that the cannon can not move. He has sent the horses that pull them away to drink.' },
        { speaker: 'wfsmith', text: 'Which horses?' },
        { speaker: 'narrator', text: 'The horses.', aside: '(This is real. All of them, at once.)' },
      ],
    },
    {
      id: 'guns_come',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'wfsmith', text: 'The cannon at last! How are the horses?' },
        { speaker: 'hinks', text: 'Refreshed, sir. It is more than I can say for the plan.' },
      ],
    },
    {
      id: 'kautz',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3 && (!!unit(s, 'u_mix') || !!unit(s, 'u_spear')),
      lines: [
        { speaker: 'kautz', text: 'My cavalry is at the railroad on the left, General. I listen for your attack, and I hear nothing.', to: 'wfsmith' },
        { speaker: 'wfsmith', text: 'I am being thorough.' },
        { speaker: 'kautz', text: 'It is very quiet, being thorough.' },
      ],
    },
    {
      id: 'train',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'hinks', text: 'There is smoke over Petersburg, General Smith. A train is coming in on the railroad from Richmond, and its cars are full of rebel soldiers.', to: 'wfsmith', places: ['Railroad from Richmond'] },
        { speaker: 'wfsmith', text: 'How many soldiers?', to: 'hinks' },
        { speaker: 'hinks', text: 'More than are in the trenches, sir. We must take the courthouse before they can form a line in front of it.', to: 'wfsmith', places: ['Petersburg'] },
      ],
    },
    {
      id: 'dearing',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4 && !!unit(s, 'c_dearing'),
      lines: [
        { speaker: 'dearing', text: 'There is a whole division of cavalry in front of me, and I have six hundred men.', to: 'beauregard' },
        { speaker: 'beauregard', text: 'Do the Yankees know that?' },
        { speaker: 'dearing', text: 'I have not told them.' },
      ],
    },
    {
      id: 'battery5_gone',
      trigger: 'afterAction',
      when: (s) => !unit(s, 'c_sturdivant'),
      lines: [
        { speaker: 'hinks', text: 'The rebels have lost a battery, General Smith, and their line is open! The road runs straight into the city!', to: 'wfsmith' },
        { speaker: 'wfsmith', text: 'That is what worries me. In this war, nothing runs straight into anything.' },
      ],
    },
    {
      id: 'hoke',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'hoke', text: "My division is coming, General Beauregard. General Hagood's brigade is getting off the train in Petersburg. General Colquitt's is an hour behind it, on foot, and General Clingman's an hour behind that.", to: 'beauregard' },
        { speaker: 'beauregard', text: "I have also taken every man out of the trenches at Bermuda Hundred, north of here, where they were holding back General Butler's Union army." },
        { speaker: 'hoke', text: 'Then who is stopping Butler, sir?' },
        { speaker: 'beauregard', text: 'Butler. He has never let me down yet.', aside: '(He did not this time, either.)' },
      ],
    },
    {
      id: 'hancock',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'hancock', text: 'I have been marching all day in search of rations that were not there, on a map that was wrong. Now I hear that there is a battle. Nobody mentioned one.' },
        { speaker: 'wfsmith', text: 'You outrank me, General Hancock. What shall we do?', to: 'hancock' },
        { speaker: 'hancock', text: 'In the real battle I said "whatever you think best", and I have been sorry for it ever since. Go on, man!' },
      ],
    },
    {
      id: 'city_shaken',
      trigger: 'afterAction',
      when: (s) => s.objectives[0].capturePoints <= 10,
      lines: [
        { speaker: 'hinks', text: 'We are capturing the courthouse! I can read the clock!' },
        { speaker: 'hawise', text: 'Then read it aloud, sir! Every man here wants to know how long there is till midnight!' },
      ],
    },
    {
      id: 'eleven',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 11,
      lines: [
        { speaker: 'beauregard', text: "Eleven o'clock! One more hour, and General Lee may be ready to believe me that Grant's army is here!" },
        { speaker: 'hoke', text: 'General Lee has sent an answer, sir. He asks whether you are sure.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.45,
      lines: [
        { speaker: 'hawise', text: 'I am fifty-seven, and I have a boy of fifteen on one side of me and a grandfather on the other.' },
        { speaker: 'beauregard', text: 'Then you are the backbone of the army, Governor.' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because you broke through at Cold Harbor, the men have not learned to be afraid of trenches, and one more brigade is ready to go at once: General Adelbert Ames's.",
      unit: { id: 'u_curtis', side: 'union', type: 'infantry', name: "Ames's Brigade (Curtis)", leader: 'Col. N. Martin Curtis', x: 21, y: 5 },
    },
    confederate: {
      text: "Because General Lee held at Cold Harbor and did not need everyone, one of your brigades never went to him, and is in Petersburg already: General James Martin's.",
      unit: { id: 'c_jgmartin', side: 'confederate', type: 'infantry', name: "Martin's North Carolinians", leader: 'Brig. Gen. James G. Martin', x: 5, y: 5, order: hold(6, 6, 2) },
    },
  },

  outro: {
    union: [
      { speaker: 'hinks', text: 'There is nobody on the road, sir. There is nobody anywhere. We have it.' },
      { speaker: 'wfsmith', text: 'I should like that in writing.' },
      { speaker: 'narrator', text: 'In the real battle General Smith took more than a mile of the trenches that evening, and stopped to wait for morning. By morning the road was full. It took the Union army nine and a half months to get from the trenches to the courthouse.' },
      { speaker: 'hancock', text: 'And here we are with the clock still striking. Somebody tell General Grant that he can have his supper in town.' },
    ],
    confederate: [
      { speaker: 'hawise', text: 'The Yankees have stopped. Why have they stopped?' },
      { speaker: 'beauregard', text: 'Do not ask, Governor. It is bad manners to question a gift.' },
      { speaker: 'narrator', text: 'In the real battle too, the Union army stopped in front of the city. General Beauregard wrote later that Petersburg had been clearly at the mercy of the enemy. In the next three days the Union army lost eleven thousand men in front of new trenches. Then it began to dig, and it dug until April.' },
      { speaker: 'hoke', text: 'A message from General Lee, sir. He is coming.' },
      { speaker: 'beauregard', text: 'Tell him that he is just in time to be shown around.' },
    ],
  },
};
