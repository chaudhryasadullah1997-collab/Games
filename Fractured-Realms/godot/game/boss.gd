class_name Boss extends Foe
# One for every pane, none like another. The Snuffer lives with the other monsters in foe.gd
var phase := 0
func next(L: Array) -> String:
	if moves.is_empty(): moves = L.duplicate()
	var m: String = moves.pop_front(); moves.append(m); return m
func angry(a: String, b: String) -> bool: # once, at half
	if low or hp > mhp * .5: return false
	low = true; moves.clear(); G.hud.toast(a, b); Fx.sound("bell", position, 0, .7); G.shake(.8); G.clear_shots(); Fx.ring(position + Vector3(0, tall * .5, 0), 9, Color(1, .4, .3), .7); return true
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
	if k != "isaude": return
	var s := Moves.skel_of(o); ap.add_animation_library("", Moves.library("isaude", "scythe", s, ap.get_node(ap.root_node))); Hero.hold(s, "weapon", "scythe"); ap.play("idle")
	var q := MeshInstance3D.new(); var m := QuadMesh.new(); m.size = Vector2(1.25, 1.25); q.mesh = m; var t := StandardMaterial3D.new(); t.albedo_texture = load("res://tex/rose.webp"); t.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; t.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; t.albedo_color = Color(2.6, 2.4, 2.2, .95); t.cull_mode = BaseMaterial3D.CULL_DISABLED; q.material_override = t; q.position = Vector3(0, 1.55, -.55); add_child(q); q.create_tween().set_loops().tween_property(q, "rotation:z", TAU, 16).as_relative()
func isaude(to: Vector3, d: float, _dt: float) -> void:
	if phase == 0 and hp < mhp * .66: phase = 1; turn_page("She takes the colours away", "The Quiet"); G.view(1, 0, 1.0); return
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
