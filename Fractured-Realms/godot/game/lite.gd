class_name Lite
# the same body with fewer triangles: the importer made them already, a phone gets one of those for good
static var made := {}
static func of(m: Mesh, most: int) -> Mesh:
	if not m is ArrayMesh or m.get_surface_count() == 0: return m
	var id := "%d %d" % [m.get_rid().get_id(), most]; if made.has(id): return made[id]
	var o := ArrayMesh.new(); var less := false
	for s in m.get_surface_count():
		var S := RenderingServer.mesh_get_surface(m.get_rid(), s); var A := m.surface_get_arrays(s); var n: int = A[Mesh.ARRAY_INDEX].size() / 3 if A[Mesh.ARRAY_INDEX] else 0
		for l in S.get("lods", []) if n > most else []:
			var wide: bool = A[Mesh.ARRAY_VERTEX].size() > 65535; var D: PackedByteArray = l.index_data; A[Mesh.ARRAY_INDEX] = D.to_int32_array() if wide else short(D); less = true
			if A[Mesh.ARRAY_INDEX].size() / 3 <= most: break
		o.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A, [], {}, m.surface_get_format(s) & (Mesh.ARRAY_FORMAT_CUSTOM_MASK << Mesh.ARRAY_FORMAT_CUSTOM_BASE)); # with the extra numbers form.gd puts in
		o.surface_set_material(s, m.surface_get_material(s))
	made[id] = o if less else m; return made[id]
static func short(D: PackedByteArray) -> PackedInt32Array:
	var R := PackedInt32Array(); R.resize(D.size() / 2); for i in R.size(): R[i] = D.decode_u16(i * 2)
	return R
