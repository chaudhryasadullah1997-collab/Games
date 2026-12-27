class_name Form
# whoever steps into a pane is poured anew from what that pane is made of: another skin and something on head or back
const F := {
	drowned = {n = "Coral form", i = 1, c = Color(.35, 1, .88)}, quiet = {n = "Porcelain form", i = 2, c = Color(.95, .97, 1)}, space = {n = "Star form", i = 3, c = Color(.62, .7, 1)}, city = {n = "Neon form", i = 4, c = Color(1, .35, .75)},
	forge = {n = "Ember form", i = 5, c = Color(1, .45, .12)}, page = {n = "Paper form", i = 6, c = Color(.95, .86, .68)}, fall = {n = "Candle form", i = 7, c = Color(1, .8, .4)}, clock = {n = "Clockwork form", i = 9, c = Color(1, .74, .32)}, kitchen = {n = "Insect form", i = 10, c = Color(1, .62, .2)}, library = {n = "Ink form", i = 11, c = Color(1, .66, .26)}, theatre = {n = "Mirror form", i = 13, c = Color(.72, .88, 1)}, arena = {n = "Drawn form", i = 12, c = Color(1, .66, .2)}, window = {n = "Glass form", i = 8, c = Color(1, .75, .9)}}
static var rest := {} # the body of each hero with every point knowing where it is at rest, so that a pattern stays on it when it moves
static func body_(h: Hero) -> ArrayMesh:
	if rest.has(h.cls): return rest[h.cls]
	var A: Array = Lite.of(h.mesh.mesh, 10000 if h.G.touch else 34000).surface_get_arrays(0); A[Mesh.ARRAY_CUSTOM0] = (A[Mesh.ARRAY_VERTEX] as PackedVector3Array).to_byte_array().to_float32_array(); var m := ArrayMesh.new()
	m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, Mesh.ARRAY_CUSTOM_RGB_FLOAT << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT); rest[h.cls] = m; return m
static func wear(h: Hero, id: String) -> void:
	for n in h.form_n: if is_instance_valid(n): n.queue_free()
	h.form_n = []; var q: Dictionary = F.get(id, {}); var m: ShaderMaterial = h.mesh.material_override; m.set_shader_parameter("form", int(q.get("i", 0))); if not q: return
	h.mesh.mesh = body_(h); m.set_shader_parameter("form_c", Vector3(q.c.r, q.c.g, q.c.b)); var head := pin(h, "head"); var back := pin(h, "chest"); var c: Color = q.c
	match id:
		"drowned": for s in [-1, 1]: branch(head, Vector3(s * .035, .12, -.01), Vector3(s * .55, 1, -.15), .085, 3, c)
		"quiet": ring_(head, Vector3(0, .13, -.09), Vector3(PI / 2, 0, 0), .115, .008, glow(Color(.08, .08, .1), 0.0)); for i in 5: var a := (i - 2) * .5; bit(head, Realm.box(.012, .05, .01), Vector3(sin(a) * .145, .13 + cos(a) * .145, -.09), Vector3(0, 0, -a), glow(Color(.9, .92, .95), .5))
		"space": 
			for i in 2: var o := Node3D.new(); head.add_child(o); o.position = Vector3(0, .07, 0); o.rotation = Vector3(.45 - i * .9, 0, .35 * (i * 2 - 1)); ring_(o, Vector3.ZERO, Vector3.ZERO, .15 + i * .03, .0035, glow(Color(1, .8, .45), 1.6)); var p := Node3D.new(); o.add_child(p); var b := SphereMesh.new(); b.radius = .018 - i * .005; b.height = b.radius * 2; bit(p, b, Vector3(.15 + i * .03, 0, 0), Vector3.ZERO, glow([Color(.45, .75, 1), Color(1, .6, .35)][i], 2.4)); p.create_tween().set_loops().tween_property(p, "rotation:y", TAU, 2.4 + i * 1.7).from(0.0)
		"city": var k := CylinderMesh.new(); k.top_radius = .004; k.bottom_radius = .17; k.height = .075; k.radial_segments = 28; bit(head, k, Vector3(0, .155, 0), Vector3(.08, 0, 0), glow(Color(.10, .08, .16), .12)); ring_(head, Vector3(0, .118, 0), Vector3(.08, 0, 0), .168, .005, glow(c, 3.2)); ring_(head, Vector3(0, .15, 0), Vector3(.08, 0, 0), .085, .003, glow(Color(.2, .9, 1), 3.0))
		"forge": for s in [-1, 1]: horn(head, s, c)
		"page": for i in 9: var a := i * TAU / 9; var w := PrismMesh.new(); w.size = Vector3(.058, .085, .006); bit(head, w, Vector3(sin(a) * .07, .165, cos(a) * .07), Vector3(-.12, a, 0), glow(c, .25), true)
		"fall": 
			for j in [[-.17, .165, .0, .075], [-.135, .175, -.045, .05], [-.12, .175, .03, .04], [.17, .165, .0, .06], [.135, .175, -.045, .08], [.12, .175, .03, .045]]: candle(back, Vector3(j[0], j[1], j[2]), j[3])
			for i in 7: var a := i * TAU / 7; candle(head, Vector3(sin(a) * .066, .125, cos(a) * .066), .035 + .025 * (i % 3))
			ring_(head, Vector3(0, .125, 0), Vector3.ZERO, .07, .006, glow(Color(.75, .5, .18), .3))
		"clock": for j in [[head, Vector3(0, .09, -.10), .135, 18, .9], [back, Vector3(-.17, .15, -.03), .06, 12, -2.0], [back, Vector3(.17, .15, -.03), .06, 12, 2.0]]: var n := bit(j[0], Clock.gear(j[2], j[3], 5, .014), j[1], Vector3(PI / 2, 0, 0), glow(Color(.8, .52, .2), .35)); (n.material_override as StandardMaterial3D).metallic = .5; n.create_tween().set_loops().tween_property(n, "rotation:z", TAU * signf(j[4]), 12.0 / absf(j[4])).from(0.0)
		"kitchen": # feelers, and four wings of amber held in lead
			for s in [-1, 1]: var a := Vector3(s * .035, .15, .05); var b := a + Vector3(s * .05, .11, .03); var e := b + Vector3(s * .05, .03, .10); stick(head, a, b, .006, .004, glow(Color(.22, .11, .04), .1)); stick(head, b, e, .004, .003, glow(Color(.22, .11, .04), .1)); var k := SphereMesh.new(); k.radius = .013; k.height = .026; bit(head, k, e, Vector3.ZERO, glow(c, 2.6))
			for s in [-1, 1]: for j in 2: wing(back, s, j, c)
		"library": # a lantern on the back, a rolled page over it, and quills behind the head
			var iron := glow(Color(.09, .07, .06), 0.0); iron.metallic = .4; var wax := glow(Color(1, .62, .22), 4.2); bit(back, Realm.box(.085, .12, .07), Vector3(0, .0, -.155), Vector3.ZERO, wax); for s in [[-1, -1], [1, -1], [-1, 1], [1, 1]]: stick(back, Vector3(s[0] * .052, -.075, -.155 + s[1] * .043), Vector3(s[0] * .052, .075, -.155 + s[1] * .043), .007, .007, iron)
			for y in [-.075, .075]: bit(back, Realm.box(.13, .02, .11), Vector3(0, y, -.155), Vector3.ZERO, iron)
			var roll := CylinderMesh.new(); roll.top_radius = .035; roll.bottom_radius = .035; roll.height = .30; roll.radial_segments = 14; bit(back, roll, Vector3(0, .13, -.13), Vector3(0, 0, PI / 2), glow(Color(.72, .60, .42), .12), true)
			for i in 3: var k := Node3D.new(); k.position = Vector3((i - 1) * .03, .10, -.085); k.rotation = Vector3(-.9, 0, (1 - i) * .55); head.add_child(k); var f := bit(k, Library.quill_(), Vector3(0, .10, 0), Vector3(-PI / 2, 0, 0), glow([Color(.85, .80, .72), Color(.32, .05, .05), Color(.85, .80, .72)][i], .12)); f.scale = Vector3.ONE * .30
			var l := OmniLight3D.new(); l.light_color = c; l.light_energy = .8; l.omni_range = 2.6; l.position = Vector3(0, 0, -.3); back.add_child(l)
		"arena": # a pen as long as an arm on the back, and three small panes of colour
			var o := Node3D.new(); o.position = Vector3(0, .02, -.15); o.rotation = Vector3(0, 0, .72); back.add_child(o); stick(o, Vector3(0, -.30, 0), Vector3(0, .34, 0), .012, .015, glow(Color(.92, .91, .88), .1)); stick(o, Vector3(0, -.36, 0), Vector3(0, -.29, 0), .020, .017, glow(Color(.05, .04, .05), 0.0)); stick(o, Vector3(0, -.50, 0), Vector3(0, -.36, 0), .001, .020, glow(Color(.9, .62, .22), .5))
			for i in 3: bit(o, Realm.box(.055, .075, .006), Vector3(.045, .30 - i * .085, 0), Vector3(0, 0, .25), glow(Arena.DYE[i], 1.0))
			for s in [-1, 1]: for i in 3: stick(head, Vector3(s * .05, .12, -.05), Vector3(s * (.12 + i * .02), .20 - i * .055, -.12 - i * .01), .006, .0008, glow(Color(.03, .03, .035), 0.0)) # loose strokes, not wiped away
		"theatre": # a ruff of glass feathers on the shoulders and a small crown of splinters
			for s in [-1, 1]: for i in 6: var w := PrismMesh.new(); w.size = Vector3(.05, .24 - i * .018, .008); var o := Node3D.new(); o.position = Vector3(s * (.05 + i * .012), .16 - i * .045, -.10); o.rotation = Vector3(-.55, 0, -s * (.35 + i * .30)); back.add_child(o); bit(o, w, Vector3(0, .11, 0), Vector3.ZERO, mirror_(i))
			for i in 7: var a := (i - 3) * .36; var w := PrismMesh.new(); w.size = Vector3(.022, .10 - absf(i - 3) * .016, .006); bit(head, w, Vector3(sin(a) * .085, .175 - absf(i - 3) * .006, cos(a) * .07 - .02), Vector3(-.15, a, -a * .4), mirror_(i))
		"window": var w := QuadMesh.new(); w.size = Vector2(.42, .42); var g := StandardMaterial3D.new(); g.albedo_texture = load("res://tex/rose.webp"); g.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR; g.cull_mode = BaseMaterial3D.CULL_DISABLED; g.emission_enabled = true; g.emission_texture = g.albedo_texture; g.emission_energy_multiplier = 2.0; var n := bit(head, w, Vector3(0, .08, -.11), Vector3.ZERO, g); n.create_tween().set_loops().tween_property(n, "rotation:z", TAU, 24.0).from(0.0)
static func mirror_(i: int) -> StandardMaterial3D: var m := glow([Color(.80, .90, 1), Color(.95, .80, .95), Color(1, .88, .74)][i % 3], .45); m.metallic = .35; m.roughness = .08; return m
static func wing(o: Node3D, s: int, j: int, c: Color) -> void:
	var L := .46 - j * .13; var W := .085 - j * .012; var t := SurfaceTool.new(); t.begin(Mesh.PRIMITIVE_TRIANGLES); t.set_normal(Vector3.BACK); var P := []; for i in 18: var a := TAU * i / 18; P.append(Vector3(L * .5 - cos(a) * L * .5, sin(a) * W * (1 - .35 * cos(a)), 0))
	for i in range(1, 17): for q in [P[0], P[i], P[i + 1]]: t.set_color(c); t.add_vertex(q)
	var m := StandardMaterial3D.new(); m.albedo_color = Color(c, .42); m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.emission_enabled = true; m.emission = c; m.emission_energy_multiplier = .55; m.roughness = .1; m.rim_enabled = true
	var n := Node3D.new(); o.add_child(n); n.position = Vector3(s * .03, .13 - j * .05, -.10); var r0 := Vector3(0, PI if s < 0 else 0.0, 0); n.rotation = r0; var up := .75 - j * .95; var k := Node3D.new(); k.rotation = Vector3(0, .5, up); n.add_child(k); bit(k, t.commit(), Vector3.ZERO, Vector3.ZERO, m); var lead := glow(Color(.16, .09, .04), 0.0)
	for i in 18: stick(k, P[i], P[(i + 1) % 18], .0035, .0035, lead)
	stick(k, P[0], P[9], .004, .002, lead); stick(k, P[0].lerp(P[9], .3), P[6], .003, .002, lead); stick(k, P[0].lerp(P[9], .3), P[12], .003, .002, lead)
	var w := k.create_tween().set_loops(); w.tween_property(k, "rotation:y", .85, .11 + j * .02); w.tween_property(k, "rotation:y", .35, .11 + j * .02); w.tween_interval(.9 + j * .1)
static func pin(h: Hero, bone: String) -> BoneAttachment3D: var b := BoneAttachment3D.new(); b.bone_name = bone; h.skel.add_child(b); h.form_n.append(b); return b
static func glow(c: Color, e: float) -> StandardMaterial3D: var m := StandardMaterial3D.new(); m.albedo_color = c; m.roughness = .45; m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.emission_enabled = e > 0; m.emission = c; m.emission_energy_multiplier = e; return m
static func bit(o: Node3D, w: Mesh, p: Vector3, r: Vector3, m: Material, up := false, slide := 0.0) -> MeshInstance3D: # slide: it turns round its foot, not its middle
	var n := MeshInstance3D.new(); n.mesh = w; n.material_override = m; n.rotation = r; n.position = p + n.basis * Vector3(0, -slide * (w as PrismMesh).size.y if slide else 0.0, 0); n.layers = 3; n.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if up else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.add_child(n); return n
static func ring_(o: Node3D, p: Vector3, r: Vector3, wide: float, thick: float, m: Material) -> void: var t := TorusMesh.new(); t.inner_radius = wide - thick; t.outer_radius = wide + thick; t.rings = 40; t.ring_segments = 8; bit(o, t, p, r, m)
static func stick(o: Node3D, a: Vector3, b: Vector3, r0: float, r1: float, m: Material) -> void:
	var k := CylinderMesh.new(); k.bottom_radius = r0; k.top_radius = r1; k.height = a.distance_to(b); k.radial_segments = 7; k.rings = 1; var d := (b - a).normalized(); var n := bit(o, k, (a + b) / 2, Vector3.ZERO, m); n.basis = Basis(Quaternion(Vector3.UP, d))
static func branch(o: Node3D, p: Vector3, d: Vector3, len: float, n: int, c: Color) -> void: # coral
	var e := p + d.normalized() * len; stick(o, p, e, .0055 * n * .75 + .002, .0055 * (n - 1) * .75 + .002, glow(Color(.85, .45, .38).lerp(c, 1 - n / 3.0), .25 + (3 - n) * .7)); if n > 1: for s in [-1, 1]: branch(o, e, d.rotated(Vector3.BACK, s * .5).rotated(Vector3.RIGHT, .35 * s), len * .72, n - 1, c)
static func candle(o: Node3D, p: Vector3, tall: float) -> void:
	stick(o, p, p + Vector3(0, tall, 0), .0125, .0105, glow(Color(.93, .82, .62), .3)); var s := SphereMesh.new(); s.radius = .0075; s.height = .034; bit(o, s, p + Vector3(0, tall + .018, 0), Vector3.ZERO, glow(Color(1, .66, .22), 5.0))
static func horn(o: Node3D, s: int, c: Color) -> void: # curved, black at the root and burning at the tip
	var p := Vector3(s * .045, .13, .01); var d := Vector3(s * 1.0, .55, -.1).normalized(); for i in 6: var e := p + d * .034; stick(o, p, e, .017 - i * .0026, .0144 - i * .0026, glow(Color(.07, .05, .05).lerp(c, i / 5.0), i * .55)); p = e; d = d.rotated(Vector3.BACK, s * .28)
