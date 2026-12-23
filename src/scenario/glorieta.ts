// Battle of Glorieta Pass, March 28, 1862
//
// One tile is very roughly 300 yards near Pigeon's Ranch, and a great deal more at both ends: the wagons at Johnson's Ranch were about
// ten miles by road from Kozlowski's Ranch. North is up. A unit is one to three companies, a few guns, or a dozen wagons. The Santa Fe
// Trail runs through the pass from Johnson's Ranch in the west, past Pigeon's Ranch, toward Fort Union. Glorieta Mesa is along the south.
//
// Slough fought on the trail, and sent Chivington with a third of his men over the mesa. In the pass the Texans won. But Chivington came
// out on top of the cliff above Johnson's Ranch, with eighty wagons under him and hardly a guard. So both things decide the battle here:
// the Texans must get through the pass to Kozlowski's Ranch before dark, and lose if four of their six wagon parks are burned.
//
// Dialog is dramatized. The real words in it, as they were remembered:
//   Valle: his account of the battle, told to a traveler years later, with his accent left out here. "My watch was slow" is his
//   Chaves: "You are right on top of them", to Chivington
//   Chivington: that he had been offered a chaplain's place, and asked for a fighting one
// The Company of Santa Fe Gamblers, who called themselves the Brigands, was real, and so were the Union colonel's troubles with his own
// men. Louisa Canby did take in the wounded Texans at Santa Fe, and show them where the blankets were hidden. The rest is made up.
//
// Main sources: Wikipedia's "Battle of Glorieta Pass", "New Mexico campaign", the articles on the commanders, and
// William Whitford's "Colorado Volunteers in the Civil War" (1906). Which company stood where is partly a guess.
//
// Map legend:  .=meadow  ==Santa Fe Trail  f=piñon woods  h=mesa and ridges  ~=Glorieta Creek  F=ford  s=adobe walls  o=ranch  *=Kozlowski's Ranch

import type { AIOrder, GameState, Scenario, Side, UnitSpec } from '../engine/types';
import { GLORIETA_HISTORY } from './glorietaHistory';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
/** Waits here until turn `untilTurn`, when the computer plays. */
const until = (x: number, y: number, untilTurn: number, radius = 1): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
const guard = (x: number, y: number, radius = 1): AIOrder => ({ kind: 'defend', x, y, radius });

const WAGONS = ['c_wagons1', 'c_wagons2', 'c_wagons3', 'c_wagons4', 'c_wagons5', 'c_wagons6'];
const wagon = (n: number, name: string, leader: string, x: number, y: number): UnitSpec => ({ id: WAGONS[n - 1], side: 'confederate', type: 'wagon', name, leader, x, y, hp: 58, order: guard(x, y, 0) });
const burnt = (s: GameState) => WAGONS.filter((id) => !at(s, id)).length;
/** Down the cliff and among the wagons. */
const BURN: AIOrder = { kind: 'defend', x: 2, y: 8, radius: 3, hunt: WAGONS };

export const GLORIETA: Scenario = {
  id: 'glorieta-1862',
  title: 'Glorieta Pass',
  date: 'March 28, 1862',
  blurb:
    'The Confederacy wants the gold of Colorado and the harbors of California, and has sent a brigade of Texans to get them. They have Santa Fe. ' +
    'Now they are in the last pass before Fort Union, with everything they own in eighty wagons behind them. A regiment of miners has marched from Denver to stop them.',
  history: GLORIETA_HISTORY,
  terrainNames: { road: 'Santa Fe Trail', river: 'Glorieta Creek', hill: 'Mesa', lane: 'Adobe walls', house: 'Ranch', woods: 'Piñon woods' },
  width: 22,
  height: 15,
  map: [
    'hhfhhfhhhfhhhfhf.f..f.',
    'hfhhhfhhfhhfhhhf.f.f..',
    'fhhfhhhfhhfhhfh.f...f.',
    '.fhhfhhhfhhfhhf..f..f.',
    '..fhhfhhhf.hhh.f....f.',
    '...fhhhf.f..f..f..f...',
    '....fhhf..======......',
    '..o...=====.so.======*',
    '=======f..~~~~F~~f.o..',
    '.....f..~~~h.f..~~~~F~',
    '..f..hh.fhhh.hf.f..f..',
    '.f.hhhhfhhhhfhh..f..f.',
    'hhhhfhhhhfhhhhfh.f...f',
    'hhfhhhhfhhhhfhhhf..f..',
    'fhhhhfhhhhfhhhfhhf...f',
  ],
  labels: [
    { text: "Johnson's Ranch", aka: ['the wagons'], x: 2.6, y: 6.2, area: [[0, 7, 4, 9]] },
    { text: 'Apache Canyon', x: 6.4, y: 5, area: [[5, 7, 8, 8]] },
    { text: "Pigeon's Ranch", aka: ['the ranch', 'my ranch'], x: 13, y: 5, area: [[12, 6, 14, 7]] },
    { text: "Sharpshooters Ridge", aka: ['that ridge'], x: 12, y: 3, area: [[11, 3, 14, 4, 'h']] },
    { text: 'Artillery Hill', x: 10, y: 10.6, area: [[9, 9, 11, 11, 'h']] },
    { text: 'Glorieta Mesa', aka: ['the mesa'], x: 6, y: 13, area: [[0, 11, 15, 14, 'h']] },
    { text: 'Santa Fe Trail', aka: ['the trail'], x: 17.6, y: 6, area: [[0, 6, 20, 8, '=']] },
    { text: "Kozlowski's Ranch", x: 19.4, y: 8, area: [[19, 7, 21, 8, '*o=']] },
  ],
  firstSide: 'union',
  turnLimit: 13,
  turnLimitWinner: 'union',
  noRoutWhileWaiting: ['union'],
  routThreshold: { union: 0.2, confederate: 0.2 },
  objectives: [{ id: 'kozlowski', name: "Kozlowski's Ranch", x: 21, y: 7, owner: 'union', capturedBy: 'confederate' }],
  protect: { side: 'confederate', lose: 4, wagons: true },
  nightfall: "It is dark, and the road to Fort Union is still closed. The Texans have half a day's food.",

  units: [
    // ---- Union: Slough and Tappan, on the trail ----
    { id: 'u_kerber', side: 'union', type: 'infantry', name: '1st Colorado, Company I', leader: 'Lt. Charles Kerber', x: 12, y: 6, hp: 80, order: until(12, 5, 9) },
    { id: 'u_downing', side: 'union', type: 'infantry', name: '1st Colorado, Company D', leader: 'Capt. Jacob Downing', x: 12, y: 7, hp: 80, order: until(12, 7, 9) },
    { id: 'u_robbins', side: 'union', type: 'infantry', name: '1st Colorado, Company K', leader: 'Capt. Samuel Robbins', x: 13, y: 7, hp: 75, order: until(13, 7, 9) },
    { id: 'u_wilder', side: 'union', type: 'infantry', name: '1st Colorado, Company G', leader: 'Capt. William Wilder', x: 14, y: 6, hp: 80, order: { kind: 'defend', x: 13, y: 4, radius: 1, reserveFor: 'kozlowski' } },
    { id: 'u_sopris', side: 'union', type: 'infantry', name: '1st Colorado, Company C', leader: 'Capt. Richard Sopris', x: 16, y: 7, hp: 80, order: { kind: 'defend', x: 13, y: 9, radius: 1, reserveFor: 'kozlowski' } },
    { id: 'u_ritter', side: 'union', type: 'artillery', name: "Ritter's Battery", leader: 'Capt. John Ritter', x: 14, y: 7, hp: 75, order: guard(14, 7) },
    { id: 'u_claflin', side: 'union', type: 'artillery', name: "Claflin's Mountain Howitzers", leader: 'Lt. Ira Claflin', x: 15, y: 7, hp: 70, order: guard(14, 6) },
    { id: 'u_howland', side: 'union', type: 'cavalry', name: 'U.S. Regular Cavalry', leader: 'Capt. George Howland', x: 18, y: 7, hp: 70, order: { kind: 'defend', x: 17, y: 7, radius: 2, reserveFor: 'kozlowski' } },

    // ---- Confederate: Scurry, coming up the trail ----
    { id: 'c_pyron', side: 'confederate', type: 'infantry', name: '2nd Texas Mounted Rifles (on foot)', leader: 'Maj. Charles Pyron', x: 8, y: 6, hp: 78 },
    { id: 'c_raguet', side: 'confederate', type: 'infantry', name: '4th Texas, Left', leader: 'Maj. Henry Raguet', x: 8, y: 5, hp: 82 },
    { id: 'c_scurry', side: 'confederate', type: 'infantry', name: '4th Texas, Center', leader: 'Lt. Col. William Scurry', x: 9, y: 7, hp: 87 },
    { id: 'c_buckholts', side: 'confederate', type: 'infantry', name: '4th Texas, Reserve', leader: 'Capt. Charles Buckholts', x: 7, y: 7, hp: 78 },
    { id: 'c_shropshire', side: 'confederate', type: 'infantry', name: '5th Texas', leader: 'Maj. John Shropshire', x: 8, y: 8, hp: 82 },
    { id: 'c_shannon', side: 'confederate', type: 'infantry', name: '5th Texas, Company C', leader: 'Capt. Denman Shannon', x: 7, y: 9, hp: 73 },
    { id: 'c_jordan', side: 'confederate', type: 'infantry', name: '7th Texas', leader: 'Maj. Powhatan Jordan', x: 6, y: 7, hp: 82 },
    { id: 'c_brigands', side: 'confederate', type: 'sharpshooter', name: 'Company of Santa Fe Gamblers', leader: 'Capt. John Phillips', x: 9, y: 5, hp: 63 },
    { id: 'c_bradford', side: 'confederate', type: 'artillery', name: "Bradford's Guns", leader: 'Lt. James Bradford', x: 8, y: 7, hp: 73 },
    // ---- Confederate: at Johnson's Ranch ----
    { id: 'c_guard', side: 'confederate', type: 'infantry', name: 'Wagon Guard (cooks and the sick)', leader: 'Whoever is awake', x: 3, y: 9, hp: 49, order: guard(3, 9) },
    { id: 'c_gun', side: 'confederate', type: 'artillery', name: 'The gun left behind', leader: 'Pvt. Timothy Nettles', x: 3, y: 7, hp: 39, order: guard(3, 7, 0) },
    wagon(1, 'Ammunition Wagons', 'Powder, and nobody smoking', 1, 7),
    wagon(2, 'Food Wagons', 'All the food there is', 0, 8),
    wagon(3, 'Blanket Wagons', "General Sibley's blankets", 2, 8),
    wagon(4, 'Forage Wagons', 'Corn for five hundred mules', 1, 9),
    wagon(5, "Officers' Baggage", 'Trunks, and a small piano', 0, 6),
    wagon(6, 'Hospital Wagons', 'Bandages and whiskey', 2, 6),
  ],

  reinforcements: [
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_lewis', side: 'union', type: 'infantry', name: '5th U.S. Infantry', leader: 'Capt. William Lewis', x: 3, y: 14, hp: 80, order: BURN },
        { id: 'u_wynkoop', side: 'union', type: 'infantry', name: '1st Colorado, Company A', leader: 'Capt. Edward Wynkoop', x: 4, y: 14, hp: 80, order: BURN },
        { id: 'u_ford', side: 'union', type: 'infantry', name: "Ford's Coloradans", leader: 'Capt. James Ford', x: 2, y: 14, hp: 75, order: BURN },
        { id: 'u_chaves', side: 'union', type: 'sharpshooter', name: 'New Mexico Volunteers', leader: 'Lt. Col. Manuel Chaves', x: 5, y: 14, hp: 60, order: BURN },
      ],
    },
  ],

  characters: [
    { id: 'slough', name: 'John P. Slough', title: 'Col., 1st Colorado', side: 'union', at: { x: 17, y: 7 } },
    { id: 'tappan', name: 'Samuel F. Tappan', title: 'Lt. Col., 1st Colorado', side: 'union', units: ['u_downing', 'u_kerber', 'u_robbins', 'u_wilder', 'u_sopris'] },
    { id: 'chivington', name: 'John M. Chivington', title: 'Maj., 1st Colorado', side: 'union', units: ['u_wynkoop', 'u_lewis', 'u_ford'] },
    { id: 'mchaves', name: 'Manuel Chaves', title: 'Lt. Col., New Mexico Volunteers', side: 'union', units: ['u_chaves'] },
    { id: 'scurry', name: 'William R. Scurry', title: 'Lt. Col., 4th Texas', side: 'confederate', units: ['c_scurry', 'c_buckholts', 'c_jordan', 'c_bradford'] },
    { id: 'pyron', name: 'Charles L. Pyron', title: 'Maj., 2nd Texas Mounted Rifles', side: 'confederate', units: ['c_pyron', 'c_brigands'] },
    { id: 'raguet', name: 'Henry Raguet', title: 'Maj., 4th Texas', side: 'confederate', units: ['c_raguet'] },
    { id: 'shropshire', name: 'John Shropshire', title: 'Maj., 5th Texas', side: 'confederate', units: ['c_shropshire', 'c_shannon'] },
    { id: 'valle', name: 'Alexander Valle', title: "Owner of Pigeon's Ranch", side: 'neutral', at: { x: 13, y: 7 } },
    { id: 'narrator', name: 'March 1862', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You command the 1st Colorado, a regiment of miners that has marched 400 miles in two weeks, and what regular troops there are.",
      "The Texans are coming up the Santa Fe Trail, and there are more of them than of you. Hold them at Pigeon's Ranch as long as you can, then on the road behind it. They must not reach Kozlowski's Ranch.",
      "Major Chivington has taken 400 men over the mesa. On turn 5 they come out in the southwest, on top of the cliff over Johnson's Ranch.",
      'All that the Texans own is there, in six parks of wagons, and hardly anybody is watching it. Burn four.',
      "VICTORY: Burn four of the six wagon parks, or hold Kozlowski's Ranch until dark (the end of turn 13), or break the Confederate army (reduce it below 20% strength).",
      "DEFEAT: Lose Kozlowski's Ranch, or fall below 20% strength after turn 5.",
    ],
    confederate: [
      'You command the Texans. You have beaten the Yankees at Valverde, and taken Albuquerque and Santa Fe. One more fort, and the road to the gold fields is open.',
      "The enemy is at Pigeon's Ranch, behind adobe walls. Go around both ends of the line, along the ridge in the north and the creek in the south.",
      "Your wagons are at Johnson's Ranch behind you, with a few cooks, the sick, and one gun. They will be all right. Nobody could get down that cliff.",
      'If somebody does, about turn 5, you may want to have left a few more men there. There is no other food for a hundred miles.',
      "VICTORY: Capture Kozlowski's Ranch with infantry (it takes two or more turns) by the end of turn 13, or break the Union army (reduce it below 20% strength after turn 5).",
      'DEFEAT: Lose four of the six wagon parks, or be stopped until dark, or fall below 20% strength.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'Eleven in the morning, 7,500 feet up. The Coloradans have stopped at Pigeon\'s Ranch to fill their canteens. Some of them are not filling them with water.', places: ["Pigeon's Ranch"] },
        { speaker: 'tappan', text: 'Colonel, our pickets are coming back, and they are running.', to: 'slough' },
        { speaker: 'slough', text: 'The Texans are supposed to be in Apache Canyon, waiting to be attacked!', to: 'tappan', places: ['Apache Canyon'] },
        { speaker: 'scurry', text: 'I grew tired of waiting. Dismount, boys, and form across the canyon!', to: 'slough' },
      ],
    },
    {
      id: 'pigeon',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1,
      lines: [
        { speaker: 'valle', text: 'Gentlemen! This is a hotel! There is a wall there that I have only just finished.', to: '', places: ["Pigeon's Ranch"] },
        { speaker: 'narrator', text: 'Alexander Valle is from St. Louis, and speaks English with a French accent. They call him Pigeon because of the way he dances.' },
      ],
    },
    {
      id: 'gamblers',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && !!at(s, 'c_brigands'),
      lines: [
        { speaker: 'pyron', text: 'Those are the Santa Fe Gamblers. They joined us when we took the town. They call themselves the Brigands.', to: 'raguet' },
        { speaker: 'raguet', text: 'Can they shoot?', to: 'pyron' },
        { speaker: 'pyron', text: 'I would not play cards with a man who found out.', to: 'raguet' },
      ],
    },
    {
      id: 'preacher',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 3,
      lines: [
        { speaker: 'chivington', text: 'They offered to make me the chaplain. I told the governor that if I went, I wanted a fighting place and not a praying one.', to: 'mchaves', places: ['Glorieta Mesa'] },
        { speaker: 'mchaves', text: 'Then keep your voice down, Major. It carries, up here.', to: 'chivington' },
      ],
    },
    {
      id: 'own_men',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 4,
      lines: [
        { speaker: 'slough', text: 'Hold the walls, Tappan! I will be a little farther back, where I can see.', to: 'tappan' },
        { speaker: 'tappan', text: 'He says that he has to watch the enemy and his own regiment. He thinks some of the men mean to shoot him.' },
        { speaker: 'narrator', text: 'He really did think so. Several of them said later that they had thought about it too.' },
      ],
    },
    {
      id: 'cliff',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'mchaves', text: 'You are right on top of them, Major.', to: 'chivington', places: ["Johnson's Ranch"] },
        { speaker: 'chivington', text: 'Eighty wagons, and they are playing games down there. How do we get down?', to: 'mchaves' },
        { speaker: 'mchaves', text: 'A goat would go that way. A man goes the same way, but he complains.', to: 'chivington' },
      ],
    },
    {
      id: 'wagons_first',
      trigger: 'afterAction',
      when: (s) => burnt(s) >= 1,
      lines: [
        { speaker: 'chivington', text: 'Turn them over and burn them! All of it! And keep away from the one with the powder!', to: '', places: ["Johnson's Ranch"] },
        { speaker: 'scurry', text: 'What is that smoke behind us?' },
        { speaker: 'raguet', text: 'It looks like breakfast, sir. All of them until June.', to: 'scurry' },
      ],
    },
    {
      id: 'shropshire_charge',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4 && !!at(s, 'c_shropshire'),
      lines: [
        { speaker: 'shropshire', text: 'I will take the men around the south side, over that hill with the guns on it. I am six feet five, so they can follow my hat.', to: 'scurry', places: ['Artillery Hill'] },
        { speaker: 'narrator', text: 'In the real battle Major Shropshire was killed in front of his men on that slope. They found him in 1987, and knew him by how tall he was.' },
      ],
    },
    {
      id: 'ridge',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'confederate' && u.x >= 11 && u.x <= 14 && u.y >= 2 && u.y <= 4),
      lines: [
        { speaker: 'pyron', text: 'We have the ridge! You can hit a gunner from up here with a rock.', to: 'raguet', places: ['Sharpshooters Ridge'] },
        { speaker: 'tappan', text: 'They are above us. Get the batteries out, and somebody get the canteens.' },
      ],
    },
    {
      id: 'ranch_lost',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'confederate' && u.x >= 12 && u.x <= 14 && u.y === 7),
      lines: [
        { speaker: 'valle', text: 'The soldiers behind my wall have gone, and now there are other soldiers behind it. They drink the same whiskey.', to: '', places: ["Pigeon's Ranch"] },
        { speaker: 'scurry', text: 'Send the bill to Richmond.', to: 'valle' },
      ],
    },
    {
      id: 'watch_slow',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 8,
      lines: [
        { speaker: 'valle', text: 'They have fought six hours by my watch, and my watch is slow!', to: '' },
        { speaker: 'narrator', text: 'He told it that way for the rest of his life. It is still the best report of the battle.' },
      ],
    },
    {
      id: 'green',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'scurry', text: 'Where is Tom Green? He was to come up behind them with the 5th Texas.' },
        { speaker: 'pyron', text: 'He has gone around the mountains, sir. They are large mountains.', to: 'scurry' },
      ],
    },
    {
      id: 'kozlowski_near',
      trigger: 'afterAction',
      when: (s) => s.units.some((u) => u.side === 'confederate' && u.x >= 19),
      lines: [
        { speaker: 'slough', text: 'My orders were to stay at Fort Union. If they get by us here, there will be no fort to go back to.', to: 'tappan', places: ["Kozlowski's Ranch"] },
        { speaker: 'tappan', text: 'Then this would be a good place to disobey some more of them.', to: 'slough' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && !!at(s, 'u_downing') && s.units.filter((u) => u.side === 'union' && u.x > 8).reduce((a, u) => a + u.hp, 0) < 320,
      lines: [
        { speaker: 'tappan', text: 'We are miners. We can dig in, or we can stand up to them, but there are not enough of us to do both.', to: 'slough' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'confederate') < 0.55,
      lines: [
        { speaker: 'scurry', text: 'They told us these were store clerks from Denver. I have never seen clerks fight like this.', to: 'pyron' },
      ],
    },
  ],

  edge: {
    union: {
      text: "Because the Virginia was stopped at Hampton Roads, the War Department has time to read its mail from the West: Anthony's company comes down from Fort Union to join Slough.",
      unit: { id: 'u_anthony', side: 'union', type: 'infantry', name: '1st Colorado, Company E', leader: 'Capt. Scott Anthony', x: 17, y: 7, hp: 65, order: { kind: 'defend', x: 16, y: 7, radius: 2, reserveFor: 'kozlowski' } },
    },
    confederate: {
      text: "Because the Virginia broke the blockade at Hampton Roads, everybody in Texas has heard that the war is nearly won: Adair's company has come to be in at the end.",
      unit: { id: 'c_adair', side: 'confederate', type: 'infantry', name: '7th Texas, Company H', leader: 'Capt. Isaac Adair', x: 6, y: 8, hp: 65 },
    },
  },

  outro: {
    union: [
      { speaker: 'scurry', text: 'We had them. We had the pass, and the field, and all of their dead to bury. And now we have no supper.' },
      { speaker: 'chivington', text: 'There goes the conquest of California.', to: 'mchaves' },
      { speaker: 'narrator', text: 'The Texans walked back to Santa Fe, where Louisa Canby, whose husband commanded the other army, showed them where the blankets were hidden. About a third of the brigade never saw Texas again.' },
    ],
    confederate: [
      { speaker: 'scurry', text: 'Fort Union tomorrow, and Denver by the summer. Bring up the wagons.' },
      { speaker: 'valle', text: 'Colonel, about the wall.', to: 'scurry' },
      { speaker: 'narrator', text: 'In the real battle the Texans won the pass and lost their wagons. Without them they had to walk home. Nobody in gray ever came so far west with an army again.' },
    ],
  },
};
