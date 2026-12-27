extends Node3D
# pictures of movements: godot sheet.tscn -- out.jpg hero weapon anim [weapon anim ...] ; six moments of each, one row per movement
func _ready() -> void:
	var A := OS.get_cmdline_user_args(); var e := WorldEnvironment.new(); e.environment = Environment.new(); e.environment.background_mode = Environment.BG_COLOR; e.environment.background_color = Color(.35, .4, .42); e.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; e.environment.ambient_light_color = Color.WHITE; e.environment.ambient_light_energy = .7; add_child(e); var d := DirectionalLight3D.new(); d.rotation = Vector3(-.8, .5, 0); add_child(d)
	var rows := (A.size() - 2) / 2; var N := 8
	for r in rows:
		var w := A[2 + r * 2]; var an := A[3 + r * 2]; var Q := an.split("+")
		for i in N:
			var o: Node3D = load("res://%s/%s.glb" % ["foe" if ResourceLoader.exists("res://foe/%s.glb" % A[1]) else "hero", A[1]]).instantiate(); add_child(o); o.scale = Vector3.ONE * 2; o.position = Vector3((i - N / 2.0 + .5) * 2.3, 0, r * 3.6); var S := Moves.skel_of(o); var P: AnimationPlayer = Hero.own_player(o)
			for l in P.get_animation_library_list(): P.remove_animation_library(l)
			P.add_animation_library("", Moves.library(A[1], w, S, P.get_node(P.root_node)) if w != "claws" else Moves.claws(A[1], S, P.get_node(P.root_node))); if i == 0: print(w, " ", P.get_animation_list(), " ", P.get_animation(an).length if P.has_animation(an) else -1.0)
			if w != "claws" and Moves.CLIPS.has(an.trim_suffix("-m")): var P2: Dictionary = Moves.PLAN[w].back().duplicate(); P2.hip = Moves.hip_of(P.get_animation("idle")); P2.merge({pair = 1} if w in ["kiln", "cutters"] else {}); (null if P.has_animation(an) else P.get_animation_library("").add_animation(an, Moves.swing(S, P.get_node(P.root_node), [an.trim_suffix("-m"), "m" if an.ends_with("-m") else ""], P2, .2, .5)))
			if not P.has_animation(an): continue
			P.play(an); P.seek(P.get_animation(an).length * i / (N - 1.0) * .8, true); P.pause(); var m := Hero.toon(A[1], "foe" if ResourceLoader.exists("res://foe/%s.glb" % A[1]) else "hero"); Hero.all_meshes(o)[0].material_override = m
			if w == "claws": continue
			Grip.give(S, w, A[1]).ease_ = 1.0
			for b in ["weapon", "weapon2"] if w in ["kiln", "cutters"] else ["weapon"]: Hero.hold(S, b, w)
	var R := get_viewport().get_visible_rect().size; var c := Camera3D.new(); c.projection = Camera3D.PROJECTION_ORTHOGONAL; c.size = 10.4 / 16 * 9 * 1.0 if rows == 1 else maxf(19.0 * R.y / R.x, rows * 2.75); add_child(c); var mid := Vector3(0, .9, (rows - 1) * 1.8); c.position = mid + Vector3(0, 12, 17); c.look_at(mid)
	for i in 4: await get_tree().process_frame
	get_viewport().get_texture().get_image().save_jpg(A[0], .93); get_tree().quit()
