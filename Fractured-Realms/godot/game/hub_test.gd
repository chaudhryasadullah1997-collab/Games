# in the workshop: can you stand in front of every weapon and every spell, and is it then the one you take
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 3: await process_frame
	for c in G.ORDER:
		G.cls = c; G.weapon = ""; G.hub(); for i in 8: await process_frame
		var bad := []; for s in G.realm.spots.filter(func(q): return q.has("n")):
			G.hero.position = G.realm.fit(s.p, .32, 0); G.hero.vel = Vector3.ZERO; for i in 3: await process_frame
			if G.near.get("n", "") != s.n: bad.append([s.n, s.p, G.hero.position, G.near.get("n", "")])
		print("hub ", c, " ", "ok" if not bad else "BAD ", bad, " of ", G.realm.spots.size())
	quit()
