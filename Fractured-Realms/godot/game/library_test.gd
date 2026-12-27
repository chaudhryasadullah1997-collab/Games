# fire runs over paper and stops at carpet and ink, burns foes, lights a weapon; a lit weapon burns the dragon to its head; the word has an order
extends SceneTree
func _init() -> void: go.call_deferred()
func wait(n: int) -> void: for i in n: await process_frame
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await wait(2); var bad := []
	G.cls = "lamplighter"; G.start(); G.map_t = .3; G.set_level(G.index("library")); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); await wait(3); var R = G.realm; var H = G.hero; G.hall = 0; H.mhp = 1e6; H.hp = 1e6
	var B = R.grid[0]; var c: Vector3 = R.halls[0].c + Vector3(0, .2, 0); var a: float = B.ways[0] + .75; var p: Vector3 = c + Vector3(cos(a), 0, sin(a)) * R.halls[0].r * .56; H.position = c
	if not B.paper[R.square(p)]: bad.append("no paper there")
	if B.paper[R.square(c + Vector3(cos(a), 0, sin(a)) * R.halls[0].r * .39)]: bad.append("carpet burns")
	var e = G.spawn("bookmaw", 0, p); await wait(60); e.cd = 99; e.position = p; e.hp = 1e5; e.mhp = 1e5
	R.spill(p + Vector3(cos(a + PI / 2), 0, sin(a + PI / 2)) * 3.2, 1.2); R.ignite(p, .5); if B.hot.size() == 0: bad.append("no fire")
	for i in 60: R.run_(1 / 30.0); e.position = p
	var n: int = B.gone.size() + B.hot.size(); if n < 25: bad.append("fire did not run: %d" % n)
	for i in B.wet: if B.hot.has(i) or B.gone.has(i): bad.append("ink burnt"); break
	for i in B.gone: if not B.paper[i]: bad.append("carpet burnt"); break
	if e.hp >= 1e5: bad.append("foe not burnt")
	for i in 1300: e.burn_t = 0; R.run_(1 / 30.0)
	if B.gone or B.hot: bad.append("no new pages")
	e.queue_free(); G.foes = []; R.ignite(p, .8); H.position = p; H.dash_t = .1; R.run_(.02); if H.lit <= 0: bad.append("weapon not lit")
	R.quench(); var l = R.halls[0].lamps[0]; R.strike(l.p, 1.0); await wait(30); if l.on or not B.hot: bad.append("lamp did not fall %s %d" % [l.on, B.hot.size()])
	var t = G.spawn("tale", 0, c + Vector3(4, 0, 0)); await wait(12); t.cd = 99; print("ribs ", t.at_.slice(0, 3), " ", t.at_[-1], " see ", t.ribs.visible, " ", t.ribs.multimesh.get_instance_transform(2), " mat ", t.ribs.material_override, " tris ", t.ribs.multimesh.mesh.get_faces().size())
	var h0: float = t.hp; H.lit = 6; t.flogged = 0; t.flog(t.at_[12] * Vector3(1, 0, 1) + Vector3(0, .2, 0), 1.0, H); if t.fuse < 0: bad.append("no fuse")
	for i in 60: await process_frame; H.position = c + Vector3(0, 0, 9)
	if t.is_queued_for_deletion() or h0 - t.hp < t.mhp * .04: bad.append("fuse did nothing %d" % (h0 - t.hp))
	t.queue_free(); G.foes = []; R.letters(0); var L: Array = R.bells.duplicate(); L.sort_custom(func(x, y): return x.i < y.i); R.spell(L[1]); if R.due() != 0: bad.append("wrong order counts")
	for q in L: R.spell(q)
	if R.due() != 5: bad.append("word not told")
	R.hush(); print("library ok" if bad.is_empty() else "library BAD " + str(bad)); quit()
