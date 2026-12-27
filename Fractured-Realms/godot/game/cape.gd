class_name Cape extends MeshInstance3D
# the coat on the hero's back: a small net of points that hangs from the shoulders and is left behind by every step
const W := 7; const H := 8; const GAP := .125
var P: Array[Vector3] = []; var Q: Array[Vector3] = []; var pin: BoneAttachment3D; var hero: Hero; var T := 0.0; var ready_ := false
func setup(h: Hero, c: Dictionary) -> void:
	hero = h; top_level = true; pin = BoneAttachment3D.new(); pin.bone_name = "chest"; h.skel.add_child(pin); h.add_child(self); mesh = ImmediateMesh.new(); var m := ShaderMaterial.new(); m.shader = load("res://sh/cape.gdshader"); m.set_shader_parameter("col", c.col); m.set_shader_parameter("rim_col", c.get("rim", c.col)); m.set_shader_parameter("star", float(c.get("star", 0))); material_override = m; layers = 2; extra_cull_margin = 4
func shoulder(i: int) -> Vector3: # along the shoulders, a little curved
	var x := (i / (W - 1.0) - .5) * 2; var b := Basis(Vector3.UP, hero.body.rotation.y); return pin.global_position + b * Vector3(x * .27, .30 - absf(x) * .05, -.17 + absf(x) * .10)
func _process(dt: float) -> void:
	if not is_instance_valid(hero) or not hero.is_inside_tree(): return
	T += dt; var far: bool = ready_ and P[0].distance_to(shoulder(0)) > 3; if not ready_ or far: ready_ = true; P.clear(); Q.clear(); for j in H: for i in W: P.append(shoulder(i) - Vector3(0, j * GAP, 0)); Q.append(P.back())
	var d := minf(dt, .033); var b := Basis(Vector3.UP, hero.body.rotation.y); var back := b * Vector3(0, 0, -1); var c := hero.position
	for j in range(1, H): for i in W:
		var k := j * W + i; var p := P[k]; var v := (p - Q[k]) * .93; Q[k] = p; P[k] = p + v + (Vector3(0, -11, 0) + back * (1.6 + sin(T * 2.1 + i) * 1.1) + b.x * sin(T * 1.7 + j * .8) * .8) * d * d
	for i in W: P[i] = shoulder(i); Q[i] = P[i]
	for n in 4: for j in range(1, H): for i in W:
		var k := j * W + i; var wide := .09 + j * .014; var u := k - W; P[k] = P[u] + (P[k] - P[u]).limit_length(GAP) if j == 1 else P[k]
		if j > 1: var e := P[k] - P[u]; var l := e.length(); e *= (l - GAP) / maxf(l, .001) * .5; P[k] -= e; P[u] += e
		if i > 0: var e := P[k] - P[k - 1]; var l := e.length(); e *= (l - wide) / maxf(l, .001) * .5; P[k] -= e; P[k - 1] += e
	for k in range(W, W * H): # not through the body, not through the floor
		var o := P[k] - c; var s := o.dot(back); var need := .2 + .012 * (k / W); if s < need and o.length() < 3: P[k] += back * (need - s)
		P[k].y = maxf(P[k].y, c.y + .06)
	for k in range(W, W * H): P[k] = P[k - W] + (P[k] - P[k - W]).limit_length(GAP * 1.12) # never longer than it is cut
	var M: ImmediateMesh = mesh; M.clear_surfaces(); M.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	for j in H - 1: for i in W - 1: for q in [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]:
		var x: int = i + q[0]; var y: int = j + q[1]; var k := y * W + x; var du := P[y * W + mini(x + 1, W - 1)] - P[y * W + maxi(x - 1, 0)]; var dv := P[mini(y + 1, H - 1) * W + x] - P[maxi(y - 1, 0) * W + x]; var nm := du.cross(dv); M.surface_set_normal(nm.normalized() if nm.length() > .00001 else back); M.surface_set_uv(Vector2(x / (W - 1.0), y / (H - 1.0))); M.surface_add_vertex(P[k])
	M.surface_end()
