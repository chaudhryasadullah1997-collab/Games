class_name Kitchen extends Realm
# The Kitchen Floor: you are as small as an ant. Somebody walks here and does not look down.
# Their foot comes where you stand: lead the others under it. Buttons fly where you strike them, from rail to rail.
const LONG := 7.6 # the sole
const WARM := Color(1, .66, .24)
var amber: StandardMaterial3D; var black: StandardMaterial3D; var string: StandardMaterial3D; var wood: StandardMaterial3D; var bone: StandardMaterial3D; var soft: NoiseTexture2D; var bread_m: Material; var crumb_m: Material; var tiles: ShaderMaterial; var other := {};  var here := 0; var foot := {}; var buttons: Array = []; var loaves: Array = []; var crumbs: Array = []; var bells: Array = []; var often := 0.0
static var G: Node3D:
	get: return Fx.root

func prepare() -> void:
	super(); var f := FastNoiseLite.new(); f.frequency = .02; f.fractal_octaves = 4; var ramp := Gradient.new(); ramp.colors = PackedColorArray([Color(.62, .58, .55), Color(1.0, 1.0, 1.0)]); soft = NoiseTexture2D.new(); soft.width = 256; soft.height = 256; soft.seamless = true; soft.generate_mipmaps = true; soft.noise = f; soft.color_ramp = ramp
	stone = smat(Color(.62, .42, .24), "block", .3, .3); trim = smat(Color(.8, .55, .3), "block", .6, .5); dark = smat(Color(.3, .2, .13))
	amber = Decor.glow_mat(Color(1, .5, .1), .5); wood = plain(Color(.72, .50, .29), .8); bone = plain(Color(.95, .78, .56), .36); black = plain(Color(.05, .03, .02), .9); string = plain(Color(.93, .80, .55), .95); bone.rim_enabled = true; bone.rim = .35; bread_m = Hero.paint_mat("bread", 0.0); crumb_m = plain(Color(1, .78, .46), .92)
	tiles = ShaderMaterial.new(); tiles.shader = load("res://sh/tiles.gdshader"); tiles.set_shader_parameter("tex", load("res://tex/tiles.webp")); tiles.set_shader_parameter("nrm", load("res://tex/tiles_n.webp")); tiles.set_shader_parameter("wav", noise)
func plain(c: Color, rough: float) -> StandardMaterial3D: var m := StandardMaterial3D.new(); m.albedo_color = c; m.roughness = rough; m.albedo_texture = soft; m.uv1_triplanar = true; m.uv1_scale = Vector3.ONE * .35; m.next_pass = Hero.prop_mat().next_pass; return m

# ---------- the floor and what lies on it ----------
static func button(r: float) -> ArrayMesh: # a thick rim, a dish inside it
	return glue([[cyl(r * .94, r, .10, 48), at_(0, .05, 0)], [cyl(r, r, .10, 48), at_(0, .15, 0)], [tube(r * .72, r, .12, 48), at_(0, .25, 0)], [tube(r * .74, r * .94, .06, 48), at_(0, .33, 0)], [tube(r * .52, r * .55, .02, 40), at_(0, .205, 0)]])
static func holes(r: float) -> ArrayMesh: return glue(range(4).map(func(i): return [cyl(r * .155, r * .155, .02, 20), at_(cos(PI / 4 + i * PI / 2) * r * .29, .201, sin(PI / 4 + i * PI / 2) * r * .29)]))
static func thread(r: float) -> ArrayMesh:
	var L := []; for s in [1.0, -1.0]: for i in 3: L.append([cyl(r * .042, r * .042, r * .84, 8), Transform3D(Basis(Vector3.UP, PI / 4 * s) * Basis(Vector3.BACK, PI / 2), Vector3((i - 1) * r * .055, .24 + float(s > 0) * .05, (i - 1) * -r * .055 * s))])
	return glue(L)
func lay_button(p: Vector3, r: float, tilt := Basis()) -> Node3D:
	var o := Node3D.new(); o.transform = Transform3D(tilt, p); add_child(o); for q in [[button(r), bone], [holes(r), black], [thread(r), string]]: var m := MeshInstance3D.new(); m.mesh = q[0]; m.material_override = q[1]; o.add_child(m)
	return o
static func mesh_of(n: String, dir_ := "prop") -> Mesh: var o: Node = load("res://%s/%s.glb" % [dir_, n]).instantiate(); var m: Mesh = Hero.all_meshes(o)[0].mesh; o.free(); return m
func _ready() -> void:
	var rng := RandomNumberGenerator.new(); rng.seed = 21; var mid := Vector3.ZERO; for H in halls: mid += H.c / halls.size()
	var pl := PlaneMesh.new(); pl.size = Vector2.ONE * 520; put(pl, at_(mid.x, .2, mid.z), tiles, false)
	var pins := []; var heads := [[], [], [], []]; var rails := []; var HC := [Color(1, .25, .18), Color(.2, .55, 1), Color(1, .72, .2), Color(.2, .85, .5)]
	var pin := func(p: Vector3) -> void: var lean := Basis(Vector3(rng.randf_range(-1, 1), 0, rng.randf_range(-1, 1)).normalized(), rng.randf_range(0, .1)); pins.append(Transform3D(lean, p)); heads[rng.randi() % 4].append(Transform3D(lean, p + lean * Vector3(0, 1.75, 0)))
	var line := func(a: Vector3, b: Vector3) -> void: # a thread that hangs a little
		for y in [1.35, .75]:
			var q := a
			for i in 5:
				var u := (i + 1) / 5.0; var n := b if i == 4 else a.lerp(b, u) - Vector3(0, sin(u * PI) * .22, 0); var d := n - q
				rails.append(Transform3D(Basis(Quaternion(Vector3.UP, d.normalized())) * Basis.from_scale(Vector3(1, d.length(), 1)), (q + n) / 2 + Vector3(0, y, 0))); q = n
	for k in halls.size():
		var H: Dictionary = halls[k]; var c: Vector3 = H.c; var r: float = H.r; H.floor = tiles; var up := c + Vector3(0, .2, 0); var gaps := []
		for L in links: if k in [L.a, L.b]: gaps.append(dir(k, L.b if L.a == k else L.a))
		var free := func(a: float, m: float) -> bool: return gaps.all(func(g): return absf(angle_difference(a, g)) > m)
		var R := r + .7; var gapm := (WIDE + .2) / R; var A := []; var n := int(R * TAU / 3.0); for i in n: var a := TAU * i / n; if free.call(a, gapm + .02): A.append(a)
		for g in gaps: for s in [-1, 1]: A.append(wrapf(g + s * gapm, 0, TAU))
		A.sort(); for i in A.size(): var a: float = A[i]; var b: float = A[(i + 1) % A.size()]; pin.call(ring_pos(up, R, a)); var half := a + wrapf(b - a, 0, TAU) / 2; if free.call(half, gapm * .8): line.call(ring_pos(up, R, a), ring_pos(up, R, b))
		lamps(k, r, c); Story.land(self, k, free)
		for i in 40: # loaves to hide behind
			if loaves.filter(func(q): return q.h == k).size() >= 3: break
			var p := ring_pos(up, r * rng.randf_range(.45, .8), rng.randf() * TAU); if clear_(p, k, 3.6): loaf(p, rng.randf_range(1.5, 2.0), rng.randf_range(-.8, .8), k)
		for i in 60:
			if buttons.filter(func(q): return q.h == k).size() >= 4 + int(k == halls.size() - 1): break
			var p := ring_pos(up, r * rng.randf_range(.25, .85), rng.randf() * TAU); if clear_(p, k, 3.0): var br := rng.randf_range(.95, 1.2); buttons.append({h = k, p = p, n = lay_button(p, br), r = br, v = Vector3.ZERO, w = 0.0, hit = {}, run = 0})
	for L in links: path(L, pin, line)
	many(glue([[cyl(.035, .05, 1.75, 8), at_(0, .87, 0)]]), pins, plain(Color(.75, .74, .72), .25)); var hm := SphereMesh.new(); hm.radius = .2; hm.height = .4; hm.radial_segments = 16; hm.rings = 8; for i in 4: many(hm, heads[i], Decor.glow_mat(HC[i], .55))
	many(cyl(.04, .04, 1.0, 6), rails, plain(Color(.85, .16, .14), .9), false)
	outside(rng); foot = {n = shoe(LONG), s = "away", t = 7.0, p = Vector3(0, .2, 0), a = 0.0, y = 26.0, b = {}}; foot.n.visible = false; Things.lamp(foot.n, Vector3(0, -1.2, 1.2), Color(1, .72, .4), 3.0, 9); here = 0
func clear_(p: Vector3, k: int, m: float) -> bool: return super(p, k, m) and buttons.all(func(q): return q.p.distance_to(p) >= m)
func loaf(p: Vector3, size: float, turn: float, k: int) -> void:
	var m := put(mesh_of("bread"), Transform3D(Basis(Vector3.UP, turn).scaled(Vector3.ONE * size), p - Vector3(0, .12, 0)), bread_m); var b := {c = p, x = size * .72, z = size * .72, a = turn}; blocks_.append(b); loaves.append({h = k, p = p, n = m, b = b, r = size})
func path(L: Dictionary, pin: Callable, line: Callable) -> void: # between two rows of pins
	var A: Dictionary = halls[L.a]; var B: Dictionary = halls[L.b]; var a := dir(L.a, L.b); var side := Vector3(-sin(a), 0, cos(a)) * (WIDE + .25); var p := ring_pos(A.c, A.r + 1.0, a) + Vector3(0, .2, 0); var q := ring_pos(B.c, B.r + 1.0, a + PI) + Vector3(0, .2, 0); var n := maxi(2, int(p.distance_to(q) / 3.2))
	for s in [-1.0, 1.0]: for i in n + 1: pin.call(p.lerp(q, i / float(n)) + side * s); if i: line.call(p.lerp(q, (i - 1) / float(n)) + side * s, p.lerp(q, i / float(n)) + side * s)
	gate(L, a)
func lamp(p: Vector3) -> Dictionary: # a match, stuck in the seam between two tiles
	var lean := Basis(Vector3(randf_range(-1, 1), 0, randf_range(-1, 1)).normalized(), randf_range(.03, .14)); put(box(.24, 2.5, .24), Transform3D(lean, p + lean * Vector3(0, 1.2, 0)), wood); put(box(.27, .5, .27), Transform3D(lean, p + lean * Vector3(0, 2.2, 0)), dark); var at := p + lean * Vector3(0, 2.45, 0); var s := SphereMesh.new(); s.radius = .26; s.height = .62; put(s, Transform3D(lean, at), dark)
	var l := OmniLight3D.new(); l.position = at + Vector3(0, .5, 0); l.light_color = Color(1, .70, .30); l.omni_range = 10.0; l.omni_attenuation = 1.2; l.light_energy = 3.0; l.light_volumetric_fog_energy = 1.2; l.light_size = .1; l.distance_fade_enabled = true; l.distance_fade_begin = 30; l.distance_fade_length = 8; add_child(l)
	var f := Fx.flame(.75); f.position = at + Vector3(0, .1, 0); add_child(f); return {p = p, on = true, light = l, fire = f, lock = 0.0, k = 1.25}
func outside(rng: RandomNumberGenerator) -> void: # beyond the thread the kitchen goes on
	var far := func(m: float) -> Vector3:
		for i in 60:
			var H: Dictionary = halls[rng.randi() % halls.size()]; var p := ring_pos(H.c, H.r + rng.randf_range(m + 1.2, m + 24), rng.randf() * TAU); p.y = .2
			if halls.all(func(q): return Vector2(q.c.x - p.x, q.c.z - p.z).length() > q.r + m + 1.0) and links.all(func(L): var a: Vector3 = halls[L.a].c; var b: Vector3 = halls[L.b].c; return Geometry2D.get_closest_point_to_segment(Vector2(p.x, p.z), Vector2(a.x, a.z), Vector2(b.x, b.z)).distance_to(Vector2(p.x, p.z)) > WIDE + m + 1.5): return p
		return Vector3(0, -50, 0)
	var B := []; var N := []; var few: bool = G.touch
	for i in (9 if few else 16): var s := rng.randf_range(3.2, 6.5); B.append(Transform3D(Basis(Vector3.UP, rng.randf_range(-.9, .9)) * Basis(Vector3.RIGHT, rng.randf_range(-.25, .25)).scaled(Vector3.ONE * s), far.call(s) - Vector3(0, s * .1, 0)))
	for i in (5 if few else 9): var s := rng.randf_range(1.8, 3.0); N.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * s), far.call(s)))
	for q in B: put(mesh_of("bread"), q, bread_m)
	for q in N: put(mesh_of("nut"), q, Hero.paint_mat("nut", 0.0)) # one by one: each may get coarser when far away
	for i in (7 if few else 14): var s := rng.randf_range(1.6, 4.4); lay_button(far.call(s), s)
	var M := []; var T := []; for i in 14: var p: Vector3 = far.call(3.0); var t := Basis(Vector3.UP, rng.randf() * TAU) * Basis(Vector3.BACK, PI / 2); M.append(Transform3D(t, p + Vector3(0, .15, 0))); T.append(Transform3D(t, p + Vector3(0, .15, 0) + t * Vector3(0, 3.1, 0)))
	many(box(.3, 6.0, .3), M, wood); many(cyl(.26, .2, .8, 10), T, plain(Color(.5, .08, .05), .7))
	var C := []; for i in (120 if few else 320): var H: Dictionary = halls[i % halls.size()]; var p := ring_pos(H.c, H.r * rng.randf_range(.2, 2.0), rng.randf() * TAU); p.y = .2; C.append(Transform3D(Basis(Vector3(rng.randf(), rng.randf(), .1).normalized(), rng.randf() * TAU).scaled(Vector3.ONE * (rng.randf_range(.06, .24) if i % 7 else rng.randf_range(.35, .6))), p))
	many(rock(3), C, crumb_m, not few)
	for i in 6: var p: Vector3 = far.call(7.0); put(cyl(3.4, 4.2, 70, 24), at_(p.x, 35, p.z), dark); put(glue([[cyl(5.0, 5.0, 2.0, 24), at_(0, 6, 0)], [cyl(5.6, 4.4, 3.0, 24), at_(0, 1.5, 0)], [cyl(4.6, 3.6, 5.0, 24), at_(0, 11, 0)]]), at_(p.x, .2, p.z), dark) # legs of the table
	var c: Vector3 = far.call(8.0); var cup := put(mesh_of("cup"), Transform3D(Basis(Vector3.UP, .6).scaled(Vector3.ONE * 10), c), Hero.paint_mat("cup", 0.0)); cup.layers = 1

# ---------- the foot ----------
func shoe(s: float) -> Node3D:
	var o := Node3D.new(); add_child(o); var t := Node3D.new(); t.scale = Vector3.ONE * s; o.add_child(t); var m: Node3D = load("res://foe/step.glb").instantiate(); t.add_child(m); var i: MeshInstance3D = Hero.all_meshes(m)[0]; i.material_override = leather(); leg_(t, i); return o
static func leather() -> StandardMaterial3D: var S := StandardMaterial3D.new(); S.albedo_texture = load("res://foe/m-step.webp"); S.roughness = .62; S.metallic_specular = .35; S.rim_enabled = true; S.rim = .25; return S
static func leg_(t: Node3D, i: MeshInstance3D) -> void: # the trousers go on, up into the dark
	var g := MeshInstance3D.new(); g.mesh = cyl(.215, .30, 4.0, 20); g.position = Vector3(0, 3.2, i.mesh.get_aabb().position.z + .30); var c := StandardMaterial3D.new(); c.albedo_color = Color(.50, .54, .60); c.roughness = 1.0; g.material_override = c; g.layers = i.layers; t.add_child(g)
static func under_(p: Vector3, f: Vector3, a: float, s: float, m := 0.0) -> bool: # under a sole that lies at f?
	var v := Vector3(p.x - f.x, 0, p.z - f.z).rotated(Vector3.UP, -a) / s; m /= s; return Vector2(v.x / (.235 + m), (v.z - .2) / (.31 + m)).length() < 1 or Vector2(v.x / (.18 + m), (v.z + .3) / (.21 + m)).length() < 1 or absf(v.x) < .165 + m and absf(v.z + .05) < .25
func tick(dt: float) -> void: # called while you play
	var k := hall_of(G.hero.position); if k >= 0: here = k
	if G.freeze_t > 0: return
	step(dt); roll(dt)
	for q in crumbs.duplicate():
		q.t -= dt; for h in G.heroes: if not h.dead and q.t < 29.5 and h.position.distance_to(q.p) < 1.3: G.as_(h); h.heal(q.k); q.t = 0
		if q.t <= 0: q.n.queue_free(); crumbs.erase(q)
func tread(p: Vector3, a: float, t: float, s: float) -> void: other = {p = p, a = a, t = 0.0, m = t, s = s} # The Step will come down here
func step(dt: float) -> void:
	if other: other.t += dt; var u: float = other.t / other.m; tiles.set_shader_parameter("foot2", Vector4(other.p.x, other.p.z, other.a, other.s)); tiles.set_shader_parameter("dark2", Vector2(minf(1, u * 1.4) if u < 1 else 0.0, clampf(u * 1.6, 0, 1))); if u >= 1: other = {}
	var f := foot; f.t -= dt; var on: bool = G.fight and not G.foes.any(func(e): return e.k == "step" and not e.low); var dk := 0.0; var sure := 0.0
	match f.s:
		"away":
			f.n.visible = false; if f.t <= 0 and on: var L: Array = G.heroes.filter(func(h): return not h.dead); if L: f.who = L.pick_random(); f.s = "seek"; f.t = 2.5; f.p = f.who.position + Vector3.RIGHT.rotated(Vector3.UP, randf() * TAU) * 7; f.a = randf() * TAU; G.teach("foot", "Somebody is walking here", "The foot comes down where you stand. Lead them under it, then dash away.")
		"seek": # it follows you, faster than you would like
			f.n.visible = true; var h: Hero = f.who if is_instance_valid(f.who) else G.hero; var to: Vector3 = fit(h.position + h.vel * .3, .2, here) - f.p; to.y = 0; f.p += to * minf(1, dt * 3.4); if to.length() > 1: f.a = lerp_angle(f.a, atan2(to.x, to.z), dt * 1.2)
			var u: float = clampf(1 - f.t / 2.5, 0, 1); dk = .75 * u; sure = u * .55; f.y = lerpf(15, 3.5, sqrt(u)); if f.t <= 0: f.s = "set"; f.t = .62; Fx.sound("heavy", f.p, 0, .6)
		"set": dk = .9; sure = 1.0; f.y = 3.5 + 1.1 * sin(clampf(1 - f.t / .62, 0, 1) * PI * .5); if f.t <= 0: f.s = "fall"; f.t = .12
		"fall": dk = 1.0; sure = 1.0; f.y = 5.6 * maxf(0, f.t / .12); if f.t <= 0: f.s = "down"; f.t = 1.0; f.y = 0.0; stamp(f.p, f.a, LONG); f.b = {c = f.p, x = LONG * .19, z = LONG * .46, a = f.a}; blocks_.append(f.b)
		"down": dk = .7; sure = .9; f.n.scale.y = 1 - .07 * maxf(0, f.t - .7) / .3; if f.t <= 0: f.s = "up"; f.t = .8; blocks_.erase(f.b)
		"up": var u: float = 1 - f.t / .8; f.y = u * u * 24; dk = .7 * (1 - u); if f.t <= 0: f.s = "away"; f.t = often if often > 0 else randf_range(6.5, 9.5)
	var back: Vector3 = f.p - G.cam.position; back.y = 0; back = back.normalized() if back.length() > .1 else Vector3.FORWARD; var u_ := clampf(f.y / 3.5, 0, 1) # it hangs behind the place it is meant for, so that you see it, sole first
	f.n.transform = Transform3D(Basis(back.cross(Vector3.UP), -.5 * u_) * Basis(Vector3.UP, f.a) * Basis.from_scale(f.n.scale), f.p + Vector3(0, f.y, 0) + back * f.y * .95); tiles.set_shader_parameter("foot", Vector4(f.p.x, f.p.z, f.a, LONG)); tiles.set_shader_parameter("dark", Vector2(dk, 0.0 if f.s in ["down", "up"] else sure * sure))
	if f.n.visible: # it does not stand before your eyes
		var c: Vector3 = G.cam.position - f.p; var v: Vector3 = G.hero.position - f.p; c.y = 0; v.y = 0; var cn := c.normalized(); var hide: bool = v.dot(cn) < 1.5 and v.cross(cn).length() < 3.2 and f.y < 1.5; for i in Hero.all_meshes(f.n): i.transparency = move_toward(i.transparency, .62 if hide else 0.0, dt * 5)
func stamp(p: Vector3, a: float, s: float) -> void: # whoever is under it now
	Fx.sound("slam", p, 6, .55); Fx.sound("heavy", p, 4, .5); G.shake(.95); wave(p, WARM, 2.6); Fx.quake(p, 1.3); Wreck.push(p, 11, 1.4); Fx.ring(p, 6, Color(1, .8, .5), .5); var n := 0; var way := Vector3(sin(a), 0, cos(a))
	for i in 14: var q := p + Vector3(randf_range(-.24, .24), 0, randf_range(-.5, .5)).rotated(Vector3.UP, a) * s; Fx.sparks(q + Vector3(0, .2, 0), 5, Color(.85, .62, .36, .8), 5, .22, (q - p).normalized())
	G.each(func(): if under_(G.hero.position, p, a, s, -.1): G.by = "the foot"; G.hero.kick += way.cross(Vector3.UP) * signf(way.cross(Vector3.UP).dot(G.hero.position - p) + .01) * 11; G.hero.hurt(30, Vector3.INF))
	for e in G.foes.duplicate():
		if not is_instance_valid(e) or not e.live() or e.k == "step": continue
		if under_(e.position, p, a, s, e.r * .5): n += 1; Fx.text(e.position + Vector3(0, 1.4, 0), "Crushed", Color(1, .8, .4), 44); G.hit(e, 170 if e.big else 420, {kn = 0, po = 12, from = p})
		elif e.position.distance_to(p) < s * .8 and not e.big: e.kick += G.hero.flat(e.position - p) * 6
	if n >= 2: Fx.text(p + Vector3(0, 3.4, 0), "%d under one foot" % n, WARM, 64); G.gain(n * 2, p); G.slow(.3, .25); for i in mini(4, n): crumb(p + Vector3.RIGHT.rotated(Vector3.UP, a + PI / 2 * i) * 2.2)
	for q in loaves.duplicate(): if under_(q.p, p, a, s, q.r * .5): loaves.erase(q); blocks_.erase(q.b); q.n.queue_free(); Wreck.burst(q.p, "bread", 14); for i in 4: crumb(q.p + Vector3.RIGHT.rotated(Vector3.UP, i * PI / 2 + .4) * 1.5)
	for q in bells: if not q.rung and under_(q.p, p, a, s, .9): q.rung = true; crack(q)
func crumb(p: Vector3) -> void: # a bite, for somebody of your size
	if crumbs.size() > 14: return
	p = fit(p, .3, here); var m := put(rock(1 + randi() % 3), Transform3D(Basis(Vector3.UP, randf() * TAU).scaled(Vector3.ONE * .42), p + Vector3(0, .25, 0)), crumb_m); var t := m.create_tween().set_loops(); t.tween_property(m, "position:y", p.y + .5, .7).set_trans(Tween.TRANS_SINE); t.tween_property(m, "position:y", p.y + .25, .7).set_trans(Tween.TRANS_SINE); Things.lamp(m, Vector3(0, .8, 0), WARM, .8, 2.4); crumbs.append({p = p, n = m, t = 30.0, k = 5.0})

# ---------- buttons ----------
func strike(p: Vector3, rad: float) -> int: # what you strike flies
	var n := 0; for q in buttons:
		if q.h != here or q.v.length() > 5 or Vector2(q.p.x - p.x, q.p.z - p.z).length() > rad + q.r * .8: continue
		var d: Vector3 = G.hero.flat(q.p - G.hero.position); var best := .72; var to := Vector3.ZERO # towards somebody who stands that way
		for e in G.foes: if e.live(): var v: Vector3 = e.position - q.p; v.y = 0; if v.length() < 15 and v.normalized().dot(d) > best: best = v.normalized().dot(d); to = v.normalized()
		q.v = (to if to else d) * 19; q.w = 16.0 * (1 if randf() < .5 else -1); q.hit = {}; q.run = 0; q.who = G.hero; n += 1; Fx.sound("parry", q.p, 2, .7); Fx.glint(q.p + Vector3(0, .5, 0), 1.4, WARM); Fx.ring(q.p, 1.8, WARM, .3)
	if n: G.teach("button", "A button", "It flies where you strike it, bounces off the thread and goes for the next one.")
	return n
func fling(p: Vector3, a: Vector3) -> void: # the shoe hits them, and they come for you
	for q in buttons: if q.h == here and q.p.distance_to(p) < 9 and G.hero.flat(q.p - p).dot(a) > -.2: G.bolt(q.p + Vector3(0, .8, 0), G.hero.flat(G.hero.position - q.p) * 10, 13, WARM, .34, 2.2, "The Step"); q.v = G.hero.flat(q.p - p) * 9; q.w = 14.0; q.hit = {}; q.run = 0
func roll(dt: float) -> void:
	for q in buttons:
		if q.v.length() < .1: continue
		q.p += q.v * dt; q.v *= exp(-.62 * dt); q.w *= exp(-.5 * dt); if q.v.length() < 2.2: q.v = Vector3.ZERO
		var H: Dictionary = halls[q.h]; var o: Vector3 = q.p - H.c; o.y = 0; if o.length() > H.r - q.r: var m := o.normalized(); q.p = H.c + m * (H.r - q.r) + Vector3(0, .2, 0); if q.v.dot(m) > 0: q.v = q.v.bounce(m) * .94; q.hit = {}; Fx.sound("parry", q.p, -8, .9); Fx.sparks(q.p + Vector3(0, .3, 0), 10, WARM, 5, .12)
		for b in blocks_: var v := Vector3(q.p.x - b.c.x, 0, q.p.z - b.c.z); var far: float = maxf(b.x, b.z) * .9 + q.r; if v.length() < far and v.length() > .01 and q.v.dot(v) < 0: q.v = q.v.bounce(v.normalized()) * .9; Fx.sound("parry", q.p, -10, .8)
		q.n.position = q.p + Vector3(0, .16 * minf(1, q.v.length() / 6), 0); q.n.rotate_y(q.w * dt); if q.v.length() > 6: Fx.sparks(q.p + Vector3(0, .15, 0), 1, Color(1, .7, .3, .8), 1.2, .2)
		if q.v.length() < 5: continue
		for e in G.foes.duplicate():
			if not is_instance_valid(e) or not e.live() or q.hit.has(e.get_instance_id()) or e.y > 1.6 or Vector2(e.position.x - q.p.x, e.position.z - q.p.z).length() > q.r + e.r: continue
			q.hit[e.get_instance_id()] = 1; q.run += 1; G.as_(q.who if is_instance_valid(q.get("who")) else G.hero); Fx.sound("crit", q.p, -4, .8); Fx.flash(q.p + Vector3(0, .6, 0), 1.3, WARM, .14); G.hit(e, 34 + 7 * G.depth(), {kn = 380, po = 3.2, from = q.p - q.v * .1}); if q.run == 3: Fx.text(q.p + Vector3(0, 2.4, 0), "Three with one button", WARM, 52)
			var next: Foe = null; var bd := 9.0; for x in G.foes: if x.live() and not q.hit.has(x.get_instance_id()): var l: float = x.position.distance_to(q.p); if l < bd: bd = l; next = x
			if next: q.v = G.hero.flat(next.position - q.p) * q.v.length() * .97
			break

# ---------- three nuts ----------
func nuts(h: int) -> void:
	often = 2.2; foot.t = minf(foot.t, 2.0); var H: Dictionary = halls[h]; var a := randf() * TAU; for i in 3: var p := fit(ring_pos(H.c, H.r * .55, a + i * TAU / 3), 1.6, h); var m := Things.model(self, "nut", p - Vector3(0, .1, 0), randf() * TAU, 1.9, 0.0); var b := {c = p, x = 1.2, z = 1.4, a = m.rotation.y}; blocks_.append(b); bells.append({p = p, n = m, b = b, rung = false, l = Things.lamp(self, p + Vector3(0, 3.2, 0), WARM, 2.0, 5)})
func crack(q: Dictionary) -> void:
	Fx.sound("shatter", q.p, 4, .6); blocks_.erase(q.b); q.n.queue_free(); q.l.queue_free(); Wreck.burst(q.p, "nut", 12); G.gain(8, q.p); Fx.rise(q.p, WARM); Fx.text(q.p + Vector3(0, 2.6, 0), "Cracked", WARM, 56); for i in 2: crumb(q.p + Vector3(i * 2.4 - 1.2, 0, .6))
func hush() -> void:
	often = 0; for q in bells: if not q.rung: q.n.queue_free(); q.l.queue_free(); blocks_.erase(q.b)
	bells = []
	foot.t = maxf(foot.t, 4.0)
func gate(L: Dictionary, a: float) -> void: # a comb, stuck in the floor by its teeth
	var A: Dictionary = halls[L.a]; var P := [[box(6.4, .7, .3), at_(0, 2.5, 0)], [cyl(.16, .16, 6.4, 12), Transform3D(Basis(Vector3.BACK, PI / 2), Vector3(0, 2.9, 0))]]; for i in 17: P.append([cyl(.05, .14, 2.3, 8), at_((i - 8) * .375, 1.1, 0)])
	var m := StandardMaterial3D.new(); m.albedo_color = Color(.85, .38, .10); m.albedo_texture = noise; m.uv1_triplanar = true; m.uv1_scale = Vector3.ONE * .6; m.roughness = .16; m.emission_enabled = true; m.emission = Color(.5, .16, .02); m.emission_energy_multiplier = .35; m.next_pass = bone.next_pass
	L.gate = put(glue(P), Transform3D(Basis(Vector3.UP, -a + PI / 2), ring_pos(A.c, A.r + .75, a)), m)
