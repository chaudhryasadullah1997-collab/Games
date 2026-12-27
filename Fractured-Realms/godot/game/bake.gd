# --script res://bake.gd : the stone figures in the halls, frozen in one pose and cut down to a few thousand corners (prop/stone_*.res)
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	for c in ["seamstress", "inkwright", "watcher"]:
		var o: Node3D = load("res://hero/%s.glb" % c).instantiate(); root.add_child(o)
		var ap: AnimationPlayer = o.find_children("*", "AnimationPlayer", true, false)[0]; ap.play("parry" if ap.has_animation("parry") else "idle"); ap.seek(.2, true); ap.pause(); for i in 3: await process_frame
		var out := ArrayMesh.new()
		for m: MeshInstance3D in o.find_children("*", "MeshInstance3D", true, false):
			var im := ImporterMesh.from_mesh(m.bake_mesh_from_current_skeleton_pose()); im.generate_lods(60, 25, []); var xf := m.global_transform
			for s in im.get_surface_count():
				var A := im.get_surface_arrays(s); var ix: PackedInt32Array = A[Mesh.ARRAY_INDEX]; var full := ix.size() / 3
				for l in im.get_surface_lod_count(s): var L := im.get_surface_lod_indices(s, l); if L.size() / 3 >= 5000: ix = L
				var V: PackedVector3Array = A[Mesh.ARRAY_VERTEX]; var N: PackedVector3Array = A[Mesh.ARRAY_NORMAL]; var U: PackedVector2Array = A[Mesh.ARRAY_TEX_UV]; var at := {}; var v := PackedVector3Array(); var n := PackedVector3Array(); var u := PackedVector2Array(); var j := PackedInt32Array()
				for i in ix:
					if not at.has(i): at[i] = v.size(); v.append(xf * V[i]); n.append((xf.basis * N[i]).normalized()); u.append(U[i])
					j.append(at[i])
				var B := []; B.resize(Mesh.ARRAY_MAX); B[Mesh.ARRAY_VERTEX] = v; B[Mesh.ARRAY_NORMAL] = n; B[Mesh.ARRAY_TEX_UV] = u; B[Mesh.ARRAY_INDEX] = j
				var st := SurfaceTool.new(); st.create_from_arrays(B); st.generate_tangents(); st.commit(out); print(c, " ", full, " -> ", ix.size() / 3, " ", v.size())
		print(ResourceSaver.save(out, "res://prop/stone_%s.res" % c, ResourceSaver.FLAG_COMPRESS), " ", out.get_aabb()); o.queue_free()
	quit()
