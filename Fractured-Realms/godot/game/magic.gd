class_name Magic
# spells made of our own pieces, the same on the phone and the PC: a circle on the floor, wind, ice, lightning, a black star.
# And what each realm adds to a fight: a colour of its own in heavy blows, and a gift when you dodge at the last moment
static var mats := {}
static func mat(n: String) -> ShaderMaterial:
	if not mats.has(n): mats[n] = Fx.mat(n)
	return mats[n]
static func sigil(p: Vector3, r: float, c: Color, points := 6, t := 1.0) -> void:
	var side: bool = Fx.side; var i := Fx.show_mesh(Fx.quad, mat("sigil"), Transform3D(Fx.lying().scaled_local(Vector3(r, r, 1)), p + (Vector3(0, 1.0, -.7) if side else Vector3(0, .07, 0))), t, c); i.set_instance_shader_parameter("points", float(points))
static var tubes := {}
static func gust(p: Vector3, r: float, h: float, c: Color, t := .9) -> void:
	if not tubes.has("t"): var m := CylinderMesh.new(); m.cap_top = false; m.cap_bottom = false; m.height = 1; m.top_radius = 1.0; m.bottom_radius = .42; m.radial_segments = 28; m.rings = 8; tubes.t = m
	for k in [1.0, .62]: Fx.show_mesh(tubes.t, mat("gust"), Transform3D(Basis(Vector3.UP, randf() * TAU).scaled(Vector3(r * k, h, r * k)), p + Vector3(0, h * .5, 0)), t * (.8 + .2 * k), c)
static var frost_m: StandardMaterial3D
static func ice(p: Vector3, r: float, n := 7, d := Vector3.ZERO) -> void: # it grows out of the floor, stands, and breaks. d: only that way
	if not frost_m: frost_m = StandardMaterial3D.new(); frost_m.albedo_color = Color(.42, .72, .95); frost_m.roughness = .12; frost_m.metallic_specular = .9; frost_m.rim_enabled = true; frost_m.rim = 1.0; frost_m.emission_enabled = true; frost_m.emission = Color(.10, .34, .62); frost_m.emission_energy_multiplier = 1.1
	for i in n:
		var a := TAU * i / n + randf_range(-.2, .2); var far := r * (.45 + .55 * fmod(i * .618, 1.0)); var q := p + (Vector3(cos(a), 0, sin(a)) * far if d == Vector3.ZERO else d.rotated(Vector3.UP, randf_range(-.4, .4)) * r * 2 * (i + .6) / n); if Fx.side: q.z = randf_range(-.5, .3)
		var m := MeshInstance3D.new(); m.mesh = Decor.crystal(i % 4); m.material_override = frost_m; m.position = q; m.rotation.y = randf() * TAU; m.scale = Vector3.ONE * .01; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; Fx.root.add_child(m)
		var k := randf_range(.55, 1.0) * minf(1.1, r * .45); var tw := m.create_tween(); tw.tween_interval(i * .025); tw.tween_property(m, "scale", Vector3(k, k, k), .16).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); tw.tween_interval(.5); tw.tween_callback(func(): Fx.shards(q + Vector3(0, .5, 0), 5, Color(.65, .9, 1), 4, .8); m.queue_free())
	Fx.light(p + Vector3(0, 1, 0), Color(.5, .8, 1), 5, r * 2.5, .7)
static func lightning(p: Vector3, c := Color(.6, .85, 1), w := .16) -> void: # out of the sky, it flickers twice
	for k in 2: Fx.root.later(k * .07, func():
		var a := p + Vector3(randf_range(-1.6, 1.6), 9.5, 0.0 if Fx.side else randf_range(-1.2, .4)); var n := 7
		for i in n: var f := (i + 1.0) / n; var b := a.lerp(p, 1.0 / (n - i)) + (Vector3(randf_range(-.55, .55), 0, 0.0 if Fx.side else randf_range(-.4, .4)) if i < n - 1 else Vector3.ZERO); Fx.beam(a, b, w * .5 * (1.2 - f * .4), c.lightened(.4), .2 - .06 * k); Fx.beam(a, b, w * 2.4, c.darkened(.45), .24 - .06 * k); a = b)
	Fx.flash(p + Vector3(0, .4, 0), 1.6, c, .2); Fx.light(p + Vector3(0, 1.2, 0), c, 9, 8, .28); Fx.scorch(p, 1.1, c, 2.0); Fx.sparks(p + Vector3(0, .3, 0), 12, c, 7, .12)
static func hole(p: Vector3, r: float, c := Color(.62, .48, 1), t := 1.1) -> void: Fx.show_mesh(Fx.quad, mat("hole"), Transform3D(Basis().scaled(Vector3.ONE * r), p), t, c); Fx.light(p, c, 5, r * 3, .4, t * .7)
static var leaf_m: StandardMaterial3D; static var leaf: QuadMesh
static func pages(p: Vector3, n: int, v := 5.0) -> void:
	if not leaf_m: leaf_m = StandardMaterial3D.new(); leaf_m.vertex_color_use_as_albedo = true; leaf_m.cull_mode = BaseMaterial3D.CULL_DISABLED; leaf_m.roughness = .9; leaf = QuadMesh.new(); leaf.size = Vector2(.34, .46)
	var c := Fx.parts(p, n, 1.5, leaf, leaf_m); c.spread = 70; c.initial_velocity_min = v * .4; c.initial_velocity_max = v; c.gravity = Vector3(0, -3.2, 0); c.damping_min = 1.5; c.damping_max = 3; c.color = Color(.95, .88, .74); c.angular_velocity_min = -260; c.angular_velocity_max = 260; c.angle_max = 360; c.particle_flag_rotate_y = true; c.scale_amount_min = .6; c.scale_amount_max = 1.2

# the names the spells were first drawn under in Effekseer. r: how wide
static func spell(n: String, p: Vector3, r: float, c: Color, sp := 1.0) -> void:
	var R := r * .5; var t := 1.0 / maxf(.7, sp)
	match n:
		"holy": sigil(p, R * 1.25, c, 8, t); if r > 2: Fx.pillar(p, R * .5, c, 6.0, .9 * t); Fx.sparks(p + Vector3(0, .2, 0), 18, c, 3.2, .12, Vector3.UP, 2.5)
		"pyre": sigil(p, R * 1.5, Color(1, .42, .12), 5, 1.1); gust(p, R * .9, 3.4, Color(1, .36, .08), .9)
		"whirl": gust(p, R * 1.1, 3.0, c.lerp(Color(.75, .9, 1), .5), 1.1 * t)
		"venom": sigil(p, R * 1.3, c, 3, 1.5); gust(p, R * .8, 4.2, c, 1.6); Fx.shards(p + Vector3(0, .2, 0), 14, Color(.4, .4, .5), 3.2, .8)
		"ice": sigil(p, R * 1.5, Color(.5, .82, 1), 6, 1.1); ice(p, R * 1.3, 8)
		"cold": ice(p, R * .7, 4)
		"volt": Fx.glint(p + Vector3(0, 1, 0), R * 1.2, c); Fx.sparks(p + Vector3(0, 1, 0), 9, c, 8, .1)
		"bolt": lightning(p, c if c != Color.WHITE else Color(.6, .85, 1))
		"storm": sigil(p, R * 1.7, Color(.55, .8, 1), 7, 1.6); for i in 7: Fx.root.later(i * .15, func(): lightning(Fx.root.realm.under(p + Vector3(randf_range(-1, 1), 0, 0.0 if Fx.side else randf_range(-1, 1)) * R * 1.5) if Fx.side else p + Vector3(randf_range(-1, 1), 0, randf_range(-1, 1)) * R * 1.5))
		"eclipse": hole(p, R * 1.3, c, .5); Fx.ring(p - Vector3(0, .9, 0), r, c, .35); Fx.darts(p, 14, c, 12, Vector3.UP, 180)

# what a heavy blow throws up in every realm
static func touch(p: Vector3, way: Vector3) -> void:
	match Fx.root.L.id:
		"drowned": Fx.sparks(p, 22, Color(.35, .95, .9), 8, .16, way + Vector3(0, 1.2, 0), -16); gust(p - Vector3(0, .9, 0), .9, 1.9, Color(.2, .8, .8), .45)
		"quiet": Fx.shards(p, 16, Color(.015, .015, .02), 8, 1.1, way + Vector3(0, .5, 0))
		"fall": Fx.sparks(p, 20, Color(1, .75, .3), 6, .15, way + Vector3(0, .8, 0), -5); Fx.flip("burst", p, 1.6, Color(1, .6, .2), .45, Vector3.ZERO, .3)
		"space": Fx.glint(p, 2.6, Color(.75, .68, 1), .35); Fx.darts(p, 12, Color(.7, .6, 1), 12, way, 70)
		"city": for i in 3: var a := p; for j in 3: var b := a + way * .6 + Vector3(randf_range(-.4, .4), randf_range(-.5, .5), 0 if Fx.side else randf_range(-.4, .4)); Fx.beam(a, b, .08, Color(.35, .95, 1) if i % 2 else Color(1, .35, .75), .16); a = b
		"forge": Fx.flip("burst", p, 2.2, Color(1, .4, .1), .5, Vector3.ZERO, .5); Fx.sparks(p, 24, Color(1, .5, .12), 9, .13, way + Vector3(0, .9, 0), -9)
		"clock": Fx.shards(p, 12, Color(1, .74, .3), 8, .8, way + Vector3(0, .8, 0)); Fx.glint(p, 2.0, Color(1, .85, .45))
		"kitchen": Fx.shards(p, 16, Color(.85, .55, .25), 7, .7, way + Vector3(0, .9, 0))
		"library": pages(p, 9)
		"arena": Fx.shards(p, 18, Color(.02, .02, .03), 9, 1.0, way + Vector3(0, .4, 0)); Fx.slash(p - Vector3(0, 1, 0), way, 2.0, 2.0, Color(.9, .1, .08), false, .6, .22)
		"window": for c in [Color(1, .35, .35), Color(.4, .6, 1), Color(1, .85, .4)]: Fx.shards(p, 6, c, 8, 1.0, way + Vector3(0, .6, 0))
		"theatre": Fx.shards(p, 14, Color(.8, .92, 1), 8, 1.0, way + Vector3(0, .5, 0))

# dodge at the last moment and the realm is with you, each in its own way
const GIFTS := {drowned = ["The water answers", "Dodge at the last moment and a wave rolls out from you."], page = ["Paper cuts", "Dodge at the last moment and folded paper flies at your enemies."], quiet = ["Nobody hears it", "Dodge at the last moment and everyone near you stands still."], fall = ["Falling candles", "Dodge at the last moment and burning candles fall on them."], space = ["A black star", "Dodge at the last moment and a black star pulls them together."], city = ["Lightning", "Dodge at the last moment and lightning strikes the nearest three."], forge = ["The furnace breathes", "Dodge at the last moment and a ring of fire rolls out from you."], window = ["Splinters", "Dodge at the last moment and coloured glass flies all round you."]}
static func candle(e: Foe, d: float) -> void: # it finds them in the air as well
	var c := Color(1, .62, .2); var f := Flame.make("comet", 4.5, c).aim(Vector3(-1.5, -9, 0)); f.position = e.position + Vector3(1.5, 9, 0); Fx.root.add_child(f); var tw := f.create_tween(); tw.tween_method(func(k: float): if is_instance_valid(e): f.position = e.position + Vector3(1.5, 9, 0) * (1 - k * k), 0.0, 1.0, .34); tw.tween_callback(func(): Fx.root.blast(f.position, 110, d, {kn = 160, po = 1.5, burn = 1, c = c}); f.queue_free())
static func gift(H: Hero) -> bool:
	var G := Fx.root; var id: String = G.L.id; if not GIFTS.has(id): return false
	var p := H.position; var N: Array = G.foes.filter(func(e): return e.live() and e.position.distance_to(p) < 11); N.sort_custom(func(a, b): return a.position.distance_to(p) < b.position.distance_to(p)); var d: float = 1 + .25 * G.depth()
	match id:
		"drowned": var c := Color(.25, .85, .9); sigil(p, 2.6, c, 6, .8); gust(p, 2.0, 2.6, c, .7); G.realm.wave(p, c, 2.4); G.ring(p, 330, 700, 22 * d, {c = c, kn = 560, po = 1.6}); for e in N.slice(0, 6): if e.position.distance_to(p) < 5.5: G.chill(e, 2)
		"page": for i in 7: var e: Foe = N[i % N.size()] if N else null; var v: Vector3 = H.flat(e.position - p) if e else Vector3(1 if i % 2 else -1, 0, 0); G.later(i * .05, func(): G.shoot({p = p + Vector3(0, .3 + (i % 3) * .5, 0), v = v * 15, r = .35, d = 17 * d, life = 1.0, k = "needle", c = Color(1, .95, .8), kn = 120, po = .8}))
		"quiet":
			Fx.ring(p, 6, Color(.95, .95, .95), .5); G.drawn(p + Vector3(0, 1, 0)); for e in N: if e.position.distance_to(p) < 6.5: e.stun = maxf(e.stun, .5 if e.big else 1.6); e.fl = 1.0
		"fall": for i in mini(5, N.size()): var e: Foe = N[i]; G.later(i * .1, func(): if is_instance_valid(e) and e.live(): candle(e, 34 * d))
		"space":
			var q: Vector3 = N[0].position if N else p; q = q.lerp(p, .25); var c := Color(.62, .48, 1); hole(q + Vector3(0, 1.2, 0), 2.4, c, 1.2); sigil(q, 3.2, c, 7, 1.3)
			for i in 11: G.later(i * .1, func(): for e in G.foes: if e.live() and not e.big and e.position.distance_to(q) < 6.5: e.kick = (q - e.position) * 2.6; e.flinch = .15)
			G.later(1.2, func(): G.blast(q, 190, 48 * d, {kn = 420, po = 3, c = c}); Fx.quake(q, .8))
		"city": for i in mini(3, N.size()): var e: Foe = N[i]; G.later(i * .12, func(): if is_instance_valid(e) and e.live(): lightning(e.position, Color(.45, .9, 1) if i % 2 else Color(1, .5, .85)); Fx.sound("laser", e.position, 0, .6); G.hit(e, 34 * d, {kn = 120, po = 2, stun = .6}))
		"forge": var c := Color(1, .42, .1); sigil(p, 2.4, c, 5, .7); Fx.roll(p, 4.6, c, .6); G.ring(p, 290, 520, 20 * d, {c = c, kn = 260, po = 1, burn = 1})
		"window": for i in 12: var v := Vector3.RIGHT.rotated(Vector3.UP, TAU * i / 12); G.shoot({p = p, v = v * 14, r = .35, d = 20 * d, life = .8, k = "needle", c = [Color(1, .4, .4), Color(.45, .65, 1), Color(1, .85, .4), Color(.45, 1, .7)][i % 4], kn = 160, po = 1})
	Fx.sound("power", p, -3, 1.3); G.teach("gift_" + id, GIFTS[id][0], GIFTS[id][1]); return true
