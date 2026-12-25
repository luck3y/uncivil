// Every battle in the game, in date order. Add a new one here and it appears in
// the campaign and on the Select Battle screen.

import type { Scenario, Side } from '../engine/types';
import { ANTIETAM } from './antietam';
import { ATLANTA } from './atlanta';
import { BRANDY_STATION } from './brandystation';
import { CAMP } from './camp';
import { BULL_RUN } from './bullrun';
import { FORT_SUMTER } from './fortsumter';
import { CEDAR_CREEK } from './cedarcreek';
import { BENTONVILLE } from './bentonville';
import { CHAMPION_HILL } from './championhill';
import { CHANCELLORSVILLE } from './chancellorsville';
import { CHATTANOOGA } from './chattanooga';
import { CHICKAMAUGA } from './chickamauga';
import { COLD_HARBOR } from './coldharbor';
import { FIVE_FORKS } from './fiveforks';
import { FORT_DONELSON } from './fortdonelson';
import { FORT_HENRY } from './forthenry';
import { FORT_SANDERS } from './fortsanders';
import { FORT_WAGNER } from './fortwagner';
import { FRANKLIN } from './franklin';
import { FREDERICKSBURG } from './fredericksburg';
import { GAINES_MILL } from './gainesmill';
import { GALVESTON } from './galveston';
import { GETTYSBURG } from './gettysburg';
import { GLORIETA } from './glorieta';
import { HAMPTON_ROADS } from './hamptonroads';
import { ISLAND_10 } from './island10';
import { JONESBOROUGH } from './jonesborough';
import { KENNESAW } from './kennesaw';
import { MEMPHIS } from './memphis';
import { NEW_MARKET } from './newmarket';
import { MONOCACY } from './monocacy';
import { NEW_ORLEANS } from './neworleans';
import { PLUM_POINT } from './plumpoint';
import { WINCHESTER } from './winchester';
import { PORT_HUDSON } from './porthudson';
import { CORINTH } from './corinth';
import { SEVEN_PINES } from './sevenpines';
import { PEA_RIDGE } from './pearidge';
import { CHANTILLY } from './chantilly';
import { IUKA } from './iuka';
import { OLUSTEE } from './olustee';
import { CRATER } from './crater';
import { MOBILE_BAY } from './mobilebay';
import { NASHVILLE } from './nashville';
import { PERRYVILLE } from './perryville';
import { MALVERN_HILL } from './malvernhill';
import { APPOMATTOX } from './appomattox';
import { SAILORS_CREEK } from './sailorscreek';
import { PETERSBURG } from './petersburg';
import { THIRD_WINCHESTER } from './thirdwinchester';
import { WESTPORT } from './westport';
import { PRAIRIE_GROVE } from './prairiegrove';
import { FORT_FISHER } from './fortfisher';
import { RESACA } from './resaca';
import { SECOND_BULL_RUN } from './secondbullrun';
import { SHILOH } from './shiloh';
import { WILSONS_CREEK } from './wilsonscreek';
import { STONES_RIVER } from './stonesriver';
import { SPOTSYLVANIA } from './spotsylvania';
import { VICKSBURG } from './vicksburg';
import { WILDERNESS } from './wilderness';
import { WILLIAMSPORT } from './williamsport';
import { isRandomBattle, randomBattleById } from './random';

export type PlayMode = 'union' | 'confederate' | 'hotseat' | 'watch';

export const TUTORIAL: Scenario = CAMP;
export const BATTLES: Scenario[] = [FORT_SUMTER, BULL_RUN, WILSONS_CREEK, FORT_HENRY, FORT_DONELSON, PEA_RIDGE, HAMPTON_ROADS, GLORIETA, ISLAND_10, SHILOH, NEW_ORLEANS, PLUM_POINT, WINCHESTER, SEVEN_PINES, MEMPHIS, GAINES_MILL, MALVERN_HILL, SECOND_BULL_RUN, CHANTILLY, ANTIETAM, IUKA, CORINTH, PERRYVILLE, PRAIRIE_GROVE, FREDERICKSBURG, STONES_RIVER, GALVESTON, CHANCELLORSVILLE, CHAMPION_HILL, VICKSBURG, PORT_HUDSON, BRANDY_STATION, GETTYSBURG, WILLIAMSPORT, FORT_WAGNER, CHICKAMAUGA, CHATTANOOGA, FORT_SANDERS, OLUSTEE, WILDERNESS, SPOTSYLVANIA, NEW_MARKET, RESACA, COLD_HARBOR, PETERSBURG, KENNESAW, MONOCACY, ATLANTA, CRATER, MOBILE_BAY, JONESBOROUGH, THIRD_WINCHESTER, CEDAR_CREEK, WESTPORT, FRANKLIN, NASHVILLE, FORT_FISHER, BENTONVILLE, FIVE_FORKS, SAILORS_CREEK, APPOMATTOX];

/** A battle by its id, a random one included, or undefined. */
export const findBattle = (id: string): Scenario | undefined => (isRandomBattle(id) ? randomBattleById(id) : [TUTORIAL, ...BATTLES].find((b) => b.id === id));

export const battleById = (id: string): Scenario => findBattle(id) ?? BULL_RUN;

/** The campaign's story before each battle, told from one side. */
export const CAMPAIGN_STORY: Record<string, Record<Side, string>> = {
  [FORT_SUMTER.id]: {
    union:
      'Seven states have left the Union, and taken every fort in the South that they could reach. In Charleston Harbor there is one that they have not. Major Anderson has 85 soldiers in it, and enough food for three days. Lincoln has promised to send bread.',
    confederate:
      'There is a new nation, with a president, a congress and a flag. There is also another flag, in the middle of Charleston Harbor, where everybody can see it. General Beauregard has put guns on every side of it, and now the ships from the North are coming.',
  },
  [BULL_RUN.id]: {
    union:
      'The guns at Charleston have settled one thing: it is war. Lincoln has called for 75,000 volunteers, and four more states have gone over to the other side. Newspapers shout "On to Richmond!", and the first volunteers, who signed up for only ninety days, are about to go home. Ready or not, the army marches for Manassas Junction.',
    confederate:
      'The guns at Charleston have settled one thing: it is war. Lincoln has called for 75,000 men, and Virginia has answered by joining the Confederacy. Now a Union army is marching on the railroad at Manassas Junction. Lose it, and the road to Richmond is open.',
  },
  [WILSONS_CREEK.id]: {
    union:
      "The war has gone west. In Missouri, General Nathaniel Lyon has chased the governor out of his own capital, and followed the Southern army to the far corner of the state. Now it has turned around, with friends from Arkansas, Louisiana and Texas. Lyon asks for help, and gets none. He does not want to retreat without a fight.",
    confederate:
      "The war has gone west. Missouri's governor wants to join the Confederacy, and a Union army has chased him out of his capital. General Sterling Price, who used to be governor himself, has gathered farm boys with squirrel guns. General Ben McCulloch has brought real regiments from Arkansas, Louisiana and Texas. He does not think much of the farm boys.",
  },
  [FORT_HENRY.id]: {
    union:
      "Winter. Two rivers lead into the heart of Tennessee, and the South has built a fort on each of them. A general hardly anybody has heard of, Ulysses Grant, has asked twice if he may take one. The answer was yes, in the end. The navy has seven gunboats for him, four of them covered in iron and never tried.",
    confederate:
      "Winter. Two rivers lead into the heart of Tennessee, and there is a fort on each of them. Fort Donelson stands on a hill. Fort Henry was put on a river bank that floods every year, and it is February. General Lloyd Tilghman, who commands it, has written about that to everybody he can think of. Now there is smoke on the river: the Union gunboats are coming.",
  },
  [FORT_DONELSON.id]: {
    union:
      "Fort Henry has fallen, with the river already flowing in through its gates. The navy did it, and did not mind saying so. Now General Ulysses Grant has marched his army twelve miles to the other fort, Donelson, on the Cumberland River. It is much stronger, and it has an army in it.",
    confederate:
      "Fort Henry is under water, with a Union flag over it, and the men who marched out of it are here. A general called Grant, whom nobody knows, has come after them. Fort Donelson is all that is left to protect Nashville. The garrison has just beaten off the Union gunboats, and the men are cheering. Their four generals are not. They have counted the campfires around them.",
  },
  [HAMPTON_ROADS.id]: {
    union:
      "Norfolk, Virginia, was given up in the first week of the war, and its navy yard burned, not very well. A frigate called the Merrimack sank to the bottom with her engines still in her. The Confederates have raised her and covered her with iron. The navy has an ironclad of its own, built in about a hundred days by a Swede whom the admirals did not like. She is called the Monitor, and left New York on Thursday.",
    confederate:
      "The Yankees burned the Norfolk navy yard when they left it, but not the hull of the Merrimack, which sank before it could finish burning. She is the Virginia now, with four inches of iron on her sides. Flag Officer Franklin Buchanan commands her, and an untried crew, half of them soldiers. The Union blockade is anchored a few miles away, made of wood.",
  },
  [GLORIETA.id]: {
    union:
      "Two thousand miles west of the ironclads, there is another war. The Confederate General Henry Sibley, who invented the tent that half the Union army sleeps in, has marched up the Rio Grande with 2,500 Texans. He has won at Valverde and taken Santa Fe, and between him and the gold of Colorado there is only Fort Union. The regulars are busy. So Denver has sent its miners, led by a lawyer they do not like and a preacher who will not preach.",
    confederate:
      "Two thousand miles west of the ironclads, there is another war. General Henry Sibley has promised President Davis the gold of Colorado and the harbors of California, and that the army will live off the country on the way. The country turns out to be mostly rocks. But Santa Fe has been taken, and one more fort is left. The general is ill, as he often is by the afternoon, and Colonel Scurry is leading the column.",
  },
  [ISLAND_10.id]: {
    union:
      "Fort Donelson has cost the South its big fort at Columbus, and the next lock on the Mississippi is a sandbar called Island No. 10. General John Pope has marched an army through the mud of Missouri to get behind it, and has arrived on the wrong side of the river. Andrew Foote has six ironclads on the right side of the river, and will not bring them past the guns. The two of them write to each other daily.",
    confederate:
      "Columbus has been given up, and its guns have gone down the river to Island No. 10. New Madrid was lost in a single day and a rainstorm, and the general who lost it has been promoted and sent away. William Mackall has his job now, with a few thousand men, a lake behind them, and one road out. It is a very strong position, as long as nobody gets around it.",
  },
  [SHILOH.id]: {
    union:
      "In the West, General Grant has pushed up the Tennessee River, deep into the state. His army is camped at Pittsburg Landing, waiting for General Don Carlos Buell's army to join it. Nobody there expects to be attacked.",
    confederate:
      'The war in the West is going badly. Nashville is lost, the first Southern capital to fall. General Albert Sidney Johnston has gathered every man he can at Corinth, Mississippi, to destroy General Grant\'s army at Pittsburg Landing before General Buell\'s can reach it.',
  },
  [NEW_ORLEANS.id]: {
    union:
      "While General Grant counts his dead at Shiloh, the Union navy has come in at the other end of the Mississippi. Flag Officer David Farragut, who commands the fleet, is sixty, and was born in Tennessee, and there were those in Washington who wondered about him. His foster brother, Commander David Dixon Porter, has brought twenty schooners with mortars on them. New Orleans lies 75 miles up the river, behind two forts, a chain, and whatever the Confederates can find that floats.",
    confederate:
      "Richmond is sure that the danger to New Orleans will come down the river, from the north. So the guns, the men and the best of the boats have been sent up it. The enemy has come from the south. There are two old forts in his way, a chain that has broken once already, and three separate navies, no two of which are speaking.",
  },
  [PLUM_POINT.id]: {
    union:
      "The Mississippi is being opened from both ends. Island No. 10 is taken, and the Union gunboats have come down to the next fort on the list, which is Fort Pillow, in Tennessee. Flag Officer Andrew Foote's wound has not healed, and he has gone home on crutches. Captain Charles Davis, an astronomer, has the flotilla now. Each day he sends a mortar boat down to the bend, with an ironclad to mind it.",
    confederate:
      "The Yankees have come down the Mississippi as far as Fort Pillow, and throw shells into it every day from behind the bend. Their ironclads cannot be sunk by guns. Some steamboat captains have offered to try something else. The government has given them a million dollars, fourteen old boats, and no naval officers, which was their one condition.",
  },
  [MEMPHIS.id]: {
    union:
      "The rebels have given up Corinth, in Mississippi, and with it their main railroad, and then Fort Pillow too. The navy is going down the Mississippi to see what is left. A bridge builder, Colonel Charles Ellet, has come along with some steamboats he has filled with timber. He reports to the Secretary of War, who told the admirals about it afterward. The next city on the river is Memphis.",
    confederate:
      "Corinth is lost, and the army has gone from Memphis with everything it could carry. The city has eight river steamers left, armored with railroad iron and cotton. A month ago they sank two Union ironclads at Plum Point by running into them. Now they are out of coal, the enemy is an hour up the river, and it is too late to leave.",
  },
  [GAINES_MILL.id]: {
    union:
      "In the East, George McClellan has brought a hundred thousand men up the Peninsula by ship, and has crept to within six miles of Richmond. Yesterday the rebels attacked the right end of his line, north of the Chickahominy River, and were thrown back. McClellan believes that they have twice as many men as he has. He has told Fitz John Porter to hold on for one more day, while he moves his supplies.",
    confederate:
      "In the East, George McClellan's huge army is six miles from Richmond. General Joseph Johnston is wounded, and Robert E. Lee has taken his place. The newspapers call him Granny Lee, because he is so careful. He has just left twenty-five thousand men in front of McClellan, sent all the others across the Chickahominy, and called Stonewall Jackson down from the Valley to help.",
  },
  [MALVERN_HILL.id]: {
    union:
      "General McClellan has decided that he is not retreating. He is changing his base. For four days the army has changed its base down one narrow road through the swamps, with the enemy behind it, and it has left its hospitals and a mountain of burning supplies on the way. Now it can see the masts of its ships. Between it and General Lee there is one last hill, and Colonel Henry Hunt, who commands the artillery, has been putting cannon on it since yesterday.",
    confederate:
      "General Lee has driven General McClellan from the gates of Richmond, and has tried to trap him every day for a week. Every day something has gone wrong: a road, a map, a general. Yesterday at Glendale the trap was nearly shut. This morning somebody told him that McClellan would probably get away. Yes, said Lee, he will get away, because I cannot have my orders carried out. He is about to give some more.",
  },
  [SECOND_BULL_RUN.id]: {
    union:
      "General McClellan's great march on Richmond is over, and his army is going home by ship. Lincoln has found another general in the West: John Pope, who says that he has only ever seen the backs of his enemies. Now he is looking for one. Stonewall Jackson has marched fifty miles around his army in two days, eaten or burned all of its supplies at Manassas, and disappeared.",
    confederate:
      "Richmond is safe, and nobody calls General Lee \"Granny\" any more. But a second army is coming from the north, under John Pope, whom Lee calls a man who must be suppressed. He has cut his own army in two to do it. Stonewall Jackson is behind Pope already, and James Longstreet is a day's march away.",
  },
  [CHANTILLY.id]: {
    union:
      "The army has fought at Bull Run a second time, and everybody agrees that twice is enough. It is going back to Washington by the Warrenton Pike, in the rain, a wagon at a time. General Pope believes that General Lee is behind him. Lee is. Stonewall Jackson is not. Two cavalrymen have just come in, very wet, to say that there are a great many people on the Little River Turnpike.",
    confederate:
      "General Pope is beaten, and his army is at Centreville, behind good earthworks. General Lee has no wish to knock at the front door. He has sent Stonewall Jackson around by the Little River Turnpike to shut the back one. Jackson's men have marched and fought for a month. It is raining, there is nothing to eat, and for once the foot cavalry is slow.",
  },
  [ANTIETAM.id]: {
    union:
      "General McClellan has taken over what is left of General Pope's army, and the soldiers cheered when he came back. Two weeks after Second Bull Run, General Lee has crossed the Potomac into Maryland. But a lost copy of his orders has been found wrapped around three cigars, and for once the Union knows where he is.",
    confederate:
      'General Lee has not stopped to rest. Two weeks after Second Bull Run, he has taken the war into Maryland. A victory on Northern soil might bring Britain and France to your side. But the army is tired, hungry and scattered, and the Union general McClellan is moving faster than he usually does.',
  },
  [PEA_RIDGE.id]: {
    union:
      "While General Grant was busy at Fort Donelson, General Samuel Curtis marched four small Union divisions down through Missouri, and General Sterling Price's Confederates walked away in front of him, all the way into Arkansas. Now Curtis is two hundred miles from his railroad, and has stopped on a bluff to see what happens. More than half of his men were born in Germany. They wanted General Franz Sigel for a commander, and so did General Franz Sigel.",
    confederate:
      "Generals Sterling Price and Ben McCulloch have won battles together, and cannot stand each other. President Davis has found an answer: he has put General Earl Van Dorn above both. Van Dorn came down with a fever on the way, after swimming a river. He has an ambulance to ride in, 16,000 men, and a plan that ends in St. Louis. It begins with a march by night, around a mountain, in the snow.",
  },
  [WINCHESTER.id]: {
    union:
      "General McClellan is close to Richmond, and wants more men. The men are in northern Virginia, because Stonewall Jackson is in the Shenandoah Valley, and nobody knows where. General Banks was sent to find him. On Friday Jackson found General Banks. He took the town of Front Royal behind his back, and since then the Union army has been going to Winchester as fast as five hundred wagons can go.",
    confederate:
      "General McClellan is so near Richmond that his men can set their watches by its church bells, and a second army is ready to join him. So General Lee has asked General Stonewall Jackson to make as much noise as he can in the Shenandoah Valley. Jackson has marched up it, down it and out of it, and on Friday he came back in behind General Banks. There is a race to Winchester, and the Yankees have the wagons.",
  },
  [SEVEN_PINES.id]: {
    union:
      "General McClellan has taken two months to come up the Peninsula, the land between the York and James rivers, from the sea, and now his men can hear the church bells of Richmond. His army stands on both sides of the Chickahominy, which the maps call a small river. It has rained for most of May. South of the river, at a crossroads with seven large pine trees, General Casey's new regiments are digging as fast as they can. General McClellan is in bed with a fever, and expects nothing until Tuesday.",
    confederate:
      "General Johnston has backed all the way up the Peninsula, and President Davis would like to know when he means to stop. The answer is Saturday. Two Union corps are alone on the south side of the Chickahominy, and three of our columns are to fall on them at once, by three roads. The orders were given in a long talk on Friday, while a storm was going on. Everybody has gone off quite sure of what he is to do.",
  },
  [IUKA.id]: {
    union:
      "While General Lee was in Maryland and General Bragg on his way to Kentucky, the Confederate General Sterling Price marched into Iuka, a railroad town in Mississippi. A Union colonel marched out of it, and forgot to burn the stores. General Price is there now, eating them. General William Rosecrans has lived in Iuka and knows all the roads, and has thought of a trap with two jaws. It will need good timing, or good hearing.",
    confederate:
      "General Lee is back in Virginia, and General Bragg is marching to Kentucky. Bragg wants General Sterling Price to come along, and General Earl Van Dorn wants him to come the other way and attack Corinth. Price has stopped to think about it at Iuka, Mississippi, in the largest grocery store that his army has ever seen. Two Union columns are looking for him. Only one of them is going to find him.",
  },
  [CORINTH.id]: {
    union:
      "While General Lee and General McClellan fought at Antietam, the war in Mississippi has been about railroads. Two of them cross at Corinth, and the Union army has been guarding the spot since May. Two weeks ago General William Rosecrans fought General Sterling Price at Iuka. General Grant was a few miles away with half of the army, and did not hear a thing. Now Price has found General Earl Van Dorn, and they are coming together. Nobody is sure where to, except that it is probably Corinth.",
    confederate:
      "General Bragg is marching through Kentucky, General Lee has been in Maryland, and General Earl Van Dorn would like to be somewhere too. He has joined General Sterling Price's Missourians to his own men, and means to take back Corinth, where the two railroads cross. Then he will march to the Ohio River. General Lovell has some doubts about the first part. The trenches around the town are excellent. Our own army dug them.",
  },
  [PERRYVILLE.id]: {
    union:
      "In the West, the Confederate General Braxton Bragg has marched an army into Kentucky, to bring the state into the Confederacy. General Don Carlos Buell's Union army has followed him for five hundred miles, so slowly that Washington has already fired him once, and taken it back. There has been no rain since the summer. Both armies are looking for water.",
    confederate:
      "In the West, General Braxton Bragg has marched an army all the way into Kentucky. He has brought fifteen thousand extra rifles for the Kentuckians who would come running to join him. They have mostly come to look. Now General Buell's Union army is close behind, and Bragg has spread his own men over half the state to look for it.",
  },
  [PRAIRIE_GROVE.id]: {
    union:
      "While everybody has been looking at Kentucky, there is a war on in the mountains between Missouri and Arkansas, with a few thousand men on each side, and nothing to eat. General James Blunt, a doctor from Kansas, has led his half of the Union army too far into Arkansas. The other half, under General Francis Herron, is a hundred and ten miles behind him. He has sent for it, and it is coming on foot.",
    confederate:
      "General Thomas Hindman was sent to Arkansas in the spring to defend it with an army that did not exist. He made one, by conscription and by shouting, until the leading citizens begged Richmond to take him away. He has been told to send his men to Vicksburg. He has answered that he has something to do first.",
  },
  [FREDERICKSBURG.id]: {
    union:
      "Back in the East, Lincoln has used the victory at Antietam to promise freedom to the slaves of the rebel states, from New Year's Day. He has also lost patience with General McClellan, and given the army to General Ambrose Burnside, who told him twice that he was not the man for it. Burnside marched quickly to the Rappahannock River, halfway to Richmond. Then he waited seventeen days for the boats to make his bridges with, and General Lee used every one of those days.",
    confederate:
      "General Lee's army has rested since Antietam, and it is bigger than it ever was. President Lincoln has promised to free the slaves on New Year's Day, and has sent a new general, Ambrose Burnside, to win him a battle first. Burnside is coming straight at you over the Rappahannock River, at the town of Fredericksburg, and Lee can hardly believe his luck: he has had weeks to choose the hills on which to wait.",
  },
  [STONES_RIVER.id]: {
    union:
      "Two weeks after Fredericksburg, Lincoln needs some good news before New Year's Day, when the slaves of the South are to be free. The only army that can still bring it is in Tennessee. It has a new commander, General William Rosecrans, whom the men call Old Rosy. He has marched out of Nashville in the rain, and has found General Braxton Bragg's Confederates at Murfreesboro.",
    confederate:
      "Two weeks after Fredericksburg, the Confederacy is winning in the East. In Tennessee, General Braxton Bragg's army has spent Christmas at Murfreesboro, with dances and a general's wedding. Now General William Rosecrans is coming from Nashville with more men than you have. Bragg does not want to wait for him.",
  },
  [GALVESTON.id]: {
    union:
      "The navy took Galveston in October without firing a shot, and has kept it since with six gunboats in the harbor and, since Christmas Eve, three companies of the 42nd Massachusetts camped on a wharf. The Confederates in Texas have a new commander, General John Magruder, who likes a show. He has been seen looking at the railroad bridge.",
    confederate:
      "Texas's chief port has been in Yankee hands since October, and Texas has a new general who will not stand for it. General John Magruder means to take Galveston back on New Year's Day, with his army over the railroad bridge in the dark and two steamboats armored with cotton bales coming down the bay.",
  },
  [CHANCELLORSVILLE.id]: {
    union:
      "The winter was cruel. Thousands fell in front of a stone wall at Fredericksburg, and the army has yet another commander. But General Joseph Hooker has fed it, rested it and filled its ranks again. Now he has marched around General Lee's army and crossed the Rappahannock River behind it, to a crossroads in the woods called Chancellorsville. Emancipation is the law, and the army needs a victory to make it real.",
    confederate:
      "At Fredericksburg in December, wave after wave of Union soldiers broke against your guns. Now spring has come, and the new Union general, Joseph Hooker, has crossed the Rappahannock River behind you with twice your numbers, while General Longstreet is away looking for food. Lee does not mean to retreat. He has sent for Stonewall Jackson.",
  },
  [CHAMPION_HILL.id]: {
    union:
      "In the West, General Ulysses S. Grant has tried all winter to reach Vicksburg, the Confederate fortress that closes the Mississippi. Canals, swamps and back rivers have all failed. Now he has run his boats past the guns at night, crossed the river below the town, and marched inland with no supply line at all. He has won four battles in two weeks, and taken Jackson, the capital of Mississippi.",
    confederate:
      "In the West, Vicksburg still closes the Mississippi, but General Grant is behind it, with a Union army that lives on Mississippi chickens. General John Pemberton, who defends it, has two sets of orders. President Davis says that he must hold Vicksburg at any price. General Johnston says that he must come out and fight. He has tried to do a little of both.",
  },
  [VICKSBURG.id]: {
    union:
      "General Pemberton's Confederate army has run into Vicksburg and shut the door. General Grant's men have marched two hundred miles and won five battles in three weeks, and do not see why they should stop now. They attacked on May 19, before everybody had even arrived, and it cost them nearly a thousand men. Grant has given them three days, some coffee, and a great many ladders.",
    confederate:
      "What is left of General Pemberton's army has come back to Vicksburg, tired and ashamed, with the townspeople watching from their porches. Two of his divisions had stayed behind, though, and were not in the battle. The forts are the best in the West. On May 19 the Yankees tried them, and lost more than ten men for every one of ours. It has done the army a great deal of good.",
  },
  [PORT_HUDSON.id]: {
    union:
      "General Grant has the Confederates shut up in Vicksburg. A hundred miles down the river, General Nathaniel Banks has shut up Port Hudson, the only other fort that the South has left on the Mississippi. He outranks Grant, and would like to be done here in time to go and say so. Three of his regiments are black. Some of their captains are too, and he has been trying to get rid of them.",
    confederate:
      "Vicksburg is surrounded, and now so is Port Hudson. General Johnston has ordered the garrison to leave, and President Davis has ordered it to stay, and while the letters were on their way the road closed. General Franklin Gardner, who commands it, has seven thousand men, one mill to grind their corn, a great many dried peas, and five days in which to finish his trenches.",
  },
  [BRANDY_STATION.id]: {
    union:
      "In the East, General Lee has beaten General Hooker at Chancellorsville, and his army is gathering around Culpeper. Its cavalry, under General Jeb Stuart, has paraded for Lee himself. For two years Stuart's horsemen have ridden rings around yours. Hooker thinks Stuart is about to raid north, and sends General Alfred Pleasonton across the Rappahannock River with every horseman he has, and two brigades of infantry, to break him up.",
    confederate:
      "In the East, after Chancellorsville, General Lee is quietly moving his army toward the Shenandoah Valley and the North. General Jeb Stuart's cavalry, camped around Brandy Station to screen the march, has just held a grand review, with a mock charge for the ladies and a parade for General Lee. Tomorrow it rides north. Nobody expects the Yankees to cross the Rappahannock River at dawn.",
  },
  [GETTYSBURG.id]: {
    union:
      "In the East, General Lee's Confederate army is loose in Pennsylvania. It is strung out for miles, living off Northern farms, and the whole North is frightened. Three days before the battle, President Lincoln gives the Union army to General George Meade, who is woken in his tent and thinks he is being arrested. Nobody plans to fight at Gettysburg.",
    confederate:
      "In the East, Stonewall Jackson is dead, but the army has never felt stronger. General Lee has led it across the Potomac River into Pennsylvania, to feed it on Northern corn and to win the battle that ends the war. His cavalry is missing, though, and he does not know how close the enemy is. Somebody has heard there are shoes in Gettysburg.",
  },
  [WILLIAMSPORT.id]: {
    union:
      "In the East, General Lee has been beaten at Gettysburg and is going home, with a train of wounded men seventeen miles long. But it has rained ever since, and the Potomac River has come up in front of him, and Union cavalry has wrecked his only bridge. President Lincoln has looked at the map and seen the end of the war on it. He would like General Meade to look at it too.",
    confederate:
      "In the East, the army has lost at Gettysburg, and is going home with a train of wounded men seventeen miles long. It has reached the Potomac River, on the border of Virginia, and cannot get over it. The ford is under ten feet of brown water, and the bridge has been wrecked. Behind it are General Meade and the whole Union army. General Lee has chosen a ridge to dig in on, and asked for a new bridge.",
  },
  [FORT_WAGNER.id]: {
    union:
      "While the armies march home from Gettysburg, another Union army is sitting on a sandbank in South Carolina. Charleston, where the war began, can be taken if its forts can, and the first of them is Wagner, at the end of a beach. It was attacked a week ago, and that went badly. Colonel Robert Gould Shaw has asked General George Strong for a place in the next attack. His regiment is the 54th Massachusetts, and it has been used mostly to unload ships. He has been given the front.",
    confederate:
      "While General Lee's army marches home from Gettysburg, Charleston is getting ready for visitors. The Yankees have landed on Morris Island and want Fort Sumter back. Between them and it stands Battery Wagner, which is a heap of sand with guns on it. It turns out that a heap of sand is an excellent thing to be inside. General William Taliaferro commands it. All day the ironclads have been coming closer, and the infantry is forming on the beach.",
  },
  [CHICKAMAUGA.id]: {
    union:
      "General Lee is back in Virginia, and Vicksburg has fallen to General Grant. Now General William Rosecrans has pushed General Braxton Bragg's Confederate army out of Chattanooga, Tennessee, the railroad gateway to Georgia, with hardly a shot. He thinks that Bragg is running away. He has spread his own army over forty miles of mountains to catch him.",
    confederate:
      "General Lee is back in Virginia, and Vicksburg is lost, and with it the whole Mississippi. General Braxton Bragg has had to give up Chattanooga, Tennessee, too. But he is not running. He is waiting in the Georgia woods with fresh troops from everywhere, and General James Longstreet is on his way from Virginia over sixteen different railroads.",
  },
  [CHATTANOOGA.id]: {
    union:
      "After Chickamauga the Union army is shut up in Chattanooga. Horses die by the thousand, and soldiers steal the corn that is meant for them. Then General Grant arrives, with General Sherman's men from Vicksburg and General Hooker's from Virginia, and opens a new supply line that the soldiers call the Cracker Line. Now he wants General Bragg off those hills.",
    confederate:
      "From Missionary Ridge and Lookout Mountain you look down on a trapped and hungry Union army. But General Bragg's own generals have asked President Davis to remove him, and Davis has refused. General Longstreet has been sent away to Knoxville with a quarter of the army. And now General Grant is in Chattanooga.",
  },
  [FORT_SANDERS.id]: {
    union:
      "General Bragg's Confederates are beaten at Chattanooga, but a hundred miles up the railroad nobody has heard. General Ambrose Burnside, whom the newspapers have not forgiven for Fredericksburg, took Knoxville, Tennessee, without a fight in September, and the people cheered him in the streets. Now General James Longstreet has shut him up in it. There is bread made of anything that can be ground. In Fort Sanders, at the corner of his line, a lieutenant of artillery is winding telegraph wire around tree stumps, and will not say why.",
    confederate:
      "General James Longstreet wanted a command of his own, a long way from General Braxton Bragg, and he has one. It has no tents, few shoes, and not much to eat. General Ambrose Burnside's Union army is in Knoxville, Tennessee, behind walls of earth, and every day they get higher. There is bad news from Chattanooga, too, though nobody can say how bad. One of its forts, Fort Sanders, looks weak. It has been going to be attacked for nine days. Tomorrow at dawn, then, before anybody can think of another reason to wait.",
  },
  [OLUSTEE.id]: {
    union:
      "Nothing much happens in Virginia in February. But there is an election this year, and President Lincoln has noticed that Florida could vote in it, if there were a loyal government there. Ships have put an army ashore at Jacksonville. It is to take in cattle, cotton, volunteers and anybody who is sorry, and to keep near the coast. General Truman Seymour, who commands it, has been thinking about that last part.",
    confederate:
      "The armies in Virginia and Georgia are in winter quarters, eating what beef there is, and most of the beef comes from Florida. Now a Yankee army has landed at Jacksonville. Florida has almost nobody to stop it, apart from General Joseph Finegan, who used to build railroads. Charleston has sent him General Alfred Colquitt and a brigade of Georgians. The last part of the way there is no railroad. He had not got to it.",
  },
  [WILDERNESS.id]: {
    union:
      "General Ulysses S. Grant has been put in command of all the armies of the Union, the first man since George Washington to hold his rank for good. He leaves the western armies to General Sherman and travels east himself, to live in a tent beside General Meade. On May 4 he crosses the Rapidan River into Virginia. His order to Meade is short: wherever Lee goes, there you will go also. But first he has to get through the Wilderness.",
    confederate:
      "The winter was long and hungry. Now a new Union general has come from the West, Ulysses S. Grant, and he has nearly twice your numbers. \"That man will fight us every day and every hour,\" says General Longstreet, who was at his wedding. General Lee lets him cross the Rapidan River. He wants to catch him in the Wilderness, where General Hooker was beaten a year ago, and where big armies get lost.",
  },
  [SPOTSYLVANIA.id]: {
    union:
      "Two days in the Wilderness have cost you more than seventeen thousand men. Every general before Grant turned back after such a fight. At the Brock Road crossroads, in the dark, the column turns south, and the tired men begin to cheer. If they can reach Spotsylvania Court House first, they will stand between Lee and Richmond.",
    confederate:
      "The woods are still burning, and General Grant's army is gone from in front of you. Others would think that he is going home. General Lee does not. \"He will be at Spotsylvania,\" he says, and sends General Longstreet's corps there. General Richard Anderson leads it, because Longstreet has been shot. They cannot find a place to rest that is not on fire, so they march all night.",
  },
  [NEW_MARKET.id]: {
    union:
      "General Grant wants every Union army to move at once this spring, so that General Lee cannot send help from one place to another. In the Shenandoah Valley of Virginia that means General Franz Sigel. The Germans of the North would fight for nobody else, and in an election year President Lincoln has not forgotten it. Sigel has the wagons and most of the men somewhere behind him, it has not stopped raining, and a former vice president of the United States is waiting up the road.",
    confederate:
      "Everything that General Lee's army eats this summer is growing in the Shenandoah Valley of Virginia, and there is hardly anybody there to guard it. General John C. Breckinridge, who was vice president in Washington four years ago, has scraped together four thousand men. When that was not enough he wrote to the Virginia Military Institute, and asked for its students. They came at once. It rained on them for four days, and the soldiers along the road sang them lullabies.",
  },
  [RESACA.id]: {
    union:
      "General Grant and General Sherman have agreed to go forward on the same day, so that nobody on the other side can lend anybody anything. Grant has the Wilderness, in Virginia. Sherman, in Georgia, has mountains, one railroad, and the Confederate General Joseph E. Johnston, who has never yet been where Sherman wanted him. A week ago the road to Resaca, on that railroad, lay open. Today it does not.",
    confederate:
      "General Joseph E. Johnston held the mountains of northern Georgia, and hoped that General Sherman would try to climb them. Sherman walked around. There was a gap in the hills that nobody was guarding, and nobody has admitted whose job it was. The army has reached Resaca just in time to stand between Sherman and the railroad to Atlanta.",
  },
  [COLD_HARBOR.id]: {
    union:
      "From Spotsylvania to the North Anna River, and from there to the Pamunkey: every time that General Grant goes around General Lee, Lee is there before him. Now there is no room left. Ten miles ahead are the church towers of Richmond, and behind Lee is a river. The Republicans meet in a few days to nominate President Lincoln again. One more push, and it could all be over.",
    confederate:
      "General Grant has lost forty thousand men in a month, and he keeps coming. You have always been in front of him, at Spotsylvania and on the North Anna River, but each time a little closer to Richmond. Now you can go back no farther. General Hoke's men have come up from Petersburg, and General Breckinridge's from New Market in the Shenandoah Valley. There is nobody else to send for.",
  },
  [PETERSBURG.id]: {
    union:
      "Cold Harbor was a mistake, and General Grant has said so. He has not stopped, all the same. One night the trenches in front of General Lee were empty, and engineers laid a bridge nearly half a mile long across the James River. On the other side is Petersburg, where the railroads to Richmond meet. For the first time since the Wilderness, Lee is not there first.",
    confederate:
      "General Lee stopped General Grant at Cold Harbor, and then he lost him. For days nobody could say where a hundred thousand men had gone. General Beauregard could: they were coming to Petersburg. He has told the government in Richmond so by every wire. It has asked him whether he has any men to spare.",
  },
  [KENNESAW.id]: {
    union:
      "While General Grant fights General Lee in Virginia, General Sherman goes for Atlanta. Since the first week of May he has walked around General Joseph E. Johnston's Confederates again and again, and has come seventy miles. Now it has rained for most of June, the wagons are stuck, and Kennesaw Mountain is in the way, with Johnston on top of it. Everybody is waiting for Sherman to go around it.",
    confederate:
      "General Joseph E. Johnston has gone back seventy miles since May, one trench at a time, and has hardly lost a man he did not have to. General Polk, the bishop, was killed by a shell two weeks ago. Now the army is on Kennesaw Mountain, in Georgia, from which you can see the enemy's whole camp, and on a clear day the steeples of Atlanta behind you. The men would like to be attacked, for once.",
  },
  [MONOCACY.id]: {
    union:
      "General Grant has taken nearly every soldier out of the forts of Washington and sent them to Petersburg, in Virginia. Now the Confederate General Jubal Early has come down the Shenandoah Valley and over the Potomac, and there is nobody at home. The president of a railroad was the first to notice. The second was General Lew Wallace, who has had an office in Baltimore since Shiloh, where he took the wrong road and has been blamed for it ever since. This time he knows exactly which road to be on.",
    confederate:
      "General Lee cannot get rid of General Grant at Petersburg, so he has sent General Jubal Early to frighten President Lincoln instead. Early has chased one Union army into the mountains, has come down the whole Shenandoah Valley, and is in Maryland with the best of Stonewall Jackson's old men. Many of them have no shoes, and all of them are hot. But Washington is two days away, and its forts are nearly empty.",
  },
  [ATLANTA.id]: {
    union:
      "From Chattanooga, in Tennessee, General Sherman has pushed General Joseph E. Johnston's Confederates back a hundred miles, around one mountain after another. He is over the last river, and now the church towers of Atlanta, Georgia, are in sight. But it is an election year, the North is sick of war, and President Lincoln expects to lose. He needs this city before November.",
    confederate:
      "General Joseph E. Johnston has fallen back for a hundred miles, from the mountains to the edge of Atlanta, Georgia. President Davis has had enough of it. He gives the army to General John Bell Hood, who lost the use of an arm at Gettysburg and a leg at Chickamauga, and who has never liked to wait. Hold Atlanta until November, and Lincoln may lose the election, and the North its will to fight.",
  },
  [CRATER.id]: {
    union:
      "General Grant has put his army across the James River and in front of the city of Petersburg, where the railroads to Richmond meet. He was a day too late to walk in. Since then both armies have dug, and nothing has moved for six weeks. General Burnside's corps has a regiment of coal miners from Pennsylvania, and they have asked whether they might dig a little farther.",
    confederate:
      "General Lee has got to the city of Petersburg in time, just. Whoever holds it holds the railroads, and whoever holds the railroads feeds Richmond. The lines are so close in front of Blandford Church that the pickets can hear each other cough. Lately the men in Pegram's Salient, a fort that sticks out of the line, say that they can hear something else, and that it comes from underneath.",
  },
  [MOBILE_BAY.id]: {
    union:
      "General Sherman is at the edge of Atlanta, General Grant is stuck in front of Petersburg, in Virginia, and the newspapers have run out of patience with both. On the Gulf of Mexico, ships that run the Union blockade still slip in and out of Mobile, Alabama, under the guns of two forts. Admiral David Farragut has wanted to stop that for two years. He has his monitors at last, and he is not waiting for anybody else.",
    confederate:
      "Atlanta is under siege, and General Lee is stuck at Petersburg. Mobile, Alabama, is still open, and through it come rifles, medicine and boots. Two forts guard the bay, with torpedoes, as mines are called, across the entrance, and an old admiral who once commanded the Virginia at Hampton Roads. Admiral Franklin Buchanan has a new ironclad, the Tennessee, three small gunboats, and no intention of staying in harbor.",
  },
  [JONESBOROUGH.id]: {
    union:
      "Atlanta would not be taken by storm in July, nor by shells in August. So General Sherman has put his army on the road with fifteen days' rations, and walked it around the city. The railroad to Macon, in the south, is the last one that the Confederate General John Bell Hood has. As of yesterday he does not have that either. General William Hardee is standing on what is left of it, at Jonesborough.",
    confederate:
      "For a day General John Bell Hood believed that General Sherman had gone home from Atlanta. Then the telegraph to Macon, in the south, stopped. General William Hardee was sent to Jonesborough, on the last railroad, with two corps to drive the enemy into the river, and the enemy did not go. Last night General Hood called one of the corps back. Atlanta is to be given up, and somebody has to hold the door while the army leaves.",
  },
  [THIRD_WINCHESTER.id]: {
    union:
      "The Confederate General Jubal Early came within sight of the Capitol in July, and General Grant has had enough of the Shenandoah Valley. He has given it to General Philip Sheridan, who is thirty-three, five feet five, and in a hurry, with orders to follow the enemy to the death. For six weeks Sheridan has done nothing that anyone could see. Then a schoolteacher in Winchester, Virginia, Rebecca Wright, sent him a note, which a man named Thomas Laws carried through the lines: some of Early's men had been called back to General Lee.",
    confederate:
      "General Jubal Early has frightened Washington, burned a town in Pennsylvania, and kept a Union army three times the size of his own busy all summer. He has begun to think that its new general is timid. So he has sent half of his men north to break a railroad, just when General Grant has come to visit that new general, Philip Sheridan, and has said to him two words: go in.",
  },
  [CEDAR_CREEK.id]: {
    union:
      "The Shenandoah Valley of Virginia feeds General Lee's army, and three times it has been the road to the North. General Grant has sent General Philip Sheridan to end that. Sheridan has beaten General Jubal Early twice in September, and burned the barns and the harvest behind him. Now he thinks the work is done, and has gone to Washington for a meeting. The election is three weeks away.",
    confederate:
      "In July, General Jubal Early came so close to Washington that he could see the dome of the Capitol. Since then General Philip Sheridan has beaten him twice, and burned the Shenandoah Valley from end to end, so that there is nothing left to eat. Early can starve, or he can attack an army twice the size of his own. From the top of the mountain, General John B. Gordon has looked down into its camps and counted the tents.",
  },
  [WESTPORT.id]: {
    union:
      "Far to the west of General Sheridan and General Sherman there is another army on the move, and nobody has paid it much attention. The Confederate General Sterling Price has come back to Missouri with 12,000 horsemen, to take St. Louis, or the capital, or the election. He has found them all too well guarded, and is going west, toward Kansas, whose governor does not believe in him.",
    confederate:
      "Three years ago General Sterling Price was driven out of Missouri, and he has asked every month since to go back. Now he has. St. Louis was too strong, and Jefferson City was too strong, but the farms were not, and his wagons are full. There is only Kansas City in front of him. Behind him is all the cavalry that the Union could find.",
  },
  [FRANKLIN.id]: {
    union:
      "President Lincoln has been elected again, and General Sherman has burned Atlanta behind him and marched off to the sea. The Confederate General John Bell Hood did not follow him. He has gone north into Tennessee with forty thousand men, to take Nashville back. Only General John Schofield's small army is in his way, and last night it barely slipped past him at Spring Hill. Now it has come to a river at Franklin, and the bridges are not ready.",
    confederate:
      "Atlanta is gone, and General Sherman has marched off to the sea. General John Bell Hood has gone the other way, with forty thousand ragged men, home into Tennessee. If he can take Nashville, he can go on to the Ohio River, or over the mountains to General Lee. Last night the enemy was in a trap at Spring Hill, and somebody left it open. Now it is at Franklin, with a river behind it, and Hood does not mean to let that happen twice.",
  },
  [NASHVILLE.id]: {
    union:
      "The Confederate General John Bell Hood has followed General Schofield to the edge of Nashville, the capital of Tennessee, and dug in on the hills. General George Thomas, inside the city, has the larger army, and will not move until his cavalry has horses and the roads have no ice. President Lincoln is worried, General Grant is furious, and a new general is already on his way. Then the weather changes.",
    confederate:
      "What is left of General John Bell Hood's army sits on the frozen hills in front of Nashville, the capital of Tennessee. It cannot storm the city, and it cannot go home without a victory. So it waits for General George Thomas to attack, as the enemy waited at Franklin. Half of the generals are gone, many of the men have no shoes, and General Forrest has been sent away with most of the cavalry.",
  },
  [FORT_FISHER.id]: {
    union:
      "General Lee's army at Petersburg, in Virginia, lives on what comes through one harbor. Ships that run the Union blockade, painted gray, go into Wilmington, North Carolina, at night with bacon, boots and rifles, under the guns of Fort Fisher. General Benjamin Butler was sent to capture the fort at Christmas. He blew up a ship full of powder beside it, which woke the garrison, looked at the walls, and went home. General Grant has asked President Lincoln for a new general.",
    confederate:
      "There is one port left: Wilmington, North Carolina. Everything that General Lee's men eat, wear and shoot comes in past the guns of Fort Fisher, which Colonel William Lamb has been piling up for two and a half years, and which is made almost entirely of beach. At Christmas it saw off General Benjamin Butler and the largest fleet of the war. Now the fleet is back, and General Butler, unfortunately, is not.",
  },
  [BENTONVILLE.id]: {
    union:
      "Three months have passed. General Sherman gave President Lincoln the city of Savannah for Christmas, and then turned north, through swamps that were thought to be impassable. South Carolina has burned behind him. He is in North Carolina now, a few days' march from fresh shoes, a railroad and the mail. Nobody has seriously tried to stop him since Atlanta, and he has begun to think that nobody will.",
    confederate:
      "Three months have passed. General Hood has resigned, and General Lee has sent for General Joseph E. Johnston again. His orders are to concentrate all available forces and drive back General Sherman, who is marching through North Carolina. The forces are the wreck of Hood's army, the garrisons of Charleston and Savannah, one division of Lee's, and some boys of seventeen. But Sherman's two columns have drifted a day apart, and General Wade Hampton has found a place, near Bentonville, to hide an army.",
  },
  [FIVE_FORKS.id]: {
    union:
      "General Grant has fought General Lee all the way to Petersburg, and lost more men than Lee had. General Sherman has marched to the sea and halfway back, President Lincoln has been elected again, and slavery is being voted out of the Constitution. Lee is pinned in his trenches at Petersburg, starving, with one railroad left. General Sheridan is sent to take it.",
    confederate:
      "The Shenandoah Valley is gone, and Atlanta, and Savannah, and Charleston. For nine months General Lee has held Petersburg with fewer men every week, barefoot and living on a handful of corn. One railroad is still open. Lose the crossroads at Five Forks, and it is cut, and Richmond is lost with it.",
  },
  [SAILORS_CREEK.id]: {
    union:
      "Richmond has fallen at last. Black cavalrymen were among the first to ride in, and President Lincoln has walked through its streets, holding his son by the hand. But General Lee has slipped away to the west with what is left of his army, and if he reaches General Johnston's in North Carolina the war goes on. General Grant does not mean to follow him. He means to get in front of him, and has sent General Sheridan to do it.",
    confederate:
      "The government left Richmond by the last train, and the army left on foot. For four days General Lee's men have marched west with almost nothing to eat. The rations that were to wait for them at Amelia Court House were not there. The next ones are at Farmville, one more night's march away, and the road is full of wagons. Somewhere to the left, all the time, there are horsemen.",
  },
  [APPOMATTOX.id]: {
    union:
      "General Lee has lost a quarter of his army at Sailor's Creek, and the rest is still marching west. General Grant has written to him to suggest that it might stop. Lee has asked, politely, what the terms would be if it did. Last night General Custer got to Appomattox Station first and took the trains with Lee's dinner. There is one road left, and tonight nobody in the Union army is allowed to sleep until somebody is standing on it.",
    confederate:
      "It is a week since Richmond fell. The army has left behind its guns, its wagons and a man at every fence corner, and last night the enemy burned the trains with the food. General Lee sat on a blanket by the fire with General Gordon, General Longstreet and his nephew, General Fitzhugh Lee. They decided to try once more. If there is only cavalry on the road to Lynchburg, they will go through it. If there is infantry, there is only one thing left to do.",
  },
};
