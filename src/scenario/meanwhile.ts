// The front page at the start of a campaign, when the story goes over to another army: what has been happening in the
// parts of the war that this army did not see. The events and figures are real, and so are the words in quotation marks; the
// paper's remarks about them are ours. Each page is
// dated just before the campaign's first battle, and knows nothing of what came later; only the captions do. The
// pictures are those of the battles' own papers. Campaigns that begin at Fort Sumter have an extra edition instead
// (CAMPAIGN_OPENING in papers.ts), and the Army of Northern Virginia I begins the war, so nothing has happened yet.

import type { OpeningPaper, PaperPicture } from './papers';

export interface MeanwhilePaper extends OpeningPaper {
  /** Where the news comes from: "MEANWHILE, IN THE EAST". */
  banner: string;
  picture: PaperPicture;
}

const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;

export const MEANWHILE: Record<string, MeanwhilePaper> = {
  // ---- the Union's campaigns ----
  'tennessee-1': {
    banner: 'MEANWHILE, IN THE EAST',
    dateline: 'Cairo, Illinois, February 4, 1862',
    headline: 'ALL QUIET ON THE POTOMAC',
    deck: 'It was quiet last week as well. The army is drilling, and looks splendid.',
    text: "Since Bull Run General McClellan has made an army out of a crowd. It has more than a hundred thousand men, new uniforms and any number of bands. What it has not done since October is fight, and that affair, at Ball's Bluff, ended in the river. Colonel Baker, a senator and an old friend of the President, was killed there.\n\nThe general has been in bed with typhoid fever. He is better, and says that he has a plan. The President has asked to hear it, and is understood to be reading books about war in the meantime.\n\nThe one good piece of news this winter comes from Kentucky, where General George Thomas beat the rebels at Mill Springs, in the rain. Few people in Washington could find it on the map.",
    box: 'NEWS FROM THE POTOMAC\nMonday: all quiet. Tuesday: all quiet.\nWednesday: a review',
    picture: { file: 'bullrun-confederate', caption: 'The last time that army went anywhere: Bull Run, July 1861. Drawn by Frank Vizetelly.' },
    wikipedia: wiki('Battle_of_Ball%27s_Bluff'),
  },
  'potomac-2': {
    banner: 'MEANWHILE, IN THE WEST',
    dateline: 'Frederick, Maryland, September 13, 1862',
    headline: 'SQUIRREL HUNTERS SAVE CINCINNATI!',
    deck: 'A rebel army came within sight of the Ohio. So did everybody in Ohio who owned a gun.',
    text: "While Lee has crossed the Potomac, two more rebel armies have marched into Kentucky. Kirby Smith holds Lexington and the state capital, and Braxton Bragg is behind him. Last week some of Smith's men came up to the hills across the river from Cincinnati.\n\nGeneral Lew Wallace shut every shop in the city and handed out shovels. A bridge was laid over the Ohio on coal barges in about a day. The governor called for men, and some fifteen thousand came in from the farms with their squirrel guns, and went over it to the trenches. The rebels looked at all this for a day or two, and left.\n\nFor the rest, the summer has gone well in the West. New Orleans and Memphis are ours, and so is Corinth. General Grant, who won at Shiloh in April, is guarding railroads.",
    box: 'THE DEFENSE OF CINCINNATI\nShops closed, shovels issued: one day\nBridge over the Ohio: one more',
    picture: { file: 'monocacy-union', caption: 'General Lew Wallace, who closed the shops. He wrote Ben-Hur later.' },
    wikipedia: wiki('Defense_of_Cincinnati'),
  },
  'tennessee-2': {
    banner: 'MEANWHILE, IN THE EAST',
    dateline: 'Corinth, Mississippi, September 18, 1862',
    headline: "LEE'S WHOLE ARMY DESTROYED!",
    deck: 'So the telegraph says. The telegraph has been wrong before.',
    text: "A tremendous battle was fought yesterday in Maryland, near a creek called the Antietam. According to the dispatch that has come down the wire from Cairo, General Longstreet and his whole division are prisoners, General Hill is dead, and the rebel army of Virginia is no more.\n\nThis paper would like to believe it. It has noticed that no two dispatches agree, that the operators are excited, and that General Lee has been destroyed several times this summer already.\n\nWhat does seem certain is that General McClellan attacked, that the fighting went on from dawn until dark, and that nobody has ever seen so many men fall in one day. The dispatch has been sent over to General Price at Iuka, in case he would like to surrender. He would not.",
    box: 'DESTROYED, ACCORDING TO THE WIRE\nGeneral Lee, General Longstreet\nand General Hill (there are two)',
    picture: { file: 'antietam-union', caption: 'The charge across the Burnside Bridge at Antietam, sketched by Edwin Forbes, 1862.' },
    wikipedia: wiki('Battle_of_Antietam'),
  },
  cumberland: {
    banner: 'MEANWHILE, IN THE EAST',
    dateline: 'Louisville, Kentucky, October 1, 1862',
    headline: 'FREE ON NEW YEAR\'S DAY!',
    deck: 'The President gives the rebel states a hundred days. After that their slaves are free.',
    text: "On September 22 President Lincoln made it known that on the first of January all slaves in any state still in rebellion will be \"then, thenceforward, and forever free.\" He had the paper in his desk all summer, waiting for a victory to put in front of it. Antietam was thought to be near enough. It was the bloodiest day that this country has ever seen, and at the end of it Lee went back to Virginia.\n\nThe order does not touch Kentucky, which is not in rebellion, and which is talking of nothing else.\n\nIn this city General Nelson was shot dead on Monday in the Galt House, by another Union general, after a quarrel. The other general is called Jefferson Davis. He is no relation.",
    box: "THE PRESIDENT'S ORDER\nIssued September 22, 1862\nIn force January 1, 1863",
    picture: { file: 'antietam-confederate', caption: 'Lincoln visits McClellan at Antietam, in the first days of October. Photograph by Alexander Gardner.' },
    wikipedia: wiki('Emancipation_Proclamation'),
  },
  sherman: {
    banner: 'MEANWHILE, IN THE EAST',
    dateline: 'Chattanooga, Tennessee, May 11, 1864',
    headline: 'GRANT DOES NOT TURN BACK!',
    deck: 'Two days of battle in a burning wood. Then the army came to a crossroads, and went south.',
    text: "General Grant went over the Rapidan last week, and met Lee at once, in a wood so thick that nobody could see the enemy or his own regiment. The brush caught fire, with the wounded lying in it. More than seventeen thousand of our men are killed, hurt or missing.\n\nAfter such a battle the army has always gone back over the river. On Saturday night the columns came to the crossroads and waited to be told. General Grant's horse was seen going south. The men are reported to have cheered until they were asked to stop, because Lee could hear them.\n\nHe has sent the President a message by a newspaper reporter: whatever happens, there will be no turning back. The President kissed the reporter.",
    box: 'THE WILDERNESS, MAY 5 TO 7\nUnion losses: about 17,500\nMiles gone back: none',
    picture: { file: 'wilderness-union', caption: 'Wounded men escape from the burning woods. Drawn there by Alfred Waud, 1864.' },
    wikipedia: wiki('Battle_of_the_Wilderness'),
  },
  'potomac-3': {
    banner: 'MEANWHILE, IN THE WEST',
    dateline: 'Culpeper Court House, Virginia, May 3, 1864',
    headline: 'THE NAVY RUNS OUT OF RIVER',
    deck: 'Ten gunboats are stuck in the middle of Louisiana. A lumberman says that he can help.',
    text: "General Grant's friends have been doing well in the West since he took Vicksburg. Chattanooga is safe, and General Sherman is ready to start for Atlanta.\n\nGeneral Banks, on the other hand, has been up the Red River. He was beaten in April at a place called Mansfield, and is coming down again. Admiral Porter went with him, and the river has dropped. Ten of his gunboats are above the rapids at Alexandria, in three feet of water. They need seven.\n\nColonel Joseph Bailey, who used to float logs in Wisconsin, proposes to build a dam, let the water rise, and send the fleet over in one rush. The engineers have had a good laugh. The admiral has said that if damming would get the fleet off, he would have been afloat long ago. Three thousand men are cutting down trees.",
    box: 'THE RED RIVER AT ALEXANDRIA\nWater needed: seven feet\nWater to be had: about three',
    picture: { file: 'winchester-union', caption: 'General Nathaniel P. Banks, who led the way up the Red River, and back.' },
    wikipedia: wiki('Red_River_campaign'),
  },
  valley: {
    banner: 'MEANWHILE, BY THE SEA',
    dateline: 'Strasburg, Virginia, May 22, 1862',
    headline: 'THE PRESIDENT TAKES NORFOLK!',
    deck: 'He asked why nobody had, and went to look for a place to land.',
    text: "General McClellan took a month to capture Yorktown, and found it empty. He is now coming up the Peninsula toward Richmond at the same careful speed.\n\nMr. Lincoln came down by ship to see how things were going, and asked whether anybody had thought of Norfolk, which lies just across the water. Nobody had. So the President had himself rowed ashore by moonlight, to see if the beach would do. Troops were landed on the tenth, and the mayor gave up the city with a long speech and a bundle of rusty keys.\n\nThe rebels had to blow up the Virginia, the ironclad that frightened the whole navy in March. She drew too much water to go up the river, and nobody would have her at sea.",
    box: 'THE CAPTURE OF NORFOLK\nCommanding: General Wool, who is 78,\nand Mr. Lincoln, who is a lawyer',
    picture: { file: 'hampton-roads-confederate', caption: 'The Virginia on her great day, in March 1862. Kurz and Allison print, 1889.' },
    wikipedia: wiki('CSS_Virginia'),
  },
  navy: {
    banner: 'MEANWHILE, IN TENNESSEE',
    dateline: 'Fort Monroe, Virginia, March 7, 1862',
    headline: 'UNCONDITIONAL SURRENDER!',
    deck: 'Two forts and an army are taken in ten days, by a general nobody had heard of.',
    text: "Fort Henry fell to the gunboats on February 6. Ten days later the rebels in Fort Donelson asked General Grant what terms he would give them. \"No terms except unconditional and immediate surrender can be accepted,\" he wrote. \"I propose to move immediately upon your works.\"\n\nIt is the largest army ever captured on this continent. Its two senior generals had left in the night, and the third, who is an old friend of Grant's and once lent him money, had to do the surrendering. Nashville has been given up as well.\n\nThe newspapers have found that his initials fit. They have also printed that he smoked a cigar through the battle, and the public has sent him some ten thousand more.",
    box: 'TAKEN AT FORT DONELSON\nMore than 12,000 men\nand General Buckner, who was left to sign',
    picture: { file: 'fortdonelson-union', caption: 'The Second Iowa takes the trenches at Fort Donelson. Alexander Simplot, 1862.' },
    wikipedia: wiki('Battle_of_Fort_Donelson'),
  },
  'far-west': {
    banner: 'MEANWHILE, IN THE EAST',
    dateline: 'Springfield, Missouri, August 8, 1861',
    headline: 'IT WILL NOT BE OVER IN NINETY DAYS',
    deck: 'The army went out to Bull Run, and so did half of Washington. Both came back quickly.',
    text: "Word has come of a great battle in Virginia on July 21. It began well. People drove out from Washington with opera glasses and sandwiches, and members of Congress went along to see the end of the rebellion.\n\nIn the afternoon fresh rebel troops came in by railroad, and our army decided to go home. It met the carriages on the way. One congressman was too slow, and is in Richmond as a prisoner.\n\nThe President has signed for half a million men, for three years instead of three months, and has sent for General George McClellan, who is 34 and has won some small battles in the mountains. What all this leaves for Missouri General Lyon has asked several times. He has been told to do what he can.",
    box: 'WANTED BY THE PRESIDENT\nIn April: 75,000 men for three months\nIn July: 500,000 men for three years',
    picture: { file: 'bullrun-union', caption: "The 69th New York charges at Bull Run. Harper's Weekly, August 1861." },
    wikipedia: wiki('First_Battle_of_Bull_Run'),
  },

  // ---- the Confederacy's campaigns ----
  'confederate-tennessee-1': {
    banner: 'MEANWHILE, IN VIRGINIA',
    dateline: 'Dover, Tennessee, February 11, 1862',
    headline: 'WASHINGTON IS STILL AFRAID OF US',
    deck: 'General McClellan counts our guns at Centreville every day, from a safe distance.',
    text: "Joseph Johnston's army has sat at Centreville all winter, a day's march from Washington, and the Yankees have not dared to disturb it. They believe that it is enormous. The general has done nothing to correct them.\n\nHis earthworks bristle with cannon. This paper would never print that some of them are tree trunks, painted black, and we ask our readers not to repeat it.\n\nThe news from the coast is not so good. A Yankee general named Burnside has landed on Roanoke Island in North Carolina and taken it, with some 2,500 of our men. And in Kentucky General Zollicoffer, who was near-sighted, rode up to a Union officer in the rain at Mill Springs and gave him an order. He is much missed in Nashville.",
    box: 'THE GUNS AT CENTREVILLE\nIron: some\nPine: also some',
    picture: { file: 'bullrun-union', caption: "The 69th New York at Bull Run, as Harper's Weekly saw it. They have not been back." },
    wikipedia: wiki('Quaker_gun'),
  },
  'mississippi-1': {
    banner: 'MEANWHILE, AT NORFOLK',
    dateline: 'Memphis, Tennessee, February 1, 1862',
    headline: 'A SUNKEN SHIP GETS AN IRON COAT',
    deck: 'The Yankees burned the Merrimack and left her on the bottom. We have found a use for her.',
    text: "What our own river needs is iron, and the navy at Norfolk has most of it. The frigate Merrimack was set on fire and sunk when the Yankees ran from the navy yard last April. She has been pumped out and cut down to the waterline, and a sloping roof has been built on her, two feet of wood with four inches of iron on top. The Tredegar works in Richmond has rolled little else for months.\n\nHer engines were about to be thrown away before the war, and have spent some weeks under water since. It is hoped that they have forgotten the first part.\n\nAll of this is a deep secret. The New York papers have been printing it since the autumn, and are said to be building something of their own.",
    box: 'THE NEW SHIP AT NORFOLK\nIron: some 700 tons\nEngines: do not ask',
    picture: { file: 'hampton-roads-confederate', caption: 'What she did with it, five weeks later. Kurz and Allison print, 1889.' },
    wikipedia: wiki('CSS_Virginia'),
  },
  'virginia-2': {
    banner: 'MEANWHILE, IN THE WEST',
    dateline: 'Leesburg, Virginia, September 5, 1862',
    headline: 'RICHMOND IS OURS!',
    deck: 'It always was. This is the one in Kentucky.',
    text: "General Lee is not the only one going north. Edmund Kirby Smith has marched over the mountains into Kentucky, and on August 30, at a town called Richmond, he met a Union army of new recruits, some of them in uniform for two weeks. By evening there was no Union army. More than four thousand of them are prisoners, and their general, who weighs three hundred pounds, was shot in the thigh and got away all the same.\n\nSmith is now in Lexington, where the ladies are waving handkerchiefs. Cincinnati can hear about it from across the river. Braxton Bragg is coming up behind him with a second army.\n\nIt has been a hard year in the West, and New Orleans, Memphis and Nashville are lost. In one month everything has turned around. Now it needs only to stay that way.",
    box: 'RICHMOND, KENTUCKY, AUGUST 30\nUnion losses: more than 5,000 of 6,500\nOurs: about 450',
    picture: { file: 'perryville-confederate', caption: 'General Benjamin Cheatham, who went to Kentucky with Bragg. Wartime photograph.' },
    wikipedia: wiki('Battle_of_Richmond'),
  },
  'mississippi-2': {
    banner: 'MEANWHILE, IN VIRGINIA',
    dateline: 'Iuka, Mississippi, September 17, 1862',
    headline: 'STONEWALL TAKES HARPERS FERRY!',
    deck: 'More than twelve thousand Yankees give up at once, and come out to have a look at him.',
    text: "Lee is in Maryland. On the way there he sent Stonewall Jackson to clear the enemy out of Harpers Ferry, which lies at the bottom of a bowl. Jackson put cannon around the rim. On Monday morning, after an hour of it, the garrison surrendered, with 73 guns, 13,000 rifles, and more to eat than his men had seen since June.\n\nThe prisoners lined the road to see the famous general. He came by in a dirty coat and a cap that a beggar would have thought twice about. \"Boys, he's not much for looks,\" said one of them, \"but if we'd had him we wouldn't have been caught in this trap.\"\n\nJackson has already gone off to join Lee, near a town called Sharpsburg. There are rumors of a battle.",
    box: 'TAKEN AT HARPERS FERRY\nAbout 12,500 men and 73 guns\nThe cost: 286 of ours killed and hurt',
    picture: { file: 'secondbullrun-confederate', caption: 'General Stonewall Jackson, tidied up for the camera. Photograph, 1862.' },
    wikipedia: wiki('Battle_of_Harpers_Ferry'),
  },
  'confederate-tennessee-2': {
    banner: 'MEANWHILE, AT CHARLESTON',
    dateline: 'LaFayette, Georgia, September 15, 1863',
    headline: 'SUMTER STILL STANDS, MORE OR LESS',
    deck: 'The Yankees have knocked it to pieces. The pieces are being held.',
    text: "It has been a bad summer. Vicksburg is lost, and General Lee has come back from Pennsylvania without a third of his army. So here is some news from the sea.\n\nThe Yankees have taken Battery Wagner at last, by digging up to it for seven weeks and finding nobody at home. From there their great guns have pounded Fort Sumter into a heap of bricks. The admiral then asked General Beauregard to give it up. He was told that he might have it when he could take it and hold it.\n\nHe came to do so on the night of the eighth, with sailors and marines in rowing boats. The garrison threw grenades, bricks, and what was left of the wall. More than a hundred of the visitors have been asked to stay.",
    box: 'FORT SUMTER\nWalls: hardly any\nGarrison: about 300, and in good spirits',
    picture: { file: 'fort-wagner-confederate', caption: 'One of the guns that knocked the forts down, until the end blew off. They sawed it straight and went on.' },
    wikipedia: wiki('Second_Battle_of_Fort_Sumter'),
  },
  'confederate-tennessee-3': {
    banner: 'MEANWHILE, NEAR WASHINGTON',
    dateline: 'Atlanta, Georgia, August 29, 1864',
    headline: 'MR. LINCOLN IS SHOT AT!',
    deck: 'General Early went to look at Washington, and Washington came out to look at him.',
    text: "Lee and Grant are both in the trenches at Petersburg, and neither can move. So in July Lee sent Jubal Early down the Shenandoah Valley, to see who was at home in Washington. It was mostly clerks.\n\nEarly's men came close enough to see the dome of the Capitol, which is finished. They were so worn out by the heat that they had to rest, and by next morning Grant had sent veterans by ship. Mr. Lincoln stood on the wall of Fort Stevens in his tall hat to watch, until a surgeon was hit beside him and somebody told him to get down.\n\n\"We haven't taken Washington,\" Early told one of his officers, \"but we've scared Abe Lincoln like hell.\" There is an election in November. The North is tired of the war, and everything may depend on Atlanta.",
    box: 'FORT STEVENS, JULY 11 AND 12\nMiles from the White House: about five\nPresidents under fire: one',
    picture: { file: 'cedarcreek-confederate', caption: 'General Jubal Early, who is not known for his good temper. Wartime photograph.' },
    wikipedia: wiki('Battle_of_Fort_Stevens'),
  },
  'virginia-3': {
    banner: 'MEANWHILE, IN LOUISIANA',
    dateline: 'Orange Court House, Virginia, May 2, 1864',
    headline: 'BANKS IS BEATEN AGAIN!',
    deck: 'Our men in the Valley used to live on his supplies. Now it is Louisiana\'s turn.',
    text: "General Nathaniel Banks set out in March to go up the Red River to Texas, with a large army, a fleet, and an eye on the cotton. On April 8 Richard Taylor stopped him at Mansfield, with the smaller army, and took twenty guns and two hundred wagons.\n\nTaylor served under Stonewall Jackson, and chased the same general down the Valley two years ago. His own commander had sent word that he was not to fight. The note came when it was nearly over. \"Too late, sir,\" said Taylor. \"The battle is won.\"\n\nThe rest of the news is not so cheerful. Grant has come east. Sherman has a hundred thousand men in front of Joseph Johnston in Georgia. It is thought that they mean to start on the same day.",
    box: 'TAKEN FROM GENERAL BANKS\n1862, in the Valley: his supplies\n1864, at Mansfield: 200 wagons more',
    picture: { file: 'winchester-confederate', caption: 'General Richard Taylor of Louisiana, the son of a President.' },
    wikipedia: wiki('Battle_of_Mansfield'),
  },
  'confederate-valley': {
    banner: 'MEANWHILE, AT RICHMOND',
    dateline: 'New Market, Virginia, May 21, 1862',
    headline: 'THE MONITOR IS SENT HOME!',
    deck: 'Yankee ironclads came within eight miles of the capital, and met a hill.',
    text: "When Norfolk was given up our own ironclad, the Virginia, had to be blown up, and the James River lay open all the way to Richmond. The government packed its papers. Five Yankee warships came up the river, the Monitor among them.\n\nOn May 15 they reached Drewry's Bluff, a hundred feet above the water, where some heavy guns had been dragged up in a hurry and the river blocked with sunken boats. Many of the gunners were the Virginia's own crew, who had met the Monitor before. It turned out that she cannot point her guns high enough to hit a hill. After four hours the ships went away.\n\nThat leaves General McClellan, who is coming by land with a hundred thousand men. It would be a kindness if somebody in this valley kept a few of them busy.",
    box: "DREWRY'S BLUFF, MAY 15\nFour hours of shelling\nThe Galena was hit more than 40 times",
    picture: { file: 'hampton-roads-union', caption: 'The Monitor and the Virginia in March, as shown to paying New Yorkers on Madison Avenue.' },
    wikipedia: wiki('Battle_of_Drewry%27s_Bluff'),
  },
  'confederate-far-west': {
    banner: 'MEANWHILE, IN VIRGINIA',
    dateline: 'Cassville, Missouri, August 1, 1861',
    headline: 'VICTORY AT MANASSAS!',
    deck: 'The Yankees came with a picnic, and left without it.',
    text: "On July 21 the Union army came out from Washington to take the railroad at Manassas, and a crowd in carriages came to watch it. Until the afternoon there was something to see. Then Joseph Johnston's last regiments stepped off the train from the Valley, and went straight into the fight, and the whole Union army ran.\n\nEverybody is talking of a brigadier from Lexington, Virginia, named Thomas Jackson. General Bee pointed at him in the thick of it, and said that he was standing there like a stone wall. General Bee was killed soon after, so nobody could ask him whether he meant it kindly.\n\nMany people in the East believe that the war is as good as won. They have not been to Missouri.",
    box: 'LEFT BEHIND AT MANASSAS\n28 cannon, one congressman\nand a good many sandwiches',
    picture: { file: 'bullrun-confederate', caption: 'The stampede from Bull Run, drawn by Frank Vizetelly, 1861.' },
    wikipedia: wiki('First_Battle_of_Bull_Run'),
  },
};
