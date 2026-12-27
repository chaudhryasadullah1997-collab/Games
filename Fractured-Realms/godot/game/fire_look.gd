extends Node3D
# the fire sheets side by side, from young to old: godot --path . res://fire_look.tscn -- out.png
func _ready() -> void:
	Fx.root = self; var e := WorldEnvironment.new(); e.environment = Environment.new(); var v := e.environment; v.background_mode = Environment.BG_COLOR; v.background_color = Color(.02, .06, .07); v.tonemap_mode = Environment.TONE_MAPPER_FILMIC; v.tonemap_exposure = 1.12; v.tonemap_white = 5.0; v.glow_enabled = true; v.glow_intensity = .5; v.glow_bloom = .02; v.glow_hdr_threshold = 1.2; v.glow_blend_mode = Environment.GLOW_BLEND_MODE_SCREEN; add_child(e)
	var c := Camera3D.new(); c.projection = Camera3D.PROJECTION_ORTHOGONAL; c.size = 9; c.position.z = 10; add_child(c); var cols := [Color(1, .48, .18), Color(1, .48, .18), Color(1, .42, .12), Color(1, .48, .18), Color(.45, .4, 1)]
	for r in 5: for i in 8:
		var f := Flame.make(["burst", "jet", "flame", "comet", "burst"][r], 1.35 if r != 2 else .8, cols[r]).aim(Vector3(1, 0, 0) if r in [1, 3] else Vector3.ZERO); f.position = Vector3(-7 + i * 2, 3.6 - r * 1.8 - (.6 if r == 2 else 0.0), 0); f.set_instance_shader_parameter("t", .03 + i * .12); add_child(f)
	for i in 6: await get_tree().process_frame
	get_viewport().get_texture().get_image().save_png(OS.get_cmdline_user_args()[0]); get_tree().quit()
