class_name Small extends Foe
# the ones you meet from the side: ink imps on the ground, the rest in the air
func near(x: float, y: float) -> Vector3: return G.hero.position + Vector3(x, y, 0)
func aim_at() -> Vector3: var v: Vector3 = G.hero.position + Vector3(0, .9, 0) - position - Vector3(0, tall * .5, 0); v.z = 0; return v.normalized()
func line(d: Vector3, len: float, t: float) -> void: var n := Fx.warn(position + Vector3(0, tall * .5, 0), d, len, .3); warns.append({n = n, t = 0.0, m = t, f = Callable(), free = false})
var role := randi() % 3 # of the ink imps: 0 bites, 1 keeps away and leaps, 2 stays where it is and throws
func imp(to: Vector3, d: float, _dt: float) -> void:
	if role == 2 and d < 10 and d > 2.4:
		if cd <= 0: cd = randf_range(2.2, 3.4); wind(.55, func(): Fx.sound("shot", position, -8, .8); var v: Vector3 = G.hero.position - position; G.bolt(position + Vector3(0, 1.0, 0), Vector3(clampf(v.x * .95, -9, 9), 7.0 + clampf(v.y, -2, 3), 0), D.d, Color(.3, .16, .42), .24, 3.0, D.n); G.bolts.back().g = 14.0, .5)
		elif d < 4.5: go(position * 2 - to, D.sp)
		else: vel = vel.lerp(Vector3.ZERO, .2)
	elif role == 1 and d < 4 and cd > .3: go(position * 2 - to, D.sp * 1.2)
	elif d < 1.9 and cd <= 0 and floor_: cd = randf_range(1.3, 2.1); circle(position + face * .8 + Vector3(0, .7, 0), 68, .42, func(): pass); warns.back().free = false; wind(.42, func(): Fx.slash(position, face, 1.5, 2.6, Color(1, .4, .3)); Fx.sound("swing", position); G.each(func(): if G.gap(self, G.hero.position + face * -.6) < 1.5: G.hero.hurt(D.d, position)), .5)
	elif cd <= 0 and floor_ and d < (7.5 if role != 1 else 9.0): cd = randf_range(1.8, 2.8); wind(.32, func(): vy = 13.0 if to.y > position.y + 1 else 10.0; kick.x = clampf(G.hero.position.x - position.x, -5, 5) * 2.0; Fx.sound("growl", position, -8, 1.5); lunge = {d = Vector3.ZERO, v = 0.0, t = .7, dm = D.d, hit = false}, .25)
	else: go(to, D.sp * (1.3 if d > 6 else .9))
func bat(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 8: cd = randf_range(2.0, 3.0); var a := aim_at(); line(a, 7, .5); wind(.5, func(): dash(a, 780, .55, D.d), .5)
	else: go(near(sin(T * .9 + ph) * 4.5, 3.0 + sin(T * 1.7 + ph)), D.sp)
func moth(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 9: cd = randf_range(2.2, 3.2); wind(.45, func(): Fx.sound("shot", position, -6, 1.3); for i in 5: G.bolt(position + Vector3(0, .3, 0), Vector3((i - 2) * 1.9, 3.5, 0), D.d, Color(1, .62, .25), .2, 3.0, D.n); G.bolts.back().g = 9.0, .5)
	else: go(near(sin(T * .7 + ph) * 3.5, 3.6), D.sp)
func wasp(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 9 and randf() < .5: cd = randf_range(2.4, 3.2); sting(2)
	elif cd <= 0 and d < 9: cd = randf_range(2.2, 3.0); wind(.5, func(): var a := aim_at(); Fx.sound("needle", position); for q in [-.22, 0, .22]: G.bolt(position + Vector3(0, tall * .5, 0), a.rotated(Vector3.BACK, q) * 9, D.d * .8, Color(1, .8, .3), .17, 2.5, D.n), .5)
	else: go(near(5.0 * signf(position.x - to.x), 1.6 + sin(T + ph) * 1.2), D.sp)
func sting(n: int) -> void:
	if dead or calm(): return
	var a := aim_at(); line(a, 8, .45); wind(.45, func(): dash(a, 1000, .42, D.d); if n > 1: G.later(.6, sting.bind(n - 1)), .3)
