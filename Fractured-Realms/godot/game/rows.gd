class_name Rows extends RefCounted
# A boss that has you in reach strikes in a row: two to five blows, each with a time of its own. After the last it stands open, and everything you do hurts it more.
# a blow: [what, how long it winds up, how far it reaches, how wide (sweep: half its angle, smash and stab: metres)]
const R := {
	snuffer = [[["sweep", .8, 4.7, 1.2], ["sweep", .5, 4.7, 1.2], ["smash", 1.15, 3.2, 2.7]], [["spin", .95, 4.4, 0], ["smash", .6, 3.2, 2.4], ["sweep", 1.05, 4.9, 1.3]]],
	draft = [[["stab", .6, 5.0, .8], ["stab", .42, 5.0, .8], ["smash", 1.0, 2.2, 2.2]], [["smash", .7, 2.0, 2.0], ["stab", .95, 6.0, .9]]],
	choir = [[["spin", .85, 3.7, 0], ["spin", .55, 3.7, 0], ["smash", 1.1, 3.0, 2.8]], [["sweep", .75, 4.6, 1.3], ["sweep", .5, 4.6, 1.3], ["spin", 1.1, 4.5, 0]]],
	orrery = [[["spin", .8, 3.6, 0], ["stab", .55, 6.5, 1.0], ["spin", 1.1, 4.6, 0]], [["sweep", .7, 4.6, 1.2], ["sweep", .48, 4.6, 1.2], ["stab", 1.0, 7.0, 1.1]]],
	cat = [[["sweep", .62, 4.0, 1.1], ["sweep", .4, 4.0, 1.1], ["stab", .95, 5.5, 1.1]], [["stab", .6, 5.0, 1.0], ["sweep", .4, 4.0, 1.2], ["sweep", .36, 4.0, 1.2], ["smash", 1.05, 2.6, 2.6]]],
	bob = [[["stab", .75, 4.6, 1.5], ["stab", .5, 4.6, 1.5], ["smash", 1.15, 3.4, 3.1]], [["sweep", .8, 5.2, 1.2], ["smash", .65, 3.2, 2.7], ["stab", 1.0, 5.5, 1.6]]],
	regulator = [[["sweep", .6, 4.2, 1.15], ["sweep", .4, 4.2, 1.15], ["sweep", .4, 4.2, 1.15], ["smash", 1.1, 2.9, 2.6]], [["spin", .75, 4.0, 0], ["stab", .5, 6.5, .9], ["sweep", 1.0, 4.6, 1.3]]],
	step = [[["stab", .85, 6.2, 1.7], ["smash", .7, 3.0, 3.0]], [["spin", .95, 5.0, 0], ["stab", 1.1, 6.8, 1.8]]],
	scrawl = [[["sweep", .58, 4.3, 1.15], ["sweep", .38, 4.3, 1.15], ["stab", .95, 6.0, 1.1]], [["stab", .55, 5.5, 1.0], ["stab", .42, 5.5, 1.0], ["spin", 1.0, 4.4, 0]]],
	understudy = [[["stab", .62, 6.2, .9], ["stab", .4, 6.2, .9], ["sweep", 1.0, 5.4, 1.4]], [["sweep", .7, 5.2, 1.25], ["sweep", .45, 5.2, 1.25], ["spin", 1.05, 5.0, 0]]],
	isaude = [[["sweep", .55, 3.7, 1.25], ["sweep", .36, 3.7, 1.25], ["spin", .9, 3.7, 0]], [["stab", .5, 5.5, .8], ["sweep", .36, 3.7, 1.25], ["smash", 1.0, 2.4, 2.2]], [["spin", .6, 3.7, 0], ["sweep", .36, 3.7, 1.25], ["sweep", .8, 3.9, 1.3], ["stab", .4, 6.0, .8]]]}
# those with arms use the recorded movements: whose weapon, and which movement for which blow (sweep: there and back)
const ARMS := {snuffer = ["anchor", {sweep0 = ["Sword_Heavy_A"], sweep1 = ["Sword_Heavy_B"], smash = ["Sword_Heavy_D"], spin = ["Sword_Heavy_C", "turn"]}], isaude = ["scythe", {sweep0 = ["Sword_Heavy_A"], sweep1 = ["Sword_Heavy_B"], smash = ["Sword_Heavy_D"], spin = ["Sword_Heavy_C", "turn"], stab = ["Sword_Dash"]}],
	regulator = ["cutters", {sweep0 = ["Sword_Regular_A"], sweep1 = ["Sword_Regular_B"], smash = ["Sword_Heavy_D"], spin = ["Sword_Light_C", "turn"], stab = ["Sword_Dash"]}],
	draft = ["", {sweep0 = ["Zombie_Scratch"], sweep1 = ["Zombie_Scratch", "m"], stab = ["Punch_Cross"], smash = ["Sword_GroundPound"]}], cat = ["", {sweep0 = ["Melee_Hook"], sweep1 = ["Melee_Hook", "m"], stab = ["Punch_Cross"], smash = ["Sword_GroundPound"]}], scrawl = ["", {sweep0 = ["Zombie_Scratch"], sweep1 = ["Zombie_Scratch", "m"], stab = ["Punch_Cross"], spin = ["Melee_Hook", "turn"]}]}
const AT := .5 # when the made movements strike
const GOLD := Color(1, .76, .3)
var e: Foe; var L: Array = []; var cd := 2.0; var n := 0; var opened := 0; var act := ""; var thru := 0.0; var since := 9.0; var gape := 0.0; var ring: MeshInstance3D; var turn := Vector3.ZERO; var ahead := 0.0
func _init(foe: Foe) -> void: e = foe
static func arm(ap: AnimationPlayer, k: String, own: Skeleton3D) -> void: # puts the movements in
	var A: Array = ARMS[k]; var root: Node = ap.get_node(ap.root_node); var P: Dictionary = Moves.PLAN[A[0]].back().duplicate() if A[0] else Moves.bare(own); if A[0]: P.hip = Moves.hip_of(ap.get_animation("idle")); if A[0] == "cutters": P.pair = 1
	var lib := AnimationLibrary.new(); for f in A[1]: lib.add_animation(f, Moves.swing(own, root, A[1][f], P, AT, AT + .6))
	ap.add_animation_library("row", lib)
func stop() -> void: L.clear(); act = ""; cd = maxf(cd if cd < 6 else 0.0, 2.0)
func shut() -> void: gape = 0; if ring: ring.queue_free(); ring = null
func busy() -> bool: return act != "" # between the first blow and the last
func tick(to: Vector3, d: float, dt: float) -> bool: # true: it is busy with this
	if L: blow(L.pop_front()); return true
	if cd > 0 or not R.has(e.k) or d > (e.r + 3.4 if cd > -1.5 else 10.0) or e.G.side and absf(to.y - e.position.y) > 2.5: return false
	var S: Array = R[e.k]; L = S[n % S.size()].duplicate(true); n += 1; if e.low: var q: Array = L[0].duplicate(); q[1] *= .8; L.push_front(q) # later on: one more
	cd = 9.0; e.cd = maxf(e.cd, 1.0); e.G.teach("row", "Blows in a row", "Dash through each one. Some come late: wait for the glint. After the last it stands open."); blow(L.pop_front()); return true
func blow(b: Array) -> void:
	var G: Node3D = e.G; var t: float = b[1] * (1.25 if G.mode == "Easy" else 1.0) * (.92 if e.low else 1.0); var len: float = b[2]; var w: float = b[3]; var last := L.is_empty()
	var q: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .18 - e.position); if G.side: q = Vector3(signf(G.hero.position.x - e.position.x), 0, 0) if absf(G.hero.position.x - e.position.x) > .1 else e.face
	e.face = q; var gap: float = clampf(e.position.distance_to(G.hero.position) - len * .62, 0, 5.5); var p: Vector3 = e.position if G.side else G.realm.fit(e.position + q * gap, e.r, e.hall); e.vel = Vector3.ZERO; e.kick = (p - e.position) * 3.1 / (1 - exp(-3.1 * t)); e.kick.y = 0 # it comes after you, and has arrived when it strikes
	act = b[0]; var c := p + q * len; var o := Color(1, .23, .16)
	match act:
		"sweep": e.warns.append({n = Fx.fan(p, q, len, w, o), t = 0.0, m = t, f = Callable(), free = false})
		"stab": e.warns.append({n = Fx.warn(p + (Vector3(0, .8, 0) if G.side else Vector3.ZERO), q, len, w, o), t = 0.0, m = t, f = Callable(), free = false})
		"smash": e.circle(c, w / Foe.U, t, func(): pass); e.warns.back().free = false
		"spin": e.circle(p, len / Foe.U, t, func(): pass); e.warns.back().free = false
	Fx.sound("growl", e.position, -5, randf_range(.7, .9)); e.wind(t, func(): strike(b[0], p, q, len, w, last), .05 if not last else .1); since = 9.0
	if ARMS.has(e.k): var an := "row/" + (act if act != "sweep" else "sweep%d" % int(e.hand > 0)); if e.ap.has_animation(an): e.ap.stop(); e.swing = [an, t, AT]
func strike(a: String, p: Vector3, q: Vector3, len: float, w: float, last: bool) -> void:
	var G: Node3D = e.G; var D: Dictionary = e.D; var c: Color = Color(D.c).lerp(Color(1, .7, .4), .5); thru = 1.0; since = 0.0; G.by = str(D.n); var at := p + Vector3(0, e.tall * .12, 0)
	match a:
		"sweep":
			Fx.slash(at, q, len, w * 2.2, c, e.hand > 0, .1, .4); Fx.slash(at + Vector3(0, .35, 0), q, len * .8, w * 1.9, c.lightened(.5), e.hand > 0, .18, .3); Fx.sound("swing", p, 3, .6); G.sweep(p, q, len, w, D.d, e.position)
			for i in 3: Fx.sparks(p + q.rotated(Vector3.UP, (i - 1) * w * .7) * len * .85 + Vector3(0, .2, 0), 5, c, 5, .16)
		"stab": Fx.thrust(at, q, len + .6, w * .9, c); Fx.thrust(at, q, len, w * .4, Color.WHITE); Fx.sound("heavy", p, 2, 1.15); G.cut(p + (Vector3(0, .8, 0) if G.side else Vector3.ZERO), q, len, w + .1, D.d, e.position); e.kick = q * 6.0
		"smash": var m := p + q * len; G.boom(m, w / Foe.U, D.d * 1.3, c, 0); G.realm.wave(m, c, 1.8); Fx.shards(m, 18, Color(.32, .29, .27), 7); Fx.shards(m, 8, c, 5); G.shake(.55)
		"spin": Fx.slash(at, q, len, 6.2, c, e.hand > 0, .06, .45); Fx.slash(at + Vector3(0, .5, 0), -q, len * .85, 6.2, c.lightened(.5), e.hand > 0, .1, .35); Fx.sound("swing", p, 4, .5); G.thump(p, len + .1, D.d); G.realm.wave(p, c, 1.2)
	G.shake(.15); if last: open(1.9 if G.mode == "Easy" else 1.6)
func tired() -> void: # the two that never stand still tire after their last dive
	if e.live() and not e.calm() and not e.dead: open(1.9 if e.G.mode == "Easy" else 1.6)
func open(t: float) -> void: # out of breath
	act = ""; gape = t; opened += 1; cd = t + randf_range(2.6, 4.2); e.state = "rest"; e.st = t; e.vel = Vector3.ZERO; e.kick *= .3; Fx.text(e.position + Vector3(0, minf(e.tall, 3.4) + .5, 0), "Open", GOLD, 56); Fx.sound("bell", e.position, -6, 1.5); e.G.teach("gape", "It stands open", "It is out of breath. Strike now: everything hurts it more until the gold ring closes.")
	if ring: ring.queue_free()
	ring = Fx.warn(e.position + (Vector3(0, .1, 0)), Vector3.ZERO, 0, e.r + 1.7, GOLD); ring.set_instance_shader_parameter("kind", 5.0)
	e.after = t # wind() ends with this
func every(dt: float) -> void: # every frame, whatever it does. how its body goes with the blow
	cd -= dt; since += dt; thru *= exp(-dt * 4.5); var X := smoothstep(0, .8, 1 - e.st / e.wt) if e.state == "wind" and act else 0.0; var S := thru; var h := e.hand; var v := Vector3.ZERO; var f := 0.0
	if gape > 0: gape -= dt; v.x = .2 + .04 * sin(since * 9); if ring: ring.set_instance_shader_parameter("p", clampf(gape / maxf(e.after, .1), 0, 1)); ring.position = e.position + Vector3(0, .1, 0)
	if gape <= 0 and ring: shut()
	if e.ap: v *= .6; e.rows_turn(v, 0.0); return # its own movements do the rest
	match act:
		"sweep": v = Vector3(-.06 * X + .16 * S, h * (.8 * X - 1.05 * S), h * (.12 * X - .2 * S)); f = -.25 * X + .5 * S
		"smash": v.x += -.4 * X + .5 * S; f = -.2 * X + .4 * S
		"stab": v.x += -.16 * X + .22 * S; f = -.8 * X + 1.2 * S
		"spin": v = Vector3(.05, h * -.7 * X + (h * TAU * smoothstep(0, .45, since) if since < .45 else 0.0), .1 * h * X); if since < .45: turn.y = v.y
	var k := 1 - exp(-dt * 24); turn = turn.lerp(v, k); ahead = lerpf(ahead, f, k); e.rows_turn(turn, ahead)
