# every boss stays where you can see it and can be beaten: no boss under the floor, out of the picture or faded away for long. LEVEL=id CLS=hero
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var id: String = OS.get_environment("LEVEL"); var G = load("res://main.tscn").instantiate(); root.add_child(G); if OS.get_environment("MODE"): G.mode = OS.get_environment("MODE")
	for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", OS.get_environment("CLS") if OS.get_environment("CLS") else "kindler", "9999", "god", "level=" + id, "hall=" + (OS.get_environment("HALL") if OS.get_environment("HALL") else "4") if id != "window" else "hall=0", "real"]); B.G = G; G.bot = B; G.add_child(B)
	var lost := 0.0; var worst := 0.0; var t := 0.0; var why := ""; var seen := false; var hp := 1.0; var row := "no rows"; var last := 0
	while t < 230:
		await process_frame; t += 1 / 30.0 if not OS.get_environment("FPS") else 1.0 / float(OS.get_environment("FPS")); if OS.get_environment("MASH"): (Input.action_press if Engine.get_process_frames() % 2 else Input.action_release).call("hit")
		var b = G.hud.boss
		if b == null or not is_instance_valid(b): if seen: break
		if b == null or not is_instance_valid(b): continue
		seen = true; hp = b.hp / b.mhp; if b.rows: row = "rows %d, open %d" % [b.rows.n, b.rows.opened]
		if G.state != "play" or G.intro_t > 0: continue
		var gone: Variant = b.mesh.get_instance_shader_parameter("gone"); var m: Vector3 = b.global_position + Vector3(0, b.y + b.tall * .5, 0); var s: Vector2 = G.cam.unproject_position(m); var z: Vector2 = G.get_viewport().get_visible_rect().size; var off: String = ""
		if G.cam.is_position_behind(m) or absf(s.x - z.x / 2) > z.y * 8 / 9 or s.y < 0 or s.y > z.y: off = "off the picture"
		elif gone != null and float(gone) > .5: off = "faded"
		elif not b.is_visible_in_tree() or not b.mesh.visible: off = "hidden"
		elif not G.side and absf(b.position.y - G.realm.under(b.position + Vector3(0, 1, 0)).y) > 2.5 if not G.side else G.realm.hard(Vector2i(floori(m.x), floori(m.y))): off = "in the floor"
		if off: lost += 1 / 30.0; worst = maxf(worst, lost); why = off + " at %s, hero %s" % [b.position.snapped(Vector3.ONE * .1), G.hero.position.snapped(Vector3.ONE * .1)] if lost == worst else why
		else: lost = 0
		if OS.get_environment("LOG") and int(t * 2) != last: last = int(t * 2); print("%.1f hp %.2f %s y %.1f state %s born %.1f %s hero %s screen %s of %s" % [t, hp, b.position.snapped(Vector3.ONE * .1), b.y, b.state, b.born, off, G.hero.position.snapped(Vector3.ONE * .1), s.round(), z])
	print("boss %s %s: beaten %s after %.0f s, health left %.2f, longest unseen %.1f s %s, %s, fight %s state %s" % [id, "ok" if seen and worst < 2.5 and hp < .02 else "BAD", hp < .02 or G.hud.boss == null, t, hp, worst, why, row, G.fight, G.state]); quit()
