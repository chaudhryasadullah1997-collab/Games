# what a drawn picture costs in a real fight, on the software renderer. env: LEVEL HALL TOUCH Q
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var id: String = OS.get_environment("LEVEL"); var G = load("res://main.tscn").instantiate(); G.touch = OS.get_environment("TOUCH") != ""; root.add_child(G); for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "kindler", "9999", "god", "level=" + id, "hall=" + OS.get_environment("HALL")]); B.G = G; G.bot = B; root.add_child(B)
	G.auto = false; G.scale_ = 1.0; G.set_quality(int(OS.get_environment("Q"))); RenderingServer.render_loop_enabled = false
	for i in 50: await process_frame
	var T := []; var C := []; var P := []; var L := []; var S := []; var vp := root.get_viewport_rid()
	for i in 9:
		for j in 30: await process_frame
		RenderingServer.render_loop_enabled = true; await process_frame; await process_frame; var t0 := Time.get_ticks_usec(); await process_frame; T.append((Time.get_ticks_usec() - t0) / 1000.0); RenderingServer.render_loop_enabled = false
		C.append(RenderingServer.get_rendering_info(1)); P.append(RenderingServer.get_rendering_info(2) / 1000)
		S.append(RenderingServer.viewport_get_render_info(vp, 1, 1))
	var V: Array = G.find_children("*", "Light3D", true, false); L = V.filter(func(l): return l.is_visible_in_tree()); var sh: Array = L.filter(func(l): return l.shadow_enabled)
	var par: int = G.find_children("*", "GPUParticles3D", true, false).size() + G.find_children("*", "CPUParticles3D", true, false).size()
	T.sort(); C.sort(); P.sort(); S.sort(); print("GPU %-8s ms median %.0f p90 %.0f | calls %d max %d | ktris %d max %d | shadow calls %d | lights %d shadowed %d particles %d" % [id, T[4], T[7], C[4], C[-1], P[4], P[-1], S[4], L.size(), sh.size(), par]); quit()
