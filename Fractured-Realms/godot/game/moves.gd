class_name Moves
# The movements belong to the weapon and are fitted to the body that uses it.
const OWNER := {kiln = "kilnmoves", blade = "lamplighter", cutters = "cutter", spear = "inkwright", maul = "leadsmith", bow = "watcher", staff = "kindler", needle = "seamstress", bell = "bellringer", prism = "lensgrinder", scythe = "inkwright", anchor = "leadsmith", rapier = "lamplighter", crossbow = "seamstress",
	pole = "inkwright", censer = "lamplighter", candles = "kindler", shards = "cutter", pavise = "lamplighter", owl = "lamplighter", shears = "leadsmith", whip = "lamplighter", clapper = "leadsmith", fork = "inkwright", brush = "inkwright", drafts = "bellringer", wheel = "leadsmith", telescope = "seamstress", blowpipe = "seamstress", greatpane = "leadsmith"}
static var made := {}
static func skel_of(n: Node) -> Skeleton3D: return n.find_children("*", "Skeleton3D", true, false)[0]
static func player_of(n: Node) -> AnimationPlayer: return n.find_children("*", "AnimationPlayer", true, false)[0]
static func bone_of(a: Animation, i: int) -> String: return str(a.track_get_path(i).get_concatenated_subnames())
# seen from the side a blow has to go up or down: from left to right it is a line
const UPRIGHT := {right = "over", left = "rise", hook = "rise", Sword_Regular_A = "Sword_Light_D", Sword_Regular_B = "Sword_UpperCut", Sword_Light_A = "Sword_Light_D", Sword_Light_B = "Sword_UpperCut", Sword_Heavy_A = "Sword_Heavy_D", Sword_Heavy_B = "Sword_UpperCut", Sword_Heavy_C = "Sword_Heavy_D", Sword_Regular_C = "Sword_Light_D", Sword_Light_C = "Sword_GroundPound", Sword_Dash = "Sword_Light_D"}
static func library(cls: String, weapon: String, own: Skeleton3D, root: Node, side := false) -> AnimationLibrary:
	var id := cls + weapon + str(side); if made.has(id): return made[id]
	var from: Node = load("res://hero/%s.glb" % OWNER[weapon]).instantiate(); var S := skel_of(from); var P := player_of(from); var L := AnimationLibrary.new()
	for n in P.get_animation_list():
		var a: Animation = P.get_animation(n).duplicate(true); if n in ["idle", "walk", "run", "sprint"]: a.loop_mode = Animation.LOOP_LINEAR
		var src: Animation = P.get_animation(n)
		for i in a.get_track_count():
			var b := bone_of(a, i); a.track_set_path(i, NodePath(str(root.get_path_to(own)) + ":" + b)); if a.track_get_type(i) != Animation.TYPE_POSITION_3D: continue
			var k := own.find_bone(b)
			for q in a.track_get_key_count(i):
				var v: Vector3 = src.track_get_key_value(i, q); var t := src.track_get_key_time(i, q)
				match b:
					"hips": v += own.get_bone_rest(k).origin - S.get_bone_rest(k).origin
					"weapon": v += reach(src, own, "r", t) - reach(src, S, "r", t)
					"weapon2": v += reach(src, own, "l", t) - reach(src, S, "l", t)
					_: v = own.get_bone_rest(k).origin
				a.track_set_key_value(i, q, v)
		L.add_animation(n, a)
	from.free(); var P2: Dictionary = {}; var Z: Array = PLAN.get(weapon, []).duplicate(true); if Z: P2 = Z.back()
	if side: for q in Z.slice(0, -1) + [P2.get("dash", []), P2.get("special", [])]: if q: q[0] = UPRIGHT.get(q[0], q[0])
	if weapon in ["kiln", "cutters"]: P2.pair = 1
	var I: Animation = L.get_animation("idle"); P2.hip = hip_of(I) # how high the body stands; the rest pose lies in the floor
	stand(own, root, I, weapon)
	var H: Array = Hero.W[weapon].get("tm", [[.12, .4, 0]]) # the blows themselves
	var put := func(n: String, a: Animation) -> void:
		if L.has_animation(n): L.remove_animation(n)
		L.add_animation(n, a)
	if side: put.call("hang", blow(own, root, ["hang"], {hip = P2.hip, up = 1}, .1, 6.0))
	if weapon == "bow": # nocked and drawn to the cheek, held as long as you like; then the hand flies back off the string
		put.call("draw", blow(own, root, ["draw", "m"], {hip = P2.hip, up = 1, bow = 1}, .6, 6.0)); put.call("shoot", blow(own, root, ["loose", "m"], {hip = P2.hip, up = 1, bow = 1}, .04, .22)); put.call("rain", blow(own, root, ["rain", "m"], {hip = P2.hip, up = 1, bow = 1}, .1, .5)); made[id] = L; return L
	if Hero.W[weapon].k == "gun": for i in Z.size() - 1: put.call("shoot" + ("" if i == 0 else str(i)), blow(own, root, Z[i], P2, .05, minf(.3, .8 / Hero.W[weapon].rate)))
	if Hero.W[weapon].k == "gun": made[id] = L; return L
	for i in Z.size() - 1: put.call("atk%d" % i, blow(own, root, Z[i], P2, H[i][0], H[i][1]))
	if Z: put.call("atk_dash", blow(own, root, P2.dash, P2, .06, .34)); put.call("atk_special", blow(own, root, P2.special, P2, .09, .34))
	made[id] = L; return L
# how a hero waits: the legs and the breath of the recorded movement, the arms made here so that they hang loosely and the weapon rests well
# [right hand from its shoulder, where the weapon points, where its upper side is, left hand from its shoulder], seen from the chest
const LOOSE := Vector3(.075, -.265, .035)
const STAND := {
	kiln = [Vector3(-.055, -.115, .165), Vector3(.2, .5, .85), Vector3(0, .85, -.5), Vector3(.05, -.06, .185)], cutters = [Vector3(-.09, -.21, .11), Vector3(-.35, .62, .7), Vector3(0, .7, -.7), Vector3(.09, -.21, .11)],
	blade = [Vector3(-.09, -.2, .13), Vector3(-.36, .9, .22), Vector3(.3, .1, -.9), LOOSE], rapier = [Vector3(-.09, -.19, .13), Vector3(-.62, .62, .48), Vector3(0, .6, -.7), Vector3(.12, -.15, -.02)],
	spear = [Vector3(-.03, -.16, .17), Vector3(-.38, .9, .2), Vector3(0, .2, -1), LOOSE], scythe = [Vector3(.02, -.24, .13), Vector3(.12, .97, .1), Vector3(1, -.1, .25), LOOSE],
	maul = [Vector3(.0, -.17, .17), Vector3(-.5, .68, -.5), Vector3(.5, .7, .4), LOOSE], anchor = [Vector3(.0, -.17, .17), Vector3(-.5, .68, -.5), Vector3(.5, .7, .4), LOOSE],
	staff = [Vector3(.0, -.12, .18), Vector3(-.4, .9, .15), Vector3(0, .2, -1), LOOSE], needle = [Vector3(-.09, -.23, .08), Vector3(-.42, -.6, .65), Vector3(0, .7, .7), Vector3(.05, -.17, .15)],
	bell = [Vector3(-.05, -.17, .17), Vector3(-.2, 0, 1), Vector3.UP, LOOSE], prism = [Vector3(-.07, -.13, .18), Vector3(-.25, .9, .35), Vector3(0, .3, -.9), Vector3(.06, -.18, .15)],
	bow = [LOOSE * Vector3(-1, 1, 1), Vector3(.5, -.1, .85), Vector3(-.25, .95, .1), Vector3(.09, -.2, .13)], crossbow = [Vector3(.0, -.2, .12), Vector3(.45, -.2, .85), Vector3.UP, LOOSE],
	pole = [Vector3(-.03, -.16, .17), Vector3(-.3, .93, .2), Vector3(0, .2, -1), LOOSE], censer = [Vector3(-.09, -.12, .15), Vector3(-.3, -.75, .5), Vector3(0, .7, .7), LOOSE], candles = [Vector3(-.05, -.12, .18), Vector3(-.12, .97, .2), Vector3(1, .1, 0), LOOSE], shards = [Vector3(-.09, -.21, .11), Vector3(-.35, .62, .7), Vector3(0, .7, -.7), LOOSE],
	pavise = [Vector3(.02, -.16, .19), Vector3(.05, .05, 1), Vector3.UP, LOOSE], owl = [Vector3(-.1, -.2, .1), Vector3(-.5, -.1, .85), Vector3.UP, LOOSE], shears = [Vector3(-.03, -.2, .15), Vector3(.45, .55, .7), Vector3(0, .7, -.7), LOOSE], whip = [Vector3(-.09, -.21, .1), Vector3(-.35, -.35, .85), Vector3(0, .9, .4), Vector3(.05, -.17, .15)],
	clapper = [Vector3(.0, -.17, .17), Vector3(-.5, .68, -.5), Vector3(.5, .7, .4), LOOSE], fork = [Vector3(-.03, -.16, .17), Vector3(-.3, .9, .3), Vector3(1, .1, .2), LOOSE], brush = [Vector3(-.03, -.16, .17), Vector3(-.38, .9, .2), Vector3(0, .2, -1), LOOSE], drafts = [Vector3(-.03, -.13, .18), Vector3(.1, 0, 1), Vector3.UP, Vector3(.0, -.12, .17)],
	wheel = [Vector3(.0, -.2, .13), Vector3(.35, .1, .9), Vector3.UP, LOOSE], telescope = [Vector3(.0, -.16, .13), Vector3(.35, .25, .85), Vector3.UP, LOOSE], blowpipe = [Vector3(.0, -.16, .17), Vector3(.35, .45, .8), Vector3.UP, LOOSE], greatpane = [Vector3(.0, -.18, .16), Vector3(-.5, .7, -.45), Vector3(.5, .7, .4), LOOSE]}
static func hip_of(I: Animation) -> Vector3: return I.position_track_interpolate(range(I.get_track_count()).filter(func(i): return bone_of(I, i) == "hips" and I.track_get_type(i) == Animation.TYPE_POSITION_3D)[0], 0)
static func stand(own: Skeleton3D, root: Node, a: Animation, weapon: String) -> void:
	var P: Array = STAND[weapon]; var path := str(root.get_path_to(own)) + ":"; var tr := {}; var body := {}
	for i in range(a.get_track_count() - 1, -1, -1): if bone_of(a, i) in ["arm_l", "fore_l", "hand_l", "arm_r", "fore_r", "hand_r", "weapon", "weapon2"]: a.remove_track(i)
	for i in a.get_track_count(): if bone_of(a, i) in ["hips", "chest"]: body[bone_of(a, i) + str(a.track_get_type(i))] = i
	for b in ["arm_l", "fore_l", "hand_l", "arm_r", "fore_r", "hand_r", "weapon", "weapon2"]: tr[b] = a.add_track(Animation.TYPE_ROTATION_3D); a.track_set_path(tr[b], NodePath(path + b))
	for b in ["weapon", "weapon2"]: tr[b + "+"] = a.add_track(Animation.TYPE_POSITION_3D); a.track_set_path(tr[b + "+"], NodePath(path + b))
	var at := func(b: String, t: float) -> Transform3D:
		var T := own.get_bone_rest(own.find_bone(b)); var r := b + str(Animation.TYPE_ROTATION_3D); var p := b + str(Animation.TYPE_POSITION_3D)
		if body.has(r): T.basis = Basis(a.rotation_track_interpolate(body[r], t))
		if body.has(p): T.origin = a.position_track_interpolate(body[p], t)
		return T
	var o := func(b: String) -> Vector3: return own.get_bone_rest(own.find_bone(b)).origin
	for f in 33:
		var u := f / 32.0; var t := a.length * u; var C: Transform3D = at.call("hips", t) * at.call("chest", t); var br := sin(u * TAU)
		for s in ["r", "l"]:
			var sg := -1.0 if s == "r" else 1.0; var S: Vector3 = o.call("arm_" + s); var goal: Vector3 = S + P[0 if s == "r" else 3] + Vector3(sg * .004, .007, .004) * br
			var r := arm(S, o.call("fore_" + s), o.call("hand_" + s), goal, Vector3(sg * .6, -.5, -.8))
			a.rotation_track_insert_key(tr["arm_" + s], t, r[0].get_rotation_quaternion()); a.rotation_track_insert_key(tr["fore_" + s], t, r[1].get_rotation_quaternion()); a.rotation_track_insert_key(tr["hand_" + s], t, Quaternion())
			var w := "weapon" if (s == "l") == (weapon == "bow") else "weapon2"; var m := Vector3(-1, 1, 1) if w == "weapon2" else Vector3.ONE
			var x: Vector3 = ((P[1] + Vector3(0, .025 * br, 0)) * m).normalized(); var y: Vector3 = P[2] * m; y = (y - x * x.dot(y)).normalized(); a.rotation_track_insert_key(tr[w], t, (C.basis * Basis(x, y, x.cross(y))).get_rotation_quaternion()); a.position_track_insert_key(tr[w + "+"], t, C * r[2])
# where a hand is at time t of a movement
static func reach(a: Animation, S: Skeleton3D, side: String, t: float) -> Vector3:
	var T := Transform3D()
	for b in ["hips", "chest", "arm_" + side, "fore_" + side, "hand_" + side]:
		var k := S.find_bone(b); var R := S.get_bone_rest(k)
		for i in a.get_track_count():
			if bone_of(a, i) != b: continue
			if a.track_get_type(i) == Animation.TYPE_ROTATION_3D: R.basis = Basis(a.rotation_track_interpolate(i, t))
			elif b == "hips" and a.track_get_type(i) == Animation.TYPE_POSITION_3D: R.origin = S.get_bone_rest(k).origin # the hips move alike in both
		T = T * R
	return T.origin

# ---------- blows, made here: the hands follow the weapon, the elbows and the shoulders follow the hands ----------
# a blow is a list of moments: [when, hand side to side, hand up, how far out, weapon side to side, weapon up, turn of the chest, lean, turn of the whole body, crouch, step]
# angles in degrees, 0 is straight ahead, + is to the hero's left. when: 0 begin, 1 wound up, 2 through, 3 followed, 4 back again
const IDLE := [0, -62, -52, .23, -20, -48, 0, 4, 0, 0, 0]
const BLOWS := {
	draw = [[1, -20, -22, .24, 10, -30, 20, 6, 0, .01, .5], [2, -12, 14, .31, 0, 0, 58, -2, 0, .03, .9], [3, -12, 14, .31, 0, 0, 58, -2, 0, .03, .9]],
	rain = [[1, -12, 40, .30, 0, 50, 54, -16, 0, .03, .8], [2, -12, 44, .31, 0, 56, 58, -20, 0, .03, .9], [3, -12, 38, .30, 0, 40, 54, -12, 0, .02, .8]],
	loose = [[1, -12, 15, .31, 0, 5, 60, -4, 0, .03, .9], [2, -12, 11, .31, 2, -4, 62, -3, 0, .025, .9], [3, -14, 4, .29, 6, -14, 52, 0, 0, .02, .8]],
	hang = [[1, -14, 74, .30, -8, 60, 0, -10, 0, 0, .5], [2, -14, 82, .32, -8, 78, 0, -14, 0, 0, .7], [3, -14, 82, .32, -8, 78, 0, -14, 0, 0, .7]],
	right = [[1, -112, 2, .22, -175, 14, -42, 2, 0, .02, .5], [2, 58, -12, .27, 82, -16, 34, 14, 0, .045, 1], [3, 74, -14, .24, 128, -20, 42, 12, 0, .035, .9]],
	left = [[1, 74, 6, .22, 150, 16, 44, 2, 0, .02, -.4], [2, -74, -8, .28, -92, -8, -34, 12, 0, .04, -.8], [3, -92, -10, .26, -140, -6, -42, 10, 0, .03, -.7]],
	over = [[1, -28, 118, .25, -40, 168, -26, -14, 0, -.01, .3], [2, 2, -16, .28, 4, -34, 16, 30, 0, .075, 1.2], [3, 4, -26, .25, 6, -44, 18, 32, 0, .08, 1.2]],
	rise = [[1, -78, -58, .24, -120, -62, -34, 16, 0, .07, .6], [2, 20, 44, .27, 26, 72, 26, -8, 0, 0, 1], [3, 34, 62, .25, 44, 118, 32, -12, 0, -.01, .9]],
	spin = [[1, -105, -4, .24, -160, 0, -40, 4, 0, .05, .3], [2, -40, -6, .29, -62, -4, 6, 12, 250, .06, .8], [3, 30, -8, .28, 40, -8, 26, 12, 360, .045, .7]],
	jab = [[1, -60, -8, .1, -4, -4, -46, 4, 0, .03, .3], [2, -5, 5, .30, 0, 1, 34, 18, 0, .06, 1.5], [3, -5, 4, .28, 0, 0, 30, 16, 0, .055, 1.4]],
	low = [[1, -74, -30, .1, -6, 12, -42, 8, 0, .06, .3], [2, 2, -14, .30, 4, 10, 30, 22, 0, .08, 1.5], [3, 2, -12, .28, 6, 12, 27, 20, 0, .07, 1.4]],
	punch = [[1, -80, -10, .12, -30, 4, -40, 0, 0, .02, .3], [2, 0, 6, .30, 6, 4, 42, 14, 0, .05, 1.2], [3, 4, 4, .27, 14, 2, 38, 12, 0, .045, 1.1]],
	hook = [[1, -100, -4, .24, -70, 4, -44, 2, 0, .03, .3], [2, 26, 8, .24, 88, 6, 48, 12, 0, .05, 1.1], [3, 48, 8, .2, 118, 6, 52, 10, 0, .045, 1]],
	flick = [[1, -46, 84, .22, -30, 132, -22, -6, 0, 0, .4], [2, -2, 8, .29, 0, 6, 26, 14, 0, .03, .9], [3, 4, -6, .27, 6, -14, 26, 14, 0, .03, .8]], aim = [[1, -14, 12, .27, 0, 2, -24, 2, 0, .02, .7], [2, -15, 17, .235, 0, 13, -30, -3, 0, .02, .7], [3, -14, 13, .265, 0, 4, -25, 1, 0, .02, .7]], ring = [[1, -30, 58, .27, 0, 42, -20, -4, 0, 0, .3], [2, -4, 26, .29, 0, -46, 20, 10, 0, .02, .7], [3, -8, 34, .28, 0, 30, 10, 6, 0, .01, .5]]}
# what each weapon does, blow by blow. two: how far down the shaft the other hand holds. m: done with the other side
const PLAN := {
	kiln = [["Punch_Jab"], ["Punch_Cross"], ["Melee_Hook"], ["Melee_Uppercut"], {dash = ["Melee_Hook"], special = ["Melee_Uppercut"]}], blade = [["Sword_Regular_A"], ["Sword_Regular_B"], ["Sword_Regular_C"], {dash = ["Sword_Dash"], special = ["Sword_UpperCut"]}], cutters = [["Sword_Light_A"], ["Sword_Light_B"], ["Sword_Light_A", "m"], ["Sword_Light_B", "m"], ["Sword_Light_C", "turn"], {dash = ["Sword_Dash", "turn"], special = ["Sword_UpperCut"]}],
	spear = [["Sword_Dash", "point"], ["Melee_Hook", "point"], ["Sword_Heavy_C", "turn"], {dash = ["Punch_Cross", "point"], special = ["Punch_Cross", "point"], two = -.24}], rapier = [["Punch_Cross", "point"], ["Melee_Hook", "point"], ["Punch_Cross", "point"], ["Sword_Dash"], {dash = ["Punch_Cross", "point"], special = ["Sword_Light_D"]}], scythe = [["Sword_Heavy_A"], ["Sword_Heavy_B"], ["Sword_Heavy_C", "turn"], {dash = ["Sword_Heavy_A"], special = ["Sword_Heavy_C", "turn"], two = .26, flip = 1}],
	maul = [["Sword_Heavy_D"], {dash = ["Sword_GroundPound"], special = ["Sword_GroundPound"], two = -.2}], anchor = [["Sword_Heavy_A"], ["Sword_Heavy_B"], ["Sword_Heavy_D"], {dash = ["Sword_Heavy_C", "turn"], special = ["Sword_GroundPound"], two = -.16}],
	staff = [["OverhandThrow"], {two = -.18}], needle = [["OverhandThrow"], ["Sword_Light_B"], {}], bell = [["Sword_Light_A"], ["Sword_Light_B"], {}], prism = [["Spell_Simple_Shoot"], {}], crossbow = [["Pistol_Shoot"], {two = .17, up = 1}],
	pole = [["Sword_Dash", "point"], ["Sword_UpperCut"], ["Sword_Heavy_C", "turn"], {dash = ["Punch_Cross", "point"], special = ["Sword_Heavy_D"], two = -.24}], censer = [["Sword_Regular_A"], ["Sword_Regular_B"], ["Sword_Regular_C", "turn"], {dash = ["Sword_Light_C", "turn"], special = ["Sword_Regular_C", "turn"]}], candles = [["OverhandThrow"], ["Sword_Light_A"], {}], shards = [["OverhandThrow"], ["Sword_Light_B"], {}], pavise = [["punch"], ["hook"], ["over"], {dash = ["punch"], special = ["punch"], up = 1}], owl = [["OverhandThrow"], {}],
	shears = [["Sword_Dash", "point"], ["Sword_Heavy_A"], ["Sword_Heavy_D"], {dash = ["Punch_Cross", "point"], special = ["Punch_Cross", "point"], two = -.14}], whip = [["Sword_Regular_A"], ["Sword_Regular_B"], ["Sword_Light_D"], {dash = ["Sword_Light_C", "turn"], special = ["OverhandThrow"]}], clapper = [["Sword_Heavy_A"], ["Sword_Heavy_B"], ["Sword_Heavy_D"], {dash = ["Sword_Heavy_C", "turn"], special = ["Sword_GroundPound"], two = -.14}], fork = [["Sword_Dash", "point"], ["Sword_UpperCut"], ["Melee_Hook", "point"], {dash = ["Punch_Cross", "point"], special = ["Punch_Cross", "point"], two = -.2}],
	brush = [["Sword_Heavy_B"], ["Sword_Heavy_A"], ["Sword_Heavy_C", "turn"], {dash = ["Sword_Heavy_C", "turn"], special = ["Sword_UpperCut"], two = -.26}], drafts = [["Sword_Light_B"], ["Sword_Light_A"], {}], wheel = [["jab"], ["low"], ["jab"], ["low"], ["jab"], ["over"], {dash = ["jab"], special = ["low"], two = -.09, up = 1}], telescope = [["Pistol_Shoot"], {two = .17, up = 1}], blowpipe = [["Pistol_Shoot"], {two = -.2, up = 1}], greatpane = [["Sword_Heavy_A"], ["Sword_Heavy_B"], ["Sword_Heavy_D"], {dash = ["Sword_Heavy_C", "turn"], special = ["Sword_GroundPound"], two = -.11}]}
static func out(yaw: float, up: float) -> Vector3: var a := deg_to_rad(yaw); var p := deg_to_rad(up); return Vector3(sin(a) * cos(p), sin(p), cos(a) * cos(p))
static func frame_(d: Vector3, side: Vector3) -> Basis: d = d.normalized(); var n := d.cross(side).normalized(); return Basis(d, n, d.cross(n))
# the arm bends at the elbow so that the hand gets where it has to be. gives the turn of both bones, seen from the chest
static func arm(S: Vector3, a: Vector3, b: Vector3, goal: Vector3, pole: Vector3) -> Array:
	var d := goal - S; var la := a.length(); var lb := b.length(); var l := clampf(d.length(), absf(la - lb) + .01, (la + lb) * .995); d = d.normalized(); var x := (la * la - lb * lb + l * l) / (2 * l); var y := sqrt(maxf(0, la * la - x * x)); var off := (pole - d * pole.dot(d)).normalized(); var e := d * x + off * y; var h := d * l
	var rest := a.cross(b); var now := e.cross(h - e); if now.length() < 1e-5: now = d.cross(off)
	var A := frame_(e, now) * frame_(a, rest).transposed(); var B := frame_(h - e, now) * frame_(b, rest).transposed(); return [A.orthonormalized(), (A.transposed() * B).orthonormalized(), S + h]
# ---------- blows of people, not made here: Quaternius' animation library (CC0), by tools/swings.py. [wound up at, strikes at, ends at, how it comes back] in its own seconds ----------
const CLIPS := {
	Sword_Regular_A = [.13, .24, .43, "Sword_Regular_A_Rec"], Sword_Regular_B = [.15, .25, .53, "Sword_Regular_B_Rec"], Sword_Regular_C = [.45, .65, 2.0, ""],
	Sword_Heavy_A = [.3, .48, .73, "Sword_Heavy_A_Rec"], Sword_Heavy_B = [.2, .42, .5, "Sword_Heavy_B_Rec"], Sword_Heavy_C = [.33, .53, .7, "Sword_Heavy_C_Rec"], Sword_Heavy_D = [.4, .6, 2.33, ""],
	Sword_Light_A = [.0, .2, .37, "Sword_Light_A_Rec"], Sword_Light_B = [.14, .25, .43, "Sword_Light_B_Rec"], Sword_Light_C = [.37, .47, .87, "Sword_Light_C_Rec"], Sword_Light_D = [.0, .23, 1.67, ""],
	Sword_UpperCut = [.1, .22, .7, ""], Sword_GroundPound = [.1, .32, 1.17, ""], Sword_Dash = [.18, .32, 1.57, ""], Sword_Attack = [.33, .39, 1.53, ""], Sword_Aerial_A = [.13, .24, .4, "Sword_Regular_A_Rec"], Sword_Aerial_B = [.2, .33, .57, "Sword_Regular_B_Rec"],
	Punch_Jab = [.05, .15, .87, ""], Punch_Cross = [.1, .21, 1.0, ""], Melee_Hook = [.15, .25, .47, "Melee_Hook_Rec"], Melee_Uppercut = [.13, .25, 1.07, ""], OverhandThrow = [.1, .36, 1.0, ""], Shield_Dash = [.0, .08, 1.1, ""], Shield_OneShot = [.0, .1, .83, ""], TreeChopping_Loop = [.03, .13, .97, ""], Zombie_Scratch = [.35, .55, 1.8, ""], Zombie_Bite = [.3, .6, 1.5, ""], Hit_Chest = [.0, .1, .33, ""], Zombie_Idle_Loop = [], Zombie_Walk_Fwd_Loop = [], Zombie_Run_Fwd_Loop = [], Spell_Simple_Shoot = [.0, .07, .5, ""], Pistol_Shoot = [.0, .07, .5, ""]}
static var film := {}
static func swing(own: Skeleton3D, root: Node, parts: Array, P: Dictionary, h: float, d: float) -> Animation:
	if film.is_empty(): film = (load("res://hero/swings.json") as JSON).data
	var F: Array = film[parts[0]]; var loop: bool = CLIPS[parts[0]].is_empty(); var C: Array = CLIPS[parts[0]] if not loop else [0.0, 0.0, (F.size() - 1) / 30.0, ""]; var Z: Array = film[C[3]] if C[3] else []; var low: float = film.Sword_Idle[0][13]; var m := "m" in parts; var turn := "turn" in parts; var X := Vector3(-1, 1, 1) if m else Vector3.ONE
	var L := maxf(d, h + .12) + .34; var from: float = maxf(C[0], C[1] - h * 2.2); var left: float = C[2] - C[1] + Z.size() / 30.0; var quick := .16 # after the blow it runs on as recorded for a moment, then it hurries home
	if loop: L = C[2]
	var A := Animation.new(); A.length = L; if loop: A.loop_mode = Animation.LOOP_LINEAR
	var tr := {}; var path := str(root.get_path_to(own)) + ":"
	for b in ["hips", "chest", "head", "arm_l", "fore_l", "arm_r", "fore_r", "hand_l", "hand_r", "leg_l", "shin_l", "foot_l", "leg_r", "shin_r", "foot_r", "weapon", "weapon2"]: tr[b] = A.add_track(Animation.TYPE_ROTATION_3D); A.track_set_path(tr[b], NodePath(path + b))
	for b in ["hips", "weapon", "weapon2"]: tr[b + "+"] = A.add_track(Animation.TYPE_POSITION_3D); A.track_set_path(tr[b + "+"], NodePath(path + b))
	var o := func(b: String) -> Vector3: return own.get_bone_rest(own.find_bone(b)).origin
	var leg: float = (o.call("shin_l") as Vector3).length() + (o.call("foot_l") as Vector3).length()
	for f in int(L * 60) + 1:
		var t := minf(L, f / 60.0); var s: float = lerpf(from, C[1], t / h) if t < h else C[1] + (minf(t - h, quick) + maxf(0, t - h - quick) * minf(1.8 if Z else 1.4, maxf(1, (left - quick) / maxf(.05, L - h - quick)))); if loop: s = t
		var x: float = s * 30.0; var W := F
		if x > F.size() - 1 and Z: x -= F.size() - 1; W = Z
		var Y := Basis(Vector3.UP, TAU * smoothstep(h * .3, h + .2, t) * (-1 if m else 1)) if turn else Basis() # once round
		var i := clampi(int(x), 0, W.size() - 1); var a: Array = W[i]; var b: Array = W[mini(i + 1, W.size() - 1)]; var u := clampf(x - i, 0, 1)
		var q := func(k: int) -> Basis: var r := Quaternion(a[k], a[k + 1], a[k + 2], a[k + 3]).normalized().slerp(Quaternion(b[k], b[k + 1], b[k + 2], b[k + 3]).normalized(), u); return Y * Basis(Quaternion(r.x, -r.y, -r.z, r.w) if m else r)
		var v := func(k: int) -> Vector3: return Y * (Vector3(a[k], a[k + 1], a[k + 2]).lerp(Vector3(b[k], b[k + 1], b[k + 2]), u) * X)
		var hips: Basis = q.call(0); var chest: Basis = q.call(4); var head: Basis = q.call(8); if P.has("proud"): hips = proud(hips, .5); chest = proud(chest, .3); head = proud(head, .1) * Basis(Vector3.RIGHT, -.32)
		var go: Vector3 = v.call(12); var pt := (smoothstep(0, h * .7, t) * (1 - smoothstep(d, L, t))) if "point" in parts else 0.0; var ho: Vector3 = P.hip + Vector3(go.x * .5, go.y - low, go.z * .5) * leg; var co: Vector3 = ho + hips * o.call("chest")
		A.rotation_track_insert_key(tr.hips, t, hips.get_rotation_quaternion()); A.position_track_insert_key(tr["hips+"], t, ho); A.rotation_track_insert_key(tr.chest, t, (hips.transposed() * chest).get_rotation_quaternion()); A.rotation_track_insert_key(tr.head, t, (chest.transposed() * head).get_rotation_quaternion())
		var grip := {}
		for sd in ["r", "l"]: # the armed hand first, the other one may hold the shaft
			if m: sd = "l" if sd == "r" else "r"
			var k := 15 if (sd == "l") != m else 27; var S: Vector3 = co + chest * o.call("arm_" + sd); var up: Vector3 = chest * o.call("fore_" + sd); var lo: Vector3 = chest * o.call("hand_" + sd); var len_ := up.length() + lo.length()
			var goal: Vector3 = S + (v.call(k) as Vector3) * len_; var dir: Vector3 = (v.call(k + 6) as Vector3).normalized(); if pt > 0: dir = dir.slerp(Vector3(.05, .04, 1).normalized(), pt)
			var second: bool = not grip.is_empty(); if second and P.has("two"): goal = grip.p + grip.d * P.two
			var r := arm(S, up, lo, goal, v.call(k + 3)); var qa: Basis = chest.transposed() * r[0] * chest; var qb: Basis = chest.transposed() * r[1] * chest
			A.rotation_track_insert_key(tr["arm_" + sd], t, qa.get_rotation_quaternion()); A.rotation_track_insert_key(tr["fore_" + sd], t, qb.get_rotation_quaternion()); A.rotation_track_insert_key(tr["hand_" + sd], t, Quaternion())
			if not second: grip = {p = r[2], d = dir}
			if second and not P.has("pair"): continue
			var y: Vector3 = v.call(k + 9); if pt > 0: y = y.lerp(Vector3.UP, pt)
			y = (y - dir * y.dot(dir)).normalized() * (-1.0 if P.has("flip") else 1.0); var w := "weapon" if sd == "r" else "weapon2"
			A.rotation_track_insert_key(tr[w], t, Basis(dir, y, dir.cross(y)).get_rotation_quaternion()); A.position_track_insert_key(tr[w + "+"], t, r[2] + (r[2] - S).normalized() * .035)
		for sd in ["l", "r"]:
			var k := 39 if (sd == "l") != m else 51; var th: Basis = q.call(k); var ca: Basis = q.call(k + 4)
			A.rotation_track_insert_key(tr["leg_" + sd], t, (hips.transposed() * th).get_rotation_quaternion()); A.rotation_track_insert_key(tr["shin_" + sd], t, (th.transposed() * ca).get_rotation_quaternion()); A.rotation_track_insert_key(tr["foot_" + sd], t, (ca.transposed() * (q.call(k + 8) as Basis)).get_rotation_quaternion())
	return A
# a monster with bare claws: it walks, reels and strikes like the dead do
const CLAWS := {idle = ["Zombie_Idle_Loop"], walk = ["Zombie_Walk_Fwd_Loop"], run = ["Zombie_Run_Fwd_Loop"], hit = ["Hit_Chest"], atk0 = ["Zombie_Scratch"], atk1 = ["Zombie_Scratch", "m"], grab = ["Zombie_Bite"], jab = ["Punch_Cross"], slam = ["Sword_GroundPound"], cast = ["Spell_Simple_Shoot"], throw = ["OverhandThrow"]}
static func proud(b: Basis, k: float) -> Basis: return Basis(Vector3.UP, atan2(b.z.x, b.z.z)).slerp(b, k) # the dead bend so low that from above you see only a back
static func claws(k: String, own: Skeleton3D, root: Node) -> AnimationLibrary:
	if made.has(k): return made[k]
	var L := AnimationLibrary.new(); var P := bare(own)
	for n in CLAWS: L.add_animation(n, swing(own, root, CLAWS[n], P, .35 if n != "hit" else .1, .7 if n != "hit" else .3))
	if k == "dancer": for n in ["idle", "walk", "run", "cast"]: L.remove_animation(n); L.add_animation(n, toes(own, root, P, {idle = .0, walk = .26, run = .42, cast = .0}[n])) # she never leaves her toes
	made[k] = L; return L
static func bare(own: Skeleton3D) -> Dictionary:
	if film.is_empty(): film = (load("res://hero/swings.json") as JSON).data
	var o := func(b: String) -> Vector3: return own.get_bone_rest(own.find_bone(b)).origin
	return {proud = 1, hip = o.call("hips") + Vector3(0, .5 + film.Sword_Idle[0][13] * ((o.call("shin_l") as Vector3).length() + (o.call("foot_l") as Vector3).length()), 0)}
static func toes(own: Skeleton3D, root: Node, P: Dictionary, s: float) -> Animation:
	var A := Animation.new(); A.length = .5 if s > 0 else 2.4; A.loop_mode = Animation.LOOP_LINEAR; var path := str(root.get_path_to(own)) + ":"
	var on := func(b: String, f: Callable) -> void: var t := A.add_track(Animation.TYPE_ROTATION_3D); A.track_set_path(t, NodePath(path + b)); for i in 13: A.rotation_track_insert_key(t, A.length * i / 12, Quaternion.from_euler(f.call(TAU * i / 12)))
	for q in [["l", 0.0, 1], ["r", PI, -1]]:
		on.call("leg_" + q[0], func(a: float) -> Vector3: return Vector3(-s * sin(a + q[1]), 0, 0)); on.call("shin_" + q[0], func(a: float) -> Vector3: return Vector3(s * 1.2 * maxf(0, cos(a + q[1])), 0, 0))
		on.call("arm_" + q[0], func(a: float) -> Vector3: return Vector3(.12 * sin(a), 0, q[2] * (.18 + .14 * sin(a)))); on.call("fore_" + q[0], func(a: float) -> Vector3: return Vector3(0, 0, q[2] * .16 * sin(a - .9)))
	var h := A.add_track(Animation.TYPE_POSITION_3D); A.track_set_path(h, NodePath(path + "hips")); A.position_track_insert_key(h, 0, own.get_bone_rest(own.find_bone("hips")).origin + Vector3(0, .5, 0))
	on.call("chest", func(a: float) -> Vector3: return Vector3(.04 * sin(a), 0, .05 * sin(a))); on.call("head", func(a: float) -> Vector3: return Vector3(-.06, .1 * sin(a), 0)); return A
static func at_time(K: Array, t: float) -> Array:
	var i := 0
	while i < K.size() - 2 and t > K[i + 1][0]: i += 1
	var u := clampf((t - K[i][0]) / maxf(.001, K[i + 1][0] - K[i][0]), 0, 1); u = u * u * (3 - 2 * u) if i < 3 else 1 - (1 - u) * (1 - u); var R := []
	for q in range(1, 11): R.append(lerpf(K[i][q], K[i + 1][q], u))
	return R
# h: when it hits, d: when the next one may start
static func blow(own: Skeleton3D, root: Node, parts: Array, P: Dictionary, h: float, d: float) -> Animation:
	if CLIPS.has(parts[0]): return swing(own, root, parts, P, h, d)
	var K := [IDLE.duplicate()]; for m in BLOWS[parts[0]]: K.append(m.duplicate())
	K.append(IDLE.duplicate()); var T := [0.0, h * .6, h + minf(.09, h * .8), maxf(d, h + .12), maxf(d, h + .12) + .3]; for i in 5: K[i][0] = T[i]
	if parts[0] in ["draw", "hang"]: K[4] = K[3].duplicate(); K[4][0] = T[4]
	if parts[0] == "loose": K[0] = (BLOWS.draw[1] as Array).duplicate(); K[0][0] = 0.0
	var last := BLOWS[parts[0]][2] as Array; if last[8] == 360: K[4][8] = 360 # it ends where it began
	var A := Animation.new(); A.length = T[4]; var tr := {}; var path := str(root.get_path_to(own)) + ":"
	for b in ["hips", "chest", "head", "arm_l", "fore_l", "arm_r", "fore_r", "hand_l", "hand_r", "leg_l", "shin_l", "leg_r", "shin_r", "weapon", "weapon2"]: tr[b] = A.add_track(Animation.TYPE_ROTATION_3D); A.track_set_path(tr[b], NodePath(path + b))
	for b in ["hips", "weapon", "weapon2"]: tr[b + "+"] = A.add_track(Animation.TYPE_POSITION_3D); A.track_set_path(tr[b + "+"], NodePath(path + b))
	var o := func(b: String) -> Vector3: return own.get_bone_rest(own.find_bone(b)).origin
	var m := -1.0 if "m" in parts else 1.0; var both := "both" in parts; var before := Vector3.ZERO; var before2 := Vector3.ZERO; var n := int(A.length * 60) + 1
	for f in n:
		var t: float = A.length * f / (n - 1); var k := at_time(K, t); var hips := Basis(Vector3.UP, deg_to_rad(k[7] * m)); var ho: Vector3 = P.hip + Vector3(0, -k[8], k[8] * .8); var chest := hips * Basis(Vector3.UP, deg_to_rad(k[5] * m)) * Basis(Vector3.RIGHT, deg_to_rad(k[6])); var co: Vector3 = ho + hips * o.call("chest")
		A.rotation_track_insert_key(tr.hips, t, hips.get_rotation_quaternion()); A.position_track_insert_key(tr["hips+"], t, ho); A.rotation_track_insert_key(tr.chest, t, (hips.transposed() * chest).get_rotation_quaternion()); A.rotation_track_insert_key(tr.head, t, Quaternion(Vector3.UP, deg_to_rad(-k[5] * m * .75)) * Quaternion(Vector3.RIGHT, deg_to_rad(-k[6] * .5)))
		var mid := co + hips * Vector3(0, .155 + k[6] * -.0006, .02 + k[6] * .0016); var main := "r" if m > 0 else "l"; var other := "l" if m > 0 else "r"
		var side := func(s: String, sg: float, w: String, goal: Vector3, dir: Vector3, armed: bool, pr: Vector3) -> Vector3:
			var S: Vector3 = co + chest * o.call("arm_" + s); var r := arm(S, chest * o.call("fore_" + s), chest * o.call("hand_" + s), goal, hips * Vector3(sg * .7, -.75, -.55)); var qa: Basis = chest.transposed() * r[0] * chest; var qb: Basis = chest.transposed() * r[1] * chest
			A.rotation_track_insert_key(tr["arm_" + s], t, qa.get_rotation_quaternion()); A.rotation_track_insert_key(tr["fore_" + s], t, qb.get_rotation_quaternion()); A.rotation_track_insert_key(tr["hand_" + s], t, Quaternion())
			if armed:
				var move := dir - pr; var x := dir.normalized(); var y := move - x * move.dot(x); if y.length() < .002: y = (Vector3.UP - x * x.y) if absf(x.y) < .95 else hips * Vector3.BACK
				if P.has("up"): y = Vector3.UP - x * x.y
				y = y.normalized() * (-1.0 if P.has("flip") else 1.0); A.rotation_track_insert_key(tr[w], t, Basis(x, y, x.cross(y)).get_rotation_quaternion()); A.position_track_insert_key(tr[w + "+"], t, r[2] + (r[2] - S).normalized() * .035)
			return dir
		var g: Vector3 = mid + hips * (out(k[0], k[1]) * Vector3(m, 1, 1) * k[2] + Vector3(-.03 * m, 0, 0)); var dir: Vector3 = hips * (out(k[3], k[4]) * Vector3(m, 1, 1))
		before = side.call(main, -m, "weapon" if m > 0 or P.has("bow") else "weapon2", g, dir, true, before)
		if P.has("bow"): # the other hand is on the string
			var pull: float = .05 + .27 * smoothstep(T[1], T[2], t) if parts[0] == "draw" else lerpf(.32, .4, smoothstep(0, .08, t)); if parts[0] == "rain": pull = .05 + .27 * smoothstep(0, T[1], t) + .08 * smoothstep(T[2], T[2] + .06, t)
			var home := mid + hips * Vector3(m * .2, -.09, .05); var on := smoothstep(0, T[1], t) if parts[0] == "draw" else (1 - smoothstep(T[3], T[4], t)) * (smoothstep(0, T[1], t) if parts[0] == "rain" else 1.0)
			side.call(other, m, "", home.lerp(g - dir * pull + hips * Vector3(0, .015, 0), on), dir, false, before)
		elif both: before2 = side.call(other, m, "weapon2" if m > 0 else "weapon", mid + hips * (out(k[0], k[1]) * Vector3(-m, 1, 1) * k[2] + Vector3(.03 * m, 0, 0)), hips * (out(k[3], k[4]) * Vector3(-m, 1, 1)), true, before2)
		elif P.has("two"): side.call(other, m, "", g + dir * P.two + (g - mid).normalized() * .02, dir, false, before)
		else: # the free arm swings the other way
			before2 = side.call(other, m, "weapon2" if m > 0 else "weapon", mid + hips * Vector3(m * .2, -.09 - k[5] * .0008, .07 - k[5] * m * .003), hips * Vector3(m * .25, -.2, 1).normalized(), P.has("pair"), before2)
		var st: float = k[9]; var a1 := deg_to_rad(-34 * absf(st)); var a2 := deg_to_rad(24 * absf(st)); var lead := "l" if st * m > 0 else "r"; var rear := "r" if st * m > 0 else "l"; var cr: float = k[8] * 5
		A.rotation_track_insert_key(tr["leg_" + lead], t, Quaternion(Vector3.RIGHT, a1 - cr)); A.rotation_track_insert_key(tr["shin_" + lead], t, Quaternion(Vector3.RIGHT, -a1 * .8 + cr * 1.7)); A.rotation_track_insert_key(tr["leg_" + rear], t, Quaternion(Vector3.RIGHT, a2 - cr)); A.rotation_track_insert_key(tr["shin_" + rear], t, Quaternion(Vector3.RIGHT, a2 * .5 + cr * 1.7))
	return A
