class_name Theatre extends Realm
# The Mirror Theatre: a sheet of glass stands across every hall. Your reflection does whatever you do, on the other side,
# and strikes whoever stands there. Whoever stands close to the glass is struck from both sides. Shots break on it.
# Dash through it and it bursts, and your reflection is whole again.
const N := 14; const LOW := 3.0; const TIER := .62; const DEEP := 1.25; const TIERS := 3
const COLD := Color(.62, .82, 1); const GOLD := Color(1, .70, .34)
var here := 0; var gx := 0.0; var bays: Array = []; var glass: MeshInstance3D; var gm: ShaderMaterial; var wood: ShaderMaterial; var marble: Texture2D; var twins := {}; var faint := {}; var through := false; var ghost := false; var seen: Hero; var last := {}; var bells: Array = []; var now := 0.0; var drift := false; var cold_ := 1.0; var broke := 0.0
static var made := {}
static var G: Node3D:
	get: return Fx.root

func rosy(c: Color, size := .16, plank := 0.0) -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://sh/rosestone.gdshader"); m.set_shader_parameter("marble", marble); m.set_shader_parameter("tint", Vector3(c.r, c.g, c.b)); m.set_shader_parameter("size", size); m.set_shader_parameter("plank", plank); return m
func prepare() -> void:
	super(); start = Vector3(-3.8, 0, 3.0); marble = load("res://tex/marble.png"); stone = rosy(Color(.50, .37, .345)); trim = rosy(Color(.66, .51, .47), .3); dark = rosy(Color(.085, .062, .066)); wood = rosy(Color(.34, .125, .065), .3, 1.0)

# ---------- the hall ----------
static func col_(h: float, r: float) -> ArrayMesh: return Realm.glue([[Realm.box(r * 3.1, .4, r * 3.1), Realm.at_(0, .2, 0)], [Realm.cyl(r * 1.45, r * 1.12, .3, 20), Realm.at_(0, .55, 0)], [Realm.cyl(r, r * .88, h - 1.7, 20), Realm.at_(0, .7 + (h - 1.7) / 2, 0)], [Realm.cyl(r * 1.08, r * 1.08, .12, 20), Realm.at_(0, h - 1.05, 0)], [Realm.cyl(r * .9, r * 1.6, .62, 20), Realm.at_(0, h - .68, 0)], [Realm.box(r * 3.5, .32, r * 3.5), Realm.at_(0, h - .2, 0)]])
static func baluster() -> Array: return [[Realm.cyl(.10, .05, .16, 8), Realm.at_(0, .08, 0)], [Realm.cyl(.05, .115, .16, 8), Realm.at_(0, .24, 0)], [Realm.cyl(.115, .045, .26, 8), Realm.at_(0, .45, 0)], [Realm.cyl(.045, .09, .10, 8), Realm.at_(0, .63, 0)]]
static func bay_(R: float, kind: int) -> Array: # 0 a tall window, 1 a dark arch, 2 a dark arch over a door. [stone, trim, steps, wood, dark, panes, half its width]
	var id := "%.1f %d" % [R, kind]; if made.has(id): return made[id]
	var T := tan(PI / N); var half := func(z: float) -> float: return (R - z) * T
	var w: float = half.call(0.0); var zb := -DEEP * (TIERS + .7); var yb := LOW + TIER * TIERS; var wb: float = half.call(zb); var S := []; var M := []; var B := []; var D := []; var W := []; var flat_ := func(_x: float) -> float: return LOW
	if kind == 2:
		S.append([wall_with_arch(w * 2, .95, 1.35, 0.0, .6, flat_), at_(0, 0, 0)]); M.append([frame(.95, 1.35, .2, -.3, .16), at_(0, 0, 0)]); B.append([box(1.9, 2.9, .1), at_(0, 1.4, -.4)]); for x in [-.6, -.2, .2, .6]: D.append([box(.03, 2.7, .04), at_(x, 1.35, -.34)])
	else:
		for s in [-.5, .5]: S.append([wall_with_arch(w, .78, 1.05, .45, .35, flat_), at_(w * s, 0, 0)]); M.append([frame(.78, 1.05, .15, -.1, .13), at_(w * s, .45, 0)]); S.append([box(w, LOW, .1), at_(w * s, LOW / 2, -.3)]); M.append([box(.22, .22, .16), Transform3D(Basis(Vector3.BACK, PI / 4), Vector3(w * s, 1.35, -.2))]); M.append([cyl(.26, .26, .1, 16), Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(w * s, 1.35, -.24))])
	M.append([box(w * 2, .34, .3), at_(0, .17, .06)]); M.append([box(w * 2, .10, .42), at_(0, LOW - .22, 0)]); M.append([box(w * 2, .18, .62), at_(0, LOW + .02, -.06)]); M.append([box(w * 2, .15, .40), at_(0, LOW + .88, -.08)]); var nb := int((w * 2 - .9) / .36); var one := glue(baluster()); for i in nb: M.append([one, at_((i - (nb - 1) / 2.0) * .36, LOW + .11, -.08)])
	for s in [-1.0, 1.0]: S.append([box(.78, LOW + 1.12, .78), at_(w * s, (LOW + 1.12) / 2, .02)]); M.append([box(1.02, .16, 1.02), at_(w * s, LOW + 1.18, .02)]); M.append([box(.86, .12, .86), at_(w * s, LOW + 1.30, .02)]); M.append([box(.98, .4, .98), at_(w * s, .2, .02)]); M.append([box(.46, 1.7, .06), at_(w * s, 1.6, .42)])
	var high := 9.6; var top := func(_x: float) -> float: return high
	var aw := minf(1.72, wb - .75) if kind == 0 else minf(1.5, wb - .8); var ah := 5.0 if kind == 0 else 3.7; var y0 := .7 if kind == 0 else 1.0
	S.append([wall_with_arch(wb * 2, aw, ah, y0, .9, top), at_(0, yb, zb)]); M.append([frame(aw, ah, .24, -.5, .22), at_(0, yb + y0, zb)]); M.append([frame(aw + .24, ah, .12, -.1, .36), at_(0, yb + y0, zb)]); M.append([box(aw * 2 + 1.0, .2, .7), at_(0, yb + y0 - .06, zb + .2)])
	if kind == 0: W.append([Clock.pane(aw, ah), at_(0, yb + y0, zb - .4)])
	else: # it goes on in the dark behind: a second arch, and carving over it
		D.append([box(aw * 2.2, 8.6, .1), at_(0, yb + 4.6, zb - 2.2)]); M.append([frame(aw * .74, ah - .9, .16, -.3, .06), at_(0, yb + y0, zb - .45)]); for s in [-1.0, 1.0]: M.append([col_(ah - .7, .13), at_(s * aw * .82, yb + y0, zb - .42)])
		for q in [[.0, 1.55, .34], [-.48, .85, .22], [.48, .85, .22]]: var t := TorusMesh.new(); t.inner_radius = q[2] - .07; t.outer_radius = q[2]; t.rings = 18; t.ring_segments = 6; M.append([t, Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3(q[0], yb + y0 + ah - .55 + q[1], zb - .42))]); if q[0] == 0.0: W.append([sphere_(q[2] * .5), at_(q[0], yb + y0 + ah - .55 + q[1], zb - .42)])
	for s in [-1.0, 1.0]: M.append([col_(8.0, .46), at_(wb * s, yb, zb + .62)])
	M.append([frame(wb - .42, 6.9, .34, -.2, .85), at_(0, yb + 1.0, zb)]); M.append([box(wb * 2, .34, 1.3), at_(0, yb + high, zb + .3)])
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); st.set_smooth_group(-1); Arena.wedge(st, half.call(-.3), half.call(-DEEP * .7), LOW - .2, LOW, -.3, -DEEP * .7)
	for i in TIERS: var z := -DEEP * (i + .7); Arena.wedge(st, half.call(z), half.call(z - DEEP), LOW + TIER * i, LOW + TIER * (i + 1), z, z - DEEP)
	st.generate_normals()
	for i in TIERS: # benches, with a way up between them
		var z := -DEEP * (i + .7) - .62; var y := LOW + TIER * (i + 1); var L: float = (half.call(z) - .75) * 2
		if kind == 2:
			for s in [-1.0, 1.0]: var l2 := L / 2 - .7; B.append([box(l2, .10, .46), at_(s * (L / 4 + .35), y + .44, z)]); B.append([box(l2, .42, .07), Transform3D(Basis(Vector3.RIGHT, -.16), Vector3(s * (L / 4 + .35), y + .72, z - .27))]); for e in [-1, 1]: B.append([box(.09, .44, .42), at_(s * (L / 4 + .35) + e * (l2 / 2 - .12), y + .22, z)])
		else:
			B.append([box(L, .10, .46), at_(0, y + .44, z)]); B.append([box(L, .42, .07), Transform3D(Basis(Vector3.RIGHT, -.16), Vector3(0, y + .72, z - .27))]); for e in [-1.0, 0.0, 1.0]: B.append([box(.09, .44, .42), at_(e * (L / 2 - .14), y + .22, z)])
	if kind == 2: for i in TIERS * 2: S.append([box(1.3, TIER / 2, DEEP / 2 + .02), at_(0, LOW + TIER / 2 * (i + .5), -DEEP * .7 - DEEP / 2 * (i + .5) + .02)])
	made[id] = [glue(S), glue(M), st.commit(), glue(B), glue(D) if D else null, W, w]; return made[id]
static func sphere_(r: float) -> SphereMesh: var s := SphereMesh.new(); s.radius = r; s.height = r * 2; s.radial_segments = 12; s.rings = 6; return s
func floor_mesh(c: Vector3, r: float) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://sh/marble.gdshader"); m.set_shader_parameter("marble", marble); m.set_shader_parameter("inlay", load("res://tex/inlay.png")); m.set_shader_parameter("mid", Vector3(c.x, c.z, r)); m.set_shader_parameter("first", -PI / 2); m.set_shader_parameter("bays", float(N))
	put(cyl(r + 1.0, r + 1.0, .02, 96), at_(c.x, c.y + .19, c.z), m, false); return m
func _ready() -> void:
	var win := ShaderMaterial.new(); win.shader = load("res://sh/swanwin.gdshader"); win.set_shader_parameter("tex", load("res://tex/swan_window.png"))
	for k in halls.size():
		var H: Dictionary = halls[k]; var c: Vector3 = H.c; var r: float = H.r; var up := c + Vector3(0, .2, 0); var gaps := []; for L in links: if k in [L.a, L.b]: gaps.append(dir(k, L.b if L.a == k else L.a))
		var free := func(a: float, m: float) -> bool: return gaps.all(func(g): return absf(angle_difference(a, g)) > m)
		H.floor = floor_mesh(c, r); put(tube(r + .96, r + 1.5, .34, 96), at_(c.x, c.y + .06, c.z), trim); var under := cyl(r * .8, r + 1.2, 7.0, 48); under.cap_top = false; put(under, at_(c.x, c.y - 3.4, c.z), dark, false)
		var R := r + 1.0; var all := []
		for i in N:
			var a := -PI / 2 + TAU * i / N; if not free.call(a, PI / N + (WIDE - .6) / R): continue
			var kind: int = 0 if i % 2 == 0 else (2 if i % 4 == 1 else 1); var B := bay_(R, kind); var o := Node3D.new(); o.transform = Transform3D(Basis(Vector3.UP, -a - PI / 2), ring_pos(up, R, a)); add_child(o); all.append({n = o, p = o.position, d = Vector3(cos(a), 0, sin(a))})
			var add := func(m: Mesh, at: Transform3D, mat: Material, sh: bool) -> MeshInstance3D: var q := put(m, at, mat, sh); q.reparent(o, false); return q
			add.call(B[0], Transform3D(), stone, true); add.call(B[1], Transform3D(), trim, true); add.call(B[2], Transform3D(), stone, false); add.call(B[3], Transform3D(), wood, false); if B[4]: add.call(B[4], Transform3D(), dark, false)
			for q in B[5]: add.call(q[0], q[1], win if kind == 0 else gem_(), false)
			if kind == 0: # the light it lets in
				var l := SpotLight3D.new(); l.light_color = [Color(1, .80, .62), Color(.96, .74, .86), Color(1, .86, .66)][i / 2 % 3]; l.light_energy = 17.0; l.light_specular = .12; l.spot_range = 30; l.spot_angle = 24; l.spot_attenuation = .55; l.light_volumetric_fog_energy = 5.0; l.shadow_enabled = false; l.position = Vector3(0, LOW + 9.0, -DEEP * TIERS + 1.0); o.add_child(l); l.rotation = Vector3(-.72, PI, 0); l.distance_fade_enabled = true; l.distance_fade_begin = 34; l.distance_fade_length = 8
		bays.append(all); lamps(k, r, c); Story.land(self, k, free)
	for L in links: stairs(L)
	var pl := PlaneMesh.new(); pl.size = Vector2.ONE * 700; put(pl, at_(0, -7, -90), dark, false)
	glass = MeshInstance3D.new(); var qm := QuadMesh.new(); qm.size = Vector2(1, 1); glass.mesh = qm; gm = ShaderMaterial.new(); gm.shader = load("res://sh/glasswall.gdshader"); gm.set_shader_parameter("marble", marble); gm.render_priority = 3; glass.material_override = gm; glass.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; glass.gi_mode = GeometryInstance3D.GI_MODE_DISABLED; add_child(glass); set_glass(0)
	fm = ShaderMaterial.new(); fm.shader = load("res://sh/faint.gdshader"); fm.render_priority = 2
var fm: ShaderMaterial; static var gem: StandardMaterial3D
static func gem_() -> StandardMaterial3D:
	if not gem: gem = StandardMaterial3D.new(); gem.albedo_color = Color(.10, .30, .36); gem.emission_enabled = true; gem.emission = Color(.10, .34, .42); gem.emission_energy_multiplier = .8; gem.roughness = .1
	return gem
func set_glass(k: int) -> void: # it stands where the hall is
	here = k; var H: Dictionary = halls[k]; gx = H.c.x; drift = false; broke = 0; var r: float = H.r - .15; var qm := QuadMesh.new(); qm.size = Vector2(r * 2, 11.0); qm.center_offset = Vector3(0, 5.5, 0); glass.mesh = qm; glass.basis = Basis(Vector3.UP, PI / 2); glass.position = Vector3(gx, H.c.y + .2, H.c.z); gm.set_shader_parameter("crack", 0.0)

# ---------- the other side ----------
func m(p: Vector3) -> Vector3: return Vector3(2 * gx - p.x, p.y, p.z)
static func md(d: Vector3) -> Vector3: return Vector3(-d.x, d.y, d.z)
func mt(t: Transform3D) -> Transform3D: return Transform3D(md(t.basis.x), md(t.basis.y), md(t.basis.z), m(t.origin)) # turned over: left is right
func away(a: Vector3, b: Vector3) -> bool: return (a.x - gx) * (b.x - gx) < 0
func twin_(h: Hero) -> Dictionary:
	if not twins.has(h): twins[h] = {n = 3, back = 0.0, inv = 0.0, C = {}, t = 0.0, was = h.position, burst = 0.0, l = Things.lamp(self, Vector3.ZERO, Color(1, .74, .42), 2.2, 6.5), show = 0.0}
	return twins[h]
func in_(p: Vector3) -> bool: return Vector2(p.x - halls[here].c.x, p.z - halls[here].c.z).length() < halls[here].r + .3
func on(h: Hero) -> bool: return is_instance_valid(h) and not h.dead and twin_(h).n > 0 and in_(h.position) and in_(m(h.position))
func twin(f: Callable) -> void: # what you do, your reflection does as well
	var h: Hero = G.hero; if through or seen or not on(h): return
	var p := h.position; var d := h.face; through = true; ghost = true; h.position = m(p); h.face = md(d); f.call(); h.position = p; h.face = d; through = false; ghost = false
func mine(p: Vector3) -> bool: return G.hero and not through and p.distance_to(G.hero.position) < 1.6
func seen_at(e: Foe) -> Vector3: return m(e.position) if G.hero and on(G.hero) and away(e.position, G.hero.position) else e.position # where you have to strike
func both(e: Foe) -> float: # struck from here and from there in the same moment
	var q: Array = last.get(e, [-9.0, ghost]); last[e] = [now, ghost]; if last.size() > 60: last = {e = last[e]}
	if q[1] == ghost or now - q[0] > .16: return 1.0
	Fx.text(e.position + Vector3(0, e.tall + .9, 0), "Both sides", GOLD, 44); Fx.glint(e.position + Vector3(0, e.tall * .55, 0), 2.6, GOLD, .25); Fx.sound("crit", e.position, -4, 1.3); G.teach("both", "From both sides", "Close to the glass you and your reflection strike the same one. That blow hurts much more."); return 1.7
func meet(f: Foe, c: Callable) -> void: # someone over there sees your reflection, and goes for that
	var h: Hero = G.hero; if seen or not on(h) or not away(f.position, h.position): c.call(); return
	var p := h.position; var v := h.vel; var k := h.kick; h.position = m(p); h.vel = md(v); seen = h; c.call(); seen = null; h.position = p; h.vel = v; h.kick = k + md(h.kick - k)
func all_(f: Callable) -> void: # what they do can meet you, and the one in the glass
	var s := seen; var h0: Hero = G.hero; if s: s.position = m(s.position); seen = null
	G.each(f)
	for h in G.standing(): if on(h): G.as_(h); var p: Vector3 = h.position; h.position = m(p); seen = h; f.call(); seen = null; h.position = m(h.position)
	G.as_(h0); if s: s.position = m(s.position); seen = s
func struck(h: Hero, d: float, from: Vector3) -> bool: # is this blow for the one in the glass?
	if h != seen: return false
	var q := twin_(h); if q.inv > 0: return true
	q.n -= 1; q.inv = .7; var p := h.position; Fx.shards(p + Vector3(0, 1.1, 0), 12, COLD, 5); Fx.sound("shatter", p, -7, 1.5); Fx.text(p + Vector3(0, 2.5, 0), "Crack" if q.n else "Your reflection breaks", COLD, 34 if q.n else 44); G.teach("crack2", "Your reflection cracks", "After three blows it is gone for a while, and they come through the glass. Dash through the glass to make it whole.")
	if q.n <= 0: q.back = 6.0; Fx.shards(p + Vector3(0, 1, 0), 40, COLD, 9); Fx.quake(p, .7); G.shake(.3); var L: Array = G.foes.filter(func(e): return e.live() and e.position.distance_to(p) < 3.2); for e in L: G.hit(e, 34 + 8 * G.depth(), {po = 3, kn = 240, from = p, soft = 1})
	return true
func whole(h: Hero) -> void: var q := twin_(h); if q.n < 3: q.n = 3; q.back = 0; Fx.text(m(h.position) + Vector3(0, 2.5, 0), "Whole again", COLD, 34); Fx.ring(m(h.position), 1.8, COLD, .4)
func snip(e: Foe) -> void: # a dash cuts what the puppet hangs on
	if e.k != "marionette" or e.cracked > 0 or G.clock < e.get_meta("cut", 0.0): return
	e.set_meta("cut", G.clock + 6); e.cracked = 2.6; e.state = "go"; e.drop_warns(); Fx.text(e.position + Vector3(0, e.tall + .7, 0), "Cut loose", GOLD, 46); Fx.sound("needle", e.position, 2, 1.6); Fx.sound("fell", e.position, -4, .8); for i in 5: Fx.shards(e.position + Vector3((i - 2) * .25, e.tall + .2, 0), 3, Color(.8, .7, .6), 3, .4)
func ripple_(p: Vector3, k: float) -> void: gm.set_shader_parameter("rip", Vector4(halls[here].c.z - p.z, 1.1, now, k))
func burst(h: Hero, p: Vector3) -> void: # you dash through: it flies to pieces on both sides
	var q := twin_(h); if q.burst > 0: return
	q.burst = .8; whole(h); ripple_(p, 1.6); Fx.sound("shatter", p, 0, 1.15); Fx.sound("power", p, -5, 1.4); G.shake(.25); Fx.quake(p, .5); Fx.flash(p + Vector3(0, 1.2, 0), 1.6, COLD, .15); for i in range(-4, 5): Fx.shards(Vector3(gx, p.y + .4 + absf(i) * .15, p.z + i * .8), 5, COLD, 6, .6, Vector3(1 if i % 2 else -1, .3, 0))
	var L: Array = G.foes.filter(func(e): return e.live() and absf(e.position.x - gx) < 2.1 + e.r and absf(e.position.z - p.z) < 4.0 + e.r); for e in L: G.hit(e, (24 + 7 * G.depth()) * h.up.dmg, {po = 3.5, kn = 200, from = Vector3(gx, e.position.y, e.position.z), soft = 1})
	G.teach("glass", "Through the glass", "It bursts on both sides, and your reflection is whole again.")
func pulse(h: Hero) -> void: # what the Mirror form can do
	whole(h); through = true; for p in [h.position, m(h.position)]: G.blast(p, 165, 40 + 6 * G.depth(), {kn = 260, po = 2.5, c = COLD}); Fx.efk("ice", p, 1.6)
	through = false

# ---------- find your mark ----------
func find_marks(h: int) -> void: # three places that are only there in the glass: your reflection has to stand on them
	var H: Dictionary = halls[h]; var s := 1.0 if randf() < .5 else -1.0; var a := randf_range(-.9, .9)
	for i in 3:
		var p: Vector3 = H.c; for t in 60: var g := a + i * 1.1 + randf_range(-.5, .5) + t * .1; p = Vector3(H.c.x + s * H.r * randf_range(.32, .72) * absf(cos(g)) + s * 1.2, H.c.y + .22, H.c.z + H.r * .66 * sin(g)); if clear_(p, h, 1.6) and clear_(m(p), h, 1.6) and bells.all(func(b): return b.p.distance_to(p) > 5): break
		s = -s; var o := Node3D.new(); o.position = p; add_child(o); var t1 := TorusMesh.new(); t1.inner_radius = 1.12; t1.outer_radius = 1.24; t1.rings = 40; t1.ring_segments = 6; var mt_ := StandardMaterial3D.new(); mt_.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; mt_.albedo_color = Color(1.5, 1.05, .5); mt_.disable_fog = true
		var x := MeshInstance3D.new(); x.mesh = t1; x.scale.y = .4; x.material_override = mt_; o.add_child(x); for e in [-1, 1]: var b := MeshInstance3D.new(); b.mesh = box(1.3, .03, .16); b.rotation.y = e * PI / 4; b.material_override = mt_; o.add_child(b)
		var l := SpotLight3D.new(); l.position.y = 12; l.rotation.x = -PI / 2; l.light_color = Color(1, .84, .56); l.light_energy = 40; l.spot_range = 15; l.spot_angle = 9; l.light_volumetric_fog_energy = 5; o.add_child(l); o.visible = false; bells.append({p = p, n = o, l = l, t = 0.0, rung = false, r = x, h = h})
func hush() -> void:
	for q in bells: q.n.queue_free()
	bells = []
func due() -> Dictionary:
	for q in bells: if not q.rung: return q
	return {}
func mark_(dt: float) -> void:
	var q := due(); if not q: return
	for b in bells: b.n.visible = b == q or b.rung
	var on_: bool = G.standing().any(func(h): return on(h) and Vector2(m(h.position).x - q.p.x, h.position.z - q.p.z).length() < 1.35); q.t = clampf(q.t + dt * (1.0 if on_ else -.6), 0, 1); q.r.scale = Vector3(1 - q.t * .55, .4, 1 - q.t * .55); q.l.light_energy = 40 + 50 * q.t; if on_ and fmod(now, .12) < dt: Fx.sparks(q.p + Vector3(randf_range(-1, 1), .1, randf_range(-1, 1)), 2, GOLD, 2.4, .2, Vector3.UP, 1.5)
	if not on_ and G.standing().any(func(h): return h.position.distance_to(q.p) < 1.4): G.teach("mark", "Not you", "The mark is only there in the glass. Stand where your reflection stands on it.")
	if q.t >= 1: q.rung = true; q.l.light_energy = 14; Fx.pillar(q.p, 1.5, GOLD, 9, .9); Fx.sound("bell", q.p, 2, [1.0, 1.25, 1.5][bells.find(q)]); Fx.rise(q.p, GOLD); Fx.text(q.p + Vector3(0, 3, 0), ["On your mark", "Again", "Applause"][bells.find(q)], GOLD, 54); through = true; G.blast(q.p, 260, 40 + 6 * G.depth(), {kn = 240, po = 3, c = GOLD}); through = false

# ---------- every picture ----------
func tick(_dt: float) -> void:
	var k := hall_of(G.hero.position); if k >= 0 and k != here: set_glass(k)
	var cam: Vector3 = G.cam.position; for i in bays.size(): for b in bays[i]: b.n.visible = (i == here or i == here + 1 and links[here].open) and (cam - b.p).dot(b.d) < -2.0
	for b in G.bolts.duplicate(): # a shot does not get through
		var p: Vector3 = b.n.position; var s := signf(p.x - gx); if b.has("sd") and b.sd != s and in_(p): Fx.sparks(p, 8, COLD, 4, .16); Fx.sound("tick", p, -8, 1.6); ripple_(p, .5); b.n.queue_free(); G.bolts.erase(b); G.teach("stop", "It breaks on the glass", "Their shots do not get through. Yours do."); continue
		b.sd = s
	for h in G.standing(): if h.dash_t > 0 and on(h): # your reflection dashes too
		for e in G.foes.duplicate(): if e.live() and e.position.distance_to(m(h.position)) < e.r + .8: G.finish(e) if e.cracked > 0 and e.get_meta("cut", 0.0) < G.clock + 5.6 else snip(e)
func copy_(src: MeshInstance3D, mat: Material) -> MeshInstance3D:
	var c := MeshInstance3D.new(); c.mesh = src.mesh; c.skin = src.skin; c.material_override = mat; c.top_level = true; c.layers = src.layers; c.lod_bias = .3; c.extra_cull_margin = 3; c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF if mat == fm else src.cast_shadow; add_child(c); var s := src.get_node_or_null(src.skeleton); if s is Skeleton3D: c.skeleton = c.get_path_to(s)
	return c
func _process(dt: float) -> void:
	super(dt); now += dt; gm.set_shader_parameter("now", now); if not is_instance_valid(G) or G.realm != self: return
	if drift: broke = minf(1, broke + dt * .8); gm.set_shader_parameter("crack", broke); gx = halls[here].c.x + sin(now * .45) * halls[here].r * .34; glass.position.x = gx
	for h in G.heroes:
		if not is_instance_valid(h): continue
		var q := twin_(h); q.inv -= dt; q.burst -= dt; if q.n <= 0: q.back -= dt; if q.back <= 0: whole(h)
		var o := on(h); q.show = move_toward(q.show, 1.0 if o else 0.0, dt * 4); q.l.visible = o; q.l.position = m(h.position) + Vector3(0, 1.8, 0)
		var p: Vector3 = h.position; if absf(p.x - q.was.x) < 4 and away(p, q.was) and in_(p): burst(h, p) if h.dash_t > 0 else ripple_(p, .6)
		q.was = p; q.t -= dt; if q.t <= 0: # what it wears and holds may have changed
			q.t = .4; var S := Hero.all_meshes(h.body); for s in q.C.keys(): if not is_instance_valid(s) or s not in S: q.C[s].queue_free(); q.C.erase(s)
			for s in S: if not q.C.has(s) and s.mesh: q.C[s] = copy_(s, null)
		for s in q.C: if is_instance_valid(s): var c: MeshInstance3D = q.C[s]; c.visible = q.show > .5 and s.is_visible_in_tree(); if c.visible: c.mesh = s.mesh; c.material_override = s.material_override; c.global_transform = mt(s.global_transform)
	var lead: Hero = G.lead(); cold_ = move_toward(cold_, (0.0 if not lead else (-1.0 if lead.position.x > gx + .2 else (1.0 if lead.position.x < gx - .2 else signf(cold_)))), dt * 4)
	for k in [stone, trim, wood, halls[here].floor]: k.set_shader_parameter("cold", Vector2(gx, cold_)) # the far side lies in another evening
	for f in faint.keys(): if not is_instance_valid(f) or f.dead: faint[f].queue_free(); faint.erase(f)
	for f in G.foes: # whoever is over there is a breath on this side: that is where you strike
		if not is_instance_valid(f) or not f.live() or not is_instance_valid(f.mesh): continue
		if not faint.has(f): faint[f] = copy_(f.mesh, fm)
		var c: MeshInstance3D = faint[f]; c.visible = lead != null and on(lead) and away(f.position, lead.position); if c.visible: c.global_transform = mt(f.mesh.global_transform); c.set_instance_shader_parameter("on", 1.3 if f.big else 1.0)
	if G.fight and G.state == "play": mark_(dt)
