// Battle of Sailor's Creek, April 6, 1865
//
// One tile is very roughly 400 yards, and north is up. A unit is a brigade, or a group of batteries; the Confederate brigades are hardly
// bigger than regiments by now. Lee's army is marching west to find something to eat, on one road, behind its own wagons. Sheridan has got
// in front of the middle of it. It was three battles at once: Ewell at the Hillsman house, Anderson at Marshall's Crossroads, and Gordon by
// the double bridges. The west edge of the map is the way to Rice's Station, where Lee is waiting.
//
// Real, or told by those who were there: "My God, has the army dissolved?" and what Mahone and Lee said next; Tom Custer's words with the
// flag, and that his brother had to put him under arrest to get him to a doctor; that Tucker's sailors aimed at Keifer when he rode up to
// accept their surrender, and that Tucker stopped them. Sheridan's "If the thing is pressed" was a dispatch to Grant that night, and
// Lincoln answered it the next day. The rest is made up.
//
// There are jokes here about generals, wagons and sailors in a swamp. There are none about how hungry the men were.
//
// Main source: Wikipedia's "Battle of Sailor's Creek".
//
// Map legend:  .=fields  ==road  f=woods  h=hill  ~=Little Sailor's Creek and Big Sailor's Creek  F=ford  B=bridge  o=house

import type { AIOrder, GameState, Scenario, Side } from '../engine/types';
import { SAILORS_CREEK_HISTORY } from './sailorscreekHistory';

const unit = (s: GameState, id: string) => s.units.find((u) => u.id === id);
const side = (s: GameState, sd: Side) => s.units.filter((u) => u.side === sd);
const left = (s: GameState, sd: Side) => side(s, sd).reduce((a, u) => a + u.hp, 0) / s.fielded[sd];

const at = (x: number, y: number, radius: number, untilTurn?: number): AIOrder => ({ kind: 'defend', x, y, radius, untilTurn });
const GO: AIOrder = { kind: 'exit' };

export const SAILORS_CREEK: Scenario = {
  id: 'sailors-creek-1865',
  title: "Sailor's Creek",
  date: 'April 6, 1865',
  blurb:
    "Richmond has fallen. What is left of General Lee's army is marching west through Virginia, day and night, toward a train with food on it. In the mud by Sailor's Creek the column has come apart in the middle, " +
    'and the Union general Philip Sheridan has ridden into the gap. Behind it, two more Union corps are coming down the road.',
  history: SAILORS_CREEK_HISTORY,
  terrainNames: { river: "Sailor's Creek", house: 'Hillsman house' },
  width: 22,
  height: 15,
  map: [
    'f.f..~.f..f..f.f...f.f',
    '.f..f~~~~.f.f..f..f.f.',
    '=====B==B========..f..',
    '.f.f.~f.~.f.f.f.=.f..f',
    'f...~~..~~.f.ff.=..f.f',
    '..f.~.ff.~f..f..======',
    '.f..~f...~~.f.f.=.f..f',
    'f...~.hh..~..o.==..f.f',
    '.f.~~.hhh.~.====f.f..f',
    '..f~..====F==.f..f..f.',
    'f..~f.=hhf~f..f.f...f.',
    '..f~..=.f.~..f..f.f..f',
    '===F======F===========',
    'f..~.f=.f.~f..f..f..f.',
    '.f.~..=.f.~..f...f.f..',
  ],
  labels: [
    { text: 'Double bridges', aka: ['the bridges'], x: 6.5, y: 2.7, area: [[5, 2, 8, 2]] },
    { text: 'Jamestown Road', x: 13, y: 1.4, area: [[9, 2, 16, 2], [16, 3, 16, 4]] },
    { text: "Holt's Corner", x: 15.6, y: 5.4, area: [[16, 5, 16, 5]] },
    { text: 'To Deatonville', x: 19.7, y: 4.4, area: [[17, 5, 21, 5]] },
    { text: 'Hillsman house', x: 12.6, y: 6.4, area: [[13, 7, 13, 7]] },
    { text: "Little Sailor's Creek", aka: ['the creek'], x: 11.6, y: 10.5, area: [[8, 1, 10, 14, '~F']] },
    { text: "Marshall's Crossroads", aka: ['the crossroads'], x: 6.6, y: 11.4, area: [[6, 12, 6, 12]] },
    { text: "Pride's Church Road", x: 18.6, y: 12.8, area: [[11, 12, 21, 12]] },
    { text: "Rice's Station", aka: ['the station'], x: 1.8, y: 11.4, area: [[0, 12, 2, 12]] },
  ],
  firstSide: 'confederate',
  turnLimit: 12,
  turnLimitWinner: 'union',
  nights: [12],
  routThreshold: { union: 0.1, confederate: 0.42 }, // those who get away count as kept
  noRoutWhileWaiting: ['union', 'confederate'],
  objectives: [],
  exit: { side: 'confederate', x: 0, by: 'the west edge', need: 8, what: "Lee's rear guard" },
  nightfall: "It is dark, and too few of them have come out of the valley of Sailor's Creek. Lee has lost a quarter of his army in one afternoon.",

  units: [
    // ---- Confederate: Anderson's two divisions, at the head of the column ----
    { id: 'c_huger', side: 'confederate', type: 'artillery', name: "Huger's Guns", leader: 'Lt. Col. Frank Huger', x: 11, y: 9, hp: 60, order: GO },
    { id: 'c_wallace', side: 'confederate', type: 'infantry', name: "Wallace's South Carolinians", leader: 'Brig. Gen. William Wallace', x: 13, y: 8, hp: 60, order: GO },
    { id: 'c_wise', side: 'confederate', type: 'infantry', name: "Wise's Virginians", leader: 'Brig. Gen. Henry A. Wise', x: 12, y: 9, hp: 60, order: GO },
    { id: 'c_ransom', side: 'confederate', type: 'infantry', name: "Ransom's North Carolinians", leader: 'Brig. Gen. Matt Ransom', x: 14, y: 9, hp: 50, order: GO },
    { id: 'c_moody', side: 'confederate', type: 'infantry', name: "Moody's Alabamians", leader: 'Brig. Gen. Young Moody', x: 15, y: 8, hp: 50, order: GO },
    { id: 'c_corse', side: 'confederate', type: 'infantry', name: "Corse's Virginians", leader: 'Brig. Gen. Montgomery Corse', x: 14, y: 7, hp: 50, order: GO },
    { id: 'c_hunton', side: 'confederate', type: 'infantry', name: "Hunton's Virginians", leader: 'Brig. Gen. Eppa Hunton', x: 16, y: 7, hp: 60, order: GO },
    { id: 'c_steuart', side: 'confederate', type: 'infantry', name: "Steuart's Brigade", leader: 'Brig. Gen. George H. Steuart', x: 16, y: 6, hp: 50, order: GO },
    // ---- Confederate: Ewell's corps, the garrison of Richmond ----
    { id: 'c_simms', side: 'confederate', type: 'infantry', name: "Simms's Georgians", leader: 'Brig. Gen. James Simms', x: 17, y: 5, hp: 60, order: at(8, 8, 2, 6) },
    { id: 'c_fitzgerald', side: 'confederate', type: 'infantry', name: "Humphreys's Mississippians", leader: 'Col. William Fitzgerald', x: 18, y: 5, hp: 60, order: at(9, 8, 2, 7) },
    { id: 'c_dubose', side: 'confederate', type: 'infantry', name: "DuBose's Georgians", leader: 'Brig. Gen. Dudley DuBose', x: 19, y: 5, hp: 60, order: at(8, 9, 2, 6) },

    // ---- Union: Crook's cavalry, coming up from the south ----
    { id: 'u_smithc', side: 'union', type: 'cavalry', name: "Crook's 3rd Brigade (Smith)", leader: 'Col. Charles H. Smith', x: 14, y: 13, hp: 80, order: at(11, 12, 2, 3) },
    { id: 'u_gregg', side: 'union', type: 'cavalry', name: "Crook's 2nd Brigade (Gregg)", leader: 'Col. J. Irvin Gregg', x: 16, y: 12, hp: 80 },
    { id: 'u_davies', side: 'union', type: 'cavalry', name: "Crook's 1st Brigade (Davies)", leader: 'Brig. Gen. Henry Davies', x: 18, y: 12, hp: 80 },
  ],

  reinforcements: [
    {
      turn: 2, side: 'confederate',
      units: [
        { id: 'c_tucker', side: 'confederate', type: 'infantry', name: 'Naval Battalion (Tucker)', leader: 'Commodore John R. Tucker', x: 19, y: 5, hp: 70, order: at(9, 9, 2, 8) },
        { id: 'c_crutchfield', side: 'confederate', type: 'infantry', name: "Crutchfield's Gunners, on foot", leader: 'Col. Stapleton Crutchfield', x: 20, y: 5, hp: 60, order: at(8, 7, 2, 7) },
        { id: 'c_barton', side: 'confederate', type: 'infantry', name: "Barton's Brigade", leader: 'Brig. Gen. Seth Barton', x: 21, y: 5, hp: 50, order: at(7, 8, 2, 7) },
      ],
    },
    {
      turn: 2, side: 'union',
      units: [
        { id: 'u_pennington', side: 'union', type: 'cavalry', name: "Custer's 1st Brigade (Pennington)", leader: 'Col. Alexander Pennington', x: 9, y: 14, hp: 80, order: at(7, 12, 1, 6) },
        { id: 'u_wells', side: 'union', type: 'cavalry', name: "Custer's 2nd Brigade (Wells)", leader: 'Col. William Wells', x: 8, y: 14, hp: 80, order: at(6, 12, 1, 6) },
        { id: 'u_capehart', side: 'union', type: 'cavalry', name: "Custer's 3rd Brigade (Capehart)", leader: 'Col. Henry Capehart', x: 7, y: 14, hp: 80, order: at(5, 12, 1, 6) },
      ],
    },
    {
      turn: 3, side: 'confederate',
      units: [
        { id: 'c_grimes', side: 'confederate', type: 'infantry', name: "Grimes's Division", leader: 'Maj. Gen. Bryan Grimes', x: 21, y: 5, hp: 70, order: GO },
        { id: 'c_walker', side: 'confederate', type: 'infantry', name: "Walker's Division", leader: 'Brig. Gen. James A. Walker', x: 21, y: 4, hp: 60, order: GO },
      ],
    },
    {
      turn: 3, side: 'union',
      units: [
        { id: 'u_stagg', side: 'union', type: 'cavalry', name: 'Michigan Brigade (Stagg)', leader: 'Col. Peter Stagg', x: 10, y: 14, hp: 80 },
        { id: 'u_fitzhugh', side: 'union', type: 'cavalry', name: "Devin's 2nd Brigade (Fitzhugh)", leader: 'Col. Charles Fitzhugh', x: 11, y: 14, hp: 80 },
        { id: 'u_miller', side: 'union', type: 'horse', name: 'Horse Artillery', leader: 'Lt. Marcus Miller', x: 12, y: 14, hp: 80 },
      ],
    },
    {
      turn: 4, side: 'confederate',
      units: [
        { id: 'c_evans', side: 'confederate', type: 'infantry', name: "Gordon's Division (Evans)", leader: 'Brig. Gen. Clement Evans', x: 21, y: 4, hp: 70, order: GO },
        { id: 'c_beale', side: 'confederate', type: 'cavalry', name: "Rooney Lee's Cavalry", leader: 'Maj. Gen. W. H. F. Lee', x: 21, y: 3, hp: 60, order: GO },
      ],
    },
    {
      turn: 5, side: 'union',
      units: [
        { id: 'u_keifer', side: 'union', type: 'infantry', name: "Seymour's 2nd Brigade (Keifer)", leader: 'Col. J. Warren Keifer', x: 21, y: 5, hp: 80 },
        { id: 'u_truex', side: 'union', type: 'infantry', name: "Seymour's 1st Brigade (Truex)", leader: 'Col. William Truex', x: 21, y: 6, hp: 80 },
        { id: 'u_nugent', side: 'union', type: 'infantry', name: "Miles's Irish Brigade (Nugent)", leader: 'Col. Robert Nugent', x: 20, y: 0, hp: 80 },
        { id: 'u_scott', side: 'union', type: 'infantry', name: "Miles's 1st Brigade (Scott)", leader: 'Col. George Scott', x: 21, y: 1, hp: 80 },
      ],
    },
    {
      turn: 6, side: 'union',
      units: [
        { id: 'u_edwards', side: 'union', type: 'infantry', name: "Wheaton's 3rd Brigade (Edwards)", leader: 'Col. Oliver Edwards', x: 21, y: 5, hp: 80 },
        { id: 'u_hamblin', side: 'union', type: 'infantry', name: "Wheaton's 2nd Brigade (Hamblin)", leader: 'Col. Joseph Hamblin', x: 21, y: 7, hp: 80 },
        { id: 'u_cowan', side: 'union', type: 'artillery', name: "Sixth Corps Guns (Cowan)", leader: 'Maj. Andrew Cowan', x: 20, y: 5, hp: 90 },
        { id: 'u_shepherd', side: 'union', type: 'infantry', name: "De Trobriand's Brigade (Shepherd)", leader: 'Col. Russell Shepherd', x: 19, y: 0, hp: 80 },
        { id: 'u_mcallister', side: 'union', type: 'infantry', name: "De Trobriand's 3rd Brigade (McAllister)", leader: 'Col. Robert McAllister', x: 21, y: 2, hp: 80 },
      ],
    },
  ],

  characters: [
    { id: 'grant', name: 'Ulysses S. Grant', title: 'Lt. Gen., commanding all Union armies', side: 'union', at: { x: 27, y: 10 } },
    { id: 'lincoln', name: 'Abraham Lincoln', title: 'President, at City Point', side: 'union', at: { x: 28, y: 12 } },
    { id: 'sheridan', name: 'Philip Sheridan', title: 'Maj. Gen., commanding the cavalry', side: 'union', units: ['u_miller', 'u_stagg', 'u_fitzhugh'] },
    { id: 'custer', name: 'George A. Custer', title: 'Maj. Gen., 3rd Cavalry Division', side: 'union', units: ['u_pennington', 'u_wells'] },
    { id: 'tomcuster', name: 'Thomas W. Custer', title: "2nd Lt., his brother's aide", side: 'union', units: ['u_capehart'] },
    { id: 'crook', name: 'George Crook', title: 'Maj. Gen., 2nd Cavalry Division', side: 'union', units: ['u_davies', 'u_gregg', 'u_smithc'] },
    { id: 'wright', name: 'Horatio Wright', title: 'Maj. Gen., Sixth Corps', side: 'union', units: ['u_truex', 'u_edwards', 'u_hamblin', 'u_cowan'] },
    { id: 'keifer', name: 'J. Warren Keifer', title: 'Col., 2nd Brigade, 3rd Division, Sixth Corps', side: 'union', units: ['u_keifer'] },
    { id: 'humphreys', name: 'Andrew A. Humphreys', title: 'Maj. Gen., Second Corps', side: 'union', units: ['u_nugent', 'u_scott', 'u_shepherd', 'u_mcallister'] },
    { id: 'relee', name: 'Robert E. Lee', title: 'Gen., Army of Northern Virginia', side: 'confederate', at: { x: -4, y: 10 } },
    { id: 'mahone', name: 'William Mahone', title: 'Maj. Gen., with Longstreet', side: 'confederate', at: { x: -3, y: 9 } },
    { id: 'ewell', name: 'Richard S. Ewell', title: 'Lt. Gen., the garrison of Richmond', side: 'confederate', units: ['c_dubose', 'c_fitzgerald'] },
    { id: 'kershaw', name: 'Joseph B. Kershaw', title: "Maj. Gen., Kershaw's Division", side: 'confederate', units: ['c_simms'] },
    { id: 'custislee', name: 'G. W. Custis Lee', title: "Maj. Gen., Richmond's local defense", side: 'confederate', units: ['c_barton', 'c_crutchfield'] },
    { id: 'jrtucker', name: 'John R. Tucker', title: 'Commodore, Naval Battalion, on foot', side: 'confederate', units: ['c_tucker'] },
    { id: 'rhanderson', name: 'Richard H. Anderson', title: "Lt. Gen., Anderson's Corps", side: 'confederate', units: ['c_wallace', 'c_wise', 'c_ransom', 'c_moody', 'c_huger'] },
    { id: 'pickett', name: 'George Pickett', title: "Maj. Gen., Pickett's Division", side: 'confederate', units: ['c_corse', 'c_hunton', 'c_steuart'] },
    { id: 'gordon', name: 'John B. Gordon', title: 'Maj. Gen., Second Corps', side: 'confederate', units: ['c_grimes', 'c_walker', 'c_evans', 'c_beale'] },
    { id: 'narrator', name: 'April 1865', title: '', side: 'neutral' },
  ],

  briefing: {
    union: [
      "You are Maj. Gen. Philip Sheridan. General Lee's army is marching west, to the left edge of the map, and a gap has opened in the middle of it. You command everyone who can reach that gap: your cavalry now, and two corps of infantry before evening.",
      "Maj. Gen. George Crook's horsemen are on Pride's Church Road, at the bottom of the map. Maj. Gen. George Custer comes up by Marshall's Crossroads on turn 2, and Brig. Gen. Thomas Devin's men on turn 3. They have to hold the crossroads until the infantry comes.",
      'The Sixth Corps comes down the road from Deatonville, and the Second Corps north of it, on turns 5 and 6.',
      "The Confederates can leave anywhere on the west edge of the map. Most will try Marshall's Crossroads, but Maj. Gen. John Gordon's men may take the double bridges in the north.",
      "VICTORY: If no more than seven Confederate units have left by the west edge when it is dark (the end of turn 12), or you break Lee's rear guard (reduce it below 42% strength, counting those who got away), then you have won.",
      'DEFEAT: If eight of them get away, or you fall below 10% strength, then you will lose.',
    ],
    confederate: [
      "You are Lt. Gen. Richard Ewell, in the back half of General Lee's army: Lt. Gen. Richard Anderson's corps goes first, then yours, then Maj. Gen. John Gordon's. General Lee is waiting for you at Rice's Station, off the west edge of the map, with the other half.",
      'The enemy has cavalry in front of you. Before evening he will have two corps of infantry behind you as well. Do not wait for them.',
      "There are two ways out: by the ford and Marshall's Crossroads, at the bottom of the map, or by the Jamestown Road and the double bridges, at the top. Gordon arrives behind the rest on turns 3 and 4.",
      'Your brigades are the size of regiments. Go through the enemy where you can, and around him where you cannot.',
      'VICTORY: If any eight of your units, all marked with a star, leave by the west edge of the map before dark (the end of turn 12), or you break the Union force (reduce it below 10% strength), then you have won.',
      'DEFEAT: If it is dark and fewer than eight have got away, or you fall below 42% strength, counting those who got away, then you will lose.',
    ],
  },

  events: [
    {
      id: 'intro',
      trigger: 'start',
      when: () => true,
      lines: [
        { speaker: 'narrator', text: "April 6, 1865. It rains on General Lee's army, which has been marching west from Richmond for four days and three nights. There was supposed to be a train full of food at Amelia Court House. There was a train full of ammunition." },
        { speaker: 'rhanderson', text: 'General Pickett, there was another of our divisions in front of us this morning. Where is it now?' },
        { speaker: 'pickett', text: 'Still marching, I think. We stopped for the wagons, and nobody told them.' },
        { speaker: 'crook', text: "General Sheridan, there is a hole in the middle of Lee's column, and it is getting bigger." },
        { speaker: 'sheridan', text: 'Then put somebody in it!' },
      ],
    },
    {
      id: 'custer',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 2,
      lines: [
        { speaker: 'custer', text: "This is Marshall's Crossroads, and not a rebel in it. Form across the road! Where is my band?", to: '' },
        { speaker: 'tomcuster', text: 'Here, Armstrong. I would like to borrow a horse. They shot mine on Monday, when I was taking a flag.' },
        { speaker: 'custer', text: 'You have your flag, Tom, and there will be a medal for it. Do you need another one?' },
        { speaker: 'tomcuster', text: 'I would not say need.' },
      ],
    },
    {
      id: 'sailors',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 3,
      lines: [
        { speaker: 'custislee', text: 'Commodore Tucker, your battalion is to close up on the left of the road.' },
        { speaker: 'jrtucker', text: 'Aye, aye. Helm a-starboard, men! Follow the soldier in front, and keep in his wake!', to: '' },
        { speaker: 'custislee', text: 'Is that a drill command?', to: 'ewell' },
        { speaker: 'ewell', text: "The Commodore's men are sailors. They had ships at Richmond until Sunday. Then I believe we set fire to the ships. Let him steer how he likes." },
      ],
    },
    {
      id: 'gordon_wagons',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 4,
      lines: [
        { speaker: 'gordon', text: 'General Ewell, why have the wagons turned off to the right?' },
        { speaker: 'ewell', text: 'I sent them around by the double bridges, to have them out of the way.', to: 'gordon' },
        { speaker: 'gordon', text: 'My orders are to follow the wagons.' },
        { speaker: 'ewell', text: 'Ah. Then who is guarding the road behind me?' },
      ],
    },
    {
      id: 'infantry',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 5,
      lines: [
        { speaker: 'wright', text: 'My Sixth Corps of infantry is up, General Sheridan. Where do you want it?' },
        { speaker: 'sheridan', text: 'Right on top of the rebels!' },
        { speaker: 'humphreys', text: 'My Second Corps has been chasing General Gordon\'s rebels since breakfast. I have told the men what I think of the roads, and some of them have written it down.', aside: "(Charles Dana of the War Department once praised the general's \"distinguished and brilliant profanity.\")" },
      ],
    },
    {
      id: 'council',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 6,
      lines: [
        { speaker: 'rhanderson', text: 'There are two ways, General Ewell. We charge the Yankee cavalry together, or we slip away through the woods to Farmville.' },
        { speaker: 'ewell', text: 'You were at West Point after me, so you may choose.' },
        { speaker: 'rhanderson', text: 'Then I would say the woods, and...' },
        { speaker: 'kershaw', text: 'General Ewell! There is a Yankee corps behind us, and it is unpacking its cannon!' },
        { speaker: 'ewell', text: 'Then you take the front, General Anderson, and I will take the back.' },
      ],
    },
    {
      id: 'tom_flag',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn === 8,
      lines: (s) =>
        unit(s, 'u_capehart')
          ? [
              { speaker: 'narrator', text: "In the real battle Colonel Henry Capehart's brigade went over the Confederate breastworks. Lieutenant Tom Custer, the general's brother, rides at a color bearer, is shot through the face, and takes the flag." },
              { speaker: 'tomcuster', text: "Armstrong, the damned rebels shot me, but I've got my flag!" },
              { speaker: 'custer', text: 'Go to the surgeon, Tom.' },
              { speaker: 'tomcuster', text: 'In a minute. There is another flag over there.' },
              { speaker: 'custer', text: 'Then you are under arrest! Guard, take my brother to the surgeon!', aside: '(He was the first soldier to be given the Medal of Honor twice, for two flags in four days.)' },
            ]
          : [
              { speaker: 'custer', text: 'Has anybody seen my brother?' },
              { speaker: 'sheridan', text: 'He went that way, Custer, after a flag. Of course he did.' },
            ],
    },
    {
      id: 'dissolved',
      trigger: 'turnStart',
      when: (s) => s.active === 'confederate' && s.turn === 10,
      lines: [
        { speaker: 'narrator', text: 'On a hill to the west, near Rice\'s Station, General Lee has ridden back to see what is keeping half of his army.' },
        { speaker: 'relee', text: 'My God, has the army dissolved?' },
        { speaker: 'mahone', text: 'No, General Lee, here are troops ready to do their duty.' },
        { speaker: 'relee', text: 'Yes, there are still some true men left. Will you please keep those people back?' },
      ],
    },
    {
      id: 'tucker_keifer',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && !!unit(s, 'u_keifer') && (unit(s, 'c_tucker')?.hp ?? 100) < 50,
      lines: [
        { speaker: 'keifer', text: 'You men in the woods! You are surrounded. I have come to accept your surrender!', to: 'jrtucker' },
        { speaker: 'narrator', text: 'A row of muskets comes up, a few feet from his chest.' },
        { speaker: 'jrtucker', text: 'Avast! Put those down!', to: '' },
        { speaker: 'keifer', text: 'On reflection, Commodore, I will come back in a little while.', aside: '(In the real battle he did, and they surrendered then. Years later he was Speaker of the House.)' },
      ],
    },
    {
      id: 'wrong_creek',
      trigger: 'turnStart',
      when: (s) => s.active === 'union' && s.turn >= 7 && !unit(s, 'c_tucker') && !s.escaped.includes('c_tucker'),
      lines: [
        { speaker: 'sheridan', text: 'Who were those men in the woods? They answered every order with "aye, aye."' },
        { speaker: 'wright', text: 'The Confederate navy, sir. It appears to be up the wrong creek.' },
      ],
    },
    {
      id: 'first_away',
      trigger: 'afterAction',
      when: (s) => s.escaped.length >= 1,
      lines: [
        { speaker: 'mahone', text: 'The first of our men are through, General Lee! This way to Rice\'s Station, boys. Keep to the road.', to: '' },
        { speaker: 'relee', text: 'Where are the others?', to: 'mahone' },
      ],
    },
    {
      id: 'half_away',
      trigger: 'afterAction',
      when: (s) => s.escaped.length >= 4,
      lines: [
        { speaker: 'sheridan', text: 'The rebels are getting away to the west! General Custer, General Crook, get across that road and stay there!' },
        { speaker: 'crook', text: 'Which road, sir?' },
        { speaker: 'sheridan', text: 'All of them!' },
      ],
    },
    {
      id: 'confed_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 4 && left(s, 'confederate') < 0.55,
      lines: [
        { speaker: 'custislee', text: 'The Yankees are around both ends of us, General Ewell.' },
        { speaker: 'ewell', text: 'I have already lost a leg in this war, General Lee, and I am about to lose a corps. Tell your men that they have done all that anybody could ask.' },
      ],
    },
    {
      id: 'union_wavering',
      trigger: 'afterAction',
      when: (s) => s.turn > 3 && left(s, 'union') < 0.8,
      lines: [
        { speaker: 'crook', text: 'For an army that is finished, they hit very hard.' },
        { speaker: 'sheridan', text: 'They want to get to their supper. So do I. Go back in!' },
      ],
    },
  ],

  edge: {
    union: {
      text: 'Your win at Five Forks has cut the last railroad, and nobody has to guard the road behind you: General Alfred Gibbs and his regulars are up with General Crook.',
      unit: { id: 'u_gibbs', side: 'union', type: 'cavalry', name: 'Reserve Brigade (Gibbs)', leader: 'Brig. Gen. Alfred Gibbs', x: 15, y: 14, hp: 80, order: at(9, 12, 2, 5) },
    },
    confederate: {
      text: "Your win at Five Forks kept a railroad open for a few more days, and some of the men have eaten: General William Terry's Virginians are still with General Pickett.",
      unit: { id: 'c_terry', side: 'confederate', type: 'infantry', name: "Terry's Virginians", leader: 'Maj. William Bentley', x: 15, y: 7, hp: 60, order: GO },
    },
  },

  outro: {
    union: [
      { speaker: 'sheridan', text: 'We have caught half of Lee\'s army, generals and all! Tell General Grant this: "If the thing is pressed, I think that Lee will surrender."' },
      { speaker: 'lincoln', text: 'Let the thing be pressed.', to: 'grant' },
      { speaker: 'narrator', text: 'That is how it really went, and in the real battle eight Confederate generals were captured. It was pressed for three more days, along forty miles of bad road, as far as a village called Appomattox Court House.' },
    ],
    confederate: [
      { speaker: 'gordon', text: 'We are through, General Lee, and a good many of the men with us.' },
      { speaker: 'relee', text: 'Then let them eat something, General Gordon, and sleep an hour. We must be over the Appomattox River before it is light.' },
      { speaker: 'narrator', text: 'In the real battle about 7,700 men were lost here, most of them taken prisoner. What was left marched on to the west, toward Appomattox Station and a train with food on it.' },
    ],
  },
};
