# monsters read you: they guard, strike back, come for you, and see a drink
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "kindler", "9999", "god", "level=" + ("page" if OS.get_environment("SIDE") else "drowned"), "hall=0"]); B.G = G; G.bot = B; root.add_child(B); for i in 20: await process_frame
	G.bot = null; B.set_process(false); G.auto = false; G.mode = "Normal"
	var L: Array = [["draft", "hit"], ["draft", "drink"]] if OS.get_environment("SIDE") else [["knight", "hit"], ["halberd", "hit"], ["knight", "heavy"], ["listener", "hit"], ["snuffer", "hit"], ["cat", "far"], ["choir", "spell"], ["snuffer", "drink"], ["bob", "far"], ["step", "far"], ["knight", "drink"]]
	for q in L.slice(0, 6) if OS.get_environment("PART") != "2" else L.slice(6):
		G.queue.clear(); for f in G.foes.duplicate(): f.dead = true; f.queue_free()
		G.foes.clear(); G.timers.clear(); var H = G.hero; var e = G.spawn(q[0], 0, G.realm.halls[0].c); e.mhp = 1e7; e.hp = 1e7; e.poise = 1e7; H.mhp = 1e7; H.hp = 1e7; e.affix = "x"; e.born = 0.01
		var hp: float = H.hp; var hurt := 0; var guards := 0; var kept := 0; var free_ := 0; var g := 0.0; var visits := 0; var broke := 0
		for i in 360: # 12 seconds
			var far: float = 9.0 if q[1] in ["far", "spell"] else 2.0; H.position = G.realm.fit(e.position + (H.flat(H.position - e.position) if H.position.distance_to(e.position) > .1 else Vector3.RIGHT) * far, .3, 0) if not G.side else H.position; H.inv = 0
			H.drink = .6 if q[1] == "drink" and i % 90 < 18 else 0.0; H.vel = Vector3.ZERO
			await process_frame; if not is_instance_valid(e): print("wits gone ", q); break
			if G.state == "boon": G.take(G.offer(3, false)[0])
			G.fight = true; if G.freeze_t > 0: G.freeze_t = 0
			if q[1] in ["hit", "heavy", "spell"] and i % 10 == 0: var b: float = e.hp; var gg: float = e.guard; G.hit(e, 100, {w = int(q[1] != "spell"), kn = 20, po = 4.0 if q[1] == "heavy" else 1.0, from = H.position}); kept += int(gg > 0 and b - e.hp < 60); broke += int(gg > 0 and e.guard <= 0 and q[1] == "heavy")
			if e.guard > 0 and g <= 0: guards += 1
			if e.lunge and e.lunge.v > 15: visits += 1
			g = e.guard; if H.hp < hp: hurt += 1
			hp = H.hp
		var good: bool = {hit = guards > 0 and kept > 0 or q[0] == "listener", heavy = broke > 0, far = visits > 0 or hurt > 0 or q[0] == "step", spell = visits > 0 or hurt > 0, drink = hurt > 0}[q[1]]
		print("wits ", "ok " if good else "BAD ", q, ": guards ", guards, " blocked ", kept, " broken ", broke, " visits ", visits, " hit you ", hurt)
	quit()
