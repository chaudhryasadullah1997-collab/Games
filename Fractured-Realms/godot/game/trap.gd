class_name Trap extends Node3D
# Things that hurt whoever steps into them, you and the monsters. All of them glow red, more the closer they are to striking.
const NAMES := {spikes = ["Spikes", "Step on the plate, count to half, be gone. It takes whoever follows you."], jaws = ["Jaws", "They hold on to what they catch. Lead something big over them."], saw = ["The saw", "It never stops. Cross behind it, or knock them into its way."], flame = ["Fire vent", "When it starts to glow you have one breath left."], axe = ["The blade", "It swings, and it does not care who stands there."], press = ["The press", "It shakes before it falls."]}
const OF := {drowned = ["jaws", "spikes"], quiet = ["axe", "spikes"], space = ["saw", "flame"], city = ["jaws", "saw"], forge = ["flame", "saw"], clock = ["saw", "axe"], kitchen = ["jaws", "flame"], library = ["axe", "spikes"], arena = ["spikes", "saw"], window = ["axe", "flame", "saw", "jaws"], page = [], fall = []}
const REST := -2.1 # how deep the spikes lie
var k := ""; var hall := -1; var t := 0.0; var on := 0.0; var hot: StandardMaterial3D; var part: Node3D; var part2: Node3D; var held: Hero; var hold := 0.0; var bit := {}; var way := Vector3.RIGHT; var asleep := false; var lit: OmniLight3D; var r := 1.5; var said := false
static func steel() -> StandardMaterial3D: var m := StandardMaterial3D.new(); m.albedo_color = Color(.62, .56, .54); m.metallic = .3; m.metallic_specular = 1.0; m.roughness = .28; m.emission_enabled = true; m.emission = Color(.2, .16, .15); m.rim_enabled = true; m.rim = .8; return m
static func iron() -> StandardMaterial3D:
	var m := StandardMaterial3D.new(); m.albedo_color = Color(1.0, .74, .62); m.albedo_texture = load("res://tex/block.webp"); m.normal_enabled = true; m.normal_texture = load("res://tex/block_n.webp"); m.uv1_triplanar = true; m.uv1_scale = Vector3.ONE * .7; m.metallic = .35; m.metallic_specular = .8; m.roughness = .38; m.emission_enabled = true; m.emission = Color(.10, .045, .035); m.rim_enabled = true; m.rim = .6; return m # rusty and wet, and never lost in the dark
static func fan(r0: float, r1: float, a0: float, a1: float, thick: float, n := 14, teeth := 0.0) -> ArrayMesh: # a piece of a flat ring, standing up; teeth: every other edge point sticks out
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(-1)
	for i in n:
		var a := lerpf(a0, a1, float(i) / n); var b := lerpf(a0, a1, float(i + 1) / n); var p := [Vector3(cos(a) * r0, sin(a) * r0, 0), Vector3(cos(a), sin(a), 0) * (r1 + teeth * float(i % 2 == 0)), Vector3(cos(b), sin(b), 0) * (r1 + teeth * float(i % 2 == 1)), Vector3(cos(b) * r0, sin(b) * r0, 0)]; var z := Vector3(0, 0, thick)
		for q in [[0, 1, 2, 3, 1.0], [3, 2, 1, 0, -1.0]]: for j in [0, 1, 2, 0, 2, 3]: s.add_vertex(p[q[j]] + z * (1.0 if j == 0 or j == 3 else .15) * q[4])
	s.generate_normals(); return s.commit()
func bar(mesh: Mesh, at: Transform3D, m: Material, to: Node3D = self) -> MeshInstance3D: var i := MeshInstance3D.new(); i.mesh = mesh; i.transform = at; i.material_override = m; to.add_child(i); return i
func make(kind: String, h: int, p: Vector3, d := Vector3.RIGHT) -> Trap:
	k = kind; hall = h; position = p; way = d; t = randf() * 3; var m := iron(); var e := steel(); hot = StandardMaterial3D.new(); hot.albedo_color = Color(.12, .01, .01); hot.emission_enabled = true; hot.emission = Color(1, .09, .03); part = Node3D.new(); add_child(part); var G: Node3D = Fx.root
	if G.side: rotation.y = 0.0
	else: rotation.y = -atan2(d.z, d.x)
	var ring := TorusMesh.new(); ring.ring_segments = 6; ring.rings = 40
	match k:
		"spikes":
			r = 1.55; bar(Realm.cyl(r, r - .08, .1, 24), Realm.at_(0, .05, 0), m); var L := []; for i in 19: var a := i * 2.4; var q := .36 * sqrt(float(i)); L.append([Realm.cyl(.17, .0, 1.7 + .4 * (i % 3), 6), Transform3D(Basis(Vector3(sin(a), 0, -cos(a)), -.12 * q), Vector3(cos(a) * q, .8, sin(a) * q))])
			bar(Realm.glue(L), Transform3D(), e, part); part.position.y = REST
		"jaws":
			r = 1.15; for s in 2: var j := Node3D.new(); (part if s == 0 else self).add_child(j); var a := bar(fan(.98, 1.2, 0, PI, .13, 18, .0), Transform3D(Basis(Vector3.RIGHT, PI / 2), Vector3.ZERO), e, j); for i in 7: var b := (i + .5) * PI / 7; bar(Realm.cyl(.14, .0, .72, 5), Transform3D(Basis(), Vector3(cos(b) * 1.08, .34, sin(b) * 1.08)), hot, j); j.rotation.y = PI * s; if s: part2 = j
			bar(Realm.cyl(.5, .42, .12, 12), Realm.at_(0, .06, 0), m)
		"saw":
			r = 1.05; if not G.side: bar(Realm.box(7.6, .06, .5), Realm.at_(0, .03, 0), hot); bar(Realm.box(7.3, .08, .26), Realm.at_(0, .035, 0), m)
			part.position.y = .45; bar(fan(.12, 1.3, 0, TAU, .08, 28, .28), Transform3D(), e, part); bar(fan(.0, .34, 0, TAU, .16, 12), Transform3D(), hot, part); bar(fan(1.12, 1.3, 0, TAU, .1, 28, .28), Transform3D(), hot, part)
		"flame":
			r = 1.6; for i in 4: var b := TorusMesh.new(); b.inner_radius = .28 + i * .36; b.outer_radius = b.inner_radius + .16; b.ring_segments = 5; b.rings = 28; bar(b, Realm.at_(0, .06, 0), m)
			bar(Realm.cyl(.62, .62, .04, 28), Realm.at_(0, .02, 0), hot)
		"axe":
			r = .95; part.position.y = 6.6; bar(Realm.cyl(.05, .05, 5.0, 6), Realm.at_(0, -2.5, 0), m, part); bar(fan(.35, 1.5, PI * 1.12, PI * 1.88, .1, 14), Realm.at_(0, -4.75, 0), e, part); bar(fan(1.38, 1.56, PI * 1.12, PI * 1.88, .06, 14), Realm.at_(0, -4.75, 0), hot, part)
			if not G.side: bar(Realm.box(6.4, .05, .22), Realm.at_(0, .03, 0), hot); for s in [-1, 1]: bar(Realm.cyl(.13, .10, 6.8, 6), Transform3D(Basis(Vector3.RIGHT, s * .28), Vector3(0, 3.35, s * 1.75)), m)
		"press":
			r = 1.1; part.position.y = 5.2; bar(Realm.box(2.0, 1.5, 1.8), Realm.at_(0, .85, 0), m, part); bar(Realm.cyl(.16, .16, 9, 8), Realm.at_(0, 6, 0), m, part); var L := []; for i in 5: L.append([Realm.cyl(0, .16, .5, 4), Realm.at_((i - 2) * .42, -.12, .3 - .6 * (i % 2))])
			bar(Realm.glue(L), Transform3D(), hot, part); bar(Realm.box(2.2, .06, 2.0), Realm.at_(0, .03, 0), hot)
	if k in ["spikes", "jaws", "flame", "press"]: ring.inner_radius = r + .06; ring.outer_radius = r + .2; bar(ring, Realm.at_(0, .07, 0), hot)
	if not G.touch: lit = OmniLight3D.new(); lit.light_color = Color(1, .15, .06); lit.omni_range = 4.5; lit.position = Vector3(0, 1.0, .6); lit.light_energy = .6; add_child(lit)
	return self
func glare(v: float) -> void: hot.emission_energy_multiplier = v; if lit: lit.light_energy = minf(3, v * .5)
func near(q: Vector3, far: float) -> bool: return Vector2(q.x - global_position.x, 0.0 if Fx.root.side else q.z - global_position.z).length() < far and absf(q.y - global_position.y) < 1.6
func who(at: Vector3, far: float) -> Array: # everybody it reaches: standing heroes and monsters
	var G: Node3D = Fx.root; return (G.standing() + G.foes.filter(func(f): return f.live() and not f.big and f.y < 1.2 and not f.D.has("fixed"))).filter(func(q): return Vector2(q.position.x - at.x, (q.position.y - at.y) if G.side else q.position.z - at.z).length() < far + (q.r if q is Foe else .25) and absf(q.position.y - at.y) < 1.9)
func strike(at: Vector3, far: float, d: float, push := Vector3.ZERO) -> Array: # nobody is caught twice by the same stroke
	var G: Node3D = Fx.root; var L := who(at, far).filter(func(q): return G.clock > bit.get(q.get_instance_id(), -9.0)); for q in L:
		bit[q.get_instance_id()] = G.clock + .9
		if q is Hero: if q.dash_t <= 0: G.as_(q); q.hurt_by(d, NAMES[k][0].to_lower()); q.kick += push; Fx.shards(q.position + Vector3(0, 1, 0), 14, Color(.7, .02, .02), 5)
		if q is Foe: G.as_(G.lead()); G.hit(q, 34.0 * G.tough(false), {soft = 1, po = 4, kn = 0, from = at}); q.kick += push * 1.6; Fx.shards(q.position + Vector3(0, 1, 0), 10, q.D.c, 5); Fx.text(q.position + Vector3(0, q.tall + .5, 0), "Caught", Color(1, .45, .3), 34)
	return L
func tick(dt: float) -> void:
	var G: Node3D = Fx.root; if G.standing().is_empty() or G.freeze_t > 0: return
	var close := INF; for h in G.standing(): close = minf(close, h.position.distance_to(global_position))
	if close > 24: return
	asleep = not G.side and not (G.fight and G.hall == hall); var beat := 1.1 + .5 * sin(G.clock * 4)
	if asleep: # the hall is won: it lies still
		glare(move_toward(hot.emission_energy_multiplier, .15, dt * 4)); on = 0; hold = 0; if k == "spikes": part.position.y = move_toward(part.position.y, REST, dt * 6)
		if k == "axe": part.rotation.z = lerpf(part.rotation.z, 1.15, dt * 2)
		return
	if close < 6 and not said: said = true; G.teach("trap_" + k, NAMES[k][0], NAMES[k][1])
	t += dt
	match k:
		"spikes":
			if on == 0:
				glare(beat); part.position.y = move_toward(part.position.y, REST, dt * 5); if t > 1.6 and who(global_position, r - .2): on = .001; Fx.sound("tick", global_position, 4, .5)
			elif on > 0:
				on += dt; glare(1 + on * 9); part.position.y = REST + .2 + .12 * sin(on * 60)
				if on > .6: on = -.9; part.position.y = 0; Fx.sound("heavy", global_position, 0, 1.5); Fx.sound("needle", global_position, 2, .6); G.shake(.2); strike(global_position, r, 16)
			else: on = minf(0, on + dt); part.position.y = 0.0; if on == 0: t = 0
		"jaws":
			var open_ := 1.0 if on == 0 else 0.0
			if on == 0:
				glare(beat); var L := who(global_position, .7) if t > 2.0 else []
				if L:
					on = 1.3; Fx.sound("parry", global_position, 4, .5); Fx.sound("heavy", global_position, 0, 1.3); G.shake(.3); strike(global_position, r, 14)
					for q in L:
						if q is Foe: q.stun = maxf(q.stun, 1.5); q.position = Vector3(global_position.x, q.position.y, global_position.z)
						elif q.dash_t <= 0: held = q; hold = .55
			if on > 0: on -= dt; glare(4 * maxf(0, on)); if on <= 0: on = 0; t = 0
			if hold > 0 and is_instance_valid(held): hold -= dt; held.position = held.position.lerp(Vector3(global_position.x, held.position.y, global_position.z), .3); held.vel = Vector3.ZERO; held.kick = Vector3.ZERO; if held.dash_t > 0: hold = 0 # a dash tears you out
			var a: float = lerpf(-1.35, 0.0, open_); part.rotation.x = lerpf(part.rotation.x, a, minf(1, dt * (4 if on == 0 else 40))); part2.transform = Transform3D(Basis(Vector3.RIGHT, -part.rotation.x) * Basis(Vector3.UP, PI), Vector3.ZERO)
		"saw":
			var x := sin(t * 1.15) * 3.1; var sp := cos(t * 1.15); part.position.x = x; part.rotation.z -= dt * 15 * signf(sp); glare(2.4); var at := global_transform * Vector3(x, .4, 0); if lit: lit.position.x = x
			if fmod(t, .09) < dt and close < 14: Fx.sparks(at - Vector3(0, .3, 0), 3, Color(1, .6, .2), 5, .1, Vector3(-sp, .8, 0).rotated(Vector3.UP, rotation.y))
			if fmod(t, .5) < dt: Fx.sound("laser", at, -16, .45)
			strike(at - Vector3(0, .4, 0), 1.1, 15, (global_basis.x * signf(sp) + Vector3(0, 0, 0)) * 7)
		"flame":
			var c := fmod(t, 4.2); if c < 2.6: glare(.5 + .3 * sin(t * 5))
			elif c < 3.4:
				glare(1 + (c - 2.6) * 9); if fmod(c, .12) < dt: Fx.sparks(global_position + Vector3(randf_range(-1, 1), .2, randf_range(-1, 1)), 3, Color(1, .5, .15), 3, .12, Vector3.UP, 2)
			else:
				if c - dt < 3.4: Fx.sound("whoof" if Fx.snd.get("whoof") else "fire", global_position, 3, .8); Fx.flip("burst", global_position + Vector3(0, 1.4, 0), 3.6, Color(1, .45, .12), .8, Vector3.UP); Fx.pillar(global_position, 1.7, Color(1, .4, .1), 5, .7); Fx.light(global_position + Vector3(0, 1.5, 0), Color(1, .45, .15), 9, 8, .7)
				glare(8); if c < 4.0: for q in strike(global_position, r, 15): if q is Foe: G.ignite(q)
		"axe":
			var a := sin(t * 2.1) * 1.05; part.rotation.z = a; glare(2.6); var low := absf(a) < .62; var at := global_transform * (Vector3(0, 6.6, 0) + Vector3(sin(a), -cos(a), 0) * 6.0); at.y = global_position.y
			if absf(a) < .12 and absf(sin((t - dt) * 2.1) * 1.05) >= .12: Fx.sound("swing", global_position, 4, .5)
			if low: strike(at, r, 18, global_basis.x * signf(cos(t * 2.1)) * 9)
		"press":
			var c := fmod(t, 3.4)
			if c < 1.9: part.position.y = move_toward(part.position.y, 5.2, dt * 4); part.position.x = 0; glare(beat)
			elif c < 2.6: part.position.x = sin(t * 55) * .06; glare(1 + (c - 1.9) * 9)
			else: # down
				var y0 := part.position.y; part.position.y = maxf(.12, y0 - dt * 34); if y0 > .12 and part.position.y <= .12: Fx.sound("slam", global_position, 1, .8); G.shake(.3 if close < 12 else 0.0); Fx.sparks(global_position, 12, Color(.7, .6, .5), 6, .16); strike(global_position, r, 20, Vector3(signf(G.hero.position.x - global_position.x) * 6, 0, 0))
				glare(5)
# where they lie. never in the way in, never on a hole, a lamp or each other
static func lay(R: Realm, id: String) -> void:
	if not OF.has(id): return
	var K: Array = OF[id]; var G: Node3D = Fx.root; var rng := RandomNumberGenerator.new(); rng.randomize()
	if G.side: for b in (R as SideRealm).blades: var T := Trap.new(); R.add_child(T); T.make(b[1], -1, b[0]); R.traps.append(T)
	if G.side: return
	for h in R.halls.size() - 1:
		var H: Dictionary = R.halls[h]; var n := mini(1 + h, 3); var at: Array = []
		for i in 60:
			if at.size() >= n: break
			var kind: String = K[(at.size() + h) % K.size()]; var a := rng.randf() * TAU; var p := Realm.ring_pos(H.c, H.r * rng.randf_range(.3, .72), a); var far: float = {saw = 4.4, axe = 3.6}.get(kind, 1.9); var out := Vector3(-sin(a), 0, cos(a)); p.y = R.under(p).y + .02
			if h and p.distance_to(R.halls[h - 1].c.move_toward(H.c, R.halls[h - 1].c.distance_to(H.c) - H.r)) < 4.5 + far * .5: continue
			if h == 0 and p.distance_to(H.c) < 4.0 + far * .5: continue
			if at.any(func(q): return q.distance_to(p) < far + 3.4) or H.lamps.any(func(l): return l.p.distance_to(p) < far + .5) or R.hearths.any(func(q): return q.distance_to(p) < far + 1.2) or R.pits.any(func(q): return q.hall == h and Vector2(q.c.x - p.x, q.c.z - p.z).length() < q.r + far + .5): continue
			if [-far, 0.0, far].any(func(s): var q: Vector3 = R.fit(p + out * s, .5, h); return Vector2(q.x - p.x - out.x * s, q.z - p.z - out.z * s).length() > .25): continue
			at.append(p); var T := Trap.new(); R.add_child(T); T.make(kind, h, p, out); R.traps.append(T)
