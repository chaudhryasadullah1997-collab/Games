class_name Library extends Realm
# The Unread Library: the floor is paper. Strike a candle stand and fire runs over the pages, until it meets carpet or ink.
# Go through fire and your weapon burns for a while. A new page turns over where one is gone.
const S := .8 # how wide one square of the fire is
const HOT := Color(1, .50, .13); const INK := Color(.16, .10, .30)
const RUGS := [[.13, .17], [.36, .42], [.70, .755]] # rings of carpet, in parts of the hall
const STRIP := 1.75 # half the width of the carpets that cross
const N := 18 # bays round a hall
const WORDS := {FLAME = "I eat paper, and I die in water.", GHOST = "I still walk here, and I weigh nothing.", STORY = "I begin with once. I end when you close me.", NIGHT = "I come when you blow out the last candle.", WATER = "A whole town lies under me.", HEART = "You carry it, and it keeps time.", WORDS = "Small and black. She could not stop them."}
var here := 0; var bays: Array = []; var grid: Array = []; var flames: MultiMeshInstance3D; var wind := Vector3.ZERO; var who: Hero; var burnt := {}; var k_t := 0.0; var glows: Array = []; var cry := 0.0
var bells: Array = []; var word := ""; var told := 0.0; var tomes: Array = []; var leather: ShaderMaterial; var leaf: ShaderMaterial; var iron: StandardMaterial3D
static var G: Node3D:
	get: return Fx.root

func prepare() -> void:
	super(); stone = smat(Color(.60, .47, .46), "block", .24, .35); trim = smat(Color(.80, .62, .52), "block", .4, .85); dark = smat(Color(.34, .24, .27))
	iron = StandardMaterial3D.new(); iron.albedo_color = Color(.055, .045, .05); iron.metallic = .5; iron.roughness = .5; iron.rim_enabled = true; iron.rim = .35
	leather = ShaderMaterial.new(); leather.shader = load("res://sh/tome.gdshader"); leather.set_shader_parameter("wav", noise)
	leaf = ShaderMaterial.new(); leaf.shader = load("res://sh/leaf.gdshader"); leaf.set_shader_parameter("tex", load("res://tex/pages.webp"))

# ---------- books ----------
static var made := {}
static func tome() -> ArrayMesh: # one book in a box of 1: x across its thickness, the spine at -z. The shader knows which part is what
	if not made.has("tome"): made.tome = glue([[box(.09, 1, 1), at_(-.455, 0, 0)], [box(.09, 1, 1), at_(.455, 0, 0)], [box(.9, 1, .08), at_(0, 0, -.46)], [box(.82, .93, .90), at_(0, 0, .015)]])
	return made.tome
static func sheet(w: float, h: float, curl: float, n := 8) -> ArrayMesh: # a page, w across x, h along z
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(0)
	for i in n: for j in 2: for q in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]: var u: float = (i + q[0]) / float(n); var v: float = (j + q[1]) / 2.0; s.set_uv(Vector2(u, v)); s.add_vertex(Vector3((u - .5) * w, sin(u * PI) * curl, (v - .5) * h))
	s.generate_normals(); return s.commit()
static func quill_() -> ArrayMesh:
	if not made.has("quill"): made.quill = glue([[cyl(.012, .03, .9, 5), Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3())], [box(.15, .012, .5), at_(0, 0, .16)]])
	return made.quill
static func collar() -> ArrayMesh: # five pages round a neck of paper, wider at the back. z: where the head is
	if made.has("collar"): return made.collar
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1)
	for i in 5: var a := i * TAU / 5; for t in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]: var w: float = (t[0] - .5) * TAU / 5 * lerpf(1.0, 1.1, t[1]); var rr: float = lerpf(.46, .92, t[1]); s.set_uv(Vector2(t[0], 1 - t[1])); s.set_uv2(Vector2(i + 1, 0)); s.add_vertex(Vector3(sin(a + w) * rr, cos(a + w) * rr * .86, -(t[1] * 1.0 - .3) - .07 * (i % 2)))
	s.generate_normals(); made.collar = s.commit(); return made.collar
func books(o: Node3D, L: Array, shadow := false) -> void: # [[where, colour]]
	if L.is_empty(): return
	var m := MultiMesh.new(); m.transform_format = MultiMesh.TRANSFORM_3D; m.use_colors = true; m.mesh = tome(); m.instance_count = L.size(); for i in L.size(): m.set_instance_transform(i, L[i][0]); m.set_instance_color(i, L[i][1])
	var n := MultiMeshInstance3D.new(); n.multimesh = m; n.material_override = leather; if not shadow: n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	o.add_child(n)
static func dye(rng: RandomNumberGenerator) -> Color: return [Color(.30, .035, .035), Color(.05, .11, .09), Color(.06, .07, .16), Color(.22, .11, .04), Color(.16, .03, .10), Color(.34, .22, .10), Color(.09, .06, .05)][rng.randi() % 7] * rng.randf_range(.7, 1.3)
static func lying_(p: Vector3, size: Vector3, a: float) -> Transform3D: return Transform3D(Basis(Vector3.UP, a) * Basis(Vector3.BACK, PI / 2) * Basis.from_scale(size), p) # size: thick, long, deep
func stack(L: Array, p: Vector3, n: int, s: float, rng: RandomNumberGenerator) -> float: # n books on top of each other
	var y := p.y; for i in n: var t := s * rng.randf_range(.14, .30); L.append([lying_(Vector3(p.x + rng.randf_range(-.08, .08) * s, y + t / 2, p.z + rng.randf_range(-.08, .08) * s), Vector3(t, s * rng.randf_range(1.0, 1.25), s * rng.randf_range(.72, .9)), rng.randf_range(-.5, .5) + i * .2), dye(rng)]); y += t
	return y
func open_book(o: Node3D, at: Transform3D, w: float, pg := 0) -> void: # lies open, the size of a bed
	var n := Node3D.new(); n.transform = at; o.add_child(n)
	for s in 2:
		var m := MeshInstance3D.new(); m.mesh = sheet(w, w * 1.4, w * .13); m.material_override = leaf; m.set_instance_shader_parameter("page", float((pg + s) % 8)); m.position = Vector3((s - .5) * w, .16, 0); n.add_child(m)
	var c := MeshInstance3D.new(); c.mesh = glue([[box(w * 2.1, .1, w * 1.5), at_(0, .05, 0)], [box(w * 1.94, .16, w * 1.38), at_(0, .12, 0)]]); var cm := StandardMaterial3D.new(); cm.albedo_color = Color(.20, .12, .07); cm.roughness = .8; c.material_override = cm; n.add_child(c)

# ---------- the hall ----------
func ways_(k: int) -> Array: # where the carpets run: to the gates, and straight on
	var A := []; for L in links: if k in [L.a, L.b]: A.append(dir(k, L.b if L.a == k else L.a))
	for g in A.duplicate() + [A[0] + PI / 2]: for q in [g, g + PI]: if A.size() < 4 and A.all(func(x): return absf(angle_difference(x, q)) > .7): A.append(q)
	return A
func _ready() -> void:
	var rng := RandomNumberGenerator.new(); rng.seed = 33; var glass := StandardMaterial3D.new(); glass.albedo_color = Color(.02, .02, .03); glass.emission_enabled = true; glass.emission_texture = load("res://tex/lib_glass.webp"); glass.emission_energy_multiplier = 2.4; glass.cull_mode = BaseMaterial3D.CULL_DISABLED; glass.disable_fog = true
	for k in halls.size():
		var H: Dictionary = halls[k]; var c: Vector3 = H.c; var r: float = H.r; var up := c + Vector3(0, .2, 0); var gaps := []
		for L in links: if k in [L.a, L.b]: gaps.append(dir(k, L.b if L.a == k else L.a))
		var free := func(a: float, m: float) -> bool: return gaps.all(func(g): return absf(angle_difference(a, g)) > m)
		grid.append(board(k)); H.floor = floor_mesh(c, r)
		put(tube(r - .02, r + 1.0, .34, 96), at_(c.x, c.y + .1, c.z), trim); put(cyl(r + 6.8, r + 6.8, .3, 72), at_(c.x, c.y - .35, c.z), dark, false); var under := cyl(r * .7, r + 6.6, 6.0, 48); under.cap_top = false; put(under, Transform3D(Basis(), c - Vector3(0, 3.4, 0)), dark, false)
		fence(up, r + .62, free); walls(k, c, r, gaps, glass, rng); lamps(k, r, c); Story.land(self, k, free)
		for i in 60: # books to hide behind
			if tomes.filter(func(q): return q.h == k).size() >= 3: break
			var p := ring_pos(up, r * rng.randf_range(.45, .85), rng.randf() * TAU); if clear_(p, k, 3.4): var L := []; var s := rng.randf_range(1.9, 2.4); stack(L, p - Vector3(0, .05, 0), 3 + rng.randi() % 3, s, rng); books(self, L, true); tomes.append({h = k, p = p}); blocks_.append({c = p, x = s * .46, z = s * .46, a = 0.0})
		var B := []; for i in 26: # towers of books beyond the fence
			var a := rng.randf() * TAU; if free.call(a, .32): var p := ring_pos(c, r + rng.randf_range(2.3, 3.7), a) - Vector3(0, .2, 0); var top := stack(B, p, 2 + rng.randi() % (9 if sin(a) < .1 else 3), rng.randf_range(1.5, 2.6), rng); if i % 4 == 0: open_book(self, Transform3D(Basis(Vector3.UP, rng.randf() * TAU), Vector3(p.x, top, p.z)), .85, i)
		books(self, B, true)
		for i in 5: var a := rng.randf() * TAU; if free.call(a, .4): open_book(self, Transform3D(Basis(Vector3.UP, -a - PI / 2 + rng.randf_range(-.4, .4)), ring_pos(up, r + 1.9, a) + Vector3(0, -.25, 0)), 1.35, i * 2)
		drift(c, r)
	for L in links: stairs(L); runner(L)
	var fm := MultiMesh.new(); fm.transform_format = MultiMesh.TRANSFORM_3D; fm.use_custom_data = true; var q := QuadMesh.new(); q.size = Vector2(1.5, 2.1); q.center_offset = Vector3(0, .92, 0); fm.mesh = q; fm.instance_count = 200; fm.visible_instance_count = 0; flames = MultiMeshInstance3D.new(); flames.multimesh = fm; var bm := ShaderMaterial.new(); bm.shader = load("res://sh/blaze.gdshader"); bm.set_shader_parameter("wav", noise); flames.material_override = bm; flames.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; flames.custom_aabb = AABB(Vector3.ONE * -400, Vector3.ONE * 800); add_child(flames)
	for i in 3: var l := OmniLight3D.new(); l.light_color = Color(1, .38, .08); l.omni_range = 8.5; l.light_energy = 0; add_child(l); glows.append(l)
	enter_(0)
func floor_mesh(c: Vector3, r: float) -> ShaderMaterial:
	var k := grid.size() - 1; var B: Dictionary = grid[k]; var m := ShaderMaterial.new(); m.shader = load("res://sh/pages.gdshader"); m.set_shader_parameter("tex", load("res://tex/pages.webp")); m.set_shader_parameter("wav", noise); m.set_shader_parameter("glass", load("res://tex/lib_glass.webp")); m.set_shader_parameter("mid", Vector4(c.x, c.z, r, r + 5.6)); m.set_shader_parameter("state", B.tex); m.set_shader_parameter("half_", B.n * S / 2); var A: Array = B.ways.duplicate(); while A.size() < 4: A.append(A[0])
	m.set_shader_parameter("ways", Vector4(A[0], A[1], A[2], A[3])); m.set_shader_parameter("pane", Vector3(2.0, 7.0, 1.6)); var d := cyl(r, r, .02, 96); put(d, Transform3D(Basis(), c + Vector3(0, .19, 0)), m, false); return m
func fence(up: Vector3, R: float, free: Callable) -> void:
	var gapm := (WIDE + .1) / R; var M := int(R * TAU / 2.6); var posts := []; var bars := []; var rails := []; var W := R * TAU / M
	for i in M:
		var a := TAU * i / M; var a2 := TAU * (i + 1) / M; if free.call(a, gapm): posts.append(Transform3D(Basis(Vector3.UP, -a), ring_pos(up, R, a)))
		if free.call(a, gapm) and free.call(a2, gapm) and free.call((a + a2) / 2, gapm): rails.append(Transform3D(Basis(Vector3.UP, -(a + a2) / 2 + PI / 2), ring_pos(up, R, (a + a2) / 2))); for j in 7: bars.append(Transform3D(Basis(), ring_pos(up, R, lerpf(a, a2, (j + .5) / 7))))
	var P := []; for i in 720: var a := TAU * i / 720; if not free.call(a, gapm + .006) and free.call(a, gapm - .004): P.append(a)
	var last_ := -9.0; for a in P: if absf(a - last_) > .05: posts.append(Transform3D(Basis(Vector3.UP, -a).scaled(Vector3(1.7, 1.5, 1.7)), ring_pos(up, R, a))); last_ = a
	many(glue([[box(.2, 1.35, .2), at_(0, .67, 0)], [box(.3, .1, .3), at_(0, 1.37, 0)], [cyl(.13, .0, .3, 4), at_(0, 1.55, 0)]]), posts, iron); many(glue([[cyl(.026, .026, 1.2, 5), at_(0, .6, 0)], [cyl(.06, .0, .2, 4), at_(0, 1.3, 0)]]), bars, iron, false); many(glue([[box(W, .06, .05), at_(0, 1.08, 0)], [box(W, .06, .05), at_(0, .86, 0)], [box(W, .07, .06), at_(0, .14, 0)]]), rails, iron, false)
# windows and bookcases in turn, behind an arcade
func walls(k: int, c: Vector3, r: float, gaps: Array, glass: Material, rng: RandomNumberGenerator) -> void:
	var W := r + 5.6; var bay := 2 * W * tan(PI / N); var w := 2.0; var h := 7.0; var base := 1.6; var high := 15.5; var all := []
	if not made.has("wall%d" % int(r * 10)): made["wall%d" % int(r * 10)] = [wall_with_arch(bay + .05, w, h, base, 1.0, func(_x): return high), glue([[frame(w, h, .24, -.5, .18), Transform3D()], [frame(w + .34, h, .14, 0, .32), Transform3D()]]), Clock.pane(w, h), pillar(11.0), glue([[frame(bay / 2 - .62, 6.4, .55, -.5, .35), Transform3D()], [frame(bay / 2 - .82, 6.4, .2, -.3, .15), Transform3D()], [box(bay, .5, 1.3), at_(0, high - 1.0, -.2)]]), wall_with_arch(bay + .05, bay / 2 - 1.0, 5.4, 0, .5, func(_x): return high), glue([[box(bay, high, .3), at_(0, high / 2, -1.5)]] + range(8).map(func(j): return [box(bay - 1.4, .12, 1.2), at_(0, .25 + j * 1.25, -.9)]) + [-1.0, 0.0, 1.0].map(func(s): return [box(.2, 10.4, 1.25), at_(s * (bay / 2 - 1.0), 5.1, -.9)]))]
	var P: Array = made["wall%d" % int(r * 10)]; var wood: ShaderMaterial = smat(Color(.42, .22, .13), "block", .3, .9)
	for i in N:
		var a := -PI / 2 + TAU * i / N; if gaps.any(func(g): return absf(angle_difference(a, g)) < PI / N + 2.4 / W): continue
		var o := Node3D.new(); o.transform = Transform3D(Basis(Vector3.UP, -a - PI / 2), ring_pos(c, W, a) - Vector3(0, .2, 0)); add_child(o); all.append({n = o, p = o.position, d = Vector3(cos(a), 0, sin(a))}); var add := func(m: Mesh, at: Transform3D, mat: Material, sh := false) -> MeshInstance3D: var q := put(m, at, mat, sh); q.reparent(o, false); return q
		add.call(P[3], at_(bay / 2, 0, .9), trim, true); if gaps.any(func(g): return absf(angle_difference(a - TAU / N, g)) < PI / N + 2.4 / W): add.call(P[3], at_(-bay / 2, 0, .9), trim)
		add.call(P[4], at_(0, 4.0, .9), trim)
		if i % 2 == 0:
			add.call(P[0], Transform3D(), stone); add.call(P[1], at_(0, base, 0), trim); add.call(P[2], at_(0, base, -.34), glass)
			if i % 4 == 0 or G.touch == false and i in [2, 16]: var l := SpotLight3D.new(); l.light_color = [Color(1, .62, .50), Color(1, .78, .50), Color(.82, .62, .95)][(i / 2) % 3]; l.light_energy = 5.0; l.spot_range = W + 9; l.spot_angle = 24; l.spot_attenuation = .35; l.light_specular = .1; l.light_volumetric_fog_energy = 2.6; o.add_child(l); l.look_at_from_position(o.to_global(Vector3(0, 9.5, -1.4)), c + Vector3(cos(a), 0, sin(a)) * r * .3)
		else:
			add.call(P[5], Transform3D(), stone); add.call(P[6], Transform3D(), wood); var L := []
			for j in 7:
				var x := -bay / 2 + 1.15; while x < bay / 2 - 1.2:
					var t := rng.randf_range(.10, .26); if rng.randf() < .06: x += rng.randf_range(.2, .7); continue
					if absf(x + t / 2) < .14 + t / 2: x += .1; continue
					var tall := rng.randf_range(.72, 1.04); var lean := rng.randf_range(-.02, .02) if rng.randf() < .9 else .16; L.append([Transform3D(Basis(Vector3.BACK, lean) * Basis(Vector3.UP, PI) * Basis.from_scale(Vector3(t, tall, .7)), Vector3(x + t / 2, .32 + j * 1.25 + tall / 2, -.72 + rng.randf_range(-.06, .06))), dye(rng)]); x += t + .012
			books(o, L); if i % 4 == 1: Things.lamp(o, Vector3(0, 5.0, 2.2), Color(1, .62, .3), 2.2, 6.5)
	bays.append(all)
func runner(L: Dictionary) -> void: # the carpet goes on over the stairs
	var A: Dictionary = halls[L.a]; var B: Dictionary = halls[L.b]; var a := dir(L.a, L.b); var p := ring_pos(A.c, A.r - .1, a) + Vector3(0, .245, 0); var q := ring_pos(B.c, B.r - .1, a + PI) + Vector3(0, .245, 0); var m := StandardMaterial3D.new(); m.albedo_color = Color(.30, .035, .04); m.albedo_texture = noise; m.uv1_triplanar = true; m.uv1_scale = Vector3.ONE * .8; m.roughness = 1.0; var g := m.duplicate(); g.albedo_color = Color(.75, .48, .18); g.roughness = .5
	var b := Basis(Vector3.UP, -a) * Basis(Vector3.BACK, atan2(q.y - p.y, Vector2(q.x - p.x, q.z - p.z).length())); var len := p.distance_to(q); put(box(len, .03, STRIP * 2), Transform3D(b, (p + q) / 2), m, false); for s in [-1.0, 1.0]: put(box(len, .034, .1), Transform3D(b, (p + q) / 2 + b.z * s * (STRIP - .16)), g, false)
func drift(c: Vector3, r: float) -> void: # loose pages in the air
	var m := MultiMesh.new(); m.transform_format = MultiMesh.TRANSFORM_3D; m.use_custom_data = true; m.mesh = sheet(.5, .7, .09, 5); m.instance_count = 16 if G.touch else 34; for i in m.instance_count: m.set_instance_transform(i, Transform3D(Basis(Vector3.UP, i * 1.7), ring_pos(c, r * (.35 + .75 * fmod(i * .618, 1.0)), i * 2.4) + Vector3(0, 1.0, 0))); m.set_instance_custom_data(i, Color(i % 8, fmod(i * .37, 1.0), 1.0, 0))
	var n := MultiMeshInstance3D.new(); n.multimesh = m; n.material_override = leaf; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.custom_aabb = AABB(c - Vector3(r + 8, 2, r + 8), Vector3(r * 2 + 16, 16, r * 2 + 16)); add_child(n)
func lamp(p: Vector3) -> Dictionary: # an iron stand with five candles
	var o := Node3D.new(); o.position = p; add_child(o); var L := [[cyl(.34, .1, .16, 10), at_(0, .08, 0)], [cyl(.045, .04, 1.7, 8), at_(0, .9, 0)], [tube(.30, .345, .05, 24), at_(0, 1.55, 0)]]; var C := [[cyl(.055, .05, .4, 8), at_(0, 1.95, 0)]]; for i in 4: var a := i * TAU / 4; L.append([box(.34, .035, .035), Transform3D(Basis(Vector3.UP, -a), Vector3(cos(a), 0, sin(a)) * .17 + Vector3(0, 1.55, 0))]); C.append([cyl(.05, .045, .3, 8), at_(cos(a) * .32, 1.72, sin(a) * .32)])
	var i1 := MeshInstance3D.new(); i1.mesh = glue(L); i1.material_override = iron; o.add_child(i1); var i2 := MeshInstance3D.new(); i2.mesh = glue(C); i2.material_override = Decor.glow_mat(Color(1, .80, .52), .25); o.add_child(i2)
	var l := OmniLight3D.new(); l.position.y = 2.4; l.light_color = Color(1, .62, .28); l.omni_range = 8.5; l.omni_attenuation = 1.2; l.light_energy = 2.8; l.light_volumetric_fog_energy = 1.2; l.distance_fade_enabled = true; l.distance_fade_begin = 32; l.distance_fade_length = 8; o.add_child(l); var f := Fx.flame(.62); f.position.y = 2.12; o.add_child(f); return {p = p, on = true, light = l, fire = f, lock = 0.0, k = 1.0, n = o, down = 0.0}

# ---------- fire ----------
func board(k: int) -> Dictionary: # squares over a hall: which are paper
	var H: Dictionary = halls[k]; var n := ceili(H.r * 2 / S) + 2; var A := ways_(k); var paper := PackedByteArray(); paper.resize(n * n); var px := PackedByteArray(); px.resize(n * n * 4)
	for z in n: for x in n:
		var v := Vector2(x + .5 - n / 2.0, z + .5 - n / 2.0) * S; var R: float = v.length() / H.r; var ok := R < .985 and RUGS.all(func(q): return R < q[0] - .008 or R > q[1] + .008)
		if ok and R > RUGS[0][0]: for a in A: var d := Vector2.from_angle(a); if v.dot(d) > 0 and absf(v.cross(d)) < STRIP + .1: ok = false
		paper[z * n + x] = int(ok)
	var im := Image.create_from_data(n, n, false, Image.FORMAT_RGBA8, px); return {n = n, c = H.c, ways = A, paper = paper, px = px, im = im, tex = ImageTexture.create_from_image(im), hot = {}, soon = {}, gone = {}, wet = {}, dirty = false}
func square(p: Vector3, k := -1) -> int:
	var B: Dictionary = grid[here if k < 0 else k]; var x := floori((p.x - B.c.x) / S + B.n / 2.0); var z := floori((p.z - B.c.z) / S + B.n / 2.0); return z * B.n + x if x >= 0 and z >= 0 and x < B.n and z < B.n else 0
func at(i: int) -> Vector3: var B: Dictionary = grid[here]; return Vector3((i % int(B.n) + .5 - B.n / 2.0) * S + B.c.x, .2 + B.c.y, (i / int(B.n) + .5 - B.n / 2.0) * S + B.c.z)
func burning(p: Vector3) -> bool: return grid[here].hot.has(square(p))
func inky(p: Vector3) -> bool: return grid[here].wet.has(square(p))
func round_(p: Vector3, rad: float) -> Array: # the squares near a place
	var L := []; var m := ceili(rad / S); for x in range(-m, m + 1): for z in range(-m, m + 1): var q := p + Vector3(x, 0, z) * S; if Vector2(x, z).length() * S <= rad: L.append(square(q))
	return L
func ignite(p: Vector3, rad := 1.0, by_: Hero = null) -> bool: # true: something caught fire
	var B: Dictionary = grid[here]; var n: int = B.hot.size(); if by_: who = by_
	for i in round_(p, rad): catch_(B, i)
	var ok: bool = B.hot.size() > n; if ok and cry <= 0: cry = .5; Fx.sound("flick", p, 6, .6); Fx.sound("shot", p, -4, .5); G.teach("pages", "Paper burns", "Fire runs over the pages. It stops at carpet and at ink. Dash through it and your weapon burns.")
	return ok
func catch_(B: Dictionary, i: int) -> void:
	B.soon.erase(i); if not B.paper[i] or B.hot.has(i) or B.gone.has(i) or B.wet.has(i): return
	B.hot[i] = randf_range(1.2, 1.7); var n: int = B.n
	for q in [[1, Vector3.RIGHT], [-1, Vector3.LEFT], [n, Vector3.BACK], [-n, Vector3.FORWARD]]: var j: int = i + q[0]; if B.paper[j] and not B.soon.has(j) and not B.hot.has(j) and not B.gone.has(j) and not B.wet.has(j): B.soon[j] = randf_range(.09, .24) * (1 - .6 * wind.dot(q[1]))
func spill(p: Vector3, rad: float, t := 15.0) -> void: # ink. no fire goes over it
	var B: Dictionary = grid[here]; for i in round_(p, rad): if i: B.wet[i] = t * randf_range(.8, 1.1); B.hot.erase(i); B.soon.erase(i)
	B.dirty = true
func quench() -> void: # the hall is won, or left
	var B: Dictionary = grid[here]; for i in B.hot: B.gone[i] = 4.0
	B.hot = {}; B.soon = {}; B.dirty = true
func run_(dt: float) -> void:
	var B: Dictionary = grid[here]; wind = wind.move_toward(Vector3.ZERO, dt * 1.6); cry -= dt
	if not B.hot and not B.soon and not B.gone and not B.wet and not B.dirty: flames.multimesh.visible_instance_count = 0; for l in glows: l.light_energy = 0
	else:
		for i in B.soon.keys(): B.soon[i] -= dt; if B.soon[i] <= 0: catch_(B, i)
		for i in B.hot.keys(): B.hot[i] -= dt; if B.hot[i] <= 0: B.hot.erase(i); B.gone[i] = randf_range(9.0, 11.0)
		for i in B.gone.keys(): B.gone[i] -= dt; if B.gone[i] <= 0: B.gone.erase(i); B.px[i * 4 + 1] = 0
		for i in B.wet.keys(): B.wet[i] -= dt; if B.wet[i] <= 0: B.wet.erase(i); B.px[i * 4 + 2] = 0
		for i in B.hot: var u: float = B.hot[i]; B.px[i * 4] = int(255 * minf(1, u * 2)); B.px[i * 4 + 1] = int(255 * clampf(1.6 - u, 0, 1))
		for i in B.gone: B.px[i * 4] = 0; B.px[i * 4 + 1] = int(255 * minf(1, B.gone[i]))
		for i in B.wet: B.px[i * 4] = 0; B.px[i * 4 + 2] = int(255 * minf(1, B.wet[i] * .5))
		B.im.set_data(B.n, B.n, false, Image.FORMAT_RGBA8, B.px); B.tex.update(B.im); B.dirty = false; var m := flames.multimesh; var j := 0; var K: Array = B.hot.keys(); var step_ := 1 + int(K.size() > 60) + int(K.size() > 220)
		for i in range(0, K.size(), step_): if j < 200: var u: float = B.hot[K[i]]; var h := fmod(K[i] * .618, 1.0); m.set_instance_transform(j, Transform3D(Basis.from_scale(Vector3.ONE * (.65 + h * .6 + .12 * step_) * minf(1, u * 2.2) * minf(1, (1.8 - u) * 3)), at(K[i]) + Vector3(h - .5, 0, fmod(h * 7, 1.0) - .5) * .6)); m.set_instance_custom_data(j, Color(h, 0, 0, 0)); j += 1
		m.visible_instance_count = j
		for i in 3:
			var l: OmniLight3D = glows[i]; if not K: l.light_energy *= .9; continue
			l.position = l.position.lerp(at(K[(K.size() - 1) * i / 2]) + Vector3(0, 1.6, 0), minf(1, dt * 9)); l.light_energy = lerpf(l.light_energy, 3.2 * minf(1, K.size() / 12.0) * randf_range(.85, 1.1), .3)
	if not B.hot and burnt: burnt = {}
	for h in G.heroes:
		if h.lit > 0: h.lit -= dt; if fmod(h.lit, .06) < dt: Fx.sparks(h.tip(), 2, HOT, 1.6, .16, Vector3.UP, 2)
		if h.dead: continue
		if h.dash_t > 0 and B.hot: for s in 3: if B.hot.has(square(h.position + h.dash_d * s * .5)): wind = h.dash_d; alight(h)
	k_t -= dt; if k_t > 0: return
	k_t = .34; G.each(func(): if G.hero.dash_t <= 0 and B.hot.has(square(G.hero.position)): G.by = "the fire"; G.hero.hurt(7, Vector3.INF); alight(G.hero))
	if who and is_instance_valid(who): G.as_(who)
	for e in G.foes.duplicate():
		if not is_instance_valid(e) or not e.live() or e.D.has("wet"): continue
		var on: bool = B.hot.has(square(e.position)); if on:
			e.burn_t = maxf(e.burn_t, 2.2); if not burnt.has(e.get_instance_id()): burnt[e.get_instance_id()] = 1; if burnt.size() in [4, 7, 10]: Fx.text(e.position + Vector3(0, 2.8, 0), "%d in one fire" % burnt.size(), HOT, 56); G.gain(burnt.size(), e.position)
			G.hit(e, (8 + 3 * G.depth()) * (1.8 if e.D.has("paper") else 1.0), {dot = 1, po = 0})
		if is_instance_valid(e) and e.live() and e.burn_t > 0 and e.D.has("paper") and randf() < .5: catch_(B, square(e.position)) # it runs, and takes the fire along
func alight(h: Hero) -> void:
	if h.lit <= 0: Fx.sound("dash", h.position, 0, .6); Fx.flash(h.tip(), 1.4, HOT, .2); Fx.text(h.position + Vector3(0, 2.4, 0), "Your weapon burns", HOT, 34)
	h.lit = 6.0
func strike(p: Vector3, rad: float) -> void: # whatever you strike, wherever
	var h: Hero = G.hero; if h.lit > 0: ignite(p, clampf(rad, .6, 1.5), h)
	if G.task.k != "lamps": for l in halls[here].lamps: if l.on and l.lock <= 0 and Vector2(l.p.x - p.x, l.p.z - p.z).length() < rad + .4: topple(l, h)
	for q in bells: if not q.rung and q.wait <= 0 and Vector2(q.p.x - p.x, q.p.z - p.z).length() < rad + 1.0: spell(q); break
	for e in G.foes: if e.k == "tale" and e.live(): e.flog(p, rad, h)
func topple(l: Dictionary, h: Hero) -> void: # a candle stand falls over, away from you
	var d: Vector3 = h.flat(l.p - h.position); set_lamp(l, false); l.lock = 8.0; l.down = 8.0; Fx.sound("shatter", l.p, -6, .7); var ax := d.cross(Vector3.UP).normalized(); var n: Node3D = l.n; var t := n.create_tween(); t.tween_method(func(u: float): n.basis = Basis(ax, -u), 0.0, 1.5, .28).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); wind = d
	G.later(.26, func(): var q: Vector3 = l.p + d * 1.8; Fx.sparks(q + Vector3(0, .2, 0), 16, HOT, 5, .16, d); if not ignite(q, 1.0, h): ignite(q, 2.4, h))
func tick(dt: float) -> void: # called while you play
	var k := hall_of(G.hero.position); if k >= 0 and k != here: quench(); enter_(k)
	var cam: Vector3 = G.cam.position; for i in bays.size(): for b in bays[i]: b.n.visible = (i == here or i == here + 1 and links[here].open) and (cam - b.p).dot(b.d) < -3.5
	if G.freeze_t > 0: return
	run_(dt); for l in halls[here].lamps: if l.down > 0: l.down -= dt; if l.down <= 0: l.n.create_tween().tween_property(l.n, "basis", Basis(), .5).set_trans(Tween.TRANS_BACK); l.lock = 1.0; if G.task.k not in ["lamps", "dark"]: set_lamp(l, true)
	if bells: ask(dt)
func enter_(k: int) -> void: here = k; flames.multimesh.visible_instance_count = 0

# ---------- the word ----------
func letters(h: int) -> void: # five open books, a letter over each. The riddle says in what order
	word = WORDS.keys().pick_random(); told = 0; var H: Dictionary = halls[h]; var a := randf() * TAU; var I := range(5); I.shuffle(); if I[0] == 0: I.reverse()
	for i in 5:
		var p := fit(ring_pos(H.c, H.r * .56, a + i * TAU / 5), 1.4, h); p.y = H.c.y + .2; var o := Node3D.new(); o.position = p; add_child(o); o.rotation.y = 0; var f := MeshInstance3D.new(); f.mesh = glue([[cyl(.5, .3, .25, 8), at_(0, .12, 0)], [cyl(.12, .1, 1.0, 8), at_(0, .7, 0)], [box(1.2, .1, .8), Transform3D(Basis(Vector3.RIGHT, .4), Vector3(0, 1.22, 0))]]); f.material_override = iron; o.add_child(f); open_book(o, Transform3D(Basis(Vector3.RIGHT, .4), Vector3(0, 1.28, 0)), .5, i)
		var t := Label3D.new(); t.text = word[I[i]]; t.font = Fx.font; t.font_size = 200; t.pixel_size = .0085; t.outline_size = 34; t.outline_modulate = Color(.12, .03, .01); t.modulate = Color(1, .82, .5); t.billboard = BaseMaterial3D.BILLBOARD_ENABLED; t.position.y = 2.7; o.add_child(t); var b := {c = p, x = .5, z = .5, a = 0.0}; blocks_.append(b); bells.append({p = p, n = o, t = t, b = b, i = I[i], rung = false, wait = 0.0, l = Things.lamp(o, Vector3(0, 2.0, .6), HOT, 1.6, 4)})
	G.hud.toast(WORDS[word], "Five letters. Strike them in the right order.")
func due() -> int: return bells.filter(func(q): return q.rung).size() # which letter comes next
func ask(dt: float) -> void:
	told += dt; for q in bells: q.wait -= dt; q.t.position.y = 2.7 + sin(told * 1.6 + q.i) * .1; var hint: bool = not q.rung and q.i == due() and told > 14; q.t.scale = Vector3.ONE * (1.0 + (.22 * maxf(0, sin(told * 5)) if hint else 0.0)); if not q.rung: q.t.modulate = Color(1, 1, .85) if hint else Color(1, .82, .5) # whoever does not find it, gets help
func spell(q: Dictionary) -> void:
	q.wait = .6; told = minf(told, 6.0)
	if q.i == due(): q.rung = true; q.t.modulate = Color(.55, 1, .8); q.l.light_color = Color(.45, 1, .75); Fx.sound("bell", q.p, 0, 1.0 + .18 * q.i); Fx.rise(q.p, Color(.5, 1, .8)); Fx.text(q.p + Vector3(0, 3.6, 0), word.left(due()), Color(.6, 1, .85), 64); return
	Fx.sound("shatter", q.p, 0, .6); G.shake(.3); Fx.text(q.p + Vector3(0, 3.6, 0), "Not yet", Color(1, .4, .3), 48); spill(q.p, 2.6); for x in bells: x.rung = false; x.l.light_color = HOT; x.t.modulate = Color(1, .82, .5)
	for i in 2: G.spawn("inkpot", here, fit(q.p + Vector3(i * 2.4 - 1.2, 0, 1.8), .5, here))
func hush() -> void:
	for q in bells: q.n.queue_free(); blocks_.erase(q.b)
	bells = []
