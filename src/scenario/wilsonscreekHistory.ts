// Where each unit really went at Wilson's Creek, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Wilson's Creek" and its orders of battle,
// with a few well-known details from general histories. The order in which units
// came into the fight is fairly well known. The exact tiles are guesses, and the
// quiet units are marked `uncertain`.

import type { ScenarioHistory } from '../engine/types';

export const WILSONS_CREEK_HISTORY: ScenarioHistory = {
  times: [
    'August 10, 5 AM', 'August 10, 5:30 AM', 'August 10, 6 AM', 'August 10, 6:30 AM', 'August 10, 7 AM', 'August 10, 7:30 AM', 'August 10, 8 AM',
    'August 10, 8:30 AM', 'August 10, 9 AM', 'August 10, 9:30 AM', 'August 10, 10 AM', 'August 10, 10:30 AM', 'August 10, 11 AM', 'August 10, 11:30 AM',
  ],
  units: {
    // ---- Union: Lyon ----
    u_1mo: { track: [
      { turn: 1, x: 7, y: 2, note: 'Marches in front after a whole night on the road, with blankets around the wheels of the guns.' },
      { turn: 2, x: 7, y: 4, note: "Over the top of the hill. Rains's horsemen are gone." },
      { turn: 5, x: 7, y: 6, note: "Goes forward alone down the slope, and meets Price's men in the brush." },
      { turn: 7, x: 7, y: 5, note: "McBride's men come out of the woods on its right by accident." },
      { turn: 9, x: 7, y: 4, note: 'Back at the top. Nearly half of the regiment is gone.' },
      { turn: 13, x: 7, y: 2, note: 'The retreat begins.' },
    ] },
    u_1ks: { track: [
      { turn: 1, x: 8, y: 2, note: 'Behind the Missourians.' },
      { turn: 2, x: 8, y: 4, note: 'On the crest.' },
      { turn: 5, x: 8, y: 5, note: 'Forward to help the Missourians.' },
      { turn: 6, x: 8, y: 5, note: 'Counterattacks. The regiment loses more men today than almost any other in the whole war.' },
      { turn: 9, x: 9, y: 5, note: "Hit by Weightman's brigade, and nearly broken." },
      { turn: 11, x: 9, y: 2, note: 'Sent back a little for a rest, but not for long.' },
      { turn: 13, x: 8, y: 2, note: 'The retreat begins.' },
    ] },
    u_2ks: { track: [
      { turn: 1, x: 7, y: 1, note: 'In reserve.' },
      { turn: 4, x: 8, y: 2, note: 'Waits behind the guns.' },
      { turn: 6, x: 9, y: 4, note: 'Closes the gap.' },
      { turn: 10, x: 9, y: 4, note: 'Lyon puts himself in front of it, waves his hat, and is shot.' },
      { turn: 12, x: 9, y: 4, note: 'Out of cartridges.' },
      { turn: 13, x: 8, y: 1, note: 'Off the hill.' },
    ] },
    u_1ia: { track: [
      { turn: 1, x: 9, y: 2, note: 'In gray uniforms. They will cause a disaster three miles away without knowing it.' },
      { turn: 3, x: 10, y: 4, note: "On the left of the hill, next to Du Bois's guns." },
      { turn: 9, x: 10, y: 5, note: 'Holds the left. These men could have gone home a week ago, but they wanted to see a battle first.' },
      { turn: 13, x: 9, y: 2, note: 'The retreat begins.' },
    ] },
    u_steele: { track: [
      { turn: 1, x: 10, y: 2, note: 'With the guns.' },
      { turn: 4, x: 9, y: 3, note: 'In reserve.' },
      { turn: 9, x: 9, y: 3, note: 'Into the line where it is thinnest.' },
      { turn: 12, x: 11, y: 4, note: 'Holds off the last attack.' },
      { turn: 14, x: 10, y: 3, note: 'The rear guard.' },
    ] },
    u_osterhaus: { uncertain: true, track: [
      { turn: 1, x: 6, y: 2, note: 'On the right.' },
      { turn: 4, x: 6, y: 4, note: 'Watches the right end of the line.' },
      { turn: 13, x: 6, y: 2, note: 'The retreat begins.' },
    ] },
    u_totten: { track: [
      { turn: 1, x: 8, y: 1, note: 'Fires the first shots of the battle.' },
      { turn: 2, x: 8, y: 3, note: 'On top, against the battery of his old pupil Woodruff.' },
      { turn: 9, x: 8, y: 3, note: 'Stops one charge after the other. "Caleb, forward that shell, God damn you!" was heard by everybody.' },
      { turn: 14, x: 7, y: 1, note: 'Goes back last of all.' },
    ] },
    u_dubois: { track: [
      { turn: 1, x: 10, y: 1, note: 'Follows Totten.' },
      { turn: 4, x: 10, y: 3, note: 'Beside the Iowans. Its shells break up the attack on Plummer.' },
      { turn: 14, x: 9, y: 1, note: 'Covers the retreat.' },
    ] },
    u_plummer: { track: [
      { turn: 1, x: 13, y: 1, note: 'Sent over the creek to protect the left.' },
      { turn: 2, x: 15, y: 1, note: 'Through bad ground and a swamp.' },
      { turn: 3, x: 16, y: 3, note: "Into Ray's cornfield." },
      { turn: 4, x: 17, y: 4, note: "In the corn, on the way to Woodruff's guns." },
      { turn: 5, x: 16, y: 3, note: "Thrown back by McIntosh. Ray's children watch it all from the porch." },
      { turn: 7, x: 13, y: 1, note: 'Back over the creek.' },
      { turn: 9, x: 10, y: 2, note: 'The last reserve on the hill.' },
    ] },
    u_wood: { uncertain: true, track: [
      { turn: 1, x: 12, y: 2, note: 'On the left.' },
      { turn: 5, x: 12, y: 3, note: 'Guards the bank of the creek.' },
      { turn: 13, x: 11, y: 1, note: 'The retreat begins.' },
    ] },

    // ---- Union: Sigel ----
    u_3mo: { track: [
      { turn: 1, x: 16, y: 14, note: "Waits for the sound of Lyon's guns." },
      { turn: 2, x: 14, y: 13, note: 'Goes around the camp.' },
      { turn: 3, x: 12, y: 11, note: 'Over the creek.' },
      { turn: 5, x: 9, y: 11, note: "Into Sharp's fields, past the breakfasts still cooking on the fires." },
      { turn: 6, x: 8, y: 10, note: 'Across the Wire Road.' },
      { turn: 8, x: 7, y: 12, note: '"They are our friends!" Then the volley hits. The regiment runs.' },
      { turn: 10, x: 3, y: 13, note: 'Runs for Springfield by a long way around.' },
    ] },
    u_5mo: { track: [
      { turn: 1, x: 17, y: 13, note: 'Behind the Third.' },
      { turn: 2, x: 15, y: 13, note: 'Follows.' },
      { turn: 3, x: 13, y: 11, note: 'Over the creek.' },
      { turn: 5, x: 10, y: 11, note: 'Into the fields.' },
      { turn: 6, x: 7, y: 11, note: 'In reserve behind the guns.' },
      { turn: 8, x: 6, y: 13, note: 'Carried away by the Third. They have been soldiers for only a few weeks.' },
      { turn: 10, x: 2, y: 13, note: 'Runs.' },
    ] },
    u_backof: { track: [
      { turn: 1, x: 16, y: 13, note: 'On a low hill above the camps.' },
      { turn: 2, x: 16, y: 12, note: 'Fires into 1,500 horsemen at their breakfast.' },
      { turn: 4, x: 14, y: 11, note: 'Called after the infantry.' },
      { turn: 6, x: 9, y: 11, note: "Beside Sharp's house." },
      { turn: 8, x: 8, y: 12, note: 'Five of the six guns are lost.' },
    ] },
    u_carr: { track: [
      { turn: 1, x: 15, y: 14, note: 'Scouts ahead.' },
      { turn: 2, x: 13, y: 13, note: 'Over the creek.' },
      { turn: 4, x: 9, y: 12, note: "First at Sharp's farm." },
      { turn: 7, x: 6, y: 12, note: 'In the woods on the left, where it cannot see anything.' },
      { turn: 8, x: 4, y: 13, note: 'Gets away by itself.' },
      { turn: 10, x: 1, y: 13, note: 'On the way to Springfield. Sigel rides with only one man left beside him.' },
    ] },

    // ---- Confederate: Missouri State Guard ----
    c_cawthorn: { track: [
      { turn: 1, x: 9, y: 4, note: "Sees Lyon's whole army come over the ridge." },
      { turn: 2, x: 10, y: 6, note: 'Driven off the hill in twenty minutes.' },
      { turn: 5, x: 6, y: 7, note: 'Gathers his men on the left.' },
      { turn: 9, x: 5, y: 6, note: 'On foot, with Price.' },
    ] },
    c_weightman: { track: [
      { turn: 1, x: 12, y: 7, note: 'In camp by the creek.' },
      { turn: 5, x: 11, y: 6, note: 'Goes up with a thousand men.' },
      { turn: 7, x: 10, y: 6, note: 'The first attack stops.' },
      { turn: 9, x: 10, y: 6, note: 'Right up to the guns. Weightman is hit three times, and lives just long enough to hear that the hill is won.' },
      { turn: 12, x: 10, y: 6, note: 'The last attack.' },
      { turn: 14, x: 10, y: 5, note: 'Finds the hill empty.' },
    ] },
    c_slack: { track: [
      { turn: 1, x: 11, y: 8, note: 'Under arms in a few minutes.' },
      { turn: 3, x: 10, y: 8, note: "On the right of Price's line. Slack is badly wounded." },
      { turn: 9, x: 9, y: 7, note: 'The second attack.' },
      { turn: 12, x: 9, y: 6, note: 'The last attack.' },
      { turn: 13, x: 9, y: 5, note: 'Once more, and nobody shoots back.' },
      { turn: 14, x: 9, y: 4, takes: true, note: 'The smoke clears. There is nobody left on the hill.' },
    ] },
    c_clark: { track: [
      { turn: 1, x: 10, y: 8, note: 'In camp.' },
      { turn: 3, x: 9, y: 7, note: 'Next to Slack.' },
      { turn: 9, x: 8, y: 7, note: 'The second attack. Clark is wounded.' },
      { turn: 14, x: 8, y: 6, note: 'On the hill.' },
    ] },
    c_parsons: { track: [
      { turn: 1, x: 9, y: 8, note: 'In camp.' },
      { turn: 3, x: 8, y: 7, note: 'In the center, at forty yards. The brush is so thick that nobody sees who he is shooting at.' },
      { turn: 9, x: 6, y: 7, note: 'The second attack.' },
      { turn: 14, x: 6, y: 5, note: 'On the hill.' },
    ] },
    c_mcbride: { track: [
      { turn: 1, x: 7, y: 8, note: 'In camp on the far left. Their officers are mostly country lawyers.' },
      { turn: 5, x: 6, y: 6, note: "Goes too far to the left, and so finds Lyon's flank by accident." },
      { turn: 7, x: 6, y: 6, note: 'Driven back.' },
      { turn: 9, x: 6, y: 6, note: 'Tries it again.' },
      { turn: 14, x: 6, y: 6, note: 'On the hill.' },
    ] },
    c_guibor: { track: [
      { turn: 1, x: 10, y: 7, note: "By Price's headquarters." },
      { turn: 4, x: 9, y: 8, note: 'Shoots up the slope.' },
    ] },
    c_bledsoe: { track: [
      { turn: 1, x: 12, y: 8, note: 'In camp. One of its guns was made from a melted church bell, and everybody knows it by its sound.' },
      { turn: 7, x: 8, y: 8, note: 'Turned around to fire at Sigel.' },
      { turn: 10, x: 10, y: 7, note: 'Back against the hill.' },
    ] },
    c_major: { uncertain: true, track: [
      { turn: 1, x: 6, y: 10, note: "Caught in Sharp's fields by Sigel's shells." },
      { turn: 3, x: 4, y: 9, note: 'Scattered.' },
      { turn: 8, x: 5, y: 8, note: 'Comes back in pieces.' },
    ] },

    // ---- Confederate: McCulloch ----
    c_hebert: { track: [
      { turn: 1, x: 15, y: 6, note: 'In camp on the Wire Road.' },
      { turn: 3, x: 16, y: 5, note: "Into Ray's cornfield." },
      { turn: 4, x: 16, y: 4, note: 'Over the fence, and the Regulars go back.' },
      { turn: 5, x: 15, y: 6, note: 'Called to the other end of the field.' },
      { turn: 6, x: 14, y: 8, note: 'On the Wire Road.' },
      { turn: 7, x: 12, y: 8, note: 'Along the Wire Road, led by McCulloch himself. Two officers walk ahead to see who those men are.' },
      { turn: 8, x: 7, y: 8, note: "Charges straight into Sigel's guns." },
      { turn: 10, x: 9, y: 6, note: 'To the hill.' },
      { turn: 12, x: 9, y: 7, note: 'In the last attack.' },
    ] },
    c_mcintosh: { track: [
      { turn: 1, x: 16, y: 6, note: 'In camp.' },
      { turn: 3, x: 17, y: 5, note: 'Leads the attack on the cornfield on foot.' },
      { turn: 4, x: 17, y: 5, note: 'Drives out Plummer.' },
      { turn: 6, x: 15, y: 7, note: 'Out of range of Du Bois.' },
      { turn: 9, x: 12, y: 6, note: 'To the hill.' },
      { turn: 12, x: 11, y: 5, note: 'In the last attack.' },
    ] },
    c_churchill: { track: [
      { turn: 1, x: 8, y: 11, note: 'Breakfast. Then a shell lands in it.' },
      { turn: 3, x: 7, y: 9, note: 'Out of the fields, to Price.' },
      { turn: 6, x: 7, y: 7, note: "On foot in Price's line." },
      { turn: 12, x: 7, y: 6, note: 'In the last attack.' },
    ] },
    c_mcrae: { track: [
      { turn: 1, x: 14, y: 9, note: 'In camp.' },
      { turn: 6, x: 11, y: 8, note: 'Follows the Louisianans.' },
      { turn: 8, x: 11, y: 8, note: 'Attacks Sigel with them.' },
      { turn: 11, x: 10, y: 8, note: 'To the hill.' },
    ] },
    c_greer: { track: [
      { turn: 1, x: 7, y: 12, note: "Caught in Sharp's fields." },
      { turn: 3, x: 4, y: 10, note: 'Collects his Texans in the woods.' },
      { turn: 8, x: 4, y: 6, note: "Looks for the end of Lyon's line." },
      { turn: 10, x: 5, y: 3, note: "Charges the Union rear with a yell, and is stopped by Totten's guns." },
      { turn: 12, x: 4, y: 5, note: 'Back.' },
    ] },

    // ---- Confederate: Pearce ----
    c_gratiot: { track: [
      { turn: 1, x: 17, y: 9, note: 'On the hill east of the creek. Nobody tells him anything.' },
      { turn: 8, x: 14, y: 8, note: 'Called to the hill.' },
      { turn: 10, x: 11, y: 6, note: 'Goes up under fire from both sides.' },
      { turn: 12, x: 11, y: 6, note: 'In the last attack.' },
    ] },
    c_dockery: { track: [
      { turn: 1, x: 18, y: 9, note: 'Guards the rear.' },
      { turn: 9, x: 15, y: 8, note: 'Called.' },
      { turn: 11, x: 12, y: 7, note: 'To the hill.' },
      { turn: 13, x: 12, y: 5, note: 'In the last attack.' },
    ] },
    c_walker: { uncertain: true, track: [
      { turn: 1, x: 18, y: 10, note: "Stays with Reid's guns." },
    ] },
    c_woodruff: { track: [
      { turn: 1, x: 15, y: 8, note: 'Opens fire on the hill after only a few minutes. Without it the camp would be lost.' },
      { turn: 9, x: 16, y: 8, note: 'Still firing at Totten, his old teacher.' },
    ] },
    c_reid: { track: [
      { turn: 1, x: 16, y: 10, note: 'On the hill to the east.' },
      { turn: 7, x: 15, y: 10, note: 'Fires over the creek at Sigel.' },
    ] },
    c_carroll: { uncertain: true, track: [
      { turn: 1, x: 6, y: 12, note: "Caught in Sharp's fields." },
      { turn: 3, x: 3, y: 11, note: 'Scattered.' },
      { turn: 9, x: 4, y: 7, note: 'With Greer.' },
      { turn: 10, x: 5, y: 4, note: 'Behind the Texans in their charge.' },
      { turn: 12, x: 4, y: 6, note: 'Back.' },
    ] },
  },
};
