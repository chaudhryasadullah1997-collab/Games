class_name Decor
# what stands about in the halls, and what lies beyond them. Pieces from kit/ are KayKit's (CC0), aged by a shader
const PAINTED := ["taxi", "kiosk", "fountain"] # ours, with a picture of their own
const CAR := PI / 2 # which way the cars look
static var meshes := {}; static var mats := {}
static func mesh(n: String) -> Mesh:
	if not meshes.has(n): var o: Node = load("res://%s/%s.glb" % ["prop" if n in PAINTED else "kit", n]).instantiate(); meshes[n] = Hero.all_meshes(o)[0].mesh; o.free()
	return meshes[n]
static func mat(R: Realm, tint := Color(.8, .86, .84), dull := .6, moss := .5, glow := 3.0, shine := 0.0) -> ShaderMaterial:
	var id := "%s %.2f %.2f %.1f %.1f" % [tint, dull, moss, glow, shine]; if mats.has(id): mats[id].set_shader_parameter("wav", R.noise); return mats[id]
	var m := ShaderMaterial.new(); m.shader = load("res://sh/kit.gdshader"); for q in [["tint", tint], ["dull", dull], ["moss", moss], ["glow", glow], ["shine", shine], ["wav", R.noise]]: m.set_shader_parameter(q[0], q[1])
	mats[id] = m; return m
# one piece. stop: you walk round it
static func piece(R: Realm, n: String, p: Vector3, turn: float, size: float, m: Material, stop := true) -> MeshInstance3D:
	var i := R.put(mesh(n), Transform3D(Basis(Vector3.UP, turn).scaled(Vector3.ONE * size), p), m); i.lod_bias = .5; i.visibility_range_end = 110
	if stop: var b := mesh(n).get_aabb(); var c := b.get_center() * size; c.y = 0; R.blocks_.append({c = p + c.rotated(Vector3.UP, turn), x = b.size.x * size * .5, z = b.size.z * size * .5, a = turn})
	return i
const BIG := {drowned = [["coffin", 1.0], ["coffin_decorated", 1.0], ["grave_A", 1.0], ["grave_B", 1.0], ["tree_dead_large", 1.5], ["shrine_candles", 1.2], ["plaque_candles", 1.0], ["tree_dead_medium", 1.6], ["fence_broken", .8], ["post_skull", .85]], quiet = [["tree_dead_large", 1.8], ["tree_dead_medium", 1.8], ["grave_A", 1.1], ["coffin", 1.0], ["arch", 1.1], ["shrine_candles", 1.3], ["tree_dead_small", 1.8], ["grave_B", 1.2]], window = [["shrine_candles", 1.3], ["plaque_candles", 1.1]], forge = [["crates_stacked", .8], ["barrel_small_stack", .9], ["column", 1.8], ["post_skull", .85], ["crates_stacked", 1.0]], space = [["rocks_B", 1.3], ["rock_B", 2.4], ["rocks_A", 1.5], ["solarpanel", 3.0], ["rocks_B", 1.0]], city = [["fountain", 4.2], ["taxi", 1.75], ["kiosk", 4.0], ["car_sedan", 4.8], ["taxi", 1.75], ["dumpster", 4.4], ["car_hatchback", 4.8], ["car_stationwagon", 4.8], ["box_A", 5.0], ["car_police", 4.8]]}
const TINY := {drowned = ["bone_A", "skull", "candle_triple", "bone_A", "gravemarker_B", "ribcage"], quiet = ["bone_A", "skull", "gravemarker_A", "candle_triple", "gravemarker_B"], window = ["candle_triple", "candle_triple", "bone_A"], forge = ["bone_A", "skull", "coin_stack_large"], space = ["rock_A", "rock_B"], city = ["trash_A", "trash_B", "box_B", "trash_A"]}
static func clutter(R: Realm, k: int, rng: RandomNumberGenerator, free: Callable) -> void:
	var H: Dictionary = R.halls[k]; var id: String = R.plan.id; if not BIG.has(id): return
	var city := id == "city"; var few: bool = Fx.root.touch; var last: bool = k == R.halls.size() - 1; var m := look_mat(R, id); var set_: Array = BIG[id]; var spots := []; var n := int(H.r * (.62 if not last else .42))
	for i in n * 6: # never in the middle, never in the way in or out
		if spots.size() >= n: break
		var a := rng.randf() * TAU; var far: float = H.r * rng.randf_range(.42 if not last else .7, .93); var p: Vector3 = Realm.ring_pos(H.c, far, a); if not free.call(a, .34) or spots.any(func(q): return q.distance_to(p) < 4.2) or R.lands.any(func(q): return q.distance_to(p) < 8) or H.lamps.any(func(l): return l.p.distance_to(p) < 3.6) or R.pit_at(p, 2.6) or R.stands.any(func(q): return q.distance_to(p) < 4.5): continue
		spots.append(p); var s: Array = set_[(i + spots.size()) % set_.size()]; p.y = H.c.y + maxf(R.ground(p.x, p.z), .1); var turn := -a + PI / 2 + rng.randf_range(-.5, .5) if not city else (rng.randi() % 4) * PI / 2 + rng.randf_range(-.3, .3)
		piece(R, s[0], p, turn, s[1] * rng.randf_range(.92, 1.08), car(R, rng) if s[0].begins_with("car") else (Hero.paint_mat(s[0], 2.2) if s[0] in PAINTED else m))
		if s[0] in PAINTED: Things.lamp(R, p + Vector3(0, 2.4, 0), {taxi = Color(1, .6, .3), kiosk = Color(.5, .85, 1), fountain = Color(1, .85, .6)}[s[0]], 1.6, 5.5)
		if s[0] in ["shrine_candles", "plaque_candles"]: Things.lamp(R, p + Vector3(0, 1.7, 0), Color(1, .6, .25), 1.7, 4.5)
	var L := {}; for i in (26 if few else 60) if not last else 34: # bones, candles, rubbish
		var a := rng.randf() * TAU; var p: Vector3 = Realm.ring_pos(H.c, H.r * sqrt(rng.randf_range(.12, .97)), a); p.y = H.c.y + maxf(R.ground(p.x, p.z), .1); var t: String = TINY[id][rng.randi() % TINY[id].size()]; if not L.has(t): L[t] = []
		var s := rng.randf_range(.5, .9) * (4.6 if city else (.5 if id == "space" else (.45 if t in ["coin_stack_large"] else 1.0))); L[t].append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * s), p + (Vector3(0, .12, 0) if t in ["bone_A", "ribcage"] else Vector3.ZERO)))
	for t in L: R.many(mesh(t), L[t], m, false)
	hearths(R, k, rng, free)
	if id in ["drowned", "quiet"]: reeds(R, H, rng, spots, 160 if few else 420, id == "quiet")
	if id in ["space", "window"]: crystals(R, H, rng, 9 if few else 18, id == "window")
# big fires at the edge of a hall. Knock somebody into one and they burn
const HEARTH := {drowned = Color(1, .42, .12), quiet = Color(1, .30, .08), forge = Color(1, .36, .06), city = Color(1, .46, .14), space = Color(.36, .55, 1), window = Color(.72, .42, 1)}
static func hearths(R: Realm, k: int, rng: RandomNumberGenerator, free: Callable) -> void:
	var H: Dictionary = R.halls[k]; var id: String = R.plan.id; var n := 5 if not Fx.root.touch else 3; var a0 := rng.randf() * TAU
	for i in n:
		var a := a0 + TAU * i / n; if not free.call(a, .36): a += .5
		var p: Vector3 = Realm.ring_pos(H.c, H.r * .955, a); p.y = H.c.y + maxf(R.ground(p.x, p.z), .1); if not free.call(a, .3) or R.pit_at(p, 1.6) or R.lands.any(func(q): return q.distance_to(p) < 4) or H.lamps.any(func(l): return l.p.distance_to(p) < 2): continue
		var top := 1.35; if id == "city": piece(R, "barrel_large", p, a, 1.0, mat(R, Color(.42, .24, .18), .3, 0.0, 0.0, .6)); top = mesh("barrel_large").get_aabb().end.y
		else:
			if not meshes.has("brazier"): var o: Node = load("res://prop/brazier.glb").instantiate(); meshes.brazier = Hero.all_meshes(o)[0].mesh; o.free()
			var b := mesh("brazier").get_aabb(); var s := 1.5 / b.size.y; piece(R, "brazier", p - Vector3(0, b.position.y * s, 0), a, s, Hero.paint_mat("brazier", 2.4))
		var f := Fx.flame(3.0); f.position = p + Vector3(0, top - .15, 0); Fx.tint(f, HEARTH[id]); R.add_child(f); R.hearths.append(p)
		var l := Things.lamp(R, p + Vector3(0, top + .9, 0), HEARTH[id].lerp(Color(1, .7, .4) if id != "space" else Color.WHITE, .25), 4.2, 9.0); l.shadow_enabled = false; l.distance_fade_enabled = true; l.distance_fade_begin = 28; l.distance_fade_length = 6
static func look_mat(R: Realm, id: String) -> ShaderMaterial: return {drowned = mat(R), quiet = mat(R, Color(.9, .9, .92), .95, .1, 4.0), window = mat(R, Color(.8, .78, .9), .7, .1), forge = mat(R, Color(.62, .5, .46), .5, 0.0), space = mat(R, Color(.42, .46, .66), .7, 0.0, 1.0), city = mat(R, Color(.62, .64, .68), .3, 0.0, .6)}[id]
static func car(R: Realm, rng: RandomNumberGenerator) -> ShaderMaterial: return mat(R, [Color(.42, .44, .5), Color(.3, .34, .46), Color(.55, .36, .3), Color(.26, .27, .3)][rng.randi() % 4] * 1.35, .08, 0.0, 0.0, 1.0)
static var blade: ArrayMesh
static func reed() -> ArrayMesh:
	if not blade:
		var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES)
		for i in 9: var a := i * 2.4; var o := Vector3(cos(a), 0, sin(a)) * (.03 + .16 * fmod(i * .37, 1.0)); var d := Vector3(cos(a * 1.7), 0, sin(a * 1.7)) * .03; var tip := o * 2.2 + Vector3(0, .42 + .4 * fmod(i * .61, 1.0), 0); for q in [[o - d, 0.0], [o + d, 0.0], [tip, 1.0]]: s.set_uv(Vector2(0, q[1])); s.set_color(Color.WHITE); s.set_normal(Vector3.UP); s.add_vertex(q[0])
		blade = s.commit()
	return blade
static func reeds(R: Realm, H: Dictionary, rng: RandomNumberGenerator, near: Array, n: int, pale: bool) -> void:
	var L := []; for i in n: # in clumps: along the edge and round whatever stands
		var p: Vector3 = Realm.ring_pos(H.c, H.r * rng.randf_range(.88, 1.0), rng.randf() * TAU) if i % 3 or near.is_empty() else near[rng.randi() % near.size()] + Vector3(rng.randfn(0, .9), 0, rng.randfn(0, .9)); p.y = H.c.y + maxf(R.ground(p.x, p.z), .08); L.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3(1, rng.randf_range(.6, 1.5), 1) * rng.randf_range(.8, 1.4)), p))
	var m := ShaderMaterial.new(); m.shader = load("res://sh/grass.gdshader"); if pale: m.set_shader_parameter("low", Color(.05, .05, .055)); m.set_shader_parameter("high", Color(.34, .34, .36))
	R.many(reed(), L, m, false)
static func crystal(seed_: int) -> ArrayMesh: # a few long splinters out of one foot
	var L := []; var r := RandomNumberGenerator.new(); r.seed = seed_; for i in 6: var h := r.randf_range(.7, 2.2); var b := Basis(Vector3(r.randfn(), 0, r.randfn()).normalized(), r.randf_range(.0, .55)); L.append([Realm.cyl(.2, .13, h, 6), Transform3D(b, b * Vector3(0, h / 2, 0))]); L.append([Realm.cyl(.13, .0, .32, 6), Transform3D(b, b * Vector3(0, h + .16, 0))])
	return Realm.glue(L)
static func glow_mat(c: Color, e := 1.6) -> StandardMaterial3D: var m := StandardMaterial3D.new(); m.albedo_color = c.darkened(.45); m.emission_enabled = true; m.emission = c; m.emission_energy_multiplier = e; m.roughness = .08; m.metallic_specular = .9; m.rim_enabled = true; m.rim = 1.0; return m
static func crystals(R: Realm, H: Dictionary, rng: RandomNumberGenerator, n: int, all: bool) -> void:
	var C := [Color(.25, .65, 1), Color(.72, .3, 1), Color(.2, .95, .85)] if not all else [Color(1, .5, .25), Color(.3, .8, 1), Color(.8, .4, 1), Color(.4, 1, .6)]
	for j in C.size(): var L := []; for i in n / C.size() + 1: var a := rng.randf() * TAU; L.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(.5, 1.25)), Realm.ring_pos(H.c, H.r + rng.randf_range(-.1, .9), a) + Vector3(0, .1, 0)))
	for j in C.size():
		var L := []; for i in n / C.size() + 1: var a := rng.randf() * TAU; var p: Vector3 = Realm.ring_pos(H.c, H.r + rng.randf_range(.1, 1.0), a) + Vector3(0, .1, 0); L.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(.5, 1.3)), p)); if i == 0: Things.lamp(R, p + Vector3(0, 1.6, 0), C[j], 2.2, 6)
		R.many(crystal(j + 3), L, glow_mat(C[j], .4), false)

# ---- lamps of the newer panes. the same parts as an old lantern: light, fire, where it stands ----
static func lamp(R: Realm, p: Vector3) -> Dictionary:
	var id: String = R.plan.id; var at := p; var l: Light3D; var f := Fx.flame(.5)
	match id:
		"city":
			var c := (R.halls[maxi(0, R.halls.size() - 1)].c as Vector3); for H in R.halls: if p.distance_to(H.c) < c.distance_to(p): c = H.c
			var a := atan2(-(c - p).z, (c - p).x); piece(R, "streetlight", p, a + PI, 5.6, mat(R, Color(.4, .42, .45), .8, 0.0, 6.0), false); at = p + Vector3(cos(a), 0, -sin(a)) * 1.1 + Vector3(0, 5.1, 0); var s := SpotLight3D.new(); s.spot_range = 14; s.spot_angle = 58; s.spot_attenuation = .5; s.light_specular = .3; s.light_color = [Color(1, .84, .64), Color(.45, .85, 1), Color(1, .84, .64), Color(1, .5, .72)][absi(int(p.x * 3 + p.z * 5)) % 4]; s.rotation.x = -PI / 2; l = s; f.visible = false
		"space":
			R.put(crystal(9), Transform3D(Basis().scaled(Vector3.ONE * .8), p), glow_mat(Color(.35, .8, 1), 1.3), false); at = p + Vector3(0, 2.3, 0); l = OmniLight3D.new(); l.light_color = Color(.4, .75, 1); l.omni_range = 8; f.visible = false; Fx.tint(f, Color(.3, .7, 1)); f.visible = true
		_:
			R.put(Realm.glue([[Realm.cyl(.5, .32, .3, 8), Realm.at_(0, .1, 0)], [Realm.cyl(.12, .1, 1.0, 8), Realm.at_(0, .7, 0)], [Realm.cyl(.24, .62, .5, 8), Realm.at_(0, 1.35, 0)]]), Transform3D(Basis(), p), mat(R, Color(.2, .17, .16), .8, 0.0), true); at = p + Vector3(0, 1.75, 0); l = OmniLight3D.new(); l.light_color = Color(1, .42, .12); l.omni_range = 8; f.queue_free(); f = Fx.flame(1.7)
	l.position = at; l.light_volumetric_fog_energy = .5 if id == "city" else 1.4; l.distance_fade_enabled = true; l.distance_fade_begin = 32; l.distance_fade_length = 8; R.add_child(l); f.position = at - Vector3(0, .14, 0); R.add_child(f); return {p = p, on = true, light = l, fire = f, lock = 0.0, k = 4.4 if id == "city" else 1.3}
static func beam_mat(c: Color) -> StandardMaterial3D: var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.albedo_color = c; m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.disable_fog = true; return m

# ---- outside: the sky between the stars ----
static func space(R: Realm) -> void:
	var rng := RandomNumberGenerator.new(); rng.seed = 5; var rocks := [Realm.rock(1), Realm.rock(2), Realm.rock(3)]; var L := [[], [], []]; var m := R.smat(Color(.34, .36, .5), "block", .12, .7)
	for H in R.halls:
		for i in 90: var a := rng.randf() * TAU; var d: float = H.r + rng.randf_range(2.5, 26); var s := rng.randf_range(.5, 3.2) * (1.0 if d < H.r + 8 else 1.8); L[i % 3].append(Transform3D(Basis.from_euler(Vector3(rng.randf() * 6, rng.randf() * 6, rng.randf() * 6)).scaled(Vector3.ONE * s), Realm.ring_pos(H.c, d, a) + Vector3(0, rng.randf_range(-14, -2.5) + (5.0 if sin(a) < -.3 else 0.0), 0)))
		for i in 5: var a := rng.randf_range(PI * 1.1, PI * 1.9); piece(R, "arch", Realm.ring_pos(H.c, H.r + rng.randf_range(3, 7), a) + Vector3(0, rng.randf_range(-1.5, 1.5), 0), -a + PI / 2 + rng.randf_range(-.4, .4), rng.randf_range(1.6, 2.6), mat(R, Color(.42, .46, .66), .7, 0.0), false).rotation.z = rng.randf_range(-.5, .5)
		var cone := Realm.cyl(1.5, H.r + 1.0, 12, 24); cone.cap_top = false; var under: MeshInstance3D = R.put(cone, Transform3D(Basis(), H.c - Vector3(0, 6.4, 0)), m) # the island ends below
		under.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for i in 3: R.many(rocks[i], L[i], m, false)
# ---- outside: a real street at night ----
static func city(R: Realm) -> void:
	var rng := RandomNumberGenerator.new(); rng.seed = 21; var p := PlaneMesh.new(); p.size = Vector2(560, 560); var road := R.floor_mat(Vector4(9999, 9999, 0, 0)); R.cut(road); R.put(p, Realm.at_(0, .185, -90), road, false); var B := []; var tall := []; var fm := ShaderMaterial.new(); fm.shader = load("res://sh/facade.gdshader"); fm.set_shader_parameter("wav", R.noise); var walk := R.smat(Color(.62, .64, .68), "block", .5, .5); var m := look_mat(R, "city")
	for k in R.halls.size():
		var H: Dictionary = R.halls[k]; var gaps := []; for L in R.links: if k in [L.a, L.b]: gaps.append(R.dir(k, L.b if L.a == k else L.a))
		R.put(Realm.tube(H.r + .5, H.r + 5.5, .22), Transform3D(Basis(), H.c + Vector3(0, .22, 0)), walk, false)
		var clear := func(p: Vector3, m_: float) -> bool: return R.halls.all(func(o): return o == H or Vector2(p.x - o.c.x, p.z - o.c.z).length() > o.r + m_) # no house in the next square
		var a := PI * .98; while a < PI * 2.02:
			var w := rng.randf_range(9, 13); var h := rng.randf_range(13, 27); var d: float = H.r + 5.6 + 4.5; if gaps.all(func(g): return absf(angle_difference(a, g)) > .3) and clear.call(Realm.ring_pos(H.c, d, a), 9.0): B.append(Transform3D(Basis(Vector3.UP, -a - PI / 2).scaled(Vector3(w, h, 9)), Realm.ring_pos(H.c, d, a) + Vector3(0, h / 2, 0)))
			if rng.randf() < .7 and clear.call(Realm.ring_pos(H.c, d + 14, a), 14.0): tall.append(Transform3D(Basis(Vector3.UP, -a - PI / 2).scaled(Vector3(12, h + 18, 12)), Realm.ring_pos(H.c, d + 14, a) + Vector3(0, h / 2 + 9, 0)))
			if rng.randf() < .5 and gaps.all(func(g): return absf(angle_difference(a, g)) > .3): sign_(R, Realm.ring_pos(H.c, H.r + 5.2, a) + Vector3(0, rng.randf_range(4.2, 6), 0), a, rng)
			a += w / d
		for i in 26: # what keeps you in: cars nose to tail, fences
			var b := i * TAU / 26; if not gaps.all(func(g): return absf(angle_difference(b, g)) > .24): continue
			var q: Vector3 = Realm.ring_pos(H.c, H.r + 1.35, b) + Vector3(0, .2, 0); if i % 3 != 2: piece(R, ["car_sedan", "car_taxi", "car_hatchback", "car_stationwagon", "car_police"][rng.randi() % 5], q, -b + rng.randf_range(-.12, .12), 4.8, car(R, rng), false)
			else: piece(R, "fence", q, -b - PI / 2, .9, m, false)
		for g in gaps: for s in [-1, 1]: piece(R, "trafficlight_A", Realm.ring_pos(H.c, H.r + .7, g + s * .2) + Vector3(0, .2, 0), -g + PI, 6.0, mat(R, Color(.45, .47, .5), .3, 0.0, 5.0), false)
	R.many(Realm.box(1, 1, 1), B, fm); R.many(Realm.box(1, 1, 1), tall, fm, false)
	for L in R.links: var A: Dictionary = R.halls[L.a]; var C: Dictionary = R.halls[L.b]; var a: float = R.dir(L.a, L.b); var mid_: Vector3 = (A.c + C.c) / 2; R.put(Realm.box(A.c.distance_to(C.c) - A.r - C.r + 4, .02, 9), Transform3D(Basis(Vector3.UP, -a), mid_ + Vector3(0, .19, 0)), R.floor_mat(Vector4(mid_.x, mid_.z, .01, a)), false)
static func sign_(R: Realm, p: Vector3, a: float, rng: RandomNumberGenerator) -> void:
	var t := Label3D.new(); t.text = ["OPEN", "BAR", "24 H", "GLASS", "HOTEL", "LAMPS\nREPAIRED", "TAXI", "ISAUDE & CO", "NIGHT CAFE", "KEYS", "CINEMA"][rng.randi() % 11]; t.font = load("res://ui/a8.ttf"); t.font_size = 96; t.pixel_size = .011; t.outline_size = 0; var c := Color.from_hsv([.97, .53, .08, .82, .4][rng.randi() % 5], .72, 1.0); t.modulate = c * 2.2; t.modulate.a = 1; t.position = p; t.rotation.y = -a - PI / 2; t.shaded = false; R.add_child(t); Things.lamp(R, p - Realm.ring_pos(Vector3.ZERO, 1.6, a) - Vector3(0, 1.5, 0), c, 3.2, 8)
# ---- outside: iron and fire ----
static func forge(R: Realm) -> void:
	var p := PlaneMesh.new(); p.size = Vector2(560, 560); R.put(p, Realm.at_(0, -2.4, -90), R.floor_mat(Vector4(9999, 9999, 0, 0), true), false)
	for H in R.halls: for i in 4: var l := OmniLight3D.new(); l.position = Realm.ring_pos(H.c, H.r + 4.5, PI + (i + .5) * PI / 4) - Vector3(0, .6, 0); l.light_color = Color(1, .32, .06); l.light_energy = 7; l.omni_range = 14; l.distance_fade_enabled = true; l.distance_fade_begin = 40; R.add_child(l)
