class_name Toss extends Node3D
# a thrown weapon. It cuts through everyone on its way. Your only one comes back to your hand; a spare one stays where it lands until you walk over it
var G: Node3D; var H: Hero; var n := ""; var made := {}; var d := Vector3.FORWARD; var lone := false; var hurt := 0.0; var far := 0.0; var phase := 0; var seen := {}; var spin: Node3D; var T := 0.0; var done := false
const FAR := 9.5; const V := 17.0
static func throw(G_: Node3D) -> void:
	var h: Hero = G_.hero; if h.dead or not h.atk.is_empty() or h.charge >= 0 or h.toss_cd > 0 or h.armless or G_.state != "play": return
	var t := Toss.new(); t.G = G_; t.H = h; t.n = G_.weapon; t.lone = G_.bag.is_empty(); t.made = G_.made.get(t.n, {}); t.d = h.way(); t.hurt = 1.3 * Loot.worth(t.n, t.made) * (1.0 if h.w.k != "maul" else 1.2); h.toss_cd = 4.0; h.act("cast", 1.8, true); Fx.sound("heavy", h.position, -3, 1.3)
	if t.lone:
		h.armless = true; for q in h.held: q.visible = false
	else: G_.made.erase(t.n); G_.weapon = G_.bag.pop_front(); h.take(G_.weapon); if h.fresh_cd <= 0: h.fresh = 1.6
	t.add_to_group("toss"); G_.realm.add_child(t); t.position = h.position + Vector3(0, 1.1, 0) + t.d * .6; t.spin = Node3D.new(); t.add_child(t.spin); var m := Things.model(t.spin, t.n, Vector3.ZERO, 0, 1.55); m.rotation.x = PI / 2 if not G_.side else 0.0
	t.spin.rotation.y = atan2(-t.d.z, t.d.x); G_.teach("toss", "Thrown", "It comes back to your hand." if t.lone else "Walk over it to pick it up again.")
func foot() -> Vector3: return position - Vector3(0, 1.1, 0)
func _process(dt: float) -> void:
	if G.state != "play" or G.intro_t > 0: return
	T += dt; if not is_instance_valid(H): queue_free(); return
	if phase == 2: lie(); return
	if G.side: spin.rotate_z(-dt * 22 * signf(d.x + .001))
	else: spin.rotate_y(dt * 22)
	if phase == 1: d = (H.position + Vector3(0, 1.1, 0) - position).normalized()
	position += d * V * dt; far += V * dt; Fx.darts(position, 1, Hero.W[n].c, 1.5, -d, 20, .7); cut()
	if phase == 1:
		if position.distance_to(H.position + Vector3(0, 1.1, 0)) < .9 or far > 60: caught()
	elif far > FAR or G.realm.blocks(foot(), G.hall):
		seen.clear(); far = 0
		if lone: phase = 1; Fx.ring(position, 1.2, Hero.W[n].c, .3)
		else: land()
func cut() -> void:
	var was: Hero = G.hero; var s: Dictionary = G.src; G.as_(H); var f := H.fresh; H.fresh = 0; G.src = G.NOBODY
	for e in G.foes.duplicate(): if e.live() and not seen.has(e) and G.gap(e, foot()) < e.r + .9: seen[e] = 1; G.hit(e, hurt * (1.0 if phase == 0 else .6), {kn = 220, po = 3.0, w = 1, from = foot() - d}); G.shake(.12)
	G.light_lamps(foot(), .7); G.src = s; H.fresh = f; if is_instance_valid(was): G.as_(was)
func caught() -> void:
	back()
	if H.fresh_cd <= 0: H.fresh = 1.2
	Fx.sound("pickup", H.position, 0, 1.4); Fx.ring(H.position + Vector3(0, 1, 0), 1.3, Hero.W[n].c, .3); done = true; queue_free()
func back() -> void: H.armless = false; for q in H.held: q.visible = true
func _exit_tree() -> void: # the realm ends while it lies or flies: it is yours again
	if done or not is_instance_valid(H): return
	if lone: back(); return
	var was: Hero = G.hero; G.as_(H); if G.bag.size() < 2 and n != G.weapon and n not in G.bag: G.bag.append(n); if made: G.made[n] = made
	if is_instance_valid(was): G.as_(was)
func land() -> void: # it stands in the floor
	phase = 2; var p: Vector3 = G.realm.under(G.realm.fit(foot() - d * .4, .4, maxi(0, G.hall))) if G.side else G.realm.fit(foot() - d * .4, .4, maxi(0, G.hall)); position = p + Vector3(0, .75, 0); spin.rotation = Vector3(0, spin.rotation.y if not G.side else 0.0, PI + .3); spin.get_child(0).rotation.x = 0
	Fx.sound("slam", p, -6, 1.4); Fx.shards(p, 6, Color(.5, .48, .45), 3, .5); Loot.shaft(self, Hero.W[n].c, 3.0); T = 0
func lie() -> void:
	if T < .25: return
	for h in G.standing():
		var off: float = foot().distance_to(h.position); var home: bool = h == H and (off > 17 or G.realm.lock < 0 and T > 6) # far behind, or the hall is quiet: it flies to you by itself
		if off > 1.5 and not home or n not in Data.ARMS[h.cls]: continue
		G.as_(h); done = true; h.toss_cd = minf(h.toss_cd, .6); queue_free()
		if n == G.weapon or n in G.bag or G.bag.size() >= 2: Things.drop_arm(G.realm, h.position + h.face * 1.2, n, made); return
		G.bag.append(n); if made: G.made[n] = made
		Fx.sound("pickup", h.position, 0, 1.2); Fx.ring(h.position + Vector3(0, .6, 0), 1.4, Hero.W[n].c, .35); Fx.text(h.position + Vector3(0, 2.4, 0), Hero.W[n].n, Hero.W[n].c, 32); return
