class_name Touch extends Control
# playing with thumbs: a stick wherever the left thumb lands, five round buttons on the right. It presses the same actions as keys and pads do
const B := {hit = [Vector2(-160, -150), 88.0, "Strike"], dash = [Vector2(-345, -96), 62.0, "Dash"], special = [Vector2(-330, -250), 56.0, "Special"], ability = [Vector2(-198, -338), 56.0, "Spell"], ult = [Vector2(-66, -330), 52.0, "Big move"], jump = [Vector2(-470, -150), 62.0, "Jump"], pause = [Vector2(-54, 52), 32.0, ""], flask = [Vector2(-462, -318), 46.0, ""], swap = [Vector2(-588, -96), 42.0, ""], throw = [Vector2(-330, -376), 42.0, "Throw"], bag = [Vector2(-140, 52), 32.0, ""], map = [Vector2(-92, 178), 74.0, ""]}
const R := 96.0 # how far the stick travels
var G: Node3D; var thumb := -1; var from := Vector2.ZERO; var tip := Vector2.ZERO; var held := {} # finger: action
static var aim := Vector2.ZERO # sliding on Strike or Special points the shot; just holding it lets the game choose the nearest
var eye := -1 # the finger that turns the view
const TOP := ["pause", "bag", "map"]
func big() -> float: return .75 + .5 * float(G.cfg.get_value("s", "thumb", .5))
func lefty() -> bool: return bool(G.cfg.get_value("s", "lefty", false))
func rad(k: String) -> float: return B[k][1] * (1.0 if k in TOP else big())
func spot(k: String) -> Vector2:
	if k in TOP: return Vector2(size.x, 0) + B[k][0]
	var v: Vector2 = B[k][0] * big(); return Vector2(-v.x if lefty() else size.x + v.x, size.y + v.y)
func _input(e: InputEvent) -> void:
	if not (e is InputEventScreenTouch or e is InputEventScreenDrag) or not G.state in ["play", "hub"]: return
	var p: Vector2 = e.position - global_position
	if e is InputEventScreenDrag:
		if e.index == thumb: tip = p; steer()
		elif held.get(e.index, "") in ["hit", "special"]: var v := p - spot(held[e.index]); aim = v.normalized() if v.length() > rad(held[e.index]) * .7 else Vector2.ZERO
		elif e.index == eye: G.turn_view(e.relative * .006)
	elif not e.pressed or e.canceled: lift(e.index)
	else:
		for k in B: if shown(k) and p.distance_to(spot(k)) < rad(k) * 1.2: held[e.index] = k; press(k); return
		if not (p.x > size.x * .5 if lefty() else p.x < size.x * .5): eye = e.index; return
		if (p.x > size.x * .5 if lefty() else p.x < size.x * .5) and thumb < 0: thumb = e.index; from = p; tip = p
func shown(k: String) -> bool: return (k != "map" or G.hud.mini.visible) and (k != "jump" or G.side) and (k != "swap" or not G.bag.is_empty()) and (G.state == "play" or G.trying() or k in ["ability", "pause", "bag"])
func press(k: String) -> void:
	if k == "pause": G.back(false); return
	if k == "map": held.clear(); G.chart(); return
	if k == "bag": held.clear(); G.was = G.state; G.state = "bag"; G.hud.bag(); return
	Input.action_press(k); if k == "dash": Input.action_press("zip")
	Input.vibrate_handheld(12)
func lift(i: int) -> void:
	if i == eye: eye = -1
	if i == thumb: thumb = -1; tip = from; steer()
	if held.has(i):
		if held[i] in ["hit", "special"]: aim = Vector2.ZERO
		Input.action_release(held[i]); if held[i] == "dash": Input.action_release("zip")
		held.erase(i)
func steer() -> void:
	var v := (tip - from) / R; if v.length() > 1: from = tip - v.normalized() * R; v = v.normalized() # the stick follows a thumb that drifts
	for q in [["left", -v.x], ["right", v.x], ["up", -v.y], ["down", v.y]]:
		if q[1] > .05: Input.action_press(q[0], q[1])
		else: Input.action_release(q[0])
func _process(_dt: float) -> void:
	if not G.state in ["play", "hub"] and (thumb >= 0 or held): for i in held.keys() + [thumb]: lift(i)
	visible = G.seats.is_empty() and G.state in ["play", "hub"]; queue_redraw()
func name_of(k: String) -> String: return "Hook" if k == "special" and G.L.has("hook") else (G.near.act.split(" ")[0] if k == "ability" and G.near.has("act") else ("Take" if k == "ability" and G.near else B[k][2]))
func pic(k: String) -> String: # what stands on a button
	if k == "ability" and G.near: return ""
	return "res://ui/%s.webp" % {hit = "w-" + G.weapon, dash = "i6", special = "i26" if G.L.has("hook") else "i35", ability = "i%d" % Data.SPELL_I[G.spell], ult = "i19", jump = "i10", throw = "w-" + G.weapon}[k]
func _draw() -> void:
	var H: Hero = G.hero; if not H: return
	var c := from if thumb >= 0 else Vector2(size.x - 190 if lefty() else 190.0, size.y - 170); draw_circle(c, R, Color(.02, .07, .075, .35)); draw_arc(c, R, 0, TAU, 48, Color(.5, .75, .72, .35), 2.5, true); draw_circle(tip if thumb >= 0 else c, 40, Color(.75, .95, .9, .4 if thumb >= 0 else .2))
	var full := {hit = 1.0, dash = 1.0 if H.dashes > 0 else H.dash_cd / .8, special = 1 - H.scd / H.special_cd(), ability = 1 - H.ecd / H.spell_cd(), ult = H.ult / 100, pause = 1.0, jump = 1.0, flask = 1.0 if G.flasks else 0.0, throw = 1 - H.toss_cd / 4, swap = 1.0, bag = 1.0, map = 1.0}; if G.near: full.ability = 1.0
	if G.L.has("hook"): full.special = 1.0
	for k in B:
		if not shown(k) or k == "map": continue
		var p := spot(k); var r := rad(k); var on: bool = k in held.values(); var ok: bool = full[k] >= 1; draw_circle(p, r, Color(.45, .24, .1, .75) if on else Color(.02, .07, .075, .55)); draw_arc(p, r, 0, TAU, 48, Color(.2, .34, .33, .8), 3, true)
		if k == "flask": draw_flask(p, r, G.flasks); continue
		if k == "swap": draw_texture_rect(G.hud.dash.pic("res://ui/w-%s.webp" % G.bag[0]), Rect2(p - Vector2(r, r) * .8, Vector2(r, r) * 1.6), false); continue
		if k == "bag": draw_texture_rect(G.hud.dash.pic("res://ui/i25.webp"), Rect2(p - Vector2(r, r) * .75, Vector2(r, r) * 1.5), false); continue
		if k == "hit" and aim != Vector2.ZERO: var a := aim * (r + 26); var w := aim.orthogonal() * 15; draw_colored_polygon(PackedVector2Array([p + a + aim * 20, p + a + w, p + a - w]), Hud.GOLD)
		if k != "pause" and pic(k): Dash.cut(self, p, r - 4, G.hud.dash.pic(pic(k)), Color(.75, .6, .5) if on else (Color(1, 1, 1, .92) if ok else Color(.4, .46, .46, .85)), .86)
		if k != "pause": draw_arc(p, r, -PI / 2, -PI / 2 + TAU * clampf(full[k], 0, 1), 48, Hud.GOLD if ok else Color(.45, .7, .68, .9), 5 if ok else 4, true); var low := p + Vector2(-r - 20, r + 4 if pic(k) else 7.0); var fs := 24 if k == "hit" else 20; draw_string_outline(G.hud.th.default_font, low, name_of(k), HORIZONTAL_ALIGNMENT_CENTER, r * 2 + 40, fs, 9, Hud.LEAD); draw_string(G.hud.th.default_font, low, name_of(k), HORIZONTAL_ALIGNMENT_CENTER, r * 2 + 40, fs, Hud.PALE if ok else Hud.DIM)
		else: for x in [-10, 4]: draw_rect(Rect2(p + Vector2(x, -12), Vector2(6, 24)), Hud.PALE)
func draw_flask(p: Vector2, r: float, n: int) -> void:
	var k := r / 34; var P := PackedVector2Array(); for v in [Vector2(-4, -20), Vector2(4, -20), Vector2(4, -9), Vector2(11, 1), Vector2(12, 12), Vector2(7, 20), Vector2(-7, 20), Vector2(-12, 12), Vector2(-11, 1), Vector2(-4, -9)]: P.append(p + v * k)
	draw_colored_polygon(P, Color(1, .33, .16) if n else Color(.1, .16, .16)); P.append(P[0]); draw_polyline(P, Hud.PALE if n else Hud.DIM, 2, true); draw_string_outline(G.hud.th.default_font, p + Vector2(-r, 14), str(n), HORIZONTAL_ALIGNMENT_CENTER, r * 2, 26, 8, Hud.LEAD); draw_string(G.hud.th.default_font, p + Vector2(-r, 14), str(n), HORIZONTAL_ALIGNMENT_CENTER, r * 2, 26, Hud.PALE)
