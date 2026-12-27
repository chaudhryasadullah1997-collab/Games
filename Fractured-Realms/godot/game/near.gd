extends Node3D
# close pictures of how a weapon is held: godot near.tscn -- out.jpg [hero weapon anim part ...] ; above the whole body, below the hands
func _ready() -> void:
	var A := OS.get_cmdline_user_args(); var e := WorldEnvironment.new(); e.environment = Environment.new(); e.environment.background_mode = Environment.BG_COLOR; e.environment.background_color = Color(.35, .4, .42); e.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.environment.ambient_light_color = Color.WHITE; e.environment.ambient_light_energy = .8; add_child(e); var d := DirectionalLight3D.new(); d.rotation = Vector3(-.8, .5, 0); add_child(d)
	var n := (A.size() - 1) / 4; var V := get_viewport().get_visible_rect().size; var w := V.x / n
	for i in n:
		var c := A[1 + i * 4]; var k := A[2 + i * 4]; var an := A[3 + i * 4]; var sv := SubViewport.new(); sv.size = Vector2i(int(w), int(V.y)); sv.own_world_3d = false; add_child(sv)
		var o: Node3D = load("res://hero/%s.glb" % c).instantiate(); add_child(o); o.scale = Vector3.ONE * 2; o.position = Vector3(i * 9, 0, 0); var S := Moves.skel_of(o); var P: AnimationPlayer = Hero.own_player(o)
		for l in P.get_animation_library_list(): P.remove_animation_library(l)
		P.add_animation_library("", Moves.library(c, k, S, P.get_node(P.root_node)))
		if P.has_animation(an): P.play(an); P.seek(P.get_animation(an).length * float(A[4 + i * 4]), true); P.pause()
		Hero.all_meshes(o)[0].material_override = Hero.toon(c, "hero"); Grip.give(S, k, c).ease_ = 1.0
		for b in ["weapon", "weapon2"] if k in ["kiln", "cutters"] else ["weapon"]: Hero.hold(S, b, k)
		for j in 3: # whole, right hand, left hand
			var s2 := SubViewportContainer.new(); s2.position = Vector2(i * w, [0.0, V.y * .5, V.y * .75][j]); s2.size = Vector2(w, V.y * [.5, .25, .25][j]); s2.stretch = true; add_child(s2); var v := SubViewport.new(); v.render_target_update_mode = SubViewport.UPDATE_ALWAYS; s2.add_child(v)
			var cam := Camera3D.new(); cam.projection = Camera3D.PROJECTION_ORTHOGONAL; cam.size = [2.7, .7, .7][j]; v.add_child(cam); cam.current = true; await get_tree().process_frame
			var at: Vector3 = o.position + Vector3(0, 1.0, 0) if j == 0 else S.global_transform * S.get_bone_global_pose(S.find_bone(["", "hand_r", "hand_l"][j])).origin; cam.position = at + (Vector3(1.2, .8, 4) if j != 1 else Vector3(-2.2, .6, 3)); cam.look_at(at)
	for i in 5: await get_tree().process_frame
	get_viewport().get_texture().get_image().save_jpg(A[0], .93); get_tree().quit()
