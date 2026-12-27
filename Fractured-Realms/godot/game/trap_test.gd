# every trap: it lies free, hurts whoever stands in it, hero and monster, and only then. and every realm has some
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
	var id: String = OS.get_environment("LEVEL"); if not id: id = "drowned"
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "kindler", "9999", "god", "level=" + id, "hall=0"]); B.G = G; G.bot = B; root.add_child(B); for i in 20: await process_frame
	G.bot = null; B.set_process(false); G.auto = false; var R = G.realm; var seen := {}; for t in R.traps: seen[t.k] = seen.get(t.k, 0) + 1
	print("trap ", "ok " if R.traps.size() >= (2 if G.side else 5) else "BAD ", id, " has ", seen, " in halls ", R.traps.map(func(t): return t.hall))
	if id not in ["drowned", "page"]: quit(); return
	var T = load("res://trap.gd"); for k in ["flame"] + T.NAMES.keys():
		for who in ["hero", "foe", "beside"]:
			G.queue.clear(); for f in G.foes.duplicate(): f.dead = true; f.queue_free()
			G.timers.clear(); G.foes.clear(); G.fight = true; var H = G.hero; H.mhp = 1e7; H.hp = 1e7; H.inv = 0; var p: Vector3 = G.realm.halls[0].c if not G.side else Vector3(6.5, G.realm.top_of(6), 0)
			var mine := 0; var hp0: float = H.hp; G.by = ""; var t = T.new(); R.add_child(t); t.make(k, 0, p); var e = null; if who == "foe": e = G.spawn("knight", 0, p); e.mhp = 1e7; e.hp = 1e7; e.born = .01
			for i in 150:
				H.position = p + (Vector3.ZERO if who == "hero" else Vector3(0, 0, 5) if not G.side else Vector3(5.2, 0, 0)); H.inv = 0; H.vel = Vector3.ZERO
				if e and is_instance_valid(e): e.position = Vector3(p.x, e.position.y, p.z); e.cd = 5
				G.by = ""; hp0 = H.hp; t.tick(1 / 30.0); mine += int(H.hp < hp0); await process_frame; if G.state == "boon": G.take(G.offer(3, false)[0])
				G.state = "play"; G.fight = true; G.hall = 0
			var lost: float = mine; var hit: float = 1e7 - e.hp if e and is_instance_valid(e) else 0.0
			print("trap ", "ok " if {hero = lost > 0, foe = hit > 5, beside = lost == 0}[who] else "BAD ", k, " ", who, ": caught the hero ", lost, "x, monster lost ", hit); t.queue_free()
	quit()
