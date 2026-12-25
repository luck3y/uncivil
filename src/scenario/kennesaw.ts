// Battle of Kennesaw Mountain, June 27, 1864
//
// One tile is very roughly 350 yards from north to south, and less from west to east. North is up. The Confederate line comes
// down from the top of Kennesaw Mountain over Little Kennesaw and Pigeon Hill, and goes on along a low ridge to the bend in the
// works that is now called Cheatham Hill, and that the men in it called the Dead Angle. Marietta and the railroad are behind it.
// Two miles between the two attacks are drawn shorter than they were. Hood's corps, farther south, and Schofield, who crossed
// Olley's Creek beyond it that day, are off the map.
//
// Dialog is dramatized. The real words in it:
//   McCook: the lines from Macaulay's "Horatius", and "Surrender, you traitors!"
//   Thomas: "One or two more such assaults would use up this army"
//   Sherman: "Our loss is small, compared to some of those East"
//   Martin: his offer to the men in front of him, as it was remembered afterwards
// That McCook had been Sherman's law partner, that the guns at the angle were kept hidden, that Logan called his men back, and that
// Martin stopped the shooting so that the wounded could be carried out of a fire is recorded. Everything else said here is made up.
//
// Main sources: Wikipedia's "Battle of Kennesaw Mountain" and the two orders of battle of the Atlanta campaign's first phase.
//
// Map legend:  .=fields  ==road  #=railroad  f=woods  h=hill  ~=creek  F=ford  s=trenches  t=town  o=house  *=Pigeon Hill, Cheatham Hill

import type { GameState, Scenario, Side } from '../engine/types';
import { KENNESAW_HISTORY } from './kennesawHistory';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const hold = (x: number, y: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius });
/** Waits here until turn `untilTurn`, as it did in the real battle, when the computer plays. */
const until = (x: number, y: number, untilTurn: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius, untilTurn });

export const KENNESAW: Scenario = {
  id: 'kennesaw-1864',
  title: 'Kennesaw Mountain',
  date: 'June 27, 1864',
  blurb:
    "For seven weeks the Union Maj. Gen. William T. Sherman has walked around Gen. Joseph E. Johnston's Confederate army on the way to Atlanta, and Johnston has walked back. Now the roads are mud, there is a mountain " +
    'in the way with cannon on top, and Sherman is out of patience. Everyone expects him to go around. This once, he will go straight at it.',
  history: KENNESAW_HISTORY,
  terrainNames: { river: "John Ward Creek", lane: 'Trenches', hill: 'Mountain', town: 'Marietta', rail: 'Western & Atlantic Railroad' },
  width: 22,
  height: 15,
  map: [
    'f..f..f..ffhhhhf.#.f..',
    '.f...f..f.fhhhhf.#....',
    '..f.o..f.ffhhhh..#.f..',
    'f....f..f.fhhhf..#..f.',
    '..f.f..f.ffhhh.f.#....',
    '.f....ff.fh*hf...#tt..',
    '=======F===s======tt..',
    '.f..f.~f..fs.f..=#tt..',
    'f...f.~..f.s..f.=#..f.',
    '======F====s=====#...f',
    '.f...~f..f.s.f...#.f..',
    '..f..~f...h*s..f.#....',
    'f..f.~..f..hs.f..#..f.',
    '..o..~f..f..s..f.#.f..',
    '.f..f~..ff..s.f..#....',
  ],
  labels: [
    { text: 'Kennesaw Mountain', aka: ['the mountain'], x: 12.6, y: 0.4, area: [[11, 0, 14, 2, 'h']] },
    { text: 'Little Kennesaw', x: 12.2, y: 3.3, area: [[11, 3, 13, 4, 'h']] },
    { text: 'Pigeon Hill', aka: ['that hill'], x: 13.6, y: 5.3, area: [[10, 5, 12, 5, 'h*']] },
    { text: 'Burnt Hickory Road', x: 3, y: 6, area: [[0, 6, 17, 6, '=']] },
    { text: 'Dallas Road', x: 2.6, y: 9, area: [[0, 9, 16, 9, '=']] },
    { text: 'Cheatham Hill', aka: ['the Dead Angle', 'the angle'], x: 13.9, y: 11, area: [[10, 11, 12, 12, 'h*s']] },
    { text: 'Marietta', x: 19, y: 6.2, area: [[18, 5, 19, 7, 't']] },
  ],
  firstSide: 'union',
  turnLimit: 13,
  turnLimitWinner: 'confederate',
  nights: [13],
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.32, confederate: 0.2 },
  objectives: [
    { id: 'pigeon', name: 'Pigeon Hill', x: 11, y: 5, owner: 'confederate', capturedBy: 'union' },
    { id: 'cheathamhill', name: 'Cheatham Hill', x: 11, y: 11, owner: 'confederate', capturedBy: 'union' },
  ],

  units: [
    // ---- Union: McPherson's Army of the Tennessee. Blair's men only make a noise in front of the mountain ----
    { id: 'u_force', side: 'union', type: 'infantry', name: "Force's Brigade", leader: 'Brig. Gen. Manning Force', x: 7, y: 0, hp: 72, order: until(8, 1, 7) },
    { id: 'u_scott', side: 'union', type: 'infantry', name: "Scott's Ohioans", leader: 'Col. Robert Scott', x: 7, y: 2, hp: 72, order: until(8, 2, 7) },
    { id: 'u_walcutt', side: 'union', type: 'infantry', name: "Walcutt's Brigade", leader: 'Col. Charles Walcutt', x: 8, y: 4, hp: 81 },
    { id: 'u_gsmith', side: 'union', type: 'infantry', name: "Giles Smith's Brigade", leader: 'Brig. Gen. Giles Smith', x: 8, y: 5, hp: 81 },
    { id: 'u_lightburn', side: 'union', type: 'infantry', name: "Lightburn's Brigade", leader: 'Brig. Gen. Joseph Lightburn', x: 8, y: 6, hp: 81 },
    { id: 'u_xvguns', side: 'union', type: 'artillery', name: 'Fifteenth Corps Guns', leader: 'Maj. Gen. John A. Logan', x: 7, y: 5, hp: 77 },
    // ---- Union: Thomas's Army of the Cumberland. Newton's division, and Davis's ----
    { id: 'u_wagner', side: 'union', type: 'infantry', name: "Wagner's Brigade", leader: 'Brig. Gen. George Wagner', x: 7, y: 8, hp: 77 },
    { id: 'u_harker', side: 'union', type: 'infantry', name: "Harker's Brigade", leader: 'Brig. Gen. Charles Harker', x: 7, y: 9, hp: 81 },
    { id: 'u_kimball', side: 'union', type: 'infantry', name: "Kimball's Brigade", leader: 'Brig. Gen. Nathan Kimball', x: 5, y: 9, hp: 77, order: until(7, 8, 3) },
    { id: 'u_bridges', side: 'union', type: 'artillery', name: 'Fourth Corps Guns', leader: 'Capt. Lyman Bridges', x: 7, y: 10, hp: 77 },
    { id: 'u_mccook', side: 'union', type: 'infantry', name: "McCook's Brigade", leader: 'Col. Daniel McCook Jr.', x: 7, y: 11, hp: 85 },
    { id: 'u_mitchell', side: 'union', type: 'infantry', name: "Mitchell's Brigade", leader: 'Col. John G. Mitchell', x: 7, y: 12, hp: 85 },
    { id: 'u_morgan', side: 'union', type: 'infantry', name: "Morgan's Brigade", leader: 'Brig. Gen. James D. Morgan', x: 6, y: 12, hp: 77, order: until(7, 12, 3) },
    { id: 'u_barnett', side: 'union', type: 'artillery', name: "Barnett's Illinois Battery", leader: 'Capt. Charles Barnett', x: 6, y: 11, hp: 77 },

    // ---- Confederate: Loring, who has had Polk's corps since Polk was killed, on the mountain ----
    { id: 'c_adams', side: 'confederate', type: 'infantry', name: "Adams's Mississippians", leader: 'Brig. Gen. John Adams', x: 11, y: 0, hp: 80, order: hold(11, 0, 1) },
    { id: 'c_tscott', side: 'confederate', type: 'infantry', name: "Scott's Brigade", leader: 'Brig. Gen. Thomas M. Scott', x: 11, y: 1, hp: 80, order: hold(11, 1, 1) },
    { id: 'c_featherston', side: 'confederate', type: 'infantry', name: "Featherston's Mississippians", leader: 'Brig. Gen. Winfield Featherston', x: 11, y: 2, hp: 80, order: { kind: 'defend', x: 11, y: 2, radius: 1, reserveFor: 'pigeon' } },
    { id: 'c_ector', side: 'confederate', type: 'infantry', name: "Ector's Texans and Tarheels", leader: 'Brig. Gen. Matthew Ector', x: 11, y: 3, hp: 75, order: hold(11, 3) },
    { id: 'c_sears', side: 'confederate', type: 'infantry', name: "Sears's Mississippians (Barry)", leader: 'Col. William Barry', x: 11, y: 4, hp: 75, order: hold(11, 4) },
    { id: 'c_cockrell', side: 'confederate', type: 'infantry', name: "Cockrell's Missourians", leader: 'Brig. Gen. Francis Cockrell', x: 11, y: 5, hp: 85, order: hold(11, 5) },
    { id: 'c_guibor', side: 'confederate', type: 'artillery', name: "French's Guns on Little Kennesaw", leader: 'Maj. George Storrs', x: 12, y: 4, hp: 80, order: hold(12, 4) },
    // ---- Confederate: Hardee's corps, from the Burnt Hickory Road to the angle ----
    { id: 'c_mercer', side: 'confederate', type: 'infantry', name: "Mercer's Georgians", leader: 'Brig. Gen. Hugh Mercer', x: 11, y: 6, hp: 75, order: hold(11, 6) },
    { id: 'c_gist', side: 'confederate', type: 'infantry', name: "Gist's Brigade", leader: 'Brig. Gen. States Rights Gist', x: 11, y: 7, hp: 75, order: hold(11, 7) },
    { id: 'c_lowrey', side: 'confederate', type: 'infantry', name: "Lowrey's Brigade", leader: 'Brig. Gen. Mark Lowrey', x: 11, y: 8, hp: 80, order: hold(11, 8) },
    { id: 'c_govan', side: 'confederate', type: 'infantry', name: "Govan's Arkansans", leader: 'Brig. Gen. Daniel Govan', x: 11, y: 9, hp: 80, order: hold(11, 9) },
    { id: 'c_vaughan', side: 'confederate', type: 'infantry', name: "Vaughan's Tennesseans", leader: 'Brig. Gen. Alfred Vaughan', x: 11, y: 10, hp: 80, order: hold(11, 10) },
    { id: 'c_maney', side: 'confederate', type: 'infantry', name: "Maney's Tennesseans", leader: 'Brig. Gen. George Maney', x: 11, y: 11, hp: 85, order: hold(11, 11) },
    { id: 'c_angleguns', side: 'confederate', type: 'artillery', name: 'The hidden guns at the angle', leader: 'Capt. John Phelan', x: 12, y: 11, hp: 75, order: hold(12, 11) },
    { id: 'c_carter', side: 'confederate', type: 'infantry', name: "Wright's Tennesseans (Carter)", leader: 'Col. John Carter', x: 12, y: 12, hp: 75, order: hold(11, 12, 1) },
    { id: 'c_strahl', side: 'confederate', type: 'infantry', name: "Strahl's Tennesseans", leader: 'Brig. Gen. Otho Strahl', x: 12, y: 13, hp: 75, order: { kind: 'defend', x: 12, y: 13, radius: 1, reserveFor: 'cheathamhill' } },
    { id: 'c_stevens', side: 'confederate', type: 'infantry', name: "Stevens's Georgians", leader: 'Brig. Gen. Clement Stevens', x: 13, y: 6, hp: 70, order: { kind: 'defend', x: 13, y: 6, radius: 1, reserveFor: 'pigeon' } },
    { id: 'c_signal', side: 'confederate', type: 'signal', name: 'Signal Station, Kennesaw Mountain', leader: 'Signal officers of the army', x: 12, y: 1, hp: 40, order: { kind: 'hold', radius: 0 } },
    { id: 'u_66il', side: 'union', type: 'sharpshooter', name: '66th Illinois, Western Sharpshooters', leader: 'Armed with Henry rifles that they bought themselves', x: 9, y: 3, hp: 60 },
  ],

  reinforcements: [
    {
      turn: 4, side: 'union',
      units: [
        { id: 'u_kirby', side: 'union', type: 'infantry', name: "Kirby's Brigade", leader: 'Col. Isaac Kirby', x: 0, y: 9, hp: 68 },
        { id: 'u_grose', side: 'union', type: 'infantry', name: "Grose's Brigade", leader: 'Col. William Grose', x: 0, y: 10, hp: 68 },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_candy', side: 'union', type: 'infantry', name: "Candy's Brigade", leader: 'Col. Charles Candy', x: 1, y: 14, hp: 68 },
        { id: 'u_phjones', side: 'union', type: 'infantry', name: "Jones's Brigade", leader: 'Col. Patrick Jones', x: 2, y: 14, hp: 68 },
      ],
    },
  ],

  characters: [
    { id: 'sherman', name: 'William T. Sherman', title: 'Maj. Gen., commanding in the West', side: 'union', at: { x: 3, y: 6 } },
    { id: 'thomas', name: 'George H. Thomas', title: 'Maj. Gen., Army of the Cumberland', side: 'union', units: ['u_wagner', 'u_harker', 'u_kimball', 'u_bridges', 'u_mccook', 'u_mitchell', 'u_morgan', 'u_barnett', 'u_kirby', 'u_grose', 'u_candy', 'u_phjones'], at: { x: 4, y: 9 } },
    { id: 'mcpherson', name: 'James B. McPherson', title: 'Maj. Gen., Army of the Tennessee', side: 'union', at: { x: 6, y: 3 } },
    { id: 'logan', name: 'John A. Logan', title: 'Maj. Gen., Fifteenth Corps', side: 'union', units: ['u_walcutt', 'u_gsmith', 'u_lightburn', 'u_xvguns'] },
    { id: 'harker', name: 'Charles G. Harker', title: 'Brig. Gen., Fourth Corps', side: 'union', units: ['u_harker'] },
    { id: 'danmccook', name: 'Daniel McCook Jr.', title: 'Col., Fourteenth Corps', side: 'union', units: ['u_mccook'] },
    { id: 'johnston', name: 'Joseph E. Johnston', title: 'Gen., Army of Tennessee', side: 'confederate', at: { x: 16, y: 6 } },
    { id: 'loring', name: 'William W. Loring', title: "Maj. Gen., Polk's old corps", side: 'confederate', units: ['c_adams', 'c_tscott', 'c_featherston'] },
    { id: 'sgfrench', name: 'Samuel G. French', title: "Maj. Gen., Polk's old corps", side: 'confederate', units: ['c_ector', 'c_sears', 'c_cockrell', 'c_guibor'] },
    { id: 'cockrell', name: 'Francis M. Cockrell', title: 'Brig. Gen., the Missouri Brigade', side: 'confederate', units: ['c_cockrell'] },
    { id: 'cheatham', name: 'Benjamin F. Cheatham', title: "Maj. Gen., Hardee's Corps", side: 'confederate', units: ['c_vaughan', 'c_maney', 'c_carter', 'c_strahl', 'c_angleguns'] },
    { id: 'cleburne', name: 'Patrick Cleburne', title: "Maj. Gen., Hardee's Corps", side: 'confederate', units: ['c_lowrey', 'c_govan'] },
    { id: 'maney', name: 'George Maney', title: 'Brig. Gen., Tennessee brigade', side: 'confederate', units: ['c_maney'] },
    { id: 'whmartin', name: 'William H. Martin', title: 'Lt. Col., 1st Arkansas', side: 'confederate', units: ['c_govan'] },
    { id: 'watkins', name: 'Sam Watkins', title: 'Pvt., Company H, 1st Tennessee', side: 'confederate', units: ['c_maney'] },
    { id: 'narrator', name: 'June 1864', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. William T. Sherman. Gen. Joseph E. Johnston's Confederate line runs down the middle of the map, from Kennesaw Mountain at the top to Cheatham Hill at the bottom.",
      'It is enough to break through in one place. Capture Pigeon Hill, and the mountain is cut off. Capture Cheatham Hill, and the road to Marietta is open.',
      "Maj. Gen. John Logan's corps attacks Pigeon Hill. Maj. Gen. George Thomas sends two divisions against the line around Cheatham Hill. Two more brigades, at the top, keep the men on the mountain busy.",
      'Shell a trench before you charge it, and go at it from two or three sides. Two more brigades come on turn 4, and two on turn 5.',
      'VICTORY: If you capture Pigeon Hill or Cheatham Hill with infantry (it takes two or more turns), or if you reduce the Confederate army below 20% of its strength, then you have won.',
      'DEFEAT: If you fail to win within 13 turns, or if your army falls below 32% of its strength after turn 4, then you will lose.',
    ],
    confederate: [
      'You are Gen. Joseph E. Johnston, and you command the Confederate Army of Tennessee. Your men have dug a new line every few nights since May, and have become very good at it.',
      'Maj. Gen. William T. Sherman has always gone around you. This morning two hundred of his cannon are firing at your trenches from the left of the map, so he may have changed his mind.',
      "Your line bends at Cheatham Hill, at the bottom, where the trenches were laid out in the dark. Phelan's cannon are hidden behind them, and the enemy hasn't noticed.",
      "Stay in the trenches. The brigades of Stevens and Featherston can help Maj. Gen. Samuel French at Pigeon Hill, and Strahl's Tennesseans can help at Cheatham Hill.",
      'VICTORY: If you still hold Pigeon Hill and Cheatham Hill after 13 turns, or if you reduce the Union army below 32% of its strength after turn 4, then you have won.',
      'DEFEAT: If you lose either hill, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It has rained for most of June in Georgia. This morning it is clear, and already very hot. At eight o\'clock two hundred Union cannon begin to fire at Kennesaw Mountain.', places: ['Kennesaw Mountain'] },
        { speaker: 'sherman', text: 'Everybody thinks that I can only go around the enemy, General Thomas. So does General Johnston. That is why an attack straight ahead will work.', to: 'thomas' },
        { speaker: 'thomas', text: 'There may be another reason why nobody expects it, General Sherman.', to: 'sherman' },
        { speaker: 'johnston', text: 'General Sherman is going to attack our trenches from the front, General Loring. I had given up hoping.', to: 'loring' },
      ],
    },
    {
      id: 'horatius',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1 && !!at(s, 'u_mccook'),
      lines: [
        { speaker: 'narrator', text: 'Before the charge on Cheatham Hill, the Union Colonel Dan McCook recites a poem to his brigade. It is the one about Horatius, who held a bridge in ancient Rome.' },
        { speaker: 'danmccook', text: '"And how can man die better than facing fearful odds, for the ashes of his fathers, and the temples of his gods?"', to: '' },
        { speaker: 'sherman', text: 'Colonel McCook and I had a law office together in Kansas. He read poems to the juries there too. We did not win often.' },
      ],
    },
    {
      id: 'swamp',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && !!at(s, 'u_lightburn'),
      lines: [
        { speaker: 'logan', text: 'One of my brigades is up to its knees in a swamp, and the other two have come to the cliffs of Pigeon Hill. Has anybody been here before?', places: ['Pigeon Hill'] },
        { speaker: 'cockrell', text: 'We Missourians have, Yankee. We carried the rocks up.' },
      ],
    },
    {
      id: 'mountain_guns',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2 && !!at(s, 'c_guibor'),
      lines: [
        { speaker: 'sgfrench', text: 'My men pulled these cannon up Little Kennesaw by hand, at night, General Loring. From here you can see all of both armies. It is better than a theater.', places: ['Little Kennesaw'] },
        { speaker: 'loring', text: 'Then throw something at the actors, General French.', to: 'sgfrench' },
      ],
    },
    {
      id: 'hidden_guns',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3 && !!at(s, 'c_angleguns'),
      lines: [
        { speaker: 'cheatham', text: 'Our cannon on Cheatham Hill have not fired a shot in days, and the Yankees think that there are none. Take away the branches that hide them, boys.', places: ['Cheatham Hill'] },
        { speaker: 'watkins', text: 'I picked this spot because it was quiet, General Maney.', to: 'maney' },
      ],
    },
    {
      id: 'harker_again',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4 && !!at(s, 'u_harker'),
      lines: [
        { speaker: 'harker', text: 'My brigade attacks once more, men, and I will ride in front.', to: '' },
        { speaker: 'thomas', text: 'General Harker is the only man on a horse on the whole field. Somebody tell him to get down.' },
        { speaker: 'narrator', text: 'General Charles Harker is 26 years old. In the real battle he was shot from his horse a few yards from the Confederate trench, and died that day.' },
      ],
    },
    {
      id: 'traitors',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'u_mccook'); return !!u && Math.abs(u.x - 11) + Math.abs(u.y - 11) <= 1; },
      lines: [
        { speaker: 'danmccook', text: 'Surrender, you traitors!', to: '' },
        { speaker: 'maney', text: 'That is no way to talk to a jury, Colonel McCook.', to: 'danmccook' },
      ],
    },
    {
      id: 'truce',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6 && !!at(s, 'c_govan'),
      lines: [
        { speaker: 'narrator', text: 'This really happened. In front of the 1st Arkansas the dry leaves caught fire, and wounded Union men were lying in them. The Confederate Colonel William Martin tied a handkerchief to a stick and stood up on the wall.' },
        { speaker: 'whmartin', text: 'Come and remove your wounded; they are burning to death. We won\'t fire a gun until you get them away. Be quick!', to: '' },
        { speaker: 'narrator', text: 'Some of his own men climbed over the wall to help. When it was done, a Union major gave Colonel Martin a pair of pistols, and everybody went back to the war.' },
      ],
    },
    {
      id: 'logan_stops',
      trigger: 'afterAction',
      when: (s) => s.turn >= 5 && ((at(s, 'u_gsmith')?.hp ?? 0) < 45 || (at(s, 'u_walcutt')?.hp ?? 0) < 45),
      lines: [
        { speaker: 'logan', text: 'My men are being killed below Pigeon Hill for nothing, General McPherson. They are behind trees and rocks, and can go neither up nor down.', to: 'mcpherson' },
        { speaker: 'mcpherson', text: 'Hold what you have, General Logan. General Sherman will not want to hear it, so I will tell him slowly.', to: 'logan' },
      ],
    },
    {
      id: 'too_hot',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 7,
      lines: [
        { speaker: 'watkins', text: 'My gun is so hot that the powder flashes before I can ram it down. I have been using the other fellow\'s, and he has been using mine.' },
        { speaker: 'cheatham', text: 'Then throw rocks, Private Watkins. We have a whole hill of them.', to: 'watkins' },
      ],
    },
    {
      id: 'use_up',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'sherman', text: 'General Thomas, do you think that you can still capture any part of their line today?', to: 'thomas' },
        { speaker: 'thomas', text: 'One or two more such assaults would use up this army.', to: 'sherman' },
        { speaker: 'sherman', text: 'Our loss is small, compared to some of those East.', to: 'thomas' },
        { speaker: 'thomas', text: 'I had not understood that it was a contest.', to: 'sherman' },
      ],
    },
    {
      id: 'schofield',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'johnston', text: 'The Yankee General Schofield has crossed a creek miles to the south of us, with hardly a shot fired, General Cleburne. He can get behind us. That worries me more than all of this.' },
        { speaker: 'cleburne', text: 'Then we may win here, General Johnston, and have to leave all the same.', to: 'johnston' },
        { speaker: 'johnston', text: 'It is how I generally do it.', to: 'cleburne' },
      ],
    },
    {
      id: 'hill_taken',
      trigger: 'afterAction',
      when: (_s, ctx) => ctx?.kind === 'capture',
      lines: [
        { speaker: 'sherman', text: 'We have captured one of their hills! Now cheer, so that everybody behind you knows it!', to: '' },
        { speaker: 'johnston', text: 'The Yankees have broken through! Send everyone who can walk to take that hill back.', to: '' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'thomas', text: 'My men will not come back, General Sherman, and they cannot go on. They are digging holes where they lie, with their tin plates.', to: 'sherman' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.55,
      lines: [
        { speaker: 'sgfrench', text: 'I am running out of Missourians, General Loring.', to: 'loring' },
        { speaker: 'loring', text: 'We are all running out of men, General French. It is a long way to Missouri.', to: 'sgfrench' },
      ],
    },
  ],

  // Whitaker's old brigade was in reserve behind Kimball. Granbury's Texans were in Cleburne's line, farther along than the map goes.
  edge: {
    union: {
      text: "Because General Smith took Petersburg, General Lee cannot spare a man for Georgia, and General Sherman need not hold back: Taylor's brigade joins the attack in the center.",
      unit: { id: 'u_jetaylor', side: 'union', type: 'infantry', name: "Whitaker's Brigade (Taylor)", leader: 'Col. Jacob Taylor', x: 5, y: 9, hp: 60, order: until(6, 9, 3) },
    },
    confederate: {
      text: "Because General Beauregard held Petersburg, nobody is worried about Virginia, and General Johnston can keep every man he has: General Hiram Granbury's Texans stand behind the middle of the line.",
      unit: { id: 'c_granbury', side: 'confederate', type: 'infantry', name: "Granbury's Texans", leader: 'Brig. Gen. Hiram Granbury', x: 13, y: 9, hp: 65, order: { kind: 'defend', x: 13, y: 9, radius: 1, reserveFor: 'cheathamhill' } },
    },
  },

  outro: {
    union: [
      { speaker: 'thomas', text: 'The Confederate line is broken, General Sherman, and the road to Marietta is open.' },
      { speaker: 'sherman', text: 'So it could be done. Write that down, General Thomas. And then write down what it cost, and do not let me try it again.' },
      { speaker: 'narrator', text: 'In the real battle nobody got over the Confederate wall and stayed there. General Sherman lost about 3,000 men in a morning, among them General Harker and Colonel McCook, his old law partner. Five days later he went around the mountain.' },
    ],
    confederate: [
      { speaker: 'watkins', text: 'I am as sick as a horse, and my arm is blue to the shoulder. But we did not budge.' },
      { speaker: 'johnston', text: 'It was the best day of the whole campaign. Tell the men to be ready to march.' },
      { speaker: 'narrator', text: 'It ended like this in the real battle too. On July 2 General Sherman went around the mountain, and General Johnston had to leave it. Two weeks later President Davis took his army away from him and gave it to John Bell Hood.' },
    ],
  },
};
