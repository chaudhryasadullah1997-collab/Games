extends SceneTree
# the rules of the mirror theatre, one by one
var G; var bad := []
func _init(): go.call_deferred()
func wait(n): for i in n: await process_frame
func ok(n, c, x = ""): print("  ", "ok  " if c else "BAD ", n, " ", x); if not c: bad.append(n)
func put(k, p): var f = G.spawn(k, 0, p); f.born = 0; f.cd = 99.0; f.D = f.D.duplicate(); f.D.sp = 0.0; f.hp = 1e5; f.mhp = 1e5; return f
func wipe(): for f in G.foes.duplicate(): f.queue_free()
func go():
	G = load("res://main.tscn").instantiate(); root.add_child(G); await wait(5)
	G.cls = "lamplighter"; G.start(); G.map_t = .3; G.set_level(G.index("theatre")); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); await wait(3); var R = G.realm; var H = G.hero; G.hall = 0; H.mhp = 1e6; H.hp = 1e6; H.up.crit = 0.0
	var c = R.halls[0].c; H.position = c + Vector3(-5, .2, 0); H.face = Vector3.FORWARD; await wait(4); ok("the reflection is there", R.on(H) and R.twins[H].C.size() > 0 and R.twins[H].C.values()[0].visible)
	var e = put("dancer", c + Vector3(5, .2, -1.4)); await wait(2); var h0 = e.hp; G.arc(H, 120, 2.0, 20, 0, 0); ok("it strikes over there", e.hp < h0, h0 - e.hp); ok("aim knows where", G.spot(e).x < 0)
	h0 = e.hp; G.blast(c + Vector3(-5, .2, -1.4), 60, 20); ok("a blast in two places", e.hp < h0)
	h0 = e.hp; G.shoot({p = H.position, v = Vector3(0, 0, -10), r = .3, d = 20, life = .5, k = "needle", c = Color.WHITE}); await wait(20); ok("a shot in two places", e.hp < h0)
	e.position = c + Vector3(.3, .2, -1.2); H.position = c + Vector3(-.6, .2, 0); await wait(1); h0 = e.hp; G.arc(H, 120, 6.3, 20, 0, 0); var both = h0 - e.hp; R.twins[H].n = 0; R.twins[H].back = 9.0; await wait(20); h0 = e.hp; G.arc(H, 120, 6.3, 20, 0, 0); var one = h0 - e.hp; ok("from both sides hurts more", both > one * 2.2, [both, one])
	R.whole(H); H.position = c + Vector3(-5, .2, 0); e.position = c + Vector3(5, .2, -1.2); await wait(2); H.inv = 0; h0 = H.hp; for i in 3: R.twins[H].inv = 0; G.boom(R.m(H.position), 100, 10, Color.WHITE, 1)
	ok("three blows break it, and not you", R.twins[H].n == 0 and H.hp == h0, R.twins[H].n); await wait(3); ok("it is gone", not R.on(H) and not R.twins[H].C.values()[0].visible or R.twins[H].show > .5)
	H.position = c + Vector3(-.5, .2, 0); await wait(2); H.dash_t = .1; H.position = c + Vector3(.5, .2, 0); await wait(2); ok("through the glass it is whole", R.twins[H].n == 3)
	H.dash_t = 0; H.position = c + Vector3(-5, .2, 0); await wait(2); G.bolt(c + Vector3(2, 1.2, 3), Vector3(-9, 0, 0), 5); for i in 40: await process_frame
	ok("their shot breaks on it", G.bolts.is_empty()); wipe(); await wait(3)
	var p = put("marionette", c + Vector3(5, .2, .3)); await wait(2); H.dash_t = .1; H.dash_d = Vector3.BACK; await wait(2); ok("a dash cuts the strings, over there too", p.cracked > 0, [p.cracked, H.dash_t, H.position - c, G.clock, G.state, p.live()]); H.dash_t = 0; wipe(); await wait(3)
	# a foe over there goes for the reflection
	var a = G.spawn("dancer", 0, c + Vector3(5, .2, -6)); G.timers.clear(); G.still_t = 0; a.born = 0; H.position = c + Vector3(-5, .2, 0); H.inv = 0; h0 = H.hp
	for i in 240:
		await process_frame; G.still_t = 0; for f in G.foes.duplicate(): if f != a: f.queue_free()
		a.hp = 1e5; R.twins[H].n = maxi(R.twins[H].n, 1); if R.twins[H].n < 3 and i > 30: break
	ok("it goes for the reflection", a.position.x > c.x and H.hp == h0, [a.position, h0 - H.hp, R.twins[H].n, G.by]); wipe(); await wait(3); R.whole(H)
	# the puzzle
	G.way = {k = "mark", tw = "", pay = "glass"}; G.task = load("res://task.gd").new(); G.task.begin(G, 0, G.way); G.fight = true; ok("three marks", R.bells.size() == 3)
	var q0 = R.due(); H.position = q0.p; for j in 30: R.mark_(.05)
	ok("not you", not q0.rung)
	for i in 3: var q = R.due(); if q: H.position = R.m(q.p); R.twins[H].was = H.position; for j in 30: R.mark_(.05)
	ok("your reflection", R.bells.all(func(q): return q.rung)); R.hush(); wipe(); G.fight = false; await wait(4)
	# the boss, for a while in each half
	G.timers.clear(); R.lock = -1; G.hall = 4; R.set_glass(4); var c4 = R.halls[4].c; H.position = c4 + Vector3(-5, .2, 3); G.intro_t = 0; var b = G.spawn("understudy", 4, c4 + Vector3(5, .3, 0)); b.born = 0; h0 = H.hp; var seen_ = {}; var opp = 0; var n = 0
	for i in 1500:
		await process_frame; G.state = "play"; H.position = c4 + Vector3(-5 + 2 * sin(i * .02), .2, 3 * cos(i * .03)); H.inv = 0; R.twins[H].n = 3; b.hp = b.mhp * (.9 if i < 700 else .4); n += 1; opp += int(R.away(b.position, H.position)); if b.moves: seen_[b.moves.back()] = 1
	ok("every move", seen_.size() == 6, seen_.keys()); ok("it stays over there", opp > n * .45, float(opp) / n); ok("it hurts you", H.hp < h0, h0 - H.hp); ok("the glass drifts", R.drift and absf(R.gx - c4.x) > .01)
	b.hp = 1; b.cracked = 0; G.hit(b, 50); await wait(60); ok("it dies", not is_instance_valid(b) or b.dead)
	print("theatre ok" if bad.is_empty() else "theatre BAD " + str(bad)); quit()
