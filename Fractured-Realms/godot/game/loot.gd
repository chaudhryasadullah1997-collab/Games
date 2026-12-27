class_name Loot
# What falls when a leader or a boss falls. A weapon is made plain, fine, masterwork or named; a facet is a splinter you set in your strike, your special or your spell, and it changes what that does.
const KIND := [["", Color(.86, .92, .9)], ["Fine", Color(.45, .78, 1)], ["Masterwork", Color(1, .8, .38)], ["Named", Color(1, .42, .3)]]
# what a weapon can be better at: words, least, most. below 1 it is a share
const MODS := {dmg = ["%d%% more damage", .1, .26], crit = ["%d%% more double hits", .06, .16], quick = ["%d%% faster blows", .08, .18], reach = ["%d%% more reach", .1, .22], po = ["%d%% harder on armour", .2, .5], cd = ["Special %d%% sooner", .15, .32], leech = ["%d light from every kill", 1.0, 3.0], sip = ["Flasks fill %d%% faster", .3, .7], glass = ["%d%% more glass", .3, .8], fire = ["%d%% of hits set fire", .12, .3], frost = ["%d%% of hits chill", .2, .45], storm = ["%d%% of hits throw lightning", .08, .18]}
# one named weapon of every kind, each with a rule of its own. on: what sets it off, every how many times
const NAMED := {
	blade = {n = "Six O'Clock", t = "Every sixth hit lights a lamp: a burst that stuns everyone near.", l = "The hour the streets were lit. It was never late, except once.", on = "hit", k = 6},
	rapier = {n = "Nine Days", t = "Every ninth hit brings down nine small stars.", l = "Ground from the astronomer's own lens.", on = "hit", k = 9},
	cutters = {n = "What She Cut Away", t = "Every third kill hides you for a moment. The blow that ends it does triple damage.", l = "All the drawings that were wrong began with these.", on = "kill", k = 3},
	kiln = {n = "Unpaid", t = "Every fourth hit leaves the floor burning.", l = "The furnace still asks for its price.", on = "hit", k = 4},
	spear = {n = "The Harbour Oar", t = "Every fifth hit sends a wave through everyone behind.", l = "One of twenty-two that came ashore.", on = "hit", k = 5},
	scythe = {n = "Low Tide", t = "Every kill gives back 4 light, and twice that when you are nearly out.", l = "What the sea takes, it can be made to return.", on = "kill", k = 1},
	maul = {n = "The Rope Went Slack", t = "Whoever you crack rings like a bell, and the ring stuns.", l = "Cast from the clapper of the great bell.", on = "crack", k = 1},
	anchor = {n = "The Marigold", t = "Every third hit drags everyone near to where it landed.", l = "Eleven boats went out. This is what is left of one.", on = "hit", k = 3},
	bow = {n = "Two Hundred Steps", t = "Every hit in a row hits 5% harder, up to 75%. A blow you take ends it.", l = "Strung with a rope from the tower.", on = "climb", k = 1},
	crossbow = {n = "Look Up", t = "Every fifth hit brings a bolt down out of the sky.", l = "Nobody did, that night.", on = "hit", k = 5},
	staff = {n = "Her Mother's Voice", t = "Whoever dies of it bursts into fire.", l = "The second thing the furnace asked for.", on = "kill", k = 1},
	needle = {n = "Forty Shrouds", t = "Every tenth hit runs a burning thread through four others.", l = "She left the names open.", on = "hit", k = 10},
	bell = {n = "The Last Verse", t = "Every fourth hit rings out again from the one you hit.", l = "Somebody small began it.", on = "hit", k = 4},
	prism = {n = "The Harbour Lens", t = "Every twelfth hit throws light in six directions.", l = "It was a good lens. It was never the lens.", on = "hit", k = 12},
	pole = {n = "The Last Round", t = "Every seventh hit drops the lantern: fire, and nobody sees for a moment.", l = "The night it was not walked, eleven boats came home in the dark.", on = "hit", k = 7},
	censer = {n = "For Those Who Stayed", t = "Every kill leaves smoke that burns for five seconds.", l = "It was swung over an empty church.", on = "kill", k = 1},
	candles = {n = "Three For the Drowned", t = "Every ninth hit lights a ring of fire round whoever it was.", l = "One each for the ones she knew by name.", on = "hit", k = 9},
	shards = {n = "The Wrong Drawings", t = "Every twelfth hit throws six more, from where it landed.", l = "She never threw anything away. This one did.", on = "hit", k = 12},
	pavise = {n = "The Harbour, Before", t = "Every fourth hit rings the glass: everyone near is thrown back and stunned.", l = "The only pane that shows it as it was.", on = "hit", k = 4},
	owl = {n = "What the Watcher Heard", t = "Every sixth hit sends a small one after the next monster.", l = "Not a cry. A name.", on = "hit", k = 6},
	shears = {n = "The End of the Thread", t = "Every kill gives you back a dash and a quarter of your special.", l = "Every shroud has a last stitch.", on = "kill", k = 1},
	whip = {n = "Her Own Red Thread", t = "Every fifth hit ties two others to it, and pulls them together.", l = "She followed it back once. It ended at a window.", on = "hit", k = 5},
	clapper = {n = "The Silence After", t = "Whoever you crack is thrown up into the air.", l = "They took it out so that the bell would stop.", on = "crack", k = 1},
	fork = {n = "A for Absent", t = "Every sixth hit rings again from where it landed.", l = "The choir still tunes to it.", on = "hit", k = 6},
	brush = {n = "The Black Page", t = "Every kill spills ink over everyone near.", l = "He painted over the names. All of them.", on = "kill", k = 1},
	drafts = {n = "Letters Never Sent", t = "Every eighth hit lets four birds go.", l = "They all begin with the same word.", on = "hit", k = 8},
	wheel = {n = "Ground to Sand", t = "Every fifteenth hit cracks armour in one go.", l = "Everything made of glass was this once.", on = "hit", k = 15},
	telescope = {n = "Eleven Minutes Past", t = "Every third hit brings the next star down as well.", l = "The hour was right. Nobody was told.", on = "hit", k = 3},
	blowpipe = {n = "First Breath", t = "Every fourth hit blows another bubble where it burst.", l = "Her mother's. It still holds the last one she blew.", on = "hit", k = 4},
	greatpane = {n = "The Whole Window", t = "Every fifth hit breaks a splinter out of it that flies on.", l = "Every colour she ever poured, in one blade.", on = "hit", k = 5}}
# i: its picture. t: in a strike, s: in a special or a spell
const FACETS := {
	twice = {n = "Twice Seen", i = 12, c = Color(.6, .95, .9), t = "Every blow lands a second time, at 35% of its force.", s = "It happens again half a second later, at 55% of its force."},
	heavy = {n = "Lead Weight", i = 22, c = Color(.72, .64, 1), t = "35% harder blows, 12% slower.", s = "70% stronger. You wait a third longer for it."},
	quick = {n = "Light Hand", i = 10, c = Color(.9, .95, 1), t = "18% faster blows, a little softer.", s = "Comes back 40% sooner, a little weaker."},
	hungry = {n = "Open Mouth", i = 5, c = Color(1, .45, .4), t = "Every blow that lands gives back a little light.", s = "Gives back 2 light for each one it hits, up to six."},
	ember = {n = "Live Coal", i = 0, c = Color(1, .5, .16), t = "Every third hit sets fire.", s = "Sets fire to everyone it hits."},
	frost = {n = "Deep Water", i = 2, c = Color(.6, .9, 1), t = "Every other hit chills.", s = "Chills twice. Three uses freeze anyone solid."},
	storm = {n = "Split Sky", i = 3, c = Color(.65, .75, 1), t = "Every eighth hit throws lightning.", s = "Lightning jumps on from the first two it hits."},
	hook = {n = "Undertow", i = 13, c = Color(.35, .8, .85), t = "Hits pull instead of push.", s = "Drags everyone it hits to you."},
	fault = {n = "Fault Line", i = 11, c = Color(.8, .88, 1), t = "Cracks armour half again as fast.", s = "Cracks armour twice as fast."},
	ribbon = {n = "Red Ribbon", i = 16, c = Color(1, .3, .35), t = "Your big move fills 60% faster from it.", s = "Your big move fills three times as fast from it."}}
const SLOTS := {hit = "Strike", special = "Special", spell = "Spell"}
static func make(n: String, r: int) -> Dictionary: # r: how well it is made
	var K := MODS.keys(); K.shuffle(); if Hero.W[n].k in ["bow", "gun"] and n != "bell": K.erase("reach")
	var m := {}; for k in K.slice(0, [0, 1, 3, 2][r]): m[k] = snappedf(randf_range(MODS[k][1], MODS[k][2]), .01 if MODS[k][1] < 1 else 1.0)
	return {r = r, m = m}
static func rarity(G: Node3D, good := 0.0) -> int: # good: 0 a chest, 1 a boss
	var x: float = randf() + .04 * Save.has("luck") + .03 * G.depth(); if x > 1.02 - .16 * good: return 3
	return 2 if x > .84 - .3 * good else (1 if x > .4 - .4 * good else 0)
static func name_(n: String, M: Dictionary) -> String: var r: int = M.get("r", 0); return NAMED[n].n if r == 3 else (KIND[r][0] + " " + Hero.W[n].n).strip_edges()
static func colour(M: Dictionary) -> Color: return KIND[M.get("r", 0)][1]
static func words(M: Dictionary) -> Array: return M.get("m", {}).keys().map(func(k): return MODS[k][0] % roundi(M.m[k] * (100 if MODS[k][1] < 1 else 1)))
static func worth(n: String, M: Dictionary) -> float: # damage in a second, with all of it
	var m: Dictionary = M.get("m", {}); return Hud.stats(n)[0] * (1 + .08 * Save.forged(n) + m.get("dmg", 0.0)) * (1 + m.get("quick", 0.0)) * (1 + m.get("crit", 0.0)) * (1.15 if M.get("r", 0) == 3 else 1.0)
# ---------- what falls ----------
static func spill(G: Node3D, e: Foe) -> void:
	var p := e.position
	if e.big: weapon(G, p, 1.0); return
	if randf() < .5: weapon(G, p, .3 if e.lead else 0.0)
	else: facet(G, p)
static func weapon(G: Node3D, p: Vector3, good: float) -> void:
	var n: String = Data.ARMS[G.heroes.pick_random().cls].pick_random() # always something one of you can lift
	Things.drop_arm(G.realm, p, n, make(n, maxi(1, rarity(G, good))))
static func facet(G: Node3D, p: Vector3, k := "") -> void:
	if not k: k = FACETS.keys().filter(func(f): return f not in G.facets.values()).pick_random()
	var R: Realm = G.realm; var F: Dictionary = FACETS[k]; p = spot(G, p); var o := Node3D.new(); o.position = p + Vector3(0, 1.0, 0); R.add_child(o); var m := MeshInstance3D.new(); m.mesh = Fx.tri; m.scale = Vector3(.8, 1.1, .8); var g := StandardMaterial3D.new(); g.albedo_color = F.c; g.emission_enabled = true; g.emission = F.c; g.emission_energy_multiplier = 1.2; g.roughness = .1; m.material_override = g; o.add_child(m)
	m.create_tween().set_loops().tween_property(m, "rotation:y", TAU, 3).as_relative(); Things.lamp(o, Vector3(0, .5, 0), F.c, 2.4, 4); shaft(o, F.c); sign_(o, F.n, F.c); Fx.sound("pickup", p, 0, .7)
	var s := {p = p, r = 1.6, n = F.n, t = "A facet. Set it in your strike, your special or your spell.", act = "Set it", i = F.i}; s.f = func() -> void: G.set_facet(k, func(): R.spots.erase(s); o.queue_free())
	R.spots.append(s)
static func spot(G: Node3D, p: Vector3) -> Vector3: # a free place for it: two things never lie on each other
	for i in 9:
		var q: Vector3 = p + (Vector3((i + 1) / 2 * 1.6 * (1 if i % 2 else -1), 0, 0) if G.side else Vector3(1.7, 0, 0).rotated(Vector3.UP, i * 2.4) * float(i > 0) * (1 + i * .15)); q = G.realm.under(G.realm.fit(q + Vector3(0, .3 * float(G.side), 0), .5, maxi(0, G.hall))); q.z *= float(not G.side)
		if G.realm.spots.all(func(s): return s.p.distance_to(q) > 1.7) or i == 8: return q
	return p
static func shaft(o: Node3D, c: Color, h := 7.0) -> void: # a pillar of light you see from the far end of the hall
	var m := MeshInstance3D.new(); var q := QuadMesh.new(); q.size = Vector2(.5, h); m.mesh = q; m.position.y = h / 2 - .9; var s := StandardMaterial3D.new(); s.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; s.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; s.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; s.billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y; s.cull_mode = BaseMaterial3D.CULL_DISABLED; s.disable_fog = true; s.albedo_color = Color(c, .5); s.albedo_texture = beam_tex(); m.material_override = s; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.add_child(m)
static func sign_(o: Node3D, t: String, c: Color) -> void: # its name over it, so you see from afar what fell
	var l := Label3D.new(); l.text = t; l.font = Fx.font; l.font_size = 40; l.outline_size = 13; l.pixel_size = .0056; l.billboard = BaseMaterial3D.BILLBOARD_ENABLED; l.modulate = c; l.no_depth_test = true; l.position.y = 1.15; o.add_child(l)
static var tex_: ImageTexture
static func beam_tex() -> ImageTexture:
	if not tex_:
		var im := Image.create(32, 64, false, Image.FORMAT_RGBA8); for x in 32: for y in 64: var a := pow(sin((x + .5) / 32 * PI), 3) * pow(y / 63.0, 1.4); im.set_pixel(x, y, Color(1, 1, 1, a))
		tex_ = ImageTexture.create_from_image(im)
	return tex_
# ---------- what it does ----------
static func struck(G: Node3D, e: Foe, S: Dictionary, wpn: bool) -> void: # a blow landed: S says whether it was a strike, a special or a spell
	var H: Hero = G.hero; var hit: bool = S.k == "hit"; S.n += 1; G.nth += int(hit); var n: int = G.nth if hit else S.n
	match S.f:
		"hungry": if S.n <= 6: H.hp = minf(H.mhp, H.hp + (.35 if hit else 2.0))
		"ember": if not hit or n % 3 == 0: G.ignite(e)
		"frost": if not hit or n % 2 == 0: G.chill(e, 1 if hit else 2)
		"storm": if (hit and n % 8 == 0) or (not hit and n <= 2): G.bolt_from(e, 3, 20)
		"hook": if not e.big: e.kick = (H.position - e.position).limit_length(5) * (.6 if hit else 2.6)
		"ribbon": H.ult = minf(100, H.ult + (.5 if hit else 3.0))
	if not wpn: return
	for k in ["fire", "frost", "storm"]: if randf() < G.better(k): G.ignite(e) if k == "fire" else (G.chill(e, 1) if k == "frost" else G.bolt_from(e, 2, 18))
	if G.named("hit"): wonder(G, e.position)
static func wonder(G: Node3D, p: Vector3) -> void: # the rule of a named weapon
	var c: Color = Hero.W[G.weapon].c; var H: Hero = G.hero; var S: Dictionary = G.src; G.src = G.NOBODY; Fx.glint(p + Vector3(0, 1, 0), 2.0, KIND[3][1]) # what it does never sets itself off again
	match G.weapon:
		"blade": G.later(.03, G.blast.bind(p, 165, 30, {kn = 160, po = 1.5, stun = .8, c = Color(1, .8, .45)})); G.light_lamps(p, 5)
		"rapier": for i in 9: G.later(.05 + i * .06, func(): G.fall(p + Vector3(randf_range(-2.4, 2.4), 0, 0.0 if G.side else randf_range(-2.4, 2.4)), 52, 22, Color(.75, .85, 1), .22))
		"cutters": H.hidden_t = 1.6; H.triple = true
		"kiln": G.fire(p, 3.0)
		"spear": G.shoot({p = p, v = H.way() * 11, r = .6, d = 34, life = .8, pierce = true, k = "wave", c = Color(.5, .8, 1), kn = 300, po = 1.5})
		"scythe": H.hp = minf(H.mhp, H.hp + (8 if H.hp < H.mhp * .3 else 4))
		"maul": Fx.sound("bell", p, 0, .7); G.ring(p, 300, 620, 26, {c = Color(1, .82, .5), kn = 200, po = 1.0, stun = 1.0})
		"anchor": for f in G.foes: if f.live() and not f.big and f.position.distance_to(p) < 5.5: f.kick = (p - f.position) * 2.8
		"crossbow": G.fall(p, 90, 58, Color(.75, .85, 1), .3)
		"staff": G.later(.08, G.blast.bind(p, 125, 34, {kn = 180, po = 1.5, burn = 1, c = Color(1, .48, .18)}))
		"needle": var e: Foe = G.nearest(p, 3); if e: G.bolt_from(e, 4, 24)
		"bell": G.later(.12, func(): Fx.sound("bell", p, -6, 1.8); G.ring(p, 200, 560, 16, {c = c, kn = 120, po = .8}))
		"prism": for i in 6: G.beam(p, Vector3.RIGHT.rotated(Vector3.BACK if G.side else Vector3.UP, i * TAU / 6), 330, 14, c, 0)
		"pole": G.later(.03, func(): G.blast(p, 150, 26, {kn = 90, po = 1.2, stun = 1.0, burn = 1, c = c})); G.fire(p, 3.0); G.light_lamps(p, 5)
		"censer": for i in 3: G.fire(p + Vector3.RIGHT.rotated(Vector3.UP, i * 2.1) * (.8 if not G.side else 0.0), 5.0)
		"candles": G.later(.05, G.ring.bind(p, 210, 480, 22, {c = c, kn = 120, po = .8, burn = 1}))
		"shards", "owl", "greatpane":
			var k: int = {shards = 6, owl = 1, greatpane = 3}[G.weapon]; for i in k: var d: Vector3 = H.fan(H.way(), i * TAU / k if k == 6 else (i - k / 2) * .4); G.shoot({p = p + d * .8, v = d * 13, r = .2, d = {shards = 14, owl = 34, greatpane = 22}[G.weapon], life = .9, k = "arrow", c = c, pierce = k > 1, kn = 60, po = .7}.merged({home = 1} if k == 1 else {}))
		"pavise": Fx.sound("bell", p, -5, 1.5); G.later(.03, G.blast.bind(H.position, 190, 22, {kn = 520, po = 1.6, stun = .8, c = c}))
		"shears": H.dashes += 1; H.scd = maxf(0, H.scd - H.special_cd() * .25)
		"whip": for f in G.foes.filter(func(q): return q.live() and not q.big and q.position.distance_to(p) < 5).slice(0, 3): Fx.beam(f.position + Vector3(0, 1, 0), p + Vector3(0, 1, 0), .06, c, .3); f.kick = (p - f.position) * 3.2; f.bleed_t = 3
		"clapper": var e: Foe = G.nearest(p, 1.5); if e and not e.big: e.lift = 1.4
		"fork": G.later(.1, func(): Fx.sound("bell", p, -8, 2.0); G.ring(p, 190, 520, 18, {c = c, kn = 120, po = 1.4}))
		"brush": G.later(.04, G.blast.bind(p, 150, 24, {kn = 60, po = .8, c = c, quiet = 1})); for i in 3: G.fire(p + Vector3.RIGHT.rotated(Vector3.UP, i * 2.1) * (1.0 if not G.side else 0.0), 3.4, Color(.55, .35, 1))
		"drafts": for i in 4: G.shoot({p = p + Vector3(0, .6, 0), v = H.fan(H.face, i * TAU / 4) * 7, r = .25, d = 16, life = 1.8, k = "paper", c = c, home = 1, po = .6, kn = 40})
		"wheel": var e: Foe = G.nearest(p, 1.5); if e: e.poise = minf(e.poise, .1)
		"telescope": G.fall(p, 110, 62, c, .4)
		"blowpipe": G.later(.35, func(): Fx.flash(p + Vector3(0, .8, 0), 1.6, c, .3); G.blast(p, 105, 26, {kn = 140, po = 1.2, burn = 1, c = c}))
	G.src = S
