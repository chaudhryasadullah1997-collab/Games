class_name Wreck
# what is left of things: real bodies (Jolt) that fall, bounce, roll into holes, and fly when something heavy lands near them.
# They hurt nobody and stop nobody. Only what you see
const LIFE := 9.0
static var loose: Array = []; static var ground: StaticBody3D; static var here := -1; static var made := {}; static var rubber: PhysicsMaterial
static func on() -> bool: return Fx.quality > 0 and not Fx.side
static func lay(R: Realm, k: int) -> void: # the floor of this hall, with its holes and its slopes
	here = k; if is_instance_valid(ground): ground.queue_free()
	ground = StaticBody3D.new(); R.add_child(ground); var H: Dictionary = R.halls[k]; var s := 1.0; var F := PackedVector3Array(); var n := ceili(H.r + 1); var c: Vector3 = H.c
	for x in range(-n, n): for z in range(-n, n):
		var m := c + Vector3(x + .5, 0, z + .5) * s; if Vector2(x + .5, z + .5).length() > H.r + .6 or R.pits.any(func(q): return Vector2(q.c.x - m.x, q.c.z - m.z).length() < q.r): continue
		var P := []; for q in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]: var v := c + Vector3(x + q[0], 0, z + q[1]) * s; v.y += R.ground(v.x, v.z); P.append(v)
		F.append_array(P)
	var f := ConcavePolygonShape3D.new(); f.backface_collision = true; f.set_faces(F); var o := CollisionShape3D.new(); o.shape = f; ground.add_child(o); o.global_position = Vector3.ZERO
	for b in R.blocks_: if Vector2(b.c.x - c.x, b.c.z - c.z).length() < H.r: var q := CollisionShape3D.new(); var B := BoxShape3D.new(); B.size = Vector3(b.x * 2, 3, b.z * 2); q.shape = B; ground.add_child(q); q.global_transform = Transform3D(Basis(Vector3.UP, b.a), b.c + Vector3(0, 1.5, 0))
static func body(mesh: Mesh, mat: Material, at: Transform3D, v: Vector3, shape: Shape3D, size := 1.0, life := LIFE) -> RigidBody3D:
	if not on(): return null
	if not rubber: rubber = PhysicsMaterial.new(); rubber.bounce = .38; rubber.friction = .55
	loose = loose.filter(func(q): return is_instance_valid(q)); if loose.size() >= 24 * Fx.quality: loose.pop_front().queue_free()
	var G: Node3D = Fx.root; if G.hall >= 0 and (here != G.hall or not is_instance_valid(ground)): lay(G.realm, G.hall)
	var b := RigidBody3D.new(); b.physics_material_override = rubber; b.gravity_scale = 1.7; b.angular_damp = .6; b.linear_damp = .15; var o := CollisionShape3D.new(); o.shape = shape; b.add_child(o)
	var m := MeshInstance3D.new(); m.mesh = mesh; m.material_override = mat; m.scale = Vector3.ONE * size; m.visibility_range_end = 45; b.add_child(m); G.realm.add_child(b); b.global_transform = at; b.linear_velocity = v; b.angular_velocity = Vector3(randf_range(-9, 9), randf_range(-9, 9), randf_range(-9, 9)); loose.append(b)
	var w := m.create_tween(); w.tween_interval(life * randf_range(.75, 1.0)); w.tween_property(m, "scale", Vector3.ONE * .01, .5); w.tween_callback(b.queue_free); return b
static func box(s: Vector3) -> BoxShape3D: var b := BoxShape3D.new(); b.size = s; return b
static func disc(r: float, h: float) -> CylinderShape3D: var b := CylinderShape3D.new(); b.radius = r; b.height = h; return b
static func stuff(id: String) -> Array: # what things are made of here: [mesh, material, shape]
	if made.has(id): return made[id]
	var R: Realm = Fx.root.realm; var L := []
	match id:
		"bread": for q in [.34, .22, .15]: L.append([rock(q, L.size()), (R as Kitchen).crumb_m, box(Vector3.ONE * q * 1.5)])
		"nut": for q in [.42, .3, .2]: L.append([rock(q, L.size()), Hero.paint_mat("nut", 0.0), box(Vector3(q * 1.6, q, q * 1.6))])
		"clock": for q in [[.3, 10], [.44, 14], [.22, 8]]: L.append([Clock.gear(q[0], q[1], 4, .07), (R as Clock).brass, disc(q[0], .09)])
		"wood": for q in [Vector3(.14, .05, .8), Vector3(.2, .05, .55), Vector3(.09, .09, .5)]: L.append([Realm.box(q.x, q.y, q.z), R.smat(Color(.42, .26, .15), "block", .5, .3), box(q)])
		_: var m := StandardMaterial3D.new(); m.albedo_color = Color(.3, .31, .33); m.roughness = .32; m.metallic = .35; m.rim_enabled = true; m.rim = .6; for i in 3: L.append([rock(.2 + i * .1, i + 1), m, box(Vector3(.9, .6, .7) * (.2 + i * .1))])
	made[id] = L; return L
static func rock(e: float, i: int) -> ArrayMesh: var t := SurfaceTool.new(); t.append_from(Realm.rock(i), 0, Transform3D(Basis().scaled(Vector3.ONE * e), Vector3.ZERO)); return t.commit()
static func burst(p: Vector3, id: String, n: int, d := Vector3.ZERO, k := 1.0) -> void:
	if not on(): return
	var L := stuff(id)
	for i in n:
		var q: Array = L[i % L.size()]; var a := randf() * TAU; var out := Vector3(cos(a), 0, sin(a))
		body(q[0], q[1], Transform3D(Basis(Vector3(randf(), randf(), .1).normalized(), randf() * TAU), p + out * .3 + Vector3(0, randf_range(.2, .8), 0)), (out * randf_range(1, 4) + d * randf_range(2, 6) + Vector3(0, randf_range(2.5, 6), 0)) * k, q[2])
static func push(p: Vector3, R: float, k: float) -> void: # something heavy landed here
	for b in loose: if is_instance_valid(b): var v: Vector3 = b.global_position - p; var l := v.length(); if l < R: b.sleeping = false; v.y = 0; b.apply_central_impulse((v.normalized() * 5 + Vector3(0, 4.5, 0)) * k * (1 - l / R * .6) * b.mass); b.apply_torque_impulse(Vector3(randf_range(-1, 1), randf_range(-1, 1), randf_range(-1, 1)) * .05 * k)
