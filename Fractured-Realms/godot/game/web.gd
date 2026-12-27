class_name Web extends Control
# Your pattern: panes you set between two runs, in lead, from the middle outwards. Every boss leaves one.
# There are far more places than panes, so it is about what you leave out. The six at the ends change a rule and ask a price.
const MOST := 20
const ARMS := [
	{n = "Edge", c = Color(1, .42, .3), s = [["Whetted", "5% more damage.", {dmg = .05}], ["Hairline", "Blows crack armour 20% faster.", {po = .2}], ["Whetted twice", "8% more damage.", {dmg = .08}]], key = ["lead", "Leaden Hand", "35% more damage.", "One dash less.", {dmg = .35, dash = -1}, 35]},
	{n = "Draught", c = Color(.45, .85, 1), s = [["Light feet", "5% faster.", {speed = .05}], ["Keen", "5% more double hits.", {crit = .05}], ["Lighter still", "6% faster.", {speed = .06}]], key = ["dancer", "Glass Dancer", "Your dash cuts everyone it passes through.", "A quarter of your light is gone.", {life = -.25}, 33]},
	{n = "Vessel", c = Color(.5, .95, .6), s = [["Thicker", "12 more light.", {hp = 12}], ["Tempered", "Blows hurt you 6% less.", {take = -.06}], ["Thicker still", "18 more light.", {hp = 18}]], key = ["pour", "Second Pour", "Once in every realm you stand up again with half your light.", "You carry one flask less.", {}, 32]},
	{n = "Ember", c = Color(1, .7, .25), s = [["Long burn", "Fire, poison and bleeding hurt 25% more.", {dot = .25}], ["Wide pour", "Areas are 8% wider.", {area = .08}], ["Longer burn", "Fire, poison and bleeding hurt 25% more.", {dot = .25}]], key = ["slow", "Slow Fire", "Fire, poison and bleeding hurt twice as much again.", "Your blows themselves hurt 15% less.", {dot = 1.0}, 2]},
	{n = "Echo", c = Color(.72, .5, 1), s = [["Quick tongue", "Specials and spells come back 6% sooner.", {cd = .06}], ["Fuse", "Your big move fills 15% faster.", {fuse = .15}], ["Quicker tongue", "Specials and spells come back 8% sooner.", {cd = .08}]], key = ["echo", "Resonance", "Your special gives back most of the wait for your spell.", "Flow comes half as fast.", {}, 21]},
	{n = "Weight", c = Color(1, .55, .8), s = [["Heavy wrist", "Monsters fly 20% further.", {kn = .2}], ["Deep pockets", "15% more glass.", {glass = .15}], ["Heavier wrist", "Monsters fly 25% further.", {kn = .25}]], key = ["drop", "The Long Drop", "Whoever you throw against a rail or down a hole bursts, and gives you 4 light.", "Your hits are never double.", {kn = .3}, 27]}]
const BRIDGES := [["Fine grind", "4% more double hits.", {crit = .04}], ["Sip", "1 light for every kill.", {leech = 1}], ["Kiln skin", "15 more light.", {hp = 15}], ["Ripple", "Areas are 8% wider.", {area = .08}], ["Undertone", "Your big move fills 15% faster.", {fuse = .15}], ["Follow through", "5% more damage.", {dmg = .05}]]

static func all() -> Array:
	var L := []; for a in 6: L.append("b%d" % a); for r in [1, 2, 3, 4]: L.append("%d%d" % [a, r])
	return L
static func arm(id: String) -> int: return int(id[1]) if id[0] == "b" else int(id[0])
static func ring(id: String) -> int: return 2 if id[0] == "b" else int(id[1])
static func key(id: String) -> bool: return id[0] != "b" and id[1] == "4"
static func about(id: String) -> Dictionary:
	if id[0] == "b": var q: Array = BRIDGES[arm(id)]; return {n = q[0], t = q[1], e = q[2]}
	var A: Dictionary = ARMS[arm(id)]; if key(id): return {n = A.key[1], t = A.key[2], but = A.key[3], e = A.key[4], i = A.key[5], id = A.key[0]}
	var s: Array = A.s[ring(id) - 1]; return {n = s[0], t = s[1], e = s[2]}
static func links(id: String) -> Array:
	var a := arm(id); if id[0] == "b": return ["%d2" % a, "%d2" % ((a + 1) % 6)]
	var L := []; for r in [ring(id) - 1, ring(id) + 1]: if r > 0 and r < 5: L.append("%d%d" % [a, r])
	if ring(id) == 2: L.append_array(["b%d" % a, "b%d" % ((a + 5) % 6)])
	return L
static func cost(id: String) -> int: return 2 if key(id) else 1
static func taken() -> Array: return (Save.get_("pattern", []) as Array).duplicate()
static func points() -> int:
	# who played before there was a pattern gets what the last runs were worth
	if Save.get_("pts", -1) < 0:
		var n := 0; for r in Save.get_("runs", []): n += int(r.get("level", 0)) + int(r.get("won", false))
		Save.put("pts", mini(10, n))
	return int(Save.get_("pts", 0))
static func earn() -> bool:
	var n := points(); if n >= MOST: return false
	Save.put("pts", n + 1); return true
static func left() -> int: return points() - taken().reduce(func(s, id): return s + cost(id), 0)
static func holds(T: Array) -> bool:
	# does every pane hang on to the middle?
	var seen := T.filter(func(id): return ring(id) == 1); var go := seen.duplicate()
	while go: for n in links(go.pop_back()): if n in T and n not in seen: seen.append(n); go.append(n)
	return seen.size() == T.size()
static func can(id: String) -> bool: var T := taken(); return id not in T and left() >= cost(id) and holds(T + [id])
static func turn(id: String) -> bool:
	# in or out
	var T := taken()
	if id in T:
		T.erase(id); if not holds(T): return false
	elif can(id): T.append(id)
	else: return false
	Save.put("pattern", T); return true
# everything added up, and the names of the changed rules
static func sum() -> Dictionary:
	var R := {}; for id in taken():
		var q := about(id); for k in q.e: R[k] = R.get(k, 0.0) + q.e[k]
		if q.has("id"): R[q.id] = 1
	return R

# ---------- the picture ----------
var at_ := "" # the pane you look at
var T := []; var pics: Callable # where the small pictures come from
static func place(id: String) -> Vector2:
	var a := arm(id) * TAU / 6 - PI / 2 + (TAU / 12 if id[0] == "b" else 0.0); return Vector2(380, 372) + Vector2.from_angle(a) * [0, 92, 172, 246, 326][ring(id)] * (.98 if id[0] != "b" else 1.0)
func _ready() -> void: custom_minimum_size = Vector2(760, 744); T = taken()
func shard(p: Vector2, r: float, turn_: float, n: int) -> PackedVector2Array:
	var L := PackedVector2Array(); for i in n: L.append(p + Vector2.from_angle(turn_ + TAU * i / n) * r * (1.0 if i % 2 == 0 or n < 6 else .86))
	return L
func _draw() -> void:
	var m := Vector2(380, 372); var gold := Color(1, .8, .45); var lead := Color(.10, .13, .14)
	draw_circle(m, 352, Color(.012, .03, .035, .9)); for r in [92, 172, 246]: draw_arc(m, r, 0, TAU, 96, Color(lead, .9), 3, true)
	draw_arc(m, 354, 0, TAU, 128, Color(.45, .33, .17), 5, true)
	for a in 6: # a faint pane of colour behind each arm
		var c: Color = ARMS[a].c; var w := PackedVector2Array([m]); for i in 9: w.append(m + Vector2.from_angle(a * TAU / 6 - PI / 2 + (i / 8.0 - .5) * TAU / 6) * 348)
		draw_colored_polygon(w, Color(c, .045 + .02 * T.filter(func(id): return arm(id) == a and id[0] != "b").size()))
		draw_line(m, place("%d1" % a), gold if "%d1" % a in T else lead.lightened(.12), 7 if "%d1" % a in T else 4, true)
	for id in all(): for n in links(id): if n > id: var on: bool = id in T and n in T; draw_line(place(id), place(n), gold if on else lead.lightened(.12), 7 if on else 4, true)
	draw_colored_polygon(shard(m, 34, 0, 12), Color(1, .72, .35)); draw_polyline(shard(m, 34, 0, 12) + PackedVector2Array([m + Vector2(34, 0)]), Color(1, .95, .8), 3, true)
	for id in all():
		var p := place(id); var c: Color = ARMS[arm(id)].c if id[0] != "b" else ARMS[arm(id)].c.lerp(ARMS[(arm(id) + 1) % 6].c, .5); var on: bool = id in T; var free := can(id); var r := 44.0 if key(id) else 24.0; var s := shard(p, r, arm(id) * TAU / 6 - PI / 2, 8 if key(id) else (4 if id[0] == "b" else 6))
		if on: draw_circle(p, r * 1.5, Color(c, .16)); draw_circle(p, r * 1.25, Color(c, .16))
		draw_colored_polygon(s, c.lightened(.1) if on else (Color(c.darkened(.45), 1) if free else c.darkened(.8))); var e := s.duplicate(); e.append(s[0]); draw_polyline(e, Color(1, .95, .8) if on else (gold if free else lead.lightened(.2)), 3, true)
		if key(id): var i := pics.call("res://ui/i%d.webp" % about(id).i) as Texture2D; draw_texture_rect(i, Rect2(p - Vector2(27, 27), Vector2(54, 54)), false, Color(1, 1, 1, 1.0 if on or free else .4))
		if id == at_: draw_arc(p, r + 9, 0, TAU, 40, Color.WHITE, 3, true)
