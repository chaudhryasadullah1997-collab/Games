class_name Street
# what the side realms are built of: stone with edges, scaffolds, windows, things that hang and move.
# Every stretch of The Flat Page is a place of its own; the light changes as you walk from one into the next
const PLACE := [0, 0, 0, 1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 5] # stretch of the map -> street, roofs, graves, vault, printer's, square
const AIR := [ # ambient, strength, sun, strength, the houses, the sky
	[Color(.52, .44, .66), .62, Color(1, .66, .40), 1.7, Color(.30, .15, .30, .50), Color(.95, .62, .50, .22)],
	[Color(.60, .46, .60), .66, Color(1, .60, .34), 1.9, Color(.42, .19, .26, .55), Color(1, .56, .40, .28)],
	[Color(.36, .52, .62), .66, Color(.66, .86, 1), 1.2, Color(.10, .22, .28, .62), Color(.42, .58, .66, .55)],
	[Color(.46, .38, .56), .50, Color(1, .62, .38), .55, Color(.36, .16, .24, .50), Color(1, .60, .42, .20)],
	[Color(.56, .50, .44), .60, Color(1, .74, .44), 1.4, Color(.30, .20, .17, .60), Color(.94, .74, .50, .40)],
	[Color(.54, .32, .42), .56, Color(1, .44, .34), 1.2, Color(.26, .06, .12, .55), Color(.86, .26, .22, .46)]]
const PROPS := [ # name, how tall. p: painted ones of our own
	[["crates_stacked", 1.5], ["barrel_small_stack", 1.4], ["pwheel", 1.2], ["bench", .9], ["table_long_decorated_A", 1.2], ["barrel_large", 1.2], ["pfountain", 2.6]],
	[["crates_stacked", 1.3], ["barrel_large", 1.1], ["box_A", .9], ["panchor", 1.4]],
	[["grave_A", 1.0], ["tree_dead_large", 5.4], ["gravestone", 1.3], ["shrine_candles", 1.5], ["crypt", 3.6], ["grave_B", 1.1], ["tree_dead_medium", 4.0], ["post_skull", 1.8], ["gravemarker_A", 1.2], ["pgargoyle", 2.0], ["fence_broken", 1.3], ["coffin", .9]],
	[["coffin_decorated", 1.0], ["candle_triple", .8], ["pgargoyle", 2.1], ["sword_shield", 1.6], ["paltar", 1.5], ["column", 3.2], ["plaque_candles", 1.6], ["pew", 1.1], ["ribcage", .8]],
	[["pdesk", 1.2], ["pshelf", 2.8], ["crates_stacked", 1.4], ["pdrafts", 1.4], ["prack", 1.9], ["shelf_B_large_decorated", 2.2], ["ptable", 1.1], ["pbook", .8], ["barrel_large", 1.2]],
	[["pbrazier", 1.4], ["paltar", 1.6], ["pcandles", 1.5], ["pbigbell", 2.4], ["pew", 1.1], ["candle_triple", .9], ["porgan", 4.4], ["pgargoyle", 2.2]]]

static func unit() -> BoxMesh: return Realm.box(1, 1, 1)
static func tint(c: Color, r: RandomNumberGenerator, by := .14) -> Color:
	var k := 1 + r.randf_range(-by, by); return Color(c.r * k, c.g * k, c.b * k)
static func bar(a: Vector3, b: Vector3, w: float) -> Transform3D: # a beam from a to b
	var d := b - a; var u := d.normalized(); var s := u.cross(Vector3.BACK).normalized(); return Transform3D(Basis(s * w, u * d.length(), s.cross(u) * w), (a + b) / 2)
static func many(R: Realm, mesh: Mesh, L: Array, mat: Material, shadow := true) -> void: # L: [where, colour] each
	if L.is_empty(): return
	var m := MultiMesh.new(); m.transform_format = MultiMesh.TRANSFORM_3D; m.use_colors = true; m.mesh = Lite.of(mesh, 1400 if Fx.root.touch else 4000); m.instance_count = L.size()
	for i in L.size(): m.set_instance_transform(i, L[i][0]); m.set_instance_color(i, L[i][1])
	var n := MultiMeshInstance3D.new(); n.multimesh = m; n.material_override = mat; R.add_child(n); if not shadow: n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
static func wood() -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.vertex_color_use_as_albedo = true; m.vertex_color_is_srgb = true; m.roughness = .85; return m
static func plain(c: Color, glow := 1.0) -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_color = c * glow; m.cull_mode = BaseMaterial3D.CULL_DISABLED; return m
static func shaded(R: Realm, sh: String, P := {}) -> ShaderMaterial:
	var m := Fx.mat(sh); m.set_shader_parameter("wav", R.noise); for k in P: m.set_shader_parameter(k, P[k])
	return m
static func hanging(w: float, h: float) -> ArrayMesh: # cloth or paper: UV.y grows downwards, the top stays where it is
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 6: for q in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]: var v: float = (i + q[1]) / 6.0; s.set_uv(Vector2(q[0], v)); s.set_normal(Vector3.BACK); s.add_vertex(Vector3((q[0] - .5) * w, -v * h, 0))
	return s.commit()

# ---- stone: a worn lip of lighter blocks on top, corner stones at the sides, dark in the middle ----
static func stone(R: SideRealm, page: bool, r: RandomNumberGenerator) -> void:
	var lip := []; var side := []; var under := []; var light := Color(1.25, .92, .72) if page else Color(1.3, 1.08, .78)
	for k in R.cells:
		if not R.hard(k): continue
		if not R.hard(k + Vector2i(0, 1)):
			var x := 0.0; while x < .99:
				var w := minf(r.randf_range(.3, .62), 1 - x); if 1 - x - w < .2: w = 1 - x
				var h := r.randf_range(.16, .3); lip.append([Transform3D(Basis().scaled(Vector3(w * .96, h, r.randf_range(.16, .3))), Vector3(k.x + x + w / 2, k.y + 1.015 - h / 2, .72)), tint(light, r)]); x += w
		for s in [-1, 1]: if not R.hard(k + Vector2i(s, 0)):
			for i in 2: var w: float = [.42, .26][i]; side.append([Transform3D(Basis().scaled(Vector3(w, .48, 3.3)), Vector3(k.x + .5 + s * (.53 - w / 2), k.y + .25 + i * .5, -.88)), tint(light.darkened(.25), r)])
		if k.y > 0 and not R.hard(k + Vector2i(0, -1)): # what has broken off below
			for i in 3: var h := r.randf_range(.3, 1.3); under.append([Transform3D(Basis().scaled(Vector3(r.randf_range(.25, .5), h, r.randf_range(.5, 1.0))), Vector3(k.x + (i + .5) / 3, k.y - h / 2 + .05, r.randf_range(-1.6, .2))), tint(light.darkened(.55), r)])
	var m := R.smat(Color(.62, .5, .5) if page else Color(.8, .82, .78), "block", .5, .5); many(R, unit(), lip, m); many(R, unit(), side, m); many(R, Realm.cyl(.0, .5, 1, 5), under, m)
	# the further from the air, the darker: the eye stays on the fight
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); var known := {}; var c := Color(.035, .02, .05) if page else Color(.005, .02, .025)
	var dark := func(x: int, y: int) -> float: # of a corner between four squares
		var id := Vector2i(x, y); if known.has(id): return known[id]
		var d := 9.0; for i in range(-4, 4): for j in range(-4, 4): var k := Vector2i(x + i, y + j); if k.y >= 0 and k.x >= 0 and k.x < R.wide and not R.hard(k): d = minf(d, Vector2(maxi(0, maxi(i, -i - 1)), maxi(0, maxi(j, -j - 1))).length())
		known[id] = smoothstep(-.6, 3.0, d) * .97; return known[id]
	for k in R.cells: if R.hard(k): for q in [[0, 0], [1, 1], [1, 0], [0, 0], [0, 1], [1, 1]]: s.set_color(Color(c, dark.call(k.x + q[0], k.y + q[1]))); s.add_vertex(Vector3(k.x + q[0], k.y + q[1], .71))
	var dm := plain(Color.WHITE); dm.vertex_color_use_as_albedo = true; dm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; dm.disable_fog = true; R.put(s.commit(), Transform3D(), dm, false)
	var fill := QuadMesh.new(); fill.size = Vector2(R.wide + 80, 8); var fm := plain(c); fm.disable_fog = true; if page: R.put(fill, Realm.at_(R.wide / 2.0, -4.0, .705), fm, false)

# ---- small rooms in the front of the stone: a barred window with somebody home, a skull with a candle, a drain ----
static func alcoves(R: SideRealm, r: RandomNumberGenerator) -> void:
	var a := Realm.arch(.5, .7); var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); for i in range(1, a.size() - 1): for q in [a[0], a[i], a[i + 1]]: s.set_uv(Vector2(q.x + .5, q.y / 1.6)); s.add_vertex(Vector3(q.x, q.y, 0))
	var hole := s.commit(); var ring := Realm.frame(.5, .7, .16, -.05, .16); var rim := R.smat(Color(.85, .62, .5), "block", .8, .7); var bars := []; var warm := plain(Color(1, .5, .16), 1.5); var black := plain(Color(.02, .012, .03)); var x := 4; var n := 0
	while x < R.wide - 4:
		var high := 0; for j in range(16, 2, -1): if R.hard(Vector2i(x, j - 1)): high = j; break
		var ok := false; for y in range(high, 2, -4): if range(-2, 3).all(func(i): return R.hard(Vector2i(x + i, y - 3)) and (y < high or not R.hard(Vector2i(x + i, y)))): ok = true; n += 1; alcove(R, x, y, n, bars, ring, hole, rim, warm, black)
		x += r.randi_range(7, 11) if ok else 1
	many(R, unit(), bars, wood())
static func alcove(R: SideRealm, x: int, y: int, n: int, bars: Array, ring: Mesh, hole: Mesh, rim: Material, warm: Material, black: Material) -> void:
	var p := Vector3(x + .5, y - 1.95, .73)
	R.put(ring, Transform3D(Basis(), p), rim); var kind := n % 3; if kind == 2 and not R.hard(Vector2i(x, y - 5)): kind = 0
	R.put(hole, Transform3D(Basis(), p), warm if kind == 0 else black, false)
	if kind == 0:
		for i in 3: bars.append([Transform3D(Basis().scaled(Vector3(.05, 1.5, .05)), p + Vector3((i - 1) * .26, .75, .06)), Color(.07, .05, .06)])
		bars.append([Transform3D(Basis().scaled(Vector3(1.0, .05, .05)), p + Vector3(0, .7, .07)), Color(.07, .05, .06)]); var l := Things.lamp(R, p + Vector3(0, .7, 1.1), Color(1, .5, .2), 1.6, 3.4); near_only(l)
	elif kind == 1:
		R.put(Decor.mesh("skull_candle"), Transform3D(Basis().scaled(Vector3.ONE * .62), p + Vector3(0, .05, .08)), Decor.mat(R, Color(.95, .8, .66), .3, .1, 3.0), false); var l := Things.lamp(R, p + Vector3(0, .9, .7), Color(1, .55, .25), 1.2, 2.4); near_only(l)
	else: # ink runs out of it
		var q := QuadMesh.new(); q.size = Vector2(.42, 2.6); R.put(q, Transform3D(Basis(), p + Vector3(0, -1.0, .05)), shaded(R, "pool", {tall = 2.6}), false); for i in 4: bars.append([Transform3D(Basis().scaled(Vector3(.05, .9, .05)), p + Vector3((i - 1.5) * .22, .75, .06)), Color(.07, .05, .06)])
static func near_only(l: Light3D) -> void: l.shadow_enabled = false; l.distance_fade_enabled = true; l.distance_fade_begin = 22; l.distance_fade_length = 5

# ---- planks on posts, with braces, and cloth below ----
static func scaffold(R: SideRealm, r: RandomNumberGenerator) -> void:
	var w := []; var iron := []; var cloth := []; var oak := Color(.50, .34, .23) if R.L.id == "page" else Color(.56, .44, .33); var back := Color(.36, .25, .21)
	for k in R.cells:
		if R.cells[k] != "=": continue
		for i in 2: w.append([Transform3D(Basis(Vector3.BACK, r.randf_range(-.02, .02)).scaled(Vector3(.48, .11, r.randf_range(2.3, 2.75))), Vector3(k.x + .25 + i * .5, k.y + .94, -.1 + r.randf_range(-.1, .1))), tint(oak * 1.45, r, .2)])
		if R.cells.get(k + Vector2i(-1, 0), "") == "=": continue
		var x1: int = k.x; while R.cells.get(Vector2i(x1, k.y), "") == "=": x1 += 1
		w.append([Transform3D(Basis().scaled(Vector3(x1 - k.x + .3, .18, .16)), Vector3((k.x + x1) / 2.0, k.y + .8, 1.0)), tint(oak, r)]); w.append([Transform3D(Basis().scaled(Vector3(x1 - k.x + .3, .18, .16)), Vector3((k.x + x1) / 2.0, k.y + .8, -1.1)), tint(back, r)])
		var steps := maxi(1, roundi((x1 - k.x) / 3.0)); var last := Vector3.INF; var foot_ := 0.0
		for i in steps + 1:
			var x := lerpf(k.x + .2, x1 - .2, float(i) / steps); var y := R.under(Vector3(x, k.y - .1, 0)).y; var top_ := Vector3(x, k.y + .9, -1.25)
			if y >= k.y - .2 or y < 1.5: # nothing to stand on: it hangs
				w.append([bar(top_, top_ + Vector3(0, 11, 0), .05), Color(.14, .10, .09)]); iron.append([Transform3D(Basis().scaled(Vector3(.3, .3, .3)), top_ + Vector3(0, .1, 0)), Color(.1, .08, .08)]); last = Vector3.INF; continue
			var foot := Vector3(x, y, -1.25); w.append([bar(foot, top_, .2), tint(back, r)])
			if last != Vector3.INF and k.y - y > 1.4: w.append([bar(last if i % 2 else Vector3(last.x, k.y + .6, -1.3), Vector3(x, k.y + .6, -1.3) if i % 2 else foot, .11), tint(back, r)])
			last = Vector3(x, y, -1.3); foot_ = y
		if x1 - k.x >= 3 and r.randf() < .8: cloth.append([Transform3D(Basis(), Vector3(k.x + r.randf_range(.8, x1 - k.x - .8), k.y + .78, .98)), [Color(.55, .07, .09), Color(.16, .22, .42), Color(.50, .30, .08)][r.randi() % 3]])
	many(R, unit(), w, wood()); many(R, unit(), iron, wood()); many(R, hanging(.85, 1.35), cloth, shaded(R, "cloth"), false)

# ---- ink in the pits ----
static func pools(R: SideRealm) -> void:
	var L := R.thorns.filter(func(t): return not t.timed).map(func(t): return t.p); L.sort_custom(func(a, b): return a.x < b.x); var i := 0
	while i < L.size():
		var j := i; while j + 1 < L.size() and L[j + 1].x - L[j].x < 1.2 and L[j + 1].y == L[j].y: j += 1
		var w: float = L[j].x - L[i].x + 1; var q := QuadMesh.new(); q.size = Vector2(w, .5); var c := Vector3((L[i].x + L[j].x) / 2, L[i].y + .25, .69); var m := shaded(R, "pool", {tall = .5}); R.put(q, Transform3D(Basis(), c), m, false)
		var t := PlaneMesh.new(); t.size = Vector2(w, 3.0); R.put(t, Realm.at_(c.x, L[i].y + .34, -.9), plain(Color(.09, .035, .16)), false); near_only(Things.lamp(R, c + Vector3(0, .8, .6), Color(.62, .3, 1), 1.5, minf(w, 5) + 1)); i = j + 1

# ---- the places ----
static func furnish(R: SideRealm, r: RandomNumberGenerator) -> void:
	var poles := []; var cloth := []; var paper := []; var ivy := []; var balls := []; var wire := []
	for s in R.segs.size():
		var x0: int = R.segs[s]; var x1: int = R.segs[s + 1] if s + 1 < R.segs.size() else R.wide; var kind: int = PLACE[s]
		if kind in [3, 5]: indoors(R, x0, x1, kind == 5, r)
		if kind == 2: for i in ceili((x1 - x0) / 9.0): mist(R, Vector3(x0 + i * 9 + 4, R.top_of(x0 + i * 9 + 4) + 1.0, [.9, -2.2][i % 2]), 14)
		var P: Array = PROPS[kind].duplicate(); var at := r.randi() % P.size(); var x := x0 + 1.5; var n := 0
		while x < x1 - 1:
			var y := R.top_of(int(x)); var flat := y > 0 and y == R.top_of(int(x) + 1) and y == R.top_of(int(x) - 1); if flat: for j in 3: if R.hard(Vector2i(int(x), y + j)): flat = false
			if not flat: x += 1; continue
			var q: Array = P[at % P.size()]; at += 1; n += 1; thing(R, q[0], q[1] * r.randf_range(.9, 1.1), Vector3(x, y, -2.0), r); x += r.randf_range(2.2, 4.2)
			if n % 3 == 0 and kind in [0, 2, 4] and not range(1, 6).any(func(j): return R.cells.has(Vector2i(int(x), y + j)) or R.cells.has(Vector2i(int(x) + 6, y + j))) and R.top_of(int(x) + 6) == y and x + 6 < x1: # a line between two poles
				var a := Vector3(x, y + 4.6, -1.7); var b := a + Vector3(6, .3, 0); for e in [a, b]: poles.append([bar(Vector3(e.x, y, -1.7), e + Vector3(0, .3, 0), .14), tint(Color(.36, .25, .21), r)])
				var prev := a; for i in range(1, 9):
					var f := i / 8.0; var c := a.lerp(b, f) - Vector3(0, sin(f * PI) * .8, 0); wire.append([bar(prev, c, .03), Color(.08, .06, .07)]); prev = c
					if i == 8: break
					if kind == 4: paper.append([Transform3D(Basis(Vector3.BACK, r.randf_range(-.06, .06)), c), tint(Color(1, .93, .8), r)])
					elif kind == 0: balls.append([Transform3D(Basis().scaled(Vector3.ONE * .2), c - Vector3(0, .12, 0)), Color(1, .55, .2) if i % 2 else Color(1, .34, .2)])
					elif i % 2: cloth.append([Transform3D(Basis(), c), Color(.12, .16, .2)])
		for k in R.cells: if k.x >= x0 and k.x < x1 and not R.cells.has(k + Vector2i(0, -1)) and r.randf() < (.55 if kind < 3 else .2): ivy.append([Transform3D(Basis(Vector3.UP, r.randf() * TAU).scaled(Vector3(1, -r.randf_range(.8, 1.9), 1)), Vector3(k.x + r.randf(), k.y + (.1 if R.hard(k) else .85), .62)), Color.WHITE])
	many(R, unit(), poles, wood()); many(R, unit(), wire, wood(), false); many(R, hanging(.7, 1.1), cloth, shaded(R, "cloth"), false); many(R, hanging(.62, .86), paper, shaded(R, "cloth", {tex = load("res://tex/pages.webp"), sheet = 1.0}), false)
	var bm := plain(Color.WHITE, 2.2); bm.vertex_color_use_as_albedo = true; var ball := SphereMesh.new(); ball.radial_segments = 8; ball.rings = 4; many(R, ball, balls, bm, false)
	var g := Fx.mat("grass"); g.set_shader_parameter("low", Color(.10, .16, .08)); g.set_shader_parameter("high", Color(.30, .34, .12)); many(R, Decor.reed(), ivy, g, false)
static func thing(R: SideRealm, n: String, tall: float, p: Vector3, r: RandomNumberGenerator) -> void:
	var own := n.begins_with("p") and ResourceLoader.exists("res://prop/%s.glb" % n.substr(1)); var id := n.substr(1) if own else n
	if own and not Decor.meshes.has(id): var o: Node = load("res://prop/%s.glb" % id).instantiate(); Decor.meshes[id] = Hero.all_meshes(o)[0].mesh; o.free()
	var m := Decor.mesh(id); var b := m.get_aabb(); var k := tall / b.size.y; p.y -= b.position.y * k; if n == "sword_shield": p += Vector3(0, 2.2, -.7)
	R.put(m, Transform3D(Basis(Vector3.UP, r.randf_range(-.35, .35)).scaled(Vector3.ONE * k), p), Hero.paint_mat(id, 2.2) if own else Decor.mat(R, Color(.82, .62, .56), .3, .15, 3.0))
	if id == "brazier": var f := Fx.flame(1.3); f.position = p + Vector3(0, tall * .9 + b.position.y * k, 0); R.add_child(f); near_only(Things.lamp(R, p + Vector3(0, tall + .6, 1), Color(1, .5, .2), 3.4, 7))
	elif id in ["shrine_candles", "plaque_candles", "candle_triple", "candles", "altar"]: near_only(Things.lamp(R, p + Vector3(0, tall + .2, .8), Color(1, .6, .3), 1.8, 4))
static func mist(R: Realm, p: Vector3, w: float) -> void: var q := QuadMesh.new(); q.size = Vector2(w, 3.4); R.put(q, Transform3D(Basis(), p), shaded(R, "ray", {kind = 1.0, col = Color(.55, .85, .95), gain = .34}), false)
# a wall behind you with tall windows: evening sky and long rays, or red glass
static func indoors(R: SideRealm, x0: int, x1: int, red: bool, r: RandomNumberGenerator) -> void:
	var n := maxi(1, roundi((x1 - x0) / 6.5)); var w := float(x1 - x0) / n; var z := -3.1; var base := 5.6
	var wall := Realm.wall_with_arch(w, 1.35, 3.0, base, .8, func(_x): return 16.0); var stone_ := R.smat(Color(.40, .30, .40) if not red else Color(.42, .24, .27), "block", .34, .2); var trim := R.smat(Color(.95, .68, .56) if not red else Color(.95, .55, .45), "block", .6, .7); var ring := Realm.frame(1.35, 3.0, .24, -.1, .22); var sill := Realm.box(3.4, .24, .6); var pier := Realm.glue([[Realm.box(1.0, 16, .7), Realm.at_(0, 8, 0)], [Realm.box(1.35, .5, 1.0), Realm.at_(0, 4.3, 0)], [Realm.box(1.3, .4, 1.0), Realm.at_(0, 9.6, 0)]])
	var iron := []; var ray := shaded(R, "ray", {col = Color(1, .56, .28) if not red else Color(1, .22, .14), gain = .42})
	for i in n + 1:
		R.put(pier, Realm.at_(x0 + i * w, 0, z + .3), stone_)
		if i % 2 == 0 and R.top_of(clampi(int(x0 + i * w), 1, R.wide - 2)) > 0: var p := Vector3(x0 + i * w, 6.6, z + .85); R.put(Decor.mesh("torch_mounted"), Transform3D(Basis(), p), Decor.mat(R, Color(.7, .55, .5), .4, .1, 3.0)); var f := Fx.flame(.9); f.position = p + Vector3(0, .55, .3); R.add_child(f); near_only(Things.lamp(R, p + Vector3(0, .8, 1.2), Color(1, .5, .2), 3.2, 7))
		if i == n: break
		var c := x0 + (i + .5) * w; R.put(wall, Realm.at_(c, 0, z), stone_); R.put(ring, Realm.at_(c, base, z), trim); R.put(sill, Realm.at_(c, base - .1, z + .2), trim)
		if red: var g := QuadMesh.new(); g.size = Vector2(2.8, 5.5); var gm := plain(Color(1, .82, .78), 1.25); gm.albedo_texture = load("res://tex/lib_glass.webp"); R.put(g, Realm.at_(c, base + 2.7, z - .3), gm, false)
		else: for j in 3: iron.append([Transform3D(Basis().scaled(Vector3(.09, 5.6, .09)), Vector3(c + (j - 1) * .7, base + 2.6, z - .2)), Color(.05, .035, .05)]); iron.append([Transform3D(Basis().scaled(Vector3(2.8, .09, .09)), Vector3(c, base + 1 + j * 1.3, z - .2)), Color(.05, .035, .05)])
		var q := QuadMesh.new(); q.size = Vector2(2.9, 9.5); R.put(q, Transform3D(Basis(Vector3.BACK, -.42), Vector3(c - 1.6, base + .2, z + 1.3)), ray, false)
	many(R, unit(), iron, wood(), false)

# ---- crows that sit about until you come ----
static func crows(R: SideRealm, r: RandomNumberGenerator) -> void:
	var body := Realm.glue([[Realm.cyl(.13, .02, .5, 6), Transform3D(Basis(Vector3.BACK, 1.25), Vector3(-.12, .28, 0))], [Realm.cyl(.1, .09, .18, 6), Realm.at_(.16, .38, 0)], [Realm.cyl(.045, .0, .16, 5), Transform3D(Basis(Vector3.BACK, -PI / 2), Vector3(.32, .4, 0))]]); var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); for v in [Vector3(.12, 0, 0), Vector3(-.2, 0, 0), Vector3(-.12, 0, .62)]: s.set_normal(Vector3.UP); s.add_vertex(v)
	var wing := s.commit(); var m := plain(Color(.035, .025, .05)); var x := 9
	while x < R.wide - 4:
		var y := R.top_of(x); if y > 0: for j in r.randi_range(1, 3):
			var n := MeshInstance3D.new(); n.mesh = body; n.material_override = m; n.position = Vector3(x + j * .8, R.under(Vector3(x + j * .8, 12, 0)).y, -.9 - j * .3); R.add_child(n); var W := []; for sd in [-1.0, 1.0]: var a := MeshInstance3D.new(); a.mesh = wing; a.material_override = m; a.position = Vector3(0, .34, 0); a.scale.z = sd; a.visible = false; n.add_child(a); W.append(a)
			n.rotation.y = 0.0 if r.randf() < .5 else PI; R.birds.append({n = n, w = W, t = -1.0, v = Vector3(r.randf_range(2.5, 5), r.randf_range(3.5, 5.5), r.randf_range(-1.6, -.3)), ph = r.randf() * 9})
		x += r.randi_range(9, 17)

static func tick(R: SideRealm, dt: float) -> void:
	var G := Fx.root; var h: Hero = G.lead(); if not is_instance_valid(h): return
	for b in R.birds.duplicate():
		if b.t < 0:
			b.n.rotation.z = -.5 if fmod(Time.get_ticks_msec() * .001 + b.ph, 3.0) < .3 else 0.0 # it pecks
			if absf(b.n.position.x - h.position.x) < 3.6 and absf(b.n.position.y - h.position.y) < 4: b.t = 0.0; b.v.x *= signf(b.n.position.x - h.position.x + .01); b.n.rotation = Vector3(0, 0.0 if b.v.x > 0 else PI, 0); for w in b.w: w.visible = true
			continue
		b.t += dt; b.n.position += b.v * dt * minf(1, b.t * 3 + .3); for i in 2: b.w[i].rotation.x = sin(b.t * 26) * .9 * (1 if i else -1)
		if b.t > 4: b.n.queue_free(); R.birds.erase(b)
	var s := 0; while s + 1 < R.segs.size() and h.position.x >= R.segs[s + 1]: s += 1
	var A: Array = AIR[PLACE[s]]; if not R.airs: R.airs = A.duplicate() # you begin in it
	var k := 1 - exp(-dt * 1.4); for i in A.size(): R.airs[i] = lerp(R.airs[i], A[i], k)
	var e: Environment = G.env.environment; var d: DirectionalLight3D = G.env.get_child(0); e.ambient_light_color = R.airs[0]; e.ambient_light_energy = R.airs[1]; d.light_color = R.airs[2]; d.light_energy = R.airs[3]; R.town.set_shader_parameter("air", R.airs[4]); R.sky_.set_shader_parameter("air", R.airs[5])
