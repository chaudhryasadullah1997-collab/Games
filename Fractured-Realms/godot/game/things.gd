class_name Things
# what stands about once a hall is quiet: chests, the hourglass, riddles, the mirror that leads on
static func model(o: Node3D, n: String, p: Vector3, turn := 0.0, size := 1.0, glow := 4.0) -> Node3D:
	var m: Node3D = load("res://prop/%s.glb" % n).instantiate(); m.position = p; m.rotation.y = turn; m.scale = Vector3.ONE * size; o.add_child(m); for i in Hero.all_meshes(m):
		if Fx.root: i.mesh = Lite.of(i.mesh, 4000 if Fx.root.touch else 12000)
		i.material_override = Hero.paint_mat(n, glow) if n != "lantern" else Hero.prop_mat()
	return m
static func lamp(o: Node3D, p: Vector3, c: Color, e := 2.4, r := 5.0) -> OmniLight3D: var l := OmniLight3D.new(); l.position = p; l.light_color = c; l.light_energy = e; l.omni_range = r; o.add_child(l); return l
static func at(R: Realm, h: int, far: float, a: float) -> Vector3: var H: Dictionary = R.halls[h]; return R.fit(Realm.ring_pos(H.c, H.r * far, a), .9, h)
static func furnish(G: Node3D) -> void:
	var R: Realm = G.realm; var h: int = G.hall
	if h == 2: fountain(G) # half way
	if G.side: if h == 0: hourglass(R, R.under(R.halls[h].c + Vector3(-6, 1, 0)), "kills" if G.L.id == "page" else "time")
	if G.side: return
	chest(R, at(R, h, .62, 2.5)); if h == 0: hourglass(R, at(R, h, .5, .9), "time" if G.L.id in ["drowned", "city"] else "kills")
	if G.L.id == "drowned" and h == 1: mirrors(R, h)
	elif G.L.id == "quiet" and h == 0: bells(R, h)
	elif h == 1: hourglass(R, at(R, h, .5, .9), "kills" if G.L.id in ["drowned", "city"] else "time")
	if h > 0 or randf() < .5: chest(R, at(R, h, .7, -.4))

static func chest(R: Realm, p: Vector3) -> void:
	var m := model(R, "chest", p, .3, .95); lamp(R, p + Vector3(0, 1.3, .6), Color(1, .75, .4), 1.6, 3.5); var s := {p = p, r = 1.9, n = "A chest", t = "Glass, a light, or something that should have stayed inside.", act = "Open", i = 25}; s.f = open.bind(R, s, m); R.spots.append(s); if not R is SideRealm: R.blocks_.append({c = p, x = .75, z = .5, a = .3})
static func open(R: Realm, s: Dictionary, m: Node3D) -> void:
	var G := Fx.root; R.spots.erase(s); var p: Vector3 = s.p; Fx.sound("heavy", p); Fx.sparks(p + Vector3(0, 1, 0), 24, Color(1, .8, .4), 6, .2); Fx.light(p + Vector3(0, 1.4, 0), Color(1, .8, .5), 6, 7, .8); var t := m.create_tween(); t.tween_property(m, "scale", m.scale * Vector3(1.12, .8, 1.12), .08); t.tween_property(m, "scale", m.scale, .3).set_trans(Tween.TRANS_BACK)
	var bad := 0.0 if G.has("key") else .34 - .08 * Save.has("luck")
	if randf() < bad:
		var L := Data.CURSES.keys().filter(func(c): return not G.curses.has(c)); if L: var c: String = L.pick_random(); G.curse(c); G.gain(12, p); Fx.sound("growl", p, 0, .6); Fx.shards(p + Vector3(0, 1, 0), 18, Color(.45, .15, .5), 6); G.hud.toast("Cursed: " + Data.CURSES[c].n, Data.CURSES[c].t + " It lifts in the next world."); return
	var luck := randf(); if luck < .35: Loot.weapon(G, p + Vector3(0, 0, 1.3), .1); G.hud.toast("A weapon", "It is yours for this run, if you want it.")
	elif luck < .5: Loot.facet(G, p + Vector3(0, 0, 1.3)); G.hud.toast("A facet", "Set it in your strike, your special or your spell.")
	elif luck < .65: G.gain(randi_range(12, 25), p); G.hero.heal(12)
	elif luck < .78 and G.flasks < G.most_flasks(): G.flasks += 1; G.hud.toast("A flask", "Still full."); Fx.sound("mend", p)
	else: G.pick(false, func(): pass)
static func hour() -> ArrayMesh:
	var F := [[Realm.cyl(.62, .55, .16, 10), Realm.at_(0, .1, 0)], [Realm.cyl(.62, .68, .12, 10), Realm.at_(0, .24, 0)], [Realm.cyl(.55, .62, .14, 10), Realm.at_(0, 1.78, 0)]]; for i in 4: var a := i * TAU / 4 + .5; F.append([Realm.cyl(.05, .05, 1.5, 6), Realm.at_(cos(a) * .5, 1.0, sin(a) * .5)])
	return Realm.glue(F)
static func hourglass(R: Realm, p: Vector3, k: String) -> void:
	var n := Node3D.new(); n.position = p; R.add_child(n); var g := model(n, "glass", Vector3(0, .35, 0), 0, 1.0, 6); var wood := StandardMaterial3D.new(); wood.albedo_color = Color(.14, .09, .06); wood.roughness = .6
	var m := MeshInstance3D.new(); m.mesh = hour(); m.material_override = wood; n.add_child(m); g.create_tween().set_loops().tween_property(g, "rotation:y", TAU, 9).as_relative(); lamp(n, Vector3(0, 1.4, .8), Color(1, .7, .35), 2, 4)
	var s := {p = p, r = 1.8, n = "The hourglass", t = ("Stay alive for 60 seconds" if k == "time" else "Defeat 20 monsters in 80 seconds") + " and take a rare light. Fail and your run ends here.", act = "Turn it over", i = 7}
	s.f = func() -> void:
		R.spots.erase(s); Fx.root.dare(k); var t := n.create_tween(); t.tween_property(n, "rotation:z", PI, .5).set_trans(Tween.TRANS_BACK); t.parallel().tween_property(n, "position:y", p.y + 2.0, .5)
	R.spots.append(s)
static func prize(R: Realm, what: String, more: String) -> void:
	var G := Fx.root; R.spots = R.spots.filter(func(s): return not s.has("riddle")); Fx.sound("power"); G.gain(10, G.hero.position); G.hud.toast(what, more); G.later(1.6, G.pick.bind(true, func(): pass))

# turn the mirrors until the moon reaches the dead lantern
static func mirrors(R: Realm, h: int) -> void:
	var H: Dictionary = R.halls[h]; var P: Array = [Realm.ring_pos(H.c, H.r * .8, PI * 1.08), R.fit(H.c + Vector3(-1.5, 0, 3.4), .6, h), R.fit(H.c + Vector3(3.6, 0, -4.2), .6, h), R.fit(H.c + Vector3(4.8, 0, 3.6), .6, h)]; P.append(R.fit(H.c + Vector3(-3.0, 0, -6.5), .6, h)); var up := Vector3(0, 1.35, 0); var M := []; var beams := []; var done := [false]
	for i in 4: var b := MeshInstance3D.new(); b.mesh = Realm.cyl(.07, .07, 1, 8); var bm := StandardMaterial3D.new(); bm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; bm.albedo_color = Color(1.5, 2.1, 2.1, .7); bm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; bm.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; b.material_override = bm; b.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; R.add_child(b); beams.append(b)
	var goal := model(R, "lantern", P[4] + Vector3(0, .9, 0), 0, 2.2, .3); var gl := lamp(R, P[4] + Vector3(0, 1.6, .4), Color(.7, 1, 1), 0, 9)
	var show := func():
		var on := true
		for i in 4:
			beams[i].visible = on; if not on: continue
			var a: Vector3 = P[i] + up; var to: Vector3 = P[i + 1] + up; if i > 0: var good: bool = M[i - 1].k == 0; var d := (to - a); d.y = 0; on = good; if not good: to = a + d.normalized().rotated(Vector3.UP, M[i - 1].k * PI / 4) * 5.0
			var y := (to - a); beams[i].transform = Transform3D(Basis(Quaternion(Vector3.UP, y.normalized())).scaled_local(Vector3(1, y.length(), 1)), (a + to) / 2)
		if on and not done[0]: done[0] = true; gl.light_energy = 6; for m in Hero.all_meshes(goal): m.set_instance_shader_parameter("flash", Color(.7, 1, 1, .5))
		if on and gl.light_energy == 6: gl.light_energy = 5; prize(R, "The moon finds the lantern", "It remembers how to burn, and gives you some of it.")
	for i in range(1, 4):
		var n := Node3D.new(); n.position = P[i]; R.add_child(n); var foot := MeshInstance3D.new(); foot.mesh = Realm.glue([[Realm.cyl(.45, .34, .3, 10), Realm.at_(0, .15, 0)], [Realm.cyl(.09, .09, .7, 8), Realm.at_(0, .5, 0)]]); foot.material_override = R.trim; n.add_child(foot); var face := model(n, "mirror", Vector3(0, .45, 0), 0, .42, 5); var d: Vector3 = P[i + 1] - P[i]; var base := atan2(d.x, d.z)
		var q := {k = randi_range(1, 7), n = face}; M.append(q); face.rotation.y = base + q.k * PI / 4; R.blocks_.append({c = P[i], x = .4, z = .4, a = 0.0})
		var f := func() -> void:
			if done[0]: return
			q.k = (q.k + 7) % 8; Fx.sound("tick", P[i]); face.create_tween().tween_property(face, "rotation:y", base + q.k * PI / 4, .15); show.call()
		R.spots.append({riddle = 1, p = P[i], r = 1.7, n = "A mirror on a stand", t = "Moonlight falls on the first one. Bring it to the dead lantern.", act = "Turn", i = 21, f = f})
	show.call(); Fx.root.hud.toast("Moonlight in the hall", "Turn the mirrors until it reaches the dead lantern.")
# four bells sing, you answer
static func bells(R: Realm, h: int) -> void:
	var G := Fx.root; var tones := [.8, 1.0, 1.2, 1.5]; var cols := [Color(.35, .6, 1), Color(.4, 1, .6), Color(1, .8, .3), Color(1, .4, .5)]; var tune := []; for i in 4: tune.append(randi() % 4)
	var S := {tune = tune, i = 0, busy = true, done = false}; var B := []
	var ring := func(i: int) -> void: var b: Dictionary = B[i]; Fx.sound("bell", b.p, 0, tones[i]); Fx.ring(b.p, 2.4, cols[i], .7); Fx.flash(b.p + Vector3(0, 1.5, 0), 1.6, cols[i], .5); b.l.light_energy = 8; b.l.create_tween().tween_property(b.l, "light_energy", .8, .7); b.n.create_tween().tween_property(b.n, "rotation:z", 0.0, .9).from(.3).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT)
	var sing := func() -> void:
		S.busy = true; S.i = 0; for i in 4: G.later(.8 + i * .75, func(): if G.realm == R: ring.call(tune[i]))
		G.later(3.6, func(): S.busy = false)
	for i in 4:
		var p := at(R, h, .5, PI * 1.15 + i * PI * .235); var n := Node3D.new(); n.position = p + Vector3(0, .35, 0); R.add_child(n); var foot := Realm.glue([[Realm.box(1.1, .35, 1.1), Realm.at_(0, .17, 0)]]); R.put(foot, Transform3D(Basis(), p), R.trim); model(n, "tower", Vector3.ZERO, 0, .9); var l := lamp(R, p + Vector3(0, 1.2, .9), cols[i], .8, 4); B.append({p = p, n = n, l = l}); R.blocks_.append({c = p, x = .55, z = .55, a = 0.0})
		var f := func() -> void:
			if S.busy or S.done: return
			ring.call(i); if tune[S.i] != i: Fx.sound("growl", p); G.hud.toast("Not that one", "Listen again."); G.by = "a wrong note"; G.shout(p, 6, 9, 10); sing.call(); return
			S.i += 1; if S.i == 4: S.done = true; prize(R, "The Quiet hears you", "For a moment it remembers the song.")
		R.spots.append({riddle = 1, p = p, r = 1.6, n = "A bell", t = "Four bells sang. Ring them back in the same order.", act = "Ring", i = 3, f = f, s = S})
	G.hud.toast("Four bells", "Listen, then ring them in the same order."); sing.call()
static func drop_arm(R: Realm, p: Vector3, n: String, M := {}) -> void: # a weapon on the floor, turning in its own light. M: how it was made
	p = Loot.spot(Fx.root, p); if M.get("r", 0): Fx.sound("power" if M.r > 1 else "pickup", p, -4, .8)
	var o := Node3D.new(); o.position = p + Vector3(0, 1.0, 0); R.add_child(o); model(o, n, Vector3.ZERO, 0, 1.6).rotation.z = .5; o.create_tween().set_loops().tween_property(o, "rotation:y", TAU, 5).as_relative(); lamp(o, Vector3(0, .6, 0), Loot.colour(M) if M else Hero.W[n].c, 2.5, 4); Loot.sign_(o, Loot.name_(n, M), Loot.colour(M)); if M.get("r", 0): Loot.shaft(o, Loot.colour(M), 5.0 + 2 * M.r)
	var s := {p = p, r = 1.5, w = n, found = 1, made = M}
	s.f = func() -> void:
		var own: String = Data.owner_of(n); if Fx.root.cls != own: Fx.sound("growl", p, -6); Fx.root.hud.toast("It will not let you lift it", "Only the %s can." % Fx.root.HEROES[own].n); return
		R.spots.erase(s); o.queue_free(); Fx.root.hold(n, M)
	R.spots.append(s)
# after a boss: a basin that gives back one flask. now and then its water is gold, and fills them all
static func fountain(G: Node3D) -> void:
	var R: Realm = G.realm; var gold := randf() < .25; var c := Color(1, .78, .3) if gold else Color(.35, .9, 1); var p: Vector3 = R.under(R.halls[G.hall].c + Vector3(-4.5, 2, 0)) if G.side else R.fit(R.halls[G.hall].c + Vector3(-5.5, 0, -1.5), .8, G.hall); if G.side: p.z = -1.2
	var n := Node3D.new(); n.position = p; R.add_child(n); var m := MeshInstance3D.new(); m.mesh = Realm.glue([[Realm.cyl(1.5, 1.35, .3, 12), Realm.at_(0, .15, 0)], [Realm.tube(1.05, 1.35, .5, 24), Realm.at_(0, .5, 0)], [Realm.cyl(.32, .2, 1.3, 10), Realm.at_(0, .8, 0)], [Realm.cyl(.22, .72, .22, 16), Realm.at_(0, 1.5, 0)], [Realm.tube(.6, .74, .14, 24), Realm.at_(0, 1.64, 0)], [Realm.cyl(.09, .05, .5, 8), Realm.at_(0, 1.8, 0)]]); m.material_override = R.trim; n.add_child(m)
	for q in [[1.04, .58], [.6, 1.66]]: var w := MeshInstance3D.new(); w.mesh = Realm.cyl(q[0], q[0], .02, 24); w.position.y = q[1]; var wm := StandardMaterial3D.new(); wm.albedo_color = c.darkened(.5); wm.emission_enabled = true; wm.emission = c; wm.emission_energy_multiplier = 1.1; wm.roughness = .05; w.material_override = wm; n.add_child(w)
	var f := Fx.spray(1.0); f.amount = 60; f.lifetime = .9; f.gravity = Vector3(0, -7, 0); f.initial_velocity_min = 2.4; f.initial_velocity_max = 3.0; f.spread = 22; f.scale_amount_min = .05; f.scale_amount_max = .13; Fx.tint(f, c); f.position.y = 2.0; n.add_child(f); lamp(n, Vector3(0, 2.4, .8), c, 3.5, 7)
	n.create_tween().tween_property(n, "scale", Vector3.ONE, .8).from(Vector3(1, .01, 1)).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); if not G.side: R.blocks_.append({c = p, x = 1.1, z = 1.1, a = 0.0})
	var s := {p = Vector3(p.x, p.y, 0.0 if G.side else p.z), r = 2.6, n = "The golden fountain" if gold else "The fountain", t = "It fills every flask you have." if gold else "It fills one flask again.", act = "Fill it", i = 30}
	s.f = func() -> void:
		R.spots.erase(s); G.flasks = G.most_flasks() if gold else mini(G.most_flasks(), G.flasks + 1); G.hero.heal(G.hero.mhp * (.5 if gold else .15)); Fx.sound("power", p); Fx.ring(p, 4, c, .7); Fx.rise(p, c); G.hud.sipped(); G.hud.toast("The gold runs over your hands" if gold else "One flask is full again", "%d of %d flasks" % [G.flasks, G.most_flasks()]); f.emitting = false
	R.spots.append(s)
# and the mirror into the next pane, whichever you want
static func door(G: Node3D) -> void:
	var R: Realm = G.realm; var p: Vector3 = R.under(R.halls[G.hall].c + Vector3(0, 2, 0)) if G.side else R.fit(R.halls[G.hall].c + Vector3(0, 0, -3), .5, G.hall); if G.side: p.z = -1.4
	var m := model(R, "mirror", p, 0, .8, 7); m.create_tween().tween_property(m, "scale", Vector3.ONE * .8, .6).from(Vector3(.8, .01, .8)).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); lamp(R, p + Vector3(0, 2, 1.4), Color(.7, .95, 1), 4, 8); Fx.ring(p, 4, Color(.7, .95, 1), .8)
	R.spots.append({p = Vector3(p.x, p.y, 0.0 if G.side else p.z + .6), r = 2.2, n = "The mirror", t = "%d of %d panes are whole. Choose where it leads." % [G.panes.size(), Data.LEVELS.size() - Data.HELD.size()], act = "Step through", i = 21, f = G.realms.bind(false)}); G.hud.toast("The pane is whole again", "Drink from the fountain, then choose where the mirror leads.")
