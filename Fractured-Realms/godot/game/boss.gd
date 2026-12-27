class_name Boss extends Foe
# One for every pane, none like another. The Snuffer lives with the other monsters in foe.gd
var phase := 0
func next(L: Array) -> String:
	if moves.is_empty(): moves = L.duplicate()
	var m: String = moves.pop_front(); moves.append(m); return m
func angry(_a: String, _b: String) -> bool: # once, when the second stage begins. what you read then stands in stage.gd
	if low or hp > mhp * .66: return false
	low = true; moves.clear(); G.clear_shots(); Fx.ring(position + Vector3(0, tall * .5, 0), 9, Color(1, .4, .3), .7); return true
func strip_at(p: Vector3, d: Vector3, len: float, w: float, t: float, dm: float, c := Color(1, .23, .16)) -> void: # a line that burns when its time is up
	var n := Fx.warn(p, d, len, w, c); warns.append({n = n, t = 0.0, m = t, free = true, f = func(): Fx.beam(p + (Vector3.ZERO if G.side else Vector3(0, .8, 0)), p + d * len + (Vector3.ZERO if G.side else Vector3(0, .8, 0)), w * 1.5, c.lightened(.4), .3); Fx.sound("laser", p, -6, .7); G.cut(p, d, len, w + .15, dm, p)})
func mouth() -> Vector3: return position + Vector3(0, tall * .55, 0)

# ---- The First Draft: it draws, and what it draws falls on you ----
func draft(to: Vector3, d: float, _dt: float) -> void:
	if angry("The First Draft tears itself in two", "Now it draws faster."): cd = 1.2; for i in 2: G.spawn("imp", hall)
	go(to, D.sp * (1.3 if low else 1.0)); if d < 2: vel *= .3
	if cd > 0: return
	match next(["stroke", "stamp", "planes", "rain", "stamp"] if not low else ["stroke", "rain", "stamp", "planes", "stamp", "stroke"]):
		"stroke":
			var n := 3 if low else 2; cd = 1.0 + n * .75; Fx.sound("needle", position); wind(.5, func(): pass, n * .6)
			for i in n: G.later(i * .7, func():
				if dead: return
				var a: float = [0.0, .5, -.5, PI / 2][randi() % 4]; var v := Vector3(cos(a), sin(a), 0); strip_at(G.hero.position + Vector3(0, .8, 0) - v * 14, v, 28, .42, .75, D.d, Color(.9, .12, .1)))
		"stamp": cd = 2.4; leap_at(2 if low else 1)
		"planes": cd = 2.6; wind(.5, func(): Fx.sound("bow", position); for i in (9 if low else 6): G.later(i * .13, func(): if not dead: var v: Vector3 = (G.hero.position + Vector3(0, .9, 0) - mouth()); v.z = 0; G.bolt(mouth(), v.normalized().rotated(Vector3.BACK, randf_range(-.35, .35)) * 8.5, D.d * .7, Color(1, .95, .8), .24, 3.5, D.n)), 1.0)
		"rain": cd = 3.4; wind(.6, func(): Fx.sound("power", position); var H: Dictionary = G.realm.halls[hall]; var gapx := randf_range(H.x0 + 4, H.x1 - 4); for j in (3 if low else 2): G.later(j * .85, func(): var g2 := gapx + (j - 1) * 5.0; for i in int(H.r * 2 / 1.25): var x: float = H.x0 + .6 + i * 1.25; if absf(x - g2) > 1.9 and not dead: G.bolt(Vector3(x, 15.5, 0), Vector3(0, -7.5, 0), D.d * .8, Color(.55, .2, .9), .22, 3.0, D.n)), 1.4)
func leap_at(n: int) -> void:
	if dead: return
	var p: Vector3 = G.realm.under(G.realm.fit(G.hero.position + Vector3(G.hero.vel.x * .35, .2, 0), r, hall)); p.y = 4.0; circle(p + Vector3(0, .4, 0), 110, .75, func(): pass); wind(.35, func(): hop = {a = position, b = p, t = 0.0, m = .42, h = 300, f = func():
		G.boom(p, 115, D.d * 1.2, Color(1, .4, .3), 0); G.shake(.6); Fx.shards(p, 16, Color(.2, .17, .2), 7); state = "rest"; st = .8
		for s in [-1, 1]: G.bolt(p + Vector3(s, .35, 0), Vector3(s * 8.5, 0, 0), D.d * .8, Color(1, .35, .3), .34, 1.7, D.n) # jump over these
		if n > 1: G.later(.3, leap_at.bind(n - 1))}, .1)

# ---- The Chandelier: it owns the air, and puts out what you hang on to ----
func chandelier(to: Vector3, d: float, _dt: float) -> void:
	if angry("The chains come loose", "It swings wider now."): cd = 1.4; for i in 2: G.spawn("moth", hall)
	var H: Dictionary = G.realm.halls[hall]; go(Vector3(H.c.x + sin(T * .5) * (H.r - 5), 10.5 + sin(T * .9), 0), D.sp); if cd > 0: return
	match next(["swing", "wax", "spin", "swing", "snuff"] if not low else ["swing", "spin", "wax", "swing", "snuff", "spin"]):
		"swing": cd = 3.0 if low else 2.6; swoop(3 if low else 2)
		"wax": cd = 3.2; for i in (16 if low else 10): G.later(.3 + i * .14, func(): if not dead: G.bolt(position + Vector3(randf_range(-1.4, 1.4), .3, 0), Vector3(randf_range(-2.5, 2.5), 1.5, 0), D.d * .8, Color(1, .7, .35), .24, 3.0, D.n); G.bolts.back().g = 10.0)
		"spin": cd = 3.8; wind(.7, func(): var a0 := randf() * TAU; for i in (26 if low else 18): G.later(i * .1, func(): if not dead: for q in 3: G.bolt(mouth(), Vector3.RIGHT.rotated(Vector3.BACK, a0 + i * .23 + q * TAU / 3) * 5.2, D.d * .7, Color(1, .55, .25), .22, 3.0, D.n)), 2.4)
		"snuff":
			cd = 2.8; var L: Array = G.realm.hooks.filter(func(h): return h.p.x > H.x0 and h.p.x < H.x1); L.shuffle(); Fx.sound("bell", position, 0, .6); G.hud.toast("It puts the lights out", "One stays lit. Find it."); for h in L.slice(1): G.realm.burn_out(h); h.off = 3.2
			wind(.8, func(): for i in 10: G.bolt(mouth(), Vector3.RIGHT.rotated(Vector3.BACK, i * TAU / 10) * 4.5, D.d * .7, Color(1, .5, .3), .24, 3.0, D.n), .8)
func swoop(n: int) -> void:
	if dead or calm(): return
	var v: Vector3 = G.hero.position + Vector3(0, .8, 0) - mouth(); v.z = 0; v = v.normalized(); var nn := Fx.warn(mouth(), v, 11, .95); warns.append({n = nn, t = 0.0, m = .6, f = Callable(), free = false}); wind(.6, func(): dash(v, 1150, .5, D.d); if n > 1: G.later(.7, swoop.bind(n - 1)), .4)

# ---- The Choir: every note is a ring. Step through them ----
func choir(to: Vector3, _d: float, _dt: float) -> void:
	if angry("The Choir breathes in", "More voices."): cd = 1.0; for i in 3: G.spawn("listener", hall)
	go(to, D.sp, .7); if cd > 0: return
	match next(["chorus", "fan", "canon", "pipes"] if not low else ["chorus", "canon", "fan", "pipes", "canon"]):
		"chorus": var n := 5 if low else 3; cd = n * .75 + 1.6; wind(.6, func(): for i in n: G.later(i * .72, func(): if not dead: Fx.sound("bell", position, -2, .8 + i * .12); G.shout(position, 7.5, 16, D.d)), n * .5)
		"canon":
			cd = 3.4; wind(.5, func(): pass, 1.2); var a := randf() * TAU; for i in (4 if low else 3): var p: Vector3 = G.realm.fit(G.hero.position + Vector3(cos(a + i * TAU / 3.5), 0, sin(a + i * TAU / 3.5)) * 5.5, .5, hall); G.later(i * .3, func(): if not dead: circle(p, 70, .8, func(): Fx.sound("bell", p, -3, 1.2 + i * .15); G.shout(p, 5.5, 9, D.d * .85); G.boom(p, 70, D.d, Color(1, .9, .8), 1), Color(1, .85, .7)))
		"fan": cd = 3.0; var n := 4 if low else 3; wind(.55, func(): for j in n: G.later(j * .45, func(): if not dead: Fx.sound("shot", position); for i in 11: G.bolt(position + Vector3(0, 1.0, 0) + face, face.rotated(Vector3.UP, (i - 5) * .24 + (j % 2) * .12) * 6.5, D.d * .75, Color(1, .95, .85), .26, 3.5, D.n)), 1.2)
		"pipes":
			cd = 3.6; wind(.6, func(): pass, 1.6); var H: Dictionary = G.realm.halls[hall]; var turned := randf() < .5; for j in 2: G.later(j * 1.15, func():
				if dead: return
				for i in range(j % 2, 17, 2): var x: float = (i - 8) * H.r / 8.2; var v := Vector3.RIGHT if turned else Vector3.BACK; var p: Vector3 = H.c + (Vector3(-H.r, .3, x) if turned else Vector3(x, .3, -H.r)); strip_at(p, v, H.r * 2, 1.25, .95, D.d, Color(1, .8, .6)))

# ---- Isaude: she cut this window. She fights with everything the five panes taught her ----
func rig(o: Node3D) -> void:
	if k == "regulator": var z := Moves.skel_of(o); ap.add_animation_library("", Moves.library("regulator", "cutters", z, ap.get_node(ap.root_node))); for b in ["weapon", "weapon2"]: Hero.hold(z, b, "blade"); ap.play("idle")
	if k != "isaude": return
	var s := Moves.skel_of(o); ap.add_animation_library("", Moves.library("isaude", "scythe", s, ap.get_node(ap.root_node))); Hero.hold(s, "weapon", "scythe"); ap.play("idle")
	var q := MeshInstance3D.new(); var m := QuadMesh.new(); m.size = Vector2(1.25, 1.25); q.mesh = m; var t := StandardMaterial3D.new(); t.albedo_texture = load("res://tex/rose.webp"); t.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; t.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; t.albedo_color = Color(2.6, 2.4, 2.2, .95); t.cull_mode = BaseMaterial3D.CULL_DISABLED; q.material_override = t; q.position = Vector3(0, 1.55, -.55); add_child(q); q.create_tween().set_loops().tween_property(q, "rotation:z", TAU, 16).as_relative()
func isaude(to: Vector3, d: float, _dt: float) -> void:
	if phase == 0 and hp < mhp * .66: phase = 1; low = true; turn_page("She takes the colours away", "The Quiet"); G.view(1, 0, 1.0); return
	if phase == 1 and hp < mhp * .33: phase = 2; low = true; turn_page("She draws you flat", "The Flat Page"); G.view(3.0, .8, 0); return
	go(to, D.sp * (1.0 + phase * .15), 1.1 if d < 3.5 else .2); if cd > 0: return
	match next([["cuts", "rose", "shards", "cuts", "panes"], ["cuts", "rings", "rose", "cuts", "mirrors"], ["cuts", "strokes", "mirrors", "cuts", "rose", "panes"]][phase]):
		"cuts": cd = 2.7; combo(3 + phase / 2)
		"rose": cd = 3.2; vel = Vector3.ZERO; wind(.6, func(): pass, 1.3); swing = ["atk2", .9, .26]; var a := randf() * TAU; for j in 2 + phase / 2: G.later(j * .8, func(): if not dead: for i in 8: strip_at(position + Vector3(0, .1, 0), Vector3.RIGHT.rotated(Vector3.UP, a + (i + j * .5) * TAU / 8), 16, .55, .8, D.d, [Color(.3, .8, 1), Color(1, .4, .8), Color(1, .75, .3)][j % 3]))
		"shards": cd = 3.0; wind(.5, func(): for i in 12: G.later(i * .15, func(): if not dead: var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .4 + Vector3(randf_range(-1, 1), 0, randf_range(-1, 1)), .1, hall); circle(p, 72, .65, func(): G.boom(p, 72, D.d * .9, Color(.6, .9, 1), i % 3); Fx.shards(p, 8, Color(.6, .9, 1), 6))), 1.4)
		"panes": cd = 3.4; wind(.5, func(): var H: Dictionary = G.realm.halls[hall]; for j in 3: G.later(j * .8, func(): if not dead: var a: float = j * PI / 2; var v := Vector3(cos(a), 0, sin(a)); var o := v.cross(Vector3.UP); var P: Vector3 = G.hero.position; var g := randi_range(4, 12); for i in 17: if absi(i - g) > 1: G.bolt(P - v * 11 + o * (i - 8) * 1.7 + Vector3(0, 1.2, 0), v * 8, D.d * .8, Color(1, .6, .9), .3, 3.2, D.n)), 1.6)
		"rings": cd = 3.0; wind(.5, func(): for i in 4: G.later(i * .6, func(): if not dead: Fx.sound("bell", position, -3); G.shout(position, 8, 15, D.d)), 1.3)
		"strokes": cd = 3.2; wind(.4, func(): for i in 6: G.later(i * .38, func(): if not dead: var a := randf() * TAU; var v := Vector3(cos(a), 0, sin(a)); strip_at(G.hero.position - v * 12 + Vector3(0, .1, 0), v, 24, .5, .7, D.d)), 1.6)
		"mirrors": cd = 3.6; vanish(3 + int(phase == 2))
func turn_page(a: String, b: String) -> void: moves.clear(); cd = 1.8; G.clear_shots(); drop_warns(true); G.hud.toast(a, b); Fx.sound("shatter", position); Fx.sound("bell", position, 0, .6); G.shake(.8); Fx.shards(position + Vector3(0, 1.5, 0), 40, Color(.7, .85, 1), 9); G.hero.heal(10); wind(.9, func(): G.shout(position, 9, 14, D.d * .7), .4)
func combo(n: int) -> void:
	if dead or calm(): return
	var a: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .2 - position); face = a; strip(a, 330, 46, .5); blow(["atk0", "atk1", "atk2"][n % 3], .18 if n % 3 != 2 else .26, .5, func(): Fx.slash(position + a * .8, a, 2.9, 3.0, Color(1, .75, .5), n % 2 == 0, .2); dash(a, 760, .3, D.d); if n > 1: G.later(.42, combo.bind(n - 1)), .35)
func vanish(n: int) -> void: # she steps into the glass and comes out somewhere else
	if dead or calm(): return
	var a := randf() * TAU; var p: Vector3 = G.realm.fit(G.hero.position + Vector3(cos(a), 0, sin(a)) * 6.5, r, hall); Fx.shards(mouth(), 14, Color(.7, .9, 1), 6); Fx.sound("shatter", position, -5, 1.3); position = p; Fx.ring(p, 2.4, Color(.7, .95, 1), .4); face = G.hero.flat(G.hero.position - p); yaw = atan2(face.x, face.z); var v := face; strip(v, 640, 40, .55); blow("atk1", .18, .55, func(): dash(v, 1250, .4, D.d); Fx.slash(position + v, v, 2.8, 2.8, Color(.8, .9, 1)); if n > 1: G.later(.6, vanish.bind(n - 1)), .5)

# ---- The Orrery: a machine that counts stars. Planets, orbits, and the pull of something heavy ----
func orrery(to: Vector3, _d: float, _dt: float) -> void:
	if angry("The Orrery runs too fast", "Its planets come loose."): cd = 1.0; for i in 4: G.spawn("comet", hall)
	go(to, D.sp * (1.2 if low else 1.0), .6); if cd > 0: return
	match next(["planets", "hands", "fall", "well", "planets"] if not low else ["hands", "planets", "well", "fall", "planets", "hands"]):
		"planets": # balls that spiral outwards
			cd = 3.4; wind(.6, func(): var a0 := randf() * TAU; var s := 1.0 if randf() < .5 else -1.0; for i in (30 if low else 20): G.later(i * .07, func(): if not dead: Fx.sound("tick", position, -10, 1.4); for q in 2: var v := Vector3.RIGHT.rotated(Vector3.UP, a0 + s * i * .33 + q * PI); G.bolt(position + v * 1.6 + Vector3(0, 1.1, 0), v * 5.6, D.d * .75, [Color(1, .7, .3), Color(.5, .75, 1)][q], .34, 4.0, D.n)), 1.8)
		"hands": # the hands of the clock sweep the hall
			cd = 4.2; wind(.5, func(): var a0 := randf() * TAU; var s := 1.0 if randf() < .5 else -1.0; for i in (12 if low else 9): G.later(i * .27, func(): if not dead: for q in 3: strip_at(position + Vector3(0, .1, 0), Vector3.RIGHT.rotated(Vector3.UP, a0 + s * i * .3 + q * TAU / 3), 15, .42, .6, D.d * .9, Color(1, .75, .35))), 2.6)
		"fall": # stars come down in a row that follows you
			cd = 3.2; wind(.5, func(): for i in (18 if low else 12): G.later(i * .13, func(): if not dead: var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .45 + Vector3(randf_range(-2.2, 2.2), 0, randf_range(-2.2, 2.2)), .1, hall); circle(p, 80, .75, func(): G.boom(p, 80, D.d, Color(.6, .8, 1), i % 3); Fx.pillar(p, 1.2, Color(.6, .8, 1)); Fx.shards(p, 6, Color(.6, .8, 1), 6))), 1.6)
		"well": # it pulls, then it lets go
			cd = 4.6; circle(position, 330, 2.1, func(): pass, Color(.6, .35, 1)); warns.back().free = false; Fx.sound("power", position, 0, .5); G.hud.toast("It grows heavy", "Run. Dash. Get away from it."); for i in 20: G.later(i * .1, func(): if not dead: G.drag(position, 1.35); Fx.sparks(position + Vector3(randf_range(-5, 5), 1.5, randf_range(-5, 5)), 3, Color(.7, .5, 1), 3, .16))
			wind(2.1, func(): G.boom(position, 335, D.d * 1.9, Color(.7, .5, 1), 0); G.shake(.9); G.shout(position, 11, 18, D.d * .7, Color(.7, .5, 1)); G.realm.wave(position, Color(.7, .5, 1), 3), 1.3)

# ---- The Landlord: a cat the size of a van. The street obeys it ----
func cat(to: Vector3, d: float, _dt: float) -> void:
	if angry("One life gone", "Eight to go. It is not playing any more."): cd = 1.0; for i in 5: G.spawn("stray", hall)
	go(to, D.sp, 1.2 if d < 6 else .2); if cd > 0: return
	match next(["pounce", "claws", "traffic", "hide", "claws"] if not low else ["claws", "pounce", "traffic", "hide", "pounce", "traffic"]):
		"pounce": cd = 3.0; pounces(3 if low else 2)
		"claws": cd = 2.4; rake(3 if low else 2)
		"traffic": # horns, headlights, and then the cars
			cd = 3.8; Fx.sound("bell", position, 0, 1.7); wind(.4, func(): G.hud.toast("Headlights", "Get off the road."); for i in (6 if low else 4): G.later(i * .5, func(): if not dead: drive(G.hero.position + G.hero.vel * .4, randi() % 4)), 1.6)
		"hide": # the lights go out. it comes from behind
			cd = 4.2; Fx.sound("growl", position, 2, .5); for l in G.realm.halls[hall].lamps: G.realm.set_lamp(l, false); l.lock = 3.0
			Fx.sparks(position + Vector3(0, 1, 0), 40, Color(.2, .2, .35), 6, .3); wind(.2, func(): pass, 1.2); position = G.realm.fit(G.hero.position - G.hero.face * 9, r, hall); G.later(.9, pounces.bind(2)); G.later(3.0, func(): for l in G.realm.halls[hall].lamps: G.realm.set_lamp(l, true))
func pounces(n: int) -> void:
	if dead or calm(): return
	var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .4, r, hall); face = G.hero.flat(p - position); circle(p, 150, .72, func(): pass); wind(.34, func(): Fx.sound("growl", position, 0, .7); hop = {a = position, b = p, t = 0.0, m = .38, h = 170, f = func(): G.boom(p, 152, D.d * 1.15, Color(1, .75, .5), 0); Fx.scorch(p, 2.4, Color(1, .75, .5)); G.shake(.5); state = "rest"; st = .5; if n > 1: G.later(.12, pounces.bind(n - 1))}, .1)
func rake(n: int) -> void: # three lines at once, side by side
	if dead or calm(): return
	var a: Vector3 = G.hero.flat(G.hero.position - position); face = a; var o := a.cross(Vector3.UP); for i in [-1, 0, 1]: strip_at(position + o * i * 1.15 + Vector3(0, .1, 0), a.rotated(Vector3.UP, -i * .09), 7.5, .34, .5, D.d, Color(1, .3, .2))
	wind(.5, func(): Fx.sound("heavy", position); Fx.slash(position + a * 1.5, a, 4.6, 2.2, Color(1, .8, .6), n % 2 == 0, .15); kick += a * 6; if n > 1: G.later(.12, rake.bind(n - 1)), .5)
func drive(p: Vector3, way: int) -> void:
	var v: Vector3 = [Vector3.RIGHT, Vector3.LEFT, Vector3.BACK, Vector3.FORWARD][way]; var H: Dictionary = G.realm.halls[hall]; var a: Vector3 = p - v * ((p - H.c).dot(v) + H.r + 6); a.y = H.c.y; var len: float = (H.r + 6) * 2; var w := Fx.warn(a, v, len, 1.35, Color(1, .85, .4)); w.create_tween().tween_method(func(x): w.set_instance_shader_parameter("p", x), 0.0, 1.0, .8)
	var c := MeshInstance3D.new(); c.mesh = Decor.mesh(["car_sedan", "car_taxi", "car_hatchback", "car_police"][randi() % 4]); c.material_override = Decor.mat(G.realm, Color(.5, .5, .54), .2, 0.0, 0.0, 1.0); G.add_child(c); c.scale = Vector3.ONE * 4.9; c.position = a - v * 6; c.rotation.y = atan2(v.x, v.z) - Decor.CAR; var l := SpotLight3D.new(); l.spot_range = 16; l.spot_angle = 30; l.light_energy = 9; l.light_color = Color(1, .93, .75); l.top_level = true; c.add_child(l); l.global_position = a + Vector3(0, .8, 0); l.look_at(a + v * 10); var S := {hit = {}}; var dm: float = D.d * 1.3
	G.later(.8, func(): w.queue_free(); Fx.sound("dash", p, 2, .5); if is_instance_valid(c): var t := c.create_tween(); t.tween_method(func(x: float): c.position = a + v * x; l.global_position = c.position + v * 2.2 + Vector3(0, .7, 0); G.each(func(): if not S.hit.has(G.hero) and G.on_strip(c.position - v * 2.2, v, 4.4, 1.15): S.hit[G.hero] = 1; G.by = "a car"; G.hero.hurt(dm, c.position)), 0.0, len, len / 34.0); t.tween_callback(c.queue_free))

# ---- The Iron Mouth: the mask in front of the furnace ----
func bob(to: Vector3, _d: float, _dt: float) -> void:
	if angry("The Iron Mouth opens wide", "Now you can see the fire."): cd = 1.2; for i in 5: G.spawn("spark", hall)
	go(to, D.sp * (1.3 if low else 1.0)); if cd > 0: return
	match next(["breath", "hammer", "pour", "grate", "hammer"] if not low else ["pour", "breath", "hammer", "grate", "breath", "hammer"]):
		"breath": # a cone of fire that turns after you
			cd = 3.6; wind(.7, func(): var a := face; for i in (26 if low else 18): G.later(i * .08, func(): if not dead: var b: Vector3 = G.hero.flat(G.hero.position - position); var t := clampf(a.signed_angle_to(b, Vector3.UP), -.05, .05); a = a.rotated(Vector3.UP, t) if i else a; face = a; for q in 2: G.bolt(mouth() * Vector3(1, 0, 1) + Vector3(0, position.y + 1.1, 0) + a, a.rotated(Vector3.UP, randf_range(-.34, .34)) * randf_range(8, 11), D.d * .7, Color(1, .5, .12), randf_range(.26, .42), 1.5, D.n); if i % 4 == 0: Fx.sound("shot", position, -6, .6)), 2.1)
		"hammer": cd = 3.4; stomp(4 if low else 3)
		"pour": # molten glass over your head
			cd = 3.4; wind(.6, func(): for i in (14 if low else 9): G.later(i * .16, func(): if not dead: var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .5 + Vector3(randf_range(-3.5, 3.5), 0, randf_range(-3.5, 3.5)) * float(i % 3 > 0), .2, hall); lob(mouth() + Vector3(0, .8, 0), p, .95, D.d)), 1.5)
		"grate": # lines of heat, first one way, then the other
			cd = 3.8; wind(.5, func(): var H: Dictionary = G.realm.halls[hall]; for j in 2: G.later(j * 1.1, func(): if not dead: var v := Vector3.RIGHT if j == 0 else Vector3.BACK; var o := v.cross(Vector3.UP); var off := randf_range(0, 3.4); for i in 7: strip_at(Vector3(G.hero.position.x, H.c.y + .25, G.hero.position.z) + o * ((i - 3) * 3.4 + off - 1.7) - v * 14, v, 28, .7, .95, D.d, Color(1, .4, .1))), 1.8)
func stomp(n: int) -> void:
	if dead or calm(): return
	var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .3, r, hall); circle(p, 175, .85, func(): pass, Color(1, .4, .12)); wind(.42, func(): hop = {a = position, b = p, t = 0.0, m = .43, h = 260, f = func(): G.boom(p, 178, D.d * 1.2, Color(1, .5, .15), 0); G.shout(p, 8, 9, D.d * .7, Color(1, .5, .15)); G.shake(.8); Fx.scorch(p, 3.2, Color(1, .4, .1)); G.realm.wave(p, Color(1, .5, .2), 2); state = "rest"; st = .45; if n > 1: G.later(.15, stomp.bind(n - 1))}, .1)

# ---- The Regulator: the clock that all other clocks were set by. With every stroke it moves twice as fast ----
var struck_ := -1
func regulator(to: Vector3, d: float, _dt: float) -> void:
	var R: Clock = G.realm as Clock; if angry("The Regulator winds itself up", "Two hands now, and the clock runs fast."): cd = 1.2; R.t = 0; R.hands[R.here].on = 2
	if R.runs and struck_ != R.strokes: struck_ = R.strokes; cd = 0; moves.push_front("drop" if d > 5 else "scissors") # it was waiting for this
	go(to, D.sp * (1.5 if R.runs else (1.0 if low else .8)), 1.0 if d < 4 else .15); if cd > 0: return
	match next(["scissors", "volley", "drop", "whirl"] if not low else ["scissors", "drop", "volley", "whirl", "drop", "volley"]):
		"scissors": cd = 2.4; scissors(4 if low else 3)
		"drop": cd = 2.6; drop_on(3 if low else 2)
		"volley": # it throws them where they will hang, ring in ring
			cd = 2.8; wind(.7, func(): var a0 := randf() * TAU; Fx.sound("laser", position, -2, .7); for j in (3 if low else 2): for i in 12: G.bolt(position + Vector3(0, 1.2, 0), Vector3.RIGHT.rotated(Vector3.UP, a0 + (i + j * .5) * TAU / 12) * (7.0 + j * 5.0), D.d * .8, Clock.HOT if (i + j) % 2 else Clock.COOL, .3, 30.0, D.n), .9); swing = ["atk_special" if ap.has_animation("atk_special") else "atk1", .7, .2]
		"whirl": # both blades out, and round
			cd = 4.4; circle(position, 230, .9, func(): pass); warns.back().free = false; wind(.9, func(): Fx.sound("swing", position, 2, .5); for i in (18 if low else 13): G.later(i * .13, func(): if not dead and not calm(): var a := ph + i * .9; Fx.slash(position, Vector3(cos(a), 0, sin(a)), 4.0, 3.4, Color(1, .8, .45), true, .5); yaw += 1.2; kick += G.hero.flat(G.hero.position - position) * 1.5; if i % 2 == 0: G.thump(position, 3.7, D.d)), 2.6)
func scissors(n: int) -> void:
	if dead or calm(): return
	var a: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .2 - position); face = a; strip(a, 360, 58, .5); blow(["atk0", "atk1", "atk2"][n % 3] if ap.has_animation("atk2") else "atk%d" % (n % 2), .16, .5, func(): Fx.slash(position + a * .8, a, 3.7, 2.7, Color(1, .78, .42), n % 2 == 0, .3); Fx.slash(position + a * .8, a, 3.3, 2.4, Color(1, .6, .3), n % 2 == 1, .5); Fx.sound("swing", position, 2, .75); dash(a, 720, .28, D.d); if n > 1: G.later(.42, scissors.bind(n - 1)), .35)
func drop_on(n: int) -> void: # up to the balconies, and down with both blades
	if dead or calm(): return
	var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .4, r, hall); face = G.hero.flat(p - position); circle(p, 185, .95, func(): pass); wind(.38, func(): Fx.sound("dash", position, 2, .6); hop = {a = position, b = p, t = 0.0, m = .56, h = 420, f = landed.bind(p, n)}, .1); swing = ["atk_special" if ap.has_animation("atk_special") else "atk0", .38, .1]
func landed(p: Vector3, n: int) -> void:
	G.boom(p, 188, D.d * 1.25, D.c, 0); G.shake(.7); G.realm.wave(p, D.c, 2.4); Fx.scorch(p, 3.0, D.c); var a0 := randf() * TAU; for i in 6: G.bolt(p + Vector3(0, 1.0, 0), Vector3.RIGHT.rotated(Vector3.UP, a0 + i * TAU / 6) * 9, D.d * .7, Clock.HOT, .27, 30.0, D.n)
	state = "rest"; st = .55; if n > 1: G.later(.2, drop_on.bind(n - 1))

# ---- The Step: the shoe that went over them every night. Whatever it treads on is flat, its own ants too ----
const SOLE := 419 * U / 1.3
func treads(to: Vector3, d: float, _dt: float) -> void:
	var R := G.realm as Kitchen; if angry("The other foot", "There are two of them now."): cd = 1.4; R.foot.t = 1.5
	go(to, D.sp, .3); if d < 3: vel *= .2
	if cd > 0: return
	match next(["walk", "kick", "grind", "walk", "ants", "laces"] if not low else ["walk", "laces", "kick", "walk", "grind", "ants", "kick"]):
		"walk": cd = 1.2; foot_(4 if low else 3)
		"kick": # and every button in its way flies at you
			cd = 2.6; var a: Vector3 = G.hero.flat(to + G.hero.vel * .3 - position); face = a; strip(a, 760, 88, .85); Fx.sound("growl", position, 2, .4); wind(.85, func(): dash(a, 1150, .42, D.d * 1.3); Fx.sound("slam", position, 2, .8); G.shake(.5); R.fling(position, a), 1.1)
		"grind": cd = 3.4; wind(.6, func(): for i in (4 if low else 3): G.later(i * .62, func(): if not dead: yaw += .9; face = face.rotated(Vector3.UP, .9); Fx.sound("heavy", position, 3, .5); Fx.quake(position, .5); G.shout(position, 7.5, 11, D.d * .8, Color(1, .6, .25)); G.shake(.35)), 2.2)
		"ants": cd = 3.0; wind(.5, func(): Fx.sound("roar", position, -2, 1.5); for i in (7 if low else 5): var f: Foe = G.spawn("crumbling" if i % 3 else "amberant", hall, G.realm.fit(position + Vector3.RIGHT.rotated(Vector3.UP, i * 1.3) * 3.0, .5, hall)); f.cd = .8, .8)
		"laces": # both ends of the lace whip round
			cd = 3.2; wind(.5, func(): var a0 := randf() * TAU; for j in (3 if low else 2): G.later(j * .75, func(): if not dead: Fx.sound("swing", position, 2, .6); for i in 5: strip_at(Vector3(position.x, .25, position.z), Vector3.RIGHT.rotated(Vector3.UP, a0 + (i + j * .5) * TAU / 5), 17, .42, .7, D.d * .9, Color(1, .3, .2))), 1.9)
func foot_(n: int) -> void: # its shadow first
	if dead or calm(): return
	var R := G.realm as Kitchen; var p: Vector3 = R.fit(G.hero.position + G.hero.vel * .35, .5, hall); face = G.hero.flat(p - position) if p.distance_to(position) > .5 else face; var a := atan2(face.x, face.z); R.tread(p, a, .95, SOLE)
	wind(.42, func(): Fx.sound("dash", position, 0, .5); hop = {a = position, b = p, t = 0.0, m = .53, h = 330, f = func():
		R.stamp(p, a, SOLE); state = "rest"; st = .25
		if n > 1: G.later(.1, foot_.bind(n - 1))
		else: st = 1.9; Fx.text(p + Vector3(0, tall * .5, 0), "It stands still", Color(1, .8, .45), 46)}, .1)

# ---- The Unfinished Tale: a dragon of pages, longer than the hall is wide. Its body follows its head, and burns like any paper ----
const RIBS := 25; const GAP := .74
var trail: Array = []; var ribs: MultiMeshInstance3D; var at_: Array = []; var burn_: Array = []; var fuse := -1.0; var fuse_cd := 0.0; var bump := 0.0; var flogged := 0.0; var up_ := .55; var ring_ := {}
func body_(dt: float) -> void: # every frame, whatever it does
	if not ribs:
		ribs = MultiMeshInstance3D.new(); var m := MultiMesh.new(); m.transform_format = MultiMesh.TRANSFORM_3D; m.use_custom_data = true; m.mesh = Library.collar(); m.instance_count = RIBS; ribs.multimesh = m; ribs.material_override = G.realm.leaf if G.realm is Library else null; ribs.top_level = true; ribs.custom_aabb = AABB(Vector3.ONE * -400, Vector3.ONE * 800); add_child(ribs); burn_.resize(RIBS); burn_.fill(0.0)
		for i in 160: trail.append(position + Vector3(0, y, 0) - face * i * .14 + face.cross(Vector3.UP) * sin(i * .14) * .8)
	var o: Node3D = mesh.get_parent(); var h := position + Vector3(0, y + tall * .42, 0) - Vector3(sin(yaw), 0, cos(yaw)) * tall * .52; ribs.global_transform = Transform3D(Basis(), Vector3.ZERO); ribs.visible = o.visible
	if h.distance_to(trail[0]) > .14: trail.push_front(h); if trail.size() > 200: trail.pop_back()
	at_ = []; var j := 0; var p := h; var left := .16
	for i in RIBS:
		var u := float(i) / RIBS; while j < trail.size() - 1 and p.distance_to(trail[j]) < left: left -= p.distance_to(trail[j]); p = trail[j]; j += 1
		var q: Vector3 = p.move_toward(trail[j], left); var v: Vector3 = p - trail[j]; if v.length() < .01: v = face
		p = q; left = GAP; var w := v.normalized().cross(Vector3.UP); if i: v = v.normalized() - w * cos(T * 1.7 - i * .46) * .62 * minf(1, i * .12)
		var s := 1.22 - .90 * pow(u, 1.7); var low_ := .66 * s; var x := q + w * sin(T * 1.7 - i * .46) * 1.0 * minf(1, i * .12) + Vector3(0, sin(T * 3.0 - i * .55) * .16 * minf(1, i * .2), 0); x.y = maxf(position.y + low_, x.y - i * .02); at_.append(x)
		burn_[i] = maxf(0, burn_[i] - dt * .5); ribs.multimesh.set_instance_transform(i, Transform3D(Basis.looking_at(-v.normalized(), Vector3.UP if absf(v.normalized().y) < .97 else Vector3.RIGHT) * Basis(Vector3.BACK, sin(i * 2.4) * .14) * Basis.from_scale(Vector3(s, s, 1.0)), x)); ribs.multimesh.set_instance_custom_data(i, Color(float(i * 3 % 8), 0, 0, burn_[i]))
	fuse_cd -= dt; bump -= dt; flogged -= dt
	if fuse >= 0: # it runs up its body, to the head
		fuse -= dt * 15; var i := maxi(0, int(fuse)); burn_[i] = 1.0; Fx.sparks(at_[i], 3, Library.HOT, 3, .2, Vector3.UP, 2)
		if fuse <= 0: fuse = -1; fuse_cd = 7; var c := mouth(); Fx.flash(c, 4, Library.HOT, .3); Fx.pillar(position, 1.6, Library.HOT, 7, .6); Fx.sound("slam", position, 4, .6); G.shake(.6); G.slow(.35, .35); Fx.text(c + Vector3(0, 1.6, 0), "It burns to the head", Library.HOT, 60); G.hit(self, mhp * .045, {po = 13, kn = 0, burn = 1})
	if G.freeze_t > 0 or calm() or not o.visible: return
	if bump <= 0: G.each(func(): if G.hero.dash_t <= 0 and G.hero.inv <= 0: for i in range(1, RIBS): var q: Vector3 = at_[i]; if q.y - G.hero.position.y < 1.7 and Vector2(q.x - G.hero.position.x, q.z - G.hero.position.z).length() < .62 + .4 * (1.0 - float(i) / RIBS): bump = .7; G.by = D.n; G.hero.hurt(D.d * .5, q); G.hero.kick += G.hero.flat(G.hero.position - q) * 5; break)
func flog(p: Vector3, rad: float, h: Hero) -> void: # you strike its body
	if flogged > 0: return
	for i in range(1, at_.size()): if Vector2(at_[i].x - p.x, at_[i].z - p.z).length() < rad * .8 + .5 and at_[i].y - p.y < 2.4:
		flogged = .16; Fx.shards(at_[i], 5, D.c, 4); if h.lit > 0 and fuse < 0 and fuse_cd <= 0: fuse = float(i); Fx.sound("flick", at_[i], 6, .7); Fx.text(at_[i] + Vector3(0, 1.4, 0), "Lit", Library.HOT, 44); G.teach("fuse", "Paper burns", "A burning weapon lights its body. The fire runs up to the head.")
		G.hit(self, 9 + 4 * G.depth(), {po = .4, kn = 0}); return
func pose(dt: float) -> void: super(dt); if k == "tale" and not dead: body_(dt)
func tale(to: Vector3, d: float, dt: float) -> void:
	var R := G.realm as Library; if angry("The Tale catches fire", "What it touches now, burns."): cd = 1.2; burn_.fill(1.0); R.ignite(position, 3); for i in 4: G.spawn("inkpot", hall)
	if low and fmod(T, .5) < dt and R.grid[R.here].hot.size() < 60: R.ignite(position, .6)
	if ring_: coil_(dt); return
	y = lerpf(y, up_ + .25 * sin(T * 1.3), minf(1, dt * 3)); base = y
	var a := T * .55 + ph; go(R.fit(to + Vector3(cos(a), 0, sin(a)) * 6.0, r, hall), D.sp * (1.25 if low else 1.0), .5 * sin(T * 1.9)) # it never lies still
	if cd > 0 or d > 14: return
	match next(["rush", "blades", "coil", "breath", "rush", "dive"] if not low else ["rush", "coil", "breath", "dive", "blades", "rush", "dive"]):
		"rush": cd = 1.6; rush(3 if low else 2)
		"coil": ring_ = {t = 0.0, a = atan2(position.z - to.z, position.x - to.x), c = to}; cd = 5; Fx.sound("roar", position, -2, .8); G.teach("coil", "It closes round you", "Dash through its body before it tightens. Or set fire to it.")
		"breath": # ink over everything in front of it. No fire goes there
			cd = 3.4; var c := face; Fx.sound("growl", position, 2, .5); strip(c, 560, 120, .8); wind(.8, func(): for i in (20 if low else 15): G.later(i * .07, spew.bind(i, c)), 1.9)
		"blades": # its own pages, from the tail to the head
			cd = 3.4; Fx.sound("bow", position, 2, .7); wind(.5, func(): for i in range(RIBS - 1, 0, -1 if low else -2): G.later((RIBS - i) * .055, func(): if not dead and not calm() and i < at_.size(): var q: Vector3 = at_[i]; Fx.sound("shot", q, -12, 1.6); G.bolt(Vector3(q.x, position.y + 1.0, q.z), G.hero.flat(G.hero.position + G.hero.vel * .3 - q) * 9.5, D.d * .6, D.c, .24, 2.2, D.n)), 1.9)
		"dive": cd = 2.2; dive(2 if low else 1)
func spew(i: int, c: Vector3) -> void:
	if dead or calm(): return
	face = c; G.bolt(position + Vector3(0, 1.0, 0) + c * 1.2, c.rotated(Vector3.UP, (i % 5 - 2) * .17 + randf_range(-.05, .05)) * randf_range(8, 11), D.d * .7, Library.HOT if low else Color(.36, .26, .75), .34, 1.1, D.n)
	if i % 4: return
	var R := G.realm as Library; var q: Vector3 = R.fit(position + c * (2.5 + i * .4), .2, hall); Fx.sound("shot", position, -4, .6)
	if low: R.ignite(q, 1.3)
	else: R.spill(q, 1.7, 12.0)
func rush(n: int) -> void:
	if dead or calm(): return
	var a: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .3 - position); face = a; strip(a, 900, 62, .62); Fx.sound("growl", position, 0, .8); wind(.62, func(): dash(a, 1500, .52, D.d * 1.2); Fx.sound("dash", position, 2, .5); if n > 1: G.later(.62, rush.bind(n - 1)), .5)
func coil_(dt: float) -> void: # round you, then closer. After that it bites the middle
	var q := ring_; q.t += dt; var u: float = q.t / 3.0; q.c = q.c.move_toward(G.hero.position, dt * 1.5) if u < .5 else q.c; var rr := lerpf(5.4, 2.5, smoothstep(.15, .95, u)); q.a += dt * 11.0 / rr; var p: Vector3 = q.c + Vector3(cos(q.a), 0, sin(q.a)) * rr; var v: Vector3 = p - position; v.y = 0; vel = v.limit_length(1.2) * 12.0; face = Vector3(-sin(q.a), 0, cos(q.a)); y = lerpf(y, .25, dt * 4); base = y
	if u > .55 and not q.has("w"): q.w = 1; circle(Vector3(q.c.x, G.realm.halls[hall].c.y + .2, q.c.z), 165, 3.0 * .5, func(): pass)
	if u < 1: return
	var c: Vector3 = q.c; ring_ = {}; cd = 1.4; G.boom(c, 168, D.d * 1.5, D.c, 0); Fx.sound("slam", c, 2, .7); G.shake(.6); Fx.shards(c, 30, D.c, 8); wind(.2, func(): pass, 1.5)
	if low: (G.realm as Library).ignite(c, 2.6)
func dive(n: int) -> void: # up into the dark, and down where you stand
	if dead or calm(): return
	Fx.sound("dash", position, 2, .6); var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .3, r, hall); circle(p, 170, 1.55, func(): pass); wind(.3, func(): hop = {a = position, b = p, t = 0.0, m = 1.25, h = 620, f = down.bind(p, n)}, .1)
func down(p: Vector3, n: int) -> void:
	G.boom(p, 170, D.d * 1.4, D.c, 0); G.shake(.8); G.realm.wave(p, D.c, 2.4); Fx.scorch(p, 2.8, D.c); state = "rest"; st = .3 if n > 1 else 1.7
	if low: (G.realm as Library).ignite(p, 2.8)
	else: G.shout(p, 7.5, 12, D.d * .7, D.c)
	if n > 1: G.later(.3, dive.bind(n - 1))
# ---- The Scrawl: a wolf of pen strokes, and it can do what you can. Its ring is black and red: dash through the line before it closes ----
var laps := {}; var torn_cd := 0.0
func scrawl(to: Vector3, d: float, dt: float) -> void:
	var R := G.realm as Arena; torn_cd -= dt
	if angry("The Scrawl draws itself again", "Three wolves. One of them is angry."): cd = 1.6; laps = {}; for i in 2: G.spawn("scribble", hall, position + face.cross(Vector3.UP) * (i * 5.0 - 2.5))
	if laps: lap_(dt); return
	go(to, D.sp * (.5 if d < 5 else 1.05), 1.3 if d < 5.5 else .3 * sin(T)); if cd > 0 or d > 15: return
	match next(["run", "ring", "claws", "run", "leap", "ring"] if not low else ["ring", "claws", "run", "leap", "ring", "run", "howl"]):
		"run": cd = 1.5; charge_(3 if low else 2)
		"ring": if R: laps = {t = 0.0, c = to, a = atan2(position.z - to.z, position.x - to.x), go = 0.0, L = []}; R.theirs = {e = self, L = laps.L}; cd = 5; Fx.sound("roar", position, 0, 1.2); G.hud.toast("It draws a ring round you", "Dash through its line."); G.teach("cut", "It can do it too", "Dash through the red line before the ring is closed, or get out.")
		"claws": # hatching, all over the floor
			cd = 3.0 if low else 3.6; Fx.sound("needle", position, 3, .6); wind(.6, func(): pass, 1.8); var a: Vector3 = G.hero.flat(G.hero.position - position); for j in (2 if low else 1): G.later(j * .95, hatch_.bind(a.rotated(Vector3.UP, j * 1.4)))
		"leap": cd = 2.4; blotch(3 if low else 2)
		"howl": cd = 3.0; Fx.sound("roar", position, 2, .8); wind(.8, func(): G.shout(position, 9, 14, D.d * .8, RED_); for i in 4: G.spawn("blot", hall), 1.4)
const RED_ := Color(1, .2, .14)
func torn() -> void: # somebody cut its line
	laps = {}; cracked = maxf(cracked, 2.4); state = "go"; vel = Vector3.ZERO; cd = 1.0; Fx.text(mouth() + Vector3(0, 1.8, 0), "It loses the thread", Color(1, .72, .25), 50); G.slow(.35, .3); G.shake(.5); G.hit(self, mhp * .025, {po = 0, kn = 0})
func charge_(n: int) -> void:
	if dead or calm(): return
	var a: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .3 - position); face = a; strip(a, 860, 56, .6); Fx.sound("growl", position, 2, .7); wind(.6, func(): dash(a, 1450, .5, D.d * 1.2); Fx.sound("dash", position, 2, .6); if n > 1: G.later(.62, charge_.bind(n - 1)), .5)
func hatch_(a: Vector3) -> void:
	if dead or calm(): return
	var c: Vector3 = G.realm.halls[hall].c + Vector3(0, .2, 0); var s := a.cross(Vector3.UP); var at: float = (G.hero.position - c).dot(s); var gap_ := 2.7; for i in range(-5, 6): var x := at + i * gap_; var l := sqrt(maxf(0, pow(G.realm.halls[hall].r, 2) - x * x)); if l > 2: strip_at(c + s * x - a * l, a, l * 2, .42, .95 + absf(i) * .04, D.d, RED_)
func blotch(n: int) -> void:
	if dead or calm(): return
	var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .35, r, hall); face = G.hero.flat(p - position); circle(p, 165, .95, func(): pass); wind(.45, func(): hop = {a = position, b = p, t = 0.0, m = .5, h = 300, f = splat_.bind(p, n)}, .1)
func splat_(p: Vector3, n: int) -> void:
	G.boom(p, 165, D.d * 1.3, RED_, 0); G.shake(.6); G.realm.wave(p, D.c, 1.8); Fx.scorch(p, 2.8, D.c, 8.0); Fx.shards(p, 30, D.c, 8); state = "rest"; st = .3 if n > 1 else 1.5
	if low: for i in 8: G.bolt(p + Vector3(0, .9, 0), Vector3.RIGHT.rotated(Vector3.UP, i * TAU / 8 + n) * 7, D.d * .6, RED_, .26, 2.0, D.n)
	if n > 1: G.later(.3, blotch.bind(n - 1))
func lap_(dt: float) -> void: # once round, with the line behind it
	var q := laps; var R := G.realm as Arena; q.t += dt; var rr := 4.7; if q.go == 0.0: q.c = q.c.move_toward(G.hero.position, dt * 3)
	var p: Vector3 = R.fit(q.c + Vector3(cos(q.a), 0, sin(q.a)) * rr, .5, hall); var v: Vector3 = p - position; v.y = 0; var on: bool = v.length() < 1.6; vel = v.limit_length(1.0) * (14.0 if low else 12.0); face = Vector3(-sin(q.a), 0, cos(q.a))
	if on or q.go > 0: var da := dt * (3.3 if low else 2.7); q.a += da; q.go += da; if q.go == da: circle(Vector3(q.c.x, R.halls[hall].c.y + .2, q.c.z), rr / U - 20, TAU / (3.3 if low else 2.7), func(): pass, RED_)
	if q.go > 0: var g_ := Vector3(position.x, R.halls[hall].c.y + .28, position.z); if q.L.is_empty() or q.L[-1].p.distance_to(g_) > .4: q.L.append({p = g_, t = 0.0})
	if q.t > 6 and q.go == 0.0: laps = {}; R.theirs = {}; cd = .6; return # it never got there
	if q.go < TAU: return
	var c: Vector3 = q.c; var P := PackedVector2Array(q.L.map(func(x): return Vector2(x.p.x, x.p.z))); laps = {}; R.theirs = {}; cd = 1.8; if P.size() > 5: R.fill(P, R.halls[hall].c.y + .24)
	G.by = D.n; G.boom(c, rr / U - 10, D.d * 2.0, RED_, 0); Fx.sound("slam", c, 3, .8); G.shake(.7); wind(.2, func(): pass, 1.0)

# ---- The Understudy: a swan with two heads that learned your part. It is always on the other side, and all it does happens twice ----
func understudy(to: Vector3, d: float, _dt: float) -> void:
	var R: Theatre = G.realm as Theatre; if angry("The glass comes loose", "It drifts now. Watch where it stands."): cd = 1.6; R.drift = true; row_(4)
	if R and not R.seen and R.on(G.hero) and cd > 0: go(R.m(to), D.sp * 1.7); return # you came over. it goes where you were
	go(to, D.sp * (.45 if d < 5.5 else 1.0), 1.35 if d < 6 else .3 * sin(T)); if cd > 0 or d > 17: return
	match next(["feathers", "glide", "cry", "glide", "fan", "swans"] if not low else ["glide", "feathers", "turns", "cry", "glide", "fan", "swans"]):
		"feathers": cd = 3.0; Fx.sound("needle", position, 3, .8); wind(.5, func(): pass, 1.6); for i in (6 if low else 4): G.later(.2 + i * .32, func(): if not dead: var p: Vector3 = G.hero.position + G.hero.vel * .35; for q in [p, R.m(p)]: G.fall(q, 120, D.d, D.c, .8))
		"glide": cd = 1.6; glide_(3 if low else 2)
		"cry": cd = 2.8; Fx.sound("roar", position, 2, 1.7); wind(.75, func(): for i in (2 if low else 1): G.later(i * .6, func(): for q in [position, R.m(position)]: G.shout(q, 8.0, 15, D.d * .8, D.c); Fx.sound("shatter", position, -4, .7)), 1.0)
		"fan": cd = 2.6; wind(.6, func(): Fx.sound("bow", position); for i in (9 if low else 7): var v: Vector3 = face.rotated(Vector3.UP, (i - (4 if low else 3)) * .21) * 9; two_(position + v * .12 + Vector3(0, 1, 0), v), .9)
		"swans": cd = 3.4; wind(.6, func(): row_(6 if low else 4), 1.2)
		"turns": cd = 4.6; wind(.6, func(): Fx.sound("power", position, 0, 1.3); var a0 := randf() * TAU; for i in 26: G.later(i * .1, func(): if not dead and not calm(): for q in 3: var v := Vector3.RIGHT.rotated(Vector3.UP, a0 + i * .21 + q * TAU / 3) * 6.5; face = v.normalized(); two_(position + v * .2 + Vector3(0, 1, 0), v)), 2.7)
func two_(p: Vector3, v: Vector3) -> void: var R: Theatre = G.realm as Theatre; G.bolt(p, v, D.d * .7, D.c, .24, 3.0, D.n); G.bolt(R.m(p), Theatre.md(v), D.d * .7, D.c, .24, 3.0, D.n)
func row_(n: int) -> void: var H: Dictionary = G.realm.halls[hall]; for i in n: var a := PI * (i + .5) / n; G.spawn("cygnet", hall, G.realm.fit(H.c + Vector3(cos(a) * H.r * .7 * (1 if i % 2 else -1), .3, -sin(a) * H.r * .5), .6, hall))
func glide_(n: int) -> void:
	if dead or calm(): return
	var R: Theatre = G.realm as Theatre; var a: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .3 - position); face = a; strip(a, 820, 60, .7); strip_at(R.m(position), Theatre.md(a), 820 * U, .85, .7, D.d * 1.1, Color(.45, .8, 1)); Fx.sound("dash", position, 0, .6); wind(.7, func(): dash(a, 1350, .55, D.d * 1.2); if n > 1: G.later(.75, glide_.bind(n - 1)), .5)

func die() -> void:
	if k == "tale": for i in at_.size(): if i % 2 == 0: Fx.shards(at_[i], 7, D.c, 6); Fx.sparks(at_[i], 4, Library.HOT, 3, .18, Vector3.UP, 2)
	if k == "tale" and G.realm is Library: G.realm.ignite(position, 4)
	super()
