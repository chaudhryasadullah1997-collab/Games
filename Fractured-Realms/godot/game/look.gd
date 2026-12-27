extends Node3D
# only for pictures of the hall while building. godot look.tscn -- out.jpg x y z tx ty tz
func _ready() -> void:
	Fx.root = self; var R := Realm.new(); add_child(R); add_child(Main_env.make(2)); var A := OS.get_cmdline_user_args(); var f := func(i): return float(A[i])
	var c := Camera3D.new(); c.fov = 38; c.position = Vector3(f.call(1), f.call(2), f.call(3)); add_child(c); c.look_at(Vector3(f.call(4), f.call(5), f.call(6))); var T := Vector3(f.call(4), f.call(5), f.call(6)); RenderingServer.global_shader_parameter_set("hero", T)
	var l := OmniLight3D.new(); l.position = T + Vector3(.5, 1.9, .5); l.light_color = Color(1, .66, .36); l.light_energy = 3; l.omni_range = 9; l.shadow_enabled = true; add_child(l)
	if A.size() > 7: for H in R.halls: H.goal = 1.0
	for i in 6: await get_tree().process_frame
	get_viewport().get_texture().get_image().save_jpg(A[0], .92); get_tree().quit()
