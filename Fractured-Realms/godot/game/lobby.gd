class_name Lobby extends Control
# who plays along? up to four, each on a controller, or one of them on the keyboard. Everyone picks a hero, a weapon, a spell and a coat
const ROWS := ["Hero", "Weapon", "Spell", "Coat"]
var G: Node3D; var H: Screens; var seats: Array = []; var tilted := {}; var go := 0.0; var T := 0.0; var note := ""
func lists(s: Dictionary) -> Array: return [G.ORDER, Data.TABLE.filter(Save.owned), G.spells(), Data.COATS.keys().filter(Save.has_coat)]
func suit(s: Dictionary) -> void: s.weapon = G.HEROES[s.cls].weapon; s.spell = str(G.HEROES[s.cls].s)
func command(e: InputEvent) -> Array: # which device, and what it wants
	if e is InputEventKey and e.pressed:
		for q in [["ok", [KEY_ENTER, KEY_SPACE, KEY_E, KEY_F, KEY_KP_ENTER]], ["no", [KEY_ESCAPE, KEY_BACKSPACE]], ["up", [KEY_W, KEY_UP]], ["down", [KEY_S, KEY_DOWN]], ["left", [KEY_A, KEY_LEFT]], ["right", [KEY_D, KEY_RIGHT]]]: if (e.physical_keycode if e.physical_keycode else e.keycode) in q[1] and not (e.echo and q[0] in ["ok", "no"]): return [Keys.RIGHT if right_half(e.physical_keycode if e.physical_keycode else e.keycode) else -1, q[0]]
	if e is InputEventJoypadButton and e.pressed: return [e.device, {JOY_BUTTON_A: "ok", JOY_BUTTON_START: "ok", JOY_BUTTON_B: "no", JOY_BUTTON_DPAD_UP: "up", JOY_BUTTON_DPAD_DOWN: "down", JOY_BUTTON_DPAD_LEFT: "left", JOY_BUTTON_DPAD_RIGHT: "right"}.get(e.button_index, "")]
	if e is InputEventJoypadMotion and e.axis in [JOY_AXIS_LEFT_X, JOY_AXIS_LEFT_Y]:
		var k := Vector2i(e.device, e.axis); var was: int = tilted.get(k, 0); var now: int = int(signf(e.axis_value)) if absf(e.axis_value) > .6 else (0 if absf(e.axis_value) < .3 else was); tilted[k] = now
		if now and now != was: return [e.device, (["left", "right"] if e.axis == JOY_AXIS_LEFT_X else ["up", "down"])[int(now > 0)]]
	return []
# the first one on the keyboard may use all of it. Enter then lets a second one in, who gets the arrows, Enter and Backspace
func right_half(k: int) -> bool:
	if k in [KEY_ENTER, KEY_KP_ENTER]: return sits(-1)
	return k in [KEY_BACKSPACE, KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT] and sits(Keys.RIGHT)
func sits(dev: int) -> bool: return seats.any(func(s): return s.dev == dev)
func _input(e: InputEvent) -> void:
	var c := command(e); if c and c[1]: get_viewport().set_input_as_handled(); press(c[0], c[1])
func press(dev: int, what: String) -> void:
	var i := seats.find_custom(func(q): return q.dev == dev); note = ""
	if i < 0:
		if what == "no" and seats.is_empty(): G.title(); return
		if what == "ok" and seats.size() < 4:
			var s := {dev = dev, cls = G.ORDER[(G.ORDER.find(G.cls) + seats.size()) % G.ORDER.size()], row = 0, ready = false, wear = str(Save.coat()), pop = 1.0}; suit(s); seats.append(s); Fx.sound("power", Vector3.INF, -8)
		return
	var s: Dictionary = seats[i]; Fx.sound("tick", Vector3.INF, -8)
	if what == "no":
		if s.ready: s.ready = false
		else: seats.remove_at(i)
	elif what == "ok":
		s.ready = true; s.pop = 1.0; Fx.sound("ui"); if seats.size() == 1: note = "One more player is needed. Press A on another controller, or Enter on this keyboard."
	elif s.ready: return
	elif what in ["up", "down"]: s.row = posmod(s.row + (1 if what == "down" else -1), 4)
	else:
		var L: Array = lists(s)[s.row]; var k: String = ["cls", "weapon", "spell", "wear"][s.row]; s[k] = L[posmod(L.find(s[k]) + (1 if what == "right" else -1), L.size())]; s.pop = 1.0; if s.row == 0: suit(s)
func ready_() -> bool: return seats.size() > 1 and seats.all(func(s): return s.ready)
func _process(dt: float) -> void:
	T += dt; go = go + dt if ready_() else 0.0; for s in seats: s.pop = maxf(0, s.pop - dt * 4)
	if go > 1.2: G.seats = seats; G.hub(); return
	queue_redraw()
func _draw() -> void:
	var D: Dash = H.dash; var W := 360.0; var x0 := size.x / 2 - W * 2 - 24; var y0 := 170.0; var hh := size.y - 290
	word(Vector2(size.x / 2, 92), "Who goes in together?", 58, Hud.GOLD, true); word(Vector2(size.x / 2, 134), "One screen, up to four players. Every player needs a controller; two can share the keyboard.", 21, Hud.DIM)
	for i in 4:
		var p := Vector2(x0 + i * (W + 16), y0); var c: Color = G.TINT[i]; var on := i < seats.size(); draw_style_box(Hud.pane(Color(.016, .045, .05, .95 if on else .6), c if on else Color(.14, .24, .23), 4 if on and seats[i].ready else 2, 0), Rect2(p, Vector2(W, hh)))
		if not on:
			word(p + Vector2(W / 2, hh * .45), "Player %d" % (i + 1), 36, Hud.DIM, true); if i == seats.size(): word(p + Vector2(W / 2, hh * .45 + 44), "Press A (keyboard: Enter)" if sits(-1) and not sits(Keys.RIGHT) else ("Press A" if sits(-1) else "Press A, or the space bar"), 22, Color(Hud.PALE, .6 + .4 * sin(T * 4)))
			continue
		var s: Dictionary = seats[i]; var t: Texture2D = D.pic("res://ui/p-%s.webp" % s.cls); var z := t.get_size(); var h := hh * .335; var w := z.y * (W - 8) / h; draw_texture_rect_region(t, Rect2(p + Vector2(4, 4), Vector2(W - 8, h)), Rect2(Vector2((z.x - w) / 2, 0), Vector2(w, z.y)), Color.WHITE.lerp(c, s.pop * .25))
		word(p + Vector2(W / 2, h - 10), (Save.who() if i == 0 and Save.who() else "Player %d" % (i + 1)) + ("  (keyboard)" if s.dev < 0 else ""), 26, c, true)
		var B: Array = [G.HEROES[s.cls].n, Hero.W[s.weapon].n, Hero.AB[s.spell][0], Data.COATS[s.wear].n]; var im := ["", "res://ui/w-%s.webp" % s.weapon, "res://ui/i%d.webp" % Data.SPELL_I[s.spell], "coat"]
		for r in 4:
			var y := p.y + h + 16 + r * 66; var sel: bool = s.row == r and not s.ready; if sel: draw_style_box(Hud.pane(Color(.4, .25, .2, .55), c, 2, 0), Rect2(p.x + 10, y, W - 20, 60)); for q in [-1, 1]: var m := Vector2(p.x + W / 2 + q * (W / 2 - 26), y + 30); draw_colored_polygon(PackedVector2Array([m + Vector2(q * 9, 0), m + Vector2(-q * 5, -11), m + Vector2(-q * 5, 11)]), c)
			if r == 3: Screens.cloth(self, Vector2(p.x + 51, y + 30), Data.COATS[s.wear], .7)
			elif im[r]: draw_texture_rect(D.pic(im[r]), Rect2(p.x + 48, y + 6, 48, 48), false)
			var x := p.x + (106 if im[r] else 52); var good: bool = (r == 1 and G.suits(s.weapon, s.cls)) or (r == 2 and s.spell in G.suited(s.cls)[1]); draw_string(H.th.default_font, Vector2(x, y + 20), ROWS[r] + (", recommended" if good else ""), 0, -1, 15, Hud.GOLD if good else Hud.DIM); draw_string(H.head, Vector2(x, y + 47), B[r], 0, W - (x - p.x) - 40, 26, Hud.PALE if r else Hud.GOLD)
		var y1 := p.y + h + 290; var f: Array = Screens.coat_facts(Data.COATS[s.wear]).map(func(q): return q[0]); f.push_front(Hero.W[s.weapon].sp + ": " + Hero.W[s.weapon].spt); draw_multiline_string(H.th.default_font, Vector2(p.x + 20, y1 + 12), "\n".join([f[0], ", ".join(f.slice(1))]) if s.dev != Keys.RIGHT else "Walk: arrows. Strike: %s. Special, hook: %s. Dash, jump: %s. Spell: %s. Big move: %s. Drink: %s. Use: %s. Next weapon: %s. Dash in the side view: %s." % ["hit", "special", "dash", "ability", "ult", "flask", "use", "swap", "zip"].map(func(a): return Keys.of(a, false, Keys.RIGHT)), HORIZONTAL_ALIGNMENT_LEFT, W - 40, 17, 4, Hud.PALE)
		word(p + Vector2(W / 2, hh - 18), "Ready" if s.ready else ("A: ready    B: leave" if s.dev >= 0 else ("Enter: ready    Backspace: leave" if s.dev == Keys.RIGHT else "Space: ready    Escape: leave")), 30 if s.ready else 18, c if s.ready else Hud.DIM, s.ready)
	word(Vector2(size.x / 2, size.y - 66), "Into the workshop" if go > 0 else (note if note else "Up and down: what to change. Left and right: change it. When everyone is ready, you go in."), 34 if go > 0 else 21, Hud.GOLD if go > 0 or note else Hud.PALE, go > 0)
func word(p: Vector2, s: String, n: int, c: Color, big := false) -> void: H.dash.H = H; var f: Font = H.head if big else H.th.default_font; var w := f.get_string_size(s, 0, -1, n).x; draw_string_outline(f, p - Vector2(w / 2, 0), s, 0, -1, n, 8, Hud.LEAD); draw_string(f, p - Vector2(w / 2, 0), s, 0, -1, n, c)
