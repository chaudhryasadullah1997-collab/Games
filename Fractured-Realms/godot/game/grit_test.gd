# whoever is stunned, frozen or thrown again and again must still get blows in
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "kindler", "9999", "god", "level=drowned", "hall=0"]); B.G = G; G.bot = B; root.add_child(B); for i in 20: await process_frame
	G.bot = null; B.set_process(false); G.auto = false; G.set_process(true)
	for m in ["Easy", "Normal"]: for k in ["knight", "goat", "snuffer", "choir"]:
		G.mode = m; G.queue.clear(); for f in G.foes.duplicate(): f.dead = true; f.queue_free()
		G.foes.clear(); var e = G.spawn(k, 0); e.mhp = 1e7; e.hp = 1e7; e.poise = 1e7; var still := 0; var blows := 0; var was := ""; G.hero.mhp = 1e7; G.hero.hp = 1e7; var hp: float = G.hero.hp; var hurt := 0; var free_ := 0; var g := 0.0
		for i in 900: # 15 seconds: a stun every half second, thrown up every three
			await process_frame; if G.state == "boon": G.take(G.offer(3, false)[0])
			if not is_instance_valid(e): break # the game took it away: it stood out of reach
			G.dull = 0; G.fight = true; if i % 30 == 0 and e.born <= 0: e.stun = maxf(e.stun, .45); G.hit(e, 5, {w = 1, kn = 60})
			if i % 180 == 0: e.lift = maxf(e.lift, 1.0)
			still += int(e.calm()); if e.state == "wind" and was != "wind": blows += 1
			if e.grit > g: free_ += 1
			g = e.grit; was = e.state; if G.hero.hp < hp: hurt += 1
			hp = G.hero.hp
		print("grit ", "ok " if blows >= 2 and still < 600 else "BAD ", m, " ", k, ": held ", still / 9, "% of the time, blows ", blows, ", broke free ", free_, ", hit you ", hurt)
	quit()
