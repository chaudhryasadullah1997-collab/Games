// More words and numbers, taken over from version 2.6: tasks, what falls, and what weapons can be. Only words, no code.
// holds: they keep coming until it is done
export const TASKS = {
  hunt: {n: 'The Hunt', t: 'Defeat everyone.', i: 35},
  thief: {n: 'The Glass Thief', t: 'Defeat everyone. Somebody runs off with your reward: open that sack within 45 seconds.', i: 24},
  nests: {n: 'Black Nests', t: 'Three nests. They keep on coming until you have broken the last one.', i: 20, holds: 1},
  vigil: {n: 'The Vigil', t: 'Keep the great flame burning for 50 seconds. They come to drink it.', i: 32, holds: 1},
  lamps: {n: 'Dead Lamps', t: 'Every lamp in there is out. Strike them all alight, and they stop coming.', i: 4, holds: 1},
  dark: {n: 'The Walking Light', t: 'One light walks through the hall. Fight inside it: outside, the dark eats you.', i: 19},
  chimes: {n: 'Three Chimes', t: 'Three bells hang at the wall. Only a shot that you turned can ring them.', i: 3, holds: 1},
  nuts: {n: 'Three Nuts', t: 'Three walnuts. Nothing you carry can open them. Something here is heavier than you.', i: 22, holds: 1},
  spell: {n: 'The Last Word', t: 'Five books, five letters. Read the riddle and strike the letters in order.', i: 26, holds: 1},
  colour: {n: 'Colour It In', t: 'Three panes in the floor wait for their colour. Run a ring round each of them.', i: 19, holds: 1},
  mark: {n: 'Find Your Mark', t: 'Three marks on the floor, one after another. Only your reflection can stand on them.', i: 4, holds: 1},
  ambush: {n: 'The Bait', t: 'A chest in an empty hall, and nobody near it. Open it.', i: 9, holds: 1},
  hunter: {n: 'The Scarecrow', t: 'It feels nothing and it wants only you. Stay alive until it falls apart. What it tramples on the way costs it time.', i: 36, holds: 1},
  keeper: {n: 'The Lighthouse Keeper', t: 'His light burns whoever it finds. Stand at the three chains until they let go. Dash through the beam.', i: 37, holds: 1},
  duel: {n: 'Two Captains', t: 'Not many, but two of them lead.', i: 27}}
export const TWIST = {swift: 'They are a quarter faster.', thick: 'They have half as much life again.', brittle: 'Every blow hurts 40% more. Theirs, and yours.', dry: 'No flask works in there.', many: 'Half as many again.'}
export const PAY = {glass: ['40 glass', 24], wine: ['All your flasks full, and you with them', 30], heart: ['15 more light', 5], facet: ['A facet', 21], arm: ['A good weapon', 9], light: ['A rare light', 19], edge: ['You hurt 12% more', 0], spell: ['A new spell', 29], facets: ['Two facets', 21]}
// what a weapon can be better at: words, least, most. below 1 it is a share
export const MODS = {dmg: ['%d%% more damage', .1, .26], crit: ['%d%% more double hits', .06, .16], quick: ['%d%% faster blows', .08, .18], reach: ['%d%% more reach', .1, .22], po: ['%d%% harder on armour', .2, .5], cd: ['Special %d%% sooner', .15, .32], leech: ['%d light from every kill', 1, 3], sip: ['Flasks fill %d%% faster', .3, .7], glass: ['%d%% more glass', .3, .8], fire: ['%d%% of hits set fire', .12, .3], frost: ['%d%% of hits chill', .2, .45], storm: ['%d%% of hits throw lightning', .08, .18]}
// one named weapon of every kind. on: what sets its rule off, every how many times
export const NAMED = {
  blade: {n: 'Six O’Clock', t: 'Every sixth hit lights a lamp: a burst that stuns everyone near.', l: 'The hour the streets were lit. It was never late, except once.', on: 'hit', k: 6},
  rapier: {n: 'Nine Days', t: 'Every ninth hit brings down nine small stars.', l: 'Ground from the astronomer’s own lens.', on: 'hit', k: 9},
  cutters: {n: 'What She Cut Away', t: 'Every third kill hides you for a moment. The blow that ends it does triple damage.', l: 'All the drawings that were wrong began with these.', on: 'kill', k: 3},
  kiln: {n: 'Unpaid', t: 'Every fourth hit leaves the floor burning.', l: 'The furnace still asks for its price.', on: 'hit', k: 4},
  spear: {n: 'The Harbour Oar', t: 'Every fifth hit sends a wave through everyone behind.', l: 'One of twenty-two that came ashore.', on: 'hit', k: 5},
  scythe: {n: 'Low Tide', t: 'Every kill gives back 4 light, and twice that when you are nearly out.', l: 'What the sea takes, it can be made to return.', on: 'kill', k: 1},
  maul: {n: 'The Rope Went Slack', t: 'Whoever you crack rings like a bell, and the ring stuns.', l: 'Cast from the clapper of the great bell.', on: 'crack', k: 1},
  anchor: {n: 'The Marigold', t: 'Every third hit drags everyone near to where it landed.', l: 'Eleven boats went out. This is what is left of one.', on: 'hit', k: 3},
  bow: {n: 'Two Hundred Steps', t: 'Every hit in a row hits 5% harder, up to 75%. A blow you take ends it.', l: 'Strung with a rope from the tower.', on: 'climb', k: 1},
  crossbow: {n: 'Look Up', t: 'Every fifth hit brings a bolt down out of the sky.', l: 'Nobody did, that night.', on: 'hit', k: 5},
  staff: {n: 'Her Mother’s Voice', t: 'Whoever dies of it bursts into fire.', l: 'The second thing the furnace asked for.', on: 'kill', k: 1},
  needle: {n: 'Forty Shrouds', t: 'Every tenth hit runs a burning thread through four others.', l: 'She left the names open.', on: 'hit', k: 10},
  bell: {n: 'The Last Verse', t: 'Every fourth hit rings out again from the one you hit.', l: 'Somebody small began it.', on: 'hit', k: 4},
  prism: {n: 'The Harbour Lens', t: 'Every twelfth hit throws light in six directions.', l: 'It was a good lens. It was never the lens.', on: 'hit', k: 12},
  pole: {n: 'The Last Round', t: 'Every seventh hit drops the lantern: fire, and nobody sees for a moment.', l: 'The night it was not walked, eleven boats came home in the dark.', on: 'hit', k: 7},
  censer: {n: 'For Those Who Stayed', t: 'Every kill leaves smoke that burns for five seconds.', l: 'It was swung over an empty church.', on: 'kill', k: 1},
  candles: {n: 'Three For the Drowned', t: 'Every ninth hit lights a ring of fire round whoever it was.', l: 'One each for the ones she knew by name.', on: 'hit', k: 9},
  shards: {n: 'The Wrong Drawings', t: 'Every twelfth hit throws six more, from where it landed.', l: 'She never threw anything away. This one did.', on: 'hit', k: 12},
  pavise: {n: 'The Harbour, Before', t: 'Every fourth hit rings the glass: everyone near is thrown back and stunned.', l: 'The only pane that shows it as it was.', on: 'hit', k: 4},
  owl: {n: 'What the Watcher Heard', t: 'Every sixth hit sends a small one after the next monster.', l: 'Not a cry. A name.', on: 'hit', k: 6},
  shears: {n: 'The End of the Thread', t: 'Every kill gives you back a dash and a quarter of your special.', l: 'Every shroud has a last stitch.', on: 'kill', k: 1},
  whip: {n: 'Her Own Red Thread', t: 'Every fifth hit ties two others to it, and pulls them together.', l: 'She followed it back once. It ended at a window.', on: 'hit', k: 5},
  clapper: {n: 'The Silence After', t: 'Whoever you crack is thrown up into the air.', l: 'They took it out so that the bell would stop.', on: 'crack', k: 1},
  fork: {n: 'A for Absent', t: 'Every sixth hit rings again from where it landed.', l: 'The choir still tunes to it.', on: 'hit', k: 6},
  brush: {n: 'The Black Page', t: 'Every kill spills ink over everyone near.', l: 'He painted over the names. All of them.', on: 'kill', k: 1},
  drafts: {n: 'Letters Never Sent', t: 'Every eighth hit lets four birds go.', l: 'They all begin with the same word.', on: 'hit', k: 8},
  wheel: {n: 'Ground to Sand', t: 'Every fifteenth hit cracks armour in one go.', l: 'Everything made of glass was this once.', on: 'hit', k: 15},
  telescope: {n: 'Eleven Minutes Past', t: 'Every third hit brings the next star down as well.', l: 'The hour was right. Nobody was told.', on: 'hit', k: 3},
  blowpipe: {n: 'First Breath', t: 'Every fourth hit blows another bubble where it burst.', l: 'Her mother’s. It still holds the last one she blew.', on: 'hit', k: 4},
  greatpane: {n: 'The Whole Window', t: 'Every fifth hit breaks a splinter out of it that flies on.', l: 'Every colour she ever poured, in one blade.', on: 'hit', k: 5}}
// t: set in a strike, s: in a special or a spell
export const FACETS = {
  twice: {n: 'Twice Seen', i: 12, c: [.6, .95, .9], t: 'Every blow lands a second time, at 35% of its force.', s: 'It happens again half a second later, at 55% of its force.'},
  heavy: {n: 'Lead Weight', i: 22, c: [.72, .64, 1], t: '35% harder blows, 12% slower.', s: '70% stronger. You wait a third longer for it.'},
  quick: {n: 'Light Hand', i: 10, c: [.9, .95, 1], t: '18% faster blows, a little softer.', s: 'Comes back 40% sooner, a little weaker.'},
  hungry: {n: 'Open Mouth', i: 5, c: [1, .45, .4], t: 'Every blow that lands gives back a little light.', s: 'Gives back 2 light for each one it hits, up to six.'},
  ember: {n: 'Live Coal', i: 0, c: [1, .5, .16], t: 'Every third hit sets fire.', s: 'Sets fire to everyone it hits.'},
  frost: {n: 'Deep Water', i: 2, c: [.6, .9, 1], t: 'Every other hit chills.', s: 'Chills twice. Three uses freeze anyone solid.'},
  storm: {n: 'Split Sky', i: 3, c: [.65, .75, 1], t: 'Every eighth hit throws lightning.', s: 'Lightning jumps on from the first two it hits.'},
  hook: {n: 'Undertow', i: 13, c: [.35, .8, .85], t: 'Hits pull instead of push.', s: 'Drags everyone it hits to you.'},
  fault: {n: 'Fault Line', i: 11, c: [.8, .88, 1], t: 'Cracks armour half again as fast.', s: 'Cracks armour twice as fast.'},
  ribbon: {n: 'Red Ribbon', i: 16, c: [1, .3, .35], t: 'Your big move fills 60% faster from it.', s: 'Your big move fills three times as fast from it.'}}
