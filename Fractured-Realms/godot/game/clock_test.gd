# in stopped time blows wait and then all land; a struck shot flies back at once; shots drift between strokes
extends SceneTree
func _init() -> void: go.call_deferred()
func wait(n: int) -> void: for i in n: await process_frame
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await wait(2); var bad := []
	G.cls = "watcher"; G.start(); G.map_t = .3; G.set_level(G.index("clock")); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); await wait(3); var R = G.realm; var H = G.hero; G.hall = 0; H.mhp = 1e6; H.hp = 1e6
	var c: Vector3 = R.halls[0].c + Vector3(0, .2, 0); H.position = c; var a = G.spawn("guard", 0, c + Vector3(2, 0, 0)); await wait(40); a.mhp = 1e5; a.hp = 1e5; a.cd = 99; a.position = c + Vector3(2, 0, 0)
	G.freeze(.6); for i in 5: G.hit(a, 30, {w = 1})
	if a.hp < 1e5 or a.held.size() != 5: bad.append("blows did not wait")
	await wait(45); if a.hp >= 1e5 or a.held: bad.append("blows never landed")
	if G.want.grey > 0: bad.append("still grey")
	for b in G.bolts: b.n.queue_free()
	G.bolts = []; a.position = c + Vector3(6, 0, 0); a.cd = 99; a.stun = 9; R.t = 0; R.runs = false; G.bolt(c + Vector3(1.5, 1, 0), Vector3(-5, 0, 0), 5); var b = G.bolts[0]; b.go = 0; var x: float = b.n.position.x; G.theirs(.1); var way: float = x - b.n.position.x
	if way < .05 or way > .3: bad.append("drift %.2f" % way)
	H.aim = a.position; var h0: float = a.hp; R.turn(c + Vector3(1.5, 0, 0), 1.0); for i in 20: G.theirs(.03)
	if a.hp >= h0: bad.append("golden shot missed")
	print("clock ok" if bad.is_empty() else "clock BAD " + str(bad)); quit()
