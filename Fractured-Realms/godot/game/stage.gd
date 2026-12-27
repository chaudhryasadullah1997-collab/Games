class_name Stage extends MeshInstance3D
# A boss has three stages, and with each of them it takes a piece of its hall away. What is left of the floor: islands, minus holes.
# two, three: [what you read, and what to do]. w: how the lost floor looks [deep, bright, does it glow]
const S := {
	drowned = {w = [Color(.0, .045, .05), Color(.25, .95, .85), 0], two = ["The water rises", "Only where a lamp burns is it shallow."], three = ["The deep comes in", "The islands of light are smaller now. Light the dead lamps again."]},
	quiet = {w = [Color(.004, .004, .004), Color(.95, .95, .92), 0], two = ["The bells answer", "Rings come from every side. Dash through them."], three = ["The graves open", "Look where you put your feet."]},
	space = {w = [Color(.004, .0, .02), Color(.62, .42, 1), 0], two = ["The floor falls away", "Stay on what is left."], three = ["The last piece drifts", "It moves. Move with it."]},
	city = {w = [Color(.01, .008, .015), Color(1, .5, .2), 0], two = ["Rush hour", "Cars. Get off the road."], three = ["The street caves in", "Do not stand still, and mind the holes."]},
	forge = {w = [Color(.32, .03, .0), Color(1, .5, .08), 1], two = ["The roof melts", "It drips. Watch the floor."], three = ["The furnace runs over", "Stay on the cool stone."]},
	clock = {w = [Color(.03, .015, .0), Color(1, .68, .22), 0], two = ["Every hour at once", "Shots rain down and the clock hurries."], three = ["The outer wheel drops", "Fight in the middle."]},
	kitchen = {w = [Color(.02, .008, .0), Color(1, .6, .2), 0], two = ["The other foot", "There are two of them now."], three = ["The floor gives way", "Every step breaks another tile."]},
	library = {w = [Color(.35, .05, .0), Color(1, .56, .1), 1], two = ["The margins burn", "Stay in the middle of the page."], three = ["The last page", "The fire comes closer, and it moves."]},
	arena = {w = [Color(.0, .0, .0), Color(.12, .14, .3), 0], two = ["It paints the edge black", "What is black is gone."], three = ["It rubs out the floor", "Mind the holes. Stay on the paper."]},
	theatre = {w = [Color(.02, .0, .01), Color(1, .8, .5), 0], two = ["The footlights go", "Stay on the stage."], three = ["The boards break", "Mind the holes."]},
	window = {w = [Color(.02, .02, .05), Color(.7, .85, 1), 0], two = ["The edge gives way", "Stay on the glass."], three = ["One pane left", "It drifts. Stay on it."]},
	page = {two = ["It strikes you out", "Red lines, from top to bottom."], three = ["The ink rises", "Jump when the floor turns red."]},
	fall = {two = ["Hot wax", "It drips from above."], three = ["The floor burns", "Jump, or hang on a light, when it turns red."]}}
var G: Node3D; var H := {}; var id := ""; var b: Foe; var n := 1; var isles: Array = []; var pools: Array = []; var up := 0.0; var t := 0.0; var bite := 0.0; var hole_t := 4.0; var m: ShaderMaterial; var c := Vector3.ZERO
static func on(g: Node3D, boss: Foe) -> Stage:
	var s := Stage.new(); s.G = g; s.b = boss; s.id = g.L.id; s.H = g.realm.halls[g.hall]; s.c = s.H.c; g.realm.add_child(s); if g.side: return s
	var q := QuadMesh.new(); q.size = Vector2.ONE * (s.H.r * 2 + 4); q.orientation = PlaneMesh.FACE_Y; s.mesh = q; s.cast_shadow = SHADOW_CASTING_SETTING_OFF; s.position = s.c + Vector3(0, .3, 0); s.visible = false; s.m = Fx.mat("tide"); var w: Array = S[s.id].w
	s.material_override = s.m; s.m.render_priority = -2; for k in [["deep", w[0]], ["hot", w[1]], ["fire", float(w[2])], ["wav", g.realm.noise], ["mid", Vector3(s.c.x, s.c.z, s.H.r + .4)]]: s.m.set_shader_parameter(k[0], k[1])
	return s
func next() -> void: # the next stage begins
	n += 1; var W: Array = S[id]["two" if n == 2 else "three"]; G.hud.loud(W[0], W[1]); up = 0.0; hole_t = 2.5; G.roar(b); G.clear_shots(); G.each(func(): G.hero.heal(12)); Fx.quake(b.position, 1.2); G.shake(.9)
	if n == 3: Fx.create_tween().tween_property(Fx.mus[0], "pitch_scale", 1.05, 1.5); b.grit = maxf(b.grit, 2.0); b.cd = minf(b.cd, 1.0)
func rim() -> float: # how far the floor still reaches; 0: all of it
	return {drowned = 0.0, space = [0.0, .50, .34][n - 1], forge = [0.0, 0.0, .38][n - 1], clock = [0.0, 0.0, .50][n - 1], library = [0.0, .60, .44][n - 1], arena = [0.0, .62, .54][n - 1], theatre = [0.0, .66, .58][n - 1], window = [0.0, .56, .38][n - 1]}.get(id, 0.0) * H.r
func holes() -> int: return {quiet = 9, city = 7, kitchen = 10, arena = 5, theatre = 5}.get(id, 0) if n == 3 else 0
func lost(p: Vector3) -> float: # how far inside the lost part. Under zero: you stand well
	var e := -1e3; var q := Vector2(p.x, p.z); if isles: e = 1e3; for i in isles: e = minf(e, q.distance_to(Vector2(i.x, i.y)) - i.z)
	for i in pools: e = maxf(e, i.z - q.distance_to(Vector2(i.x, i.y)))
	return e
func tick(dt: float) -> void:
	t += dt; if n < 2: return
	if G.side: side_(dt); return
	var r := rim(); var L: Array = []
	if id == "drowned":
		for l in H.lamps: if l.on: L.append(Vector4(l.p.x, l.p.z, 6.2 if n == 2 else 4.8, 1))
	elif r > 0: var far: float = {space = .26, library = .16, window = .3}.get(id, 0.0) * H.r if n == 3 else 0.0; L = [Vector4(c.x + sin(t * .28) * far, c.z + (1 - cos(t * .22)) * far * .6, r, 1)]
	for i in L.size(): if i < isles.size() and id != "drowned": L[i] = isles[i].lerp(L[i], 1 - exp(-dt * .9)) # it closes in, it does not jump
	if r > 0 and isles.is_empty() and L: L[0].z = H.r
	isles = L.slice(0, 12); up = minf(1, up + dt / 1.6)
	if holes(): hole_t -= dt; if hole_t <= 0: hole_t = 3.4; hole()
	visible = not isles.is_empty() or not pools.is_empty() or id == "drowned"
	for q in [["isles", isles, 12], ["pools", pools, 12]]: var A := PackedVector4Array(q[1]); A.resize(q[2]); m.set_shader_parameter(q[0], A); m.set_shader_parameter("n_" + q[0], q[1].size())
	if id == "drowned" and isles.is_empty(): var none_ := PackedVector4Array([Vector4(0, 0, -1e3, 0)]); none_.resize(12); m.set_shader_parameter("n_isles", 1); m.set_shader_parameter("isles", none_)
	m.set_shader_parameter("up", up); bite -= dt; if bite > 0 or up < 1: return
	bite = .7; G.each(func(): var h: Hero = G.hero; var e := lost(h.position) if isles or id != "drowned" else 9.0; if e > .35 and h.dash_t <= 0: bitten(h))
func bitten(h: Hero) -> void: # it hurts, and it pushes you back to where you can stand
	G.by = S[id].two[0].to_lower() if n == 2 else S[id].three[0].to_lower(); h.hurt(b.D.d * .35, Vector3.INF); G.hud.sting(); Fx.sparks(h.position + Vector3(0, .3, 0), 12, S[id].w[1], 4, .16)
	if id != "drowned" and isles: h.kick += h.flat(Vector3(isles[0].x, h.position.y, isles[0].y) - h.position) * 6
func hole() -> void: # one more piece breaks, under you if you stand still. The oldest closes again
	var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .3 + Vector3(randf_range(-1, 1), 0, randf_range(-1, 1)), .5, G.hall); if pools.any(func(q): return Vector2(q.x - p.x, q.y - p.z).length() < 3.6): p = G.realm.fit(Realm.ring_pos(c, H.r * randf_range(.1, .6), randf() * TAU), 1.0, G.hall)
	if pools.size() >= holes(): pools.pop_front()
	b.circle(p, 215, 1.1, func(): G.boom(p, 200, b.D.d, S[id].w[1], 0); Fx.shards(p, 20, S[id].w[1].darkened(.5), 7); Fx.sound("slam", p, 0, .7); G.shake(.4); pools.append(Vector4(p.x, p.z, 1.9, 1)), S[id].w[1])
func side_(dt: float) -> void: # seen from the side the floor itself strikes
	if n < 3: return
	hole_t -= dt; if hole_t > 0: return
	hole_t = 6.5; Fx.sound("bell", G.hero.position, -2, .5); (b as Boss).strip_at(Vector3(H.x0, H.c.y + .55, 0), Vector3.RIGHT, H.x1 - H.x0, .95, 1.5, b.D.d, Color(1, .16, .1))
