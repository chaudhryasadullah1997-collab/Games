# which programs the graphics card still has to build in the middle of play: every one of those is a hitch. LEVEL HALL SECS
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
	var id: String = OS.get_environment("LEVEL"); var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", OS.get_environment("HERO"), "9999", "god", "level=" + id, "hall=" + OS.get_environment("HALL")]); B.G = G; G.bot = B; root.add_child(B); G.auto = false; G.set_quality(int(OS.get_environment("Q")))
	var was := [0, 0, 0, 0, 0]; var sum := [0, 0, 0, 0, 0]; var seen := {}; var started := false
	for i in int(OS.get_environment("SECS")) * 15:
		await process_frame; var ks := []; for f in G.foes: if is_instance_valid(f) and not seen.has(f.get_instance_id()): seen[f.get_instance_id()] = 1; ks.append(f.k)
		var d := []; for j in 5: var v := RenderingServer.get_rendering_info(6 + j); d.append(v - was[j]); was[j] = v
		if G.state == "play" and not started: started = true; print("FIRST %s before play %s" % [id, was]); continue
		if started: for j in 5: sum[j] += d[j]
		if started and d.any(func(x): return x > 0): print("FIRST %s picture %d: flat %d mesh %d surface %d DRAW %d special %d | %s hall %d wave %d new %s" % ([id, i] + d + [G.state, G.hall, G.wave, ks]))
	print("FIRST %s in play: flat %d mesh %d surface %d DRAW %d special %d" % ([id] + sum)); quit()
