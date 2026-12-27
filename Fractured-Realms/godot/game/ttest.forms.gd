extends Node3D
# the hero in all eight forms: godot ttest.forms.tscn -- out.jpg hero
func _ready() -> void:
	var A := OS.get_cmdline_user_args(); var W := WorldEnvironment.new(); var e := Environment.new(); W.environment = e; e.background_mode = Environment.BG_COLOR; e.background_color = Color(.10, .12, .14); e.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.ambient_light_color = Color(.6, .7, .8); e.ambient_light_energy = .5; e.glow_enabled = true; e.tonemap_mode = Environment.TONE_MAPPER_ACES; add_child(W); var d := DirectionalLight3D.new(); d.rotation = Vector3(-.8, .6, 0); d.light_energy = 1.2; add_child(d)
	var i := 0; for id in Form.F:
		var c: String = A[1 + i % (A.size() - 1)]; var h := Hero.new(); h.cls = c; h.body = load("res://hero/%s.glb" % c).instantiate(); add_child(h); h.set_script(h.get_script()); h.body.scale = Vector3.ONE * 2; h.add_child(h.body); h.skel = h.body.find_children("*", "Skeleton3D", true, false)[0]; h.mesh = Hero.all_meshes(h.body)[0]; var m := Hero.toon(c, "hero"); var ink := ShaderMaterial.new(); ink.shader = load("res://sh/ink.gdshader"); m.next_pass = ink; h.mesh.material_override = m; h.set_process(false); h.set_physics_process(false)
		h.position = Vector3((i % 4) * 2.4 - 3.6, -(i / 4) * 2.7, 0); h.rotation.y = .35 if i % 2 else -.3; Form.wear(h, id); var P := Hero.own_player(h.body); if P.has_animation("idle"): P.play("idle"); P.seek(.3, true); P.pause()
		i += 1
	var cam := Camera3D.new(); cam.projection = Camera3D.PROJECTION_ORTHOGONAL; cam.size = 6.4; add_child(cam); cam.position = Vector3(0, 2.6, 8); cam.look_at(Vector3(0, -.45, 0)); cam.current = true
	for j in 8: await get_tree().process_frame
	get_viewport().get_texture().get_image().save_jpg(A[0], .93); get_tree().quit()
