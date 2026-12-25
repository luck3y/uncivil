// The assault on Vicksburg, May 22, 1863
//
// One tile is very roughly 350 yards. North is up. The Mississippi runs down the left side of the map, with the
// town on its bluffs. A line of forts goes around it on the land side: the 26th Louisiana Redoubt in the north, the
// Stockade Redan at the corner where the Graveyard Road comes in, then the works on the Jackson Road, the 2nd Texas
// Lunette on Baldwin's Ferry Road, the Railroad Redoubt and the Square Fort. The southern part of the line, where
// little happened that day, is left out, and so are the brigades in it.
//
// Grant attacked everywhere at ten in the morning, after four hours of shelling. Nothing gave way but one corner of
// the Railroad Redoubt, where a dozen or so men of the 22nd Iowa climbed in. General McClernand wrote to Grant that
// he had two forts and only needed a push. So everybody attacked again in the afternoon, and lost again.
//
// Dialog is dramatized. The real words in it:
//   McClernand: "The Stars and Stripes are flying over them" (his dispatch to Grant)
//   Sherman: "This is murder; order those troops back" (to Tuttle)
//   The soldiers: "Hardtack! Hardtack!" (shouted at Grant on May 21)
// That the ladders were too short, that Quinby's generals stood and argued, that the Iowans lifted each other over
// the wall and that Waul's Texans took the place back is recorded. That only unmarried men were taken as volunteers
// is an old story, often told. Everything else said here is made up.
//
// Main sources: Wikipedia's "Siege of Vicksburg" and "Railroad Redoubt", its two orders of battle, and the National
// Park Civil War Series, "The Campaign for Vicksburg".
//
// Map legend:  .=fields  ==road  #=railroad  f=woods and ravines  h=hill  ~=creek  F=ford  w=river  W=earthworks  *=Vicksburg

import type { GameState, Scenario, Side } from '../engine/types';
import { VICKSBURG_HISTORY } from './vicksburgHistory';

const left = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];
const at = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const hold = (x: number, y: number, radius = 0) => ({ kind: 'defend' as const, x, y, radius });
/** Waits here until turn `untilTurn`, as it did in the real battle, when the computer plays. */
const until = (x: number, y: number, untilTurn: number) => ({ kind: 'defend' as const, x, y, radius: 0, untilTurn });

export const VICKSBURG: Scenario = {
  id: 'vicksburg-1863',
  title: 'Vicksburg',
  date: 'May 22, 1863',
  blurb:
    'The Union Maj. Gen. Ulysses S. Grant has chased the Confederates into Vicksburg, their fortress on the Mississippi, and thinks that one good push will end it. He tried on Tuesday, and it did not. ' +
    'Today he will try everywhere at once, with ladders. Maj. Gen. John McClernand, who leads one of his corps, is sure that his part will go well, and has begun to write about it.',
  history: VICKSBURG_HISTORY,
  terrainNames: { river: 'Mint Spring Bayou', ford: 'Ford', fort: 'Earthworks', hill: 'Ridge', woods: 'Ravines', water: 'Mississippi River', rail: 'Southern Railroad' },
  width: 22,
  height: 15,
  map: [
    'www.f.f..f.f..f.=..f..',
    'www.~~F~~F~~f..f=.f..f',
    'wwwf..f.f..f.f..=..f..',
    'wwwWWWWWWWWWWWf.=.f..f',
    'www.=..f....hW===f..f.',
    'www.=......h.W..f.f..f',
    'www.*....f..hW..f.f...',
    'www.*========W========',
    'www.=..f...h.W..f..f.=',
    'www.=.....f..W.f...f..',
    'www.=..h.=====W=======',
    'www.=#*#######W#######',
    'www.=.f..f..f.W.f..f..',
    'wwwh=..f..h..W..f.f..f',
    'www.=WWWWWWWWf..f..f..',
  ],
  labels: [
    { text: 'Vicksburg', aka: ['the town'], x: 5.3, y: 6, area: [[4, 6, 4, 7]] },
    { text: 'The depot', x: 6, y: 10.4, area: [[6, 11, 6, 11]] },
    { text: 'Stockade Redan', aka: ['that redan'], x: 11.6, y: 2.5, area: [[12, 3, 13, 4]] },
    { text: 'Great Redoubt', x: 12, y: 7.6, area: [[13, 6, 13, 8]] },
    { text: '2nd Texas Lunette', x: 15.7, y: 9.5, area: [[14, 10, 14, 10]] },
    { text: 'Railroad Redoubt', aka: ['the redoubt'], x: 15.9, y: 11.5, area: [[14, 11, 14, 12]] },
    { text: 'Graveyard Road', x: 17.8, y: 1.5, area: [[16, 0, 16, 4], [14, 4, 15, 4]] },
    { text: 'Jackson Road', x: 20, y: 6.5, area: [[14, 7, 21, 7]] },
    { text: 'Mississippi River', aka: ['the river'], x: 1, y: 5, area: [[0, 0, 2, 14]] },
  ],
  firstSide: 'union',
  turnLimit: 13,
  turnLimitWinner: 'confederate',
  nightfall: 'The Confederate line held. General Grant sends for shovels, and the siege begins.',
  routThreshold: { union: 0.28, confederate: 0.2 },
  objectives: [
    { id: 'town', name: 'Vicksburg', x: 4, y: 7, owner: 'confederate', capturedBy: 'union' },
    { id: 'depot', name: 'The depot', x: 6, y: 11, owner: 'confederate', capturedBy: 'union' },
  ],
  aground: ['u_mortars'],
  mortars: ['u_mortars'],

  units: [
    // ---- Union, north: Sherman's Fifteenth Corps ----
    { id: 'u_thayer', side: 'union', type: 'infantry', name: "Steele's 3rd Brigade (Thayer)", leader: 'Brig. Gen. John M. Thayer', x: 7, y: 0, hp: 79, order: until(7, 0, 7) },
    { id: 'u_woods', side: 'union', type: 'infantry', name: "Steele's 2nd Brigade (Woods)", leader: 'Col. Charles R. Woods', x: 10, y: 0, hp: 79, order: until(10, 0, 7) },
    { id: 'u_hope', side: 'union', type: 'engineer', name: 'The Forlorn Hope', leader: '150 volunteers with ladders', x: 16, y: 3, hp: 45 },
    { id: 'u_ewing', side: 'union', type: 'infantry', name: "Blair's 3rd Brigade (Ewing)", leader: 'Brig. Gen. Hugh Ewing', x: 16, y: 2, hp: 76 },
    { id: 'u_gasmith', side: 'union', type: 'infantry', name: "Blair's 1st Brigade (Giles Smith)", leader: 'Col. Giles A. Smith', x: 17, y: 4, hp: 76 },
    { id: 'u_tksmith', side: 'union', type: 'infantry', name: "Blair's 2nd Brigade (Kilby Smith)", leader: 'Col. Thomas Kilby Smith', x: 17, y: 5, hp: 79 },
    { id: 'u_mower', side: 'union', type: 'infantry', name: "Tuttle's 2nd Brigade (Mower)", leader: 'Brig. Gen. Joseph Mower', x: 16, y: 0, hp: 79, order: until(16, 1, 4) },
    { id: 'u_xvguns', side: 'union', type: 'artillery', name: "Sherman's Guns", leader: 'Fifteenth Corps artillery', x: 15, y: 2, hp: 79 },
    // ---- Union, center: McPherson's Seventeenth Corps ----
    { id: 'u_ransom', side: 'union', type: 'infantry', name: "McArthur's 2nd Brigade (Ransom)", leader: 'Brig. Gen. Thomas Ransom', x: 17, y: 6, hp: 79 },
    { id: 'u_jesmith', side: 'union', type: 'infantry', name: "Logan's 1st Brigade (J. E. Smith)", leader: 'Brig. Gen. John E. Smith', x: 16, y: 7, hp: 79 },
    { id: 'u_jdstevenson', side: 'union', type: 'infantry', name: "Logan's 3rd Brigade (Stevenson)", leader: 'Brig. Gen. John D. Stevenson', x: 16, y: 8, hp: 79 },
    { id: 'u_leggett', side: 'union', type: 'infantry', name: "Logan's 2nd Brigade (Leggett)", leader: 'Brig. Gen. Mortimer Leggett', x: 18, y: 7, hp: 79, order: until(17, 7, 4) },
    { id: 'u_degolyer', side: 'union', type: 'artillery', name: "Logan's Guns (De Golyer)", leader: 'Capt. Samuel De Golyer', x: 17, y: 7, hp: 79 },
    { id: 'u_sanborn', side: 'union', type: 'infantry', name: "Quinby's 1st Brigade (Sanborn)", leader: 'Col. John Sanborn', x: 18, y: 9, hp: 79, order: until(18, 9, 6) },
    { id: 'u_boomer', side: 'union', type: 'infantry', name: "Quinby's 3rd Brigade (Boomer)", leader: 'Col. George Boomer', x: 19, y: 8, hp: 79, order: until(19, 8, 6) },
    // ---- Union, south: McClernand's Thirteenth Corps ----
    { id: 'u_burbridge', side: 'union', type: 'infantry', name: "A. J. Smith's 1st Brigade (Burbridge)", leader: 'Brig. Gen. Stephen Burbridge', x: 17, y: 9, hp: 79 },
    { id: 'u_benton', side: 'union', type: 'infantry', name: "Carr's 1st Brigade (Benton)", leader: 'Brig. Gen. William Benton', x: 17, y: 10, hp: 79 },
    { id: 'u_lawler', side: 'union', type: 'infantry', name: "Carr's 2nd Brigade (Lawler)", leader: 'Brig. Gen. Michael Lawler', x: 17, y: 11, hp: 76 },
    { id: 'u_landram', side: 'union', type: 'infantry', name: "A. J. Smith's 2nd Brigade (Landram)", leader: 'Col. William Landram', x: 18, y: 12, hp: 79 },
    { id: 'u_keigwin', side: 'union', type: 'infantry', name: "Osterhaus's 1st Brigade (Keigwin)", leader: 'Col. James Keigwin', x: 17, y: 13, hp: 79 },
    { id: 'u_lindsey', side: 'union', type: 'infantry', name: "Osterhaus's 2nd Brigade (Lindsey)", leader: 'Col. Daniel Lindsey', x: 18, y: 13, hp: 79 },
    { id: 'u_xiiiguns', side: 'union', type: 'artillery', name: "McClernand's Guns", leader: 'Thirteenth Corps artillery', x: 18, y: 11, hp: 79 },
    // ---- Union: Porter's fleet ----
    { id: 'u_fleet', side: 'union', type: 'ironclad', name: "Porter's Ironclads", leader: 'Rear Adm. David D. Porter', x: 1, y: 14, hp: 68, order: hold(1, 13, 1) },
    { id: 'u_mortars', side: 'union', type: 'gunboat', name: 'Mortar Boats', leader: 'Mississippi Squadron', x: 0, y: 3, hp: 53 },

    // ---- Confederate, north: M. L. Smith ----
    { id: 'c_vaughn', side: 'confederate', type: 'infantry', name: "Vaughn's Tennesseans", leader: 'Brig. Gen. John C. Vaughn', x: 4, y: 3, hp: 80, order: hold(5, 3, 1) },
    { id: 'c_baldwin', side: 'confederate', type: 'infantry', name: "Baldwin's Brigade", leader: 'Brig. Gen. William Baldwin', x: 7, y: 3, hp: 90, order: hold(7, 3, 1) },
    { id: 'c_shoup', side: 'confederate', type: 'infantry', name: "Shoup's Louisianans", leader: 'Brig. Gen. Francis Shoup', x: 10, y: 3, hp: 95, order: hold(10, 3) },
    { id: 'c_smithguns', side: 'confederate', type: 'artillery', name: "Smith's Guns (McNally)", leader: 'Capt. Francis McNally', x: 9, y: 3, hp: 90, order: hold(9, 3) },
    // ---- Confederate, center: Forney ----
    { id: 'c_36ms', side: 'confederate', type: 'infantry', name: "Hébert's Left (36th Mississippi)", leader: 'Brig. Gen. Louis Hébert', x: 13, y: 4, hp: 95, order: hold(13, 4) },
    { id: 'c_3la', side: 'confederate', type: 'infantry', name: "Hébert's Right (3rd Louisiana)", leader: 'Brig. Gen. Louis Hébert', x: 13, y: 7, hp: 95, order: hold(13, 7) },
    { id: 'c_hebertguns', side: 'confederate', type: 'artillery', name: "Forney's Guns", leader: 'Forney\'s division artillery', x: 12, y: 6, hp: 90, order: hold(12, 6) },
    { id: 'c_moore', side: 'confederate', type: 'infantry', name: "Moore's Brigade", leader: 'Brig. Gen. John C. Moore', x: 13, y: 9, hp: 95, order: hold(13, 9, 1) },
    { id: 'c_2tx', side: 'confederate', type: 'infantry', name: '2nd Texas (Ashbel Smith)', leader: 'Col. Ashbel Smith', x: 14, y: 10, hp: 95, order: hold(14, 10) },
    // ---- Confederate, south: Stevenson ----
    { id: 'c_sdlee', side: 'confederate', type: 'infantry', name: "S. D. Lee's Alabamians", leader: 'Brig. Gen. Stephen D. Lee', x: 14, y: 11, hp: 95, order: hold(14, 11) },
    { id: 'c_cumming', side: 'confederate', type: 'infantry', name: "Cumming's Georgians", leader: 'Brig. Gen. Alfred Cumming', x: 13, y: 13, hp: 90, order: hold(13, 13, 1) },
    { id: 'c_leeguns', side: 'confederate', type: 'artillery', name: "Stevenson's Guns", leader: 'Stevenson\'s division artillery', x: 13, y: 12, hp: 90, order: hold(13, 12) },
    { id: 'c_waul', side: 'confederate', type: 'infantry', name: "Waul's Texas Legion", leader: 'Col. Thomas Waul', x: 11, y: 11, hp: 90, order: hold(12, 11, 2) },
    // ---- Confederate: Bowen's division, in reserve ----
    { id: 'c_cockrell', side: 'confederate', type: 'infantry', name: 'Missouri Brigade (Cockrell)', leader: 'Col. Francis Cockrell', x: 11, y: 5, hp: 95, order: hold(12, 5, 2) },
    { id: 'c_green', side: 'confederate', type: 'infantry', name: "Green's Brigade", leader: 'Brig. Gen. Martin Green', x: 10, y: 8, hp: 90, order: hold(12, 9, 2) },
    // ---- Confederate: the river batteries ----
    { id: 'c_river', side: 'confederate', type: 'artillery', name: 'River Batteries (Higgins)', leader: 'Col. Edward Higgins', x: 3, y: 9, hp: 85, order: hold(3, 9) },
    { id: 'c_engineers', side: 'confederate', type: 'engineer', name: 'Lockett\'s Working Parties', leader: 'Maj. Samuel Lockett', x: 12, y: 5, hp: 55, order: { kind: 'defend', x: 12, y: 7, radius: 3 } },
  ],

  reinforcements: [],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Maj. Gen., Army of the Tennessee', side: 'union', at: { x: 20, y: 6 } },
    { id: 'sherman', name: 'William T. Sherman', title: 'Maj. Gen., Fifteenth Corps', side: 'union', units: ['u_hope', 'u_ewing', 'u_gasmith', 'u_tksmith', 'u_mower', 'u_xvguns'] },
    { id: 'steele', name: 'Frederick Steele', title: 'Maj. Gen., 1st Division, Fifteenth Corps', side: 'union', units: ['u_thayer', 'u_woods'] },
    { id: 'mcpherson', name: 'James B. McPherson', title: 'Maj. Gen., Seventeenth Corps', side: 'union', units: ['u_ransom', 'u_sanborn', 'u_boomer'] },
    { id: 'logan', name: 'John A. Logan', title: 'Maj. Gen., infantry division', side: 'union', units: ['u_jesmith', 'u_jdstevenson', 'u_leggett', 'u_degolyer'] },
    { id: 'mcclernand', name: 'John McClernand', title: 'Maj. Gen., Thirteenth Corps', side: 'union', units: ['u_burbridge', 'u_benton', 'u_landram', 'u_keigwin', 'u_lindsey', 'u_xiiiguns'] },
    { id: 'jegriffith', name: 'Joseph E. Griffith', title: 'Sgt., 22nd Iowa', side: 'union', units: ['u_lawler'] },
    { id: 'ddporter', name: 'David D. Porter', title: 'Rear Adm., Mississippi Squadron', side: 'union', units: ['u_fleet', 'u_mortars'] },
    { id: 'pemberton', name: 'John C. Pemberton', title: 'Lt. Gen., Army of Vicksburg', side: 'confederate', units: ['c_river', 'c_cockrell', 'c_green'], at: { x: 5, y: 7 } },
    { id: 'martinsmith', name: 'Martin L. Smith', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_vaughn', 'c_baldwin', 'c_shoup', 'c_smithguns'] },
    { id: 'jhforney', name: 'John H. Forney', title: 'Maj. Gen., infantry division', side: 'confederate', units: ['c_36ms', 'c_3la', 'c_hebertguns', 'c_moore', 'c_2tx'] },
    { id: 'sdlee', name: 'Stephen D. Lee', title: 'Brig. Gen., infantry brigade', side: 'confederate', units: ['c_sdlee', 'c_leeguns', 'c_cumming'] },
    { id: 'waul', name: 'Thomas N. Waul', title: "Col., Waul's Texas Legion", side: 'confederate', units: ['c_waul'] },
    { id: 'narrator', name: 'May 1863', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      'You are Maj. Gen. Ulysses S. Grant, and your whole army attacks Vicksburg at ten o\'clock, from the right of the map. Everybody has set his watch by yours.',
      'Break the Confederate line in one place, and get men through it to the town of Vicksburg, on the left, or to the railroad depot, at the bottom left.',
      'Men behind earthworks lose far less than men in front of them. Shell a fort first, and then attack it from two or three sides at once.',
      'Maj. Gen. William T. Sherman\'s corps attacks down the Graveyard Road at the top, Maj. Gen. James McPherson\'s along the Jackson Road in the middle, and Maj. Gen. John McClernand\'s along the railroad at the bottom.',
      'The mortar boats in the river can fire 7 tiles inland, but cannot move.',
      'VICTORY: If you capture Vicksburg or the depot with infantry (it takes two or more turns), or if you reduce the Confederate army below 20% of its strength, then you have won.',
      'DEFEAT: If you fail to win within 13 turns, or if your army falls below 28% of its strength, then you will lose.',
    ],
    confederate: [
      'You are Lt. Gen. John Pemberton, and you defend Vicksburg. Your army ran from the Yankees on Sunday. It is not going to run today, because there is nowhere left to go.',
      'Your forts and trenches are good. Maj. Gen. Martin Luther Smith has had a year to build them. Stay in them.',
      "Brig. Gen. John Bowen's two brigades and Col. Thomas Waul's Texans are your reserve, behind the line. Send them to the place that is about to break, and then to the next one.",
      'The enemy will come everywhere at once. The Railroad Redoubt, a fort at the bottom right of your line, is the weakest corner.',
      'If a fort is lost, take it back at once, before more Yankees follow the first ones into it.',
      'VICTORY: If you still hold Vicksburg and the depot after 13 turns, or if you reduce the Union army below 28% of its strength, then you have won.',
      'DEFEAT: If you lose Vicksburg or the depot, or if your army falls below 20% of its strength, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: 'It is morning, east of Vicksburg. Yesterday a Union soldier looked up as General Grant rode by, and said, "Hardtack." Soon the whole line was shouting "Hardtack! Hardtack!" at the commanding general. They got their bread, with coffee and beans.' },
        { speaker: 'grant', text: 'We attack the forts at ten o\'clock, gentlemen. All of you at once, and no waiting for one another.' },
        { speaker: 'mcclernand', text: 'My corps will be in Vicksburg by eleven, General Grant. I have written the announcement already.', to: 'grant', places: ['Vicksburg'] },
        { speaker: 'martinsmith', text: 'I was born in New York, General Pemberton, and I built every yard of these forts. I should like to see the Yankees get over them.', to: 'pemberton' },
      ],
    },
    {
      id: 'forlorn_hope',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 1 && !!at(s, 'u_hope'),
      lines: [
        { speaker: 'narrator', text: 'Down the Graveyard Road come 150 Union volunteers with planks and ladders, to make a way over the ditch of the fort called Stockade Redan. Married men, it is said, were not accepted.', places: ['Graveyard Road'] },
        { speaker: 'jhforney', text: 'The Yankees are carrying a bridge.' },
      ],
    },
    {
      id: 'short_ladders',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2 && !!at(s, 'u_jdstevenson'),
      lines: [
        { speaker: 'logan', text: 'My men are in the ditch of the Great Redoubt, General McPherson, and the ladders do not reach the top.', to: 'mcpherson', places: ['Great Redoubt'] },
        { speaker: 'mcpherson', text: 'Who measured the ladders, General Logan?', to: 'logan' },
        { speaker: 'logan', text: 'Somebody who was not coming along, sir.', to: 'mcpherson' },
      ],
    },
    {
      id: 'griffith',
      trigger: 'afterAction',
      when: (s) => { const u = at(s, 'u_lawler'); return !!u && u.x <= 15 && u.y >= 10 && u.y <= 13; },
      lines: [
        { speaker: 'jegriffith', text: 'We have no ladders for this wall at all, Iowa. All right. You stand on him, and I will stand on you.', places: ['Railroad Redoubt'] },
        { speaker: 'sdlee', text: 'There are Iowans climbing into the Railroad Redoubt. Colonel Waul, bring your Texans!', to: 'waul' },
        { speaker: 'waul', text: 'I see them, General Lee. Texas will ask them to leave.', to: 'sdlee' },
      ],
    },
    {
      id: 'dispatch',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'mcclernand', text: 'General Grant, my corps holds part of two of their forts. "The Stars and Stripes are flying over them." One more push along the whole line!', to: 'grant' },
        { speaker: 'grant', text: 'I have a good view of those forts from here, General Sherman, and I do not see that he holds them.', to: 'sherman' },
        { speaker: 'sherman', text: 'General McClernand has put it in writing. We cannot very well ignore it.', to: 'grant' },
        { speaker: 'grant', text: 'No. I expect that he has already sent the newspapers a copy. Attack again, all of you, and General McPherson will lend him General Quinby\'s division.' },
      ],
    },
    {
      id: 'quinby',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'narrator', text: "In the real battle General Quinby's Union division stood in a hollow for hours, while its officers discussed whether to attack." },
        { speaker: 'pemberton', text: 'What are those Yankees in the hollow doing, General Forney?', to: 'jhforney' },
        { speaker: 'jhforney', text: 'They are voting, by the look of it, General Pemberton.', to: 'pemberton' },
      ],
    },
    {
      id: 'steele_ready',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 7 && (!!at(s, 'u_woods') || !!at(s, 'u_thayer')),
      lines: [
        { speaker: 'steele', text: 'My division has got to its place at last, General Sherman. It was a mile, and it took all morning. The ravines here have ravines in them.', to: 'sherman' },
        { speaker: 'sherman', text: 'Then attack up the last one, General Steele, and mind the Louisianans at the top.', to: 'steele' },
      ],
    },
    {
      id: 'murder',
      trigger: 'afterAction',
      when: (s) => s.turn >= 5 && (at(s, 'u_mower')?.hp ?? 0) < 60,
      lines: [
        { speaker: 'sherman', text: 'This is murder; order those troops back.' },
      ],
    },
    {
      id: 'porter',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: [
        { speaker: 'ddporter', text: 'My mortar boats have thrown shells into Vicksburg all night and all day. The people have started digging caves.', places: ['Vicksburg'] },
        { speaker: 'pemberton', text: 'My landlady has moved into a cave with two rooms and a shelf.' },
      ],
    },
    {
      id: 'evening',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 9,
      lines: [
        { speaker: 'pemberton', text: 'We need only hold out until dark, General Smith. What have we got left to eat in Vicksburg?', to: 'martinsmith' },
        { speaker: 'martinsmith', text: 'Six weeks of peas, General Pemberton. I advise you not to ask what is in the bread.', to: 'pemberton' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'union') < 0.6,
      lines: [
        { speaker: 'mcpherson', text: 'My men cannot get into the forts, General Grant, and they cannot get back. They are lying against the walls, throwing back the grenades.', to: 'grant' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.55,
      lines: [
        { speaker: 'pemberton', text: 'I was born in Philadelphia. They already say in Richmond that I mean to sell Vicksburg to the Yankees. Hold the line, General Forney!', to: 'jhforney' },
      ],
    },
  ],

  // McGinnis's brigade was near by, in reserve. Featherston's was outside, with Loring, who had marched away from Champion Hill.
  edge: {
    union: {
      text: "Because General Grant won at Champion Hill, General Hovey's men have had time to catch their breath: General George McGinnis's brigade joins the attack.",
      unit: { id: 'u_mcginnis', side: 'union', type: 'infantry', name: "Hovey's 1st Brigade (McGinnis)", leader: 'Brig. Gen. George McGinnis', x: 19, y: 11, hp: 69 },
    },
    confederate: {
      text: "Because you won at Champion Hill, General Loring's division was not lost on the way back: General Winfield Featherston's Mississippians are inside the forts.",
      unit: { id: 'c_featherston', side: 'confederate', type: 'infantry', name: "Featherston's Mississippians", leader: 'Brig. Gen. Winfield Featherston', x: 9, y: 11, hp: 80, order: hold(10, 10, 2) },
    },
  },

  outro: {
    union: [
      { speaker: 'grant', text: 'The Confederate line is broken, and Vicksburg is ours. Is the Mississippi open now, Admiral Porter?', to: 'ddporter' },
      { speaker: 'ddporter', text: 'From Minnesota to the sea, General, but for Port Hudson, which General Banks is supposed to be seeing to.', to: 'grant' },
      { speaker: 'mcclernand', text: 'I should like it noted that my corps was first into Vicksburg.' },
      { speaker: 'narrator', text: 'In the real battle this attack failed, and it took 42 days more. General Grant sent General McClernand home for boasting in the newspapers. Vicksburg surrendered on the Fourth of July.' },
    ],
    confederate: [
      { speaker: 'waul', text: 'The Yankees are going back, General Pemberton. They left their ladders, and a good many of their friends.', to: 'pemberton', places: ['Railroad Redoubt'] },
      { speaker: 'grant', text: 'We will not attack those forts again, General Sherman. Send for shovels. We will stay here until they are hungry.', to: 'sherman' },
      { speaker: 'narrator', text: 'In the real battle more than three thousand Union men were lost, and fewer than five hundred Confederates. Then the digging began. The people of Vicksburg lived in caves and ate mules until the Fourth of July.' },
    ],
  },
};
