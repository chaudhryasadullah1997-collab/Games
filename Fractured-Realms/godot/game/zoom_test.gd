extends SceneTree
# the end of a boss at 60 pictures a second, in slow motion: the camera may nudge closer, never dive in
func _init() -> void: go.call_deferred()
func wait(n: int) -> void: for i in n: await process_frame
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await wait(2); G.cls = "watcher"; G.start(); G.map_t = .3
	G.set_level(0); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); await wait(200); G.intro_t = 0
	var was: float = G.cam.fov; var low := was; G.big_end(G.hero.position); Engine.time_scale = .15
	for i in 60:
		await process_frame; low = minf(low, G.cam.fov)
	Engine.time_scale = 1; print("zoom ", "ok" if low > was - 3 else "BAD", " ", was, " -> ", low); quit()
