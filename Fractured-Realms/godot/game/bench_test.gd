extends SceneTree
# where a picture's time goes: everything on, then one thing off at a time. words: level hall
var G
func _init(): go.call_deferred()
func wait(n): for i in n: await process_frame
func ms(n = 3):
	await wait(2); var t = Time.get_ticks_usec(); await wait(n); return (Time.get_ticks_usec() - t) / 1000.0 / n
func go():
	var A = OS.get_environment("BENCH").split(" "); G = load("res://main.tscn").instantiate(); G.touch = true; root.add_child(G); await wait(3)
	G.cls = "kindler"; G.start(); G.set_level(G.index(A[0])); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); var h = int(A[1]); for i in h: G.realm.links[i].open = true; G.realm.halls[i].goal = 1.0
	G.hero.position = G.realm.halls[h].c + Vector3(0, .2, 4); G.enter(h); G.auto = false; G.scale_ = 1.0; G.set_quality(1); await wait(14); G.process_mode = Node.PROCESS_MODE_DISABLED; G.hero.hp = 1e6
	var base = await ms(4); print("BENCH all %.0f ms  calls %d  tris %d" % [base, RenderingServer.get_rendering_info(1), RenderingServer.get_rendering_info(2)])
	if A.size() > 2 and A[2] == "q": quit(); return
	var vp = root; var e = G.env.environment
	var T = {msaa = [func(): vp.msaa_3d = 0, func(): vp.msaa_3d = 1], glow = [func(): e.glow_enabled = false, func(): e.glow_enabled = true], adjust = [func(): e.adjustment_enabled = false, func(): e.adjustment_enabled = true], fxaa = [func(): vp.screen_space_aa = 0, func(): vp.screen_space_aa = 1], fog = [func(): e.fog_enabled = false, func(): e.fog_enabled = true],
		hud = [func(): G.hud.visible = false, func(): G.hud.visible = true]}
	for k in T: T[k][0].call(); var x = await ms(); T[k][1].call(); print("BENCH without %s: %.0f ms saved" % [k, base - x])
	var sun = G.env.get_child(0); sun.shadow_enabled = false; print("BENCH without sun shadow: %.0f" % [base - await ms()]); sun.shadow_enabled = true
	var groups = {lights = "OmniLight3D", spots = "SpotLight3D", particles = "CPUParticles3D"}
	for k in groups:
		var L = G.find_children("*", groups[k], true, false).filter(func(q): return q.visible)
		for l in L: l.visible = false
		var y = await ms(); print("BENCH without %d %s: %.0f" % [L.size(), k, base - y]); for l in L: l.visible = true
	# by shader
	var M = {}
	for m in G.find_children("*", "GeometryInstance3D", true, false):
		if not m.is_visible_in_tree(): continue
		var mt = m.material_override
		if not mt and m is MeshInstance3D and m.mesh and m.mesh.get_surface_count(): mt = m.mesh.surface_get_material(0)
		var n = "none"; if mt is ShaderMaterial and mt.shader: n = mt.shader.resource_path.get_file()
		elif mt: n = mt.get_class()
		if not M.has(n): M[n] = []
		M[n].append(m)
	for n in M:
		for m in M[n]: m.visible = false
		var y = await ms(2); var c = RenderingServer.get_rendering_info(1); print("BENCH shader %-26s x%-4d %.0f" % [n, M[n].size(), base - y]); for m in M[n]: m.visible = true
	quit()
