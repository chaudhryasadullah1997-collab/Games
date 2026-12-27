# (monsters and falls name themselves in G.by) REALMS="drowned page quiet space city forge fall window" --script res://toss_test.gd : a lone weapon comes back, a spare one can be picked up, dropping never takes the last one, kegs hurt monsters only
extends SceneTree
func _init() -> void: go.call_deferred()
func wait(n: int) -> void: for i in n: await process_frame
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await wait(2); var bad := []
	G.cls = "watcher"; G.start(); G.map_t = .3
	for id in OS.get_environment("REALMS").split(" "):
		G.set_level(G.index(id)); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); await wait(3); G.intro_t = 0; var R = G.realm; var H = G.hero
		if R.kegs.is_empty(): bad.append(id + " has no kegs"); continue
		print(id, " kegs ", R.kegs.size()); G.hall = 0; H.position = R.under(Vector3(R.halls[0].x0 + 3, 9, 0)) if G.side else R.halls[0].c; H.mhp = 1e6; H.hp = H.mhp; H.dead = false
		G.bag = []; G.weapon = "bow"; H.take("bow"); H.toss_cd = 0; H.act("idle"); H.atk = {}; load("res://toss.gd").throw(G)
		if not H.armless: bad.append(id + " not thrown")
		await wait(260); if H.armless or G.weapon != "bow" or not H.held[0].visible: bad.append(id + " did not come back")
		G.bag = ["crossbow"]; H.toss_cd = 0; H.atk = {}; load("res://toss.gd").throw(G); if G.weapon != "crossbow" or G.bag: bad.append(id + " no switch")
		await wait(120); var t = get_nodes_in_group("toss"); if t.size() != 1: bad.append("%s not on the floor %d %s %s" % [id, t.size(), G.bag, H.position])
		else: H.position = t[0].foot(); await wait(30); if G.bag != ["bow"]: bad.append("%s not picked up %s %s %s" % [id, G.bag, G.state, H.position - t[0].foot() if is_instance_valid(t[0]) else "gone"])
		G.drop("bow"); G.drop("crossbow"); if G.weapon != "crossbow" or G.bag: bad.append(id + " drop")
		G.foes = []; var k = R.kegs[0]; var by := Vector3(-1, 0, 0) if not G.side or R.top_of(int(k.p.x - 1)) > 0 else Vector3(1, 0, 0); var e = G.spawn("knight" if id != "fall" else "moth", 0, k.p + by); await wait(50); e.position = k.p + by; var h0: float = e.hp; G.light_lamps(k.p, 1.0); await wait(25)
		if is_instance_valid(e) and e.hp >= h0 and e.frozen_t <= 0: bad.append("%s keg does not hurt %s %s %s" % [id, G.state, e.state, e.position - k.p])
		for f in G.foes: f.queue_free()
		G.foes = []; G.queue = []
		await wait(20); k = R.kegs[-1]; G.hall = k.h; H.position = k.p; G.by = ""; H.hp = H.mhp; G.light_lamps(k.p, 1.0); await wait(40)
		if H.hp < H.mhp - .1 and G.by == "": bad.append("%s keg hurts the hero %.1f %s %s by %s" % [id, H.mhp - H.hp, H.position, k.p, G.by])
	print("toss ok" if bad.is_empty() else "toss BAD " + str(bad)); quit()
