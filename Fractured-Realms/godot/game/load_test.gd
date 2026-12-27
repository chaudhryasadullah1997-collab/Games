# how much the graphics card is asked to draw in a real fight, per kind of thing. LEVEL Q
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var id: String = OS.get_environment("LEVEL"); var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "cutter", "9999", "god", "level=" + id, "hall=2"]); B.G = G; G.bot = B; root.add_child(B); G.auto = false; G.set_quality(int(OS.get_environment("Q")))
	RenderingServer.render_loop_enabled = false; for i in 200: await process_frame
	RenderingServer.render_loop_enabled = true; for i in 3: await process_frame
	var vp := root.get_viewport_rid(); var I := func(t: int, k: int) -> int: return RenderingServer.viewport_get_render_info(vp, t, k)
	var lights: Array = G.find_children("*", "Light3D", true, false).filter(func(l): return l.is_visible_in_tree())
	print("LOAD %-8s seen: calls %d ktris %d | shadow: calls %d ktris %d | lights %d with shadow %d | sparks %d | MB pictures %d" % [id, I.call(0, 2), I.call(0, 1) / 1000, I.call(1, 2), I.call(1, 1) / 1000, lights.size(), lights.filter(func(l): return l.shadow_enabled).size(), G.find_children("*", "CPUParticles3D", true, false).size(), RenderingServer.get_rendering_info(3) / 1048576]); quit()
