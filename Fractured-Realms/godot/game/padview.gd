class_name PadView extends Control
# a drawing of your controller. What you press lights up, so you see at once that it works, and beside every button stands what it does
var H: Screens; var sony := false
const FACE := {"p:0": Vector2(0, 1), "p:1": Vector2(1, 0), "p:2": Vector2(-1, 0), "p:3": Vector2(0, -1)}; const CROSS := {"p:11": Vector2(0, -1), "p:12": Vector2(0, 1), "p:13": Vector2(-1, 0), "p:14": Vector2(1, 0)}
const HUE := {"p:0": Color(.35, .85, .45), "p:1": Color(1, .4, .35), "p:2": Color(.4, .65, 1), "p:3": Color(1, .82, .35)}
func _process(_dt: float) -> void: queue_redraw()
func on(b: String) -> bool: var n := int(b.substr(2)); return Input.is_joy_button_pressed(Keys.last, n as JoyButton) if b[0] == "p" else Input.get_joy_axis(Keys.last, n as JoyAxis) > .3
static func does(b: String) -> String: # all that sits on this button
	var L := []; for a in Keys.now: if b in Keys.now[a] and not (a == "ability" and b in Keys.now.use and b[0] == "p"): L.append({jump = "Jump", special = "Special", up = ""}.get(a, Keys.NAMES[a]))
	if b in Keys.now.use and b in Keys.now.ability: L.append("Spell")
	return ", ".join(L) if L else "Free"
func word(p: Vector2, s: String, side: int, n := 17, c := Hud.PALE) -> void: var f: Font = H.th.default_font; var w := f.get_string_size(s, 0, -1, n).x; draw_string(f, p + Vector2([-w, -w / 2, 0][side + 1], n * .35), s, 0, -1, n, c)
func tag(from: Vector2, to: Vector2, b: String, s: String) -> void: # a line from the button to its words
	var left := to.x < from.x; var c := Hud.GOLD if b and on(b) else Color(.32, .46, .45); var bend := Vector2(to.x + (26 if left else -26), to.y); draw_polyline(PackedVector2Array([from, bend, to]), c, 2, true); word(to + Vector2(-8 if left else 8, -9), Keys.label(b) if b[1] == ":" else b, -1 if left else 1, 15, Hud.DIM); var y := 11.0
	for one in s.split("\n"): word(to + Vector2(-8 if left else 8, y), one, -1 if left else 1, 19, Hud.GOLD if b[1] == ":" and on(b) else Hud.PALE); y += 22
func _draw() -> void:
	sony = Keys.sony(); var c := Vector2(size.x / 2, 236); var body := Color(.05, .11, .115); var edge := Color(.3, .44, .43)
	for pass_ in 2: # grips and middle, first a little bigger for the edge
		var g := 5.0 if pass_ == 0 else 0.0; var k := edge if pass_ == 0 else body
		for s in [-1, 1]: draw_circle(c + Vector2(s * 128, 0), 82 + g, k); draw_circle(c + Vector2(s * 164, 92), 42 + g, k); draw_colored_polygon(PackedVector2Array([c + Vector2(s * (208 + g), 12), c + Vector2(s * (206 + g), 100), c + Vector2(s * (124 - g), 104), c + Vector2(s * 70, 60)]), k)
		draw_rect(Rect2(c - Vector2(128, 82 + g), Vector2(256, 134 + g * 2)), k)
	for s in [-1, 1]:
		var lb := "p:9" if s < 0 else "p:10"; var lt := "a:4" if s < 0 else "a:5"; var v := clampf(Input.get_joy_axis(Keys.last, (4 if s < 0 else 5) as JoyAxis), 0, 1)
		draw_style_box(Hud.pane(Hud.GOLD if on(lb) else Color(.09, .18, .18), edge, 2, 0, 8), Rect2(c + Vector2(s * 128 - 50, -104), Vector2(100, 20))); draw_style_box(Hud.pane(Color(.09, .18, .18).lerp(Hud.GOLD, v), edge, 2, 0, 10), Rect2(c + Vector2(s * 128 - 34, -146 + v * 8), Vector2(68, 34)))
		tag(c + Vector2(s * 162, -130), Vector2(size.x / 2 + s * 262, 66), lt, does(lt)); tag(c + Vector2(s * 178, -94), Vector2(size.x / 2 + s * 262, 124), lb, does(lb))
	var ls := c + (Vector2(-62, 52) if sony else Vector2(-138, -18)); var dp := c + (Vector2(-138, -18) if sony else Vector2(-62, 52)); var rs := c + Vector2(62, 52); var fb := c + Vector2(138, -18)
	var X := size.x / 2; tag(fb + Vector2(0, -48), Vector2(X + 262, 182), "p:3", does("p:3")); tag(fb + Vector2(48, 0), Vector2(X + 262, 236), "p:1", does("p:1")); tag(fb + Vector2(-20, 12), Vector2(X + 262, 344), "p:2", does("p:2")); tag(fb + Vector2(10, 46), Vector2(X + 262, 290), "p:0", does("p:0"))
	tag(ls + Vector2(-30, 14), Vector2(X - 262, 236 if not sony else 344), "Left stick", "Walk"); tag(dp + Vector2(-26, 10) if not sony else dp + Vector2(-26, 0), Vector2(X - 262, 344 if not sony else 236), "D-pad", "%s,\n%s,\n%s,\n%s" % [does("p:11"), does("p:14").to_lower(), does("p:12").to_lower(), does("p:13").to_lower()]); tag(rs + Vector2(22, 24), Vector2(X + 262, 398), "Right stick", "Turn the view" if H.G.opt("stick_turns", true) else "Aim")
	for q in [[ls, false, "p:7"], [rs, true, "p:8"]]: draw_circle(q[0], 33, Color(.02, .05, .055)); draw_arc(q[0], 33, 0, TAU, 40, edge, 2, true); var v := Keys.stick(Keys.last, q[1], H.G.dead()); draw_circle(q[0] + v * 14, 22, Hud.GOLD if v.length() > .05 or on(q[2]) else Color(.16, .27, .27))
	for b in CROSS: draw_style_box(Hud.pane(Hud.GOLD if on(b) else Color(.13, .23, .23), edge, 1, 0, 3), Rect2(dp + CROSS[b] * 18 - Vector2(10, 10), Vector2(20, 20)))
	for b in FACE:
		var p: Vector2 = fb + FACE[b] * 32; draw_circle(p, 16, HUE[b] if on(b) else Color(.02, .05, .055)); draw_arc(p, 16, 0, TAU, 30, HUE[b], 2, true)
		if not sony: word(p, Keys.XBOX[b], 0, 18, Color.BLACK if on(b) else HUE[b])
		else: sign_(b, p, Color.BLACK if on(b) else HUE[b])
	for q in [["p:4", -26], ["p:6", 26]]: draw_circle(c + Vector2(q[1], -40), 9, Hud.GOLD if on(q[0]) else Color(.16, .27, .27)); tag(c + Vector2(q[1], -50), Vector2(size.x / 2 + q[1] * 1.6, 34), q[0], does(q[0]))
func sign_(b: String, p: Vector2, c: Color) -> void:
	match b:
		"p:0": for s in [-1, 1]: draw_line(p + Vector2(-6, -6 * s), p + Vector2(6, 6 * s), c, 2.5, true)
		"p:1": draw_arc(p, 7, 0, TAU, 24, c, 2.5, true)
		"p:2": draw_rect(Rect2(p - Vector2(6, 6), Vector2(12, 12)), c, false, 2.5)
		"p:3": draw_polyline(PackedVector2Array([p + Vector2(0, -8), p + Vector2(8, 5), p + Vector2(-8, 5), p + Vector2(0, -8)]), c, 2.5, true)
