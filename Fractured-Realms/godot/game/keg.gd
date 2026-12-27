class_name Keg
# what every realm has standing about to be struck: something else happens in each. It never hurts you
const K := {
	drowned = ["barrel_large", 1.05, Color(1, .55, .2), "Lamp oil"], page = ["barrel_large", .95, Color(.45, .35, .8), "A barrel of ink"], fall = ["barrel_large", .95, Color(1, .55, .2), "Lamp oil"],
	quiet = ["", 1.0, Color(.85, .92, 1), "A bell"], space = ["", 1.0, Color(.6, .45, 1), "A star seed"], city = ["firehydrant", 5.0, Color(.45, .85, 1), "A hydrant"], forge = ["barrel_large", 1.15, Color(1, .35, .1), "Powder"], window = ["", 1.0, Color(1, .6, .9), "A shard"], clock = ["", 1.0, Color(1, .8, .4), "An hourglass"]}
static func fill(R: Realm, h: int, n: int, rng: RandomNumberGenerator, free := Callable()) -> void:
	var id: String = R.plan.id; if not K.has(id): return
	var H: Dictionary = R.halls[h]
	for i in n * 8:
		if R.kegs.filter(func(q): return q.h == h).size() >= n: return
		var p: Vector3
		if R is SideRealm:
			p = R.under(Vector3(rng.randf_range(H.x0 + 3, H.x1 - 3), 9.5 if i % 2 else 5.0, 0)); if p.y < 2 or p.y > 9.4: continue
		else:
			var a := rng.randf() * TAU; p = Realm.ring_pos(H.c, H.r * rng.randf_range(.25, .8), a); if not free.call(a, .2) or R.pit_at(p, 1.6) or H.lamps.any(func(l): return l.p.distance_to(p) < 2) or not (R.fit(p, .8, h) * Vector3(1, 0, 1)).is_equal_approx(p * Vector3(1, 0, 1)): continue
			p.y = H.c.y + maxf(R.ground(p.x, p.z), .05)
		if R.kegs.any(func(q): return q.p.distance_to(p) < 4.5): continue
		stand(R, h, p, id)
static func stand(R: Realm, h: int, p: Vector3, id: String) -> void:
	var c: Color = K[id][2]; var o := Node3D.new(); o.position = p; R.add_child(o); var m: Node3D
	if id == "quiet": m = Things.model(o, "bell", Vector3(0, 1.0, 0), 0, 2.2, 5.0); R.put(Realm.glue([[Realm.box(.12, 1.9, .12), Realm.at_(-.62, .95, 0)], [Realm.box(.12, 1.9, .12), Realm.at_(.62, .95, 0)], [Realm.box(1.5, .14, .16), Realm.at_(0, 1.9, 0)]]), Transform3D(), R.trim).reparent(o, false)
	elif id == "clock": m = Things.model(o, "glass", Vector3(0, .35, 0), 0, 1.0, 8); var w := MeshInstance3D.new(); w.mesh = Things.hour(); w.material_override = (R as Clock).brass; o.add_child(w)
	else:
		var i := MeshInstance3D.new(); m = i; o.add_child(i)
		if K[id][0]: i.mesh = Decor.mesh(K[id][0]); i.material_override = Decor.mat(R, c.lerp(Color(.8, .7, .6), .55), .5, 0.0, 4.0); i.scale = Vector3.ONE * K[id][1] * (.62 if R is SideRealm else 1.0)
		else: i.mesh = Decor.crystal(3); i.material_override = Decor.glow_mat(c, 1.0); i.scale = Vector3.ONE * 1.5
	var g := MeshInstance3D.new(); g.mesh = Fx.quad; g.material_override = Fx.glow_m; g.position = Vector3(0, .9 if not R is SideRealm else .55, .0); g.scale = Vector3.ONE * (2.6 if not R is SideRealm else 1.7); g.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.add_child(g); g.set_instance_shader_parameter("kind", 0.0); g.set_instance_shader_parameter("col", Color(c, .15 if id != "quiet" else 0.0))
	var k := {h = h, p = p, o = o, m = m, id = id, cd = 0.0, on = true}; if not R is SideRealm: k.b = {c = p, x = .5, z = .5, a = 0.0}; R.blocks_.append(k.b)
	R.kegs.append(k)
static func struck(G: Node3D, p: Vector3, rad: float) -> void: # everything that hits somewhere asks this
	for k in G.realm.kegs.duplicate():
		if not k.on or k.p.distance_to(p) > rad + .75: continue
		k.on = false; var who: Hero = G.hero; G.later(.09, func(): if is_instance_valid(k.o): G.as_(who); burst(G, k)); G.teach("keg", K[k.id][3], "Strike it: time stops for everyone but you." if k.id == "clock" else "Strike these when monsters stand close. It hurts everyone but you.")
static func burst(G: Node3D, k: Dictionary) -> void:
	var p: Vector3 = k.p; var c: Color = K[k.id][2]; var up := Vector3(0, .9, 0); var d: float = 62.0 + 9.0 * G.depth(); var S: Dictionary = G.src; G.src = G.NOBODY
	if k.id == "quiet": # a bell can be rung again
		k.m.create_tween().tween_property(k.m, "rotation:z", 0.0, 1.4).from(.7).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT); Fx.sound("bell", p, 2, .6); Fx.quake(p, .8); G.ring(p, 460, 560, d * .4, {c = c, kn = 160, po = 2.0, stun = 1.7}); G.later(7.0, func(): k.on = true); G.src = S; return
	G.realm.kegs.erase(k); if k.has("b"): G.realm.blocks_.erase(k.b)
	if K[k.id][0].begins_with("barrel"): Wreck.burst(p, "wood", 9)
	k.o.queue_free(); Fx.shards(p + up, 22, c.lerp(Color(.4, .3, .25), .6), 8, 1.0)
	match k.id:
		"clock": Fx.sound("power", p, 0, 1.6); Fx.ring(p, 6, c, .8); Fx.pillar(p, 2.0, c, 6, 1.0); for e in G.foes: if e.live() and e.position.distance_to(p) < 6.0: e.frozen_t = 1.2 if e.big else 3.2 # the sand runs out, and with it their time
		"page": G.blast(p, 210, d * .8, {kn = 120, po = 2, c = c}); for e in G.foes: if e.live() and e.position.distance_to(p) < 4.5: G.chill(e, 2)
		"space": # it pulls everyone in, then it bursts
			Fx.sound("power", p, 0, .5); Fx.ring(p, 7, c, .6)
			for i in 5: G.later(i * .11, func(): Fx.flash(p + up, 1.4, c, .2); for e in G.foes: if e.live() and not e.big and e.position.distance_to(p) < 7.5: e.kick = (p - e.position) * 2.6)
			G.later(.62, func(): G.blast(p, 230, d, {kn = 380, po = 3, stun = .6, c = c}))
		"city": # water, and a cut cable in it
			G.blast(p, 260, d * .45, {kn = 480, po = 2, c = c}); for i in 14: Fx.darts(p + up, 3, c, 9, Vector3.UP, 30, 1.3)
			for e in G.foes: if e.live() and e.position.distance_to(p) < 6: G.chill(e, 1)
			G.later(.35, func(): var e: Foe = G.nearest(p, 7); if e: G.bolt_from(e, 6, d * .7); Fx.sound("laser", p, -2, 1.3))
		"window": G.blast(p, 150, d * .7, {kn = 200, po = 2, c = c}); for i in 8: G.beam(p, Vector3.RIGHT.rotated(Vector3.UP, i * TAU / 8), 420, d * .5, Color.from_hsv(i / 8.0, .5, 1), 0)
		_: G.blast(p, 280 if k.id == "forge" else 215, d * (1.35 if k.id == "forge" else 1.0), {kn = 380, po = 3, burn = 1, c = c}); G.fire(p, 3.5)
	G.src = S
