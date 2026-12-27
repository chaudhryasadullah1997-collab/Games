class_name Task extends RefCounted
# What a hall asks of you. When a hall is won, two ways on stand before the gate: what waits there, what is different there, and what you get for it.
# holds: the hall is not won by killing everyone, the task says when
const KIND := {
	hunt = {n = "The Hunt", t = "Defeat everyone.", i = 35},
	thief = {n = "The Glass Thief", t = "Defeat everyone. Somebody runs off with your reward: open that sack within 45 seconds.", i = 24},
	nests = {n = "Black Nests", t = "Three nests. They keep on coming until you have broken the last one.", i = 20, holds = 1},
	vigil = {n = "The Vigil", t = "Keep the great flame burning for 50 seconds. They come to drink it.", i = 32, holds = 1},
	lamps = {n = "Dead Lamps", t = "Every lamp in there is out. Strike them all alight, and they stop coming.", i = 4, holds = 1},
	dark = {n = "The Walking Light", t = "One light walks through the hall. Fight inside it: outside, the dark eats you.", i = 19},
	chimes = {n = "Three Chimes", t = "Three bells hang at the wall. Only a shot that you turned can ring them.", i = 3, holds = 1},
	nuts = {n = "Three Nuts", t = "Three walnuts. Nothing you carry can open them. Something here is heavier than you.", i = 22, holds = 1},
	spell = {n = "The Last Word", t = "Five books, five letters. Read the riddle and strike the letters in order.", i = 26, holds = 1},
	colour = {n = "Colour It In", t = "Three panes in the floor wait for their colour. Run a ring round each of them.", i = 19, holds = 1},
	mark = {n = "Find Your Mark", t = "Three marks on the floor, one after another. Only your reflection can stand on them.", i = 4, holds = 1},
	duel = {n = "Two Captains", t = "Not many, but two of them lead.", i = 27}}
const ONLY := {chimes = "clock", nuts = "kitchen", spell = "library", colour = "arena", mark = "theatre"} # these need what only one realm has
const TWIST := {swift = "They are a quarter faster.", thick = "They have half as much life again.", brittle = "Every blow hurts 40% more. Theirs, and yours.", dry = "No flask works in there.", many = "Half as many again."}
# what you get: words, picture. the first four are for an easy way, the others for a hard one
const PAY := {glass = ["40 glass", 24], wine = ["All your flasks full, and you with them", 30], heart = ["15 more light", 5], facet = ["A facet", 21], arm = ["A good weapon", 9], light = ["A rare light", 19], edge = ["You hurt 12% more", 0], spell = ["A new spell", 29], facets = ["Two facets", 21]}
const EASY := ["glass", "wine", "heart", "facet"]
var G: Node3D; var k := "hunt"; var tw := ""; var pay := ""; var hall := 0; var t := 0.0; var s := 1.5; var ok := true; var over := false; var pool := []; var L: Array = []; var hp := 100.0; var n := 0; var node: Node3D; var c := Vector3.ZERO
# ---------- two ways on ----------
static func draw_(G: Node3D) -> Array: # which ones hang before the gate
	var hard: Array = KIND.keys().filter(func(q): return q not in ["hunt", "thief"] and q not in G.did and ONLY.get(q, G.L.id) == G.L.id) if not G.side else ["hunt"]; if hard.is_empty(): hard = ["duel", "dark"]
	hard.shuffle(); for q in ONLY: if q in hard: hard.erase(q); hard.push_front(q)
	var P: Array = PAY.keys().filter(func(q): return q not in EASY and not (q == "spell" and G.known.size() >= Hero.AB.size() - 2)); P.shuffle(); var E: Array = EASY.duplicate(); E.shuffle(); var T := TWIST.keys(); T.shuffle()
	if G.flasks < G.most_flasks() or G.hero.hp < G.hero.mhp * .5: E.erase("wine"); E.push_front("wine")
	var R := [{k = "hunt" if G.side or "thief" in G.did or randf() < .5 else "thief", tw = "", pay = E[0]}, {k = hard[0], tw = T[0] if G.side or randf() < .25 + .15 * G.depth() else "", pay = P[0]}]
	if Save.has("choice"): R.append({k = hard[-1], tw = T[1], pay = P[1]})
	return R
static func ways(G: Node3D) -> void:
	var R: Realm = G.realm; var W := draw_(G); var P := places(G, W.size()); var all := []
	for i in W.size():
		var q: Dictionary = W[i]; var K: Dictionary = KIND[q.k]; var o := Node3D.new(); o.position = P[i]; R.add_child(o); all.append(o); var hot := Color(1, .55, .3) if q.pay not in EASY else Color(.55, .95, .95)
		var f := MeshInstance3D.new(); f.mesh = Realm.glue([[Realm.frame(.66, 1.3, .12, -.09, .12), Realm.at_(0, .25, 0)], [Realm.box(1.7, .25, .55), Realm.at_(0, .125, 0)]]); var fm := StandardMaterial3D.new(); fm.albedo_color = Color(.5, .36, .17); fm.metallic = .7; fm.roughness = .42; f.material_override = fm; o.add_child(f)
		var b := MeshInstance3D.new(); var bq := QuadMesh.new(); bq.size = Vector2(1.18, 1.18); b.mesh = bq; b.position = Vector3(0, .98, 0); var m := StandardMaterial3D.new(); m.albedo_texture = load("res://ui/i%d.webp" % K.i); m.emission_enabled = true; m.emission_texture = m.albedo_texture; m.emission_energy_multiplier = 1.5; m.cull_mode = BaseMaterial3D.CULL_DISABLED; b.material_override = m; o.add_child(b)
		var top := MeshInstance3D.new(); var tq := QuadMesh.new(); tq.size = Vector2(.5, .5); top.mesh = tq; top.position = Vector3(0, 1.92, .02); var tm := m.duplicate(); tm.albedo_texture = load("res://ui/i%d.webp" % PAY[q.pay][1]); tm.emission_texture = tm.albedo_texture; top.material_override = tm; o.add_child(top)
		Things.lamp(o, Vector3(0, 1.4, 1.0), hot, 2.6, 5); Loot.shaft(o, hot, 6.0); Loot.sign_(o, K.n, hot); o.get_child(o.get_child_count() - 1).position.y = 2.75; o.create_tween().tween_property(o, "scale", Vector3.ONE * (1.0 if G.side else 1.55), .5).from(Vector3(1, .01, 1)).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
		if not G.side: o.rotation = Vector3(-.3, G.turned, 0) # leaning back, towards the eye
		var S := {p = P[i], r = 1.7, n = K.n, t = K.t, act = "Choose this way", i = K.i, way = q, pay = [PAY[q.pay][1], PAY[q.pay][0]], warn = TWIST.get(q.tw, "")}
		S.f = func() -> void:
			G.way = q; R.spots = R.spots.filter(func(x): return not x.has("way")); R.links[G.hall].open = true; Fx.sound("power", S.p); Fx.pillar(S.p, 1.4, hot, 7, 1.0); Fx.quake(S.p, .5); G.near = {}; G.hud.popup({}); G.hud.toast(K.n, "The gate is open." if not S.warn else S.warn)
			for x in all: if x != o: Fx.shards(x.position + Vector3(0, 1.2, 0), 22, Color(.7, .85, .9), 5); Fx.sound("shatter", x.position, -4); x.queue_free()
		R.spots.append(S)
static func places(G: Node3D, n: int) -> Array: # beside each other, before the gate
	var R: Realm = G.realm; var H: Dictionary = R.halls[G.hall]; var A := []
	if G.side: # wherever there is floor, the nearest to the way on first
		var gh: Vector3 = G.haunt() if G.hall in [0, 2] else Vector3.INF; var x: float = H.x1 - 1.5
		while x > H.x0 + 2 and A.size() < n:
			var up: float = H.c.y + 1.2; while R.full(x, up): up += 1 # not inside a wall
			var p := R.under(Vector3(x, up, 0)); var y := int(p.y) - 1; if R.hard(Vector2i(floori(x), y)) or R.board(Vector2i(floori(x), y)): p.z = -.9; if A.all(func(q): return absf(q.x - x) > 2.3) and absf(gh.x - x) > 1.8 and R.thorns.all(func(q): return absf(q.p.x - x) > 1.5): A.append(p)
			x -= .5
		while A.size() < n: A.append(R.under(H.c + Vector3(A.size() * 2.5, 1, 0)) + Vector3(0, 0, -.9))
		return A
	var a := R.dir(G.hall, G.hall + 1); for i in n: A.append(R.fit(Realm.ring_pos(H.c, H.r * .8, a + (i - (n - 1) / 2.0) * 4.4 / (H.r * .8)), .9, G.hall))
	return A
# ---------- in the hall ----------
func begin(g: Node3D, h: int, q: Dictionary) -> void:
	G = g; hall = h; k = q.get("k", "hunt"); tw = q.get("tw", ""); pay = q.get("pay", ""); if q: G.did.append(k)
	for W in G.L.waves[h]: for i in range(0, W.size(), 2): if W[i] not in pool: pool.append(W[i])
	if not q: return
	var H: Dictionary = G.realm.halls[h]; c = G.realm.fit(H.c, 1.0, h); G.hud.toast(KIND[k].n, KIND[k].t); G.foe_v = 1.25 if tw == "swift" else 1.0
	match k:
		"nests": s = 4; var a := randf() * TAU; for i in 3: var p: Vector3 = G.realm.fit(Realm.ring_pos(H.c, H.r * .55, a + i * TAU / 3), 1.4, h); L.append(G.spawn("nest", h, p)); for j in 2: G.spawn(pool.pick_random(), h, G.realm.fit(p + Vector3(j * 3 - 1.5, 0, 2), .6, h))
		"chimes": G.realm.chimes(h)
		"nuts": G.realm.nuts(h)
		"spell": G.realm.letters(h)
		"colour": G.realm.blanks(h)
		"mark": G.realm.find_marks(h)
		"vigil":
			t = 50; node = Node3D.new(); node.position = c; G.realm.add_child(node); Things.model(node, "brazier", Vector3.ZERO, .3, 1.5, 3.0); var f := Fx.flame(1.7); f.position.y = 2.2; node.add_child(f); Things.lamp(node, Vector3(0, 3.2, 0), Color(1, .62, .25), 7, 12); G.realm.blocks_.append({c = c, x = .75, z = .75, a = 0.0})
		"lamps", "dark":
			for l in H.lamps: G.realm.set_lamp(l, false); l.lock = 1.2 if k == "lamps" else 999.0
			if k == "dark": node = Node3D.new(); G.realm.add_child(node); node.position = lead_light(0); var sp := SpotLight3D.new(); sp.light_color = Color(1, .85, .6); sp.light_energy = 26; sp.spot_range = 15; sp.spot_angle = 32; sp.spot_attenuation = .6; sp.position.y = 9.5; sp.rotation.x = -PI / 2; sp.light_volumetric_fog_energy = 3; node.add_child(sp); var m := MeshInstance3D.new(); var o := TorusMesh.new(); o.inner_radius = 5.45; o.outer_radius = 5.6; o.rings = 72; m.mesh = o; var mm := StandardMaterial3D.new(); mm.albedo_color = Color.BLACK; mm.emission_enabled = true; mm.emission = Color(1, .7, .35); mm.emission_energy_multiplier = 2.6; m.material_override = mm; m.position.y = .22; node.add_child(m); var sh := MeshInstance3D.new(); sh.mesh = Realm.tube(5.6, 70, .02, 72); var sm := StandardMaterial3D.new(); sm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; sm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; sm.albedo_color = Color(.004, .003, .012, .74); sm.disable_fog = true; sh.material_override = sm; sh.position.y = .45; sh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; node.add_child(sh); G.dim(true)
		"thief": t = 45; G.later(3, func(): if not over: L = [G.spawn("thief", h)]; Fx.sound("growl", L[0].position, 0, 1.6); G.hud.toast("There it goes", "Open that sack before it gets away."))
func lead_light(u: float) -> Vector3: var H: Dictionary = G.realm.halls[hall]; return H.c + Vector3(sin(u * .23) * H.r * .5, 0, cos(u * .31) * H.r * .5)
func holds() -> bool: return KIND[k].has("holds") and not over
func alive() -> Array: return L.filter(func(f): return is_instance_valid(f) and not f.dead)
func feed(dt: float, every: float, most: int) -> void: # they keep coming
	s -= dt * (1.5 if tw == "many" else 1.0); if s > 0 or G.foes.size() >= ceili(most * .55) + 2 * (G.heroes.size() - 1): return
	s = every; var at := Vector3.INF; var A := alive(); if k == "nests" and A: var q: Foe = A.pick_random(); at = G.realm.fit(q.position + Vector3(randf_range(-2, 2), 0, randf_range(-2, 2)), .6, hall); Fx.shards(q.position + Vector3(0, 1.4, 0), 6, Color(1, .6, .25), 4); q.fl = .5
	var q_: String = pool.pick_random(); for i in 2 if Foe.K[q_].has("weak") else 1: # one of the strong ones counts for two
		n += 1; if n == 6: G.leader_due = true
		G.spawn(q_, hall, at)
func tick(dt: float) -> void:
	if over: return
	match k:
		"nests": feed(dt, 2.6, 14); if alive().is_empty(): win()
		"chimes", "nuts", "spell", "colour", "mark": feed(dt, 2.6, 11); if G.realm.bells.all(func(q): return q.rung): win()
		"vigil":
			t -= dt; feed(dt, 2.0, 14); if node.get_child_count() > 1: (node.get_child(1) as Node3D).scale = Vector3.ONE * (.35 + hp / 130); (node.get_child(2) as OmniLight3D).light_energy = 1.5 + hp * .06
			if hp <= 0: ok = false; over = true; node.get_child(1).emitting = false; node.get_child(2).light_energy = 0; Fx.sound("shatter", c); G.shake(.4); G.hud.toast("The flame is out", "No reward. Get out of there alive.")
			elif t <= 0: win()
		"lamps":
			var A: Array = G.realm.halls[hall].lamps; feed(dt, 2.6, 13); t += dt; if t > 2 and A.all(func(l): return l.on): win()
			elif t < 60 and fmod(t, 7.0) < dt: for l in A: if l.on and l.p.distance_to(G.hero.position) > 7 and G.foes.any(func(f): return f.live() and f.position.distance_to(l.p) < 3.5): G.realm.set_lamp(l, false); Fx.text(l.p + Vector3(0, 2.2, 0), "Out", Color(.65, .7, .85), 34); break
		"dark":
			t += dt; node.position = lead_light(t); s -= dt
			if s <= 0: s = .8; G.each(func(): if G.hero.dash_t <= 0 and Vector2(G.hero.position.x - node.position.x, G.hero.position.z - node.position.z).length() > 5.8: G.by = "the dark"; G.hero.hp = maxf(1, G.hero.hp - 4 * G.mode_d); G.hud.sting(); Fx.sparks(G.hero.position + Vector3(0, 1, 0), 12, Color(.3, .2, .6), 3, .16))
		"thief":
			if L.is_empty(): return
			var A := alive(); if A.is_empty(): over = true; Fx.text(G.hero.position + Vector3(0, 3, 0), "The sack is open", Color(1, .85, .45), 48); return
			t -= dt; if t <= 0: ok = false; over = true; var f: Foe = A[0]; Fx.quake(f.position, .6); Fx.shards(f.position + Vector3(0, 1, 0), 24, Color(.7, .9, 1), 6); Fx.sound("dash", f.position); G.foes.erase(f); f.dead = true; f.queue_free(); G.hud.toast("It got away", "And your reward with it.")
func win() -> void: # whoever is left falls with it
	over = true; G.queue = []; for f in G.foes.duplicate(): if is_instance_valid(f) and not f.dead: f.die()
	G.foes = []; G.shake(.5); G.cleared()
func close() -> bool: # the hall is won. did you do what it asked?
	G.foe_v = 1.0; if k == "dark": for l in G.realm.halls[hall].lamps: l.lock = 0.0
	if k == "dark" and is_instance_valid(node): node.queue_free(); G.dim(false)
	if k == "thief" and not over: for f in alive(): f.dead = true; f.queue_free()
	if k in ONLY: G.later(2.0, G.realm.hush)
	over = true; return ok and pay != ""
func reward() -> void:
	if not ok or not pay: return
	var p: Vector3 = G.hero.position; Fx.sound("power", p); Fx.rise(p, Color(1, .8, .45))
	match pay:
		"glass": G.gain(40, p)
		"wine": G.each(func(): G.flasks = G.most_flasks(); G.hero.heal(999)); G.hud.toast("Everything is full again")
		"heart": G.each(func(): G.hero.mhp += 15; G.hero.heal(15)); G.hud.toast("15 more light")
		"edge": G.each(func(): G.hero.up.dmg += .12); G.hud.toast("Sharper", "You hurt 12% more, for the rest of this run.")
		"facet": Loot.facet(G, p + Vector3(1.4, 0, 0))
		"facets": Loot.facet(G, p + Vector3(1.4, 0, 0)); Loot.facet(G, p + Vector3(-1.4, 0, 0))
		"arm": Loot.weapon(G, p + Vector3(1.4, 0, 0), .75)
		# "light" and "spell" are chosen from three, see main.gd
func words() -> String: # above the picture, all the time
	if over: return ""
	match k:
		"nuts": return "Nuts cracked %d of 3" % G.realm.bells.filter(func(q): return q.rung).size()
		"spell": return "%s   %s" % [G.realm.WORDS[G.realm.word], " ".join(range(5).map(func(i): return G.realm.word[i] if i < G.realm.due() else "_"))]
		"mark": return "Marks %d of 3" % G.realm.bells.filter(func(q): return q.rung).size()
		"colour": return "Panes %d of 3" % G.realm.bells.filter(func(q): return q.rung).size()
		"chimes": return "Bells %d of 3" % G.realm.bells.filter(func(q): return q.rung).size()
		"nests": return "Nests left: %d" % alive().size()
		"vigil": return "Flame %d%%    %d" % [maxf(0, hp), ceili(t)]
		"lamps": var A: Array = G.realm.halls[hall].lamps; return "Lamps %d of %d" % [A.filter(func(l): return l.on).size(), A.size()]
		"thief": return "It gets away in %d" % ceili(t) if L else ""
	return ""
func marks() -> Array: # where it has to be done
	if over or not G or not G.fight: return []
	match k:
		"nests", "thief": return alive().map(func(f): return f.position + Vector3(0, 1, 0))
		"mark": return [G.realm.m(G.realm.due().p)] if G.realm.due() else []
		"chimes", "nuts", "colour": return G.realm.bells.filter(func(q): return not q.rung).map(func(q): return q.p)
		"spell": return [] # you have to read
		"vigil": return [c + Vector3(0, 1.5, 0)]
		"dark": return [node.position]
		"lamps": return G.realm.halls[hall].lamps.filter(func(l): return not l.on).map(func(l): return l.p)
	return []
# what a monster does instead of its own mind. true: that is all it does
func leads(f: Foe, dt: float) -> bool:
	if over: return false
	if f.k == "thief": # away from whoever is nearest, along the wall, and now and then out of breath
		var v: Vector3 = f.position - G.hero.position; v.y = 0; var H: Dictionary = G.realm.halls[hall]; var o: Vector3 = f.position - H.c; o.y = 0; if o.length() > H.r * .72: var along: Vector3 = o.cross(Vector3.UP).normalized(); v = along * (1.0 if along.dot(v) >= 0 else -1.0) * 4 - o.normalized() * 1.5
		if fmod(t, 6.0) < 1.5: f.vel *= .8
		elif v.length() < 9 or fmod(t, 6.0) > 5: f.go(f.position + v, f.D.sp)
		else: f.vel *= .9
		if f.vel.length() > .4: f.face = f.vel.normalized()
		return true
	if k == "vigil" and f.get_instance_id() % 2 == 0 and not f.lead: # it does not even see you
		var d: float = f.position.distance_to(c); f.face = G.hero.flat(c - f.position); if d > 1.7 + f.r: f.go(c, f.D.sp if f.D.sp > 0 else 60.0); return true
		f.vel *= .7; hp -= dt * 4.0; if fmod(f.T, .35) < dt: Fx.beam(c + Vector3(0, 2.4, 0), f.position + Vector3(0, f.tall * .6, 0), .07, Color(1, .6, .2), .3)
		return true
	return false
