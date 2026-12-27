class_name Form
# whoever steps into a pane is poured anew from what that pane is made of: another skin and something on head or back
const F := {
	drowned = {n = "Coral form", i = 1, c = Color(.35, 1, .88)}, quiet = {n = "Porcelain form", i = 2, c = Color(.95, .97, 1)}, space = {n = "Star form", i = 3, c = Color(.62, .7, 1)}, city = {n = "Neon form", i = 4, c = Color(1, .35, .75)},
	forge = {n = "Ember form", i = 5, c = Color(1, .45, .12)}, page = {n = "Paper form", i = 6, c = Color(.95, .86, .68)}, fall = {n = "Candle form", i = 7, c = Color(1, .8, .4)}, window = {n = "Glass form", i = 8, c = Color(1, .75, .9)}}
static var rest := {} # the body of each hero with every point knowing where it is at rest, so that a pattern stays on it when it moves
static func body_(h: Hero) -> ArrayMesh:
	if rest.has(h.cls): return rest[h.cls]
	var A: Array = h.mesh.mesh.surface_get_arrays(0); A[Mesh.ARRAY_CUSTOM0] = (A[Mesh.ARRAY_VERTEX] as PackedVector3Array).to_byte_array().to_float32_array(); var m := ArrayMesh.new()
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
		"window": var w := QuadMesh.new(); w.size = Vector2(.42, .42); var g := StandardMaterial3D.new(); g.albedo_texture = load("res://tex/rose.webp"); g.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA_SCISSOR; g.cull_mode = BaseMaterial3D.CULL_DISABLED; g.emission_enabled = true; g.emission_texture = g.albedo_texture; g.emission_energy_multiplier = 2.0; var n := bit(head, w, Vector3(0, .08, -.11), Vector3.ZERO, g); n.create_tween().set_loops().tween_property(n, "rotation:z", TAU, 24.0).from(0.0)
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
