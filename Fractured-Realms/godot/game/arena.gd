class_name Arena extends Realm
# The White Arena: a drawing that was never coloured in. You are the pen: where you run a line stays behind you.
# Close it to a ring and everybody inside is struck. Wolves bite through a line. A ring round a pane gives it its colour back.
const N := 14; const LOW := 3.0; const TIER := .62; const DEEP := 1.2; const TIERS := 5 # bays round a hall, the wall round the floor, the steps behind it
const LIFE := 5.4; const GOLD := Color(1, .62, .16); const INK := Color(.05, .045, .06); const RED := Color(1, .16, .12)
const DYE := [Color(.90, .11, .12), Color(.10, .42, .95), Color(1, .78, .10)]
var here := 0; var bays: Array = []; var panes: Array = []; var wells: Array = []; var bells: Array = []; var pens := {}; var line2: MeshInstance3D; var theirs := {}; var cloth: Array = []; var grain: Texture2D; var ink: StandardMaterial3D; var fought := false; var snap_t := 0.0
static var made := {}
static var G: Node3D:
	get: return Fx.root

func paper(c: Color, size := .11, lines := 1.0) -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://sh/paper.gdshader"); m.set_shader_parameter("grain", grain); m.set_shader_parameter("tint", Vector3(c.r, c.g, c.b)); m.set_shader_parameter("size", size); m.set_shader_parameter("ink", lines); return m
func prepare() -> void:
	super(); grain = load("res://tex/ink_grain.png"); stone = paper(Color(.78, .77, .74)); trim = paper(Color(.86, .85, .82), .2, .6); dark = paper(Color(.50, .50, .50)); ink = StandardMaterial3D.new(); ink.albedo_color = Color(.012, .010, .014); ink.roughness = .35
	for c in [Color(.62, .012, .015), Color(.012, .13, .56), Color(.84, .47, .008)]: cloth.append(paper(c, .5, .5))

# ---------- the hall ----------
func floor_mesh(c: Vector3, r: float) -> ShaderMaterial:
	var k := panes.size(); var A := []; var gaps := []; for L in links: if k in [L.a, L.b]: gaps.append(dir(k, L.b if L.a == k else L.a))
	var best := 0.0; var bd := -1.0
	for i in 30: # as far from the gates as they go
		var o := TAU / 6 * i / 30; var d := 9.0; for g in gaps: for j in 6: d = minf(d, absf(angle_difference(g, o + j * TAU / 6)))
		if d > bd: bd = d; best = o
	for i in 6: var a := best + i * TAU / 6; A.append({a = a, p = ring_pos(c, r * .765, a) + Vector3(0, .2, 0), hue = (i + k) % 3, fill = 0.0, goal = 0.0, call = .3})
	panes.append(A); var m := ShaderMaterial.new(); m.shader = load("res://sh/inkfloor.gdshader"); m.set_shader_parameter("grain", grain); m.set_shader_parameter("pane", load("res://tex/ink_pane.png")); m.set_shader_parameter("mid", Vector3(c.x, c.z, r)); m.set_shader_parameter("at", PackedFloat32Array(A.map(func(q): return wrapf(q.a, -PI, PI)))); m.set_shader_parameter("hue", PackedFloat32Array(A.map(func(q): return float(q.hue))))
	put(cyl(r + 1.0, r + 1.0, .02, 96), at_(c.x, c.y + .19, c.z), m, false); return m
static func wedge(s: SurfaceTool, w0: float, w1: float, y0: float, y1: float, z0: float, z1: float) -> void: # one step: its front and its top. half as wide as given
	quad4(s, Vector3(-w0, y0, z0), Vector3(-w0, y1, z0), Vector3(w0, y1, z0), Vector3(w0, y0, z0)); quad4(s, Vector3(-w0, y1, z0), Vector3(-w1, y1, z1), Vector3(w1, y1, z1), Vector3(w0, y1, z0))
static func bay_(R: float, big: bool, bars: bool) -> Array: # [wall and piers, steps, iron, panes [[mesh, where]], how wide at the back]
	var id := "%.1f %s %s" % [R, big, bars]; if made.has(id): return made[id]
	var T := tan(PI / N); var half := func(z: float) -> float: return (R - z) * T
	var w: float = half.call(0.0); var zb := -DEEP * (TIERS + 1); var yb := LOW + TIER * TIERS; var wb: float = half.call(zb); var L := []; var I := []; var flat_ := func(_x: float) -> float: return LOW
	if bars:
		var aw := 1.2; L.append([wall_with_arch(w * 2, aw, .75, 0.0, .7, flat_), Transform3D()]); L.append([frame(aw, .75, .2, -.3, .14), Transform3D()]); I.append([box(3.0, LOW, .1), at_(0, LOW / 2, -1.6)])
		for i in 7: I.append([cyl(.045, .045, 2.7, 6), at_((i - 3) * .35, 1.35, -.35)])
		for y in [.7, 1.5]: I.append([box(2.4, .08, .08), at_(0, y, -.35)])
	else: for s in [-.5, .5]: L.append([wall_with_arch(w, .95, .85, 0.0, .5, flat_), at_(w * s, 0, 0)]); L.append([frame(.95, .85, .16, -.2, .12), at_(w * s, 0, 0)]); L.append([box(w, LOW, .1), at_(w * s, LOW / 2, -.4)])
	L.append([box(w * 2, .16, .55), at_(0, LOW + .02, -.1)]); L.append([box(w * 2, .14, .34), at_(0, LOW + .86, -.1)]); var nb := int(w * 2 / .52); for i in nb: L.append([frame(.16, .34, .07, -.09, .09), at_(-w + (i + .5) * w * 2 / nb, LOW + .1, -.1)])
	for s in [-1.0, 1.0]: L.append([box(.9, LOW + 1.25, .9), at_(w * s, (LOW + 1.25) / 2, .05)]); L.append([box(1.12, .2, 1.12), at_(w * s, LOW + 1.3, .05)]); L.append([cyl(.62, .02, .5, 4), Transform3D(Basis(Vector3.UP, PI / 4), Vector3(w * s, LOW + 1.62, .05))]); L.append([box(1.1, .35, 1.1), at_(w * s, .17, .05)])
	var high := 11.4; var ragged := func(x: float) -> float: return high + sin(x * 1.3 + w) * .5 + absf(sin(x * 3.1)) * .35
	var W := [] # the wall with the windows
	if big: L.append([wall_with_arch(wb * 2, 2.3, 4.3, .8, .9, ragged), at_(0, yb, zb)]); L.append([frame(2.3, 4.3, .26, -.4, .2), at_(0, yb + .8, zb)]); L.append([frame(2.56, 4.3, .14, -.1, .36), at_(0, yb + .8, zb)]); L.append([box(5.6, .22, .7), at_(0, yb + .72, zb + .2)]); W.append([Clock.pane(2.3, 4.3), at_(0, yb + .8, zb - .3)])
	else: for s in [-.5, .5]: var x: float = wb * s * .98; L.append([wall_with_arch(wb, 1.5, 3.6, 1.0, .9, ragged), at_(wb * s, yb, zb)]); L.append([frame(1.5, 3.6, .22, -.4, .18), at_(wb * s, yb + 1.0, zb)]); L.append([frame(1.72, 3.6, .12, -.1, .32), at_(wb * s, yb + 1.0, zb)]); L.append([box(3.9, .2, .6), at_(x, yb + .92, zb + .2)]); W.append([Clock.pane(1.5, 3.6), at_(wb * s, yb + 1.0, zb - .3)])
	for s in [-1.0, 1.0]: L.append([box(1.2, high + .6, 1.3), at_(wb * s, yb + (high + .6) / 2, zb + .3)]); L.append([box(1.5, .3, 1.6), at_(wb * s, yb + high * .62, zb + .3)]); L.append([box(1.5, .3, 1.6), at_(wb * s, yb + high + .5, zb + .3)])
	var f := SurfaceTool.new(); f.begin(Mesh.PRIMITIVE_TRIANGLES); f.set_smooth_group(-1) # a slanting buttress over the steps
	for s in [-1.0, 1.0]: var x0: float = wb * s - .38; var x1: float = wb * s + .38; var za := zb + 3.6; var ya := yb - 1.4; quad4(f, Vector3(x0, ya, za), Vector3(x0, yb + 5.2, zb), Vector3(x1, yb + 5.2, zb), Vector3(x1, ya, za)); quad4(f, Vector3(x0, ya, zb), Vector3(x0, yb + 5.2, zb), Vector3(x0, ya, za), Vector3(x0, ya, za)); quad4(f, Vector3(x1, ya, za), Vector3(x1, yb + 5.2, zb), Vector3(x1, ya, zb), Vector3(x1, ya, zb))
	f.generate_normals(); L.append([f.commit(), Transform3D()])
	var t := SurfaceTool.new(); t.begin(Mesh.PRIMITIVE_TRIANGLES); t.set_smooth_group(-1); wedge(t, half.call(-.3), half.call(-DEEP), LOW - .2, LOW, -.3, -DEEP)
	for i in TIERS: var z := -DEEP * (i + 1); wedge(t, half.call(z), half.call(z - DEEP), LOW + TIER * i, LOW + TIER * (i + 1), z, z - DEEP)
	t.generate_normals(); if bars: for i in TIERS * 2: L.append([box(2.0, TIER / 2, DEEP / 2 + .02), at_(0, LOW + TIER / 2 * (i + .5), -DEEP - DEEP / 2 * (i + .5) + .02)]) # small stairs up through the big ones
	made[id] = [glue(L), t.commit(), glue(I) if I else null, W, w]; return made[id]
static func flag() -> ArrayMesh: # hangs from a pier, ends in a point
	if made.has("flag"): return made.flag
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1); var P := [Vector2(-.3, 0), Vector2(.3, 0), Vector2(.3, -2.0), Vector2(0, -2.45), Vector2(-.3, -2.0)]; var m := Vector3(0, -1.1, .06)
	for i in 5: var a: Vector2 = P[i]; var b: Vector2 = P[(i + 1) % 5]; for q in [m, Vector3(a.x, a.y, 0), Vector3(b.x, b.y, 0)]: s.add_vertex(q)
	s.generate_normals(); made.flag = s.commit(); return made.flag
func _ready() -> void:
	var rng := RandomNumberGenerator.new(); rng.seed = 12; var glass := ShaderMaterial.new(); glass.shader = load("res://sh/inkwin.gdshader"); glass.set_shader_parameter("tex", load("res://tex/ink_window.png")); var sheets := []
	for k in halls.size():
		var H: Dictionary = halls[k]; var c: Vector3 = H.c; var r: float = H.r; var up := c + Vector3(0, .2, 0); var gaps := []; for L in links: if k in [L.a, L.b]: gaps.append(dir(k, L.b if L.a == k else L.a))
		var free := func(a: float, m: float) -> bool: return gaps.all(func(g): return absf(angle_difference(a, g)) > m)
		H.floor = floor_mesh(c, r); put(tube(r + .96, r + 1.5, .34, 96), at_(c.x, c.y + .06, c.z), trim); var under := cyl(r * .8, r + 1.2, 7.0, 48); under.cap_top = false; put(under, at_(c.x, c.y - 3.4, c.z), dark, false)
		var R := r + 1.0; var all := []; var turn_ := rng.randf() * .2; for i in N:
			var a := -PI / 2 + TAU * i / N; if not free.call(a, PI / N + (WIDE - .6) / R): continue
			var big := i % 4 == 2; var bars := i % 4 == 0; var B := bay_(R, big, bars); var o := Node3D.new(); o.transform = Transform3D(Basis(Vector3.UP, -a - PI / 2), ring_pos(up, R, a)); add_child(o); all.append({n = o, p = o.position, d = Vector3(cos(a), 0, sin(a))})
			var add := func(m: Mesh, at: Transform3D, mat: Material, sh: bool) -> MeshInstance3D: var q := put(m, at, mat, sh); q.reparent(o, false); return q
			add.call(B[0], Transform3D(), stone, true); var hues: Array = [[4.0], [2.0, 0.0], [5.0], [1.0, 3.0], [6.0], [0.0, 2.0]][(i / 2 * 2 if big else i) % 6] if big else [[2.0, 0.0], [1.0, 0.0], [3.0, 0.0], [1.0, 2.0]][(i + k) % 4]; if big: hues = [[6.0], [5.0], [4.0]][(i / 4 + k) % 3]
			for j in B[3].size(): var g: MeshInstance3D = add.call(B[3][j][0], B[3][j][1], glass, false); g.set_instance_shader_parameter("hue", hues[j])
			var st: MeshInstance3D = add.call(B[1], Transform3D(), stone, false); var bc: Color = DYE[int(hues[0]) % 4 % 3]; st.set_instance_shader_parameter("beam", Vector4(bc.r, bc.g, bc.b, .85)); st.set_instance_shader_parameter("lane", 0.0 if big else (B[4] * .5) * (1 if i % 2 else -1))
			if B[2]: add.call(B[2], Transform3D(), ink, false)
			add.call(flag(), at_(B[4], LOW + .75, .53), cloth[(i + k) % 3], false); if not free.call(a - TAU / N, PI / N + (WIDE - .6) / R): add.call(flag(), at_(-B[4], LOW + .75, .53), cloth[(i + k + 2) % 3], false)
			for j in 4: sheets.append(o.transform * Transform3D(Basis(Vector3.UP, rng.randf() * TAU) * Basis(Vector3.RIGHT, .2), Vector3(rng.randf_range(-3, 3), LOW + TIER * (j + 1) + .05, -DEEP * (j + 1.6))))
		bays.append(all); lamps(k, r, c); var had := get_child_count(); Story.land(self, k, free)
		for i in range(had, get_child_count()): for m in Hero.all_meshes(get_child(i)): m.material_override = trim # nobody coloured that in either
		for i in 60:
			if wells.filter(func(q): return q.h == k).size() >= 2 + int(r > 18): break
			var p := ring_pos(up, r * rng.randf_range(.3, .5), rng.randf() * TAU); if clear_(p, k, 3.2) and wells.all(func(q): return q.p.distance_to(p) > 7): well_(p, k)
		for i in 13: sheets.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU), ring_pos(up, r * rng.randf_range(.35, 1.02), rng.randf() * TAU) + Vector3(0, .03, 0)))
	for i in 3: many(Library.sheet([.7, 1.0, .85][i], [1.0, 1.3, .7][i], [.10, .22, .30][i]), sheets.filter(func(_t): return true).slice(i * sheets.size() / 3, (i + 1) * sheets.size() / 3), trim, false)
	for L in links: stairs(L)
	var pl := PlaneMesh.new(); pl.size = Vector2.ONE * 700; put(pl, at_(0, -7, -90), dark, false)
	var q := MeshInstance3D.new(); var qm := QuadMesh.new(); qm.size = Vector2(2, 2); q.mesh = qm; var lm := ShaderMaterial.new(); lm.shader = load("res://sh/inkline.gdshader"); lm.render_priority = -100; lm.set_shader_parameter("grain", grain); q.material_override = lm; q.custom_aabb = AABB(Vector3.ONE * -4000, Vector3.ONE * 8000); q.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(q)
	line2 = ribbon(Vector3(1, .05, .03))
func lamp(p: Vector3) -> Dictionary: var l := super(p); l.light.light_color = Color(1, .80, .52); l.k = .5; return l # by day a lantern is only a small warm spot
func well_(p: Vector3, k: int) -> void: # a pot of ink, as high as your knee
	var o := Node3D.new(); o.position = p; add_child(o); var a := MeshInstance3D.new(); a.mesh = glue([[cyl(.62, .66, .12, 8), at_(0, .06, 0)], [cyl(.60, .60, .55, 8), at_(0, .38, 0)], [cyl(.60, .30, .22, 8), at_(0, .76, 0)], [cyl(.30, .30, .16, 16), at_(0, .93, 0)], [tube(.24, .38, .08, 24), at_(0, 1.03, 0)]]); a.material_override = trim; o.add_child(a)
	var b := MeshInstance3D.new(); b.mesh = glue([[cyl(.25, .25, .02, 20), at_(0, 1.02, 0)], [cyl(.62, .62, .20, 8), at_(0, .34, 0)]]); b.material_override = ink; o.add_child(b); var f := MeshInstance3D.new(); f.mesh = Library.quill_(); f.material_override = trim; f.transform = Transform3D(Basis(Vector3.RIGHT, -PI / 2 + .35).scaled(Vector3.ONE * 1.5), Vector3(0, 1.5, .1)); o.add_child(f); var e := {c = p, x = .55, z = .55, a = 0.0}; blocks_.append(e); wells.append({h = k, p = p, n = o, t = 0.0, l = Things.lamp(o, Vector3(0, 1.7, 0), GOLD, 1.0, 3.2)})

# ---------- the line ----------
func ribbon(edge: Vector3) -> MeshInstance3D: var n := MeshInstance3D.new(); n.mesh = ImmediateMesh.new(); var m := ShaderMaterial.new(); m.shader = load("res://sh/inkribbon.gdshader"); m.set_shader_parameter("gold", edge); m.render_priority = 2; n.material_override = m; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.custom_aabb = AABB(Vector3.ONE * -400, Vector3.ONE * 800); add_child(n); return n
static func ink_(M: ImmediateMesh, L: Array, wide: float, life: float) -> void: # L: [{p, t}]
	M.clear_surfaces(); if L.size() < 2: return
	M.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP); var x := 0.0
	for i in L.size():
		var p: Vector3 = L[i].p; var v: Vector3 = L[mini(i + 1, L.size() - 1)].p - L[maxi(i - 1, 0)].p; v.y = 0; var s := v.normalized().cross(Vector3.UP) * wide * minf(1, minf(i + .3, L.size() - .7 - i) * .4); if i: x += p.distance_to(L[i - 1].p)
		var c := Color(1, 1, 1, clampf((life - L[i].t) / 1.3, 0, 1)); for e in [-1.0, 1.0]: M.surface_set_color(c); M.surface_set_uv(Vector2(x, e)); M.surface_add_vertex(p + s * e)
	M.surface_end()
static func v2(p: Vector3) -> Vector2: return Vector2(p.x, p.z)
static func closes(L: Array) -> int: # does the newest piece meet an older one? where. -1: no
	var n := L.size(); if n < 9: return -1
	var a := v2(L[n - 2].p); var b := v2(L[n - 1].p)
	for i in range(0, n - 8): if Geometry2D.segment_intersects_segment(a, b, v2(L[i].p), v2(L[i + 1].p)) != null or v2(L[i].p).distance_to(b) < .42: return i # a hand's breadth is close enough
	return -1
static func area(P: PackedVector2Array) -> float:
	var s := 0.0; for i in P.size(): s += P[i].cross(P[(i + 1) % P.size()])
	return absf(s) / 2
func pen(h: Hero) -> Dictionary:
	if not pens.has(h): pens[h] = {L = [], n = ribbon(Vector3(GOLD.r, GOLD.g * .85, GOLD.b * .5)), full = 0.0, was = h.position}
	return pens[h]
func write(dt: float) -> void:
	for h in G.heroes:
		var q := pen(h); var on: bool = G.fight and not h.dead; var life := LIFE * (1.5 if q.full > 0 else 1.0); q.full = maxf(0, q.full - dt); for x in q.L: x.t += dt
		while q.L and (q.L[0].t > life or not on): q.L.pop_front(); if not on: q.L.clear()
		if on:
			var p: Vector3 = h.position; p.y = halls[here].c.y + .27; if q.L and q.L[-1].p.distance_to(p) > 3.2: q.L.clear() # it was carried off
			if q.L.is_empty() or q.L[-1].p.distance_to(p) > .34:
				q.L.append({p = p, t = 0.0}); if fmod(q.L.size(), 3) < 1: Fx.sparks(p + Vector3(0, .15, 0), 1, GOLD, 1.2, .12)
				if q.L.size() % 2: for j in range(0, q.L.size() - 12): if v2(q.L[j].p).distance_to(v2(p)) < 2.4: Fx.sparks(q.L[j].p + Vector3(0, .1, 0), 4, GOLD, 2.2, .2, Vector3.UP, 2); break # here you can close it
				var i := closes(q.L); if i >= 0: var P := PackedVector2Array(q.L.slice(i + 1).map(func(x): return v2(x.p))); if area(P) > 1.6: q.L = [q.L[-1]]; G.as_(h); seal(h, P)
			if theirs and h.dash_t > 0: cross_(h, q.was, h.position)
		q.was = h.position; ink_(q.n.mesh, q.L, .40 if q.full > 0 else .30, life); q.n.material_override.set_shader_parameter("full", minf(1, q.full))
	for e in G.foes: # some bite through it
		if not e.live() or not e.D.has("cuts") or e.vel.length() + float(not e.lunge.is_empty()) * 9 < 1.0: continue
		for h in G.heroes: var L: Array = pens[h].L; for i in range(L.size() - 7, -1, -1): if v2(L[i].p).distance_to(v2(e.position)) < .55: Fx.shards(L[i].p + Vector3(0, .2, 0), 5, INK, 4); if L.size() - i > 9 and randf() < .5: Fx.text(L[i].p + Vector3(0, 1.0, 0), "Bitten through", Color(1, .3, .25), 26); Fx.sound("tick", L[i].p, -6, .7); pens[h].L = L.slice(i + 1); break
func seal(h: Hero, P: PackedVector2Array) -> void: # the ring is closed
	var mid := Vector2.ZERO; for p in P: mid += p / P.size()
	var y: float = halls[here].c.y + .24; var c := Vector3(mid.x, y, mid.y); var q := pen(h); var k: float = (2.0 if q.full > 0 else 1.0) * h.up.dmg; var L: Array = G.foes.filter(func(e): return e.live() and (Geometry2D.is_point_in_polygon(v2(e.position), P) or Array(P).any(func(p): return p.distance_to(v2(e.position)) < e.r * .8)))
	fill(P, y); Fx.sound("slam", c, 1, 1.25); Fx.sound("needle", c, 0, .6); for i in range(0, P.size(), 2): var p := Vector3(P[i].x, y, P[i].y); Fx.shards(p + Vector3(0, .1, 0), 2, INK, 4.5); Fx.sparks(p, 2, GOLD, 4, .14, Vector3.UP, 2)
	G.shake(.16 + .06 * L.size()); wave(c, GOLD, .8); Fx.quake(c, clampf(sqrt(area(P)) * .16, .3, 1.0)); G.teach("ring", "You are the pen", "Your steps leave a line. Run a ring round them and close it: everybody inside is struck. Wolves bite through it.")
	for e in L: G.hit(e, (30 + 9 * G.depth()) * k * (1 + .22 * mini(L.size() - 1, 6)) * (1.7 if e.big else 1.0), {kn = 0, po = 4.5 if not e.big else 7.0, from = c, soft = 1}); if is_instance_valid(e) and e.live() and not e.big: e.kick = (c - e.position).limit_length(3) * 1.6; e.stun = maxf(e.stun, .5)
	if L.size() >= 2: Fx.text(c + Vector3(0, 2.6, 0), "%d in one ring" % L.size(), GOLD, 46 + 5 * mini(L.size(), 8)); G.gain(L.size(), c)
	if L.size() >= 3: G.drawn(c)
	if area(P) > 3.0: for i in 6: var x: Dictionary = panes[here][i]; if x.goal == 0 and (Geometry2D.is_point_in_polygon(v2(x.p), P) or mid.distance_to(v2(x.p)) < 1.7): dye(x)
func fill(P: PackedVector2Array, y: float) -> void: # for a moment all of it is black
	var I := Geometry2D.triangulate_polygon(P); if I.is_empty(): P = Geometry2D.convex_hull(P); I = Geometry2D.triangulate_polygon(P); if I.is_empty(): return
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); for i in I: s.add_vertex(Vector3(P[i].x, y, P[i].y))
	var m := StandardMaterial3D.new(); m.albedo_color = Color(.012, .01, .015, .96); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.disable_fog = true; m.render_priority = 1; var n := put(s.commit(), Transform3D(), m, false); var t := n.create_tween(); t.tween_interval(.16); t.tween_property(m, "albedo_color:a", 0.0, .55); t.tween_callback(n.queue_free)
	var o := ribbon(Vector3(1, .60, .12)); var L := []; for i in P.size() + 1: L.append({p = Vector3(P[i % P.size()].x, y + .05, P[i % P.size()].y), t = 0.0})
	ink_(o.mesh, L, .5, 9.0); o.material_override.set_shader_parameter("full", 1.0); var t2 := o.create_tween(); t2.tween_interval(.3); t2.tween_callback(o.queue_free)
func flick(h: Hero) -> void: # what the drawn form can do: one stroke, all round the nearest
	var L: Array = G.foes.filter(func(e): return e.live() and e.position.distance_to(h.position) < 8); L.sort_custom(func(p, q): return p.position.distance_to(h.position) < q.position.distance_to(h.position)); var c: Vector3 = L[0].position if L else h.position; var P := PackedVector2Array(); for i in 22: P.append(v2(c) + Vector2.from_angle(TAU * i / 22) * 2.7)
	seal(h, P)

# ---------- colour ----------
func dye(x: Dictionary) -> void: # a pane remembers
	var c: Color = DYE[x.hue]; x.goal = 1.0; x.call = 0.0; Fx.pillar(x.p, 1.9, c, 7, .9); Fx.rise(x.p, c); Fx.sound("bell", x.p, 3, [1.0, 1.25, 1.5][x.hue]); Fx.sound("power", x.p, -2); Fx.light(x.p + Vector3(0, 1.5, 0), c, 7, 9, .8); Fx.shards(x.p + Vector3(0, .3, 0), 16, c, 6); G.gain(3, x.p); for q in bells: if q.x == x: q.rung = true
	G.teach("dye", "A pane remembers its colour", "Red burns, blue holds everybody still, yellow heals you.")
	match x.hue:
		0: Fx.text(x.p + Vector3(0, 3, 0), "Red", c, 60); G.blast(x.p, 330, 46 + 8 * G.depth(), {kn = 260, po = 3, burn = 1, c = c})
		1: Fx.text(x.p + Vector3(0, 3, 0), "Blue", c, 60); Fx.ring(x.p, 11, c, .7); for e in G.foes: if e.live() and e.position.distance_to(x.p) < 12: e.frozen_t = maxf(e.frozen_t, 1.0 if e.big else 2.6)
		2: Fx.text(x.p + Vector3(0, 3, 0), "Yellow", c, 60); G.each(func(): G.hero.heal(12))
func strike(p: Vector3, rad: float) -> void: # whatever you strike, wherever
	for q in wells: if q.h == here and q.t <= 0 and v2(q.p).distance_to(v2(p)) < rad + .9:
		q.t = 13.0; q.l.light_energy = 0; q.n.scale = Vector3(1.2, .8, 1.2); q.n.create_tween().tween_property(q.n, "scale", Vector3.ONE, .4).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); pen(G.hero).full = 8.0; Fx.shards(q.p + Vector3(0, 1.1, 0), 18, INK, 6); Fx.scorch(q.p + Vector3(.5, 0, .4), 1.3, INK, 9.0); Fx.sound("shatter", q.p, -4, .7); Fx.text(q.p + Vector3(0, 2.4, 0), "The pen is full", GOLD, 42); G.teach("well", "A pot of ink", "For eight seconds your line lasts longer and strikes twice as hard.")
func blanks(h: int) -> void: # three of them, one of each colour
	for x in panes[h]: x.goal = 0.0; x.fill = 0.0; x.call = 0.0
	var a := randi() % 6; for i in 3: var x: Dictionary = panes[h][(a + i * 2) % 6]; x.hue = i; x.call = 1.0; bells.append({x = x, p = x.p, rung = false, l = Things.lamp(self, x.p + Vector3(0, 1.6, 0), DYE[i], 2.4, 5)})
	halls[h].floor.set_shader_parameter("hue", PackedFloat32Array(panes[h].map(func(q): return float(q.hue))))
func hush() -> void:
	for q in bells: q.l.queue_free()
	bells = []

# ---------- the line of the Scrawl ----------
func cross_(h: Hero, a: Vector3, b: Vector3) -> void: # you go through it while you dash
	var L: Array = theirs.L; if a.distance_to(b) > 4: return
	for i in L.size() - 1:
		if Geometry2D.segment_intersects_segment(v2(a), v2(b), v2(L[i].p), v2(L[i + 1].p)) == null: continue
		var e: Boss = theirs.e; Fx.text(h.position + Vector3(0, 2.6, 0), "Cut", GOLD, 64); Fx.sound("crit", h.position, 3, .8); for j in range(0, L.size(), 2): Fx.shards(L[j].p + Vector3(0, .2, 0), 3, RED, 5)
		theirs = {}; if is_instance_valid(e): e.torn()
		return

func tick(_dt: float) -> void: # called while you play
	var k := hall_of(G.hero.position); if k >= 0: here = k
	var cam: Vector3 = G.cam.position; for i in bays.size(): for b in bays[i]: b.n.visible = (i == here or i == here + 1 and links[here].open) and (cam - b.p).dot(b.d) < -2.0
func _process(dt: float) -> void:
	super(dt); if not is_instance_valid(G) or G.realm != self: return
	if G.freeze_t <= 0: write(dt)
	if theirs and not is_instance_valid(theirs.e): theirs = {}
	ink_(line2.mesh, theirs.L if theirs else [], .42, 99.0); for q in wells: if q.t > 0: q.t -= dt; if q.t <= 0: q.l.light_energy = 1.0; Fx.ring(q.p, 1.4, GOLD, .4)
	if fought and not G.fight and not G.hero.dead: for x in panes[here]: x.goal = 1.0; x.call = 0.0 # it is over: all of it gets its colour back
	fought = G.fight; var busy := false; for x in panes[here]: if x.fill != x.goal: x.fill = move_toward(x.fill, x.goal, dt * .9)
	halls[here].floor.set_shader_parameter("fill", PackedFloat32Array(panes[here].map(func(x): return x.fill))); halls[here].floor.set_shader_parameter("call", PackedFloat32Array(panes[here].map(func(x): return x.call if G.fight else 0.0)))
