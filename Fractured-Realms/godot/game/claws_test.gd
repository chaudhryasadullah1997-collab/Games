# the two painted monsters: their arms really travel, a claw reaches whoever stands before it and nobody far away, and the light still holds them
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "kindler", "9999", "god", "level=drowned", "hall=0"]); B.G = G; G.bot = B; root.add_child(B); for i in 20: await process_frame
	G.bot = null; B.set_process(false); G.auto = false; G.set_process(true); var bad := ""; var h = G.hero; var p: Vector3 = h.position
	for k in ["wickless", "walker", "listener", "runner"]:
		for far in [false, true]:
			G.queue.clear(); for f in G.foes.duplicate(): f.dead = true; f.queue_free()
			G.foes.clear(); G.fight = true; h.position = p; for i in 70: await process_frame
			var e = G.spawn(k, 0); e.face = Vector3.FORWARD; e.position = p + Vector3(0, 0, 2.0); e.mhp = 1e7; e.hp = 1e7; e.poise = 1e7; e.cd = 0.0; e.born = 0.0; h.mhp = 1e7; h.hp = 1e7; var s: Skeleton3D = e.ap.get_parent().find_children("*", "Skeleton3D", true, false)[0]; var lo := Vector3.ONE * 99; var hi := -lo; var hurt := false; var acts := {}; var past := -1
			for t in 150:
				await process_frame; if G.state == "boon": G.take(G.offer(3, false)[0])
				if past < 0 and e.state == "wind": past = 0
				if past >= 0 and past < 9 and e.hop.is_empty(): past = past + 1 if e.state != "wind" or past else 0
				if past == 0: if far: h.position = p + Vector3(0, 0, -5)
				var w: Vector3 = s.get_bone_global_pose(s.find_bone("hand_r")).origin; lo = lo.min(w); hi = hi.max(w); acts[e.ap.current_animation] = 1; if h.hp < 1e7 and past < 9: hurt = true
			var way: float = (hi - lo).length(); print("  ", k, " far " if far else " near ", "hurt ", hurt, " hand travels ", snappedf(way, .01), " ", acts.keys()); var slam := acts.has("slam") # that one is thrown far
			if (hurt == far and not (far and slam)) or way < .35 or not (acts.has("atk0") or slam): bad += " %s %s" % [k, far]
	print("claws ", "BAD" + bad if bad else "ok"); quit()
