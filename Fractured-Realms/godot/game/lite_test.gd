extends SceneTree
func _init(): go.call_deferred()
func go():
	await process_frame; var L = load("res://lite.gd")
	for p in ["hero/kindler", "hero/watcher", "foe/halberd", "foe/knight", "foe/lampeater", "foe/jelly", "foe/snuffer", "prop/staff", "prop/bigbell", "kit/ribcage"]:
		var o = load("res://%s.glb" % p); if not o: continue
		o = o.instantiate(); var m = o.find_children("*", "MeshInstance3D", true, false)[0].mesh; var S = RenderingServer.mesh_get_surface(m.get_rid(), 0); var n = m.surface_get_arrays(0)[Mesh.ARRAY_INDEX].size() / 3
		var big = m.surface_get_arrays(0)[0].size() > 65535; print(p, " ", n, " lods ", S.get("lods", []).map(func(l): return l.index_data.size() / 3 / (4 if big else 2)), " -> ", L.of(m, 12000).surface_get_arrays(0)[Mesh.ARRAY_INDEX].size() / 3)
	quit()
