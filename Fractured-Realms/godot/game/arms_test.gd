# CLASSES="lamplighter ..." --script res://arms_test.gd : every weapon of every hero is struck with, its special and its named rule are used, thrown and dropped; prints what each does in a second to three monsters, and that nobody can lift another's weapon
extends SceneTree
class Thumbs extends Node:
	var inp := {}; var shots := false; var A := {}; var wide := 0.0; var wide_off := Vector3.ZERO; var G
	func read() -> Dictionary: return G.NOTHING.merged({move = Vector3.ZERO, aim = G.hero.position + Vector3(3, 0, 0)}).merged(inp, true)
func _init() -> void: go.call_deferred()
func wait(n: int) -> void: for i in n: await process_frame
func go() -> void:
	Engine.max_fps = 0; var G = load("res://main.tscn").instantiate(); root.add_child(G); await wait(2); var B := Thumbs.new(); B.G = G; G.add_child(B); G.bot = B; var bad := []; var D = load("res://data.gd"); var L = load("res://loot.gd")
	for c in OS.get_environment("CLASSES").split(" "):
		G.cls = c; G.weapon = ""; G.start(); G.map_t = .3; G.set_level(G.index("drowned")); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); await wait(3); G.intro_t = 0; G.hall = 0; G.queue = []; var H = G.hero
		if G.cls != c: bad.append(c + " is not chosen"); continue
		for n in D.ARMS[c]:
			G.bag = []; G.weapon = n; G.made = {}; load("res://save.gd").c.set_value("s", "k_" + n, 400 if OS.get_environment("SKILL") else 0); H.take(n); if G.skill != (3 if OS.get_environment("SKILL") else 0): bad.append(n + " skill")
			var out := [n]
			for part in (OS.get_environment("PARTS").split(" ") if OS.get_environment("PARTS") else ["hit", "special", "named", "throw"]):
				for f in G.foes: f.queue_free()
				G.foes = []; G.queue = []; H.position = G.realm.halls[0].c; H.dead = false; H.mhp = 1e6; H.hp = 1e6; H.up.crit = 0.0; var E := []; G.src = G.NOBODY
				for i in 3: var e = G.spawn("knight", 0, H.position + Vector3(1.7, 0, 0).rotated(Vector3.UP, (i - 1) * .5)); e.born = 0.0; e.mhp = 1e5; e.hp = 1e5; E.append(e)
				await wait(3); H.scd = 0; H.atk = {}; H.acd = 0; H.toss_cd = 0; if part == "named": G.made = {n: {r = 3, m = {}}}
				var t0: float = H.T
				if part in ["hit", "named"]:
					while H.T - t0 < 4.0: B.inp = {aim = H.position + Vector3(3, 0, 0), hit = not H.w.has("hold") or fmod(H.T - t0, H.w.hold + .15) < H.w.hold + .02}; for e in E: if is_instance_valid(e): e.stun = .5; await process_frame
				elif part == "special": B.inp = {aim = H.position + Vector3(2, 0, 0), special = true}; await wait(2); B.inp = {aim = H.position + Vector3(2, 0, 0)}; while H.T - t0 < 2.6: await process_frame
				else: B.inp = {}; load("res://toss.gd").throw(G); while H.T - t0 < 3.0: await process_frame
				var sum := 0.0; for e in E: if is_instance_valid(e): sum += 1e5 - e.hp
				if sum <= 0 and not (n == "blade" and part == "special"): bad.append("%s %s hurts nobody" % [n, part])
				out.append("%s %d" % [part, sum / 4.0 if part in ["hit", "named"] else sum]); if n == "owl": B.inp = {}; await wait(70)
				if H.armless or not H.held[0].visible: bad.append(n + " lost after " + part)
			print(c, " ", out, " card ", Array(load("res://hud.gd").stats(n)).map(func(x): return snappedf(x, .1)))
		var other: String = "bow" if c != "watcher" else "maul"; load("res://things.gd").drop_arm(G.realm, H.position, other, {r = 1, m = {}}); G.realm.spots[-1].f.call(); if G.weapon == other or other in G.bag: bad.append(c + " lifts " + other)
		for i in 30: L.weapon(G, H.position, 1.0); if G.realm.spots[-1].w not in D.ARMS[c]: bad.append(c + " is given " + G.realm.spots[-1].w)
	print("arms ok" if bad.is_empty() else "arms BAD " + str(bad)); quit()
