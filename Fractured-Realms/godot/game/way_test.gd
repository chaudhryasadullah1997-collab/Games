extends SceneTree
# does a monster find its way round holes and furniture? godot --headless --path . --script res://way_test.gd
func _init() -> void: go.call_deferred()
func go() -> void:
	var W: GDScript = load("res://way.gd"); var R = load("res://realm.gd").new({halls = []}); R.halls = [{c = Vector3(0, .2, 0), r = 14.0, lamps = []}]
	for i in 5: R.pits.append({c = Vector3(0, .2, -4 + i * 2), r = 1.4, hall = 0})
	R.blocks_ = [{c = Vector3(5, .2, 0), x = 1.0, z = 2.5, a = .4}]
	W.next(R, 0, Vector3(-6, .2, 0), Vector3(9, .2, 0), .5); for i in 60: OS.delay_msec(10); await physics_frame
	for k in 5:
		for i in 30: OS.delay_msec(10); await physics_frame
		pass
	var p := Vector3(-6, .2, 0); var to := Vector3(9, .2, 0); var long := 0.0; var near := 99.0
	for i in 900:
		if p.distance_to(to) < .3: break
		var n: Vector3 = W.next(R, 0, p, to, .5); var s := (n - p); s.y = 0; s = s.normalized() * .05; p += s; long += s.length()
		for q in R.pits: near = minf(near, Vector2(p.x - q.c.x, p.z - q.c.z).length() - q.r)
	print("arrived ", p.distance_to(to) < .3, " walked ", snappedf(long, .1), " nearest to a hole ", snappedf(near, .01)); assert(p.distance_to(to) < .3 and near > .1 and long < 24); print("way ok"); R.free(); quit()
