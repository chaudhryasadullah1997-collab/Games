class_name Dash extends Control
# what you see while you play: portrait, light, flow, flasks, skills, weapons on your back, the boss. All drawn here, on one sheet
const GOLD := Color(1, .8, .46); const INK := Color(.008, .02, .022); const IRON := Color(.24, .36, .35); const PALE := Color(.92, .95, .92)
var G: Node3D; var H: Hud; var hp := 1.0; var lag := 1.0; var T := 0.0; var bhp := 1.0; var blag := 1.0; var pop := {}; var was := {}; var gulp := 0.0; var tex := {}; var hit := 0.0; var last := 0.0
func pic(p: String) -> Texture2D:
	if not tex.has(p): tex[p] = load(p)
	return tex[p]
func disc(c: Vector2, r: float, t: Texture2D, mod := Color.WHITE, zoom := 1.0, at := Vector2(.5, .5)) -> void: cut(self, c, r, t, mod, zoom, at)
static func cut(ci: CanvasItem, c: Vector2, r: float, t: Texture2D, mod := Color.WHITE, zoom := 1.0, at := Vector2(.5, .5)) -> void: # a picture cut round
	if r < 1: return # too small to draw
	var P := PackedVector2Array(); var U := PackedVector2Array(); var z := t.get_size(); var k := Vector2(minf(1, z.y / z.x), minf(1, z.x / z.y)) * .5 / zoom; for i in 40: var v := Vector2.from_angle(i * TAU / 40); P.append(c + v * r); U.append(at + v * k)
	ci.draw_colored_polygon(P, mod, U, t)
func ring(c: Vector2, r: float, w: float, a: float, b: float, col: Color) -> void: draw_arc(c, r, a, b, maxi(6, int(absf(b - a) * 12)), col, w, true)
func gem(c: Vector2, r: float, col: Color, edge := INK) -> void:
	if c.length() > 1e5: return # beside the camera a place can land absurdly far away
	var P := PackedVector2Array([c + Vector2(0, -r), c + Vector2(r * .72, 0), c + Vector2(0, r), c + Vector2(-r * .72, 0)]); draw_colored_polygon(P, col); P.append(P[0]); draw_polyline(P, edge, 2, true); draw_line(c + Vector2(-r * .3, -r * .35), c + Vector2(0, -r * .72), col.lightened(.6), 2, true)
func say(p: Vector2, s: String, size := 20, col := PALE, mid := false, big := false) -> void:
	var f: Font = H.head if big else H.th.default_font; var w := f.get_string_size(s, 0, -1, size).x; if mid: p.x -= w / 2
	draw_string_outline(f, p, s, 0, -1, size, 8, INK); draw_string(f, p, s, 0, -1, size, col)
# a slanted bar with a bright edge. lag: what was just lost, still burning
func gauge(p: Vector2, w: float, h: float, v: float, l: float, col: Color, flip := 1.0) -> void:
	var s := h * .45; var quad := func(a: float, b: float, y0: float, y1: float) -> PackedVector2Array: return PackedVector2Array([p + Vector2(a + s * (1 - y0 / h) * flip, y0), p + Vector2(b + s * (1 - y0 / h) * flip, y0), p + Vector2(b + s * (1 - y1 / h) * flip, y1), p + Vector2(a + s * (1 - y1 / h) * flip, y1)])
	var O: PackedVector2Array = quad.call(-4, w + 4, -4, h + 4); draw_colored_polygon(O, Color(INK, .92)); if l > v + .002: draw_colored_polygon(quad.call(w * v, w * l, 0, h), Color(1, .9, .75, .85))
	if v > .004:
		draw_polygon(quad.call(0, w * v, 0, h), PackedColorArray([col.lightened(.18), col.lightened(.3), col, col.darkened(.35)])); draw_colored_polygon(quad.call(0, w * v, h * .12, h * .36), Color(1, 1, 1, .16)); var x := fmod(T * 130, w * 1.7); if x < w * v - 26: draw_colored_polygon(quad.call(x, x + 22, 0, h), Color(1, 1, 1, .13))
		draw_line(p + Vector2(w * v + s * flip, 0), p + Vector2(w * v, h), Color(1, 1, .9, .9), 2, true)
	O.append(O[0]); draw_polyline(O, IRON, 2, true)
func bottle(c: Vector2, k: float, on: bool, fill := 1.0) -> void:
	var P := PackedVector2Array(); for v in [Vector2(-4, -20), Vector2(4, -20), Vector2(4, -9), Vector2(11, 1), Vector2(12, 12), Vector2(7, 20), Vector2(-7, 20), Vector2(-12, 12), Vector2(-11, 1), Vector2(-4, -9)]: P.append(c + v * k)
	draw_colored_polygon(P, Color(.03, .08, .085, .85)); if on: var W := PackedVector2Array(); for v in [Vector2(-9.4, 2), Vector2(9.4, 2), Vector2(10, 12), Vector2(6, 17.6), Vector2(-6, 17.6), Vector2(-10, 12)]: W.append(c + Vector2(v.x, lerpf(17.6, v.y, fill)) * k)
	if on: draw_colored_polygon(PackedVector2Array([c + Vector2(-9.4, 1 + sin(T * 3)) * k, c + Vector2(9.4, 1 - sin(T * 3)) * k, c + Vector2(10, 12) * k, c + Vector2(6, 17.6) * k, c + Vector2(-6, 17.6) * k, c + Vector2(-10, 12) * k]), Color(1, .33, .16)); draw_circle(c + Vector2(-4, 7) * k, 2.2 * k, Color(1, .8, .5, .8))
	elif fill > .06 and fill < 1: var y := lerpf(17.6, 2, fill); var x := 6 + 4 * minf(1, fill * 3); draw_colored_polygon(PackedVector2Array([c + Vector2(-x, y) * k, c + Vector2(x, y) * k, c + Vector2(6, 17.6) * k, c + Vector2(-6, 17.6) * k]), Color(.75, .24, .13)) # it fills while you fight
	P.append(P[0]); draw_polyline(P, Color(.62, .82, .8, .9) if on else IRON, 2, true); draw_line(c + Vector2(-5, -21) * k, c + Vector2(5, -21) * k, GOLD if on else IRON, 4 * k, true)
func chip(c: Vector2, s: String) -> void: # the key that does it
	if not s: return
	s = {"Left mouse": "LMB", "Right mouse": "RMB", "Middle mouse": "MMB"}.get(s, s); var w := maxf(26, H.th.default_font.get_string_size(s, 0, -1, 17).x + 14); var b := StyleBoxFlat.new(); b.bg_color = Color(.03, .075, .08, .95); b.border_color = IRON; b.set_border_width_all(2); b.set_corner_radius_all(6); draw_style_box(b, Rect2(c.x - w / 2, c.y - 13, w, 26)); draw_string(H.th.default_font, Vector2(c.x - w / 2, c.y + 6), s, HORIZONTAL_ALIGNMENT_CENTER, w, 17, PALE)
func stone(p: Vector2, k: String) -> void: # the facet that sits in it
	if k: gem(p, 15, Loot.FACETS[k].c, GOLD); gem(p + Vector2(-3, -4), 4, Color(1, 1, 1, .75), Color(1, 1, 1, 0))
func skill(c: Vector2, r: float, id: String, t: Texture2D, name_: String, full: float, key: String, col := GOLD, slot := "") -> void:
	var ok := full >= 1; if ok and not was.get(id, true): pop[id] = 1.0; Fx.sound("tick", Vector3.INF, -10)
	was[id] = ok; var q: float = pop.get(id, 0.0); draw_circle(c, r + 6, Color(INK, .9)); disc(c, r, t, Color.WHITE if ok else Color(.42, .48, .48), .86)
	if not ok: var P := PackedVector2Array([c]); for i in 33: var a := -PI / 2 - TAU * (1 - full) * i / 32.0; P.append(c + Vector2.from_angle(a) * r)
	if not ok and full < .985: var P := PackedVector2Array([c]); for i in 33: P.append(c + Vector2.from_angle(-PI / 2 - TAU * (1 - full) * i / 32.0) * r)
	if not ok: ring(c, r + 3, 4, -PI / 2, -PI / 2 + TAU * clampf(full, 0, 1), Color(.5, .85, .8))
	else: ring(c, r + 3, 4, 0, TAU, col); ring(c, r + 8, 1.5, 0, TAU, Color(col, .45))
	if q > 0: ring(c, r + 4 + (1 - q) * 26, 5 * q, 0, TAU, Color(col, q))
	if slot: stone(c + Vector2(r * .8, -r * .72), G.facets[slot])
	chip(c + Vector2(0, r + 9), key); say(c + Vector2(0, -r - 14), name_, 19, PALE if ok else Color(.6, .68, .67), true)
func _process(dt: float) -> void:
	T += dt; gulp = maxf(0, gulp - dt * 1.6); hit = maxf(0, hit - dt * 3); for k in pop: pop[k] = maxf(0, pop[k] - dt * 2.2)
	if G.hero: var v: float = clampf(G.hero.hp / G.hero.mhp, 0, 1); if v < last - .001: hit = 1.0
	if G.hero: var v: float = clampf(G.hero.hp / G.hero.mhp, 0, 1); last = v; hp = lerpf(hp, v, 1 - exp(-dt * 16)); lag = maxf(hp, move_toward(lag, hp, dt * (.35 if hit < .2 else .0))); lag = maxf(lag, hp)
	var b: Foe = H.boss if H.boss and is_instance_valid(H.boss) and not H.boss.dead else null; if b: var v: float = b.hp / b.mhp; bhp = lerpf(bhp, v, 1 - exp(-dt * 12)); blag = maxf(bhp, move_toward(blag, bhp, dt * .12))
	else: bhp = 1; blag = 1
	queue_redraw()
# more players: a small plate for each along the bottom, their colour over their head, and a ring where somebody waits for help
func party(z: Vector2, hub: bool) -> void:
	var n: int = G.heroes.size(); var W := minf(390, (z.x - 40) / n)
	for h: Hero in G.heroes:
		var c: Color = G.TINT[h.seat]; var own: Dictionary = h.own if h != G.hero else {spell = G.spell, flasks = G.flasks, weapon = G.weapon}; var top: Vector3 = h.position + Vector3(0, 2.55, 0)
		if not G.cam.is_position_behind(top): var q: Vector2 = G.cam.unproject_position(top); if h.dead: q += Vector2(0, 40); ring(q, 30, 9, 0, TAU, Color(INK, .8)); ring(q, 30, 7, -PI / 2, -PI / 2 + TAU * maxf(.01, h.help), c); say(q + Vector2(0, 8), str(ceili(Dash.wait_(h))) if h.help > 0 else "!", 28, c, true, true)
		if not G.cam.is_position_behind(top) and not h.dead: var q: Vector2 = G.cam.unproject_position(top); draw_colored_polygon(PackedVector2Array([q + Vector2(-9, -8), q + Vector2(9, -8), q + Vector2(0, 6)]), c); say(q + Vector2(0, -14), str(h.seat + 1), 20, c, true)
		if hub: continue
		var p := Vector2(z.x / 2 - W * n / 2 + W * h.seat + 48, z.y - 62); var v := clampf(h.hp / h.mhp, 0, 1); draw_circle(p, 43, Color(INK, .9)); disc(p, 36, pic("res://ui/p-%s.webp" % h.cls), Color.WHITE if not h.dead else Color(.35, .3, .3), 1.15, Vector2(.5, .42)); ring(p, 39, 4, 0, TAU, c)
		var w := W - 170; say(p + Vector2(54, -26), h.called(), 20, c, false, true); gauge(p + Vector2(50, -16), w, 18, v, v, Color(1, .42, .13) if v > .3 else Color(1, .16, .1)); say(p + Vector2(50 + w / 2, -1), str(ceili(h.hp)), 16, PALE, true); gauge(p + Vector2(47, 9), w * .7, 7, h.ult / 100, h.ult / 100, Color(.25, .85, .78))
		for i in maxi(1, int(h.D.da) + int(h.up.dash)): gem(p + Vector2(56 + i * 17, 33), 7, Color(.5, .95, .88) if i < h.dashes else Color(.04, .1, .1), IRON)
		bottle(p + Vector2(50 + w - 20, 30), .62, int(own.get("flasks", 0)) > 0); say(p + Vector2(50 + w - 8, 38), str(own.get("flasks", 0)), 18, PALE)
		var sp: String = own.get("spell", "boot"); var hook: bool = G.L.has("hook")
		for q in [[0, pic("res://ui/w-%s.webp" % h.weapon), 1.0 if hook else 1 - h.scd / (h.w.scd * h.up.cd)], [1, pic("res://ui/i%d.webp" % Data.SPELL_I[sp]), 1 - h.ecd / (Hero.AB[sp][2] * h.up.cd)]]: var m := p + Vector2(W - 92, -16 + q[0] * 40); var ok: bool = q[2] >= 1; draw_circle(m, 19, Color(INK, .9)); disc(m, 16, q[1], Color.WHITE if ok else Color(.4, .46, .46), .86); ring(m, 18, 3, -PI / 2, -PI / 2 + TAU * clampf(q[2], 0, 1), GOLD if ok else Color(.5, .85, .8))
# who is about to strike from outside the picture, and where the last ones are
func edges(z: Vector2) -> void:
	var M := Rect2(Vector2(46, 46), z - Vector2(92, 92)); var few: bool = G.foes.size() < 4 and G.queue.is_empty()
	for f: Foe in G.foes:
		var hot: bool = f.state == "wind" or f.lunge; if f.dead or not (hot or few): continue
		var w := f.position + Vector3(0, f.tall * .5, 0); var back: bool = G.cam.is_position_behind(w); var q: Vector2 = G.cam.unproject_position(w); if back: q = z - q
		if M.has_point(q) and not back: continue
		arrow(M, z, q, hot)
	for w in G.task.marks(): var back: bool = G.cam.is_position_behind(w); var q: Vector2 = G.cam.unproject_position(w); if back: q = z - q; if back or not M.has_point(q): arrow(M, z, q, false)
	for f: Foe in G.foes: # a cracked one: dash through it
		if f.dead or f.cracked <= 0: continue
		var q: Vector2 = G.cam.unproject_position(f.position + Vector3(0, f.tall + .9, 0)); var u := 1 + .16 * sin(T * 12); gem(q, 19 * u, GOLD, INK); gem(q, 9 * u, Color(1, .97, .85), GOLD); if not G.touch and G.heroes.size() < 2: chip(q + Vector2(0, -38), H.key("dash"))
func arrow(M: Rect2, z: Vector2, q: Vector2, hot: bool) -> void:
		var d := (q - z / 2).normalized(); var t := minf(M.size.x / 2 / maxf(absf(d.x), .001), M.size.y / 2 / maxf(absf(d.y), .001)); var c := z / 2 + d * t; var o := d.orthogonal(); var col := Color(1, .27, .18) if hot else GOLD; var k := 1.0 + (.18 * sin(T * 16) if hot else 0.0)
		var P := PackedVector2Array([c + d * 20 * k, c - d * 9 * k + o * 17 * k, c - d * 2 * k, c - d * 9 * k - o * 17 * k]); draw_colored_polygon(P, col); P.append(P[0]); draw_polyline(P, INK, 3, true)
static func wait_(h: Hero) -> float: return (1 - h.help) / .45
func steps(z: Vector2) -> void: # the first visit: what to do now, what is done
	var p := Vector2(36, z.y * .3); draw_rect(Rect2(p - Vector2(18, 50), Vector2(392, 74 + G.STEPS.size() * 44)), Color(INK, .82)); draw_rect(Rect2(p - Vector2(18, 50), Vector2(392, 74 + G.STEPS.size() * 44)), Color(GOLD, .6), false, 2); say(p + Vector2(0, -12), "First steps", 30, GOLD, false, true)
	for i in G.STEPS.size():
		var y := p + Vector2(12, 34 + i * 44); var now: bool = i == G.done_i; var a: String = G.STEPS[i][0]; gem(y + Vector2(0, -7), 12 + (3 * sin(T * 6) if now else 0.0), GOLD if i < G.done_i else (Color(.5, .95, .88) if now else Color(.04, .1, .1)), IRON)
		say(y + Vector2(28, 0), G.STEPS[i][1], 23, PALE if now else (GOLD if i < G.done_i else Color(.55, .62, .6)))
		if a != "move" and i >= G.done_i: chip(y + Vector2(320, -7), H.key(a))
func _draw() -> void:
	var h: Hero = G.hero; if not h or not is_instance_valid(h): return
	var z := size; var touch: bool = G.touch; var hub: bool = G.state == "hub" and not G.trying(); var c := Vector2(92, 92) if touch else Vector2(100, z.y - 104); var R := 54.0 if touch else 64.0
	if G.heroes.size() > 1: party(z, hub)
	if not hub and G.heroes.size() < 2:
		# portrait, with the flow running round it
		draw_circle(c, R + 13, Color(INK, .88)); ring(c, R + 11, 2, 0, TAU, IRON); disc(c, R, pic("res://ui/p-%s.webp" % h.cls), Color(1, 1 - hit * .6, 1 - hit * .6), 1.15, Vector2(.5, .42)); ring(c, R + 5, 7, 0, TAU, Color(.02, .06, .065)); var fl: float = h.flow / 100; if fl > .01: ring(c, R + 5, 6, PI / 2, PI / 2 + TAU * fl, Color(1, .82, .42) if fl < .7 else Color(1, .95, .7)); if fl > .7: ring(c, R + 11 + sin(T * 9) * 1.5, 3, 0, TAU, Color(1, .75, .3, .5))
		for i in 4: gem(c + Vector2.from_angle(PI / 4 + i * PI / 2) * (R + 12), 7, GOLD.darkened(.2))
		var x := c.x + R + 22; var y := c.y - 22; var W := 330.0 if touch else 400.0; say(Vector2(x + 16, y - 10), h.called(), 25, GOLD, false, true); gauge(Vector2(x, y), W, 28, hp, lag, Color(1, .42, .13) if hp > .3 else Color(1, .16, .1).lerp(Color(1, .5, .3), sin(T * 9) * .5 + .5)); say(Vector2(x + W / 2, y + 21), "%d / %d" % [ceili(h.hp), roundi(h.mhp)], 21, PALE, true)
		gauge(Vector2(x - 6, y + 38), W * .72, 10, h.ult / 100, h.ult / 100, Color(.25, .85, .78) if h.ult < 100 else Color(.7, 1, .95).lerp(Color(.3, .9, .85), sin(T * 7) * .5 + .5)); var most := maxi(1, int(h.D.da) + int(h.up.dash)); for i in most: gem(Vector2(x + 10 + i * 24, y + 68), 10, Color(.5, .95, .88) if i < h.dashes else Color(.04, .1, .1), IRON)
		for i in G.most_flasks(): var on: bool = i < G.flasks; bottle(Vector2(x + W - 22 - (G.most_flasks() - 1 - i) * 34, y + 72) + (Vector2(0, -8 * sin(gulp * PI)) if on else Vector2.ZERO), 1.0 + (.15 * gulp if on else 0.0), on, G.sips if i == G.flasks else 0.0)
		if not touch: chip(Vector2(x + W + 22, y + 74), H.key("flask"))
		if h.drink > 0: ring(c, R + 20, 5, -PI / 2, -PI / 2 + TAU * (1 - h.drink / .7), Color(1, .4, .2))
		if not touch:
			var hook: bool = G.L.has("hook"); var s := Vector2(z.x - 92, z.y - 96); skill(s, 50, "ult", pic("res://ui/i19.webp"), Hero.UL[h.cls], h.ult / 100, H.key("ult"), Color(.6, 1, .95)); skill(s + Vector2(-140, 8), 42, "ability", pic("res://ui/i%d.webp" % Data.SPELL_I[G.spell]), Hero.AB[G.spell][0], 1 - h.ecd / h.spell_cd(), H.key("ability"), GOLD, "spell"); skill(s + Vector2(-270, 8), 42, "special", pic("res://ui/w-%s.webp" % G.weapon) if not hook else pic("res://ui/i26.webp"), "Hook" if hook else h.w.sp, 1.0 if hook else 1 - h.scd / h.special_cd(), H.key("special"), GOLD, "special"); if G.facets.hit: stone(Vector2(c.x + 46, c.y - 46), G.facets.hit)
			for i in G.bag.size(): var q := s + Vector2(-388 - i * 74, 22); draw_circle(q, 32, Color(INK, .85)); ring(q, 32, 2, 0, TAU, IRON); var t := pic("res://ui/w-%s.webp" % G.bag[i]); draw_texture_rect(t, Rect2(q - Vector2(26, 26), Vector2(52, 52)), false); if i == 0: chip(q + Vector2(0, 36), H.key("swap"))
			skill(s + Vector2(-382, -70), 30, "throw", pic("res://ui/w-%s.webp" % G.weapon), "Throw", 1 - h.toss_cd / 4, H.key("throw"), Color(.75, .85, .9))
	if G.state == "play" or G.trying(): edges(z)
	if G.state == "hub" and G.done_i < G.STEPS.size(): steps(z)
	var b: Foe = H.boss if H.boss and is_instance_valid(H.boss) and not H.boss.dead else null
	if b and not hub: var w := 520.0 if touch else 760.0; var p := Vector2(z.x / 2 - w / 2, 58); say(Vector2(z.x / 2, 44), b.D.n, 38, Color(.95, .92, .86), true, true); gauge(p, w, 18, bhp, blag, Color(.72, .12, .1) if not b.low else Color(1, .35, .1)); for s in [-1, 1]: var e := Vector2(z.x / 2 + s * (w / 2 + 20), 67); gem(e, 14, GOLD); gem(e + Vector2(s * 18, 0), 7, GOLD.darkened(.3)); gem(p + Vector2(w * (1.5 + s * .5) / 3, 9), 9, IRON if bhp < (1.5 + s * .5) / 3 else GOLD) # the two marks: there the hall changes
	if b and not hub: var w := 520.0 if touch else 760.0; draw_line(Vector2(z.x / 2, 56), Vector2(z.x / 2, 78), Color(INK, .9), 3)
