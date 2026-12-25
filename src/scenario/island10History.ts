// Where each unit really went on April 4-8, 1862, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until its next entry. Tiles are
// approximations on a map that pulls the river's bends together.
//
// Main sources: Wikipedia's "Battle of Island Number Ten" and its orders of battle. They say little about single
// brigades once the army was over the river, or about where each battery and regiment of the garrison stood, so
// those entries are marked `uncertain`. Hollins's gunboats were below the island in March, and are shown there; by
// April 7 they did not try to stop the crossing.

import type { ScenarioHistory } from '../engine/types';

const still = (x: number, y: number, note: string) => ({ track: [{ turn: 1, x, y, note }] });
const maybe = (x: number, y: number, note: string) => ({ uncertain: true, ...still(x, y, note) });

export const ISLAND_10_HISTORY: ScenarioHistory = {
  times: [
    'Apr 4, 8 PM', 'Apr 4, 9 PM', 'Apr 4, 10 PM', 'Apr 4, 11 PM', 'Apr 4, midnight', 'Apr 5', 'Apr 5, night', 'Apr 6', 'Apr 6, night',
    'Apr 7, dawn', 'Apr 7, morning', 'Apr 7, noon', 'Apr 7, 2 PM', 'Apr 7, 4 PM', 'Apr 7, evening', 'Apr 7, night', 'Apr 8, 2 AM', 'Apr 8, dawn',
  ],
  ending: { turn: 18, winner: 'union', detail: 'Mackall surrenders at Tiptonville, and the island to Foote.' },
  units: {
    u_bissell: { uncertain: true, track: [
      { turn: 6, x: 4, y: 8, note: 'Sawed a canal through a flooded forest, twelve miles long, so that the transports could get here without passing the island.' },
      { turn: 11, x: 5, y: 10, note: 'Behind the infantry, on the road to Tiptonville.' },
    ] },
    // ---- Union: the flotilla ----
    u_carondelet: { track: [
      { turn: 1, x: 13, y: 6, note: 'Goes down in a thunderstorm, with a coal barge lashed to her side. Her chimneys catch fire, and every battery opens. Hardly a shot touches her.' },
      { turn: 3, x: 5, y: 2, note: 'Past the island, and on to New Madrid.' },
      { turn: 7, x: 3, y: 6, note: "Silences the guns at Watson's Landing, so that the army can cross." },
      { turn: 15, x: 3, y: 10, note: "Goes down the river beside the Confederate retreat, and holds it up." },
    ] },
    u_pittsburg: { track: [
      { turn: 1, x: 17, y: 3, note: 'Waits two more nights above the island.' },
      { turn: 5, x: 5, y: 3, note: 'Makes the same run on the night of April 6.' },
      { turn: 12, x: 3, y: 7, note: 'Joins the Carondelet at the crossing.' },
    ] },
    u_benton: still(17, 1, "Foote's flagship. Foote is on crutches, from the wound he got at Fort Donelson."),
    u_moundcity: still(16, 1, 'Stays above the island.'),
    u_stlouis: still(18, 1, 'Stays above the island. One of her own guns burst on March 17, and killed three men.'),
    u_mortars: still(16, 3, 'Thirteen-inch mortars, one to a raft. They have fired at the island for three weeks, and done little harm.'),
    u_roberts: still(20, 2, 'Rowed ashore on the night of April 1 with some sailors, and spiked the guns of Battery No. 1.'),
    // ---- Union: the Missouri bank ----
    u_mower: { uncertain: true, ...still(0, 8, 'The siege guns that drove the garrison out of New Madrid in one day.') },
    u_powell: maybe(0, 10, "Plummer's artillery, on the bank below Point Pleasant."),
    u_bryner: still(0, 7, 'Has held Point Pleasant since March 6.'),
    // ---- Union: the crossing ----
    u_morgan: { uncertain: true, track: [
      { turn: 10, x: 5, y: 9, note: "Paine's division crosses first. Nobody is there to stop it." },
      { turn: 13, x: 6, y: 12, note: 'Down the road to Tiptonville. It has become a race.' },
      { turn: 16, x: 5, y: 13, note: 'In Tiptonville before the garrison.' },
    ] },
    u_cumming: { uncertain: true, track: [
      { turn: 10, x: 5, y: 8, note: 'Over the river behind Morgan.' },
      { turn: 13, x: 6, y: 11, note: 'Closes the road.' },
    ] },
    u_matteson: { uncertain: true, track: [
      { turn: 10, x: 6, y: 8, note: 'Out in front.' },
      { turn: 13, x: 7, y: 10, note: 'Watches the road from the island.' },
    ] },
    u_groesbeck: { uncertain: true, track: [
      { turn: 11, x: 6, y: 7, note: "Stanley's division follows Paine's." },
      { turn: 14, x: 7, y: 9, note: 'Marches toward Tiptonville.' },
    ] },
    u_kirbysmith: { uncertain: true, track: [
      { turn: 11, x: 7, y: 6, note: "With Stanley's division." },
      { turn: 14, x: 8, y: 9, note: 'Marches toward Tiptonville.' },
    ] },
    u_worthington: { uncertain: true, track: [
      { turn: 11, x: 5, y: 6, note: "Hamilton's division crosses." },
      { turn: 14, x: 6, y: 9, note: 'In support.' },
    ] },
    u_sands: { uncertain: true, track: [{ turn: 11, x: 6, y: 6, note: 'Brought over with the infantry.' }] },
    u_perczel: { uncertain: true, track: [{ turn: 12, x: 5, y: 7, note: 'Among the last to cross.' }] },
    u_michigan: { uncertain: true, track: [{ turn: 12, x: 7, y: 7, note: "Granger's two cavalry regiments." }] },
    // ---- Confederate: batteries ----
    c_rucker: maybe(19, 6, "Battery No. 1. High water is in it, and its guns were spiked on April 1."),
    c_jackson: maybe(19, 7, "Commanded by the adopted son of President Andrew Jackson."),
    c_humes: maybe(15, 8, 'The guns on the island fire at the Carondelet, mostly over her.'),
    c_hoadley: maybe(16, 8, 'The island gives up to Foote on the night of April 7.'),
    c_upton: maybe(14, 10, 'One of the shore batteries. By April 7 they are left without orders.'),
    c_floating: still(13, 8, 'Nine guns on a floating dock. Shells cut her loose on April 2, and she really drifted off down the river.'),
    // ---- Confederate: the river squadron ----
    c_mcrae: { uncertain: true, track: [{ turn: 1, x: 2, y: 13, note: "Hollins keeps his wooden boats out of reach of the Union guns at Point Pleasant." }] },
    c_polk: { uncertain: true, track: [{ turn: 1, x: 3, y: 14, note: 'Below Tiptonville.' }] },
    // ---- Confederate: the garrison ----
    c_steedman: { uncertain: true, track: [
      { turn: 1, x: 17, y: 10, note: 'Near the batteries.' },
      { turn: 12, x: 12, y: 11, note: 'Starts for Tiptonville, too late.' },
      { turn: 16, x: 9, y: 11, note: 'Surrenders with the rest. Many of the men are sent to Camp Randall, in Wisconsin.' },
    ] },
    c_clark: { uncertain: true, track: [
      { turn: 1, x: 19, y: 10, note: 'Near the batteries.' },
      { turn: 12, x: 13, y: 11, note: 'Marches west with the garrison.' },
      { turn: 16, x: 10, y: 11, note: 'Surrenders.' },
    ] },
    c_baker: { uncertain: true, track: [
      { turn: 1, x: 12, y: 10, note: 'Between the island and the landing.' },
      { turn: 12, x: 10, y: 12, note: 'The gunboats are on the river beside the road.' },
    ] },
    c_henderson: { uncertain: true, track: [
      { turn: 1, x: 5, y: 9, note: 'Watches the river.' },
      { turn: 9, x: 7, y: 11, note: 'Falls back when the gunboats open on the landing.' },
      { turn: 12, x: 8, y: 11, note: 'Surrenders.' },
    ] },
    c_smith: { uncertain: true, track: [
      { turn: 1, x: 9, y: 11, note: 'On the road.' },
      { turn: 16, x: 9, y: 10, note: 'Surrenders.' },
    ] },
    c_cook: { uncertain: true, track: [
      { turn: 1, x: 7, y: 11, note: 'On the road.' },
      { turn: 9, x: 8, y: 12, note: 'Too few to hold the bank against an army.' },
    ] },
    c_brown: { uncertain: true, track: [
      { turn: 1, x: 5, y: 13, note: 'At Tiptonville.' },
      { turn: 11, x: 6, y: 14, note: 'Some of the garrison get away over Reelfoot Lake, wading, or on rafts.' },
    ] },
    c_stewart: { uncertain: true, track: [
      { turn: 1, x: 6, y: 12, note: 'Behind the river bank.' },
      { turn: 10, x: 8, y: 13, note: 'Limbers up.' },
    ] },
    c_hudson: { uncertain: true, track: [
      { turn: 1, x: 6, y: 10, note: 'Patrols the road.' },
      { turn: 9, x: 8, y: 10, note: 'Falls back.' },
    ] },
  },
};
