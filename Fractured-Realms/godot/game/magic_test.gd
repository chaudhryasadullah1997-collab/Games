# every realm: its gift for a last-moment dodge does something, its heavy blow and every spell run without a fault
extends SceneTree
func _init() -> void: go.call_deferred()
func wait(n: int) -> void: for i in n: await process_frame
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await wait(2); var bad := []; var M = load("res://magic.gd")
	G.cls = "watcher"; G.start(); G.map_t = .3
	for id in ["drowned", "page", "quiet", "fall", "space", "city", "forge", "window", "clock", "kitchen", "library", "arena"]:
		G.set_level(G.index(id)); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); await wait(3); var R = G.realm; var H = G.hero; G.hall = 0; H.mhp = 1e6; H.hp = 1e6; var c: Vector3 = R.halls[0].c + Vector3(0, .2, 0); if G.side: for x in range(int(R.halls[0].x0) + 1, int(R.halls[0].x1)): if R.top_of(x) > 0 and R.top_of(x + 2) == R.top_of(x) and R.top_of(x + 3) == R.top_of(x): c = Vector3(x + .5, R.top_of(x), 0); break
		G.queue = []; for f in G.foes: f.queue_free()
		G.foes = []
		H.position = c; var a = G.spawn("guard" if id != "fall" else "moth", 0, c + Vector3(2.2, 0, 0)); for i in 70: G.intro_t = 0; await process_frame
		a.mhp = 1e5; a.hp = 1e5; a.cd = 99; a.position = c + Vector3(2.2, 0, 0); a.stun = 0; var s0: float = a.stun
		H.position = c; H.safe = c; G.state = "play"; G.intro_t = 0; var g: bool = M.gift(H); var st: float = a.stun; for i in 60: G.intro_t = 0; await process_frame
		G.state = "play"; var still: bool = st > s0
		if g != M.GIFTS.has(id): bad.append(id + " gift " + str(g))
		if g and a.hp >= 1e5 and not still: bad.append("%s gift does nothing %s %s %s hits %d" % [id, a.position, H.position, a.k, G.shots.size() if "shots" in G else -1])
		M.touch(c + Vector3(1, 1, 0), Vector3.RIGHT); for n in ["holy", "pyre", "whirl", "venom", "ice", "cold", "volt", "bolt", "storm", "eclipse"]: M.spell(n, c, 2.5, Color(1, .7, .4))
		H.dash_t = .1; H.inv = -.1; H.stop_cd = 0; H.hurt(10, c + Vector3(1, 0, 0)); if (g or id == "clock") and H.stop_cd <= 0: bad.append(id + " dodge gives nothing")
		await wait(50); G.freeze_t = 0; for f in G.foes: f.queue_free()
		G.foes = []
	print("magic ok" if bad.is_empty() else "magic BAD " + str(bad)); quit()
