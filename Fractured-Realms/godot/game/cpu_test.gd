# script work per picture, no drawing: LEVEL HALL. the bot plays 25 s
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var id: String = OS.get_environment("LEVEL"); var G = load("res://main.tscn").instantiate(); G.touch = OS.get_environment("TOUCH") != ""; root.add_child(G); for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "kindler", "9999", "god", "level=" + id, "hall=" + OS.get_environment("HALL")]); B.G = G; G.bot = B; root.add_child(B)
	for i in 90: await process_frame
	var T := []; var n0 := 0; var t0 := Time.get_ticks_usec()
	for i in 1500:
		await process_frame; var t := Time.get_ticks_usec(); T.append((t - t0) / 1000.0); t0 = t; n0 = maxi(n0, Performance.get_monitor(Performance.OBJECT_NODE_COUNT))
	var s := 0.0; for x in T: s += x
	T.sort(); print("CPU %-8s mean %.2f  p95 %.2f  p99 %.2f  max %.1f  nodes %d" % [id, s / T.size(), T[int(T.size() * .95)], T[int(T.size() * .99)], T[-1], n0]); quit()
