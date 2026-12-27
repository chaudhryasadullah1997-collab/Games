# somebody who only runs and dashes on, and never chooses a way, must still meet every hall and the boss. LEVEL=page|fall : godot --headless --path . --script res://run_test.gd
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var id: String = OS.get_environment("LEVEL"); var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "kindler", "9999", "god", "level=" + id, "hall=0"]); B.G = G; G.bot = B; root.add_child(B); for i in 20: await process_frame
	G.bot = null; B.set_process(false); G.auto = false
	var seen := []; var boss := false; var H = G.hero
	for i in (9000 if G.side else 1500):
		await process_frame; H = G.hero; if G.state == "boon": G.take(G.offer(3, false)[0]); continue
		if G.fight: if G.hall not in seen: seen.append(G.hall)
		if G.hud.boss and is_instance_valid(G.hud.boss) and G.hud.boss.D.has("boss"): boss = true; break
		if G.fight:
			for f in G.foes.duplicate(): f.die(); G.kills += 1
			continue
		if not G.side:
			if G.realm.lock < 0 and G.hall + 1 < G.realm.halls.size(): H.position = G.realm.halls[G.hall + 1].c # through the gate, as a long dash might
			continue
		H.position.x += .25; H.position.y = 13; H.vy = 0; H.mhp = 1e6; H.hp = 1e6 
	print("run %s %s: halls fought %s, boss met %s, at x %.0f of %d state %s" % [id, "ok" if boss and seen.size() == 5 else "BAD", seen, boss, H.position.x, G.realm.wide if G.side else 0, [G.state, G.fight, G.foes.size(), G.queue.size(), G.wave, G.realm.lock, G.task.k, G.timers.size(), get_nodes_in_group("x").size(), paused]]); quit()
