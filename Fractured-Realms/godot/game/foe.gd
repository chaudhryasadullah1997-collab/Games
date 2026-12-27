class_name Foe extends Node3D
# A monster. The knights have a skeleton, the others are bent by the graphics card. One brain per kind.
const U := 1.0 / 62
const K := {
	knight = {n = "Rusted Knight", h = 134, hp = 90, sp = 92, r = 21, d = 14, kind = -1, fly = 0, po = 8, c = Color(.55, .3, .16), arm = "blade"}, halberd = {n = "Halberdier", h = 142, hp = 120, sp = 84, r = 22, d = 18, kind = -1, fly = 0, po = 10, c = Color(.5, .3, .18), arm = "spear"},
	jelly = {n = "Drowned Light", h = 100, hp = 30, sp = 74, r = 17, d = 9, kind = 4, fly = 1.0, po = 4, c = Color(.45, 1, .92)}, lampeater = {n = "Lamp-eater", h = 82, hp = 50, sp = 135, r = 22, d = 13, kind = 1, fly = 0, po = 6.5, c = Color(.3, .38, .4)}, wickless = {n = "Wickless", h = 126, hp = 70, sp = 100, r = 20, d = 15, kind = 0, fly = 0, po = 9, c = Color(.35, .42, .45)}, snuffer = {n = "The Snuffer", h = 262, hp = 4200, sp = 84, r = 50, d = 17, kind = 0, fly = 0, po = 60, c = Color(.4, .5, .55), boss = 1},
	listener = {n = "Listener", h = 128, hp = 85, sp = 120, r = 20, d = 14, kind = 0, fly = 0, po = 8, c = Color(.45, .45, .48)}, gazer = {n = "Gazer", h = 78, hp = 60, sp = 80, r = 21, d = 10, kind = 4, fly = 1.0, po = 6, c = Color(.5, .5, .55), air = 1}, goat = {n = "Bell Goat", h = 118, hp = 150, sp = 96, r = 27, d = 20, kind = 1, fly = 0, po = 12, c = Color(.35, .35, .38)}, metronome = {n = "Metronome", h = 150, hp = 130, sp = 0, r = 22, d = 13, kind = 2, fly = 0, po = 10, c = Color(.4, .4, .42)},
	imp = {n = "Ink Imp", h = 82, hp = 46, sp = 130, r = 17, d = 10, kind = 0, fly = 0, po = 5, c = Color(.15, .13, .16)}, bat = {n = "Ink Bat", h = 62, hp = 28, sp = 170, r = 18, d = 9, kind = 3, fly = 0, po = 3.5, c = Color(.15, .13, .16), air = 1}, moth = {n = "Wick Moth", h = 80, hp = 44, sp = 120, r = 20, d = 9, kind = 3, fly = 0, po = 5, c = Color(.6, .5, .4), air = 1}, wasp = {n = "Lantern Wasp", h = 70, hp = 52, sp = 150, r = 19, d = 12, kind = 3, fly = 0, po = 5.5, c = Color(.8, .55, .25), air = 1}, spider = {n = "Chain Spider", h = 84, hp = 90, sp = 90, r = 25, d = 13, kind = 1, fly = 0, po = 8, c = Color(.3, .3, .33)},
	draft = {n = "The First Draft", h = 250, hp = 3300, sp = 105, r = 44, d = 15, kind = 0, fly = 0, po = 50, c = Color(.2, .18, .2), boss = 1}, choir = {n = "The Choir", h = 265, hp = 4300, sp = 70, r = 52, d = 15, kind = 2, fly = .35, po = 60, c = Color(.6, .6, .62), boss = 1}, chandelier = {n = "The Chandelier", h = 250, hp = 3000, sp = 150, r = 62, d = 15, kind = 4, fly = 0, po = 55, c = Color(.8, .6, .3), boss = 1, air = 1}, isaude = {n = "Isaude", h = 158, hp = 6200, sp = 150, r = 24, d = 17, kind = -1, fly = 0, po = 60, c = Color(.9, .75, .6), boss = 1, dir = "hero"},
	# m: whose body it borrows. ai: whose brain. tint and glow make it its own. weak: small fry, comes in crowds
	mite = {n = "Lamp Louse", m = "spider", h = 34, hp = 16, sp = 175, r = 13, d = 6, kind = 1, fly = 0, po = 2, c = Color(.4, .8, .75), tint = Color(.7, 1.1, 1.05), glow = .25, weak = 1},
	comet = {n = "Comet Mite", m = "spider", ai = "mite", h = 38, hp = 20, sp = 200, r = 13, d = 7, kind = 1, fly = 0, po = 2, c = Color(.4, .6, 1), tint = Color(.7, .9, 2.4), glow = 1.1, weak = 1, lamp = 1},
	voidjelly = {n = "Hollow Light", m = "jelly", ai = "jelly", h = 118, hp = 44, sp = 80, r = 18, d = 11, kind = 4, fly = 1.0, po = 5, c = Color(.7, .45, 1), tint = Color(1.5, .5, 1.5)},
	starmoth = {n = "Star Moth", m = "moth", ai = "starmoth", h = 86, hp = 52, sp = 130, r = 20, d = 10, kind = 3, fly = .9, po = 5, c = Color(.6, .7, 1), tint = Color(.75, .85, 1.7), glow = .5},
	pull = {n = "Gravity Eye", m = "gazer", h = 112, hp = 150, sp = 62, r = 27, d = 12, kind = 4, fly = 1.0, po = 11, c = Color(.6, .35, 1), tint = Color(.9, .6, 1.8), glow = .35, lamp = 1},
	sentry = {n = "Star Clock", m = "metronome", ai = "metronome", h = 160, hp = 150, sp = 0, r = 23, d = 14, kind = 2, fly = 0, po = 11, c = Color(1, .8, .45), tint = Color(1.5, 1.15, .7), glow = .2},
	stray = {n = "Stray", m = "cat", h = 46, hp = 26, sp = 190, r = 15, d = 8, kind = 1, fly = 0, po = 3, c = Color(.2, .2, .24), tint = Color(1.3, 1.2, 1.15), weak = 1},
	walker = {n = "Night Walker", m = "wickless", ai = "wickless", h = 130, hp = 80, sp = 105, r = 20, d = 15, kind = 0, fly = 0, po = 9, c = Color(.3, .32, .4), tint = Color(.62, .68, .95)},
	runner = {n = "Hood", m = "listener", ai = "listener", h = 124, hp = 88, sp = 150, r = 20, d = 14, kind = 0, fly = 0, po = 8, c = Color(.5, .4, .3), tint = Color(1.2, .85, .6)},
	buzz = {n = "Streetlight Wasp", m = "wasp", ai = "starmoth", h = 74, hp = 58, sp = 160, r = 19, d = 11, kind = 3, fly = .8, po = 5, c = Color(1, .7, .3), glow = .4, lamp = 1},
	ant = {n = "Furnace Ant", h = 74, hp = 66, sp = 125, r = 22, d = 11, kind = 1, fly = 0, po = 6, c = Color(1, .4, .12), tint = Color(1.5, .7, .45), glow = .45},
	spark = {n = "Spark Louse", m = "spider", ai = "mite", h = 36, hp = 18, sp = 190, r = 13, d = 7, kind = 1, fly = 0, po = 2, c = Color(1, .5, .15), tint = Color(2.2, .7, .25), glow = 1.3, weak = 1, burst = 1},
	cinder = {n = "Cinder Knight", m = "knight", ai = "knight", h = 138, hp = 120, sp = 100, r = 21, d = 16, kind = -1, fly = 0, po = 10, c = Color(1, .4, .15), arm = "blade", tint = Color(1.5, .62, .42), glow = .35, hot = 1},
	ram = {n = "Bellows Ram", m = "goat", ai = "goat", h = 128, hp = 190, sp = 104, r = 29, d = 21, kind = 1, fly = 0, po = 14, c = Color(1, .45, .2), tint = Color(1.6, .75, .5), glow = .3},
	orrery = {n = "The Orrery", h = 290, hp = 4600, sp = 88, r = 54, d = 16, kind = 2, fly = .4, po = 62, c = Color(1, .8, .45), boss = 1, lamp = 1}, cat = {n = "The Landlord", h = 205, hp = 4400, sp = 190, r = 50, d = 16, kind = 1, fly = 0, po = 58, c = Color(.15, .15, .2), boss = 1}, bob = {n = "The Iron Mouth", h = 330, hp = 4600, sp = 66, r = 72, d = 16, kind = 0, fly = .25, po = 70, c = Color(.6, .35, .2), boss = 1, lamp = 1}}
const ELITE := {Swift = Color(.4, .8, 1), Shielded = Color(.8, .85, .95), Volatile = Color(1, .45, .2), Many = Color(.75, .4, 1)}
var G: Node3D; var prey: Hero; var k := ""; var D := {}; var mesh: MeshInstance3D; var hall := 0; var hp := 1.0; var mhp := 1.0; var r := .3; var big := false
var vel := Vector3.ZERO; var kick := Vector3.ZERO; var face := Vector3.BACK; var yaw := 0.0; var born := .9; var dead := false; var stun := 0.0; var lift := 0.0; var poise := 0.0; var cracked := 0.0; var burn_t := 0.0; var burn_k := 0.0; var stuck := 0; var cd := 1.0; var state := "go"; var st := 0.0; var fn: Callable; var after := 0.0; var lunge := {}; var hop := {}; var ph := 0.0; var g := 0.0; var bend := 0.0; var arms := 0.0; var fl := 0.0; var y := 0.0; var T := 0.0; var warns: Array = []; var moves: Array = []; var low := false; var ap: AnimationPlayer; var swing := []; var step := 0.0; var frozen := false; var base := 0.0; var chill := 0; var chill_t := 0.0; var frozen_t := 0.0; var bleed_t := 0.0; var venom_t := 0.0; var shield := 0; var affix := ""; var vy := 0.0; var tall := 1.0; var fast := 1.0; var floor_ := false

func setup(kind: String, game: Node3D, p: Vector3, h: int, hard := 1.0) -> Foe:
	k = kind; G = game; D = K[k]; hall = h; big = D.has("boss"); tall = D.h * U; mhp = D.hp * hard; hp = mhp; poise = D.po; r = D.r * U; position = p; cd = randf_range(.5, 1.7); ph = randf() * TAU; T = ph; born = .9 if not big else .1
	var o: Node3D = load("res://%s/%s.glb" % [D.get("dir", "foe"), D.get("m", k)]).instantiate(); add_child(o); mesh = Hero.all_meshes(o)[0]; mesh.lod_bias = .3; var b := mesh.get_aabb(); var s: float = D.h * U / b.size.y * (1.0 if D.kind != 1 else 1.05)
	o.scale = Vector3.ONE * s; o.position.y = -b.position.y * s; mesh.extra_cull_margin = 3
	if D.kind < 0: o.scale = Vector3.ONE * D.h * U; o.position.y = 0; b = AABB(Vector3.ZERO, Vector3.ONE); ap = Hero.own_player(o); rig(o)
	var jel: bool = D.get("m", k) == "jelly"; var m := Hero.toon(D.get("m", k), D.get("dir", "foe")); m.shader = load("res://sh/foe.gdshader"); var ink := ShaderMaterial.new(); ink.shader = load("res://sh/foeink.gdshader"); if jel: m.shader = load("res://sh/ghost.gdshader"); m.set_shader_parameter("bends", true); mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; if not G.touch: var l := OmniLight3D.new(); l.light_color = D.c; l.light_energy = 1.1; l.omni_range = 3.6; l.position.y = 1.4; add_child(l)
	for q in [m, ink]: q.set_shader_parameter("kind", float(D.kind)); q.set_shader_parameter("low", b.position.y); q.set_shader_parameter("tall", b.size.y)
	if D.has("tint"): var c: Color = D.tint; m.set_shader_parameter("tint", Vector3(c.r, c.g, c.b))
	m.set_shader_parameter("burn", D.c.lightened(.2)); if D.has("glow"): m.set_shader_parameter("glow", float(D.glow))
	if D.has("lamp") and (big or not G.touch): var l := OmniLight3D.new(); l.light_color = D.c; l.light_energy = 3.0 if big else 1.0; l.omni_range = 9.0 if big else 3.2; l.position.y = tall * .6; add_child(l)
	if not jel: m.next_pass = ink
	if G.side: ink.set_shader_parameter("w", .0021)
	mesh.material_override = m; mesh.set_instance_shader_parameter("gone", 1.0); base = 0.0 if G.side else float(D.fly); y = base; face = G.hero.flat(G.hero.position - p); yaw = atan2(face.x, face.z); return self
func rig(o: Node3D) -> void: # a rusty blade or halberd in the hand
	for a in ["idle", "walk", "run"]: ap.get_animation(a).loop_mode = Animation.LOOP_LINEAR
	ap.play("idle"); var s: Skeleton3D = o.find_children("*", "Skeleton3D", true, false)[0]; var h := BoneAttachment3D.new(); h.bone_name = "weapon"; s.add_child(h); var p: Node3D = load("res://prop/%s.glb" % D.arm).instantiate(); h.add_child(p); var m := StandardMaterial3D.new(); m.albedo_color = Color(.3, .19, .12); m.metallic = .55; m.roughness = .5; for i in Hero.all_meshes(p): i.material_override = m
func elite() -> void: # one in ten or so: stronger, marked, worth more
	affix = ELITE.keys().pick_random(); mhp *= 1.9; hp = mhp; poise *= 1.4; scale = Vector3.ONE * 1.18; r *= 1.12; if affix == "Swift": fast = 1.45
	if affix == "Shielded": shield = 4
	var l := OmniLight3D.new(); l.light_color = ELITE[affix]; l.light_energy = 2.2; l.omni_range = 3.4; l.position.y = 1.2; add_child(l); var t := Label3D.new(); t.text = affix + " " + str(D.n); t.font = Fx.font; t.font_size = 44; t.outline_size = 14; t.pixel_size = .0052; t.billboard = BaseMaterial3D.BILLBOARD_ENABLED; t.modulate = ELITE[affix]; t.position.y = tall + .35; t.no_depth_test = true; add_child(t)
func live() -> bool: return not dead and born <= 0
func calm() -> bool: return stun > 0 or frozen_t > 0 or lift > 0 or cracked > 0 or G.freeze_t > 0

func wind(t: float, f: Callable, rest: float) -> void: t /= 1.0 if warns else fast; state = "wind"; st = t; fn = f; after = rest; vel = Vector3.ZERO; swing = []
func circle(p: Vector3, rad: float, t: float, f: Callable, col := Color(1, .23, .16)) -> void: warns.append({n = Fx.warn(p, Vector3.ZERO, 0, rad * U, col), t = 0.0, m = t, f = f, free = true})
func strip(d: Vector3, len: float, w: float, t: float, f := Callable()) -> void: warns.append({n = Fx.warn(position, d, len * U, w * U), t = 0.0, m = t, f = f, free = false})
func drop_warns(all := false) -> void: for q in warns.duplicate(): if all or not q.free: q.n.queue_free(); warns.erase(q)
func dash(d: Vector3, v: float, t: float, dm: float) -> void: lunge = {d = d, v = v * U, t = t, dm = dm, hit = false}; Fx.sound("dash", position)
func go(to: Vector3, sp: float, side := 0.0) -> void:
	var d := (to - position); if not (G.side and D.has("air")): d.y = 0
	if G.side: d.z = 0
	vel = vel.lerp(d.normalized().rotated(Vector3.BACK if G.side else Vector3.UP, side if not G.side or D.has("air") else 0.0) * sp * U * G.foe_v * fast, .14)

func tick(dt: float) -> void:
	T += dt; for q in warns.duplicate():
		if G.freeze_t > 0: break
		q.t += dt; q.n.set_instance_shader_parameter("p", q.t / q.m)
		if q.t >= q.m: q.n.queue_free(); warns.erase(q); if q.f.is_valid(): q.f.call()
	fl = maxf(0, fl - dt * 7); mesh.set_instance_shader_parameter("flash", Color(1, 1, 1, fl))
	if born > 0: born -= dt; mesh.set_instance_shader_parameter("gone", clampf(born / .8, 0, 1)); return
	if burn_t > 0: burn_t -= dt; burn_k += dt; if burn_k > .33: burn_k = 0; G.hit(self, 3.0, {dot = 1, po = 0}); Fx.sparks(position + Vector3(0, D.h * U * .5, 0), 5, Color(1, .45, .12), 2.5, .16, Vector3.UP, 2)
	if bleed_t > 0 or venom_t > 0:
		bleed_t -= dt; venom_t -= dt; burn_k += dt; if burn_k > .4: burn_k = 0; if bleed_t > 0: G.hit(self, 2.0 + 3.0 * minf(4, vel.length()), {dot = 1, po = 0}); Fx.sparks(position + Vector3(0, tall * .4, 0), 3, Color(.8, .08, .08), 2, .12)
		if venom_t > 0 and burn_k == 0: G.hit(self, mhp * (.004 if big else .03), {dot = 1, po = 0}); Fx.sparks(position + Vector3(0, tall * .6, 0), 3, Color(.4, .9, .3), 2, .12, Vector3.UP, 2)
	if chill_t > 0: chill_t -= dt; if chill_t <= 0: chill = 0
	frozen_t = maxf(0, frozen_t - dt); if chill > 0 or frozen_t > 0: mesh.set_instance_shader_parameter("flash", Color(.55, .85, 1, maxf(fl, .5 if frozen_t > 0 else .08 * chill)))
	if dead: return
	if cracked > 0: cracked -= dt; if cracked <= 0: poise = D.po
	stun = maxf(0, stun - dt); lift = maxf(0, lift - dt); var H: Hero = G.hero; var to: Vector3 = H.position; var d := to.distance_to(position)
	if hop:
		hop.t += dt; var q := minf(1, hop.t / hop.m); position = hop.a.lerp(hop.b, q); y = sin(q * PI) * hop.h * U; if q >= 1: var f: Callable = hop.f; hop = {}; y = base; f.call()
	elif calm():
		vel *= .8; lunge = {}; if state == "wind" and G.freeze_t <= 0: state = "go"; drop_warns()
	else:
		cd -= dt * fast
		if state == "wind":
			st -= dt; if st <= 0: state = "rest"; st = after; fn.call()
		elif lunge: pass
		elif state == "rest":
			st -= dt; vel *= .85; if st <= 0: state = "go"
		else:
			if not big and cd <= 0 and G.striking() >= G.turns: cd = randf_range(.15, .45) # they take turns
			if G.side: face = H.flat(to - position) if absf(to.x - position.x) > .3 else face
			elif d > .1: var a := lerp_angle(atan2(face.x, face.z), atan2(to.x - position.x, to.z - position.z), minf(1, dt * 9)); face = Vector3(sin(a), 0, cos(a))
			if H.hidden_t > 0: vel *= .9
			else: call(D.get("ai", k), to, d, dt)
	var v := vel + kick; if chill > 0: v *= .55
	if lunge: lunge.t -= dt; v += lunge.d * lunge.v; if lunge.t <= 0: lunge = {}
	if G.side:
		if G.freeze_t <= 0 and hop.is_empty(): sideways(v, dt)
		kick *= exp(-3.1 * dt); if not dead: touch(G.gap(self, to)); pose(dt)
		return
	if G.freeze_t <= 0: position += v * dt
	kick *= exp(-3.1 * dt); if hop.is_empty(): var p0 := position; position = G.realm.fit(position, r, hall); var out := p0 - position; out.y = 0 # thrown against the rail
	if hop.is_empty() and kick.length() > 4 and not big: var edge := Vector2(position.x - G.realm.halls[hall].c.x, position.z - G.realm.halls[hall].c.z); if edge.length() > G.realm.halls[hall].r - r + .1 and kick.normalized().dot(Vector3(edge.x, 0, edge.y).normalized()) > .3: var pw := kick.length(); kick = -kick * .35; Fx.text(position + Vector3(0, 2, 0), "Slam", Color(.79, .7, 1), 36); G.shake(.2); Fx.sound("slam", position); G.hit(self, 10 + pw * 2.6, {po = 2.4, kn = 0})
	if dead: return
	touch(d); pose(dt)
func sideways(v: Vector3, dt: float) -> void: # seen from the side there is weight
	if not D.has("air") or calm(): vy = maxf(-16, vy - 34 * dt) if lift <= 0 else 0.0; v.y = vy + kick.y
	var p0 := position; position = G.realm.step(position, Vector3(v.x, v.y, 0) * dt, r, tall, hall); floor_ = position.y - p0.y > v.y * dt + .0001 and v.y < 0; if floor_: vy = -1
	if D.has("air") and not calm(): vy = 0
func touch(d: float) -> void:
	if lunge and not lunge.hit: G.each(func(): if lunge and G.hero.position.distance_to(position) < r + .42: lunge.hit = true; G.hero.hurt(lunge.dm, position))
	if (big or G.side) and not (lunge and lunge.hit) and d < r + (.15 if big else .0) and hop.is_empty() and born <= 0 and not calm(): G.hero.hurt(8 if big else 5, position)
func pose(dt: float) -> void:
	var sp := vel.length() + (4.0 if lunge else 0.0); var stop: bool = G.freeze_t > 0 or frozen; if not stop: ph += dt * (3.0 + sp * 3.2)
	g = lerpf(g, clampf(sp / 1.6, 0, 1.3), .15); var wb := .0; if state == "wind" and warns: wb = -.35
	bend = lerpf(bend, wb if state == "wind" else (.45 if lunge else (.25 if stun > 0 else .08 * sin(T * 2))), .2); arms = lerpf(arms, 1.0 if state == "wind" or lunge else (.8 if k == "wickless" else 0.0), .15)
	if y < .3 and sp > .5 and not G.side: step += dt * sp; if step > 1.1: step = 0; G.realm.ripple(position, .8 if not big else 1.8)
	yaw = lerp_angle(yaw, atan2(face.x, face.z), 1 - exp(-dt * 12)); rotation = Vector3(0, yaw, 0)
	var up: float = y + (.8 + sin(T * 2) * .15) * minf(1, lift * 3) if lift > 0 else y; if D.fly and lift <= 0: up += sin(T * 2.6) * .16
	if G.side and D.has("air"): up += sin(T * 2.6) * .12
	if ap: body(sp, stop, up); return
	mesh.get_parent().position.y = -mesh.get_aabb().position.y * mesh.get_parent().scale.y + up if mesh.get_parent() != self else 0.0
	mesh.rotation.z = sin(T * 3) * .25 if lift > 0 else (sin(T * 40) * .06 if cracked > 0 else 0.0)
	mesh.set_instance_shader_parameter("gait", Vector4(ph, g, bend, 0)); mesh.set_instance_shader_parameter("reach", Vector2(arms, 0.0 if stop else T * 14))

# the knights: the blow creeps up while the floor warns, and lands when the warning ends
func body(sp: float, stop: bool, up: float) -> void:
	var o := ap.get_parent() as Node3D; o.position.y = up; o.rotation.z = sin(T * 3) * .25 if lift > 0 else (sin(T * 40) * .05 if cracked > 0 else 0.0); ap.speed_scale = 0.0 if stop else 1.0; if stop: return
	if state == "wind" and swing: var x: float = 1 - clampf(st / swing[1], 0, 1); if ap.current_animation != swing[0]: ap.play(swing[0], .12)
	if state == "wind" and swing: var x: float = 1 - clampf(st / swing[1], 0, 1); ap.speed_scale = swing[2] / swing[1] * (.35 + 2.6 * x * x * x)
	elif stun > 0 or cracked > 0:
		if ap.current_animation != "hit": ap.play("hit", .08, .6)
	elif ap.current_animation in ["", "idle", "walk", "run", "hit"]: var a := "idle" if sp < .35 else ("walk" if sp < 1.9 else "run"); if ap.current_animation != a: ap.play(a, .2, 1.0 if a == "idle" else clampf(sp / (1.2 if a == "walk" else 3.4), .6, 1.6))
func blow(a: String, at_t: float, t: float, f: Callable, rest: float) -> void: wind(t, f, rest); swing = [a, t, at_t]; ap.stop()
func knight(to: Vector3, d: float, _dt: float) -> void:
	if d < 2.4 and cd <= 0: cd = randf_range(1.6, 2.5); Fx.sound("growl", position, -6); cut_("atk0", .58, 1 + randi() % 3)
	elif d > 3.6 and d < 7 and cd <= 0 and randf() < .5: cd = randf_range(2.4, 3.4); var p: Vector3 = G.realm.fit(to + G.hero.vel * .4, r, hall); Fx.sound("growl", position, -4); circle(p, 95, .85, func(): pass); blow("atk2" if ap.has_animation("atk2") else "atk0", .16, .85, func(): Fx.sound("heavy", position), .8); G.later(.45, func(): if is_instance_valid(self) and not dead and not calm(): hop = {a = position, b = p, t = 0.0, m = .4, h = 130, f = func(): G.boom(p, 95, D.d * 1.1, Color(1, .6, .35), 0); G.realm.wave(p, Color(.5, .9, .85), .8)})
	else: go(to, D.sp * (1.35 if d > 5 else 1.0), .9 if d < 2.6 else 0.0)
func cut_(a: String, t: float, n: int) -> void:
	var q := face; strip(q, 150, 46, t); blow(a, .1, t, func():
		Fx.slash(position, q, 2.5, 2.3, Color(1, .72, .45), a == "atk1", .3); Fx.sound("swing", position); kick += q * 1.6; G.cut(position, q, 150 * U, 46 * U + .25, D.d, position)
		if n > 1: again("atk1" if a == "atk0" else "atk0", .4, n - 1), .8)
func again(a: String, t: float, n := 1) -> void: face = G.hero.flat(G.hero.position - position); cut_(a, t, n)
func halberd(to: Vector3, d: float, _dt: float) -> void:
	if d < 3.6 and cd <= 0:
		cd = randf_range(2.2, 3.2); Fx.sound("growl", position, -6)
		if d < 2.0 or randf() < .35: circle(position, 178, .85, func(): pass, Color(1, .23, .16)); warns.back().free = false; blow("atk2", .18, .85, func(): Fx.slash(position, face, 3.0, 6.0, Color(1, .72, .45), false, .05, .34); Fx.sound("heavy", position); G.realm.wave(position, Color(.5, .9, .85), .8); G.thump(position, 178 * U + .2, D.d * 1.2), 1.1)
		else: var q := face; strip(q, 260, 26, .7); blow("atk0", .1, .7, func(): Fx.thrust(position, q, 4.2, .4, Color(1, .72, .45)); Fx.sound("swing", position); kick += q * 2.4; G.cut(position, q, 260 * U, 26 * U + .25, D.d, position), .95)
	else: go(to, D.sp, 1.3 if d < 2.6 else 0.0)
# hangs in the air and throws three pale rays
func jelly(to: Vector3, d: float, _dt: float) -> void:
	if d < 6.5 and cd <= 0 and randf() < .45: cd = randf_range(2.4, 3.4); wind(.7, func(): Fx.sound("laser", position, -8, 1.3); var a0 := randf() * TAU; for i in 9: G.bolt(position + Vector3(0, 1.0, 0), Vector3.RIGHT.rotated(Vector3.UP, a0 + i * TAU / 9) * 4.6, D.d * .8, Color(.4, 1, .9), .24, 3.0, D.n), .6)
	elif d < 6.5 and cd <= 0:
		cd = randf_range(2.6, 4.0); var L := []; for a in [-.42, 0, .42]: var q := face.rotated(Vector3.UP, a); L.append(q); strip(q, 460, 13, .95); warns.back().n.set_instance_shader_parameter("col", Color(.35, 1, .9))
		wind(.95, func():
			Fx.sound("laser", position, -6); for q in L: Fx.beam(position + Vector3(0, .5, 0), position + q * 460 * U + Vector3(0, .5, 0), .2, Color(.4, 1, .9), .3); G.cut(position, q, 460 * U, 13 * U + .2, D.d, position), .7)
	elif d < 3.2: go(position * 2 - to, D.sp * 1.2, .5)
	else: go(to, D.sp, sin(T * .7 + ph) * 1.2)
func lampeater(to: Vector3, d: float, _dt: float) -> void:
	var L: Dictionary = {}; var b := d * .8; for l in G.realm.halls[hall].lamps: if l.on and l.p.distance_to(position) < b: b = l.p.distance_to(position); L = l
	if L and d > 3.4:
		go(L.p, D.sp); if b < 1.15: G.realm.set_lamp(L, false); Fx.text(L.p + Vector3(0, 2, 0), "Swallowed", Color(.6, .62, .75), 34); Fx.sound("growl", position)
		return
	if d > 3.6 and d < 8 and cd <= 0 and randf() < .4: cd = 2.6; wind(.5, func(): Fx.sound("shot", position); for a in [-.25, 0, .25]: G.bolt(position + Vector3(0, .9, 0) + face * .6, face.rotated(Vector3.UP, a) * 7, D.d * .7, Color(1, .75, .35), .26, 2.0, D.n), .7)
	elif d < 4.4 and cd <= 0: var a := face; strip(a, 300, 24, .55); cd = 2.5; Fx.sound("growl", position); wind(.55, func(): dash(a, 660, .42, D.d), 1.0)
	else: go(to, D.sp * (.4 if d < 3 else 1.0), 1.3 if d < 3.6 else 0.0)
func wickless(to: Vector3, d: float, _dt: float) -> void:
	# it only walks in the dark: your light and the lamps hold it still, but not its arms
	frozen = G.lit(position) and d > 1.6
	if d < 2.7 and cd <= 0: frozen = false; var a := face; strip(a, 215, 32, .62, func(): G.cut(position, a, 215 * U, 32 * U + .3, D.d, position)); cd = 2.7; Fx.sound("growl", position); wind(.62, func(): Fx.thrust(position, a, 3.4, .4, Color(.45, .85, .85)), 1.1)
	elif d < 8 and cd <= 0 and randf() < .5: cd = 3.4; frozen = false; wind(.5, func(): for i in 3: G.later(i * .28, func(): if is_instance_valid(self) and not dead: var q: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .3, .1, hall); circle(q, 60, .6, func(): G.boom(q, 60, D.d * .8, Color(.4, .85, .8), i); Fx.shards(q, 8, Color(.2, .4, .4), 6))), .8)
	elif frozen: vel *= .8
	else: go(to, D.sp * 1.3)

# it has no eyes. it jumps at the place where it heard you, and lands where you were
func listener(to: Vector3, d: float, _dt: float) -> void:
	if d < 2.3 and cd <= 0: cd = randf_range(1.5, 2.4); claw(2)
	elif d < 8 and cd <= 0 and hop.is_empty(): cd = randf_range(2.2, 3.4); Fx.sound("growl", position); pounce(2 if randf() < .4 else 1)
	else: go(to, D.sp, .8 if d < 3 else sin(T + ph) * .5)
func claw(n: int) -> void:
	var q: Vector3 = G.hero.flat(G.hero.position - position); face = q; strip(q, 140, 40, .45); wind(.45, func():
		Fx.slash(position, q, 2.3, 2.2, Color(1, .5, .4), n % 2 == 0, .4); Fx.sound("swing", position); kick += q * 2; G.cut(position, q, 140 * U, 40 * U + .2, D.d, position)
		if n > 1: claw(n - 1), .6)
func pounce(n: int) -> void:
	if dead or calm(): return
	var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .3, r, hall); circle(p, 85, .8, func(): pass); wind(.42, func(): hop = {a = position, b = p, t = 0.0, m = .38, h = 150, f = func(): G.boom(p, 85, D.d, Color(1, .5, .4), 0); state = "rest"; st = .7; if n > 1: G.later(.2, pounce.bind(n - 1))}, .1)
# an eye that keeps its distance and fills the air
func gazer(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 10:
		cd = randf_range(2.6, 3.8); var kind_ := randi() % 3; Fx.sound("tick", position); var up := Vector3(0, .5 if G.side else 1.0, 0); var ax := Vector3.BACK if G.side else Vector3.UP
		wind(.6, func():
			var dir: Vector3 = (G.hero.position + Vector3(0, 1, 0) - position - up); if not G.side: dir.y = 0
			dir.z = 0.0 if G.side else dir.z; dir = dir.normalized()
			match kind_:
				0: for a in [-.4, -.2, 0, .2, .4]: G.bolt(position + up, dir.rotated(ax, a) * 5.5, D.d, Color(1, .45, .3), .25, 4, D.n)
				1: for i in 12: G.later(i * .07, func(): if is_instance_valid(self) and not dead: G.bolt(position + up, dir.rotated(ax, i * .52) * 4.2, D.d, Color(1, .55, .3), .22, 4, D.n))
				2: for i in 4: G.later(i * .16, func(): if is_instance_valid(self) and not dead: G.bolt(position + up, (G.hero.position + Vector3(0, 1.0, 0) - position - up).normalized() * 8, D.d, Color(1, .35, .25), .2, 3, D.n))
			Fx.sound("shot", position, -4), .9)
	elif d < 4: go(position * 2 - to, D.sp * 1.3, .6)
	else: go(to + (Vector3(0, 2.6, 0) if G.side else Vector3.ZERO), D.sp, sin(T * .6 + ph) * 1.3)
# runs straight. if it meets the wall it has to shake its head
func goat(to: Vector3, d: float, _dt: float) -> void:
	if d < 2.0 and cd <= 0: cd = 1.8; circle(position, 130, .6, func(): pass); warns.back().free = false; wind(.6, func(): Fx.sound("bell", position, -6, 1.4); G.shout(position, 6.0, 4.5, D.d * .7), .8)
	elif d < 10 and cd <= 0: cd = randf_range(2.8, 3.8); var a: Vector3 = G.hero.flat(to + G.hero.vel * .25 - position); face = a; strip(a, 620, 34, .75); Fx.sound("growl", position, 0, .7); wind(.75, func(): dash(a, 900, .68, D.d), 1.1)
	else: go(to, D.sp, 1.2 if d < 4 else 0.0)
# keeps time: every beat a ring runs out. step through it
func metronome(_to: Vector3, d: float, _dt: float) -> void:
	vel = Vector3.ZERO; if cd <= 0: cd = 2.1; if d < 13: wind(.35, func(): Fx.sound("tick", position, 4, .6); G.shout(position, 5.5, 9.0, D.d), .1)

# small fry: runs at you from the side, jumps, dies fast. there are always more
func mite(to: Vector3, d: float, _dt: float) -> void:
	if d < 3.2 and cd <= 0: cd = randf_range(1.4, 2.6); var a: Vector3 = G.hero.flat(to + G.hero.vel * .2 - position); face = a; wind(.34, func(): Fx.sound("growl", position, -14, 1.8); dash(a, 640, .36, D.d), .5)
	else: go(to, D.sp, .9 * sin(T * 1.3 + ph) if d > 2.5 else 1.3)
# flutters round you and lets burning dust fall
func starmoth(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 10 and randf() < .5: cd = randf_range(2.4, 3.4); var a: Vector3 = G.hero.flat(to + G.hero.vel * .2 - position); face = a; strip(a, 520, 24, .6); wind(.6, func(): dash(a, 880, .55, D.d), .6)
	elif cd <= 0 and d < 10: cd = randf_range(2.4, 3.6); wind(.45, func(): Fx.sound("shot", position, -6, 1.3); for i in 7: G.bolt(position + Vector3(0, .9, 0), face.rotated(Vector3.UP, (i - 3) * .3) * (5.0 + absf(i - 3)), D.d * .8, D.c, .22, 3.0, D.n), .5)
	else: go(to, D.sp, 1.5 if d < 5 else .5 * sin(T + ph))
# an eye that pulls the room towards itself, then shuts
func pull(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 11:
		cd = randf_range(4.2, 5.4); circle(position, 210, 1.7, func(): pass, D.c); warns.back().free = false; Fx.sound("power", position, -5, .6)
		for i in 16: G.later(i * .1, func(): if is_instance_valid(self) and not dead and not calm(): G.drag(position, 1.15, 12); Fx.sparks(position + Vector3(randf_range(-3, 3), 1, randf_range(-3, 3)), 2, D.c, 2, .14))
		wind(1.7, func(): G.boom(position, 215, D.d * 1.6, D.c, 0); G.shake(.3); G.realm.wave(position, D.c, 1.4), 1.3)
	elif d < 4: go(position * 2 - to, D.sp * 1.2, .5)
	else: go(to, D.sp, sin(T * .6 + ph))
# pounces low and quick, and never stands still
func stray(to: Vector3, d: float, _dt: float) -> void:
	if d < 5 and cd <= 0 and hop.is_empty(): cd = randf_range(1.6, 2.8); var p: Vector3 = G.realm.fit(to + G.hero.vel * .25, r, hall); face = G.hero.flat(p - position); wind(.3, func(): Fx.sound("growl", position, -10, 1.9); hop = {a = position, b = p, t = 0.0, m = .3, h = 70, f = func(): Fx.slash(position, face, 1.3, 2.4, Color(1, .8, .6)); G.thump(position, .95, D.d)}, .3)
	else: go(to, D.sp, 1.35 if d < 3.4 else .7 * sin(T * 1.7 + ph))
# spits fire in an arc. where it lands, the floor burns for a while
func ant(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 2.2: cd = randf_range(1.6, 2.4); var a := face; strip(a, 150, 36, .42); wind(.42, func(): Fx.slash(position, a, 2.0, 2.0, D.c); Fx.sound("swing", position); G.cut(position, a, 150 * U, 36 * U + .2, D.d, position), .5)
	elif cd <= 0 and d < 11: cd = randf_range(2.8, 4.2); wind(.5, spit.bind(1), .5)
	else: go(to, D.sp * (.5 if d < 5 else 1.0), 1.2 * sin(T * .8 + ph) if d < 6 else 0.0)
func spit(n: int) -> void: Fx.sound("shot", position, -4, .8); for i in n: var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .5 + (Vector3(randf_range(-3, 3), 0, randf_range(-3, 3)) if i else Vector3.ZERO), .2, hall); lob(position + Vector3(0, tall * .7, 0), p, .8 + i * .07, D.d)
func lob(a: Vector3, p: Vector3, t: float, dm: float) -> void: # a burning lump on its way
	var n := Node3D.new(); n.add_child(Fx.flame(1.3)); G.add_child(n); var w := n.create_tween(); w.tween_method(func(q: float): n.position = a.lerp(p, q) + Vector3(0, sin(q * PI) * 3.4, 0), 0.0, 1.0, t); w.tween_callback(n.queue_free); var col: Color = D.c; var by: String = D.n
	var x := Fx.warn(p, Vector3.ZERO, 0, 1.05, col); x.create_tween().tween_method(func(v): x.set_instance_shader_parameter("p", v), 0.0, 1.0, t); G.later(t, func(): x.queue_free(); G.by = by; G.boom(p, 66, dm, col, 1); G.lava(p, 3.0, dm * .5, by))

# The Snuffer is not after you. It is after the light.
func snuffer(to: Vector3, _d: float, _dt: float) -> void:
	if not low and hp < mhp * .5: low = true; G.hud.toast("The Snuffer takes off its hat", "Everything comes faster now."); Fx.sound("bell", position); G.shake(.8); G.realm.wave(position, Color(.45, .85, .85), 2); for i in 3: G.spawn("jelly", hall)
	go(to, D.sp, .5); if cd > 0: return
	if moves.is_empty(): moves = ["hat", "drip", "walls", "hat", "inhale"]
	var m: String = moves.pop_front(); moves.append(m); var n := 4 if low else 3
	match m:
		"hat": cd = n * 1.15 + 1.1; leap(n)
		"drip": cd = 2.8; wind(.45, drip, .9)
		"walls": cd = n * 1.0 + 2; wind(.6, func(): for i in n: G.later(i * 1.05, func(): if not dead: G.wall(hall, i % 2 == 1)), 1.4)
		"inhale": cd = 5.4; inhale()
func drip() -> void: # wax falls in curling arms
	for i in 8:
		for j in range(1, 5):
			var a := ph + i * TAU / 8 + j * .25; var p := position + Vector3(cos(a), 0, sin(a)) * j * 130 * U
			if G.realm.fit(p, .1, hall).distance_to(p) < .6: G.later(j * .22, drop.bind(p, i))
func drop(p: Vector3, i: int) -> void: if not dead: circle(p, 52, .7, func(): G.boom(p, 52, D.d * .85, Color(1, .62, .3), i))
func leap(n: int) -> void:
	if dead: return
	var on: Array = G.realm.halls[hall].lamps.filter(func(l): return l.on); var L: Dictionary = on.pick_random() if n == 1 and on else {}
	var p: Vector3 = L.p + Vector3(0, 0, .4) if L else G.realm.fit(G.hero.position + G.hero.vel * .35, .4, hall); circle(p, 130, .95, func(): pass); wind(.5, jump.bind(p, n), .1)
func jump(p: Vector3, n: int) -> void: hop = {a = position, b = p, t = 0.0, m = .44, h = 380, f = land.bind(p, n)}; Fx.sound("dash", position)
func land(p: Vector3, n: int) -> void:
	G.boom(p, 135, D.d * 1.25, Color(.45, .8, .85), 0); G.shake(.6); G.realm.wave(p, Color(.4, .8, .8), 1.8); state = "rest"; st = 1.3 if n <= 1 else .35
	for l in G.realm.halls[hall].lamps: if l.p.distance_to(p) < 2.2: G.realm.set_lamp(l, false)
	if n > 1: G.later(.15, leap.bind(n - 1))
func inhale() -> void:
	# it draws in the light. Only one or two lamps stay: stand beside one
	var L: Array = G.realm.halls[hall].lamps.duplicate(); L.shuffle(); for i in L.size(): G.realm.set_lamp(L[i], i < (1 if low else 2)); L[i].lock = 3.4
	G.hud.toast("It draws in the light", "Stand beside a burning lamp."); Fx.sound("power", position); G.pull_t = 3.0; wind(3.0, gulp.bind(L), 1.6)
func gulp(L: Array) -> void:
	Fx.ring(position, 16, Color(.45, .85, .85), .6); Fx.sound("bell", position); G.shake(.7); G.realm.wave(position, Color(.4, .8, .8), 2.5)
	G.each(func(): if not L.any(func(l): return l.on and l.p.distance_to(G.hero.position) < 2.7): G.hero.inv = 0; G.hero.hurt(D.d * 2.2, position))
	G.later(.8, func(): for l in L: G.realm.set_lamp(l, true))

func die() -> void:
	dead = true; drop_warns(true); if affix == "Volatile": var p1 := position; var w1 := Fx.warn(p1, Vector3.ZERO, 0, 2.4, Color(1, .4, .2)); G.later(.7, func(): w1.queue_free(); G.boom(p1, 150, 18, Color(1, .5, .2), 0))
	if affix == "Many": for i in 2: G.later(.3 + i * .1, G.spawn.bind(k, hall, position + Vector3(i - .5, 0, 0)))
	if D.has("burst"): var p2 := position; var dm: float = D.d; var by: String = D.n; G.later(.35, func(): G.by = by; G.boom(p2, 85, dm, Color(1, .5, .15), 1))
	if D.has("hot"): G.lava(position, 2.5, 6, D.n)
	var h: float = D.h * U; Fx.scorch(position, .7 + r * 1.3, D.c); Fx.shards(position + Vector3(0, h * .5, 0), 90 if big else (8 if D.has("weak") else 20), D.c, 9 if big else 6.5, 1.6 if big else 1.0); Fx.sparks(position + Vector3(0, h * .5, 0), 60 if big else 16, Color(1, .6, .25), 7, .16); Fx.light(position + Vector3(0, 1, 0), Color(1, .7, .4), 6, 7, .35); Fx.sound("shatter", position); G.realm.wave(position, Color(1, .62, .3), 2.5 if big else .7)
	# it falls apart along a glowing cut
	var a := randf_range(-.6, .6); var hold := mesh.get_parent() as Node3D; for s in [1.0, -1.0]:
		var c := hold.duplicate() as Node3D; G.add_child(c); c.global_transform = hold.global_transform; var m: MeshInstance3D = Hero.all_meshes(c)[0]; m.material_override = mesh.material_override
		m.set_instance_shader_parameter("gait", Vector4(ph, g, bend, 0)); m.set_instance_shader_parameter("cut", Vector4(sin(a), cos(a), s, 1)); var side: Vector3 = global_basis.x * sin(a) * s + Vector3(0, .5 if s > 0 else -.1, 0) + (G.hero.face * .7); var t := c.create_tween().set_parallel(); t.tween_property(c, "global_position", c.global_position + side * h * .5, .6).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); t.tween_property(c, "rotation:x", c.rotation.x + s * .7, .6); t.tween_method(func(v): m.set_instance_shader_parameter("gone", v), 0.0, 1.0, .6).set_delay(.12); t.chain().tween_callback(c.queue_free)
	queue_free()
