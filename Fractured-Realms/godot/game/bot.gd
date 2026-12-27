extends Node
# a test player. play CLASS [seconds] [god] [still] [arm=x] [level=n] [hall=n] [mode=x] [dare]  |  shot OUT CLASS time,time,... [title|choose|hub|shop|book|...same words]
var G: Node3D; var A := OS.get_cmdline_user_args(); var wide := A.has("wide"); var wide_off := Vector3(float(opt("cx", "0")), float(opt("cy", "5.6")), float(opt("cz", "11"))); var shots := false; var t := 0.0; var times: Array = []; var n := 0; var end := 150.0; var god := false; var ready_ := false; var stuck := 0.0; var best_x := 0.0; var hold := false; var hurts := {}; var last_hp := 0.0; var warps := 0; var said := -1; var jt := 0.0; var still_at := Vector3.ZERO; var around := 0.0
func opt(k: String, d: String) -> String:
	for a in A: if a.begins_with(k + "="): return a.substr(k.length() + 1)
	return d
func lv() -> int: var x := opt("level", "0"); return int(x) if x.is_valid_int() else G.index(x)
func _ready() -> void:
	seed(int(opt("seed", "7"))); shots = A[0] == "shot"; if shots: times = Array(A[3].split(",")).map(func(x): return float(x))
	else: end = float(A[2]) if A.size() > 2 else 150.0
	god = A.has("god") or shots and not A.has("mortal"); go.call_deferred()
func go() -> void:
	if shots: for k in ["realms", "smith", "wardrobe", "oath", "pattern", "controls", "settings", "controller", "bag", "compare"]: if A.has(k): G.set_quality(0); G.hud.fade.visible = false; Save.c.set_value("s", "glass", 240); Save.c.set_value("s", "pts", 11); Save.c.set_value("s", "pattern", ["01", "02", "03", "04", "b0", "12", "51"]); Save.c.set_value("s", "name", "Asad"); Save.c.set_value("s", "lv_blade", 4); G.cls = A[2]; G.hub(); G.panes = ["drowned", "quiet"] if k == "realms" else []; G.bag = ["bow", "scythe"]; G.was = "hub"; G.state = "bag" if k in ["bag", "compare"] else G.state; if k == "bag": for b in ["fire", "frost", "dmg", "dmg", "chain"]: G.boons.append(b)
	if shots and A.has("lobby"): G.title(); G.hud.lobby(); var l: Lobby = G.hud.menu.find_children("*", "", true, false).filter(func(c): return c is Lobby)[0]; for i in 3: l.press([-1, Keys.RIGHT, 0][i], "ok")
	if shots and A.has("lobby"): var l: Lobby = G.hud.menu.find_children("*", "", true, false).filter(func(c): return c is Lobby)[0]; l.press(0, "down"); l.press(0, "right"); l.press(1, "ok"); G.hud.fade.visible = false; return
	if shots: for k in ["realms", "smith", "wardrobe", "oath", "pattern", "controls", "settings", "controller", "bag", "compare"]: if A.has(k): if k in ["controls", "settings", "controller"]: G.state = "pause"; G.hud.call(k, G.hud.pause); return
	if shots: for k in ["realms", "smith", "wardrobe", "oath", "bag", "compare"]: if A.has(k): if k == "realms": G.state = "realms"; G.hud.realms(false); return
	if shots: for k in ["smith", "wardrobe", "oath", "pattern", "bag", "compare"]: if A.has(k): G.hud.call(k); return
	if shots: G.auto = false; G.scale_ = float(opt("sc", "1")); G.set_quality(int(opt("q", "2"))); G.hud.fade.visible = false
	if shots and A[2] == "title": G.title(); if A.has("intro"): G.intro()
	if shots and A[2] == "title": return
	G.cls = A[2] if shots else A[1]; G.weapon = opt("arm", ""); G.mode = opt("mode", "Normal"); G.vows = Array(opt("vows", "").split(",", false)); if opt("web", ""): Save.put("pts", 20); Save.put("pattern", Array(opt("web", "").split(",")))
	if A.has("choose"): G.choose(); return
	var crew := int(opt("coop", "0")); if crew: for i in crew: var c: String = ([G.cls] + G.ORDER.filter(func(x): return x != G.cls))[i]; G.seats.append({dev = i, cls = c, weapon = G.HEROES[c].weapon, spell = G.HEROES[c].s, wear = ["ink", "tide", "ember", "star"][i]})
	if A.has("hub") or A.has("shop") or A.has("book"): for k in opt("mems", "").split(",", false): Save.put("mem_" + k, true)
	if A.has("hub") or A.has("shop") or A.has("book"): Save.c.set_value("s", "glass", 140); for i in (0 if A.has("fresh") else 4): Save.note({hero = ["watcher", "cutter", "lamplighter", "kindler"][i], weapon = ["bow", "cutters", "scythe", "staff"][i], mode = "Normal", hard = 1, level = i + 1, won = i == 3, kills = 60 + i * 37, time = 400.0 + i * 222, glass = 30 + i * 12, by = ["the Snuffer", "thorns", "The Choir", ""][i], hit = 200})
	if A.has("hub") or A.has("shop") or A.has("book"): G.hub(); if A.has("shop"): G.hud.shop()
	if A.has("fresh"): G.done_i = int(opt("fr", "0")); G.hero.position = Vector3(3.6, .2, 4.2)
	if A.has("book"): G.hud.book()
	if G.state in ["hub", "shop"]: if opt("x", ""): G.hero.position = Vector3(float(opt("x", "0")), .2, float(opt("z", "0")))
	if G.state in ["hub", "shop"]: return
	G.start(); if A.has("card"): G.begin(lv()); G.hud.card(lv()); G.state = "x"; return
	for k in opt("facets", "").split(",", false): G.facets[k.split(":")[0]] = k.split(":")[1]
	if opt("spell", ""): G.spell = opt("spell", "")
	if opt("full", ""): G.hero.ult = 100
	if opt("make", ""): G.made[G.weapon] = Loot.make(G.weapon, int(opt("make", "0")))
	for b in opt("boons", "").split(",", false): G.apply(b)
	G.begin(lv())
	if opt("hall", ""): G.map_t = .3; G.build(); G.state = "play"; G.hud.play(); var h := int(opt("hall", "0")); for i in h: G.realm.links[i].open = true; G.realm.halls[i].goal = 1.0; if G.realm.links[i].gate: G.realm.links[i].gate.visible = false; G.realm.links[i].up = 1.0
	if opt("hall", ""): for f in G.warm: f.visible = false
	if opt("hall", ""): var h := int(opt("hall", "0")); G.hero.position = G.realm.under(G.realm.halls[h].c + Vector3(0, 1, 0)) if G.side else G.realm.halls[h].c + Vector3(0, 0, float(opt("dz", "4"))); G.look = G.hero.position; G.eye = G.want.duplicate(); if opt("task", ""): G.way = {k = opt("task", ""), tw = opt("tw", ""), pay = opt("pay", "light")}
	if opt("hall", ""): G.enter(int(opt("hall", "0")))
	if opt("pos", ""): var q := opt("pos", "").split(","); G.hero.position = G.realm.halls[int(opt("hall", "0"))].c + Vector3(float(q[0]), .2, float(q[1]))
	if opt("px", ""): G.map_t = .3; G.build(); G.state = "play"; G.hud.play(); var x := float(opt("px", "0")); G.hero.position = Vector3(x, G.realm.top_of(int(x)), 0); G.look = G.hero.position; G.hall = G.realm.halls.filter(func(q): return q.x1 < x).size() - 1; best_x = x; G.lead().safe = G.hero.position # somewhere in a realm seen from the side
	if A.has("riddle"):
		G.timers = []; G.fight = false; for f in G.foes: f.queue_free()
		G.foes = []; if G.L.id == "drowned": Things.mirrors(G.realm, G.hall)
		else: Things.bells(G.realm, G.hall)
		if G.L.id == "drowned" and not shots: G.realm.spots = G.realm.spots.filter(func(s): return s.has("riddle")); var S: Array = G.realm.spots.duplicate(); for a in 8: for b in 8: for c in 8: if G.realm.spots: S[0].f.call(); if c == 7: S[1].f.call(); if c == 7 and b == 7: S[2].f.call()
		if not shots: G.later(4.5, func(): if G.realm.spots: var S: Array = G.realm.spots.duplicate(); S[(S[0].s.tune[0] + 1) % 4].f.call(); print("wrong bell: starts again ", S[0].s.i == 0 and S[0].s.busy))
		if not shots: G.later(9, func(): if G.realm.spots: var S: Array = G.realm.spots.duplicate(); for i in S[0].s.tune: S[i].f.call())
		if not shots: G.later(9.2, func(): print("solved: ", G.realm.spots.is_empty(), " boon follows")); return
	if A.has("fail"): G.hall = 0; G.realm.lock = 0; G.timers = []; G.dare("kills")
	if A.has("inbag"): G.get_tree().create_timer(1).timeout.connect(func(): G.bag = ["bow"]; G.was = "play"; G.hud.bag())
	if A.has("land") and G.realm.lands: var p: Vector3 = G.realm.lands.filter(func(q): return G.realm.hall_of(q) == int(opt("hall", "0")))[0]; G.hero.position = p + (G.realm.halls[int(opt("hall", "0"))].c - p).normalized() * float(opt("far", "5")); G.look = G.hero.position; for f in G.foes: f.queue_free()
	if A.has("open"): G.timers = []; G.queue = []; G.fight = false; for f in G.foes: f.queue_free()
	if A.has("open"): G.foes = []; G.open_hall(); var g: Array = G.realm.get_children().filter(func(c): return c is Story.Ghost); if g: G.hero.position = g[0].position + (Vector3(1.1, .1, 0) if G.side else Vector3(-1.5, 0, 2.0)); G.hero.position.z *= float(not G.side); G.look = G.hero.position
	if A.has("ways"): var g: Array = G.realm.spots.filter(func(s): return s.has("way")); G.hero.position = g[0].p + Vector3(.6, 0, 1.3 * float(not G.side)); G.hero.position.z *= float(not G.side); G.look = G.hero.position
	if opt("px", ""): G.hero.position = Vector3(float(opt("px", "0")), float(opt("py", "5")), 0); G.look = G.hero.position
func _process(dt: float) -> void:
	if A.has("rout") and G.fight and t > float(opt("dt", "4")): A.erase("rout"); print("rout ", G.foes.size()); for f in G.foes.duplicate(): if f.live() and not f.big: f.position = G.realm.fit(G.hero.position + (f.position - G.hero.position).limit_length(4), .5, G.hall); G.hit(f, 9999, {w = 1})
	if A.has("pieces") and fmod(t, 1) < dt: print("pieces ", int(t), " ", Wreck.loose.filter(func(b): return is_instance_valid(b)).map(func(b): return [snappedf(b.global_position.y, .01), b.sleeping]).slice(0, 14))
	if A.has("straw") and G.state == "hub" and G.foes and fmod(t, .5) < dt: G.hit(G.foes[0], 40, {w = 1, po = 2})
	if A.has("half"): get_viewport().scaling_3d_scale = .55
	t += dt; if opt("turn", ""): G.turned = float(opt("turn", "0")); G.tilt = float(opt("tilt", "0"))
	if (wide or A.has("close")) and G.hud.dash: G.hud.game.visible = false; G.hud.toast_box.visible = false
	if shots:
		RenderingServer.viewport_set_active(get_viewport().get_viewport_rid(), times.is_empty() or t > times[0] - float(opt("pre", ".2"))) # only draw what will be looked at
		if times and t >= times[0]:
			times.pop_front(); var k := n; n += 1; get_viewport().get_texture().get_image().save_jpg("%s-%d.jpg" % [A[1], k], .92); print("COST %s objects %d calls %d triangles %d lights %d nodes %d" % [G.L.id, RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_OBJECTS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME), RenderingServer.get_rendering_info(RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME), G.find_children("*", "Light3D", true, false).size(), get_tree().get_node_count()]); if times.is_empty(): times_(); get_tree().quit()
	elif G.state in ["won", "lost", "done"] or t > end:
		if not ready_: ready_ = true; print("%s/%s %s (%d fell) after %d s, %s hall %d wave %d, kills %d, light %d/%d, flasks %d, panes %s, hardest %d, glass %d, warps %d, by %s, hurt %s, boons %s, curses %s, left %s" % [G.cls, G.weapon, G.state, G.fallen, G.clock, G.L.id, G.hall + 1, G.wave, G.kills, G.hero.hp, G.hero.mhp, G.flasks, G.panes, G.best_hit, G.glass, warps, G.by, hurts, G.boons, G.curses, G.foes.map(func(f): return "%s %d" % [f.k, f.hp])]); get_tree().create_timer(3.5).timeout.connect(get_tree().quit)
	if A.has("chart") and G.state == "play" and t > .4: A.erase("chart"); G.chart()
	if A.has("boon") and G.state == "play" and t > .4: A.erase("boon"); G.pick(false, func(): pass); return
	if A.has("ending") and G.state == "play" and t > .4: A.erase("ending"); G.state = "won"; G.hud.ending(G.finale); return
	if A.has("loot") and G.state == "play" and t > .4: A.erase("loot"); G.timers = []; G.fight = false; for f in G.foes: f.queue_free()
	if A.has("loot2") and G.state == "play" and t > .5: A.erase("loot2"); G.foes = []; for i in 3: Things.drop_arm(G.realm, G.hero.position + Vector3(i * 2 - 2, 0, -2.5 + float(opt("dz", "0"))), ["blade", "scythe", "bow"][i], Loot.make(["blade", "scythe", "bow"][i], i + 1)); if i < 2: Loot.facet(G, G.hero.position + Vector3(i * 3 - 1.5, 0, 1.5))
	if A.has("facet") and G.state == "play" and t > .4: A.erase("facet"); G.set_facet(opt("f", "storm"), func(): pass); return
	if A.has("maren") and G.state == "play" and t > .4: A.erase("maren"); G.timers = []; for f in G.foes: f.queue_free()
	if A.has("maren2") and G.state == "play" and t > .5: A.erase("maren2"); G.foes = []; G.boss_down()
	if A.has("scene") and G.state == "play" and t > .4: A.erase("scene"); G.remember(opt("mem", "drowned"), func(): pass); return
	if A.has("done") and G.state == "play" and t > .4: G.kills = 143; G.glass = 87; G.clock = 512; G.hud.finish(false)
	if G.state == "realms" and not shots: var P: Array = Data.LEVELS.map(func(l): return l.id).filter(G.open_pane); G.hud.close(); G.step_into(G.index("window" if "window" in P else P.pick_random()), false); return
	if G.state == "memory" and not shots and fmod(t, .5) < dt: var B: Array = G.hud.menu.find_children("*", "Button", true, false).filter(func(b): return not b.disabled and not b.is_queued_for_deletion()); if B: print("  screen: ", B.map(func(b): return b.text)); (B.pick_random() if G.src == G.NOBODY and B.size() > 3 else B.back()).pressed.emit(); return
	if G.state == "boon" and not shots: G.hud.close(); G.take(G.offer(1, false)[0])
	if not G.hero: return
	var step: int = G.depth() * 10 + G.hall; if step != said and G.state == "play" and not shots: said = step; print("  %4d s  %s hall %d  light %d flasks %d  %s %s -> %s" % [G.clock, G.L.id, G.hall + 1, G.hero.hp, G.flasks, G.task.k, G.task.tw, G.task.pay])
	if G.hero.hp < last_hp - .5: hurts[G.by] = int(hurts.get(G.by, 0) + last_hp - G.hero.hp)
	if A.has("why") and G.quiet_t > 20 and int(t) != int(t - dt): for f in G.foes: print("QUIET %.0f %s at %s state %s y %.1f hero %s vel %s" % [G.quiet_t, f.k, f.position, f.state, f.y, G.hero.position, f.vel])
	if god: for h in G.heroes: h.hp = h.mhp
	last_hp = G.hero.hp
	if A.has('spikes'): spike()
	if A.has('seen') and G.state == "play" and G.hero and G.cam and t > 3: seen_n += 1; var q: Vector2 = G.cam.unproject_position(G.hero.position + Vector3(0, .9, 0)); var z: Vector2 = get_viewport().get_visible_rect().size; if q.x < 0 or q.y < 0 or q.x > z.x or q.y > z.y: seen_out += 1; if seen_out % 5 == 1: print("OUT %.1f s at %s y %.1f %s fall %s foes %s" % [t, q.round(), G.hero.position.y, z, G.hero.vy, G.foes.map(func(f): return f.k)])
	if A.has('seen') and int(t * 30) % 300 == 0: print("SEEN out %d of %d, foes %s" % [seen_out, seen_n, G.foes.map(func(f): return f.k)])
	if A.has('zoo') and G.state == "play" and t > .5: A.erase('zoo'); G.timers = []; G.queue = []; for f in G.foes: f.queue_free()
	if A.has('zoo2') and G.state == "play" and t > .7: A.erase('zoo2'); G.foes = []; var K := opt("zk", "").split(","); for i in K.size(): var f: Foe = G.spawn(K[i], G.hall, G.realm.halls[G.hall].c + Vector3((i % 5 - 2) * 3.4, .3, (i / 5) * 3.6 - 3.6)); f.cd = float(opt("zc", "99")); f.D = f.D.duplicate(); f.D.sp = 1.0 if f.cd > 9 else f.D.sp; f.face = Vector3.BACK
	if A.has('shares') and t > float(opt('at', '8')): A.erase('shares'); shares()
	if A.has('heavy') and t > 8 and G.foes.size() > 3: A.erase('heavy'); heavy()
	if A.has('grip'): gripped(); if t > end and not A.has('said'): A.append('said'); print('GRIP %s %s: worst %.2f m, off the hand in %d of %d frames; lowest foot %.2f m, in the floor in %d' % [G.cls, G.weapon, worst, slips, frames, sunk, under])
	if A.has('traps') and t > 1.0: # all kinds round you, to look at
		A.erase('traps'); for q in G.realm.traps: q.queue_free()
		G.realm.traps.clear(); var K_: Array = Trap.NAMES.keys(); for i in 6: var q := Trap.new(); G.realm.add_child(q); q.make(K_[i], G.hall, G.hero.position + (Vector3([-6, 0, 6][i % 3], .02, -4.5 if i < 3 else 1.5) if not G.side else Vector3(i * 4 - 8, 0, 0))); G.realm.traps.append(q)
	if A.has('stop') and t > float(opt("at", "5")): A.erase('stop'); G.freeze(2.2)
	if A.has('gift') and t > float(opt("at", "5")): A.erase('gift'); Magic.gift(G.hero)
	if A.has('magic') and t > float(opt("at", "5")): A.erase('magic'); G.hero.cast(opt("spell", "frost"))
	if opt("bhp", "") and G.hud.boss and is_instance_valid(G.hud.boss): if G.intro_t > 0: G.intro_t = 0; G.hud.film()
	if opt("bhp", "") and G.hud.boss and is_instance_valid(G.hud.boss): G.hud.boss.hp = minf(G.hud.boss.hp, G.hud.boss.mhp * float(opt("bhp", "1"))) # straight into a later stage
	if A.has('ink'): if t > float(opt("at", "5")) and G.foes: G.draw_rest = 0; G.drawn(G.foes[0].position + Vector3(0, 1, 0)); Engine.time_scale = 1; G.slow_t = 0; G.draw_t = float(opt("ph", ".2"))
	if A.has('dbg') and G.hall >= 0 and not G.side and still_at != Vector3.ZERO and int(t) % 10 == 0 and fmod(t, 1) < .04: print('dbg ', int(t), ' ', G.state, ' ', G.realm.lock, ' hall ', G.hall, ' at ', G.realm.hall_of(G.hero.position), ' ', G.hero.position, ' near ', G.near.get('n', ''), ' stuck ', around, ' links ', G.realm.links.map(func(l): return l.open), ' fight ', G.fight, ' foes ', G.foes.size(), ' vel ', G.hero.vel, ' move ', read().move, ' atk ', G.hero.atk, ' free ', range(8).map(func(i): var q: Vector3 = G.hero.position + Vector3(.1, 0, 0).rotated(Vector3.UP, i * PI / 4); return snappedf(G.realm.fit(q, .3).distance_to(G.hero.position), .01)), ' blocks ', G.realm.blocks_.filter(func(b): return b.c.distance_to(G.hero.position) < 3), G.realm.halls[1].lamps.map(func(l): return snappedf(l.p.distance_to(G.hero.position), .1)))
func read() -> Dictionary:
	var H: Hero = G.hero; var r: Dictionary = G.NOTHING.merged({move = Vector3.ZERO, aim = H.position + H.face * 3}); if A.has("still") or G.state != "play": return r
	if A.has("swing"): r.move = Vector3(.8, 0, .6); r.aim = G.hero.position + Vector3(2, 0, 1); r[opt("do", "hit")] = true if opt("do", "hit") == "hit" else t > float(opt("dt", "3")) and t < float(opt("dt", "3")) + .1; return r
	if G.side: return sideways(r)
	var e: Foe = G.nearest(H.position, 99); var fallen: Array = G.heroes.filter(func(h): return h.dead); if fallen and H == G.standing().back() and randf() < .97: r.move = H.flat(fallen[0].position - H.position) if fallen[0].position.distance_to(H.position) > 1.2 else Vector3.ZERO; return r
	if G.fight and G.task.k == "keeper" and G.task.shines(H.position, .22): r.dash = true
	if not e and G.fight and G.task.marks(): r.move = H.flat(G.task.marks()[0] - H.position); return r
	if not e and H != G.lead(): r.move = H.flat(G.lead().position - H.position) * minf(1, maxf(0, G.lead().position.distance_to(H.position) - 1.5)); return r
	if not e:
		var go_to := Vector3.INF; for s in G.realm.spots.filter(func(q): return G.realm.hall_of(q.p) == G.hall): if s.get("n", "") in ["The fountain", "The golden fountain"] or s.has("way") and s.way == G.realm.spots.filter(func(q): return q.has("way"))[(G.hall + G.depth()) % 2].way and not G.realm.spots.any(func(q): return q.get("n", "") in ["A chest"] or q.get("act", "") == "Set it") or s.get("act", "") == "Step through" and not G.realm.spots.any(func(q): return "ountain" in q.get("n", "")) or (s.get("n", "") == "A chest" or s.get("act", "") == "Set it" or s.has("made") and not s.has("seen_") and Loot.worth(s.w, s.made) > Loot.worth(G.weapon, G.made.get(G.weapon, {})) and Hero.W[s.w].k == H.w.k) and not G.fight or s.get("n", "") == "The hourglass" and A.has("dare") and not G.fight: go_to = s.p; break
		if go_to != Vector3.INF and (G.realm.hall_of(H.position) == G.hall):
			r.move = H.flat(go_to - H.position); r.use = not G.near.is_empty() and G.near.p == go_to; stuck += get_process_delta_time(); if stuck > 12: H.position = go_to; stuck = 0; warps += 1; print('cannot use ', G.realm.spots.filter(func(s): return s.p == go_to).map(func(s): return s.get('n', s.get('act', '?'))), ' near ', G.near.get('n', G.near.get('act', '-')), ' ', G.state, ' links ', G.realm.links.map(func(l): return l.open), ' hurry ', get_tree().paused)
		elif G.realm.lock < 0 and G.hall < G.realm.halls.size() - 1:
			stuck += get_process_delta_time(); if stuck > 25: stuck = 0; warps += 1; print('lost on the way at ', H.position, ' hall ', G.hall, ' at ', G.realm.hall_of(H.position), ' links ', G.realm.links.map(func(l): return l.open), ' fight ', G.fight, ' foes ', G.foes.size(), ' L ', G.L.id, ' spots ', G.realm.spots.map(func(s): return s.get('n', s.get('act', '?'))), ' ', G.realm.blocks_.filter(func(b): return b.c.distance_to(H.position) < 3)); H.position = G.realm.halls[G.hall + int(G.hall < 0 or G.realm.links[G.hall].open)].c # not past a gate that is still shut
			var a: float = G.realm.dir(G.hall, G.hall + 1); var A_: Dictionary = G.realm.halls[G.hall]; var foot := Realm.ring_pos(A_.c, A_.r - 1, a); var top: Vector3 = G.realm.halls[G.hall + 1].c; var off: Vector3 = (H.position - A_.c); var to := foot if off.length() < A_.r - 1.5 and absf(angle_difference(atan2(off.z, off.x), a)) > .06 else top; r.move = H.flat(to - H.position); if still_at.distance_to(H.position) < .02: around = .8
			still_at = H.position; around -= get_process_delta_time(); if around > 0: r.move = r.move.rotated(Vector3.UP, 1.4)
		return r
	if H == G.lead(): stuck = 0
	var at_: Vector3 = G.spot(e); var d := H.flat(at_ - H.position); var far := at_.distance_to(H.position); r.aim = at_; var melee: bool = H.w.k in ["melee", "maul"]; var want := 1.2 + e.r if melee else 5.0
	r.move = d if far > want + .4 else (-d if far < want - .6 else d.cross(Vector3.UP) * .6); r.hit = far < (2.2 + e.r if melee else 9.0) and not (H.w.has("hold") and H.charge >= 1.05); r.hit_now = r.hit and fmod(t, .2) < .05
	var K: Array = G.task.marks(); if K and G.task.k != "vigil": K.sort_custom(func(a, b): return a.distance_to(H.position) < b.distance_to(H.position)); var o: float = K[0].distance_to(H.position); if o > (4.5 if G.task.k == "dark" else 1.9): r.move = H.flat(K[0] - H.position)
	if K and G.task.k in ["lamps", "nests", "thief"] and K[0].distance_to(H.position) < 2.4: r.aim = K[0]; r.hit = true; r.hit_now = fmod(t, .2) < .05
	r.flask = H.hp < H.mhp * (.45 if far > 3 else .28); r.special = far < 3 or not melee; r.ability = far < 4; r.ult = true; r.swap = G.bag.size() > 0 and H.fresh_cd <= 0 and randf() < .02; r.throw = far > 3 and far < 9 and randf() < .03; r.dash = danger(e) and randf() < .3 or (e.cracked > 0 and far < 3)
	if G.realm is Kitchen: for q in [G.realm.foot, G.realm.other]: if q and q.get("s", "") is not String or q and q.s in ["set", "fall"]: var len: float = q.s if q.s is float else Kitchen.LONG; if Kitchen.under_(H.position, q.p, q.a, len, .5): var side := Vector3(cos(q.a), 0, -sin(q.a)); r.move = side * signf(side.dot(H.position - q.p) + .01); r.dash = randf() < .25; r.hit = false
	if G.realm is Library: # it does not stand in fire, and burns what is made of paper when it can
		var R: Library = G.realm; var q: Vector3 = H.position + r.move * .9; if R.burning(q) or R.burning(H.position): if H.lit <= 0 and H.dashes > 0: r.dash = randf() < .2
		else: for a in [.8, -.8, 1.6, -1.6, 2.6]: if not R.burning(H.position + r.move.rotated(Vector3.UP, a) * .9): r.move = r.move.rotated(Vector3.UP, a); break
		if G.task.k == "spell" and R.bells and not G.task.over: var b: Array = R.bells.filter(func(x): return not x.rung and x.i == R.due()); if b and R.told > 6: r.aim = b[0].p; r.move = H.flat(b[0].p - H.position) if b[0].p.distance_to(H.position) > 1.5 else Vector3.ZERO; r.hit = b[0].p.distance_to(H.position) < 2.2; r.hit_now = r.hit and fmod(t, .2) < .05
		elif R.halls[R.here].lamps: for l in R.halls[R.here].lamps: if l.on and G.task.k != "lamps" and l.p.distance_to(H.position) < 1.9 and R.grid[R.here].hot.is_empty() and G.foes.size() > 2: r.aim = l.p; r.hit = true; r.hit_now = fmod(t, .2) < .05
	if G.realm is Theatre: # through the glass when the reflection is hurt; stand still where it is on the mark
		var R: Theatre = G.realm; var q: Dictionary = R.twin_(H); if q.n < 3 and q.burst <= 0 and H.dashes > 0 and fmod(t, 5) < 1.5: r.move = Vector3(signf(R.gx - H.position.x), 0, 0); r.dash = absf(R.gx - H.position.x) < 2.2
		elif G.task.k == "mark" and K and K[0].distance_to(H.position) < .9: r.move = Vector3.ZERO; r.dash = false
		elif e.k == "marionette" and e.cracked <= 0 and far < 3 and G.clock > e.get_meta("cut", 0.0): r.move = d; r.dash = randf() < .3
	if G.realm is Arena: # rings: round a pane when it is asked for, across the line of the wolf when that closes in
		if G.task.k == "colour" and K: var o: Vector3 = H.position - K[0]; o.y = 0; var l := o.length(); r.move = (o.normalized().cross(Vector3.UP) + o.normalized() * clampf(2.1 - l, -1, 1)).normalized()
		elif fmod(t, 8.0) < 4.2 and not e.big and G.foes.filter(func(f): return f.live() and f.position.distance_to(e.position) < 4).size() > 1: var o: Vector3 = H.position - e.position; o.y = 0; var l := o.length(); r.move = (o.normalized().cross(Vector3.UP) + o.normalized() * clampf(2.7 - l, -1, 1)).normalized()
		elif G.realm.theirs and G.realm.theirs.L.size() > 5: r.move = H.flat(G.realm.theirs.L[3].p - H.position); r.dash = H.position.distance_to(G.realm.theirs.L[3].p) < 3.0
	if is_instance_valid(G.stage) and G.stage.n > 1 and G.stage.lost(H.position + r.move * .8) > -.4: # back to where there is floor
		var S: Stage = G.stage; var L: Array = S.isles.duplicate(); L.sort_custom(func(p, q): return Vector2(p.x, p.y).distance_to(Vector2(H.position.x, H.position.z)) - p.z < Vector2(q.x, q.y).distance_to(Vector2(H.position.x, H.position.z)) - q.z)
		if L: r.move = H.flat(Vector3(L[0].x, H.position.y, L[0].y) - H.position); r.dash = S.lost(H.position) > .3 and randf() < .2
		else: for a in [.8, -.8, 1.6, -1.6, 2.6]: if S.lost(H.position + r.move.rotated(Vector3.UP, a) * .9) < 0: r.move = r.move.rotated(Vector3.UP, a); break
	return r
func danger(e: Foe) -> bool:
	var H: Hero = G.hero; return G.foes.any(func(f): return f.state == "wind" and f.st < .15 and f.position.distance_to(H.position) < 3.5) or (e.big and e.warns.any(func(q): return q.t / q.m > .75 and q.n.position.distance_to(H.position) < 2.4)) or G.bolts.any(func(b): return b.n.position.distance_to(H.position + Vector3(0, 1, 0)) < 1.3) or G.sounds.any(func(s): return absf(G.hero_gap(s.p) - s.r) < .7 and s.r < G.hero_gap(s.p))
# run to the right, over everything
func sideways(r: Dictionary) -> Dictionary:
	var H: Hero = G.hero; var R: SideRealm = G.realm; var p := H.position; var e: Foe = G.nearest(p, 99) if G.fight else null; var dt := get_process_delta_time(); jt -= dt; var to := p + Vector3(6, 0, 0)
	if not G.fight: for s in R.spots: if s.get("act", "") == "Step through" or s.has("way"): to = s.p; r.use = not G.near.is_empty()
	if e:
		var melee: bool = H.w.k in ["melee", "maul"]; to = e.position; if not melee and absf(to.x - p.x) < 5: to.x = p.x * 2 - to.x
		r.aim = e.position + Vector3(0, e.tall * .5, 0); var far: float = G.gap(e, p); r.hit = far < (2.0 + e.r if melee else 9.0) and not (H.w.has("hold") and H.charge >= 1.05); r.hit_now = r.hit and fmod(t, .2) < .05; r.flask = H.hp < H.mhp * (.45 if far > 3 else .28); r.special = far < 3 or not melee; r.ability = far < 5; r.ult = true; r.dash = danger(e) and randf() < .3
	if e and H.foot <= 0 and H.rope.is_empty() and H.vy < 5 and e.position.y < p.y - 1.2 and absf(e.position.x - p.x) < 1.3: r.move.z = 1; r.hit = true; r.hit_now = true; r.hook = false; r.move.x = signf(to.x - p.x); return r
	var s := signf(to.x - p.x) if absf(to.x - p.x) > .5 else 0.0; r.move.x = s; var wall: bool = s != 0 and (R.full(p.x + s * .8, p.y + .3) or R.full(p.x + s * .8, p.y + 1.2)); var ground := func(x: float) -> bool: var y: float = R.under(Vector3(x, p.y + .3, 0)).y; return y > p.y - 2.6 and y < p.y + .29
	var spike: bool = R.thorns.any(func(q): return absf(q.p.x - p.x - s * 1.1) < .8 and absf(q.p.y - p.y) < 1.5); var hole: bool = s != 0 and not ground.call(p.x + s * .9)
	if G.L.has("hook"): # from light to light
		if H.rope:
			r.hook = true; r.aim = H.rope.p; var go_: float = signf(to.x - p.x); r.move.x = go_ if absf(H.vel.x) < 1 or signf(H.vel.x) == go_ else signf(H.vel.x); if (H.rope.p.x - p.x) * go_ < -.8 and H.vel.x * go_ > 4 and H.vy > 1 or H.rope.t > 3.5: r.hook = false
		elif (H.foot <= 0 or hole) and (e or absf(to.x - p.x) > 5):
			var b := {}; var bd := 99.0; for h in R.hooks: if h.off <= 0 and h.p.y > p.y + .8 and h.p.distance_to(p) < 12.5 and (not e or h.p.x > R.halls[G.hall].x0 and h.p.x < R.halls[G.hall].x1): var c: float = absf(h.p.x - to.x) if e else (absf(h.p.x - p.x - 8) if h.p.x > p.x + 1.5 else 50.0); if c < bd: bd = c; b = h
			if b: r.aim = b.p; r.hook = true
	if A.has("log") and fmod(t, .1) < .034: print("%.1f %.1f v %.1f %.1f rope %s hook %s hole %s" % [p.x, p.y, H.vel.x, H.vy, not H.rope.is_empty(), r.hook, hole])
	if jt <= 0 and (wall or spike or hole or (e and to.y > p.y + 1.6 and randf() < .1)) and (H.foot > 0 or H.vy < 1): r.jump = true; jt = .22
	r.jump_on = H.vy > 0 or r.jump
	if not e and s == 0 and to.y < p.y - 1: r.move.z = 1; r.jump_on = true # through the plank
	if hole and H.foot <= 0 and H.jumps == 0 and H.vy < -2 and H.dashes > 0 and not H.rope: r.dash = true
	if p.x > best_x + .5 or G.fight or p.x < best_x - 30: best_x = p.x; stuck = 0
	stuck += dt; if stuck > 14: print("   stuck at %.1f, %.1f" % [p.x, p.y]); stuck = 0; warps += 1; H.position = R.fit(p + Vector3(5, 3, 0), .3); H.vy = 0; best_x = H.position.x
	return r
# how far the weapon ever gets from the fist, in metres
var fist_n: BoneAttachment3D; var foot_n: Variant = null; var sunk := 0.0; var under := 0; var worst := 0.0; var worst_at := ""; var slips := 0; var frames := 0
func gripped() -> void:
	var H: Hero = G.hero; if not H or H.held.is_empty(): return
	if not is_instance_valid(fist_n): fist_n = BoneAttachment3D.new(); fist_n.bone_name = "hand_l" if H.weapon == "bow" else "hand_r"; H.skel.add_child(fist_n); return
	if A.has("nogrip"): H.grip.active = false
	if foot_n == null or not is_instance_valid(foot_n[0]): foot_n = ["foot_l", "foot_r", "hips"].map(func(b): var n := BoneAttachment3D.new(); n.bone_name = b; H.skel.add_child(n); return n); return
	if not H.dead: var y: float = minf(foot_n[0].global_position.y, foot_n[1].global_position.y) - H.position.y; sunk = minf(sunk, y); if y < -.15: under += 1
	var d: float = fist_n.global_position.distance_to(H.held[0].global_position); frames += 1; if d > .2: slips += 1
	if d > worst: worst = d; worst_at = "%s %s" % [H.atk.get("i", ""), H.T]
func shares() -> void: # what each kind of thing adds to one picture. words: shares
	var P := RenderingServer.RENDERING_INFO_TOTAL_PRIMITIVES_IN_FRAME; var D := RenderingServer.RENDERING_INFO_TOTAL_DRAW_CALLS_IN_FRAME; G.process_mode = Node.PROCESS_MODE_DISABLED; get_viewport().scaling_3d_scale = .25; get_viewport().msaa_3d = 0; G.env.environment = Environment.new(); for i in 3: await get_tree().process_frame
	var a := RenderingServer.get_rendering_info(P); var d := RenderingServer.get_rendering_info(D); print("SHARE all %d calls %d" % [a, d]); var K := {}
	for n in G.find_children("*", "VisualInstance3D", true, false):
		if not n.is_visible_in_tree() or n is Light3D and not n.shadow_enabled: continue
		var o: Node = n; while o.get_parent() != G and o.get_parent() != G.realm: o = o.get_parent()
		var k: String = "light" if n is Light3D and n.shadow_enabled else "hero" if o is Hero else "foe" if o is Foe else "multi" if n is MultiMeshInstance3D else "sparks" if n is CPUParticles3D or n is GPUParticles3D else "realm " + (n.mesh.resource_path.get_file() if n is MeshInstance3D and n.mesh else n.get_class()) if G.realm.is_ancestor_of(n) else "loose " + o.name.rstrip("0123456789")
		K[k] = K.get(k, []) + [n]
	for k in K.keys().filter(func(q): return not q.begins_with("realm")):
		for n in K[k]: if is_instance_valid(n): n.set("shadow_enabled" if k == "light" else "visible", false)
		for i in 3: await get_tree().process_frame
		var b := RenderingServer.get_rendering_info(P); var e := RenderingServer.get_rendering_info(D); print("SHARE %s x%d: %d triangles, %d calls" % [k, K[k].size(), a - b, d - e])
		for n in K[k]: if is_instance_valid(n): n.set("shadow_enabled" if k == "light" else "visible", true)
	get_tree().quit()
var seen_n := 0; var seen_out := 0
var last_us := 0; var costs := []; var worst_us := []
func spike() -> void: # how long each step of the game takes the processor. words: spikes
	var us := Time.get_ticks_usec(); if last_us and t > 1: costs.append(us - last_us); worst_us.append([us - last_us, "%.1f s %s hall %d foes %d nodes %d" % [t, G.L.id if G.L else "", G.hall, G.foes.size(), get_tree().get_node_count()], G.hero.atk.get("i", "")])
	last_us = Time.get_ticks_usec(); if costs.size() == 5000: costs.sort(); worst_us.sort_custom(func(a, b): return a[0] > b[0]); print("STEP middle %.1f ms, 1 in 20 over %.1f, 1 in 100 over %.1f" % [costs[2500] / 1e3, costs[4750] / 1e3, costs[4950] / 1e3]); for w in worst_us.slice(0, 25): print("  %.0f ms at %s %s" % [w[0] / 1e3, w[1], w[2]])
func heavy() -> void: # the heaviest things in the hall, in triangles
	var T := {}
	for n in G.find_children("*", "GeometryInstance3D", true, false):
		var m: Mesh = null; var k := 1
		if n is MeshInstance3D: m = n.mesh
		elif n is MultiMeshInstance3D: m = n.multimesh.mesh; k = n.multimesh.instance_count
		elif n is CPUParticles3D: m = n.mesh; k = n.amount
		if not m or not n.is_visible_in_tree(): continue
		var c := 0; for i in m.get_surface_count(): var a := m.surface_get_arrays(i) if m is ArrayMesh or m is PrimitiveMesh else []; if a: c += (a[Mesh.ARRAY_INDEX].size() if a[Mesh.ARRAY_INDEX] else a[Mesh.ARRAY_VERTEX].size()) / 3
		var id := "%s %s %d%s" % [m.resource_path.get_file() if m.resource_path else m.get_class(), n.get_parent().name if n is MeshInstance3D else "", c, " shadow" if n.cast_shadow else ""]; if not T.has(id): T[id] = [0, 0]
		T[id][0] += c * k; T[id][1] += k
	var K := T.keys(); K.sort_custom(func(a, b): return T[a][0] > T[b][0]); for i in K.slice(0, 22): print("  %9d  x%d  %s" % [T[i][0], T[i][1], i])

func draw_ms(n := 5) -> float:
	for i in 2: RenderingServer.force_draw(false)
	var t0 := Time.get_ticks_usec(); for i in n: RenderingServer.force_draw(false)
	return (Time.get_ticks_usec() - t0) / 1000.0 / n
func info() -> Array: # [things, calls, thousand triangles] seen, and the same for the shadows
	RenderingServer.force_draw(false); RenderingServer.force_draw(false); var v := get_viewport().get_viewport_rid(); var R := []
	for t in [RenderingServer.VIEWPORT_RENDER_INFO_TYPE_VISIBLE, RenderingServer.VIEWPORT_RENDER_INFO_TYPE_SHADOW]: R.append([0, 2, 1].map(func(i): return RenderingServer.viewport_get_render_info(v, t, i) / (1000 if i == 1 else 1)))
	return R
func times_() -> void: # shots with the word time: what one picture draws, and which things draw most
	if A.has("fill"): fill_(); return
	if not A.has("time"): return
	var b := info(); print("DR %s hall %d q%d seen %s shadow %s" % [G.L.id, G.hall, G.q, b[0], b[1]])
	var M := {}; for m in G.find_children("*", "GeometryInstance3D", true, false):
		if not m.is_visible_in_tree(): continue
		var ms: Mesh = m.mesh if m is MeshInstance3D else (m.multimesh.mesh if m is MultiMeshInstance3D and m.multimesh else null); if not ms: continue
		var p: String = ms.resource_path.get_file() if ms.resource_path else ("%s %s" % [ms.get_class(), m.get_parent().name if m.get_parent().get_script() == null else m.get_parent().get_script().resource_path.get_file()]); M.get_or_add(p, []).append(m)
	var L := []
	for p in M:
		for m in M[p]: m.visible = false
		var c := info(); L.append([b[0][2] + b[1][2] - c[0][2] - c[1][2], b[0][1] + b[1][1] - c[0][1] - c[1][1], p, M[p].size()]); for m in M[p]: m.visible = true
	L.sort_custom(func(x, y): return x[0] > y[0]); for l in L.slice(0, 9): print("DR   %s" % [l])
	L.sort_custom(func(x, y): return x[1] > y[1]); for l in L.slice(0, 4): print("DR   calls %s" % [l])
func fill_() -> void: # what the dots of a picture cost, thing by thing
	var vp := get_viewport(); var e: Environment = G.env.environment; var b := draw_ms(4); print("FL %s q%d all %.0f ms" % [G.L.id, G.q, b])
	vp.scaling_3d_scale = .25; print("FL   with a sixteenth of the dots %.0f" % draw_ms(3)); vp.scaling_3d_scale = G.sharp()
	vp.debug_draw = Viewport.DEBUG_DRAW_UNSHADED; print("FL   no light at all %.0f" % draw_ms(3)); vp.debug_draw = Viewport.DEBUG_DRAW_DISABLED
	var O: Array = G.find_children("*", "OmniLight3D", true, false).filter(func(l): return l.is_visible_in_tree()); for l in O: l.visible = false
	print("FL   without %d lamps %.0f" % [O.size(), draw_ms(3)]); for l in O: l.visible = true
	for k in ["ssao_enabled", "volumetric_fog_enabled", "glow_enabled", "ssr_enabled"]: if e.get(k): e.set(k, false); print("FL   without %s %.0f" % [k, draw_ms(3)]); e.set(k, true)
	var l_: Node = G.get_meta("lens"); var v0: bool = l_.visible; l_.visible = false; print("FL   without lens (%s) %.0f" % [v0, draw_ms(3)]); l_.visible = v0
	var M := {}; for m in G.find_children("*", "GeometryInstance3D", true, false):
		if not m.is_visible_in_tree(): continue
		var t = m.material_override; if not t and m is MeshInstance3D and m.mesh and m.mesh.get_surface_count(): t = m.mesh.surface_get_material(0)
		var n: String = t.shader.resource_path.get_file() if t is ShaderMaterial and t.shader else (t.get_class() if t else "none"); M.get_or_add(n, []).append(m)
	for n in M:
		for m in M[n]: m.visible = false
		var c := draw_ms(2); if b - c > b * .02: print("FL   without %s x%d %.0f" % [n, M[n].size(), c])
		for m in M[n]: m.visible = true
