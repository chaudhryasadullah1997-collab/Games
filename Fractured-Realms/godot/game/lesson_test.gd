# --script res://lesson_test.gd : the first steps in the workshop go one by one, once, and pay once
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var S = load("res://save.gd"); S.path = "user://lessontest.cfg"; S.c = ConfigFile.new()
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await process_frame; S.path = "user://lessontest.cfg"; S.c = ConfigFile.new(); await process_frame
	G.start(); G.hub(); G.set_process(false); var ok: bool = G.done_i == 0 and G.new_here(); G.near = {}; G.lesson({hit = true}); ok = ok and G.done_i == 0 # too far away
	G.hero.position = G.foes[0].position + Vector3(-2, 0, 1); G.lesson({}); ok = ok and G.done_i == 1
	for k in ["dash", "hit", "ability", "dash", "special", "ability"]: G.step_t = 0; G.lesson({k: true})
	ok = ok and G.done_i == 5 and S.glass() == 20 and S.get_("taught", false); G.lesson({hit = true}); G.hub(); ok = ok and G.done_i > 5 and S.glass() == 20
	DirAccess.remove_absolute(ProjectSettings.globalize_path(S.path)); print("lesson ok" if ok else "lesson BAD %d %d" % [G.done_i, S.glass()]); quit()
