// Battle of Pea Ridge, or Elkhorn Tavern, March 7-8, 1862
//
// One tile is roughly 500 yards. North is up. Curtis had dug in above Little Sugar Creek, in the south, to
// wait for an attack from the south. Van Dorn marched all night around Big Mountain and came at him from the
// north, so both armies fought facing the way they had come from. Price's half took the Telegraph Road to Elkhorn Tavern. McCulloch's
// half was too slow to follow, and took the short way, past Leetown.
//
// March 7 is turns 1 to 7, and March 8 turns 8 to 12. Both sides held the tavern, one on each day, so it goes to whoever
// has it at the end.
//
// Dialog is made up, apart from these: Van Dorn's "only failed in my intentions" is from his report, and "Nobody was whipped at
// Pea Ridge but Van Dorn" was a saying among the soldiers. Sigel's "I am going forward, not backward" is what he wrote when
// he was asked where he was. Curtis's last lines are from a letter. "Persevere" is the answer that Carr is said to have got
// when he asked for help. Van Dorn was ill, and did come in an ambulance. McCulloch did go to war in a black velvet suit.
//
// After McCulloch and McIntosh were killed, the Texan cavalry and Pike's regiments stood where they were until somebody
// told them who was in command. The computer's do the same (ADRIFT).
//
// Main sources: Wikipedia's "Battle of Pea Ridge", its two orders of battle and the articles on the commanders.
//
// Map legend:  .=fields  ==road  f=woods  h=Big Mountain  ~=Little Sugar Creek  F=ford
//              W=the works above the creek  o=house  t=Leetown

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { PEA_RIDGE_HISTORY } from './pearidgeHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

const TAVERN = { x: 16, y: 5 };
/** March to the tavern and keep it. */
const tavern = (radius: number): AIOrder => ({ kind: 'defend', ...TAVERN, radius });
/** Hold here on the first day, and go forward on the second. */
const firstDay = (x: number, y: number, untilTurn = 7): AIOrder => ({ kind: 'defend', x, y, radius: 2, untilTurn });
/** Nobody has told them that their generals are dead. */
const ADRIFT: AIOrder = { kind: 'attack', halt: { from: 5, until: 9 } };

export const PEA_RIDGE: Scenario = {
  id: 'pea-ridge-1862',
  title: 'Pea Ridge',
  date: 'March 7-8, 1862',
  blurb:
    'Samuel Curtis has chased the Confederates out of Missouri, and is dug in on a bluff in Arkansas, facing south. Earl Van Dorn marches around him in the snow by night, with 16,000 men and three days of food, and attacks from the north. ' +
    'Everything depends on a tavern with a pair of antlers on the roof.',
  history: PEA_RIDGE_HISTORY,
  terrainNames: { river: 'Little Sugar Creek', hill: 'Big Mountain', fort: 'Earthworks', house: 'House', town: 'Leetown' },
  width: 22,
  height: 15,
  map: [
    '=================.f..f',
    'f.f..f.hhh.hh.f.=.f.f.',
    '.f.hhhhhhhhhhhf.=..f.f',
    'oo..hhhhhhhhhhf.=.f..f',
    'f..f.f.hhhf.hh..=..f.f',
    '================o=====',
    '.f..=.ff.f..f..==.f..f',
    'f...=fff.ff.f.==..o.f.',
    '..f.=.f.fff..==.f...f.',
    'f..t=t..f..f==..f.f..f',
    '..f.=========o.f...f..',
    '.f..f..f.f==.f..f..f.f',
    'f.WW.WW.WW=.WW.f.f..f.',
    '.f.f..f..f=..f..f..f..',
    '~~~~~~~~~~F~~~~~~~~~~~',
  ],
  labels: [
    { text: 'Elkhorn Tavern', aka: ['the tavern'], x: 17, y: 4.6, area: [[16, 5, 16, 5]] },
    { text: 'Big Mountain', aka: ['the mountain'], x: 9, y: 2.4, area: [[3, 1, 13, 4, 'h']] },
    { text: 'Leetown', x: 4, y: 8.6, area: [[3, 9, 5, 9, 't']] },
    { text: 'Twelve Corner Church', aka: ['the church'], x: 2.2, y: 2.6, area: [[0, 3, 1, 3]] },
    { text: "Pratt's Store", x: 13.4, y: 9.6, area: [[13, 10, 13, 10]] },
    { text: 'Cross Timber Hollow', aka: ['the hollow'], x: 18.4, y: 0.9, area: [[15, 0, 18, 3]] },
    { text: 'Williams Hollow', x: 19.6, y: 3.2, area: [[18, 1, 21, 4]] },
    { text: 'Telegraph Road', aka: ['Wire Road'], x: 11.6, y: 13, area: [[10, 6, 16, 14, '=F']] },
    { text: 'Ford Road', x: 5, y: 4.6, area: [[0, 5, 15, 5]] },
    { text: 'Huntsville Road', x: 20, y: 5.6, area: [[17, 5, 21, 5]] },
    { text: 'Bentonville Detour', x: 4, y: 0.5, area: [[0, 0, 15, 0]] },
    { text: 'Little Sugar Creek', aka: ['the creek'], x: 4, y: 13.6, area: [[0, 14, 21, 14, '~F']] },
  ],
  firstSide: 'confederate',
  turnLimit: 12,
  turnLimitWinner: 'union',
  nights: [7],
  routThreshold: { union: 0.1, confederate: 0.1 },
  objectives: [],
  contest: { ...TAVERN, name: 'Elkhorn Tavern' },

  units: [
    // ---- Union: Carr's Fourth Division ----
    { id: 'u_weston', side: 'union', type: 'infantry', name: '24th Missouri (Weston)', leader: 'Maj. Eli Weston', x: 16, y: 5, hp: 60, order: tavern(1) },
    { id: 'u_dodge', side: 'union', type: 'infantry', name: "Carr's 1st Brigade (Dodge)", leader: 'Col. Grenville Dodge', x: 14, y: 8, order: { kind: 'defend', x: 17, y: 6, radius: 2 } },
    { id: 'u_vandever', side: 'union', type: 'infantry', name: "Carr's 2nd Brigade (Vandever)", leader: 'Col. William Vandever', x: 12, y: 10, order: { kind: 'defend', x: 15, y: 5, radius: 2 } },
    { id: 'u_jones', side: 'union', type: 'artillery', name: '1st Iowa Battery (Jones)', leader: 'Capt. Junius Jones', x: 15, y: 6, hp: 90, order: tavern(1) },
    { id: 'u_mcconnell', side: 'union', type: 'cavalry', name: '3rd Illinois Cavalry (McConnell)', leader: 'Maj. John McConnell', x: 14, y: 7, hp: 65, order: tavern(3) },
    // ---- Union: Osterhaus's First Division ----
    { id: 'u_bussey', side: 'union', type: 'cavalry', name: '3rd Iowa Cavalry (Bussey)', leader: 'Col. Cyrus Bussey', x: 4, y: 7, hp: 70, order: { kind: 'hold', radius: 3 } },
    { id: 'u_greusel', side: 'union', type: 'infantry', name: "Osterhaus's 2nd Brigade (Greusel)", leader: 'Col. Nicholas Greusel', x: 4, y: 9, hp: 95, order: firstDay(5, 8) },
    { id: 'u_coler', side: 'union', type: 'infantry', name: "Osterhaus's 1st Brigade (Coler)", leader: 'Col. William Coler', x: 6, y: 11, hp: 90, order: firstDay(7, 9) },
    { id: 'u_welfley', side: 'union', type: 'artillery', name: "Osterhaus's Guns (Welfley)", leader: 'Capt. Martin Welfley', x: 4, y: 10, hp: 95, order: firstDay(4, 9) },
    // ---- Union: Davis's Third Division ----
    { id: 'u_white', side: 'union', type: 'infantry', name: "Davis's 2nd Brigade (White)", leader: 'Col. Julius White', x: 9, y: 12, hp: 95, order: firstDay(8, 8) },
    { id: 'u_pattison', side: 'union', type: 'infantry', name: "Davis's 1st Brigade (Pattison)", leader: 'Col. Thomas Pattison', x: 10, y: 11, order: firstDay(10, 8) },
    { id: 'u_davidson', side: 'union', type: 'artillery', name: "Davis's Guns (Davidson)", leader: 'Capt. Peter Davidson', x: 8, y: 12, hp: 95, order: firstDay(9, 9) },
    // ---- Union: Asboth's Second Division ----
    { id: 'u_schaefer', side: 'union', type: 'infantry', name: "Asboth's 1st Brigade (Schaefer)", leader: 'Col. Frederick Schaefer', x: 5, y: 12, hp: 90, order: tavern(2) },
    { id: 'u_elbert', side: 'union', type: 'horse', name: 'Missouri Flying Battery (Elbert)', leader: 'Capt. Gustavus Elbert', x: 6, y: 12, hp: 80, order: tavern(2) },
    { id: 'u_nemett', side: 'union', type: 'cavalry', name: '5th Missouri Cavalry (Nemett)', leader: 'Col. Joseph Nemett', x: 3, y: 12, hp: 65, order: { kind: 'defend', x: 12, y: 9, radius: 2, untilTurn: 7 } },

    // ---- Confederate: Price's division, from the north ----
    { id: 'c_little', side: 'confederate', type: 'infantry', name: '1st Missouri Brigade (Little)', leader: 'Col. Henry Little', x: 16, y: 1, hp: 90, order: tavern(2) },
    { id: 'c_slack', side: 'confederate', type: 'infantry', name: '2nd Missouri Brigade (Slack)', leader: 'Brig. Gen. William Slack', x: 15, y: 1, hp: 75, order: tavern(2) },
    { id: 'c_clark', side: 'confederate', type: 'infantry', name: "State Guard, 3rd Division (Clark)", leader: 'Col. John B. Clark Jr.', x: 17, y: 1, hp: 70, order: tavern(2) },
    { id: 'c_wade', side: 'confederate', type: 'artillery', name: "Price's Guns (Wade)", leader: 'Capt. William Wade', x: 16, y: 0, hp: 75, order: tavern(2) },
    { id: 'c_gates', side: 'confederate', type: 'cavalry', name: '1st Missouri Cavalry (Gates)', leader: 'Col. Elijah Gates', x: 18, y: 2, hp: 65, order: { kind: 'defend', x: 18, y: 7, radius: 3 } },
    // ---- Confederate: McCulloch's division, from the west ----
    { id: 'c_hebert', side: 'confederate', type: 'infantry', name: "Hébert's Left (3rd Louisiana)", leader: 'Col. Louis Hébert', x: 2, y: 5, hp: 90, order: { kind: 'attack' } },
    { id: 'c_greer', side: 'confederate', type: 'cavalry', name: "McIntosh's Texans (Greer)", leader: 'Col. Elkanah Greer', x: 3, y: 4, hp: 75, order: ADRIFT },
    { id: 'c_stone', side: 'confederate', type: 'cavalry', name: "McIntosh's Texans (Stone)", leader: 'Col. B. Warren Stone', x: 2, y: 4, hp: 70, order: ADRIFT },
    { id: 'c_watie', side: 'confederate', type: 'cavalry', name: '2nd Cherokee Mounted Rifles (Watie)', leader: 'Col. Stand Watie', x: 0, y: 6, hp: 65, order: ADRIFT },
  ],

  reinforcements: [
    {
      turn: 2,
      side: 'confederate',
      units: [
        { id: 'c_saunders', side: 'confederate', type: 'infantry', name: 'State Guard, 5th Division (Saunders)', leader: 'Col. James Saunders', x: 18, y: 0, hp: 65, order: { kind: 'defend', x: 18, y: 6, radius: 2 } },
        { id: 'c_guibor', side: 'confederate', type: 'artillery', name: 'State Guard Guns (Guibor)', leader: 'Capt. Henry Guibor', x: 16, y: 0, hp: 75, order: tavern(2) },
      ],
    },
    {
      turn: 2,
      side: 'confederate',
      units: [
        { id: 'c_mcnair', side: 'confederate', type: 'infantry', name: "Hébert's Right (McNair)", leader: 'Col. Evander McNair', x: 0, y: 5, hp: 85, order: { kind: 'attack', halt: { from: 5, until: 9 } } },
        { id: 'c_good', side: 'confederate', type: 'artillery', name: "McCulloch's Guns (Good)", leader: 'Capt. John Good', x: 0, y: 6, hp: 80, order: { kind: 'attack', halt: { from: 5, until: 9 } } },
      ],
    },
    {
      turn: 3,
      side: 'confederate',
      units: [
        { id: 'c_greene', side: 'confederate', type: 'infantry', name: '3rd Missouri Brigade (Greene)', leader: 'Col. Colton Greene', x: 15, y: 0, hp: 60, order: tavern(3) },
        { id: 'c_rains', side: 'confederate', type: 'infantry', name: 'State Guard, 8th Division (Rains)', leader: 'Brig. Gen. James Rains', x: 14, y: 0, hp: 65, order: { kind: 'defend', x: 15, y: 5, radius: 2 } },
      ],
    },
    {
      turn: 3,
      side: 'confederate',
      units: [
        { id: 'c_drew', side: 'confederate', type: 'cavalry', name: '1st Cherokee Mounted Rifles (Drew)', leader: 'Col. John Drew', x: 0, y: 4, hp: 55, order: ADRIFT },
        { id: 'c_embry', side: 'confederate', type: 'infantry', name: '2nd Arkansas Mounted Rifles (Embry)', leader: 'Col. Benjamin Embry', x: 0, y: 5, hp: 65, order: { kind: 'attack' } },
      ],
    },
  ],

  characters: [
    { id: 'curtis', name: 'Samuel R. Curtis', title: 'Brig. Gen., Army of the Southwest', side: 'union', at: { x: 13, y: 10 } },
    { id: 'sigel', name: 'Franz Sigel', title: 'Brig. Gen., First and Second Divisions', side: 'union', units: ['u_greusel', 'u_coler', 'u_welfley', 'u_schaefer', 'u_elbert', 'u_nemett'], at: { x: 5, y: 11 } },
    { id: 'osterhaus', name: 'Peter J. Osterhaus', title: 'Col., First Division', side: 'union', units: ['u_greusel', 'u_coler', 'u_welfley', 'u_bussey'] },
    { id: 'asboth', name: 'Alexander Asboth', title: 'Brig. Gen., Second Division', side: 'union', units: ['u_schaefer', 'u_elbert', 'u_nemett'] },
    { id: 'jcdavis', name: 'Jefferson C. Davis', title: 'Col., Third Division', side: 'union', units: ['u_white', 'u_pattison', 'u_davidson'] },
    { id: 'eacarr', name: 'Eugene A. Carr', title: 'Col., Fourth Division', side: 'union', units: ['u_dodge', 'u_vandever', 'u_jones', 'u_mcconnell', 'u_weston'] },
    { id: 'dodge', name: 'Grenville Dodge', title: "Col., Carr's 1st Brigade", side: 'union', units: ['u_dodge'] },
    { id: 'vandorn', name: 'Earl Van Dorn', title: 'Maj. Gen., Army of the West', side: 'confederate', at: { x: 17, y: 0 } },
    { id: 'price', name: 'Sterling Price', title: 'Maj. Gen., Missouri division and State Guard', side: 'confederate', units: ['c_little', 'c_slack', 'c_greene', 'c_clark', 'c_saunders', 'c_rains', 'c_wade', 'c_guibor', 'c_gates'] },
    { id: 'hlittle', name: 'Henry Little', title: 'Col., 1st Missouri Brigade', side: 'confederate', units: ['c_little'] },
    { id: 'mcculloch', name: 'Ben McCulloch', title: 'Brig. Gen., division commander', side: 'confederate', units: ['c_hebert', 'c_mcnair', 'c_embry', 'c_greer', 'c_stone', 'c_good'] },
    { id: 'mcintosh', name: 'James M. McIntosh', title: "Brig. Gen., McCulloch's cavalry", side: 'confederate', units: ['c_embry', 'c_greer', 'c_stone'] },
    { id: 'hebert', name: 'Louis Hébert', title: "Col., McCulloch's infantry", side: 'confederate', units: ['c_hebert', 'c_mcnair'] },
    { id: 'apike', name: 'Albert Pike', title: 'Brig. Gen., Department of Indian Territory', side: 'confederate', units: ['c_watie', 'c_drew'] },
    { id: 'watie', name: 'Stand Watie', title: 'Col., 2nd Cherokee Mounted Rifles', side: 'confederate', units: ['c_watie'] },
    { id: 'narrator', name: 'March 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You command the army of General Curtis in Arkansas: 10,500 men, more than half of them from Germany, and all of them a long way from their supplies.',
      'You have built a fine line of works above Little Sugar Creek, facing south. The enemy has gone around it in the night, and is behind you.',
      "Price is coming down the Telegraph Road to Elkhorn Tavern. Carr's division is on its way there, and is outnumbered by a good deal.",
      "McCulloch is on the Ford Road in the west, near Leetown. Osterhaus and Davis can stop him, if they are quick. When he is beaten, bring everybody to the tavern.",
      'VICTORY: Hold Elkhorn Tavern after turn 12 (stand on it, or have more health within 2 tiles of it), or break the Confederate army (reduce it below 10% strength).',
      'DEFEAT: The Confederates hold the tavern at the end, or your army falls below 10% strength.',
    ],
    confederate: [
      'You command the army of General Van Dorn, who is in an ambulance with a fever: 16,000 men, who have marched for three days in the snow on very little food.',
      "You are behind the Yankees, across their only road home. Price's Missourians are in the north, in Cross Timber Hollow. Take Elkhorn Tavern with them, and keep it.",
      "McCulloch's Texans, Arkansans and Louisianans, and Pike's Cherokee regiments, are on the other side of Big Mountain. They are to come along the Ford Road and meet you at the tavern.",
      'Do it today, if you can. By tomorrow the whole Union army will be at the tavern, with all of its guns.',
      'VICTORY: Hold Elkhorn Tavern after turn 12 (stand on it, or have more health within 2 tiles of it), or break the Union army (reduce it below 10% strength).',
      'DEFEAT: The Union holds the tavern at the end, or your army falls below 10% strength.',
    ],
  },

  nightfall: 'By noon on the second day it is settled who will be sleeping at the tavern.',

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Snow on the ground, and felled trees across the road. It has taken the Confederates all night to go eight miles, and half of them are still on the wrong side of the mountain.', places: ['Big Mountain'] },
        { speaker: 'vandorn', text: 'We are behind them, General Price! The whole of the Yankee army is facing the other way.', to: 'price' },
        { speaker: 'price', text: 'So are we, sir. Our wagons are behind them too.', to: 'vandorn' },
        { speaker: 'vandorn', text: 'Tell McCulloch not to follow us. He can take the short road, and meet us at the tavern.', to: 'price', places: ['Elkhorn Tavern', 'Ford Road'] },
      ],
    },
    {
      id: 'curtis_turns',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 1,
      lines: [
        { speaker: 'dodge', text: 'I had trees cut down across the Detour last night, sir. There was a noise of wagons on it.', to: 'curtis', places: ['Bentonville Detour'] },
        { speaker: 'curtis', text: 'Then the front is now the rear, and the rear is the front. Turn everybody around, gentlemen.' },
        { speaker: 'asboth', text: 'And our beautiful trenches?', to: 'curtis' },
        { speaker: 'curtis', text: 'They will be very useful if he goes around us again.', to: 'asboth' },
      ],
    },
    {
      id: 'foster',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && !!unit(s, 'u_greusel'),
      lines: [
        { speaker: 'osterhaus', text: 'I was sent to see if there is anybody on the Ford Road. There is. It is an army, and it is all going by in a row.', places: ['Ford Road'] },
        { speaker: 'sigel', text: 'How many are you?', to: 'osterhaus' },
        { speaker: 'osterhaus', text: 'Not enough. I am going to attack them, before they notice that.', to: 'sigel' },
      ],
    },
    {
      id: 'mcculloch_velvet',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 2 && !!unit(s, 'c_greer'),
      lines: [
        { speaker: 'mcintosh', text: 'There are three guns down there shooting at us, General. I have three thousand horsemen, and nothing to do.', to: 'mcculloch' },
        { speaker: 'mcculloch', text: 'Go and get them, then.', to: 'mcintosh' },
        { speaker: 'hebert', text: 'Should you not have a uniform on, sir? The men might lose sight of you.', to: 'mcculloch' },
        { speaker: 'mcculloch', text: 'It is black velvet, Colonel. They have never lost sight of it yet.', to: 'hebert' },
      ],
    },
    {
      id: 'carr_asks',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4 && (!!unit(s, 'u_dodge') || !!unit(s, 'u_vandever')),
      lines: [
        { speaker: 'eacarr', text: 'I have been hit three times, and they are coming up both sides of me. I must have reinforcements.', to: 'curtis', places: ['Williams Hollow'] },
        { speaker: 'curtis', text: 'Persevere.', to: 'eacarr' },
        { speaker: 'eacarr', text: 'Is that all?', to: 'curtis' },
        { speaker: 'curtis', text: 'I have also sent you my bodyguard, and a small cannon.', to: 'eacarr' },
      ],
    },
    {
      id: 'mcculloch_falls',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 5,
      lines: [
        { speaker: 'narrator', text: 'Ben McCulloch rides ahead through a strip of trees to see what is on the other side. It is a company of the 36th Illinois. Minutes later General McIntosh leads a charge through the same trees, and is killed too.' },
        { speaker: 'apike', text: 'Why has everybody stopped? Who is in command here?', to: 'hebert' },
        { speaker: 'narrator', text: 'Colonel Hébert is. He is in the woods with half of his men, and nobody has told him.' },
        { speaker: 'watie', text: 'Then we wait, or we go. Somebody should say which.', to: 'apike' },
      ],
    },
    {
      id: 'little_goes',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4 && !!unit(s, 'c_little'),
      lines: [
        { speaker: 'price', text: 'I am hit in the arm. It is nothing, I have another.' },
        { speaker: 'hlittle', text: 'We have been shooting at that hill for two hours, sir. May I go up it now?', to: 'price', places: ['Elkhorn Tavern'] },
        { speaker: 'price', text: 'General Van Dorn is still getting everybody into line.', to: 'hlittle' },
        { speaker: 'hlittle', text: 'I thought so. My brigade has started already.', to: 'price' },
      ],
    },
    {
      id: 'tavern_taken',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'confederate' && u.x === TAVERN.x && u.y === TAVERN.y),
      lines: [
        { speaker: 'hlittle', text: 'The tavern is ours! There is a family in the cellar.', places: ['Elkhorn Tavern'] },
        { speaker: 'price', text: 'Tell them that the shooting is nearly over.', to: 'hlittle' },
        { speaker: 'narrator', text: 'The Cox family stays in the cellar for two days.' },
      ],
    },
    {
      id: 'night',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7,
      lines: [
        { speaker: 'narrator', text: 'It gets dark, and very cold. Nobody lights a fire, because the enemy is three hundred yards away.' },
        { speaker: 'asboth', text: 'We are cut off, General. I must advise you to break out tonight, while we can.', to: 'curtis' },
        { speaker: 'curtis', text: 'I have looked at the map too. He is as cut off as we are, and he has less to eat.', to: 'asboth' },
      ],
    },
    {
      id: 'no_shells',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'price', text: 'The guns have a few rounds each, sir. Where is the ammunition train?', to: 'vandorn' },
        { speaker: 'vandorn', text: 'I sent for it. It cannot be more than an hour away.', to: 'price' },
        { speaker: 'hlittle', text: 'It is six hours away, General. Somebody ordered it back to Camp Stephens, to be safe.', to: 'vandorn' },
      ],
    },
    {
      id: 'sigel_guns',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8 && s.units.some((u) => u.side === 'union' && (u.type === 'artillery' || u.type === 'horse')),
      lines: [
        { speaker: 'osterhaus', text: 'There is a little hill in the prairie over there, sir. One could put twenty guns on it.', to: 'sigel' },
        { speaker: 'sigel', text: 'One could. I will aim them myself!', to: 'osterhaus' },
        { speaker: 'narrator', text: 'Franz Sigel has had many bad days in this war, and there are more to come. This is the good one.' },
      ],
    },
    {
      id: 'day_two',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 10,
      lines: [
        { speaker: 'jcdavis', text: 'You can see the whole army from here, end to end, with the flags out. I never saw that before.' },
        { speaker: 'curtis', text: 'So can they. Forward, all of you!', places: ['Elkhorn Tavern'] },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.55,
      lines: [
        { speaker: 'dodge', text: 'I have had three horses shot, and I am sitting on the fourth, and he does not like it.' },
        { speaker: 'curtis', text: 'Missouri is two hundred miles long, gentlemen, and there is nobody in it but us. Hold on.' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.5,
      lines: [
        { speaker: 'price', text: 'My boys have had nothing to eat since yesterday, and nothing to shoot since this morning.', to: 'vandorn' },
        { speaker: 'vandorn', text: 'There must be another road out of here.', to: 'price', places: ['Huntsville Road'] },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Because Fort Donelson was taken, the Confederates in the West have other things to think about, and the patrol that Sigel sent off to the west is back in time: Conrad and his Missourians are at Leetown.',
      unit: { id: 'u_conrad', side: 'union', type: 'infantry', name: "Sigel's Detachment (Conrad)", leader: 'Maj. Joseph Conrad', x: 5, y: 10, hp: 50, order: { kind: 'defend', x: 6, y: 9, radius: 2, untilTurn: 7 } },
    },
    confederate: {
      text: 'Because Fort Donelson held, more of the Indian Territory has made up its mind: Cooper and the Choctaw and Chickasaw regiment have caught up with Pike.',
      unit: { id: 'c_cooper', side: 'confederate', type: 'cavalry', name: '1st Choctaw and Chickasaw Mounted Rifles (Cooper)', leader: 'Col. Douglas Cooper', x: 1, y: 4, hp: 60, order: { kind: 'attack' } },
    },
  },

  outro: {
    union: [
      { speaker: 'sigel', text: 'I am going forward, not backward!' },
      { speaker: 'curtis', text: 'So I hear. He is going forward to Missouri. The enemy went the other way.' },
      { speaker: 'vandorn', text: 'I was not defeated, but only failed in my intentions.', to: 'price' },
      { speaker: 'price', text: 'The men have a saying about that, sir. "Nobody was whipped at Pea Ridge but Van Dorn."', to: 'vandorn' },
      { speaker: 'curtis', text: 'The scene is silent and sad. The vulture and the wolf now have the dominion, and the dead friends and foes sleep in the same lonely graves.' },
    ],
    confederate: [
      { speaker: 'price', text: 'That is the road to Missouri, boys! We are going home.', places: ['Telegraph Road'] },
      { speaker: 'vandorn', text: 'To St. Louis, General! And then Illinois!', to: 'price' },
      { speaker: 'hlittle', text: 'To breakfast first, sir. Has anybody found the wagons?', to: 'vandorn' },
    ],
  },
};
