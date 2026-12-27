# the three halls that are not "defeat everyone": the bot has to be able to win each of them, and only by what they ask. TASK=ambush|hunter|keeper LEVEL=id
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var bad := []
	for k in ["ambush", "hunter", "keeper"]:
		var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
		var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "lamplighter", "9999", "god", "level=" + (OS.get_environment("LEVEL") if OS.get_environment("LEVEL") else "drowned"), "hall=1", "task=" + k]); B.G = G; G.bot = B; root.add_child(B); for i in 20: await process_frame
		var T = G.task; var hurt := {}; var most := 0; var t := 0.0; var hp: float = G.hero.hp; var fell: int = G.kills
		while t < 170 and not T.over: await process_frame; t += 1 / 30.0; most = maxi(most, G.foes.size()); if G.state == "boon": G.take(G.offer(1, false)[0])
		print("  ", k, " over ", T.over, " after ", int(t), " s, kept ", T.ok, ", at once ", most, ", kills ", G.kills - fell, ", hurt ", B.hurts, ", stone left ", G.foes.filter(func(f): return is_instance_valid(f) and f.D.has("stone")).size())
		if not T.over or t < 8 or G.kills == fell: bad.append(k)
		B.queue_free(); G.queue_free(); for i in 5: await process_frame
	print("task ", "BAD " + str(bad) if bad else "ok"); quit()
