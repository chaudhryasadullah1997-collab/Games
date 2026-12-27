class_name Way
# the way round holes and furniture: Godot's navigation (Recast and Detour inside), one map per hall, baked when the fight there starts
const EDGE := .7 # how far from a hole or a chest they walk
static var region := RID(); static var map := RID(); static var key := ""
static func things(R: Realm, k: int) -> Array: # [middle, outline] of all that is in the way
	var H: Dictionary = R.halls[k]; var L := []
	for q in R.pits: if Vector2(q.c.x - H.c.x, q.c.z - H.c.z).length() < H.r + q.r: L.append(PackedVector3Array(range(12).map(func(i): return Vector3(q.c.x + cos(i * TAU / 12) * (q.r + EDGE), H.c.y, q.c.z + sin(i * TAU / 12) * (q.r + EDGE)))))
	for b in R.blocks_: if Vector2(b.c.x - H.c.x, b.c.z - H.c.z).length() < H.r + 1: L.append(PackedVector3Array([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(func(s): return Vector3(b.c.x, H.c.y, b.c.z) + Vector3(s[0] * (b.x + EDGE), 0, s[1] * (b.z + EDGE)).rotated(Vector3.UP, b.a))))
	return L
static func lay(R: Realm, k: int) -> void:
	var now := "%d %d %d" % [R.get_instance_id(), k, R.blocks_.size()]; if now == key: return
	key = now; var H: Dictionary = R.halls[k]; var s := NavigationMeshSourceGeometryData3D.new(); var F := PackedVector3Array(); var c := Vector3(H.c.x, H.c.y, H.c.z)
	for i in 40: F.append_array([c, c + Vector3(cos(i * TAU / 40), 0, sin(i * TAU / 40)) * H.r, c + Vector3(cos((i + 1) * TAU / 40), 0, sin((i + 1) * TAU / 40)) * H.r])
	s.add_faces(F, Transform3D()); for o in things(R, k): s.add_projected_obstruction(o, -1, 4, true)
	var m := NavigationMesh.new(); m.cell_size = .25; m.agent_radius = .5
	if not map.is_valid(): map = NavigationServer3D.map_create(); NavigationServer3D.map_set_cell_size(map, .25); NavigationServer3D.map_set_active(map, true);
	if region.is_valid(): NavigationServer3D.free_rid(region); region = RID()
	NavigationServer3D.bake_from_source_geometry_data_async(m, s, func(): done(m, now))
static func done(m: NavigationMesh, k: String) -> void:
	if k == key: region = NavigationServer3D.region_create(); NavigationServer3D.region_set_map(region, map); NavigationServer3D.region_set_navigation_mesh(region, m)
static func shut(R: Realm, a: Vector3, b: Vector3, r: float) -> bool: # is something in the way?
	var A := Vector2(a.x, a.z); var B := Vector2(b.x, b.z)
	for q in R.pits: var c := Vector2(q.c.x, q.c.z); if absf(c.x - A.x) < 30 and Geometry2D.get_closest_point_to_segment(c, A, B).distance_to(c) < q.r + r: return true
	for q in R.blocks_: var c := Vector2(q.c.x, q.c.z); if absf(c.x - A.x) < 30 and c.distance_to(B) > maxf(q.x, q.z) + r and Geometry2D.get_closest_point_to_segment(c, A, B).distance_to(c) < maxf(q.x, q.z) + r * .8: return true
	return false
static func next(R: Realm, k: int, a: Vector3, b: Vector3, r: float) -> Vector3: # where to put the next step
	if k < 0 or not shut(R, a, b, r): return b
	lay(R, k); var P := NavigationServer3D.map_get_path(map, a, b, true)
	for p in P: if Vector2(p.x - a.x, p.z - a.z).length() > .5: return p
	return b
