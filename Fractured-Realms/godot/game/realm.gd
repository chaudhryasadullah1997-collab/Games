class_name Realm extends Node3D
# The Drowned Cathedral: three round courts under the moon, half under water, stairs between them, ruins round about.
# Where you may walk is worked out here (discs and strips), no physics engine needed.
const WIDE := 4.2 # half the width of the stairs
const WATER := .13 # how high the water stands above the lowest floor
const WALL := PI * 1.15
var halls: Array = [] # {c, r, lamps, lit, goal, floor}
var links: Array = [] # {a, b, open, gate}
var plan := {}; var start := Vector3(0, 0, 3.4); var spots: Array = []; var blocks_: Array = [] # {c, x, z, a}: furniture you walk round
var look_ := "stone" # stone, forge, space or city
var lock := -1 # the hall the hero is shut in while there is a fight
var stone: ShaderMaterial; var trim: ShaderMaterial; var dark: ShaderMaterial; var noise: Texture2D; var rips := PackedVector4Array(); var rip_i := 0

static func ring_pos(c: Vector3, r: float, a: float) -> Vector3: return c + Vector3(cos(a) * r, 0, sin(a) * r)
# how high the floor lies at a place, water level is WATER
func ground(x: float, z: float) -> float:
	if plan.has("dry"): return .2
	var n := sin(x * .43 + 1.3) * cos(z * .39 - .6) + .55 * sin(x * .9 - z * .71 + 2.0) + .3 * sin(x * 1.9 + z * 1.3)
	return smoothstep(.15, .75, n) * .24

func smat(tint: Color, tex := "block", size := .26, smoothy := 0.0) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://sh/stone.gdshader"); m.set_shader_parameter("tex", load("res://tex/%s.webp" % tex)); m.set_shader_parameter("nrm", load("res://tex/%s_n.webp" % tex)); m.set_shader_parameter("tint", tint); m.set_shader_parameter("size", size); m.set_shader_parameter("smoothy", smoothy); m.set_shader_parameter("wav", noise); return m
func put(mesh: Mesh, at: Transform3D, mat: Material = null, shadow := true) -> MeshInstance3D:
	var i := MeshInstance3D.new(); i.mesh = mesh; i.transform = at; if mat: i.material_override = mat
	if not shadow: i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(i); return i
func many(mesh: Mesh, L: Array, mat: Material, shadow := true) -> void:
	if L.is_empty(): return
	var m := MultiMesh.new(); m.transform_format = MultiMesh.TRANSFORM_3D; m.mesh = mesh; m.instance_count = L.size()
	for i in L.size(): m.set_instance_transform(i, L[i])
	var n := MultiMeshInstance3D.new(); n.multimesh = m; n.material_override = mat; if not shadow: n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	add_child(n)

# simple solids glued into one mesh
# what is far away is not drawn, and what is small needs few corners
static func far_off(o: Node, reach: float, corners := 1.0) -> void: for m in Hero.all_meshes(o): m.visibility_range_end = reach; m.lod_bias = corners; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
static func glue(parts: Array) -> ArrayMesh:
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES)
	for p in parts: s.append_from(p[0], 0, p[1])
	return s.commit()
static func box(x: float, y: float, z: float) -> BoxMesh: var b := BoxMesh.new(); b.size = Vector3(x, y, z); return b
static func cyl(r0: float, r1: float, h: float, n := 16) -> CylinderMesh: var c := CylinderMesh.new(); c.bottom_radius = r0; c.top_radius = r1; c.height = h; c.radial_segments = n; c.rings = 1; return c
static func at_(x: float, y: float, z: float) -> Transform3D: return Transform3D(Basis(), Vector3(x, y, z))
static func tube(r0: float, r1: float, h: float, n := 96) -> ArrayMesh:
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1); var y := h / 2
	for i in n:
		var a := Vector2.from_angle(TAU * i / n); var b := Vector2.from_angle(TAU * (i + 1) / n)
		var q := func(p: Vector3, u: Vector3, v: Vector3, w: Vector3): for t in [p, u, v, p, v, w]: s.add_vertex(t)
		q.call(Vector3(a.x * r0, y, a.y * r0), Vector3(a.x * r1, y, a.y * r1), Vector3(b.x * r1, y, b.y * r1), Vector3(b.x * r0, y, b.y * r0))
		q.call(Vector3(a.x * r1, y, a.y * r1), Vector3(a.x * r1, -y, a.y * r1), Vector3(b.x * r1, -y, b.y * r1), Vector3(b.x * r1, y, b.y * r1))
	s.generate_normals(); return s.commit()

# a pointed arch: w half its width, h where the curve begins
static func arch(w: float, h: float, n := 9) -> PackedVector2Array:
	var L := PackedVector2Array([Vector2(-w, 0)]); var R := w * 2.0 # each side is an arc round the foot of the other
	for i in n + 1: var a := PI - PI / 3 * i / n; L.append(Vector2(w + cos(a) * R, h + sin(a) * R))
	for i in range(n - 1, -1, -1): var a := PI / 3 * i / n; L.append(Vector2(-w + cos(a) * R, h + sin(a) * R))
	L.append(Vector2(w, 0)); return L
static func quad4(s: SurfaceTool, p: Vector3, q: Vector3, r: Vector3, t: Vector3) -> void: for v in [p, q, r, p, r, t]: s.add_vertex(v)
# a moulding that follows an arch, d deep
static func frame(w: float, h: float, t: float, z0: float, z1: float) -> ArrayMesh:
	var a := arch(w, h); var b := arch(w + t, h); var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1)
	for i in a.size() - 1:
		var p := a[i]; var q := a[i + 1]; var u := b[i]; var v := b[i + 1]
		quad4(s, Vector3(p.x, p.y, z1), Vector3(u.x, u.y, z1), Vector3(v.x, v.y, z1), Vector3(q.x, q.y, z1)); quad4(s, Vector3(p.x, p.y, z0), Vector3(p.x, p.y, z1), Vector3(q.x, q.y, z1), Vector3(q.x, q.y, z0)); quad4(s, Vector3(u.x, u.y, z1), Vector3(u.x, u.y, z0), Vector3(v.x, v.y, z0), Vector3(v.x, v.y, z1))
	s.generate_normals(); return s.commit()
# a wall W wide with an arch cut out of it. top: how high it still stands, left to right; broken walls are ragged
static func wall_with_arch(W: float, w: float, h: float, base: float, thick: float, top: Callable) -> ArrayMesh:
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1); var N := 22; var hw := W / 2; var A := arch(w, h)
	var under := func(x: float) -> float: # the edge of the arch above x
		if absf(x) >= w: return 0.0
		return base + h + sqrt(maxf(0, 4 * w * w - pow(absf(x) + w, 2)))
	var X := []; for i in N + 1: X.append(-hw + W * i / N)
	X.append_array([-w, w, -w - .001, w + .001]); X.sort()
	for i in X.size() - 1:
		var a: float = X[i]; var b: float = X[i + 1]; if b - a < .0005: continue
		var m := (a + b) / 2; var ta: float = top.call(a); var tb: float = top.call(b); var ya := 0.0; var yb := 0.0
		if absf(m) < w: ya = under.call(clampf(a, -w + .001, w - .001)); yb = under.call(clampf(b, -w + .001, w - .001)); if base > 0: quad4(s, Vector3(a, 0, 0), Vector3(a, base, 0), Vector3(b, base, 0), Vector3(b, 0, 0)); quad4(s, Vector3(a, base, 0), Vector3(a, base, -thick), Vector3(b, base, -thick), Vector3(b, base, 0))
		if ta > ya + .05 or tb > yb + .05: quad4(s, Vector3(a, ya, 0), Vector3(a, maxf(ta, ya), 0), Vector3(b, maxf(tb, yb), 0), Vector3(b, yb, 0)); quad4(s, Vector3(a, maxf(ta, ya), 0), Vector3(a, maxf(ta, ya), -thick), Vector3(b, maxf(tb, yb), -thick), Vector3(b, maxf(tb, yb), 0))
	for x in [-hw, hw]: var t: float = top.call(x); quad4(s, Vector3(x, 0, 0), Vector3(x, t, 0), Vector3(x, t, -thick), Vector3(x, 0, -thick))
	s.generate_normals(); return s.commit()
# stone lacework of a big window: posts, small arches, a ring on top
static func tracery(w: float, h: float) -> ArrayMesh:
	var L := []; var sw := w / 3
	for i in 3: L.append([frame(sw - .07, h - .5, .09, -.09, .09), at_((i - 1) * sw * 2, 0, 0)])
	for y in [h + w * .72]: var t := TorusMesh.new(); t.inner_radius = w * .33; t.outer_radius = w * .33 + .13; t.rings = 20; t.ring_segments = 6; L.append([t, Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(0, y, 0))])
	for i in 4: var a := PI / 4 + i * PI / 2; var t := TorusMesh.new(); t.inner_radius = w * .115; t.outer_radius = w * .115 + .07; t.rings = 12; t.ring_segments = 5; L.append([t, Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(cos(a) * w * .17, h + w * .72 + sin(a) * w * .17, 0))])
	return glue(L)
static func pillar(h: float) -> ArrayMesh:
	var L := [[box(1.5, .5, 1.5), at_(0, .25, 0)], [cyl(.72, .6, .35), at_(0, .67, 0)], [cyl(.42, .42, h), at_(0, h / 2, 0)], [cyl(.45, .85, .7), at_(0, h - .35, 0)], [box(1.7, .35, 1.7), at_(0, h + .15, 0)]]
	for i in 4: var a := PI / 4 + i * PI / 2; L.append([cyl(.17, .17, h, 10), at_(cos(a) * .42, h / 2, sin(a) * .42)]); L.append([cyl(.26, .2, .22, 10), at_(cos(a) * .42, .95, sin(a) * .42)])
	return glue(L)
static func spire(h: float) -> ArrayMesh: return glue([[box(1.5, h, 1.5), at_(0, h / 2, 0)], [box(1.75, .25, 1.75), at_(0, h, 0)], [box(1.75, .2, 1.75), at_(0, h * .55, 0)], [cyl(1.0, .03, 4.2, 4), Transform3D(Basis(Vector3.UP, PI / 4), Vector3(0, h + 2.2, 0))], [cyl(.3, .02, 1.1, 4), at_(.62, h + .6, .62)], [cyl(.3, .02, 1.1, 4), at_(-.62, h + .6, .62)], [cyl(.3, .02, 1.1, 4), at_(.62, h + .6, -.62)], [cyl(.3, .02, 1.1, 4), at_(-.62, h + .6, -.62)]])
static func rock(seed_: int) -> ArrayMesh: # a broken block
	var r := RandomNumberGenerator.new(); r.seed = seed_; var b := box(1, .7, .8); var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1); var P := {}
	var F := b.surface_get_arrays(0); for i in F[Mesh.ARRAY_INDEX]:
		var v: Vector3 = F[Mesh.ARRAY_VERTEX][i]; if not P.has(v): P[v] = v * Vector3(r.randf_range(.55, 1.15), r.randf_range(.5, 1.1), r.randf_range(.55, 1.15))
		s.add_vertex(P[v])
	s.generate_normals(); return s.commit()

func prepare() -> void:
	var f := FastNoiseLite.new(); f.seed = 4; f.frequency = .012; f.fractal_octaves = 4; var t := NoiseTexture2D.new(); t.width = 512; t.height = 512; t.seamless = true; t.noise = f; t.generate_mipmaps = true; noise = t
	var T: Array = {forge = [Color(.62, .5, .46), Color(.5, .42, .4), Color(.4, .3, .28)], space = [Color(.42, .46, .62), Color(1.0, .78, .5), Color(.3, .32, .46)]}.get(look_, [Color(.92, 1, .97), Color(1.05, 1.1, 1.05), Color(.6, .72, .72)])
	stone = smat(T[0]); trim = smat(T[1], "block", .3, .75); dark = smat(T[2]); rips.resize(20)
func _init(l: Dictionary) -> void:
	plan = l; look_ = l.get("look", "stone"); prepare(); for h in l.halls: halls.append({c = h[0], r = h[1], n = h[2], lamps = [], lit = 0.0, goal = 0.0})
	for i in halls.size() - 1: links.append({a = i, b = i + 1, open = false, up = 0.0})

func _ready() -> void:
	var rng := RandomNumberGenerator.new(); rng.seed = 11 + hash(plan.get("id", "")) % 97; var colm := pillar(9.5); var stump := pillar(3.4); var w := 1.8; var h := 3.9; var bay := 5.4
	var f1 := frame(w, h, .3, -.75, .2); var f2 := frame(w + .42, h, .16, 0, .34); var lace := tracery(w, h); var post := glue([[box(.4, 1.0, .4), at_(0, .5, 0)], [box(.52, .14, .52), at_(0, 1.05, 0)], [cyl(.2, .02, .6, 4), at_(0, 1.4, 0)]]); var bal := frame(.17, .45, .06, -.08, .08)
	var rocks := [rock(1), rock(2), rock(3)]; var RK := [[], [], []]
	for k in halls.size():
		var H: Dictionary = halls[k]; var c: Vector3 = H.c; var r: float = H.r; H.floor = floor_mesh(c, r)
		# rim and drum
		if look_ != "city": put(glue([[tube(r - .05, r + 1.0, .3), at_(0, .12, 0)], [tube(r - .05, r + 1.15, .5), at_(0, -.3, 0)]]), Transform3D(Basis(), c), trim)
		if look_ in ["stone", "forge"]: put(cyl(r + .8, r + 1.0, 7.0, 64), Transform3D(Basis(), c - Vector3(0, 3.8, 0)), dark)
		var gaps := []
		for L in links:
			if L.a == k: gaps.append(dir(k, L.b))
			elif L.b == k: gaps.append(dir(k, L.a))
		var free := func(a: float, m: float) -> bool: return gaps.all(func(g): return absf(angle_difference(a, g)) > m)
		if look_ == "city": lamps(k, r, c); Decor.clutter(self, k, rng, free); continue
		# the low rail, broken here and there
		var posts := []; var bals := []; var rails := []; var R := r + .62; var N := int(R * TAU / 2.2); var gapm := (WIDE + .1) / R
		for i in N:
			var a := TAU * i / N; var a2 := TAU * (i + 1) / N
			if free.call(a, gapm): posts.append(Transform3D(Basis(Vector3.UP, -a).scaled(Vector3(1, rng.randf_range(.75, 1.05), 1)), ring_pos(c, R, a) + Vector3(0, .2, 0)))
			if free.call(a, gapm) and free.call(a2, gapm) and free.call((a + a2) / 2, gapm):
				if rng.randf() < .3: RK[i % 3].append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(.5, .8)), ring_pos(c, R + rng.randf_range(-.2, .3), (a + a2) / 2) + Vector3(0, .35, 0))); continue
				rails.append(Transform3D(Basis(Vector3.UP, -(a + a2) / 2 + PI / 2), ring_pos(c, R * cos((a2 - a) / 2), (a + a2) / 2) + Vector3(0, 1.08, 0)))
				for j in range(0, 5): var q := lerpf(a, a2, (j + .5) / 5.0); bals.append(Transform3D(Basis(Vector3.UP, -q + PI / 2), ring_pos(c, R, q) + Vector3(0, .25, 0)))
		for g in gaps: for s in [-1, 1]: posts.append(Transform3D(Basis(Vector3.UP, -g).scaled(Vector3(1.7, 1.6, 1.7)), ring_pos(c, R, g + s * (WIDE + .25) / R) + Vector3(0, .2, 0)))
		many(post, posts, trim); many(bal, bals, trim); many(box(R * TAU / N, .16, .34), rails, trim)
		if look_ == "space": lamps(k, r, c); Decor.clutter(self, k, rng, free); continue
		# ruined walls stand behind, on the far half; the near side stays open for the camera
		var M := int(ceil(WALL * (r + 4.4) / bay)); var W := bay / (2 * tan(WALL / M / 2)); var out := []; var inn := []; var used: Array = []; var frm := -PI / 2 - WALL / 2; var hang := []
		for i in M:
			var a := frm + WALL * (i + .5) / M; if not free.call(a, .28): continue
			var b := Basis(Vector3.UP, -a - PI / 2); var p := ring_pos(c, W, a) - Vector3(0, .6, 0); used.append(a); var kind := (i * 7 + k * 3) % 5; var f0 := rng.randf() * 9; var hi: float = [11.0, 8.6, 11.0, 6.4, 9.6][kind]; var slope: float = [0.0, 1.4, 0.0, -1.2, .5][kind]
			var top := func(x: float) -> float: return hi + slope * x + (absf(sin(x * 2.3 + f0)) * 1.1 + absf(sin(x * 5.1 + f0 * 2)) * .5 - .8 if slope != 0 else 0.0) if kind != 3 else maxf(1.6, hi + slope * x * 1.4 - 1.6 + absf(sin(x * 2.9 + f0)) * 1.0)
			put(wall_with_arch(bay + .05, w, h, 1.7, .8, top), Transform3D(b, p), stone); var o := Transform3D(b, p + Vector3(0, 1.7, 0))
			if kind != 3: out.append(o); if kind != 1: inn.append(Transform3D(b, o.origin - b.z * .45))
			if rng.randf() < .8: hang.append(Transform3D(b.scaled_local(Vector3(rng.randf_range(1.5, 2.6), rng.randf_range(1.6, 3.0), 1)), p + b.x * rng.randf_range(-1.2, 1.2) + b.z * .25 + Vector3(0, [9.0, 6.2, 8.0, 3.0, 7.0][kind] - 1.0, 0)))
		many(f1, out, trim); many(f2, out, trim); many(lace, inn, trim); var q := QuadMesh.new(); q.size = Vector2(1, 1); var ms := ShaderMaterial.new(); ms.shader = load("res://sh/moss.gdshader"); ms.set_shader_parameter("wav", noise); many(q, hang, ms, false)
		var cols: Array = []; for a in used: for s in [-.5, .5]: var g: float = a + s * WALL / M; if cols.all(func(t): return absf(angle_difference(t, g)) > .02): cols.append(g)
		var full := []; var half := []; var sp := []; for i in cols.size(): var tf := Transform3D(Basis(Vector3.UP, -cols[i]), ring_pos(c, W / cos(WALL / M / 2) - .35, cols[i]) - Vector3(0, .6, 0)); (sp if i % 4 == 2 else (half if i % 5 == 3 else full)).append(tf)
		many(colm, full, trim); many(stump, half, trim); many(spire(11.5), sp, stone)
		# praying statues between the walls and the court
		for i in used.size(): if i % 2 == 1: statue(ring_pos(c, W - 1.7, used[i] + WALL / M / 2 * .98), used[i], i / 2 + k)
		# fallen stones along the edge, and a few in the court
		for i in 34: var a := rng.randf_range(-.4, PI + .4) if i % 3 else rng.randf() * TAU; if free.call(a, .3): RK[i % 3].append(Transform3D(Basis.from_euler(Vector3(rng.randf_range(-.4, .4), rng.randf() * TAU, rng.randf_range(-.4, .4))).scaled(Vector3.ONE * rng.randf_range(.5, 1.5)), ring_pos(c, r + rng.randf_range(1.5, 3.4), a) + Vector3(0, rng.randf_range(-.9, -.2), 0)))
		for i in 9: var a := rng.randf() * TAU; if free.call(a, .3): RK[i % 3].append(Transform3D(Basis.from_euler(Vector3(rng.randf_range(-.3, .3), rng.randf() * TAU, 0)).scaled(Vector3.ONE * rng.randf_range(.4, .9)), ring_pos(c, r - .35, a) + Vector3(0, .1, 0)))
		if k != 1: var a := .75 if k == 0 else 2.4; for i in 3: put(cyl(.52, .52, 1.5, 14), Transform3D(Basis(Vector3.UP, -a + .5) * Basis(Vector3.BACK, PI / 2 + .1 * i), ring_pos(c, r + 1.9 + i * .25, a + i * .13) + Vector3(0, .1, 0)), trim) # a fallen column
		# lamps
		lamps(k, r, c); Decor.clutter(self, k, rng, free)
	for i in 3: many(rocks[i], RK[i], dark)
	for L in links: stairs(L)
	match look_:
		"space": Decor.space(self)
		"city": Decor.city(self)
		"forge": Decor.forge(self)
		_: sea()
	if look_ != "space": fogbank()
	if plan.get("id") == "window": rose()

func lamps(k: int, r: float, c: Vector3) -> void:
	var H: Dictionary = halls[k]; for i in int(H.n): var a: float = TAU * (i + .5) / H.n + .3; H.lamps.append(lamp(fit(ring_pos(c, r * (.76 if i % 2 else .5), a), 0, k)))
func floor_mat(mid: Vector4, hot := false) -> ShaderMaterial: # the newer floors
	var m := ShaderMaterial.new(); m.shader = load("res://sh/floor2.gdshader"); m.set_shader_parameter("kind", 3.0 if hot else {space = 1.0, city = 2.0, forge = 3.0}.get(look_, 1.0)); m.set_shader_parameter("wav", noise); m.set_shader_parameter("mid", mid); return m
func rose() -> void: # the window itself, with the moon behind it
	var q := QuadMesh.new(); q.size = Vector2(38, 38); var m := StandardMaterial3D.new(); m.albedo_texture = load("res://tex/rose.webp"); m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR; m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = Color(2.3, 2.3, 2.3); m.disable_fog = true; put(q, at_(0, 13, -halls[0].r - 9), m, false)
	for i in 5: var l := SpotLight3D.new(); l.position = Vector3((i - 2) * 4.5, 14, -halls[0].r - 7); l.light_color = [Color(.4, .8, .9), Color(.95, .5, .9), Color(1, .75, .35), Color(.45, .95, .6), Color(.6, .5, 1)][i]; l.light_energy = 14; l.spot_range = 40; l.spot_angle = 11; l.light_volumetric_fog_energy = 3; add_child(l); l.look_at(Vector3((i - 2) * 4.2, 0, 1 - absf(i - 2) * 2))
# the court: a grid that follows the ground and lies flat where water stands
func floor_mesh(c: Vector3, r: float) -> ShaderMaterial: # in patches, so that a phone counts only the lamps that are near
	var m: ShaderMaterial
	if look_ == "stone": m = ShaderMaterial.new(); m.shader = load("res://sh/ground.gdshader"); m.set_shader_parameter("tex", load("res://tex/floor.webp")); m.set_shader_parameter("nrm", load("res://tex/floor_n.webp")); m.set_shader_parameter("wav", noise)
	else: m = floor_mat(Vector4(c.x, c.z, r, dir(0, 1) if halls.size() > 1 else 0.0))
	var rings_ := int(r * 2.2) if not plan.has("dry") else 12; var seg := 120; var cut := [0, rings_ * 5 / 9, rings_]
	for z in 2: for w in 8:
		var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES)
		var v := func(i: int, j: int) -> void: var q := Vector2.from_angle(TAU * j / seg) * (r * i / rings_); var g := ground(c.x + q.x, c.z + q.y); s.set_color(Color(clampf((WATER - g) * 6.0 * .5 + .5, 0, 1), 0, 0)); s.set_normal(Vector3.UP); s.add_vertex(Vector3(q.x, maxf(g, WATER), q.y))
		for i in range(cut[z], cut[z + 1]): for j in range(w * 15, w * 15 + 15): for q in ([[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]] if i else [[0, 0], [1, 0], [1, 1]]): v.call(i + q[0], j + q[1])
		put(s.commit(), Transform3D(Basis(), c), m, false)
	return m
func sea() -> void: # black water far around, below the courts
	var p := PlaneMesh.new(); p.size = Vector2(560, 560); var m := StandardMaterial3D.new(); m.albedo_color = Color(.008, .03, .034); m.roughness = .1; m.normal_enabled = true; var t := NoiseTexture2D.new(); t.width = 512; t.height = 512; t.seamless = true; t.as_normal_map = true; t.bump_strength = 3; var f := FastNoiseLite.new(); f.frequency = .02; t.noise = f; m.normal_texture = t; m.normal_scale = .35; m.uv1_scale = Vector3(26, 26, 1); put(p, at_(0, -1.7, -90), m, false)
	var L := []; var S := []; var rng := RandomNumberGenerator.new(); rng.seed = 3 # broken towers out in the mist
	for i in 60: var a := rng.randf_range(PI * 1.02, TAU * .99); var d := rng.randf_range(62, 220); L.append(Transform3D(Basis(Vector3.UP, rng.randf() * 3).scaled(Vector3(rng.randf_range(2.5, 6), rng.randf_range(6, 22), rng.randf_range(2.5, 5))), Vector3(6 + cos(a) * d, 0, -48 + sin(a) * d)))
	for i in 9: var a := rng.randf_range(PI * 1.05, TAU * .97); S.append(Transform3D(Basis().scaled(Vector3(1.8, rng.randf_range(1.2, 2.1), 1.8)), Vector3(4 + cos(a) * 80, -2, -48 + sin(a) * 80)))
	var clear := func(t: Transform3D) -> bool: return halls.all(func(H): return Vector2(t.origin.x - H.c.x, t.origin.z - H.c.z).length() > H.r + 14)
	many(box(1, 1, 1), L.filter(clear), dark, false); many(spire(11.5), S.filter(clear), dark, false)
func fogbank() -> void:
	for H in halls: var f := FogVolume.new(); f.shape = RenderingServer.FOG_VOLUME_SHAPE_ELLIPSOID; f.size = Vector3(H.r * 3.4, 3.2, H.r * 3.4); f.position = H.c + Vector3(0, .1, 0); var m := FogMaterial.new(); m.density = .05; m.albedo = Color(.45, .8, .78); m.height_falloff = 1.2; m.edge_fade = .6; f.material = m; add_child(f)

func statue(p: Vector3, a: float, i: int) -> void:
	put(glue([[box(1.35, .3, 1.35), at_(0, .15, 0)], [box(1.05, 1.1, 1.05), at_(0, .8, 0)], [box(1.3, .22, 1.3), at_(0, 1.45, 0)]]), Transform3D(Basis(Vector3.UP, -a - PI / 2), p - Vector3(0, .5, 0)), trim)
	var o: Node3D = load("res://hero/%s.glb" % ["seamstress", "inkwright", "watcher"][i % 3]).instantiate(); add_child(o); o.scale = Vector3.ONE * 2.7; o.position = p + Vector3(0, 1.05, 0); o.rotation.y = -a - PI / 2; var ap: AnimationPlayer = o.find_children("*", "AnimationPlayer", true, false)[0]; ap.play("parry" if ap.has_animation("parry") else "idle"); ap.seek(.2, true); ap.pause(); far_off(o, 48, .04)
	var m := smat(Color(.95, 1.02, 1), "block", .3, 1.0); for q in o.find_children("*", "MeshInstance3D", true, false): q.material_override = m

func dir(a: int, b: int) -> float: var d: Vector3 = halls[b].c - halls[a].c; return atan2(d.z, d.x)
func stairs(L: Dictionary) -> void:
	if look_ == "city": gate(L, dir(L.a, L.b)); return
	var A: Dictionary = halls[L.a]; var B: Dictionary = halls[L.b]; var a := dir(L.a, L.b); var p := ring_pos(A.c, A.r + .4, a) + Vector3(0, .2, 0); var q := ring_pos(B.c, B.r + .4, a + PI) + Vector3(0, .2, 0); var n := 16; var d := (q - p) / n; var len := Vector2(d.x, d.z).length(); var b := Basis(Vector3.UP, -a); var S := []; var P := []
	for i in n: S.append(Transform3D(b, p + d * (i + .5) - Vector3(0, .3 - d.y * .5, 0)))
	many(box(len + .04, .6, WIDE * 2 + .5), S, stone); var full := Vector2(q.x - p.x, q.z - p.z).length(); var tilt := b * Basis(Vector3.BACK, atan2(q.y - p.y, full)); var mid := (p + q) / 2
	for s in [-1.0, 1.0]:
		var side: Vector3 = b.z * s * (WIDE + .42); put(box((q - p).length(), .18, .34), Transform3D(tilt, mid + side + Vector3(0, .95, 0)), trim); put(box((q - p).length(), .9, .5), Transform3D(tilt, mid + side - Vector3(0, .15, 0)), stone)
		for i in 13: P.append(Transform3D(b, p + (q - p) * (i + .5) / 13 + side + Vector3(0, .2, 0)))
	many(frame(.2, .42, .06, -.08, .08), P, trim)
	if look_ != "space": for i in 2: put(box(1.6, 12, 3.6), Transform3D(b, p + (q - p) * (.3 + .4 * i) - Vector3(0, 6.6, 0)), dark)
	gate(L, a)
func gate(L: Dictionary, a: float) -> void: # iron bars that fall when the hall is won
	var A: Dictionary = halls[L.a]
	var g := MeshInstance3D.new(); var G := []; for i in 15: G.append([cyl(.05, .05, 2.9, 6), at_((i - 7) * .42, 1.45, 0)]); G.append([cyl(.09, .0, .3, 4), at_((i - 7) * .42, 3.0, 0)])
	for y in [.5, 1.6, 2.6]: G.append([box(6.2, .1, .06), at_(0, y, 0)])
	g.mesh = glue(G); var m := StandardMaterial3D.new(); m.albedo_color = Color(.1, .075, .06); m.metallic = .5; m.roughness = .6; g.material_override = m; g.transform = Transform3D(Basis(Vector3.UP, -a + PI / 2), ring_pos(A.c, A.r + .75, a)); add_child(g); L.gate = g

# a hanging lantern on a crooked staff
func lamp(p: Vector3) -> Dictionary:
	if look_ != "stone": return Decor.lamp(self, p)
	var S := [[cyl(.5, .32, .3, 10), at_(0, .1, 0)], [cyl(.07, .055, 2.3, 8), at_(0, 1.3, 0)]]; var c := [Vector2(0, 2.4), Vector2(.05, 2.7), Vector2(.22, 2.86), Vector2(.42, 2.82), Vector2(.52, 2.64)]
	for i in 4: var a: Vector2 = c[i]; var b: Vector2 = c[i + 1]; S.append([cyl(.05, .045, a.distance_to(b) + .05, 7), Transform3D(Basis(Vector3.BACK, (b - a).angle() - PI / 2), Vector3((a.x + b.x) / 2, (a.y + b.y) / 2, 0))])
	S.append_array([[cyl(.2, .05, .16, 6), at_(.52, 2.46, 0)], [cyl(.19, .17, .06, 6), at_(.52, 1.98, 0)], [cyl(.012, .012, .12, 5), at_(.52, 2.58, 0)]]); for i in 6: var a := i * TAU / 6; S.append([cyl(.014, .014, .44, 4), at_(.52 + cos(a) * .165, 2.2, sin(a) * .165)])
	var turn := Basis(Vector3.UP, randf() * TAU); var o := put(glue(S), Transform3D(turn, p), null); var m := StandardMaterial3D.new(); m.albedo_color = Color(.13, .09, .06); m.roughness = .7; o.material_override = m; var at := p + turn * Vector3(.52, 2.2, 0)
	var l := OmniLight3D.new(); l.position = at + Vector3(0, .1, 0); l.light_color = Color(1, .55, .2); l.omni_range = 7.0; l.omni_attenuation = 1.3; l.light_energy = 3.0; l.light_volumetric_fog_energy = 1.4; l.light_size = .1; l.distance_fade_enabled = true; l.distance_fade_begin = 30; l.distance_fade_length = 8; add_child(l)
	var f := Fx.flame(.5); f.position = at - Vector3(0, .14, 0); add_child(f); return {p = p, on = true, light = l, fire = f, lock = 0.0}

func set_lamp(l: Dictionary, on: bool) -> void:
	if l.on == on: return
	l.on = on; l.fire.emitting = on; Fx.sound("flick" if on else "tick", l.p)

# circles on the water where something treads
func ripple(p: Vector3, k := 1.0) -> void:
	if ground(p.x, p.z) > WATER: return
	rips[rip_i] = Vector4(p.x, p.z, 0.0, k); rip_i = (rip_i + 1) % 20
func wet(p: Vector3) -> bool: return hall_of(p) >= 0 and ground(p.x, p.z) < WATER - .02
func _process(dt: float) -> void:
	for i in 20: if rips[i].w > 0: rips[i].z += dt; rips[i].w = 0.0 if rips[i].z > 1.4 else rips[i].w
	for H in halls:
		H.floor.set_shader_parameter("rip", rips); if H.lit != H.goal: H.lit = move_toward(H.lit, H.goal, dt * .55); H.floor.set_shader_parameter("lit", H.lit)
		for l in H.lamps: l.light.light_energy = lerpf(l.light.light_energy, (3.0 + H.lit * 1.6 + sin(Time.get_ticks_msec() * .011 + l.p.x * 9) * .25) * l.get("k", 1.0) if l.on else 0.0, 1 - exp(-dt * 6))
	for L in links: if L.open and L.up < 1: L.up = minf(1, L.up + dt * .8); L.gate.position.y = halls[L.a].c.y - 3.4 * L.up * L.up; if L.up == dt * .8: Fx.sound("heavy", L.gate.global_position)

func wave(p: Vector3, col: Color, k := 1.0) -> void:
	for i in 3: ripple(p + Vector3(randf_range(-.3, .3), 0, randf_range(-.3, .3)), minf(2, k * 1.2))
	for H in halls: if Vector2(p.x - H.c.x, p.z - H.c.z).length() < H.r + 1: H.floor.set_shader_parameter("wave_col", Vector3(col.r, col.g, col.b)); var t := create_tween(); t.tween_method(func(v): H.floor.set_shader_parameter("wave", Vector4(p.x, p.z, k, v)), 0.0, 1.2, 1.2)

# ---- where things may stand ----
# the nearest allowed place to p for something r thick. hall >= 0 keeps it inside that hall
func fit(p: Vector3, r: float, hall := -1) -> Vector3:
	if hall < 0: hall = lock
	var best := p; var bd := INF; var v := Vector2(p.x, p.z)
	for k in halls.size():
		if hall >= 0 and k != hall: continue
		var H: Dictionary = halls[k]; var c := Vector2(H.c.x, H.c.z); var R: float = H.r + .1 - r; var d := v.distance_to(c)
		var q := v if d <= R else c + (v - c) / d * R; var e := q.distance_to(v)
		if e < bd: bd = e; best = Vector3(q.x, H.c.y + ground(q.x, q.y), q.y)
	for L in links if hall < 0 else []:
		if not L.open: continue
		var a: Vector3 = halls[L.a].c; var b: Vector3 = halls[L.b].c; var A := Vector2(a.x, a.z); var u := (Vector2(b.x, b.z) - A); var n := u.length(); u /= n; var x := clampf((v - A).dot(u), halls[L.a].r - .8, n - halls[L.b].r + .8); var y := clampf((v - A).dot(u.orthogonal()), -WIDE + r * .6, WIDE - r * .6); var q := A + u * x + u.orthogonal() * y; var e := q.distance_to(v)
		if e < bd or (e == bd and bd > 0): bd = e; best = Vector3(q.x, .2 + lerpf(a.y, b.y, clampf((x - halls[L.a].r - .4) / (n - halls[L.a].r - halls[L.b].r - .8), 0, 1)), q.y)
	for l in halls[hall].lamps if hall >= 0 else halls.reduce(func(a, H): return a + H.lamps, []):
		var o := Vector2(best.x - l.p.x, best.z - l.p.z); var m: float = .35 + r
		if r > 0 and o.length() < m: o = o.normalized() * m if o.length() > .001 else Vector2(m, 0); best.x = l.p.x + o.x; best.z = l.p.z + o.y
	for b in blocks_ if r > 0 else []: # out of the side that is nearest
		if absf(best.x - b.c.x) > 6 or absf(best.z - b.c.z) > 6: continue
		var o: Vector3 = (best - b.c).rotated(Vector3.UP, -b.a); var ex: float = b.x + r - absf(o.x); var ez: float = b.z + r - absf(o.z); if ex <= 0 or ez <= 0: continue
		if ex < ez: o.x += ex * (1.0 if o.x > 0 else -1.0)
		else: o.z += ez * (1.0 if o.z > 0 else -1.0)
		var y := best.y; best = b.c + o.rotated(Vector3.UP, b.a); best.y = y
	return best
func under(p: Vector3) -> Vector3: return p
func blocks(p: Vector3, hall: int) -> bool: return fit(p, 0.0, hall).distance_to(p) > .8
func entered(k: int, p: Vector3) -> bool: return hall_of(p) == k and Vector2(p.x - halls[k].c.x, p.z - halls[k].c.z).length() < halls[k].r - 2.5
func tick(_dt: float) -> void: pass
func hall_of(p: Vector3) -> int:
	for k in halls.size(): if Vector2(p.x - halls[k].c.x, p.z - halls[k].c.z).length() < halls[k].r - .1: return k
	return -1
