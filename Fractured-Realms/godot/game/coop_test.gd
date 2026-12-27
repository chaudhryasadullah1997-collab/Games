# --script res://coop_test.gd : two players on one keyboard join one after the other, walk apart, and each strikes alone
extends SceneTree
func key(k: int, on: bool) -> void: var e := InputEventKey.new(); e.physical_keycode = k as Key; e.pressed = on; Input.parse_input_event(e); Input.flush_buffered_events()
func tap(l: Node, k: int) -> void: var e := InputEventKey.new(); e.physical_keycode = k as Key; e.pressed = true; l._input(e); await process_frame # without a window nobody passes keys on
func _init() -> void: go.call_deferred()
func go() -> void:
	var S = load("res://save.gd"); S.path = "user://cooptest.cfg"; S.c = ConfigFile.new()
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await process_frame; S.path = "user://cooptest.cfg"; S.c = ConfigFile.new(); await process_frame
	G.title(); G.hud.lobby(); await process_frame; var l: Node = G.hud.menu.find_children("*", "", true, false).filter(func(c): return "seats" in c)[0]; for k in [KEY_SPACE, KEY_ENTER, KEY_SPACE, KEY_ENTER]: await tap(l, k)
	for i in 400: await process_frame; if G.state == "hub": break
	var ok: bool = G.state == "hub" and G.heroes.map(func(h): return h.dev) == [-1, -3]; if not ok: print("coop BAD: in the lobby ", G.state, G.heroes.size()); quit(); return
	for i in 20: await process_frame
	var a: Vector3 = G.heroes[0].position; var b: Vector3 = G.heroes[1].position; key(KEY_A, true); key(KEY_RIGHT, true); for i in 40: await process_frame
	key(KEY_A, false); key(KEY_RIGHT, false); var da: Vector3 = G.heroes[0].position - a; var db: Vector3 = G.heroes[1].position - b; ok = da.x < -.3 and db.x > .3
	DirAccess.remove_absolute(ProjectSettings.globalize_path(S.path)); print("coop ok" if ok else "coop BAD %s %s" % [da, db]); quit()
