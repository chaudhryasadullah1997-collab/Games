class_name Flame extends MeshInstance3D
# one picture of simulated fire that turns to the camera. It answers to the names of the particles it replaced
var emitting := true:
	set(v):
		emitting = v; visible = v
static var mats := {}
static func mat(kind: String) -> ShaderMaterial:
	if mats.has(kind): return mats[kind]
	var m := ShaderMaterial.new(); m.shader = load("res://sh/living.gdshader"); m.set_shader_parameter("sheet", load("res://fire/%s.webp" % kind)); m.set_shader_parameter("pivot", {comet = Vector2(.52, 0), jet = Vector2(-.66, 0), flame = Vector2(0, -.8)}.get(kind, Vector2.ZERO)); m.set_shader_parameter("loop_", {flame = 30.0, comet = 34.0}.get(kind, 0.0)); mats[kind] = m; return m
static func make(kind: String, size: float, col := Color(1, .42, .12)) -> Flame:
	var f := Flame.new(); f.mesh = Fx.quad; f.material_override = mat(kind); f.scale = Vector3.ONE * size; f.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; f.extra_cull_margin = 2.0; f.tint(col); f.set_instance_shader_parameter("t", randf()); return f
func tint(col: Color) -> void: set_instance_shader_parameter("col", col)
func aim(d: Vector3) -> Flame: set_instance_shader_parameter("dir", d); return self
