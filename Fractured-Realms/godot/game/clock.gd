class_name Clock extends Realm
# The Stopped Hall: a clock tower in which it is still ten past four. Time runs thick in here: shots drift, and rush when the clock strikes.
# Strike a shot and it flies back in gold. Dodge at the last moment and time stops: your blows wait in the air and land all at once.
const STILL := 4.4; const RUN := 1.45; const TICKS := 3 # so many ticks before a stroke, .4 s apart
const COOL := Color(.35, .75, 1); const HOT := Color(1, .5, .14); const MINE := Color(1, .86, .42)
const N := 14 # bays round a hall
var t := 0.0; var runs := false; var here := 0; var bays: Array = []; var wheels: Array = []; var swings: Array = []; var hands: Array = []; var bells: Array = []; var strokes := 0
var brass: StandardMaterial3D; var night: StandardMaterial3D
static var G: Node3D:
	get: return Fx.root

func prepare() -> void:
	super(); stone = smat(Color(.40, .45, .62), "block", .22, .4); trim = smat(Color(1.5, 1.06, .52), "block", .6, .9); dark = smat(Color(.24, .27, .40))
	brass = StandardMaterial3D.new(); brass.albedo_color = Color(.98, .74, .38); brass.uv1_triplanar = true; brass.uv1_world_triplanar = false; brass.uv1_scale = Vector3.ONE * .7; brass.albedo_texture = noise; brass.roughness_texture = noise; brass.metallic = .35; brass.roughness = .55; brass.metallic_specular = .7; brass.rim_enabled = true; brass.rim = .3; brass.rim_tint = .8; brass.emission_enabled = true; brass.emission = Color(.20, .16, .08); brass.emission_energy_multiplier = .35
	night = brass.duplicate(); night.albedo_color = Color(.44, .32, .20); night.roughness = .6; night.emission_energy_multiplier = .08

# ---------- toothed wheels ----------
static var made := {}
static func gear(R: float, n: int, spokes: int, th: float) -> ArrayMesh: # lies flat, its top at th
	var id := "%.2f %d %d %.2f" % [R, n, spokes, th]; if made.has(id): return made[id]
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1); var td := TAU * R / n * .42; var Ri := R * .86 - td; var P := []; var I := []
	for i in n: for q in [[.0, R - td], [.18, R], [.5, R], [.68, R - td]]: var a: float = TAU * (i + q[0]) / n; P.append(Vector2.from_angle(a) * q[1]); I.append(Vector2.from_angle(a) * Ri)
	for i in P.size():
		var j := (i + 1) % P.size(); var a: Vector2 = P[i]; var b: Vector2 = P[j]; var c: Vector2 = I[i]; var d: Vector2 = I[j]; var v := func(q: Vector2, y: float) -> Vector3: return Vector3(q.x, y, q.y)
		quad4(s, v.call(c, th), v.call(a, th), v.call(b, th), v.call(d, th)); quad4(s, v.call(a, th), v.call(a, 0), v.call(b, 0), v.call(b, th)); quad4(s, v.call(d, th), v.call(d, 0), v.call(c, 0), v.call(c, th))
	s.generate_normals(); var L := [[s.commit(), Transform3D()], [tube(Ri - R * .015, Ri + R * .03, th * .5), at_(0, th * 1.2, 0)], [tube(R * .10, R * .24, th), at_(0, th * .72, 0)], [cyl(R * .13, R * .10, th * 1.6, 20), at_(0, th * .8, 0)], [tube(R * .19, R * .22, th * .5), at_(0, th * 1.3, 0)]]
	for i in spokes: var a := TAU * i / spokes; L.append([box(Ri - R * .16, th * .8, R * .11), Transform3D(Basis(Vector3.UP, -a), Vector3(cos(a), 0, sin(a)) * (Ri + R * .2) * .5 + Vector3(0, th * .55, 0))]); L.append([cyl(R * .035, R * .025, th * .4, 8), at_(cos(a) * R * .72, th * 1.1, sin(a) * R * .72)])
	made[id] = glue(L); return made[id]
func wheel(p: Vector3, R: float, n: int, v: float, th := .11, k := -1, m: Material = null) -> Node3D: # k: in which hall it carries whoever stands on it
	var i := put(gear(R, n, 6 if R > 1.4 else 4, th), Transform3D(Basis(), p), m if m else brass, R > 1.4); wheels.append({n = i, p = p, r = R, v = v, k = k}); return i

# ---------- the hall ----------
func floor_mesh(c: Vector3, r: float) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://sh/clockfloor.gdshader"); m.set_shader_parameter("tex", load("res://tex/clock_floor.webp")); m.set_shader_parameter("nrm", load("res://tex/clock_floor_n.webp")); m.set_shader_parameter("wav", noise); m.set_shader_parameter("mid", Vector4(c.x, c.z, r, r + 2.7)); m.set_shader_parameter("glass", load("res://tex/clock_glass.webp")); m.set_shader_parameter("pane", Vector4(minf(2.5, 2 * (r + 2.7) * tan(PI / N) * .33), 8.6, 1.3, halls.find_custom(func(H): return H.c == c)))
	var d := cyl(r, r, .02, 96); d.rings = 1; put(d, Transform3D(Basis(), c + Vector3(0, .19, 0)), m, false); return m
static func pane(w: float, h: float) -> ArrayMesh:
	var A := arch(w, h); var top := h + w * 1.732; var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_normal(Vector3.BACK)
	for i in range(1, A.size() - 1): for q in [A[0], A[i], A[i + 1]]: s.set_uv(Vector2(q.x / w * .5 + .5, 1 - q.y / top)); s.add_vertex(Vector3(q.x, q.y, 0))
	return s.commit()
func _ready() -> void:
	var rng := RandomNumberGenerator.new(); rng.seed = 7; var glass := []; var tex: Texture2D = load("res://tex/clock_glass.webp")
	for i in 3: var m := StandardMaterial3D.new(); m.albedo_color = Color(.02, .02, .03); m.emission_enabled = true; m.emission_texture = tex; m.emission_energy_multiplier = 3.0; m.uv1_scale = Vector3(1 / 3.0, 1, 1); m.uv1_offset = Vector3(i / 3.0, 0, 0); m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.disable_fog = true; glass.append(m)
	for k in halls.size():
		var H: Dictionary = halls[k]; var c: Vector3 = H.c; var r: float = H.r; H.floor = floor_mesh(c, r); var up := c + Vector3(0, .2, 0); var gaps := []
		for L in links: if k in [L.a, L.b]: gaps.append(dir(k, L.b if L.a == k else L.a))
		var free := func(a: float, m: float) -> bool: return gaps.all(func(g): return absf(angle_difference(a, g)) > m)
		put(glue([[tube(r - .02, r + 1.0, .3, 96), at_(0, .1, 0)], [tube(r - .06, r + .16, .16, 96), at_(0, .22, 0)], [tube(r + .8, r + 2.9, .3, 96), at_(0, .02, 0)]]), Transform3D(Basis(), c), brass); var under := cyl(r * .55, r + 1.0, 7.0, 48); under.cap_top = false; put(under, Transform3D(Basis(), c - Vector3(0, 3.6, 0)), dark, false)
		var R := r + .62; var M := int(R * TAU / 1.9); var gapm := (WIDE + .1) / R; var posts := []; var bals := []; var rails := [] # the rail, all the way round
		for i in M:
			var a := TAU * i / M; var a2 := TAU * (i + 1) / M; if free.call(a, gapm): posts.append(Transform3D(Basis(Vector3.UP, -a), ring_pos(up, R, a)))
			if free.call(a, gapm) and free.call(a2, gapm) and free.call((a + a2) / 2, gapm): rails.append(Transform3D(Basis(Vector3.UP, -(a + a2) / 2 + PI / 2), ring_pos(up, R, (a + a2) / 2))); for j in 5: bals.append(Transform3D(Basis(), ring_pos(up, R, lerpf(a, a2, (j + .5) / 5)) + Vector3(0, .5, 0)))
		for g in gaps: for s in [-1, 1]: posts.append(Transform3D(Basis(Vector3.UP, -g).scaled(Vector3(1.9, 1.7, 1.9)), ring_pos(up, R, g + s * (WIDE + .25) / R)))
		many(glue([[box(.24, 1.0, .24), at_(0, .5, 0)], [box(.34, .08, .34), at_(0, 1.02, 0)], [cyl(.12, .02, .26, 8), at_(0, 1.18, 0)]]), posts, brass); many(cyl(.035, .035, .8, 6), bals, brass, false); var W := R * TAU / M; many(glue([[box(W, .1, .18), at_(0, .95, 0)], [box(W, .07, .1), at_(0, .2, 0)]]), rails, brass, false)
		walls(k, c, r, gaps, glass); lamps(k, r, c); Story.land(self, k, free); shape(k, rng, free)
		wheel(up, 2.1, 28, .5, .05); wheel(up + Vector3(0, .02, 0), 1.0, 16, -1.1, .09)
		for i in 9: var a := rng.randf() * TAU; if free.call(a, .3): wheel(ring_pos(up, r + rng.randf_range(1.2, 1.9), a) + Vector3(0, -.05, 0), rng.randf_range(.5, 1.1), 14, rng.randf_range(-2, 2), .06) # beyond the rail the works lie open
		Keg.fill(self, k, 3, rng, free); hands.append(hand(up, r))
	for L in links: stairs(L)
	for i in 26: # far below and all round: the works of the tower
		var H: Dictionary = halls[i % halls.size()]; var a := rng.randf() * TAU; var S := rng.randf_range(4, 12); var p := ring_pos(H.c, H.r + rng.randf_range(4, 26), a) - Vector3(0, rng.randf_range(5, 15), 0); var w := wheel(p, S, int(S * 5), rng.randf_range(-.5, .5), S * .07, -1, night); if i % 3 == 0: w.basis = Basis(Vector3(1, 0, .4).normalized(), rng.randf_range(.9, 1.5))
	for H in halls: var l := OmniLight3D.new(); l.position = H.c - Vector3(0, 4, 0); l.light_color = Color(1, .6, .25); l.light_energy = 5; l.omni_range = 30; l.distance_fade_enabled = true; l.distance_fade_begin = 50; add_child(l)
	enter_(0)
func lamp(p: Vector3) -> Dictionary: var l := super(p); return l
# tall windows and dark bays in turn. Each bay is one piece, so that the ones before the eye can step aside
func walls(k: int, c: Vector3, r: float, gaps: Array, glass: Array) -> void:
	var W := r + 2.7; var bay := 2 * W * tan(PI / N); var w := minf(2.5, bay * .33); var h := 8.6; var base := 1.5; var high := 16.0; var all := []; var wm := wall_with_arch(bay + .05, w, h, base, 1.0, func(_x): return high); var fr := glue([[frame(w, h, .22, -.5, .16), Transform3D()], [frame(w + .3, h, .12, 0, .3), Transform3D()]]); var gl := pane(w, h)
	var niche := glue([[box(bay + .05, high, .5), at_(0, high / 2, -.9)], [box(bay * .26, high, 1.0), at_(-bay * .37, high / 2, -.4)], [box(bay * .26, high, 1.0), at_(bay * .37, high / 2, -.4)]]); var arc_ := glue([[frame(bay * .22, 9.4, .24, -.3, .3), Transform3D()], [frame(bay * .15, 1.7, .16, -.75, -.3), at_(0, .1, 0)]])
	var col := cyl(.62, .56, high, 14); var cap := glue([[cyl(.95, .95, .5, 14), at_(0, .25, 0)], [cyl(.85, .66, .4, 14), at_(0, .7, 0)], [cyl(.66, 1.05, .8, 14), at_(0, high - 3.2, 0)], [cyl(.7, .7, .16, 14), at_(0, high - 3.8, 0)]])
	var balc := [[cyl(1.75, 1.75, .18, 28), at_(0, 0, 0)], [cyl(.4, 1.6, .9, 28), at_(0, -.5, 0)], [tube(1.62, 1.8, .1, 28), at_(0, .95, 0)]]; for i in 18: var a := PI * (i + .5) / 18; balc.append([cyl(.03, .03, .85, 5), at_(cos(a) * 1.7, .5, sin(a) * 1.7)])
	var balcony := glue(balc); var bob := glue([[cyl(.03, .03, 5.6, 6), at_(0, -2.8, 0)], [cyl(.62, .62, .16, 28), Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(0, -5.8, 0))], [cyl(.4, .4, .22, 24), Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(0, -5.8, 0))]])
	for i in N:
		var a := -PI / 2 + TAU * i / N; if gaps.any(func(g): return absf(angle_difference(a, g)) < PI / N + 2.2 / W): continue
		var o := Node3D.new(); o.transform = Transform3D(Basis(Vector3.UP, -a - PI / 2), ring_pos(c, W, a)); add_child(o); all.append({n = o, p = o.position, d = Vector3(cos(a), 0, sin(a))}); var add := func(m: Mesh, at: Transform3D, mat: Material, sh := false) -> MeshInstance3D: var q := put(m, at, mat, sh); q.reparent(o, false); return q
		for s in [-1.0, 1.0]: if s > 0 or gaps: add.call(col, at_(s * bay / 2, high / 2, .1), dark); add.call(cap, at_(s * bay / 2, 0, .1), brass)
		add.call(box(bay, .5, .9), at_(0, high - .2, 0), brass)
		if i % 2 == 0:
			var g := int(i / 2 + k) % 3; add.call(wm, Transform3D(), stone); add.call(fr, at_(0, base, 0), brass); add.call(gl, at_(0, base, -.32), glass[g])
			var l := SpotLight3D.new(); l.light_color = [Color(1, .42, .34), Color(.38, .58, 1), Color(1, .82, .42)][g]; l.light_energy = 4.5; l.spot_range = W + 9; l.spot_angle = 26; l.spot_attenuation = .35; l.light_specular = 0; l.light_volumetric_fog_energy = 2.2; l.position = Vector3(0, 10.5, -1.0); o.add_child(l); l.look_at_from_position(o.to_global(Vector3(0, 11, -1.5)), c + Vector3(cos(a), 0, sin(a)) * r * .3)
		else:
			add.call(niche, Transform3D(), dark); add.call(arc_, at_(0, 0, 0), brass); add.call(balcony, at_(0, 5.2, .1), brass); var b := Node3D.new(); b.position = Vector3(0, 13.4, .1); o.add_child(b); var q: MeshInstance3D = add.call(bob, Transform3D(), brass); q.reparent(b, false); swings.append({n = b, k = k, ph = i * .4}); add.call(gear(.85, 16, 6, .1), Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(0, 3.4, -.55)), brass); Things.lamp(o, Vector3(0, 6.3, 1.3), Color(1, .66, .3), 1.6, 5.0)
	bays.append(all)
func hand(up: Vector3, r: float) -> Dictionary: # the great hand of the clock
	var o := Node3D.new(); o.position = up + Vector3(0, .62, 0); add_child(o); var L := r - 1.2; var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1); var P := [Vector2(-1.8, .16), Vector2(-.4, .3), Vector2(L * .55, .2), Vector2(L * .62, .52), Vector2(L * .72, .2), Vector2(L, .02)]
	for i in P.size() - 1:
		var a: Vector2 = P[i]; var b: Vector2 = P[i + 1]; for q in [1.0, -1.0]: quad4(s, Vector3(a.x, .1, 0), Vector3(a.x, 0, a.y * q), Vector3(b.x, 0, b.y * q), Vector3(b.x, .1, 0))
	s.generate_normals(); var m := MeshInstance3D.new(); m.mesh = s.commit(); var mt: StandardMaterial3D = brass.duplicate(); mt.cull_mode = BaseMaterial3D.CULL_DISABLED; mt.emission_enabled = true; mt.emission = Color(1, .55, .15); mt.emission_energy_multiplier = .25; m.material_override = mt; o.add_child(m)
	var f := MeshInstance3D.new(); f.mesh = fan(L); var fm := StandardMaterial3D.new(); fm.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; fm.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; fm.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; fm.albedo_color = Color(1, .2, .1, 0); fm.vertex_color_use_as_albedo = true; fm.cull_mode = BaseMaterial3D.CULL_DISABLED; fm.disable_fog = true; f.material_override = fm; f.position.y = -.5; f.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.add_child(f); o.visible = false
	return {n = o, a = 0.0, m = mt, f = fm, l = L, on = 0}
const SWEEP := TAU / 4
static func fan(L: float) -> ArrayMesh: # the part of the floor it will pass over
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); var n := 24
	for i in n: for q in [[i, 0], [i + 1, 0], [i + 1, 1], [i, 0], [i + 1, 1], [i, 1]]: var a: float = SWEEP * q[0] / n; s.set_color(Color(1, 1, 1, .35 + .65 * float(q[0] == n or q[0] == 0) + .3 * q[1])); s.set_normal(Vector3.UP); s.add_vertex(Vector3(cos(a), 0, sin(a)) * lerpf(.6, L, q[1]))
	return s.commit()
func shape(k: int, _rng: RandomNumberGenerator, free: Callable) -> void: # great wheels in the floor, and here and there a hole down to the works
	var H: Dictionary = halls[k]; var c: Vector3 = H.c; var up := c + Vector3(0, .2, 0); var a0 := PI / 4 + k * .35; var big: float = H.r * .2
	for i in 4:
		var a := a0 + i * TAU / 4; var p := ring_pos(up, H.r * .58, a); if lands.any(func(q): return Vector2(q.x - p.x, q.z - p.z).length() < big + 3.0): continue
		if k in [1, 3] and i % 2 == k / 2: hole(ring_pos(c, H.r * .56, a), 1.8, k); continue
		var s := 1.0 if i % 2 else -1.0; wheel(p, big, 40, s * .9, .11, k); wheel(p + Vector3(0, .04, 0), big * .55, 26, -s * 1.7, .12); var n := 16; var rs := big * n / 40.0 * 1.06
		for j in 2: var b := a + PI + (j * 2 - 1) * 1.1; wheel(ring_pos(p, big + rs * .9, b), rs, n, -s * .9 * 40 / n, .09)
	if k == 2: for i in 4: var p := ring_pos(c, H.r * .42, a0 + PI / 4 + i * TAU / 4); p.y = c.y + .2; if free.call(a0 + PI / 4 + i * TAU / 4, .2) and H.lamps.all(func(l): return l.p.distance_to(p) > 2.0): stands.append(p); put(glue([[cyl(.8, .8, .5, 14), at_(0, .25, 0)], [cyl(.5, .46, 5.0, 14), at_(0, 2.5, 0)], [cyl(.5, .95, .7, 14), at_(0, 5.0, 0)]]), Transform3D(Basis(), p), brass); blocks_.append({c = p, x = .7, z = .7, a = 0.0})
	cut(H.floor, k)

# ---------- time ----------
func enter_(k: int) -> void: here = k
func beat() -> float: return minf(1, t / .25) * smoothstep(RUN, RUN - .5, t) if runs else 0.0 # 1 while the clock strikes
func flow() -> float: return lerpf(.32, 1.5, beat()) # how fast shots go
func tick(dt: float) -> void: # called while you play
	var k := hall_of(G.hero.position); if k >= 0: here = k
	var cam: Vector3 = G.cam.position
	for i in bays.size(): for b in bays[i]: b.n.visible = i == here and (cam - b.p).dot(b.d) < -3.5 or i == here + 1 and links[here].open and (cam - b.p).dot(b.d) < -3.5
	var frozen: bool = G.freeze_t > 0; if frozen: return
	t += dt; var h: Dictionary = hands[here]; var H: Dictionary = halls[here]; var last_: float = STILL - TICKS * .4
	if not runs:
		if t > last_ and fmod(t - last_, .4) < dt and t < STILL - .1: Fx.sound("tick", G.hero.position, 0, 1.0 + .12 * floorf((t - last_) / .4))
		h.f.albedo_color.a = (.18 + .3 * smoothstep(last_ - .4, STILL, t)) if h.on and t > last_ - .5 else 0.0
		if t >= STILL: stroke()
	elif t >= RUN: runs = false; t = 0; h.f.albedo_color.a = 0
	var w := beat(); var turn_ := .3 + .7 * w
	H.floor.set_shader_parameter("hour", 1.0 if runs else t / STILL); H.floor.set_shader_parameter("beat", w)
	for q in wheels:
		if q.n.global_position.distance_to(G.hero.position) < 70: q.n.rotate_object_local(Vector3.UP, -q.v * dt * turn_ * 2.6)
		if q.k == here: for o in G.heroes + G.foes: if o.hop.is_empty() if o is Foe else o.dash_t <= 0: var v: Vector3 = o.position - q.p; v.y = 0; if v.length() < q.r: o.position = fit(q.p + v.rotated(Vector3.UP, -q.v * dt * turn_ * 1.5) + Vector3(0, o.position.y - q.p.y, 0), .3, here)
	for q in swings: if q.k == here: q.ph += dt * (1.8 + w * 5.0); q.n.rotation.z = sin(q.ph) * .5
	if h.on and runs: sweep(h, H, SWEEP / RUN * dt)
func sweep(h: Dictionary, H: Dictionary, da: float) -> void:
	var a0: float = h.a; h.a = wrapf(a0 + da, 0, TAU); h.n.rotation.y = -h.a; h.m.emission_energy_multiplier = 1.6
	for o in G.heroes + G.foes:
		var v: Vector3 = o.position - H.c; var l := Vector2(v.x, v.z).length(); if l < .8 or l > h.l + .2 or (o is Foe and (o.big or not o.live() or not o.hop.is_empty())): continue
		var x := wrapf(atan2(v.z, v.x) - a0, -PI, PI); if x < -.1 or x > da + .35 / l: continue
		var side_ := Vector3(-v.z, 0, v.x).normalized()
		if o is Foe:
			if o.kick.length() < 5: G.hit(o, 40, {kn = 520, po = 4, from = o.position - side_}); Fx.sparks(o.position + Vector3(0, .8, 0), 12, MINE, 6, .14)
			continue
		G.as_(o); G.by = "the great hand"
		if o.dash_t <= 0 and o.inv <= 0: o.kick += side_ * 9
		o.hurt(15, Vector3.INF)
func stroke() -> void: # the clock strikes
	runs = true; t = 0; strokes += 1; var c: Vector3 = halls[here].c; Fx.sound("bell", G.hero.position, 0, .5); wave(c, MINE, 2.4); G.shake(.22); Wreck.push(c, halls[here].r * 2, .7); if G.fight: Fx.ring(c + Vector3(0, .25, 0), halls[here].r, MINE, .7)
	var h: Dictionary = hands[here]; h.on = int(G.fight and (here > 0)); h.n.visible = h.on > 0; h.n.rotation.y = -h.a
	if G.fight: rain(4 + mini(3, here) if G.bolts.size() < 46 else 0)
func rain(n: int) -> void: # the windows let go of what they were holding
	var H: Dictionary = halls[here]; for i in n: var a := randf() * TAU; var p := ring_pos(H.c, H.r * .93, a) + Vector3(0, 1.2, 0); var to: Vector3 = H.c + Vector3(randf_range(-1, 1), 0, randf_range(-1, 1)) * H.r * .6 - p; to.y = 0; G.bolt(p, to.normalized() * randf_range(4, 7), 10, HOT if i % 2 else COOL, .26, 60, "a stopped shot"); G.bolts.back().go = randf_range(.4, 1.3)
func turn(p: Vector3, rad: float) -> int: # you struck a shot: it is yours now, and goes back at once
	var n := 0; for b in G.bolts:
		if b.get("mine", false) or Vector2(b.n.position.x - p.x, b.n.position.z - p.z).length() > rad + .55: continue
		b.mine = true; n += 1; b.t = 60.0; b.go = 0.0; b.who = G.hero; var d: Vector3 = G.hero.flat(G.hero.aim - b.n.position); if d.length() < .1: d = G.hero.face
		b.v = d * 15; aim(b); Fx.sparks(b.n.position, 10, MINE, 5, .13); Fx.glint(b.n.position, 1.3, MINE)
	if n: G.slow(.05, .05); G.shake(.12); Fx.sound("tick", p, 4, 1.7); Fx.sound("bell", p, -14, 2.2); G.teach("turned", "Turned round", "A golden shot is yours. It flies back to whoever you aim at.")
	return n
func aim(b: Dictionary) -> void: # to a bell, or to whoever stands near that line
	var p: Vector3 = b.n.position; var best := .8; var to := Vector3.ZERO; var d: Vector3 = b.v.normalized()
	for q in bells: if not q.rung: var v: Vector3 = q.p - p; v.y = 0; if v.normalized().dot(d) > best: best = v.normalized().dot(d) + .1; to = v
	for e in G.foes: if e.live(): var v: Vector3 = e.position - p; v.y = 0; if v.length() < 16 and v.normalized().dot(d) - v.length() * .006 > best: best = v.normalized().dot(d) - v.length() * .006; to = v
	if to: b.v = to.normalized()
	b.v = b.v.normalized() * 24
	dress(b, MINE)
static var tail: ShaderMaterial
func dress(b: Dictionary, c: Color) -> void: # what a shot looks like here
	if not tail: tail = ShaderMaterial.new(); tail.shader = load("res://sh/comet.gdshader")
	if not b.has("tail"): var q := QuadMesh.new(); q.custom_aabb = AABB(Vector3.ONE * -1.5, Vector3.ONE * 3); var i := MeshInstance3D.new(); i.mesh = q; i.material_override = tail; i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; b.tail = i; for x in b.n.get_children(): x.queue_free()
	if b.tail.get_parent() == null: b.n.mesh = null; b.n.scale = Vector3.ONE; b.n.add_child(b.tail)
	b.tail.set_instance_shader_parameter("col", c); var v: Vector3 = b.v if b.v.length() > .01 else Vector3.BACK; var z := v.normalized(); b.tail.basis = Basis(Vector3.UP.cross(z).normalized() * .95, Vector3.UP, z * (2.1 if b.get("mine", false) else 1.75)) if absf(z.y) < .95 else Basis()
func ran(b: Dictionary) -> bool: # a golden one on its way. true: it hit
	var p: Vector3 = b.n.position; for q in bells: if not q.rung and Vector2(p.x - q.p.x, p.z - q.p.z).length() < 1.5: q.rung = true; Fx.sound("bell", q.p, 5, [1.0, 1.25, 1.5][bells.find(q) % 3]); Fx.quake(q.p, .8); Fx.rise(q.p, MINE); wave(q.p, MINE, 2); q.n.create_tween().tween_property(q.n, "rotation:z", 0.0, 2.2).from(.8).set_trans(Tween.TRANS_ELASTIC).set_ease(Tween.EASE_OUT); q.l.light_energy = 5; return true
	for e in G.foes: if e.live() and Vector2(p.x - e.position.x, p.z - e.position.z).length() < e.r + .5: G.as_(b.who if is_instance_valid(b.get("who")) else G.hero); G.hit(e, 46, {kn = 320, po = 3.4, from = p - b.v * .1}); Fx.flash(p, 1.5, MINE, .16); Fx.light(p, MINE, 4, 4, .25); Fx.scorch(e.position, 1.0, MINE, 2.0); return true
	return false
func chimes(h: int) -> void: # three bells at the edge, only a turned shot reaches them
	var H: Dictionary = halls[h]; var a0 := dir(h, h + 1) if h + 1 < halls.size() else -PI / 2; for i in 3: var p := ring_pos(H.c, H.r * .9, a0 + [-.85, 1.0, -2.1][i]); p.y = H.c.y + .2; var o := Node3D.new(); o.position = p; add_child(o); var f := MeshInstance3D.new(); f.mesh = glue([[box(.2, 3.0, .2), at_(-.95, 1.5, 0)], [box(.2, 3.0, .2), at_(.95, 1.5, 0)], [box(2.3, .24, .3), at_(0, 3.0, 0)], [box(2.6, .3, 1.0), at_(0, .1, 0)]]); f.material_override = brass; o.add_child(f); o.rotation.y = atan2(H.c.x - p.x, H.c.z - p.z); var m := Things.model(o, "bell", Vector3(0, 1.75, 0), 0, 4.0, 5.0); var l := Things.lamp(o, Vector3(0, 1.8, .8), MINE, 1.2, 5); bells.append({p = p, n = m, l = l, rung = false, o = o}); blocks_.append({c = p, x = 1.2, z = .5, a = o.rotation.y})
func hush() -> void:
	for q in bells: q.o.queue_free(); blocks_ = blocks_.filter(func(b): return b.c != q.p)
	bells = []
