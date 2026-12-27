# the rows of the bosses: the fan reaches what it shows and nothing else, whoever stands still is hit, whoever is far off is not, and at the end it stands open and takes more
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "kindler", "9999", "god", "level=drowned", "hall=0"]); B.G = G; G.bot = B; root.add_child(B); for i in 20: await process_frame
	G.bot = null; B.set_process(false); G.auto = false; G.set_process(true); var bad := ""; var h = G.hero; var p: Vector3 = h.position
	for q in [[Vector3(0, 0, 3), true], [Vector3(0, 0, 5.5), false], [Vector3(0, 0, -3), false], [Vector3(3, 0, 1), false], [Vector3(1.5, 0, 3), true]]: h.position = p + q[0]; if G.on_fan(p, Vector3.BACK, 4.5, .9) != q[1]: bad += " fan %s" % q[0]
	h.position = p; var T = load("res://rows.gd")
	for k in T.R: for S in T.R[k]: for b in S: if b[0] not in ["sweep", "smash", "stab", "spin"] or b.size() != 4 or b[1] < .3 or b[2] < 1: bad += " table " + k
	for k in ["snuffer", "choir", "orrery", "cat", "bob", "isaude"]: # the others need their own realm; boss_test has them
		G.queue.clear(); for f in G.foes.duplicate(): f.dead = true; f.queue_free()
		G.foes.clear(); G.fight = true; var e = G.spawn(k, 0); e.position = p + Vector3(0, 0, 3); e.mhp = 1e7; e.hp = 1e7; e.poise = 1e7; e.rows.cd = 0; h.mhp = 1e7; h.hp = 1e7; var hurt := 0; var hp: float = h.hp; var t := 0
		while e.rows.opened == 0 and t < 600: await process_frame; t += 1; if G.state == "boon": G.take(G.offer(3, false)[0])
		var open: bool = e.rows.gape > 0 and e.rows.ring != null; hurt = int(h.hp < hp); var a: float = e.hp; G.hit(e, 50, {w = 1, kn = 0}); var d1: float = a - e.hp; for i in 150: await process_frame; if e.rows.gape <= 0: break
		var left: bool = e.rows.gape <= 0 and e.rows.ring == null; print("  ", k, " open ", open, " after ", t / 30.0, " s, closes ", left, ", hits whoever stands still ", hurt, ", takes ", roundi(d1)); if not open or not left or not hurt: bad += " " + k
	print("rows ", "BAD" + bad if bad else "ok"); quit()
