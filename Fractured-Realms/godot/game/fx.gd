extends Node
# sounds, sparks, broken glass, trails, light flashes, numbers. Everything here cleans itself up.
var root: Node3D; var side := false; var ball: SphereMesh; var orb_m: Material; var shake := 0.0; var quality := 2; var snd := {}; var last := {}; var tri: ArrayMesh; var spark_m: Material; var glass_m: Material; var arcs := {}; var mus: Array = []; var songs := {}; var fading: Tween; var vol := .8; var shaky := 1.0; var numbers := true; var quad: QuadMesh; var glow_m: ShaderMaterial; var slash_m: ShaderMaterial; var warn_m: ShaderMaterial; var pillar_m: ShaderMaterial; var scorch_m: ShaderMaterial; var glint_m: ShaderMaterial; var pools: Array = []; var font: Font; var dart: ArrayMesh; var dart_m: StandardMaterial3D; var punch := 0.0 # punch: the picture jumps closer for a moment

func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS
	for f in ["bell", "boom", "whoof", "bow", "crit", "dash", "die", "fell", "finish", "fire", "growl", "heavy", "hit", "hurt", "laser", "mend", "needle", "parry", "pickup", "power", "roar", "shatter", "shot", "slam", "step", "swing", "tick", "ui"] + VOICES.map(func(v): return "roar_" + v):
		snd[f] = ["", 0, 1, 2, 3].map(func(i): return "res://snd/%s%s.wav" % [f, i]).filter(func(p): return ResourceLoader.exists(p)).map(func(p): return load(p))
	AudioServer.add_bus_effect(0, AudioEffectHardLimiter.new())
	snd.flick = snd.pickup
	for i in 28: var p := AudioStreamPlayer3D.new(); p.unit_size = 14; p.max_distance = 60; p.panning_strength = .7; p.attenuation_filter_cutoff_hz = 20500; add_child(p); pools.append(p)
	AudioServer.add_bus(); AudioServer.set_bus_name(1, "Music"); for i in 2: var m := AudioStreamPlayer.new(); m.bus = "Music"; m.volume_db = -60; add_child(m); mus.append(m)
	AudioServer.add_bus(); AudioServer.set_bus_name(2, "Voice"); mouth.bus = "Voice"; add_child(mouth)
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1)
	var V := [Vector3(0, .5, 0), Vector3(.16, -.1, .05), Vector3(-.13, -.32, 0), Vector3(-.02, -.05, -.07)]
	for t in [[0, 1, 3], [1, 2, 3], [2, 0, 3], [0, 2, 1]]: for i in t: s.add_vertex(V[i])
	s.generate_normals(); tri = s.commit()
	var g := StandardMaterial3D.new(); g.vertex_color_use_as_albedo = true; g.roughness = .08; g.metallic_specular = 1; g.rim_enabled = true; g.rim = 1; g.emission_enabled = true; g.emission = Color(.5, .6, .9); g.emission_energy_multiplier = .22; glass_m = g
	spark_m = mat("spark"); s = SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES) # a thin splinter of light, thickest near its head
	for i in 4: var a := Vector3(cos(i * PI / 2), 0, sin(i * PI / 2)) * .035 + Vector3(0, .22, 0); var b := Vector3(cos((i + 1) * PI / 2), 0, sin((i + 1) * PI / 2)) * .035 + Vector3(0, .22, 0); for q in [Vector3(0, .5, 0), a, b, Vector3(0, -.5, 0), b, a]: s.add_vertex(q)
	dart = s.commit(); dart_m = StandardMaterial3D.new(); dart_m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; dart_m.vertex_color_use_as_albedo = true; dart_m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; dart_m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; dart_m.cull_mode = BaseMaterial3D.CULL_DISABLED; dart_m.disable_fog = true
	quad = QuadMesh.new(); quad.size = Vector2.ONE * 2; font = load("res://ui/grenze.ttf")
	ball = SphereMesh.new(); ball.radius = 1; ball.height = 2; ball.radial_segments = 16; ball.rings = 8; orb_m = mat("orb"); glow_m = mat("flat"); slash_m = mat("slash"); warn_m = mat("warn"); pillar_m = mat("pillar"); scorch_m = mat("scorch"); glint_m = mat("glint")

var shaders := {} # held on to: a shader nobody uses for a moment would be made again from nothing at the next blow
func mat(n: String) -> ShaderMaterial:
	var m := ShaderMaterial.new(); if not shaders.has(n): shaders[n] = load("res://sh/%s.gdshader" % n)
	m.shader = shaders[n]; return m

const VOICES := ["drowned", "page", "quiet", "fall", "space", "city", "forge", "clock", "kitchen", "library", "arena", "theatre"] # every boss roars with its own voice and has its own music (tools/bossmusic.py)
var beast := "" # who rules this hall
func sound(n: String, p := Vector3.INF, v := 0.0, pitch := 1.0) -> void:
	if n == "roar" and beast: n = "roar_" + beast
	var now := Time.get_ticks_msec(); if not snd.has(n) or now - last.get(n, -99) < 35: return
	last[n] = now; for a in pools: if not a.playing: a.stream = snd[n].pick_random(); a.volume_db = v; a.pitch_scale = pitch * randf_range(.95, 1.06); a.global_position = p if p != Vector3.INF else get_viewport().get_camera_3d().global_position; a.play(); return
func music(n: String) -> void:
	if n and not songs.has(n): songs[n] = load("res://snd/music_%s.ogg" % n)
	var f: AudioStream = songs.get(n)
	if mus[0].stream == f and mus[0].playing: return
	mus.reverse(); mus[0].stream = f; mus[0].pitch_scale = 1.0; if f: f.loop = true; mus[0].play()
	if fading: fading.kill()
	var t := create_tween().set_parallel(); fading = t; t.tween_property(mus[0], "volume_db", -7.0, 1.6).from(-40.0); t.tween_property(mus[1], "volume_db", -60.0, 1.6); t.chain().tween_callback(mus[1].stop)

var lines := {}; var mouth := AudioStreamPlayer.new(); var hush := 0.0
func say(n: String) -> float: # one voice at a time, the music steps back for it. how long it takes
	var p := "res://vo/%s.ogg" % n; if not ResourceLoader.exists(p): return 0.0
	if not lines.has(n): lines[n] = load(p) # kept: the mixer may still hold on to the last one
	mouth.stop(); mouth.stream = lines[n]; mouth.play(); return mouth.stream.get_length()
func set_voice(v: float) -> void: AudioServer.set_bus_volume_db(2, linear_to_db(maxf(v * 1.6, .0001)))
func set_music(v: float) -> void: AudioServer.set_bus_volume_db(1, linear_to_db(maxf(v * 1.25, .0001)))
func _process(dt: float) -> void:
	punch *= exp(-dt * 7); shake = maxf(0, shake - dt * (3.0 + shake * 3)); hush = move_toward(hush, 1.0 if mouth.playing else 0.0, dt * 2.5); if mus and not (fading and fading.is_running()) and mus[0].playing: mus[0].volume_db = -7.0 - 8.0 * hush
func after(node: Node, t: float) -> void: get_tree().create_timer(t, false).timeout.connect(func(): if is_instance_valid(node): node.queue_free())

func parts(p: Vector3, n: int, life: float, mesh: Mesh, m: Material) -> CPUParticles3D:
	var c := CPUParticles3D.new(); c.amount = maxi(1, n if quality > 0 else n / 2); c.lifetime = life; c.one_shot = true; c.explosiveness = 1; c.mesh = mesh; c.material_override = m; c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; c.position = p; c.direction = Vector3.UP; c.spread = 85; c.lifetime_randomness = .4; root.add_child(c); c.emitting = true; after(c, life + .2)
	c.layers = 0; get_tree().process_frame.connect(func(): if is_instance_valid(c): c.layers = 1, CONNECT_ONE_SHOT); return c # its first frame is one big white square
func shards(p: Vector3, n: int, col: Color, v := 5.0, size := 1.0, d := Vector3.UP) -> void:
	var c := parts(p, n, 1.1, tri, glass_m); c.direction = d; c.spread = 70; c.initial_velocity_min = v * .3; c.initial_velocity_max = v; c.gravity = Vector3(0, -13, 0); c.scale_amount_min = .18 * size; c.scale_amount_max = .62 * size; c.color = col.lightened(.25); c.angular_velocity_min = -500; c.angular_velocity_max = 500; c.angle_max = 360; c.particle_flag_rotate_y = true; c.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE; c.emission_sphere_radius = .3 * size; c.particle_flag_align_y = true
	var k := Curve.new(); k.add_point(Vector2(0, 1)); k.add_point(Vector2(.7, .9)); k.add_point(Vector2(1, 0)); c.scale_amount_curve = k
func sparks(p: Vector3, n: int, col: Color, v := 5.0, size := .12, d := Vector3.UP, g := -9.0) -> void:
	var c := parts(p, n, .6, quad, spark_m); c.direction = d; c.spread = 60; c.initial_velocity_min = v * .3; c.initial_velocity_max = v; c.gravity = Vector3(0, g, 0); c.scale_amount_min = size * .4; c.scale_amount_max = size; c.damping_min = 2; c.damping_max = 5; c.color = col; var k := Curve.new(); k.add_point(Vector2(0, 1)); k.add_point(Vector2(1, 0)); c.scale_amount_curve = k
# splinters of light that fly off a blow, along the way it went
func darts(p: Vector3, n: int, col: Color, v: float, d: Vector3, wide := 38.0, size := 1.0) -> void:
	var c := parts(p, n, .32, dart, dart_m); c.direction = d; c.spread = wide; c.initial_velocity_min = v * .35; c.initial_velocity_max = v; c.gravity = Vector3(0, -6, 0); c.damping_min = v * 1.2; c.damping_max = v * 2.2; c.particle_flag_align_y = true; c.scale_amount_min = .5 * size; c.scale_amount_max = 1.5 * size; c.color = Color(col.r * 2.4, col.g * 2.4, col.b * 2.4); var k := Curve.new(); k.add_point(Vector2(0, 1)); k.add_point(Vector2(.5, .8)); k.add_point(Vector2(1, 0)); c.scale_amount_curve = k
func flame(k: float) -> Flame: var f := Flame.make("flame", k * .62); return f
# simulated fire that plays once, in any colour; d: which way it goes
func flip(kind: String, p: Vector3, size: float, col: Color, t := .6, d := Vector3.ZERO, smoke := 1.0) -> void:
	if dots: return
	var f := Flame.make(kind, size * (.8 if kind == "burst" else 1.0), col).aim(d); f.position = p; f.set_instance_shader_parameter("smoke", smoke); f.set_instance_shader_parameter("t", 0.0); if d == Vector3.ZERO: f.set_instance_shader_parameter("turn", randf() * TAU)
	root.add_child(f); var w := f.create_tween(); w.tween_method(func(v): f.set_instance_shader_parameter("t", v), 0.0, 1.0, t); w.tween_callback(f.queue_free)
# a wall of fire that rolls outward over the floor
func roll(p: Vector3, r: float, col: Color, t: float) -> void:
	if dots: return
	var o := randf() * TAU; for j in 3: var far := r * (.3 + .33 * j); for i in 5 + j * (2 if quality else 1): var a := o + (i + j * .5) * TAU / (5 + j * (2 if quality else 1)); var d := Vector3(cos(a), 0, sin(a)); root.later(t * (.1 + .33 * j), flip.bind("jet" if i % 2 else "burst", p + d * far + Vector3(0, .5, 0), r * (.36 + .06 * j), col, .62, d + Vector3(0, 1.5, 0), .5))
	light(p + Vector3(0, 1.8, 0), col, 13, r * 2.2, .5, t); sparks(p + Vector3(0, .4, 0), 16, Color(1, .6, .25), 7, .1, Vector3.UP, -7)
func spray(k: float) -> CPUParticles3D:
	var c := CPUParticles3D.new(); c.amount = 22; c.lifetime = .75; c.mesh = quad; c.material_override = spark_m; c.direction = Vector3.UP; c.spread = 12; c.initial_velocity_min = .7 * k; c.initial_velocity_max = 1.5 * k; c.gravity = Vector3(0, 1.4, 0); c.scale_amount_min = .13 * k; c.scale_amount_max = .3 * k; c.emission_shape = CPUParticles3D.EMISSION_SHAPE_SPHERE; c.emission_sphere_radius = .11 * k; c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var g := Gradient.new(); g.set_color(0, Color(1, .66, .26, .75)); g.set_color(1, Color(.7, .08, .02, 0)); g.add_point(.45, Color(1, .32, .07, .5)); c.color_ramp = g; var u := Curve.new(); u.add_point(Vector2(0, .8)); u.add_point(Vector2(1, .15)); c.scale_amount_curve = u; return c

func light(p: Vector3, col: Color, e := 4.0, r := 6.0, t := .25, hold := 0.0) -> void: # hold: how long it burns before it dies down
	var l := OmniLight3D.new(); l.position = p; l.light_color = col; l.light_energy = e; l.omni_range = r; root.add_child(l); var w := l.create_tween(); w.tween_property(l, "light_energy", 0.0, t).set_delay(hold); w.tween_callback(l.queue_free)

# a mesh lying in the world that lives t seconds while its shader value `t` runs from 0 to 1
func show_mesh(mesh: Mesh, m: Material, at: Transform3D, t: float, col: Color, key := "t") -> MeshInstance3D:
	var i := MeshInstance3D.new(); i.mesh = mesh; i.material_override = m; i.transform = at; i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; root.add_child(i); i.set_instance_shader_parameter("col", col)
	if t > 0: var w := i.create_tween(); w.tween_method(func(v): i.set_instance_shader_parameter(key, v), 0.0, 1.0, t); w.tween_callback(i.queue_free)
	return i
# ring sector: wide radians, from r*k to r, a little cupped
func sector(wide: float, k: float) -> ArrayMesh:
	var id := "%.2f %.2f" % [wide, k]; if arcs.has(id): return arcs[id]
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); var n := maxi(12, int(wide * 14))
	for i in n: for q in [[i, 0], [i + 1, 0], [i + 1, 1], [i, 0], [i + 1, 1], [i, 1]]: var u: float = q[0] / float(n); var a := (u - .5) * wide; var r := lerpf(k, 1.0, q[1]); s.set_uv(Vector2(u, q[1])); s.add_vertex(Vector3(sin(a) * r, (1 - q[1]) * .12, cos(a) * r))
	arcs[id] = s.commit(); return arcs[id]
func slash(p: Vector3, d: Vector3, r: float, wide: float, col: Color, flip := false, tilt := .25, t := .3) -> void:
	if root and root.get("realm") is Theatre and root.realm.mine(p): root.realm.twin(func(): slash(root.realm.m(p), Theatre.md(d), r, wide, col, not flip, tilt, t))
	if dots: px("spin" if wide > 5 else "slash", p + Vector3(0, .1, 0), r * (.5 if wide > 5 else .62), d.x < 0, col.lerp(Color.WHITE, .55)); return
	if side: # upright, with the arc over and under the arm
		var b2 := Basis(Vector3.UP * (-1.0 if flip else 1.0), Vector3.BACK * signf(d.x), Vector3(signf(d.x), 0, 0)); show_mesh(sector(minf(wide, 6.0), .42), slash_m, Transform3D(b2.scaled_local(Vector3.ONE * r), p + Vector3(0, 1.0, .2)), t, col); return
	var b := Basis(Vector3.UP, atan2(d.x, d.z)) * Basis(Vector3.BACK, tilt * (-1.0 if flip else 1.0)); if flip: b = b * Basis.from_scale(Vector3(-1, 1, 1))
	show_mesh(sector(minf(wide, 6.0), .42), slash_m, Transform3D(b.scaled_local(Vector3.ONE * r), p + Vector3(0, 1.0, 0)), t, col)
func thrust(p: Vector3, d: Vector3, len: float, w: float, col: Color) -> void: beam(p + Vector3(0, 1.0, 0), p + Vector3(0, 1.0, 0) + d * len, w * .5, col, .22, 1.0)
func beam(a: Vector3, b: Vector3, w: float, col: Color, t := .12, kind := 2.0) -> void:
	var z := b - a; if z.length() < .05: return
	var cam := get_viewport().get_camera_3d().global_position; var x := z.normalized(); var side := x.cross(cam - a).normalized(); var i := show_mesh(quad, glow_m, Transform3D(Basis(z / 2, side * w * 1.3, x.cross(side)), (a + b) / 2), 0, col); i.set_instance_shader_parameter("kind", kind); i.set_instance_shader_parameter("col", Color(col, 1.6))
	var tw := i.create_tween(); tw.tween_method(func(v): i.set_instance_shader_parameter("col", Color(col, v)), 1.6, 0.0, t); tw.tween_callback(i.queue_free)
func flash(p: Vector3, r: float, col: Color, t := .22) -> void:
	var cam := get_viewport().get_camera_3d(); var i := show_mesh(quad, glow_m, Transform3D(cam.global_basis.scaled(Vector3.ONE * r), p + (cam.global_basis.z * r * .8 if r > 1.5 and not side else Vector3.ZERO)), 0, col); i.set_instance_shader_parameter("kind", 0.0); var tw := i.create_tween(); tw.tween_method(func(v): i.set_instance_shader_parameter("col", Color(col, v)), 1.5, 0.0, t); tw.tween_callback(i.queue_free)
func ring(p: Vector3, r: float, col: Color, t := .4) -> void:
	var i := show_mesh(quad, warn_m, Transform3D(lying(), p + (Vector3(0, .9, .3) if side else Vector3(0, .06, 0))), 0, col); i.set_instance_shader_parameter("kind", 2.0); i.scale = Vector3.ONE * .1; var tw := i.create_tween().set_parallel(); tw.tween_property(i, "scale", Vector3.ONE * r, t).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); tw.tween_method(func(v): i.set_instance_shader_parameter("col", Color(col, v)), 1.0, 0.0, t); tw.chain().tween_callback(i.queue_free)
func lying() -> Basis: return Basis() if side else Basis(Vector3.RIGHT, -PI / 2)
# a warning on the floor; the caller moves p from 0 to 1 and frees it
func warn(p: Vector3, d: Vector3, len: float, w: float, col := Color(1, .23, .16)) -> MeshInstance3D:
	var n := Vector3.BACK if side else Vector3.UP; var b := lying().scaled_local(Vector3(w, w, 1)) if len <= 0 else Basis(d * len / 2, d.cross(n) * w, n)
	var i := show_mesh(quad, warn_m, Transform3D(b, p + (Vector3(0, 0, .5) if side else Vector3(0, .05, 0)) + (d * len / 2 if len > 0 else Vector3.ZERO)), 0, col); i.set_instance_shader_parameter("kind", 0.0 if len <= 0 else 1.0); return i

func fan(p: Vector3, d: Vector3, len: float, half: float, col := Color(1, .23, .16)) -> MeshInstance3D: # a piece of a circle in front of somebody
	if side: return warn(p + Vector3(0, .8, 0), d, len, 1.0, col)
	var i := show_mesh(quad, warn_m, Transform3D(Basis(d * len, d.cross(Vector3.UP) * len, Vector3.UP), p + Vector3(0, .05, 0)), 0, col); i.set_instance_shader_parameter("kind", 4.0); i.set_instance_shader_parameter("half_", half); return i
func text(p: Vector3, s: String, col := Color.WHITE, size := 40) -> void:
	if not numbers and s.is_valid_int(): return
	var l := Label3D.new(); l.text = s; l.font = font; l.font_size = size * 2; l.outline_size = size / 2; l.pixel_size = .0052; l.billboard = BaseMaterial3D.BILLBOARD_ENABLED; l.no_depth_test = true; l.modulate = col; l.outline_modulate = Color(.02, .015, .04); l.position = p + Vector3(randf_range(-.3, .3), 0, 0); l.render_priority = 5; root.add_child(l)
	var t := l.create_tween().set_parallel(); t.tween_property(l, "position:y", p.y + 1.1, .75).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); t.tween_property(l, "scale", Vector3.ONE, .14).from(Vector3.ONE * 1.7); t.tween_property(l, "modulate:a", 0.0, .3).set_delay(.45); t.tween_property(l, "outline_modulate:a", 0.0, .3).set_delay(.45); t.chain().tween_callback(l.queue_free)
func tint(c: Node3D, col: Color) -> void:
	if c is Flame: c.tint(col); return
	var g := Gradient.new(); g.set_color(0, Color(col.lightened(.4), .75)); g.set_color(1, Color(col.darkened(.5), 0)); g.add_point(.45, Color(col, .55)); c.color_ramp = g
# light that stands up out of the floor
var shaft: ArrayMesh
func pillar(p: Vector3, r: float, col: Color, h := 5.0, t := .7) -> void:
	if side: return
	if not shaft:
		var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES)
		for i in 20: for q in [[i, 0], [i + 1, 0], [i + 1, 1], [i, 0], [i + 1, 1], [i, 1]]: var a: float = q[0] * TAU / 20; s.set_uv(Vector2(q[0] / 20.0, q[1])); s.add_vertex(Vector3(cos(a), q[1], sin(a)))
		shaft = s.commit()
	show_mesh(shaft, pillar_m, Transform3D(Basis().scaled(Vector3(r, h, r)), p), t, col)
# sparks that climb round somebody
func rise(p: Vector3, col: Color) -> void:
	efk("holy", p, 1.8, col.lightened(.3)); pillar(p, 1.0, col, 3.4, .8); sparks(p + Vector3(0, .3, 0), 30, col, 3.0, .13, Vector3.UP, 3.0)
# what a blow leaves on the floor: cracks that glow, then cool
var marks_n: Array = []
func scorch(p: Vector3, r: float, col: Color, t := 5.0) -> MeshInstance3D:
	if side: return null
	marks_n = marks_n.filter(func(m): return is_instance_valid(m)); if marks_n.size() > [10, 16, 24][quality]: marks_n[0].queue_free()
	var i := show_mesh(quad, scorch_m, Transform3D(Basis(Vector3.UP, randf() * TAU) * lying().scaled_local(Vector3(r, r, 1)), p + Vector3(0, .04, 0)), t, col); marks_n.append(i); return i

# ---- the air of a pane: rain, ash, embers, dust. It follows the hero.
var wx: Node3D
const AIR := {theatre = [90, 8.0, Color(1, .84, .70), .030, .16, "up"], arena = [60, 8.0, Color(.10, .09, .11), .028, .5, "ash"], library = [90, 8.0, Color(1, .70, .40), .032, .22, "up"], kitchen = [110, 8.0, Color(1, .74, .4), .035, .25, "up"], clock = [90, 8.0, Color(1, .82, .5), .035, .18, "up"], drowned = [70, 7.0, Color(.45, 1, .92), .05, .3, "up"], hub = [50, 7.0, Color(1, .75, .4), .04, .25, "up"], quiet = [150, 8.0, Color(.75, .78, .82), .055, .9, "ash"], window = [90, 7.0, Color(.75, .7, 1), .06, .5, "glass"], space = [130, 8.0, Color(.6, .75, 1), .055, .35, "up"], city = [230, .75, Color(.62, .74, .95, .34), 0.0, 17.0, "rain"], forge = [120, 4.5, Color(1, .42, .12), .065, 1.7, "up"], page = [60, 8.0, Color(.1, .07, .09), .16, 1.1, "ash"], fall = [90, 5.0, Color(1, .75, .4), .06, 1.0, "up"]}
func air(r: Node3D, id: String) -> void:
	var a: Array = AIR.get(id, AIR.drowned); wx = Node3D.new(); r.add_child(wx); var c := CPUParticles3D.new(); wx.add_child(c); var wide := Vector3(15, 4, 11) if not side else Vector3(19, 7, 5); var kind: String = a[5]
	c.amount = int(a[0] * [.35, .7, 1.0][quality]); c.lifetime = a[1]; c.preprocess = minf(a[1], 4); c.local_coords = false; c.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; c.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX; c.emission_box_extents = wide; c.position.y = 3.5; c.gravity = Vector3.ZERO; c.scale_amount_min = a[3] * .5; c.scale_amount_max = a[3] * 1.5; c.mesh = quad; c.material_override = spark_m; c.color = a[2]; c.custom_aabb = AABB(-wide * 1.5, wide * 3); c.initial_velocity_min = a[4] * .4; c.initial_velocity_max = a[4] * 1.2; c.direction = Vector3(.25, 1, 0); c.spread = 40
	var g := Gradient.new(); g.set_color(0, Color(1, 1, 1, 0)); g.set_color(1, Color(1, 1, 1, 0)); g.add_point(.2, Color.WHITE); g.add_point(.75, Color(1, 1, 1, .8)); c.color_ramp = g
	match kind:
		"ash", "glass":
			c.direction = Vector3(.5, -1, .1); c.position.y = 6.0; c.mesh = tri if kind == "glass" else flake(); c.scale_amount_min = a[3]; c.scale_amount_max = a[3] * 3; c.material_override = glass_m if kind == "glass" else flake_m; c.angular_velocity_min = -90; c.angular_velocity_max = 90; c.angle_max = 360; c.particle_flag_rotate_y = true
		"rain":
			c.direction = Vector3(-.16, -1, .05); c.spread = 1.5; c.initial_velocity_min = a[4]; c.initial_velocity_max = a[4] * 1.2; c.position.y = 13; c.emission_box_extents.y = 1; c.scale_amount_min = .7; c.scale_amount_max = 1.2; var q := QuadMesh.new(); q.size = Vector2(.022, 1.0); c.mesh = q; var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.blend_mode = BaseMaterial3D.BLEND_MODE_ADD; m.vertex_color_use_as_albedo = true; m.billboard_mode = BaseMaterial3D.BILLBOARD_FIXED_Y; m.disable_fog = true; m.distance_fade_mode = BaseMaterial3D.DISTANCE_FADE_PIXEL_ALPHA; m.distance_fade_min_distance = 4; m.distance_fade_max_distance = 11; c.material_override = m; c.color_ramp = null
			var d := CPUParticles3D.new(); wx.add_child(d); d.amount = c.amount; d.lifetime = .28; d.local_coords = false; d.mesh = quad; d.material_override = spark_m; d.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; d.emission_shape = CPUParticles3D.EMISSION_SHAPE_BOX; d.emission_box_extents = Vector3(wide.x, .02, wide.z); d.position.y = .08; d.direction = Vector3.UP; d.spread = 50; d.initial_velocity_min = .8; d.initial_velocity_max = 2.0; d.scale_amount_min = .03; d.scale_amount_max = .07; d.color = Color(.6, .72, .95, .5); d.custom_aabb = c.custom_aabb
var flake_m: StandardMaterial3D
func flake() -> Mesh:
	if not flake_m: flake_m = StandardMaterial3D.new(); flake_m.vertex_color_use_as_albedo = true; flake_m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; flake_m.cull_mode = BaseMaterial3D.CULL_DISABLED; flake_m.roughness = 1.0
	return tri

# ---- spells made in Effekseer. name -> file, how wide it is by itself (m), how long we let it run (s)
const EFK := {holy = ["effect-materials/ef_holy01", 2.2, 1.6], cold = ["effect-materials/ef_ice01", 1.1, 1.6], ice = ["effect-materials/ef_ice03", 2.6, 3.2], volt = ["effect-materials/ef_lightning01", 1.6, 1.2], bolt = ["effect-materials/ef_lightning02", 1.2, 1.2], storm = ["effect-materials/ef_lightning03", 4.5, 4.5], eclipse = ["effect-materials/ef_parts_hit01", 2.9, .7], rays = ["effect-materials/ef_parts_hit02", 4.0, .7], whirl = ["effect-materials/ef_wind02", 1.7, 1.8], venom = ["effect-materials/ef_wind03", 2.6, 2.6], light = ["sample-material2/Light", 2.4, 4.0], burst = ["sample-material2/ToonHit", 2.4, 1.2]}
var efks := {}; var live: Array = []; var can_efk := DisplayServer.get_name() != "headless" and ClassDB.class_exists("EffekseerEmitter3D") and "touch" not in OS.get_cmdline_user_args()
func efk(n: String, p: Vector3, r: float, c := Color.WHITE, sp := 1.0) -> Node3D: # r: how wide you want it
	if dots: return px(DOT.get(n, "parry"), p, maxf(.5, r * .42), false, c.lerp(Color.WHITE, .4))
	Magic.spell(n, p, r, c, sp) # ours, on every machine; Effekseer adds its own where it runs
	if n in ["ice", "cold", "eclipse", "whirl", "venom"]: return null # its clouds hid the fight
	if side or not can_efk or quality == 0 or not EFK.has(n): return null
	live = live.filter(func(q): return is_instance_valid(q)); if live.size() > 12: live.pop_front().queue_free()
	var D: Array = EFK[n]; if not efks.has(n): efks[n] = load("res://fx/%s.efkefc" % D[0])
	var e: Node3D = ClassDB.instantiate("EffekseerEmitter3D"); e.effect = efks[n]; e.autoplay = false; e.color = c; e.speed = sp; root.add_child(e); e.position = p; e.scale = Vector3.ONE * r / D[1]; e.play(); live.append(e); after(e, D[2] / sp); return e
func warm(p: Vector3) -> void: # every spell once, tiny, behind the curtain: the first real one must not make the picture stop
	if not dots: for n in EFK: efk(n, p, .02)
	live.clear()

# ---- drawn dot by dot (pixelfx by Hugo Duprez, MIT): what the pixel page uses in place of our own light. columns, rows, pictures, pictures a second, middle from the feet
const PX := {slash = [12, 1, 12, 30, 22.0, 38.5], spin = [11, 2, 16, 30, 12.5, 31.5], crit = [11, 2, 18, 30, 10.0, 36.5], spark = [13, 1, 13, 30, 25.5, 20.5], boom = [9, 5, 38, 15, 4.0, 66.0], pillar = [12, 4, 41, 15, 0.5, 94.5], fire = [17, 2, 30, 10, 0.0, 35.0], heal = [24, 1, 24, 15, 0.0, 30.5], parry = [12, 2, 20, 30, -1.0, 35.0], slam = [8, 5, 33, 15, 0.0, 42.0], bolt = [8, 3, 22, 15, 0.5, 96.0], frost = [8, 5, 35, 15, 2.0, 28.5], gone = [17, 2, 34, 30, 3.0, 30.5], land = [15, 3, 32, 30, -1.0, 7.0]}
const DOT := {fire = "boom", pyre = "pillar", volt = "bolt", bolt = "bolt", cold = "frost", ice = "frost", holy = "heal", light = "heal", burst = "slam"}
var dots := false; var pxs := {}
func px(n: String, p: Vector3, k := 1.0, flip := false, c := Color.WHITE, loop := false) -> Sprite3D:
	var D: Array = PX[n]; if not pxs.has(n): pxs[n] = load("res://px/%s.png" % n)
	var s := Sprite3D.new(); s.texture = pxs[n]; s.hframes = D[0]; s.vframes = D[1]; s.texture_filter = BaseMaterial3D.TEXTURE_FILTER_NEAREST; s.pixel_size = .042 * k; s.offset = Vector2(-D[4] if flip else D[4], D[5]); s.flip_h = flip; s.modulate = c; s.render_priority = 6; s.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; root.add_child(s); s.position = p + Vector3(0, 0, .6)
	var w := s.create_tween(); if loop: w.set_loops()
	w.tween_property(s, "frame", D[2] - 1, D[2] / float(D[3])).from(0); if not loop: w.tween_callback(s.queue_free)
	return s

# ---- heavy blows
var quakes: Array = [] # rings that bend the picture: where, how strong, how old. The lens draws them.
func quake(p: Vector3, k: float) -> void:
	if quality == 0 or shaky == 0: return
	quakes.append({p = p, k = k, t = 0.0}); if quakes.size() > 4: quakes.pop_front()
func glint(p: Vector3, r: float, col: Color, t := .3) -> void:
	if dots: px("crit" if r > 2 else "spark", p - Vector3(0, .9, 0), .8 if r > 2 else .9, root.hero.face.x < 0, col.lerp(Color.WHITE, .5)); return
	var i := show_mesh(quad, glint_m, Transform3D(Basis().scaled(Vector3.ONE * r), p), t, col); i.set_instance_shader_parameter("turn", randf_range(-.5, .5))
# what you won flies to you
func fly(p: Vector3, n: int, col: Color) -> void:
	for j in mini(n, 8):
		var i := show_mesh(quad, spark_m, Transform3D(Basis().scaled(Vector3.ONE * .13), p), 0, col); var a := p + Vector3(randf_range(-1.6, 1.6), randf_range(.8, 2.4), 0.0 if side else randf_range(-1.6, 1.6)); var w := i.create_tween(); w.tween_property(i, "position", a, .28 + j * .03).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD)
		w.tween_method(func(v): i.position = a.lerp((root.hero.position if is_instance_valid(root.hero) else p) + Vector3(0, 1, 0), v), 0.0, 1.0, .34).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); w.tween_callback(i.queue_free)
# the picture you were in breaks and falls away
func break_picture() -> void:
	var img := get_viewport().get_texture().get_image() if DisplayServer.get_name() != "headless" else null
	if not img or img.is_empty(): return
	var t := ImageTexture.create_from_image(img); var z := get_viewport().get_visible_rect().size; var k := Vector2(img.get_size()) / z; var L := CanvasLayer.new(); L.layer = 50; root.add_child(L); var N := Vector2i(9, 6); var P := {}; var mid := z / 2
	for x in N.x + 1: for y in N.y + 1:
		var e := Vector2(x, y) / Vector2(N) * z
		if x > 0 and x < N.x: e.x += randf_range(-.38, .38) * z.x / N.x
		if y > 0 and y < N.y: e.y += randf_range(-.38, .38) * z.y / N.y
		P[Vector2i(x, y)] = e
	for x in N.x: for y in N.y:
		var q := [P[Vector2i(x, y)], P[Vector2i(x + 1, y)], P[Vector2i(x + 1, y + 1)], P[Vector2i(x, y + 1)]]; var cut: Array = [[0, 1, 2], [0, 2, 3]] if randf() < .5 else [[0, 1, 3], [1, 2, 3]]
		for s in cut:
			var c: Vector2 = (q[s[0]] + q[s[1]] + q[s[2]]) / 3; var o := Polygon2D.new(); o.texture = t; var a := PackedVector2Array(); var u := PackedVector2Array(); for i in s: a.append(q[i] - c); u.append(q[i] * k)
			o.polygon = a; o.uv = u; o.position = c; L.add_child(o); var far := c.distance_to(mid) / mid.length(); var w := o.create_tween().set_parallel(); var wait := .06 + far * .25; var out := (c - mid).normalized()
			w.tween_property(o, "color", Color(1.35, 1.3, 1.25), .06); w.tween_property(o, "position", c + out * randf_range(4, 14), .08); w.tween_property(o, "position", c + out * randf_range(60, 240) + Vector2(0, z.y * 1.1), .75).set_delay(wait).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); w.tween_property(o, "rotation", randf_range(-2.2, 2.2), .75).set_delay(wait); w.tween_property(o, "scale", Vector2.ONE * .55, .75).set_delay(wait); w.tween_property(o, "color", Color(.35, .4, .5, 0), .4).set_delay(wait + .4)
	sound("shatter"); after(L, 1.3)
