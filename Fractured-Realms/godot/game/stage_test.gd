# every boss goes through three stages, the lost floor hurts and what is left does not. and a wave is half as many with more than one job. LEVEL=id
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var id: String = OS.get_environment("LEVEL"); var G = load("res://main.tscn").instantiate(); root.add_child(G)
	for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "kindler", "9999", "still", "level=" + id, "hall=4" if id != "window" else "hall=0"]); B.G = G; G.bot = B; root.add_child(B)
	var bad := []; while not (G.hud.boss and is_instance_valid(G.hud.boss) and G.intro_t <= 0 and G.stage): await process_frame
	var b = G.hud.boss; b.set_process(false); G.hero.mhp = 9999; G.hero.hp = 9999
	for n in [2, 3]:
		b.hp = b.mhp * (.6 if n == 2 else .3); for i in 200: b.hp = maxf(b.hp, b.mhp * .2); await process_frame
		var S = G.stage; if S.n != n: bad.append("stage %d, wanted %d" % [S.n, n])
		if G.side: continue
		if S.isles:
			var safe: Vector4 = S.isles[0]; var p := Vector3(safe.x, G.hero.position.y, safe.y); if S.lost(p) > 0: bad.append("the middle of the island is lost in %d" % n)
			var far := Vector3(safe.x + safe.z + 3, 0, safe.y); if S.lost(far) < 1 and id != "drowned": bad.append("outside is safe in %d" % n)
		var hurt := false; for i in 90: # stand where the floor is gone
			for a in 40:
				var q: Vector3 = G.realm.fit(S.c + Vector3(cos(a * .7), 0, sin(a * .7)) * S.H.r * (.1 + a * .02), .4, G.hall); if S.lost(q) > .8: G.hero.position = q; break
			if S.pools and not S.isles: G.hero.position = Vector3(S.pools[-1].x, G.hero.position.y, S.pools[-1].y)
			G.hero.inv = 0; G.hero.dash_t = 0; var by: String = G.by; await process_frame; if G.by == S.S[id].two[0].to_lower() or G.by == S.S[id].three[0].to_lower(): hurt = true
		print("  %s stage %d: islands %s, holes %d, lost floor hurts: %s" % [id, n, S.isles.map(func(q): return snappedf(q.z, .1)), S.pools.size(), hurt])
		if not hurt and (S.isles or S.pools): bad.append("the lost floor does not hurt in %d" % n)
	if not G.side:
		var one := 0
		for h in G.L.waves.size() - 1: for W in G.L.waves[h]:
			var N := []; for k in range(0, W.size(), 2): for j in W[k + 1]: N.append(W[k])
			var R: Array = G.pack(N); if R.size() > N.size() * .5 + 2: bad.append("too many: %s" % [R])
			var J := {}; for q in R: if not load("res://foe.gd").K[q].has("weak"): J[load("res://foe.gd").job_of(q)] = 1
			one += int(J.size() == 1)
		print("  %s waves with only one job: %d" % [id, one])
	print("stage %s %s" % [id, "ok" if not bad else "BAD " + str(bad)]); quit()
