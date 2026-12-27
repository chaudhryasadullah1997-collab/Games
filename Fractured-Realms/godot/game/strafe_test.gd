# with strike held and a monster right in front, the stick still leads: sideways and back have to work with every kind of weapon, and without the stick a blow still steps up to the monster
extends SceneTree
class Thumbs extends Node:
	var inp := {}; var shots := false; var A := {}; var wide := 0.0; var wide_off := Vector3.ZERO; var G
	func read() -> Dictionary: return G.NOTHING.merged({move = Vector3.ZERO, aim = G.hero.position + Vector3(3, 0, 0)}).merged(inp, true)
func _init() -> void: go.call_deferred()
func wait(n: int) -> void: for i in n: await process_frame
func go() -> void:
	Engine.max_fps = 0; var G = load("res://main.tscn").instantiate(); root.add_child(G); await wait(2); var B := Thumbs.new(); B.G = G; G.add_child(B); G.bot = B; var bad := []
	for q in [["lamplighter", "blade"], ["leadsmith", "maul"], ["cutter", "cutters"], ["cutter", "scythe"], ["kindler", "staff"], ["watcher", "bow"], ["seamstress", "needle"], ["leadsmith", "pavise"]]:
		G.cls = q[0]; G.weapon = ""; G.start(); G.map_t = .3; G.set_level(G.index("drowned")); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); await wait(3); G.intro_t = 0; G.hall = 0; G.queue = []; var H = G.hero; G.weapon = q[1]; H.take(q[1])
		var out := []
		for way in ["left", "back", "none"]:
			for f in G.foes: f.queue_free()
			G.foes = []; H.position = G.realm.halls[0].c; H.dead = false; H.mhp = 1e6; H.hp = 1e6; H.atk = {}; H.vel = Vector3.ZERO; H.kick = Vector3.ZERO; H.charge = -1; H.acd = 0; H.last_i = -1
			var e = G.spawn("knight", 0, H.position + Vector3(3.6 if way == "none" else 2.2, 0, 0)); e.born = 0.0; e.mhp = 1e6; e.hp = 1e6; var at0: Vector3 = H.position; var m: Vector3 = {left = Vector3(0, 0, -1), back = Vector3(-1, 0, 0), none = Vector3.ZERO}[way]; var t0: float = H.T; var low := INF
			while H.T - t0 < 1.4: B.inp = {move = m, aim = e.position, hit = true}; e.stun = .5; e.kick = Vector3.ZERO; e.position = at0 + Vector3(3.6 if way == "none" else 2.2, 0, 0) + (H.position - at0) * m.abs(); await process_frame; low = minf(low, e.position.distance_to(H.position))
			var d: Vector3 = H.position - at0; var free: float = H.RUN * float(H.D.sp) * 1.4; var got: float = d.dot(m) / free if m else 3.6 - low; out.append("%s %.2f" % [way, got])
			if m and got < .5: bad.append("%s %s only %.0f%%" % [q[1], way, got * 100])
			if way == "none" and H.w.k == "melee" and got < .8: bad.append("%s does not step up" % q[1])
			if m and (H.face.dot((e.position - H.position).normalized()) < .8): bad.append("%s looks away" % q[1])
			B.inp = {}; await wait(8)
		print(q[1], " ", out)
	print("strafe ok" if bad.is_empty() else "strafe BAD " + str(bad)); quit()
