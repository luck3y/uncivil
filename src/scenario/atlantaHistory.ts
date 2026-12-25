// Where each unit really went at Atlanta, for historical mode.
//
// An entry says where the unit was heading from that turn on, and holds until
// its next entry. Tiles are approximations on a simplified map, squeezed so
// that each march fits the turn it belongs to.
//
// Main sources: Wikipedia's "Battle of Atlanta" and its orders of battle, with well-
// known details about single units from general histories. Tracks marked `uncertain`
// tell a division's story along a guessed path. The attack of Hardee's last
// division, under Maney, is the least certain part.

import type { ScenarioHistory } from '../engine/types';

export const ATLANTA_HISTORY: ScenarioHistory = {
  times: [
    'July 22, 11 AM', 'July 22, noon', 'July 22, 12:30 PM', 'July 22, 1 PM', 'July 22, 1:30 PM', 'July 22, 2 PM', 'July 22, 2:45 PM',
    'July 22, 3:30 PM', 'July 22, 4 PM', 'July 22, 4:30 PM', 'July 22, 5 PM', 'July 22, 5:30 PM', 'July 22, 6:30 PM', 'July 22, 8 PM',
  ],
  units: {
    u_engineers: { uncertain: true, track: [
      { turn: 1, x: 11, y: 8, note: 'Turning the Confederate trenches on Bald Hill round to face Atlanta.' },
      { turn: 4, x: 9, y: 7, note: 'By afternoon the men on the hill are fighting from one side of the trench, and then from the other.' },
    ] },
    // ---- Union: Logan's Fifteenth Corps ----
    u_msmith: { uncertain: true, track: [
      { turn: 1, x: 8, y: 1, note: 'The north end of the corps, in trenches facing the city.' },
    ] },
    u_williamson: { uncertain: true, track: [
      { turn: 1, x: 8, y: 2, note: 'Watches the enemy forts through a quiet morning.' },
      { turn: 12, x: 9, y: 3, note: 'Charges from the north and helps to take the battery back.' },
    ] },
    u_wangelin: { track: [
      { turn: 1, x: 10, y: 2, note: 'In reserve.' },
      { turn: 5, x: 12, y: 8, note: 'Marches two miles to fill the hole in which McPherson was killed. Wangelin has already lost an arm in this war.' },
    ] },
    u_lightburn: { track: [
      { turn: 1, x: 8, y: 3, note: 'Beside the railroad cut, which nobody has blocked.' },
      { turn: 9, x: 10, y: 3, note: "Manigault's men come through the cut and upstairs into the brick house. The line breaks." },
      { turn: 12, x: 8, y: 3, note: 'Back in its trenches, with Logan riding in front on his black horse.' },
    ] },
    u_martin: { track: [
      { turn: 1, x: 8, y: 5, note: 'In line south of the railroad.' },
      { turn: 9, x: 10, y: 5, note: 'Its flank is open, and it has to run.' },
      { turn: 12, x: 8, y: 5, note: 'Retakes its trenches.' },
    ] },
    u_williams: { uncertain: true, track: [
      { turn: 1, x: 8, y: 6, note: "Harrow's division holds its part of the line." },
      { turn: 10, x: 8, y: 6, note: 'Bends its right back, but does not leave.' },
    ] },
    u_walcutt: { track: [
      { turn: 1, x: 8, y: 7, note: 'Next to Bald Hill.' },
      { turn: 6, x: 8, y: 7, note: "Ordered to fall back, Walcutt stays and fires into the side of Cleburne's attack." },
    ] },
    u_oliver: { track: [
      { turn: 1, x: 10, y: 6, note: 'In support.' },
      { turn: 7, x: 11, y: 8, note: 'Helps to close the gap east of the hill.' },
    ] },
    u_degress: { track: [
      { turn: 1, x: 9, y: 2, note: 'Four big guns. Two days ago, they fired the first shells into Atlanta.' },
      { turn: 9, x: 11, y: 2, note: 'The horses are shot down and the guns are lost. DeGress is the last man to leave them.' },
      { turn: 12, x: 9, y: 2, note: 'He has them back, and weeps.' },
    ] },

    // ---- Union: Blair's Seventeenth Corps ----
    u_force: { track: [
      { turn: 1, x: 9, y: 8, note: 'Took this hill the day before, and dug in facing west.' },
      { turn: 4, x: 9, y: 8, note: 'Now the enemy comes from the east. The men climb over to the other side of their own trench.' },
      { turn: 8, x: 9, y: 8, note: 'Force is shot through the face. The hill holds.' },
    ] },
    u_scott: { track: [
      { turn: 1, x: 8, y: 8, note: 'Holds the front of the hill. Scott was captured early in the day, riding back from the rear.' },
      { turn: 10, x: 8, y: 8, note: 'Attacked from the south, the west and the east, one after the other.' },
    ] },
    u_malloy: { track: [
      { turn: 1, x: 10, y: 7, note: 'Behind the hill.' },
      { turn: 4, x: 10, y: 8, note: 'Turns to face east.' },
    ] },
    u_potts: { track: [
      { turn: 1, x: 8, y: 10, note: 'South of the hill, with trenches toward the city.' },
      { turn: 5, x: 8, y: 10, note: 'Fights from both sides of the trench, whichever side the enemy is not on.' },
      { turn: 9, x: 10, y: 7, note: 'Pulled back to a new line that runs east from the hill.' },
    ] },
    u_hall: { track: [
      { turn: 1, x: 8, y: 11, note: 'The last brigade on the left. Beyond it there is nothing.' },
      { turn: 4, x: 8, y: 11, note: 'Hit from behind. The 16th Iowa is surrounded and has to surrender.' },
      { turn: 9, x: 9, y: 7, note: 'What is left joins the new line.' },
    ] },
    u_leggettguns: { uncertain: true, track: [
      { turn: 1, x: 9, y: 9, note: 'Guns beside the hill.' },
      { turn: 8, x: 11, y: 7, note: 'Moved to fire east.' },
    ] },

    // ---- Union: Dodge's Sixteenth Corps ----
    u_rice: { track: [
      { turn: 1, x: 13, y: 8, note: 'Halted for lunch on its way to the left. That halt saves the army.' },
      { turn: 2, x: 13, y: 9, note: "Faces south and shoots Bate's and Walker's lines to pieces in the open field." },
    ] },
    u_mersey: { track: [
      { turn: 1, x: 14, y: 8, note: "Its first regiment's time is up, and the men are waiting for a train home. They fight anyway." },
      { turn: 2, x: 14, y: 9, note: 'Charges down the hill.' },
      { turn: 9, x: 10, y: 4, note: 'Sent north at a run to help Logan. Mersey is wounded.' },
      { turn: 12, x: 9, y: 4, note: 'Charges along the railroad and takes the brick house.' },
    ] },
    u_morrill: { track: [
      { turn: 1, x: 12, y: 9, note: "Fuller's division, on the right of Sweeny." },
      { turn: 4, x: 12, y: 9, note: 'Fuller plants the flag himself to show where the line will stand.' },
    ] },
    u_ambulance: { uncertain: true, track: [
      { turn: 1, x: 12, y: 7, note: "Behind the Union line, until the enemy comes from behind it too." },
    ] },
    u_laird: { uncertain: true, track: [
      { turn: 1, x: 13, y: 7, note: 'Two batteries on a low rise, with a perfect view of the field.' },
    ] },
    u_sprague: { track: [
      { turn: 1, x: 20, y: 3, note: 'Guards the wagon trains of the whole army at Decatur.' },
      { turn: 6, x: 19, y: 1, note: 'Driven out of the town by Wheeler, but every wagon gets away. Sprague wins the Medal of Honor.' },
    ] },
    u_reilly: { track: [
      { turn: 10, x: 20, y: 2, note: 'Sent to help at Decatur. The horsemen are gone.' },
    ] },

    // ---- Confederate: Hardee's corps ----
    c_lewis: { track: [
      { turn: 2, x: 17, y: 11, note: 'Kentuckians who cannot go home, as their state stayed in the Union.' },
      { turn: 3, x: 16, y: 9, note: "Attacks across an open field into Dodge's guns." },
      { turn: 6, x: 16, y: 12, note: 'Thrown back into the woods.' },
    ] },
    c_finley: { uncertain: true, track: [
      { turn: 2, x: 18, y: 11, note: 'Has marched fifteen miles in the dark, through dust and thickets.' },
      { turn: 3, x: 17, y: 9, note: 'Attacks beside the Kentuckians.' },
      { turn: 6, x: 17, y: 12, note: 'Driven back.' },
    ] },
    c_tbsmith: { uncertain: true, track: [
      { turn: 2, x: 19, y: 12, note: 'On the far right.' },
      { turn: 4, x: 17, y: 10, note: 'Comes up too late to help.' },
      { turn: 6, x: 18, y: 12, note: 'Falls back.' },
    ] },
    c_gist: { track: [
      { turn: 2, x: 13, y: 12, note: 'Walker, the division commander, was shot by a picket before the attack had even begun.' },
      { turn: 3, x: 13, y: 10, note: 'Charges. Gist is wounded.' },
      { turn: 5, x: 13, y: 12, note: 'Driven off.' },
    ] },
    c_stevens: { track: [
      { turn: 2, x: 12, y: 12, note: 'Feels its way past the mill pond.' },
      { turn: 3, x: 12, y: 10, note: 'Runs into Fuller. Colonel Smith is wounded.' },
      { turn: 5, x: 12, y: 13, note: 'Breaks.' },
    ] },
    c_mercer: { uncertain: true, track: [
      { turn: 2, x: 14, y: 12, note: 'In the second line.' },
      { turn: 4, x: 14, y: 10, note: 'Goes forward, and loses few men.' },
      { turn: 6, x: 14, y: 12, note: 'Falls back.' },
    ] },
    c_govan: { track: [
      { turn: 3, x: 8, y: 13, note: "Cleburne's best brigades come in exactly at the end of the Union line." },
      { turn: 4, x: 9, y: 12, note: 'Finds a wall of cut branches, and goes through it.' },
      { turn: 5, x: 9, y: 11, note: 'Takes eight guns and the 16th Iowa.' },
      { turn: 6, x: 9, y: 10, note: 'Fights along the captured trench until dark.' },
    ] },
    c_lowrey: { track: [
      { turn: 3, x: 9, y: 13, note: 'In the second line.' },
      { turn: 5, x: 10, y: 10, note: 'Takes over the attack from the Texans.' },
      { turn: 8, x: 10, y: 9, note: 'Charges the hill from the south. Half of the brigade is lost.' },
      { turn: 9, x: 10, y: 11, note: 'Falls back to the captured trench.' },
    ] },
    c_jasmith: { track: [
      { turn: 3, x: 11, y: 11, note: 'Walks into the gap. Its skirmishers shoot McPherson.' },
      { turn: 5, x: 11, y: 9, note: 'Deep behind the Union line, and alone.' },
      { turn: 6, x: 11, y: 8, note: 'Almost up to the hill from behind. General Smith is wounded.' },
      { turn: 7, x: 11, y: 11, note: 'Caught in crossfire, gets out with heavy losses.' },
    ] },
    c_magevney: { uncertain: true, track: [
      { turn: 4, x: 6, y: 12, note: "Maney's division comes up on the left." },
      { turn: 8, x: 7, y: 10, note: 'Attacks the trenches from the city side.' },
    ] },
    c_maney: { uncertain: true, track: [
      { turn: 4, x: 7, y: 12, note: 'Has lost its way in the woods.' },
      { turn: 7, x: 7, y: 11, note: 'Attacks from the southwest.' },
      { turn: 10, x: 8, y: 9, note: 'Reaches the trench below the hill. Colonel Walker is killed on top of it, sword in hand.' },
    ] },
    c_strahl: { uncertain: true, track: [
      { turn: 4, x: 7, y: 13, note: 'In the second line. Strahl is wounded.' },
      { turn: 10, x: 8, y: 10, note: 'In the trenches that Potts has left.' },
    ] },
    c_carter: { uncertain: true, track: [
      { turn: 4, x: 5, y: 12, note: 'On the left of the division.' },
      { turn: 10, x: 8, y: 11, note: 'In the captured trenches.' },
    ] },
    c_msmith: { uncertain: true, track: [
      { turn: 4, x: 11, y: 13, note: 'Guns are nearly useless in these thickets.' },
      { turn: 8, x: 10, y: 12, note: 'Drags some pieces forward.' },
    ] },

    // ---- Confederate: Cheatham's corps ----
    c_higley: { uncertain: true, track: [
      { turn: 1, x: 4, y: 2, note: "Waits in the city's trenches." },
      { turn: 8, x: 6, y: 2, note: 'Goes forward on the far left.' },
      { turn: 9, x: 7, y: 2, note: 'Pinned down in front of the trenches.' },
      { turn: 12, x: 5, y: 2, note: 'Returns.' },
    ] },
    c_stovall: { uncertain: true, track: [
      { turn: 1, x: 4, y: 3, note: 'Waits.' },
      { turn: 8, x: 6, y: 3, note: "Clayton's division follows the breakthrough." },
      { turn: 9, x: 7, y: 3, note: "In front of DeGress's guns." },
      { turn: 10, x: 8, y: 3, note: 'Takes them.' },
      { turn: 12, x: 5, y: 3, note: 'Ordered back to the city.' },
    ] },
    c_benton: { track: [
      { turn: 1, x: 3, y: 4, note: 'In reserve.' },
      { turn: 8, x: 5, y: 4, note: 'Follows Manigault. Benton is mortally wounded.' },
      { turn: 10, x: 8, y: 4, note: 'In the railroad cut.' },
      { turn: 12, x: 5, y: 4, note: 'Goes back.' },
    ] },
    c_manigault: { track: [
      { turn: 1, x: 4, y: 4, note: 'Waits for the order all morning.' },
      { turn: 8, x: 7, y: 4, note: 'Goes straight up the railroad.' },
      { turn: 9, x: 9, y: 4, note: 'Pours through the open railroad cut.' },
      { turn: 10, x: 9, y: 3, note: 'Its men shoot from the windows of the brick house. Four guns are taken.' },
      { turn: 12, x: 7, y: 4, note: "Sherman's massed guns and Logan's charge end it." },
      { turn: 13, x: 4, y: 4, note: 'Back in the trenches.' },
    ] },
    c_sharp: { track: [
      { turn: 1, x: 4, y: 5, note: 'Waits.' },
      { turn: 8, x: 7, y: 5, note: 'On the right of the railroad.' },
      { turn: 10, x: 8, y: 5, note: 'In the Union trenches.' },
      { turn: 12, x: 6, y: 5, note: 'Falls back.' },
      { turn: 14, x: 4, y: 5, note: 'Back in the city.' },
    ] },
    c_coltart: { uncertain: true, track: [
      { turn: 1, x: 4, y: 6, note: 'Waits.' },
      { turn: 8, x: 6, y: 6, note: 'Attacks south of the railroad.' },
      { turn: 9, x: 7, y: 6, note: 'Stopped in front of Harrow.' },
      { turn: 11, x: 5, y: 6, note: 'Falls back.' },
    ] },
    c_pettus: { uncertain: true, track: [
      { turn: 1, x: 4, y: 8, note: "Stevenson's division, opposite Bald Hill." },
      { turn: 8, x: 6, y: 7, note: 'Attacks uphill.' },
      { turn: 9, x: 7, y: 7, note: 'Close to the trenches.' },
      { turn: 11, x: 5, y: 7, note: 'Falls back.' },
    ] },
    c_cumming: { uncertain: true, track: [
      { turn: 1, x: 4, y: 9, note: 'Opposite Bald Hill.' },
      { turn: 8, x: 6, y: 8, note: 'Attacks, hours after Cleburne has done the same from the other side.' },
      { turn: 9, x: 7, y: 8, note: 'Stopped just short of the top.' },
      { turn: 11, x: 5, y: 8, note: 'Falls back.' },
    ] },
    c_ambulance: { uncertain: true, track: [
      { turn: 1, x: 3, y: 9, note: "At the edge of the city. Its hospitals are close by." },
    ] },
    c_beckham: { uncertain: true, track: [
      { turn: 1, x: 3, y: 6, note: "Fires from the city's forts." },
    ] },
    c_militia: { uncertain: true, track: [
      { turn: 1, x: 3, y: 10, note: 'Old men and boys called out by the governor of Georgia.' },
      { turn: 8, x: 5, y: 10, note: 'Comes out to support the attack, and stands well.' },
      { turn: 11, x: 3, y: 10, note: 'Returns to the forts.' },
    ] },

    // ---- Confederate: Wheeler's cavalry ----
    c_allen: { track: [
      { turn: 3, x: 20, y: 9, note: 'Rides up the Fayetteville Road.' },
      { turn: 4, x: 20, y: 4, note: 'On foot, attacks Decatur from two sides.' },
      { turn: 7, x: 20, y: 3, note: 'Takes the town, but not the wagons.' },
      { turn: 10, x: 20, y: 9, note: 'Called back by Hardee for the third time.' },
      { turn: 11, x: 17, y: 11, note: 'Too late to change anything.' },
    ] },
    c_iverson: { uncertain: true, track: [
      { turn: 3, x: 21, y: 10, note: 'Beside Allen.' },
      { turn: 4, x: 21, y: 4, note: 'Goes around the town.' },
      { turn: 7, x: 19, y: 3, note: 'In the streets of Decatur.' },
      { turn: 10, x: 20, y: 8, note: 'Called back.' },
      { turn: 11, x: 18, y: 10, note: "Joins Hardee's right." },
    ] },
  },
};
