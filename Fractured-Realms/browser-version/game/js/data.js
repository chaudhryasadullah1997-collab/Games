'use strict';
// ---------- weapons ----------
// kind, damage per hit, hits a second, area?, special, special damage, special cooldown, description
const WP={
 blade:{n:'Wick Blade',k:'close',d:22,s:3,sp:'Parry',sd:60,cd:1.8,t:'Three blows: two cuts, then a heavy one that throws a wave of light. Parry sends shots back.'},
 cutters:{n:'Diamond Cutters',k:'close',d:10,s:6,sp:'Blink cut',sd:35,cd:2.6,t:'Four quick cuts and a crossing finish. Double damage from behind.'},
 maul:{n:'Lead Maul',k:'close',d:70,s:.9,area:1,sp:'Gravity well',sd:55,cd:5.5,t:'Hold to charge, release to launch enemies into walls and each other.'},
 spear:{n:'Pen Spear',k:'close',d:18,s:3,sp:'Underline',sd:40,cd:3.2,t:'Two long thrusts through everyone in a line, then a full spin.'},
 chain:{n:'Chain Lantern',k:'close',d:18,s:2.7,area:1,sp:'Let it fly',sd:45,cd:3.5,t:'Two wide swings round you, then a slam that bursts into flame.'},
 kiln:{n:'Kiln Gauntlets',k:'close',d:12,s:5,sp:'Uppercut',sd:60,cd:3.2,t:'Four burning punches. The last one bursts. Uppercut sends them into the air.'},
 bow:{n:'Shard Bow',k:'ranged',d:48,s:1.2,sp:'Falling glass',sd:72,cd:5,t:'Hold to draw. Let go on the flash for a critical hit that pierces.'},
 needle:{n:'Needle and Thread',k:'ranged',d:9,s:6,sp:'Pull the thread',sd:14,cd:.9,t:'Stick needles everywhere, then rip them all back through the crowd.'},
 prism:{n:'Prism Lens',k:'ranged',d:6,s:10,sp:'Set a prism',sd:30,cd:6,t:'A steady beam that splits on what it hits. Let it cool.'},
 pipe:{n:'Blowpipe',k:'ranged',d:40,s:1.2,area:1,sp:'Big breath',sd:90,cd:5,t:'Molten bubbles that bounce once, then burst.'},
 bell:{n:'Handbell',k:'ranged',d:14,s:2.2,area:1,sp:'Toll',sd:50,cd:5,t:'Rings that hit everyone they pass through.'},
 moth:{n:'Moth Jar',k:'ranged',d:7,s:7,sp:'Open the lid',sd:56,cd:5,t:'Moths that find enemies for you.'},
 staff:{n:'Cinder Staff',k:'ranged',d:34,s:1.4,area:1,sp:'Meteors',sd:45,cd:5.5,t:'Fireballs that explode over an area and set it alight.'}
};
// ---------- abilities ----------
const SK={
 flare:{n:'Flare',r:'shadow',d:'20',cd:7,area:1,t:'A burst of light. Stuns enemies and burns away shots.'},
 snuff:{n:'Snuff',r:'shadow',d:'next hit ×3',cd:9,t:'Put your lantern out. Enemies lose you and your next hit triples.'},
 candle:{n:'Long Candle',r:'shadow',d:'8 a second',cd:12,area:1,t:'Plant a candle that lights the floor and burns whoever comes near.'},
 tilt:{n:'Tilt',r:'tilted',d:'40 per slam',cd:5,area:1,t:'Tip the room. Everyone falls the way you aim.'},
 anvil:{n:'Anvil',r:'tilted',d:'75',cd:8,area:1,t:'Drop a lead weight that stays there.'},
 float:{n:'Float',r:'tilted',d:'they take +50%',cd:9,area:1,t:'Lift everyone in a circle off the floor for three seconds.'},
 boot:{n:'Boot',r:'tiny',d:'110',cd:10,area:1,t:'Call the giant boot down where you point.'},
 crumb:{n:'Crumb Trail',r:'tiny',d:'none',cd:9,area:1,t:'Enemies gather round the crumbs for four seconds.'},
 ants:{n:'Ant Line',r:'tiny',d:'6 × 9',cd:11,t:'Six ants march out in a row and bite whatever they meet.'},
 toll:{n:'Bell',r:'sound',d:'25',cd:6,area:1,t:'Ring out. Shoves, stuns and shows what is hidden.'},
 hush:{n:'Hush',r:'sound',d:'none',cd:12,t:'You make no sound for four seconds. Enemies lose you.'},
 feedback:{n:'Feedback',r:'sound',d:'up to 90',cd:10,area:1,t:'Soak up damage for two seconds, then burst with three times as much.'},
 star:{n:'Falling Star',r:'space',d:'90',cd:9,area:1,t:'Call a burning rock out of the sky where you point.'},
 hole:{n:'Black Hole',r:'space',d:'12 a second',cd:12,area:1,t:'A small dark point that drags everyone into one heap for three seconds.'},
 orbit:{n:'Satellites',r:'space',d:'16 a stone',cd:11,area:1,t:'Three stones circle you for seven seconds and hit whoever comes near.'},
 wraith:{n:'Soul Procession',r:'shadow',d:'5 × 34',cd:9,area:1,t:'Five burning skulls hunt through the room, passing through everyone they catch.'},
 quake:{n:'Fault Line',r:'tilted',d:'46 a spike',cd:7,area:1,t:'Split the floor in a long line. Stone spikes throw everyone on it aside.'},
 knives:{n:'Top Drawer',r:'tiny',d:'14 × 19',cd:7,t:'Empty the whole knife drawer in a wide fan. Every knife goes straight through.'},
 storm:{n:'Thunderclap',r:'sound',d:'8 × 42',cd:9,area:1,t:'Eight bolts of lightning find whoever is near and stun them.'},
 nova:{n:'Dead of Winter',r:'space',d:'38',cd:10,area:1,t:'A wave of frost that freezes everyone near you for two seconds.'},
 pyre:{n:'Pyre',r:'kindler',d:'3 × 18',cd:7,area:1,t:'Three rings of fire roll outward from you.'},
 leash:{n:'Leash',r:'seamstress',d:'shares 100%',cd:9,t:'Tie two enemies together. What hurts one hurts both.'},
 ink:{n:'Ink',r:'inkwright',d:'15 a second',cd:6,area:1,t:'Hold and drag to draw a burning line. Close a loop to crush what is inside.'},
 reflect:{n:'Reflect',r:'lensgrinder',d:'60% of yours',cd:14,t:'Your reflection fights beside you for seven seconds, the other way round.'}
};
const PAIRS=[
 ['blade','flare','Daylight edge','While the flare burns, every swing throws your wave of light.'],
 ['blade','feedback','Loud answer','A parry counts double towards Feedback.'],
 ['cutters','snuff','Lights out','The first cut out of the dark hits six times as hard, not three.'],
 ['cutters','hush','Quiet work','While you are silent, every cut counts as from behind.'],
 ['maul','tilt','Downhill','Enemies fall with the room and crash a second time.'],
 ['maul','float','Tee shot','A floating enemy flies through the others and hurts them all.'],
 ['maul','anvil','Double header','Hit the anvil with the maul and it becomes a cannonball.'],
 ['spear','ink','Wet nib','Thrust through your own ink and it burns twice as hot.'],
 ['chain','candle','Relit','Swing through the candle and your chain sets fire.'],
 ['chain','crumb','Round the table','Gathered enemies take double from your chain.'],
 ['chain','leash','Tangle','Your chain drags both tied enemies into one heap.'],
 ['kiln','boot','Uppercut','Whoever is in the air when the boot lands takes double.'],
 ['bow','float','Clay pigeons','Floating enemies are always hit for a critical.'],
 ['needle','tilt','Loose threads','Needles in the floor slide through the crowd when it tips.'],
 ['needle','leash','Stitched','Ripping one enemy rips the other twice as hard.'],
 ['prism','reflect','Hall of mirrors','While your reflection is out, both beams burn twice as hot.'],
 ['prism','candle','Lighthouse','While the candle burns, your beam sets fire and never overheats.'],
 ['pipe','boot','Pop','The boot bursts every bubble on the floor.'],
 ['pipe','flare','Annealed','While the flare burns, bubbles grow to twice the size.'],
 ['bell','toll','Peal','Enemies caught by the Bell and then your ring take 50 more and are stunned.'],
 ['bell','ants','Marching band','The ants march and bite twice as fast.'],
 ['moth','candle','Drawn to the flame','Moths near the candle bite twice.'],
 ['staff','pyre','Bonfire','After Pyre, your fireballs are half as wide again for five seconds.'],
 ['staff','crumb','Slow roast','Fireballs hit gathered enemies for double.'],
 ['staff','hole','Event horizon','Fireballs hit enemies held by the black hole for double.'],
 ['maul','hole','Big crunch','Enemies held by the black hole take double from your maul.'],
 ['cutters','hole','Backs turned','Everyone in the black hole counts as facing away from you.'],
 ['chain','orbit','Solar system','Your stones circle twice as fast and hit twice as hard.'],
 ['bow','star','Shooting star','A shot let go on the flash calls a small star down on whoever it hits.'],
 ['spear','storm','Lightning rod','Your spear hits stunned enemies for a critical.'],
 ['blade','nova','Icebreaker','Your blade hits stunned enemies for a critical.'],
 ['cutters','knives','Cutlery','After the knives, your next five cuts are critical.'],
 ['moth','wraith','Night flight','Each skull brings two moths with it.'],
 ['maul','quake','Aftershock','The fault line opens a second time.'],
 ['staff','float','Airburst','Fireballs hit floating enemies for double.']
];
const pairOf=(w,s)=>PAIRS.find(p=>p[0]===w&&p[1]===s);
// ---------- classes ----------
const CL={
 glassblower:{n:'Glassblower',w:'kiln',s:'boot',hp:105,da:2,sp:1.05,tr:'Hot hands',tt:'Every sixth hit bursts into flames around you.',d:'Fists full of fire. Gets close and stays there.'},
 lamplighter:{n:'Lamplighter',w:'blade',s:'flare',hp:100,da:2,sp:1,tr:'Steady',tt:'A hit costs you half as much Flow.',d:'The all-rounder. A good first pick.'},
 kindler:{n:'Kindler',w:'staff',s:'pyre',hp:80,da:2,sp:.98,tr:'Kindling',tt:'Everything that hits an area does 25% more, and fire jumps to others when an enemy dies.',d:'The mage. Fireballs, meteors and rings of flame.'},
 cutter:{n:'Cutter',w:'cutters',s:'snuff',hp:75,da:3,sp:1.1,tr:'Slippery',tt:'An extra dash. Dashing through enemies turns them round.',d:'Fast and fragile. Lives behind people.'},
 leadsmith:{n:'Leadsmith',w:'maul',s:'tilt',hp:130,da:1,sp:.9,tr:'Heavy',tt:'Slams hurt 40% more, and you take 15% less damage.',d:'Slow, sturdy, throws crowds.'},
 watcher:{n:'Watcher',w:'bow',s:'float',hp:80,da:2,sp:1.02,tr:'Patient',tt:'Stand still for a second and the next shot hits 60% harder.',d:'Picks them off from across the room.'},
 seamstress:{n:'Seamstress',w:'needle',s:'leash',hp:90,da:2,sp:1,tr:'Every stitch',tt:'Needles stuck in an enemy slow it down.',d:'Sets everything up, then one big pull.'},
 bellringer:{n:'Bellringer',w:'bell',s:'toll',hp:100,da:2,sp:.97,tr:'Good ears',tt:'You sense enemies through the dark.',d:'Holds a crowd at arm’s length.'},
 inkwright:{n:'Inkwright',w:'spear',s:'ink',hp:95,da:2,sp:1,tr:'Well read',tt:'One more word fits on your weapon.',d:'Reach, and lines you draw yourself.'},
 lensgrinder:{n:'Lensgrinder',w:'prism',s:'reflect',hp:85,da:2,sp:1,tr:'Cool head',tt:'Every kill cools the lens.',d:'One long beam, then many.'}
};
// ---------- words ----------
const WORDS={
 BURNING:{c:'#ff7a2e',d:'Hits set enemies alight.'},FREEZING:{c:'#8fd8ff',d:'Hits slow, and six of them freeze.'},
 CHAINING:{c:'#ffe45c',d:'Hits leap to two more enemies.'},DOUBLE:{c:'#ff8fd0',d:'Every attack happens twice, the second weaker.'},
 BOUNCING:{c:'#9bdc6a',d:'Shots ricochet and struck enemies fly further.'},HEAVY:{c:'#b79bff',d:'Cracks enemies much sooner.'},
 THIRSTY:{c:'#ff4d6d',d:'Every tenth hit gives back a little light.'},ECHOING:{c:'#4fe3c8',d:'A ghost repeats each attack a moment later.'}
};
// ---------- upgrades found during a run ----------
const FAM={flow:['Dance','#e8c04a','Hits at Bright Flow or higher refill your dash.'],fall:['Fall','#9a82d8','Every dash lands as a shockwave that hurls enemies away.'],echo:['Echo','#49bfa8','A second you repeats every attack half a second later.'],ember:['Ember','#e8733a','Your lantern burns twice as wide, and burning enemies explode when they die.'],thief:['Thief','#d8527f','Your stolen move refills itself.'],hour:['Hour','#5b95d6','Slipping past an attack stops time, and your next three hits are critical.'],storm:['Storm','#7fd4ff','Every fifth hit calls lightning down on whoever you struck.'],hunger:['Hunger','#c23a4e','Your weapon kills outright anyone below a fifth of their health.'],curse:['Cracked','#c22a35'],plain:['Lamp oil','#b8ac90']};
const BO={
 f1:['flow','Quick hands','Flow builds 60% faster.'],f2:['flow','Steady flame','Flow fades half as fast and hits cost less of it.'],f3:['flow','Hot glass','Each rank of Flow adds another 9% damage.'],f4:['flow','Second step','One more dash in reserve.'],
 s1:['fall','Heavy air','Enemies fly further, and slams hurt 60% more.'],s2:['fall','Broken landing','A slammed enemy sprays six shards.'],s3:['fall','Shoulder','Dashing through enemies throws them aside.'],s4:['fall','Low ceiling','Slams crack enemies almost at once.'],
 e1:['echo','Afterimage','Each dash leaves a ghost that attacks.'],e2:['echo','Say it again','Every fourth attack repeats itself.'],e3:['echo','Wake','Shattering a cracked enemy calls a ghost for five seconds.'],e4:['echo','Choir','Ghosts and echoes hit 60% harder.'],
 l1:['ember','Burning glass','Your lantern scorches enemies near you.'],l2:['ember','Tall flame','Maximum light +25, and refill that much.'],l3:['ember','Backdraft','When you are hurt, you burst into flame.'],l4:['ember','Dry tinder','Fire burns 80% hotter.'],l5:['ember','Comet tail','Every dash leaves a trail of fire.'],
 t1:['thief','Light fingers','Stolen moves carry two more uses.'],t2:['thief','Practised','Stolen moves hit 60% harder.'],t3:['thief','Savour','Shattering a cracked enemy returns 5 light.'],t4:['thief','Weak seams','Enemies crack sooner and stay cracked longer.'],
 h1:['hour','Held breath','Dashing through an attack slows time.'],h2:['hour','Early bell','Abilities return 35% sooner.'],h3:['hour','Slow glass','Enemy shots fly 30% slower.'],h4:['hour','Patience','Hold off attacking for a second and the next hit does 2.4 times as much.'],
 z1:['storm','Static','Critical hits leap to two more enemies for 14.'],z2:['storm','Spark step','Lightning strikes the place you dash away from, for 28.'],z3:['storm','Thunderhead','Your special also calls three bolts, 24 each.'],z4:['storm','Storm cloak','A perfect dodge brings lightning down on everyone near you.'],
 v1:['hunger','Red edge','+30% damage to anyone below half health.'],v2:['hunger','Open wounds','Your hits leave wounds that bleed for 12.'],v3:['hunger','Feast','Every kill gives back 1 light.'],v4:['hunger','Executioner','After you shatter a cracked enemy, your next four hits are critical.'],
 c1:['curse','Open flame','+70% damage, but your light drains while enemies live.'],c2:['curse','Thin glass','+2 dashes and +18% speed, but half your maximum light.'],c3:['curse','Blood price','Your special never waits. It costs 4 light instead.'],c4:['curse','Borrowed night','+40% damage and kills return 1 light, but every realm goes dark.'],
 p1:['plain','Trim the wick','Refill 35 light.'],p2:['plain','Another word','One more word can cling to your weapon.'],p3:['plain','Wider wick','All area damage +25% and a little wider.']
};
// ---------- the workshop: permanent, bought with wax ----------
const META={
 hp:['Thicker coat','+8 maximum light',10,30,1.32],speed:['Worn-in boots','+3% speed',5,40,1.5],dmg:['Heavier hands','+5% damage',8,45,1.42],
 haste:['Quicker wick','Abilities return 5% sooner',5,45,1.5],area:['Wide flame','+6% area damage and size',5,50,1.5],heal:['Mender','Recover 3 light after every room',4,50,1.6],
 greed:['Wax collector','+12% wax',4,40,1.7],reroll:['Second look','Reroll the upgrade choice once more each run',3,80,1.8],
 word:['Old habit','Start each run with a random word',1,180,1],dash:['One more step','One extra dash',1,260,1],revive:['Hidden ember','Once per run, relight at 40% instead of dying',1,400,1]
};
const upCost=k=>Math.round(META[k][3]*META[k][4]**(meta.up[k]||0));
const up=k=>meta.up[k]||0;
// ---------- realms ----------
const RL={
 shadow:{n:'The Dark Pane',like:'Horror survival',goal:'Fight through three levels while staying lit.',amb:'#2b3152',acc:'#ffab5e',
  how:['Your light is your health, and also how far you can see.','Walk into the braziers to light them. Each gives a little back.','Enemies in the dark take half damage. Bring them to the light.','Stand higher than an enemy and you hit a fifth harder. Drop from a ledge to land on them.'],
  hint:['The braziers flicker. Light more of them.','Your lantern leans toward the last enemy.'],
  st:'Isaude cut out her fear of the dark first. Nobody frightened can sit up all night at a cutting table.',
  mem:'After that she walked home without a lamp. She said the night had nothing to say to her. That was the week she hired me, so that somebody would be frightened for her.'},
 tilted:{n:'The Tilted Pane',like:'Physics brawler',goal:'Smash everyone, mostly without touching them.',amb:'#3a3450',acc:'#c79bff',
  how:['The floor leans and everything loose slides. An arrow on the floor shows which way.','Knock enemies downhill into walls and weights for slam damage.','Hit a lead weight to send it rolling. It crushes you too.'],
  hint:['Loose weights glint when an enemy is below them.','Hit a weight toward the crowd.'],
  st:'Up was never a thing she doubted. She cut that out too, because the window needed one pane that could lean and not fall.',
  mem:'She asked me which way was up, once, holding a cup. She laughed so that I would take it for a joke. The tea was already on the ceiling.'},
 tiny:{n:'The Small Pane',like:'Run the gauntlet',goal:'Cross her mother’s kitchen to the door at the far end.',amb:'#45392c',acc:'#ffd27a',
  how:['You are the size of a beetle. Cups and crumbs are your cover.','When a round shadow grows, move. The boot is coming.','You do not have to fight everyone, but the boot comes faster if you linger. Lure them under it.'],
  hint:['Follow the arrow at the edge of the screen.','The boot starts landing on the enemies instead.'],
  st:'This is the kitchen where she was small enough to hide behind the stove. Every grown person was a pair of boots.',
  mem:'She gave the window that whole house, the blue cups and her mother humming. She never said the word home again. She said "the building".'},
 sound:{n:'The Quiet Pane',like:'Stealth',goal:'Find the music boxes in the dark and stand by each until it stops.',amb:'#16262d',acc:'#8ff0ff',
  how:['Sound shows you the room, and shows you to them. They hunt the last noise, not you.','Hold the walk quietly button to make no sound. Attacks and dashes are loud.','You do not have to kill them all. Make a noise, then be somewhere else.'],
  hint:['The nearest music box plays louder.','A thin ring keeps pulsing from it.'],
  st:'She used to sing while she cut. You could tell what colour she was working on. All of it is in here, with nobody to hear.',
  mem:'The day this pane was finished the shop was silent. I hummed her own song at her. She asked me who had written it.'},
 space:{n:'The Far Pane',like:'Zero gravity',goal:'Fight through three levels while drifting among the stars.',amb:'#363b5c',acc:'#9db4ff',
  how:['There is no weight here. You drift, and stopping takes a moment.','Knock enemies over the edge and the dark keeps them. Your lantern chain holds you.','Small planets pull at everyone, and bend shots that pass close.'],
  hint:['Hit them toward the edge.','Enemies circling a planet are easy to push off.'],
  st:'She cut out her wonder last, and it did not fit the frame. It went on a long way past the edge.',
  mem:'She used to climb up on the roof with me to look at the stars. After this pane she only asked if the roof was sound.'},
 draft:{n:'The Drawing Room',like:'Boss',amb:'#3a3631',acc:'#e6d7a8',boss:'draft',art:'draft',goal:'Put the First Draft back in the drawer.',
  st:[['The First Draft','She drew me first. Then she drew me better, and left me here.'],['Tallow','It has her hands. It holds the pen the way she does.']],
  how:['Her pen strokes stay on the floor and burn. Keep a clean patch to stand on.','When she rubs out part of the page, do not be on it.','She draws copies of herself. Only the real one has a shadow.'],
  win:[['The First Draft','Did the window come out well?'],['Tallow','I said yes. I had not looked at it in a long time.']]},
 boss:{n:'The Bell Tower',like:'Boss',amb:'#343a4c',acc:'#ffab5e',boss:'snuffer',art:'boss',goal:'Put out the Snuffer before it puts you out.',
  how:['When it draws in all the light, stand beside a burning brazier. Everywhere else goes dark.','Walls of wax have one gap. Run for it, or dash through.','At half health it turns the tower over. Everything slides the way the arrow points.']},
 self:{n:'The Night It Broke',like:'Final boss',amb:'#332c40',acc:'#ff8a7a',boss:'broke',art:'boss',goal:'Stop the one who broke the window.',
  st:[['Tallow','The hammer. The ladder. The coat is mine. I know that walk.'],['The One Who Broke It','She was in there, piece by piece, and nobody would let her out. So I got a hammer.']],
  how:['It has your class and it dodges like you do. Wait for it to swing, then hit back.','It cracks the floor like glass. The lines show where it will split.','At half health, the moment behind it catches up: everything it does happens twice.'],
  win:[['Tallow','I broke it. I broke it to get her out, and then the night came in, and I went down to mend it. And I forgot. And I went down again.'],['Tallow','Somewhere under this there are more panes. She is still in them. I am going back for the rest.']]}
};
// ---------- monsters ----------
const MO={
 moth:{n:'Soot Moth',h:58,hp:14,sp:165,r:13,d:5,c:1,fly:1,steal:'swarm'},
 lampeater:{n:'Lamp-eater',h:78,hp:44,sp:125,r:20,d:12,c:2,steal:'lunge'},
 wickless:{n:'Wickless',h:122,hp:62,sp:95,r:18,d:14,c:3,steal:'slam'},
 goat:{n:'Ledge Goat',h:82,hp:52,sp:115,r:21,d:13,c:2,sure:1,steal:'lunge'},
 imp:{n:'Anvil Imp',h:86,hp:36,sp:120,r:17,d:14,c:2,fly:1,steal:'slam'},
 chandelier:{n:'Chandelier',h:108,hp:58,sp:62,r:22,d:9,c:3,steal:'rain'},
 ant:{n:'Sugar Ant',h:54,hp:24,sp:125,r:17,d:7,c:1,shield:1,steal:'shots'},
 spider:{n:'Thimble Spider',h:76,hp:52,sp:92,r:21,d:12,c:3,steal:'slam'},
 wasp:{n:'Pin Wasp',h:74,hp:30,sp:145,r:15,d:12,c:2,fly:1,steal:'lunge'},
 bat:{n:'Hush Bat',h:86,hp:26,sp:180,r:16,d:8,c:1,fly:1,steal:'swarm'},
 listener:{n:'The Listener',h:90,hp:60,sp:105,r:18,d:15,c:2,steal:'lunge'},
 choir:{n:'Choir',h:108,hp:80,sp:40,r:23,d:9,c:3,steal:'ring'},
 jelly:{n:'Star Jelly',h:92,hp:34,sp:60,r:20,d:9,c:1,fly:1,steal:'ring'},
 hound:{n:'Comet Hound',h:74,hp:48,sp:175,r:20,d:12,c:2,steal:'lunge'},
 gazer:{n:'Hollow Stargazer',h:112,hp:56,sp:70,r:18,d:18,c:3,steal:'star'},
 orrery:{n:'The Orrery',h:215,hp:2100,sp:55,r:50,d:15,big:1,sure:1,steal:'star'},
 draft:{n:'The First Draft',h:205,hp:3000,sp:92,r:36,d:16,big:1,steal:'shots'},
 copy:{n:'A sketch of her',h:195,hp:90,sp:105,r:32,d:12,c:1,steal:'shots'},
 broke:{n:'The One Who Broke It',h:128,hp:7400,sp:190,r:24,d:18,big:2,sure:1,steal:'lunge'},
 soot:{n:'Mother Soot',h:200,hp:1900,sp:62,r:52,d:14,big:1,steal:'swarm'},
 bob:{n:'The Plumb Bob',h:190,hp:1900,sp:75,r:44,d:16,big:1,sure:1,steal:'slam'},
 cat:{n:'The Cat',h:190,hp:2100,sp:105,r:50,d:16,big:1,steal:'slam'},
 metronome:{n:'The Metronome',h:200,hp:2100,sp:80,r:36,d:15,big:1,steal:'ring'},
 snuffer:{n:'The Snuffer',h:250,hp:8200,sp:78,r:46,d:17,big:2,sure:1,steal:'rain'}
};
const STEAL={star:'Star fall',swarm:'Moth swarm',lunge:'Lunge',slam:'Ground slam',rain:'Wax rain',shots:'Pincer shots',ring:'Scream'};
const ROST={shadow:['moth','moth','lampeater','wickless'],tilted:['goat','imp','goat','chandelier'],tiny:['ant','ant','spider','wasp'],sound:['bat','listener','choir','bat'],space:['jelly','hound','gazer','hound']};
const GUARD={shadow:'soot',tilted:'bob',tiny:'cat',sound:'metronome',space:'orrery'};
const INTRO=[['','Lowmere lies at the bottom of the longest night in the world. One window kept the night out. Isaude the glazier made it by cutting pieces out of herself.'],['','Tonight it is broken. You are Tallow, who lit her lamps. You have a lantern, a hole in your memory, and a long way to fall.'],['Tallow','Mend the panes. Find Isaude. Do not let the light go out.']];
RL.boss.st=[['The Snuffer','There you are. One small wick, and so loud.'],['Tallow','The night sent a hand down to put me out. It brought its own way of falling.']];
RL.boss.win=[['Tallow','It smelled of every lamp in Lowmere. It has been here a long while. So the window did not break tonight. It broke long before that.'],['Tallow','And there is old wax in my lantern. Layers of it. All of it mine.']];
const DIES=['The lantern goes out. Somewhere in the window, one more of you gets to their feet.','Dark. Then, a long way up, the sound of a hammer.','You will not remember this. The wax will.','The night leans in to see who it was. It is always you.'];

// ---------- how hard the night is ----------
const DIFF={easy:{n:'Easy',d:'Forgiving. Learn the realms.',hp:.8,dm:.65,cd:.9,bud:.85,wax:.8},hard:{n:'Hard',d:'The way it is meant to be played.',hp:1,dm:1,cd:1,bud:1,wax:1},extreme:{n:'Extreme',d:'More of them, faster, and they hit harder.',hp:1.3,dm:1.4,cd:1.25,bud:1.3,wax:1.5},hell:{n:'Hell',d:'Two good hits and you are out.',hp:1.65,dm:2,cd:1.5,bud:1.55,wax:2.2}};

// ---------- found inside runs, kept for good ----------
const LOCK_S=['wraith','quake','knives','storm','nova','anvil','feedback','hole'];
const START_W=['blade','cutters','spear','bow','bell','staff'];
if(!meta.unl)meta.unl=[...START_W];if(!DIFF[meta.dif])meta.dif='hard';
const openS=id=>!LOCK_S.includes(id)||meta.unl.includes(id);
