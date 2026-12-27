# a line closes to a ring, strikes who is inside and nobody else, colours a pane; a wolf bites it; the pot fills the pen; the boss's line can be cut; three panes win the puzzle
extends SceneTree
func _init() -> void: go.call_deferred()
func wait(n: int) -> void: for i in n: await process_frame
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await wait(2); var bad := []
	G.cls = "lamplighter"; G.start(); G.map_t = .3; G.set_level(G.index("arena")); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); await wait(3); var R = G.realm; var H = G.hero; G.hall = 0; H.mhp = 1e6; H.hp = 1e6
	G.fight = true; G.queue = []; G.foes = []; var c: Vector3 = R.halls[0].c + Vector3(0, .2, 0); var a = G.spawn("compass", 0, c + Vector3(1, 0, 0)); var b = G.spawn("compass", 0, c + Vector3(8, 0, 0)); await wait(50)
	for e in [a, b]: e.cd = 99; e.hp = 1e5; e.mhp = 1e5; e.stun = 99
	a.position = c + Vector3(1, 0, 0); b.position = c + Vector3(9, 0, 0); H.play = false
	for i in 40: # run a ring round the first
		var t := TAU * i / 36; H.position = c + Vector3(1 + cos(t) * 2.6, 0, sin(t) * 2.6); R.write(.02)
	if a.hp >= 1e5: bad.append("ring struck nobody")
	if b.hp < 1e5: bad.append("ring struck somebody outside")
	var x = R.panes[0][1]; R.pens[H].L = []; for i in 40: var t := TAU * i / 36; H.position = x.p + Vector3(cos(t) * 2, 0, sin(t) * 2); R.write(.02)
	if x.goal != 1.0: bad.append("pane not coloured")
	var w = G.spawn("scribble", 0, c + Vector3(-6, 0, 0)); await wait(50); w.cd = 99; R.pens[H].L = []; for i in 14: H.position = c + Vector3(-7 + i * .5, 0, 4); R.write(.02)
	var n: int = R.pens[H].L.size(); w.position = c + Vector3(-6, 0, 4); w.vel = Vector3(9, 0, 0); R.write(.0); if R.pens[H].L.size() >= n: bad.append("wolf did not bite %d" % n)
	w.queue_free(); G.foes = [a, b]; R.strike(R.wells[0].p, .5); if R.pens[H].full < 7: bad.append("pen not full")
	var s = G.spawn("scrawl", 0, c + Vector3(-5, 0, -4)); await wait(12); var h0: float = s.hp; s.laps = {t = 0.0, c = c, a = 0.0, go = 1.0, L = []}; R.theirs = {e = s, L = s.laps.L}; for i in 8: s.laps.L.append({p = c + Vector3(-4 + i, .28, -3), t = 0.0})
	R.pens[H].was = c + Vector3(0, 0, -2); H.position = c + Vector3(0, 0, -4); H.dash_t = .1; R.write(.02); H.dash_t = 0; if R.theirs or s.cracked <= 0 or s.hp >= h0: bad.append("line not cut")
	s.queue_free(); G.foes = [a, b]; R.blanks(0); for q in R.bells: R.pens[H].L = []; for i in 40: var t := TAU * i / 36; H.position = q.p + Vector3(cos(t) * 2, 0, sin(t) * 2); R.write(.02)
	if not R.bells.all(func(q): return q.rung): bad.append("puzzle not solved")
	print("arena ok" if bad.is_empty() else "arena BAD " + str(bad)); quit()
