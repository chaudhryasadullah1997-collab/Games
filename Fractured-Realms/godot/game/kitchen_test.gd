# the foot flattens monsters and bread, a button goes from one to the next, a walnut cracks, crumbs heal
extends SceneTree
func _init() -> void: go.call_deferred()
func wait(n: int) -> void: for i in n: await process_frame
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await wait(2); var bad := []
	G.cls = "watcher"; G.start(); G.map_t = .3; G.set_level(G.index("kitchen")); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); await wait(3); var R = G.realm; var H = G.hero; G.hall = 0; R.foot.t = 1e6; H.mhp = 1e6; H.hp = 1e6
	var c: Vector3 = R.halls[0].c + Vector3(0, .2, 0); H.position = c + Vector3(8, 0, 0); var a = G.spawn("amberant", 0, c); var b = G.spawn("amberant", 0, c + Vector3(6, 0, 6)); await wait(40)
	for e in [a, b]: e.cd = 99
	a.position = c; b.position = c + Vector3(6, 0, 6); H.hp = H.mhp; R.stamp(c, 0.0, 7.6); await wait(2)
	if is_instance_valid(a) and not a.dead: bad.append("not crushed")
	if not is_instance_valid(b) or b.dead: bad.append("crushed from afar")
	if H.hp < H.mhp: bad.append("hero hurt from afar")
	H.inv = 0; H.position = c; R.stamp(c, 0.0, 7.6); if H.hp >= H.mhp: bad.append("hero not hurt under it")
	for f in G.foes: f.queue_free()
	G.foes = []; var q = R.buttons.filter(func(x): return x.h == 0)[0]; R.buttons = [q]; R.blocks_.clear(); var n: int = R.loaves.size(); R.here = 0; q.p = c; H.position = c + Vector3(0, 0, 1.6); var L := []; for i in 3: L.append(G.spawn("knight", 0, c + Vector3(i * 1.5 - 1.5, 0, -3.5 - i)))
	await wait(40); for i in 3: L[i].position = c + Vector3(i * 1.5 - 1.5, 0, -3.5 - i); L[i].cd = 99; L[i].mhp = 1e5; L[i].hp = 1e5
	R.strike(c, 1.0); for i in 45: await process_frame; R.roll(1 / 30.0)
	if q.run < 3: bad.append("button hit only %d" % q.run)
	var l = R.loaves[0]; R.stamp(l.p, 0.0, 7.6); if R.loaves.size() >= n or R.crumbs.is_empty(): bad.append("bread not broken")
	H.hp = 100; H.dead = false; var k = R.crumbs[0]; k.t = 20; H.position = k.p; R.tick(.03); if H.hp <= 100: bad.append("crumb does not heal")
	R.nuts(0); await wait(2); for x in R.bells: R.stamp(x.p, 0.0, 7.6)
	if not R.bells.all(func(x): return x.rung): bad.append("nut not cracked")
	R.hush(); print("kitchen ok" if bad.is_empty() else "kitchen BAD " + str(bad)); quit()
