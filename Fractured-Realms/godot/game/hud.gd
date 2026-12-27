class_name Hud extends CanvasLayer
# Everything flat: health, cooldowns, menus. Dark wet iron with a warm edge, like the lanterns in the hall.
const GOLD := Color(1, .8, .46); const LEAD := Color(.008, .02, .022); const PALE := Color(.92, .95, .92); const DIM := Color(.7, .8, .78)
var G: Node3D; var th := Theme.new(); var game: Control; var menu: Control; var dash: Dash; var boss: Foe; var red: ColorRect; var toast_box: VBoxContainer; var wide: Label; var head: Font = load("res://ui/grenze.ttf"); var how: Label; var fade: ColorRect; var pop: Control; var here := {}; var signs: HBoxContainer; var signs_n := -1; var coins: Label; var clock: Label

static func pane(bg: Color, edge := LEAD, w := 3, pad := 14, round := 5) -> StyleBoxFlat:
	var s := StyleBoxFlat.new(); s.bg_color = bg; s.border_color = edge; s.set_border_width_all(w); s.set_corner_radius_all(round); s.set_content_margin_all(pad); s.anti_aliasing = true; s.shadow_color = Color(0, 0, 0, .35); s.shadow_size = 6; return s
func _ready() -> void:
	process_mode = Node.PROCESS_MODE_ALWAYS; th.default_font = load("res://ui/a5.ttf"); th.default_font_size = 22
	th.set_color("font_color", "Label", PALE); th.set_stylebox("panel", "PanelContainer", pane(Color(.016, .045, .05, .9), Color(.2, .34, .33), 2, 22))
	for q in [["normal", Color(.03, .085, .09, .92), Color(.2, .34, .33)], ["hover", Color(.07, .17, .17, .96), GOLD], ["pressed", Color(.4, .25, .2, .98), GOLD], ["focus", Color(0, 0, 0, 0), GOLD], ["disabled", Color(.02, .04, .045, .8), LEAD]]: th.set_stylebox(q[0], "Button", pane(q[1], q[2], 2, 12))
	th.set_font("font", "Button", load("res://ui/a8.ttf")); th.set_color("font_color", "Button", PALE); th.set_color("font_hover_color", "Button", Color.WHITE)
	th.set_stylebox("background", "ProgressBar", pane(Color(.01, .03, .034, .9), LEAD, 3, 0, 4)); th.set_stylebox("fill", "ProgressBar", pane(Color(1, .55, .2), Color(1, .8, .5), 1, 0, 3))
	fade = ColorRect.new(); fade.color = Color(.01, .01, .025); full(fade); fade.mouse_filter = Control.MOUSE_FILTER_IGNORE; fade.z_index = 50; add_child(fade); create_tween().tween_property(fade, "color:a", 0.0, 1.2)
	build_game(); build_exit(); menu = Control.new(); full(menu); menu.theme = th; add_child(menu); get_tree().process_frame.connect(fit_in)
func full(c: Control) -> void: c.set_anchors_preset(Control.PRESET_FULL_RECT)
func label(t: String, size := 22, col := PALE, big := false) -> Label:
	var l := Label.new(); l.text = t; l.add_theme_font_size_override("font_size", maxi(size, 18)); l.add_theme_color_override("font_color", col); if big: l.add_theme_font_override("font", head)
	return l
func text(t: String, w: float, size := 20, col := DIM) -> Label: var l := label(t, size, col); l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; l.custom_minimum_size.x = w; return l
func button(t: String, f: Callable, size := 24) -> Button:
	var b := Button.new(); b.text = t; b.add_theme_font_size_override("font_size", size); b.pressed.connect(func(): Fx.sound("ui"); f.call()); b.mouse_entered.connect(func(): Fx.sound("tick", Vector3.INF, -14)); return b
func at(c: Control, x: float, y: float, ax := 0.0, ay := 0.0) -> Control: # x,y from a corner or edge
	c.anchor_left = ax; c.anchor_right = ax; c.anchor_top = ay; c.anchor_bottom = ay; c.offset_left = x; c.offset_top = y; c.offset_right = x; c.offset_bottom = y
	c.grow_horizontal = Control.GROW_DIRECTION_BEGIN if ax == 1 else (Control.GROW_DIRECTION_BOTH if ax == .5 else Control.GROW_DIRECTION_END); c.grow_vertical = Control.GROW_DIRECTION_BEGIN if ay == 1 else (Control.GROW_DIRECTION_BOTH if ay == .5 else Control.GROW_DIRECTION_END); return c
func col(gap := 10) -> VBoxContainer: var v := VBoxContainer.new(); v.add_theme_constant_override("separation", gap); return v
func row(gap := 10) -> HBoxContainer: var v := HBoxContainer.new(); v.add_theme_constant_override("separation", gap); return v
func pic(path: String, w: float, h: float, cover := false) -> TextureRect: var t := TextureRect.new(); t.texture = load(path); t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_COVERED if cover else TextureRect.STRETCH_KEEP_ASPECT_CENTERED; t.custom_minimum_size = Vector2(w, h); t.clip_contents = true; t.mouse_filter = Control.MOUSE_FILTER_IGNORE; return t
func gauge(w: float, h: float, c: Color) -> ProgressBar: var p := ProgressBar.new(); p.show_percentage = false; p.custom_minimum_size = Vector2(w, h); p.max_value = 100; p.step = .01; p.add_theme_stylebox_override("fill", pane(c, c.lightened(.35), 1, 0, 3)); return p
func close() -> void: for c in menu.get_children(): c.queue_free()
func inset() -> void: # keep clear of the camera hole and round corners of a phone
	var a := DisplayServer.get_display_safe_area(); var w := DisplayServer.screen_get_size(); if w.x < 1: return
	var d := maxf(a.position.x, w.x - a.end.x) * get_viewport().get_visible_rect().size.x / w.x; for c in [game, menu]: c.offset_left = d; c.offset_right = -d
	red.offset_left = -d; red.offset_right = d
func fit_in() -> void: # a panel taller than the screen, on a phone, is made smaller, so that its last button is always there
	for P in menu.get_children():
		if not P is PanelContainer and not P.has_meta("fit"): continue
		var k: float = minf(1, minf((menu.size.y - 24) / maxf(1, P.size.y), (menu.size.x - 24) / maxf(1, P.size.x))); P.pivot_offset = P.size * Vector2(P.anchor_left, P.anchor_top); P.scale = Vector2(k, k)
func open(show_game := false) -> void:
	if G.touch: inset()
	if G.state in ["hub", "shop", "dress"] and not show_game: hush() # else what is said lies over the menu
	close(); asked = false; back_to = Callable(); exit.text = "Menu" if show_game and G.state != "pause" else "Quit  X"; exit.visible = not (G.touch and exit.text == "Menu"); game.visible = show_game; if is_instance_valid(note_): note_.queue_free()
	for c in toast_box.get_children(): c.queue_free()

# ---------- while playing ----------
# always in the corner: the way out. twice, so that nobody leaves by accident
var mini: Control; var exit: Button; var asked := false; var back_to := Callable() # where B and Escape lead from this menu
func lobby_on() -> bool: return G.state == "lobby"
func build_exit() -> void:
	exit = button("Quit  X", func() -> void:
		if exit.text == "Menu": G.back(false)
		elif asked: G.quit()
		else: asked = true; exit.text = "Sure? Press again", 19)
	exit.focus_mode = Control.FOCUS_NONE; exit.theme = th; exit.z_index = 40; at(exit, -20, 16, 1, 0); add_child(exit)
func build_game() -> void:
	game = Control.new(); full(game); game.theme = th; game.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(game); game.visible = false
	red = ColorRect.new(); full(red); red.mouse_filter = Control.MOUSE_FILTER_IGNORE; red.color = Color.WHITE; var m := ShaderMaterial.new(); m.shader = Shader.new(); m.shader.code = "shader_type canvas_item; uniform float k = 0.; uniform float low = 0.; void fragment(){ vec2 u = UV * 2. - 1.; float v = dot(u, u); COLOR = vec4(mix(vec3(.01,.01,.03), vec3(.75,.05,.04), clamp(k + low, 0., 1.)), smoothstep(.7, 2., v) * (.55 + k * .5 + low * .3)); }"; red.material = m; game.add_child(red)
	dash = Dash.new(); dash.G = G; dash.H = self; full(dash); dash.mouse_filter = Control.MOUSE_FILTER_IGNORE; game.add_child(dash); signs = row(4); at(signs, 34, -196, 0, 1); game.add_child(signs)
	var cr := row(6); at(cr, 34, 24); game.add_child(cr); cr.add_child(pic("res://ui/i24.webp", 40, 40)); coins = label("0", 30, Color(.7, 1, .95), true); cr.add_child(coins)
	clock = label("", 42, GOLD, true); at(clock, 0, 62, .5, 0); clock.add_theme_constant_override("outline_size", 12); clock.add_theme_color_override("font_outline_color", LEAD); game.add_child(clock)
	if G.touch: at(signs, 34, 186); at(cr, 520, 24); var t := Touch.new(); t.G = G; full(t); t.mouse_filter = Control.MOUSE_FILTER_IGNORE; game.add_child(t)
	wide = label("", 22, DIM); at(wide, -190 if G.touch else -120, 34 if G.touch else 24, 1, 0); game.add_child(wide); mini = Chart.small_one(G); at(mini, -18, 104 if G.touch else 66, 1, 0); game.add_child(mini); how = label("", 18, PALE); for l in [how, wide]: l.add_theme_constant_override("outline_size", 8); l.add_theme_color_override("font_outline_color", LEAD)
	at(how, 34, 76); game.add_child(how)
	toast_box = col(0); at(toast_box, 0, 116 if G.touch else 128, .5, 0); add_child(toast_box); toast_box.theme = th
func tip(a: String, b: String) -> void: # in a fight nothing stands in the middle of the picture: a small card at the side
	if is_instance_valid(note_): note_.queue_free()
	var p := PanelContainer.new(); p.theme = th; p.mouse_filter = Control.MOUSE_FILTER_IGNORE; var s := pane(Color(.012, .03, .034, .82), Color(.2, .34, .33), 2, 12); s.border_width_left = 5; s.border_color = GOLD.darkened(.2); p.add_theme_stylebox_override("panel", s); at(p, 30, 236 if G.touch else 120); var v := col(2); p.add_child(v); v.add_child(label(a, 26, GOLD, true)); if b: v.add_child(text(b, 300, 19, PALE))
	add_child(p); note_ = p; p.modulate.a = 0; var t := p.create_tween(); t.tween_property(p, "modulate:a", 1.0, .2); t.tween_interval(4.6); t.tween_property(p, "modulate:a", 0.0, .5); t.tween_callback(p.queue_free)
var note_: PanelContainer
func loud(a: String, b: String) -> void: # a boss changes the hall: high up, short, gone
	for c in toast_box.get_children(): c.queue_free()
	var v := col(0); toast_box.add_child(v); for q in [[a, 46 if G.touch else 58, Color(1, .42, .26)], [b, 21 if G.touch else 24, PALE]]: var l := label(q[0], q[1], q[2], q[1] > 30); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.add_theme_constant_override("outline_size", 12); l.add_theme_color_override("font_outline_color", LEAD); v.add_child(l)
	var t := v.create_tween(); t.tween_interval(2.0); t.tween_property(v, "modulate:a", 0.0, .5); t.tween_callback(v.queue_free)
func toast(a: String, b := "") -> void:
	if G.fight and G.state == "play" and G.hall >= 0: tip(a, b); return
	for c in toast_box.get_children(): c.queue_free()
	var v := col(0); toast_box.add_child(v); var x := label(a, 38 if G.touch else 54, GOLD, true); var y := label(b, 21 if G.touch else 25, PALE); for l in [x, y]: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.add_theme_constant_override("outline_size", 10); l.add_theme_color_override("font_outline_color", LEAD); v.add_child(l)
	if (G.realm is Arena or G.realm is Theatre) and G.state != "hub": var g := TextureRect.new(); var q := GradientTexture2D.new(); q.width = 256; q.height = 64; q.fill = GradientTexture2D.FILL_RADIAL; q.fill_from = Vector2(.5, .5); q.fill_to = Vector2(1, .5); q.gradient = Gradient.new(); q.gradient.colors = PackedColorArray([Color(.03, .025, .035, .86), Color(.03, .025, .035, 0)]); q.gradient.offsets = PackedFloat32Array([.45, 1]); g.texture = q; g.show_behind_parent = true; g.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); g.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; x.add_child(g); g.offset_left = -160; g.offset_right = 160; g.offset_top = -14; g.offset_bottom = 52 # on white paper they need a shadow
	v.modulate.a = 0; var t := v.create_tween(); t.tween_property(v, "modulate:a", 1.0, .35); t.tween_interval(3.2); t.tween_property(v, "modulate:a", 0.0, .6); t.tween_callback(v.queue_free)
var strips: Control
func film(a := "", b := "") -> void: # black above and below, and who it is
	if strips: strips.queue_free(); strips = null
	game.visible = a == ""; if a == "": return
	for c in toast_box.get_children(): c.queue_free()
	strips = Control.new(); full(strips); strips.theme = th; strips.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(strips); var z: Vector2 = get_viewport().get_visible_rect().size; var h := z.y * .12; var tw := strips.create_tween().set_parallel()
	for s in 2: var r := ColorRect.new(); r.color = Color(.005, .008, .01); r.mouse_filter = Control.MOUSE_FILTER_IGNORE; strips.add_child(r); r.size = Vector2(z.x, h); r.position.y = -h if s == 0 else z.y; tw.tween_property(r, "position:y", 0.0 if s == 0 else z.y - h, .35).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_CUBIC)
	var v := col(0); strips.add_child(v); at(v, 0, -190, .5, 1); var L := [label(a, 84, GOLD, true), label(b, 27, PALE)]; for l in L: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.add_theme_constant_override("outline_size", 12); l.add_theme_color_override("font_outline_color", LEAD); v.add_child(l)
	v.modulate.a = 0; tw.tween_property(v, "modulate:a", 1.0, .4).set_delay(.55)
var said: Control
func speak(who: String, t: String, secs: float) -> void: # what a voice says, at the foot of the picture
	if is_instance_valid(said): said.queue_free()
	said = col(0); said.theme = th; at(said, 0, -176, .5, 1); said.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(said); var L := ([label(who, 21, GOLD)] if who else []) + [text(t, 760, 27, PALE)]
	for l in L: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.add_theme_constant_override("outline_size", 11); l.add_theme_color_override("font_outline_color", LEAD); said.add_child(l)
	said.modulate.a = 0; var w := said.create_tween(); w.tween_property(said, "modulate:a", 1.0, .25); w.tween_interval(secs); w.tween_property(said, "modulate:a", 0.0, .5); w.tween_callback(said.queue_free)
func hush() -> void: Fx.mouth.stop(); if is_instance_valid(said): said.queue_free()
func scene(img: String, name_: String, line: String, then: Callable, by_ := "") -> void: # one painted moment of that night, told aloud
	open(); hush(); G.state = "memory"; back_to = then; var bg := ColorRect.new(); bg.color = Color(.006, .012, .016); full(bg); menu.add_child(bg); var im := pic("res://mem/%s.webp" % img, 0, 0, true); full(im); menu.add_child(im); im.pivot_offset = get_viewport().get_visible_rect().size * Vector2(.5, .4); var secs := Fx.say(line)
	var w := im.create_tween().set_parallel(); w.tween_property(im, "modulate", Color.WHITE, 1.2).from(Color(1, 1, 1, 0)); w.tween_property(im, "scale", Vector2.ONE * 1.1, maxf(secs, 9) + 3).from(Vector2.ONE); var sh := pic("res://ui/shade.webp", 0, 0); sh.stretch_mode = TextureRect.STRETCH_SCALE; full(sh); menu.add_child(sh)
	var v := col(8); at(v, 90, -64, 0, 1); menu.add_child(v); if by_: v.add_child(label(by_, 24, GOLD))
	v.add_child(label(name_, 76, PALE, true)); var t := text(Story.LINES[line], 820, 28, PALE); v.add_child(t)
	for l in v.get_children(): l.add_theme_constant_override("outline_size", 14); l.add_theme_color_override("font_outline_color", Color(.004, .01, .012))
	t.visible_characters_behavior = TextServer.VC_CHARS_AFTER_SHAPING; t.visible_ratio = 0; t.create_tween().tween_property(t, "visible_ratio", 1.0, maxf(secs * .92, 2)).set_delay(.3); var b := button("Go on", then, 26); b.custom_minimum_size.x = 210; b.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN; v.add_child(b); v.modulate.a = 0; v.create_tween().tween_property(v, "modulate:a", 1.0, .8).set_delay(.4); first(b)
func ending(then: Callable) -> void: # what to do with her window
	G.state = "memory"; open(); var bg := pic("res://mem/open.webp", 0, 0, true); bg.modulate = Color(.16, .2, .22); full(bg); menu.add_child(bg); var v := box("What do you do with the window?"); var all: bool = Story.found() == Story.TITLES.size(); var r := row(26); v.add_child(r); var one: Button
	for q in [["mend", "Mend the window", "One evening, whole again. Nobody drowns. Nobody grows older."], ["open", "Open the window", "Let the morning in, and see who walks out into it." if all else "You do not know her daughter's name yet. Find all seven memories: %d of 7." % Story.found()]]:
		var b := button("", then.bind(q[0])); b.custom_minimum_size = Vector2(460, 400); b.disabled = q[0] == "open" and not all; var c := col(10); full(c); c.offset_left = 14; c.offset_right = -14; c.offset_top = 14; c.mouse_filter = Control.MOUSE_FILTER_IGNORE; var p := pic("res://mem/%s.webp" % q[0], 430, 240, true); c.add_child(p); var n := label(q[1], 36, GOLD, true); var t := text(q[2], 420, 21, PALE); for l in [n, t]: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; c.add_child(l)
		c.modulate = Color(.4, .45, .45) if b.disabled else Color.WHITE; t.modulate = Color(2, 2, 2) if b.disabled else Color.WHITE; b.add_child(c); r.add_child(b); if not b.disabled: one = b
	first(one)
func sting() -> void: red.create_tween().tween_method(func(k): red.material.set_shader_parameter("k", k), 1.0, 0.0, .5)
func key(a: String) -> String: return "" if G.touch else ("LT" if G.pad and G.side and a == "ability" and "a:4" in Keys.now.ability else Keys.of("ability" if a == "use" and G.hero.dev != Keys.RIGHT else a, G.pad, G.hero.dev))
func tick(dt: float) -> void:
	if not game.visible or not G.hero: return
	var hub: bool = G.state == "hub"; coins.text = str(Save.glass() if hub else G.glass); clock.visible = not G.trial.is_empty() or G.fight and G.task.words() != ""; clock.text = G.task.words() if G.trial.is_empty() else str(ceili(G.trial.t)) + ("" if G.trial.k == "time" else "   %d of %d" % [G.trial.n, G.trial.goal]); clock.modulate = Color(1, .4, .3) if G.trial.get("t", 99) < 10 else Color.WHITE
	red.material.set_shader_parameter("low", clampf(.35 - G.hero.hp / G.hero.mhp, 0, .35) * 2); if signs_n != G.boons.size() * 100 + G.curses.size(): show_signs()
	mini.visible = not hub and opt_map(); place_pop(); var on: bool = boss != null and is_instance_valid(boss) and not boss.dead; var left: int = G.foes.size() + G.queue.size(); wide.text = "" if hub else "%s%s" % [G.L.n, "" if on or left == 0 else "   %d left" % left]; how.visible = not G.touch and not on and (hub or G.hall < 1 and G.depth() == 0) and int(Save.get_("n_runs", 0)) < 3; if how.visible: how.text = hint(hub)
func hint(hub: bool) -> String: # which button does what, as it is set now
	var A := [["use", "use"], ["bag", "bag"], ["pause", "menu"]] if hub else ([["jump", "jump, twice in the air"], ["dash", "dash"], ["hit", "strike"], ["special", "hold to hook on" if G.L.has("hook") else "special"], ["ability", "spell"], ["flask", "drink"]] if G.side else [["hit", "strike"], ["dash", "dash"], ["special", "special"], ["ability", "spell"], ["ult", "big move"], ["flask", "drink"], ["bag", "bag"], ["map", "map"]])
	var t := "Left stick move" if G.pad else "%s %s %s %s move" % ["up", "left", "down", "right"].map(func(a): return Keys.of(a, false))
	for a in A: t += "    %s %s" % [zip_name() if a[0] == "dash" and G.side else Keys.of(a[0], G.pad), a[1]]
	return t
func zip_name() -> String:
	for b in Keys.now.dash: if b not in Keys.now.jump and Keys.pads(b) == G.pad: return Keys.label(b)
	return Keys.label("p:1" if G.pad else "k:4194325")
var full_pip := pane(Color(.5, .92, .86), Color(.86, 1, .97), 1, 0, 3); var empty_pip := pane(Color(.02, .06, .065, .9), LEAD, 2, 0, 3)
func play() -> void: open(true); boss = null; popup(G.near)
func badge(i: int, w := 40) -> TextureRect: return pic("res://ui/i%d.webp" % i, w, w)
func show_signs() -> void: # the lights you carry, and the curses in red
	signs_n = G.boons.size() * 100 + G.curses.size(); for c in signs.get_children(): c.queue_free()
	var seen := {}; for b in G.boons: seen[b] = seen.get(b, 0) + 1
	for b in seen: var p := badge(Data.BOONS[b].i, 34); signs.add_child(p); if seen[b] > 1: var n := label(str(seen[b]), 18, GOLD); n.add_theme_constant_override("outline_size", 6); n.add_theme_color_override("font_outline_color", LEAD); p.add_child(n); n.position = Vector2(22, 14)
	for b in G.curses: var p := badge(Data.CURSES[b].i, 34); p.modulate = Color(1, .3, .3); signs.add_child(p)
# ---------- the card of what you stand beside ----------
static func stats(n: String) -> Array: # damage in a second, how far, how fast, how hard it cracks
	var W: Dictionary = Hero.W[n]; if W.k == "melee": var d := 0.0; var t := 0.0; var po := 0.0; var far := 0.0; for i in W.hits.size(): d += W.hits[i][2]; t += W.tm[i][1] * (.68 if i < W.hits.size() - 1 else .9); po += W.hits[i][4]; far = maxf(far, W.hits[i][0]); if i == W.hits.size() - 1: return [d / t, far / 62, W.hits.size() / t, po / t]
	if W.has("hold"): return [100.0 / W.hold if n == "maul" else 56.0 / W.hold, 2.2 if n == "maul" else 14.0, 1 / (W.hold + .2), 9.0 if n == "maul" else 3.6]
	return [W.d * W.rate * (1.5 if W.R else 1.0) * (1 + .6 * (W.get("fan", [0]).size() - 1)) * (1.4 if W.shot == "disc" else 1.0), {beam = 9.0, ring = 3.8, ray = 15.0, disc = 6.0}.get(W.shot, W.v * W.life / 62), W.rate, {fire = 2.2, needle = 2.1, ring = 1.8, bolt = 1.9, beam = 3.5, ray = 3.0, disc = 3.2, bubble = 2.4}.get(W.shot, 1.8)]
func weapon_card(n: String, found := false, M := {}) -> Control:
	var W: Dictionary = Hero.W[n]; var P := PanelContainer.new(); var v := col(9); P.add_child(v); var free: bool = found or Save.owned(n); var hd := row(14); v.add_child(hd); hd.add_child(pic("res://ui/w-%s.webp" % n, 84, 84)); var hc := col(-4); hd.add_child(hc); var r_: int = M.get("r", 0); hc.add_child(label(Loot.name_(n, M), 44 if r_ < 2 else 38, Loot.colour(M) if r_ else W.c.lightened(.25), true)); if r_ > 1: hc.add_child(label(W.n if r_ == 3 else "", 19, PALE))
	var lv := Save.forged(n); hc.add_child(label("Forged %d of %d, hurts %d%% more" % [lv, Data.FORGE, lv * 8] if lv else "Not forged yet", 18, GOLD if lv else DIM)); var S := stats(n); var g := GridContainer.new(); g.columns = 3; g.add_theme_constant_override("h_separation", 14); v.add_child(g)
	var kn := Save.skill(n); var had := int(Save.get_("k_" + n, 0)); v.add_child(label(("Knows: " + ", ".join(Data.LEARN.slice(0, kn).map(func(q): return q[1])) + ". " if kn else "") + ("%d of %d for: %s" % [had, Data.LEARN[kn][0], Data.LEARN[kn][1]] if kn < 3 else ""), 17, Color(.7, 1, .95)))
	if n != G.weapon or found: for q in v.get_children(): v.remove_child(q); q.queue_free() # the name and picture stand in the comparison
	if n != G.weapon or found: v.add_child(versus([[G.weapon, G.made.get(G.weapon, {}), "In your hand"], [n, M, "This one" + (", forged %d" % lv if lv else "")]], 190)); v.add_child(text(verdict(G.weapon, G.made.get(G.weapon, {}), n, M), 430, 19, GOLD))
	else: S = sheet(n, M); for q in RATED: var b := gauge(170, 13, q[1]); b.value = S[q[2]] * q[3]; b.size_flags_vertical = Control.SIZE_SHRINK_CENTER; g.add_child(label(q[0], 20, DIM)); g.add_child(b); g.add_child(label(q[4] % S[q[2]], 18))
	for t in Loot.words(M): var h := row(8); h.add_child(label("+", 20, Loot.colour(M))); h.add_child(label(t, 20, PALE)); v.add_child(h)
	if r_ == 3: v.add_child(text(Loot.NAMED[n].t, 420, 21, Loot.KIND[3][1].lightened(.25))); v.add_child(text(Loot.NAMED[n].l, 420, 17, DIM))
	v.add_child(HSeparator.new()); var r := row(10); r.add_child(badge(35, 46)); var c := col(0); c.add_child(label(W.sp, 24)); c.add_child(text(W.spt, 350, 18)); r.add_child(c); v.add_child(r); v.add_child(label("Works well with", 18, GOLD)); var pr := row(16); v.add_child(pr); var a: Array = Data.PAIR[n]
	for q in [[Data.SPELL_I[a[0]], Hero.AB[a[0]][0]], [Data.BOONS[a[1]].i, Data.BOONS[a[1]].n]]: var h := row(6); h.add_child(badge(q[0], 38)); h.add_child(label(q[1], 20)); pr.add_child(h)
	var own: String = Data.owner_of(n); v.add_child(label("%s. %s" % [Data.WAY[n][0], "Only the %s can lift it" % G.HEROES[own].n], 19, GOLD)); v.add_child(text(Data.WAY[n][1], 420, 18))
	if own != G.cls: v.add_child(HSeparator.new()); v.add_child(use_line("It will not let you lift it", true)); return P
	v.add_child(HSeparator.new()); v.add_child(use_line("You carry this" if n == G.weapon and not found else ("Take it" if free else "Buy it for %d glass" % Data.LOCKED[n]), n == G.weapon and not found)); return P
# ---------- one weapon against another ----------
const RATED := [["Damage", Color(1, .4, .35), 0, .55, "%d a second"], ["Reach", Color(.6, .85, 1), 1, 7.5, "%.1f m"], ["Speed", Color(1, .85, .4), 2, 16.0, "%.1f a second"], ["Cracks", Color(.8, .9, 1), 3, 11.0, "%.1f a second"]] # name, colour, which number of sheet(), how long its bar is, how it is said
static func sheet(n: String, M: Dictionary) -> Array: var S := stats(n); var m: Dictionary = M.get("m", {}); return [Loot.worth(n, M), S[1] * (1 + m.get("reach", 0.0)), S[2] * (1 + m.get("quick", 0.0)), S[3] * (1 + m.get("po", 0.0))]
func versus(L: Array, w := 150) -> Control: # L: [weapon, how it is made, what stands under its name]. the best of every row is green
	var g := GridContainer.new(); g.columns = L.size() + 1; g.add_theme_constant_override("h_separation", 18); g.add_theme_constant_override("v_separation", 5); g.add_child(Control.new())
	for q in L: var v := col(-2); g.add_child(v); v.add_child(pic("res://ui/w-%s.webp" % q[0], w, 74)); var a := label(Loot.name_(q[0], q[1]), 19, Loot.colour(q[1]) if q[1] else Hero.W[q[0]].c.lightened(.3), true); a.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; a.custom_minimum_size.x = w; v.add_child(a); v.add_child(label(q[2], 15, DIM))
	var S := L.map(func(q): return sheet(q[0], q[1]))
	for r in RATED:
		g.add_child(label(r[0], 19, DIM)); var top: float = S.reduce(func(m, s): return maxf(m, s[r[2]]), 0.0); var low: float = S.reduce(func(m, s): return minf(m, s[r[2]]), INF)
		for s in S: var v := col(1); g.add_child(v); var x: float = s[r[2]]; v.add_child(label(r[4] % x, 18, Color(.55, 1, .55) if x > top * .98 and top > low * 1.04 else PALE)); var b := gauge(w, 9, r[1]); b.value = x * r[3]; v.add_child(b)
	return g
static func verdict(a: String, A: Dictionary, b: String, B: Dictionary) -> String: # the same in words
	var P := sheet(a, A); var Q := sheet(b, B); var S := ["hits harder", "reaches further", "is faster", "breaks guards sooner"]; var y := range(4).filter(func(i): return Q[i] > P[i] * 1.04).map(func(i): return S[i]); var z := range(4).filter(func(i): return P[i] > Q[i] * 1.04).map(func(i): return S[i])
	var say := func(w: String, L: Array) -> String: return "" if L.is_empty() else "%s %s. " % [w, L[0] if L.size() == 1 else ", ".join(L.slice(0, -1)) + " and " + L[-1]]
	return "They are about as good." if not y and not z else (say.call("This one", y) + say.call("Yours", z)).strip_edges()
func use_line(t: String, off := false) -> Control:
	var h := row(10); if not off and not G.touch: var k := PanelContainer.new(); k.add_theme_stylebox_override("panel", pane(Color(.4, .25, .2), GOLD, 2, 6)); k.add_child(label(" " + key("use") + " ", 20)); h.add_child(k)
	h.add_child(label(t, 24, DIM if off else GOLD)); return h
func popup(s: Dictionary) -> void:
	if s.is_empty() and G.heroes.size() > 1: for h in G.heroes: if h != G.hero and h.own.get("near", {}): s = h.own.near # somebody else still stands beside something
	here = s
	if pop: pop.queue_free(); pop = null
	if s.is_empty() or not game.visible: return
	for c in toast_box.get_children(): c.queue_free()
	if s.has("w"): pop = weapon_card(s.w, s.has("found"), s.get("made", G.made.get(s.w, {}) if G.state != "hub" else ({r = 3, m = {}} if Save.get_("named_" + s.w, false) else {})))
	else: pop = PanelContainer.new(); var v := col(6); pop.add_child(v); var r := row(14); v.add_child(r); r.add_child(badge(s.i, 64)); var c := col(2); r.add_child(c); c.add_child(label(s.n, 36, PALE, true)); c.add_child(text(s.t, 380, 20, Color(.82, .88, .86)))
	if s.has("way"):
		var v: Control = pop.get_child(0); if s.warn: v.add_child(text(s.warn, 460, 20, Color(1, .55, .42)))
		var w := row(12); w.add_child(badge(s.pay[0], 44)); var wv := col(0); wv.add_child(label("You get", 16, DIM)); wv.add_child(label(s.pay[1], 24, GOLD)); w.add_child(wv); v.add_child(w)
	if not s.has("w"): pop.get_child(0).add_child(use_line(s.act))
	ornate(pop, (Loot.colour(s.made) if s.get("made", {}) else Hero.W[s.w].c) if s.has("w") else GOLD); pop.theme = th; pop.mouse_filter = Control.MOUSE_FILTER_IGNORE; game.add_child(pop); pop.pivot_offset = Vector2(230, 200); pop.create_tween().tween_property(pop, "scale", Vector2.ONE, .18).from(Vector2.ONE * .85).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT); place_pop.call_deferred()
func place_pop() -> void: # beside the thing, never off the screen
	if not pop or here.is_empty(): return
	var z := game.size; var p: Vector2 = G.cam.unproject_position(here.p + Vector3(0, 1.5, 0)); var s := pop.size; var right := p.x < z.x / 2; pop.position = Vector2(clampf(p.x + (150 if right else -150 - s.x), 16, z.x - s.x - 16), clampf(p.y - s.y * .55, 16, z.y - s.y - 16))

# ---------- menus ----------
func ornate(P: Control, c := GOLD) -> Control: # a double line and four studs, like the lead round a pane
	P.draw.connect(func():
		var z := P.size; for q in [[-6.0, 2.0, .55], [7.0, 1.0, .28]]: P.draw_rect(Rect2(Vector2.ONE * q[0], z - Vector2.ONE * q[0] * 2), Color(c, q[2]), false, q[1])
		for a in [Vector2(-6, -6), Vector2(z.x + 6, -6), Vector2(-6, z.y + 6), z + Vector2(6, 6)]:
			var s: Vector2 = (z / 2 - a).sign(); P.draw_colored_polygon(PackedVector2Array([a - Vector2(11, 0), a - Vector2(0, 11), a + Vector2(11, 0), a + Vector2(0, 11)]), LEAD); P.draw_colored_polygon(PackedVector2Array([a - Vector2(7, 0), a - Vector2(0, 7), a + Vector2(7, 0), a + Vector2(0, 7)]), c); P.draw_line(a + Vector2(s.x * 14, 0), a + Vector2(s.x * 64, 0), c, 3); P.draw_line(a + Vector2(0, s.y * 14), a + Vector2(0, s.y * 64), c, 3)
		var m := Vector2(z.x / 2, -6); P.draw_colored_polygon(PackedVector2Array([m - Vector2(26, 0), m - Vector2(0, 9), m + Vector2(26, 0), m + Vector2(0, 9)]), c))
	return P
func first(b: Control) -> void: if G.pad or true: b.grab_focus.call_deferred()
func painting(path: String) -> Control: # a picture behind a menu, that lives and leans with the mouse
	var im := pic(path, 0, 0, true); full(im); var m := ShaderMaterial.new(); m.shader = load("res://sh/key.gdshader"); m.set_shader_parameter("wav", G.realm.noise); im.material = m; get_viewport().disable_3d = true; im.tree_exiting.connect(func(): get_viewport().disable_3d = false); var eye := [Vector2.ZERO]
	var t := Timer.new(); t.wait_time = .016; t.autostart = true; im.add_child(t); t.timeout.connect(func(): var z := im.get_viewport_rect().size; var q := (im.get_global_mouse_position() / z - Vector2(.5, .5)).clampf(-.5, .5) + Vector2(sin(Time.get_ticks_msec() * .0002), cos(Time.get_ticks_msec() * .00016)) * .25; eye[0] = eye[0].lerp(q, .04); m.set_shader_parameter("eye", eye[0])); return im
func flecks(n: int, ember: bool) -> CPUParticles2D: # embers going up, or splinters of the window that hang and turn
	var c := CPUParticles2D.new(); c.amount = n; c.lifetime = 9; c.preprocess = 9; c.emission_shape = CPUParticles2D.EMISSION_SHAPE_RECTANGLE; var z := get_viewport().get_visible_rect().size; c.emission_rect_extents = z * Vector2(.5, .55); c.position = z * .5; c.gravity = Vector2.ZERO; c.direction = Vector2(.3, -1) if ember else Vector2(-1, -.2); c.spread = 30; c.initial_velocity_min = 8; c.initial_velocity_max = 46 if ember else 16; c.angle_max = 360; c.angular_velocity_min = -40; c.angular_velocity_max = 40
	var k := Gradient.new(); k.set_color(0, Color(1, 1, 1, 0)); k.set_color(1, Color(1, 1, 1, 0)); k.add_point(.25, Color.WHITE); k.add_point(.7, Color.WHITE); c.color_ramp = k; c.scale_amount_min = .12 if ember else .15; c.scale_amount_max = .5 if ember else .6
	var im := Image.create(48, 48, false, Image.FORMAT_RGBA8); for x in 48: for y in 48: var d := Vector2(x - 23.5, y - 23.5) / 2; var on := smoothstep(11.0, 0.0, d.length()) if ember else clampf(minf((d.y + 11) * .32 - absf(d.x + 2), 7 - absf(d.x) * .4 - d.y) * 1.6, 0, 1); im.set_pixel(x, y, Color(1, .6 + .3 * on, .3 + .4 * on, on * on * .8) if ember else Color(.75 + d.x * .02, .88, 1, on * (.35 + .03 * absf(d.x))))
	c.texture = ImageTexture.create_from_image(im); return c
func entry(t: String, tip: String, f: Callable, say: Label, size := 34) -> Button: # a line of the main menu: no box, it lights up and steps forward
	var b := button(t, f, size); b.add_theme_font_override("font", head); b.alignment = HORIZONTAL_ALIGNMENT_LEFT; b.custom_minimum_size = Vector2(520, size * 1.42); b.add_theme_color_override("font_color", Color(.74, .78, .76)); for q in ["font_hover_color", "font_focus_color", "font_pressed_color"]: b.add_theme_color_override(q, Color(1, .86, .56))
	b.add_theme_constant_override("outline_size", 10); b.add_theme_color_override("font_outline_color", Color(0, .01, .02, .75)); var gap := StyleBoxEmpty.new(); gap.content_margin_left = 40; for q in ["normal", "hover", "pressed", "focus"]: b.add_theme_stylebox_override(q, gap)
	var on := [0.0]; b.draw.connect(func():
		var v: float = on[0]; if v < .01: return
		var h := b.size.y; var w := b.size.x * v; var c := Color(1, .62, .22, .30 * v); var o := Color(1, .3, .1, 0); b.draw_polygon([Vector2(0, 3), Vector2(w, 3), Vector2(w, h - 3), Vector2(0, h - 3)], [c, o, o, c])
		for y in [2.0, h - 2]: b.draw_polygon([Vector2(0, y - 1), Vector2(w * .9, y - 1), Vector2(w * .9, y + 1), Vector2(0, y + 1)], [Color(1, .78, .42, v), o, o, Color(1, .78, .42, v)])
		var m := Vector2(18, h / 2); for q in [[11.0, Color(1, .72, .3, v)], [6.0, Color(.25, .06, .03, v)], [3.0, Color(1, .93, .75, v)]]: b.draw_colored_polygon([m + Vector2(0, -q[0] * 1.35), m + Vector2(q[0] * .8, 0), m + Vector2(0, q[0] * 1.35), m + Vector2(-q[0] * .8, 0)], q[1]))
	var go := func(to: float): var w := b.create_tween(); w.tween_method(func(x): on[0] = x; gap.content_margin_left = 40 + 16 * x; b.queue_redraw(), on[0], to, .16)
	b.focus_entered.connect(func(): go.call(1.0); say.text = tip); b.focus_exited.connect(func(): go.call(0.0)); b.mouse_entered.connect(b.grab_focus); return b
func title() -> void:
	open(); exit.visible = false; menu.add_child(painting("res://tex/key.webp")); menu.add_child(flecks(46, false)); menu.add_child(flecks(60, true))
	var v := col(0); at(v, 70, 0, 0, .5); menu.add_child(v); var lg := pic("res://ui/logo.webp", 640, 301); lg.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN; v.add_child(lg); var gap := Control.new(); gap.custom_minimum_size.y = 14; v.add_child(gap); var tip := label("", 20, Color(.80, .74, .62)); var L := []
	for q in [["Play", "Choose who goes in, then a realm.", G.choose, 46], ["Play together", "Two to four players on this screen.", lobby, 34], ["Settings", "Picture, sound, help.", settings.bind(title), 30], ["Keyboard and mouse", "See and change every button.", controls.bind(title), 30 if not G.touch else 0], ["Controller", "Xbox and PlayStation.", controller.bind(title), 30], ["Watch the intro", "How the window broke.", G.intro, 30], ["Quit", "The lamp keeps burning.", G.quit, 30]].filter(func(e): return e[3] > 0): var b := entry(q[0], q[1], q[2], tip, q[3]); L.append(b); v.add_child(b)
	var g2 := Control.new(); g2.custom_minimum_size.y = 10; v.add_child(g2); var r := row(0); var g3 := Control.new(); g3.custom_minimum_size.x = 56; r.add_child(g3); r.add_child(tip); v.add_child(r)
	for i in L.size(): L[i].modulate.a = 0; L[i].create_tween().tween_property(L[i], "modulate:a", 1.0, .5).set_delay(.35 + .07 * i)
	lg.modulate.a = 0; lg.create_tween().tween_property(lg, "modulate:a", 1.0, .9); first(L[0])
	var c := label("Movement: KayKit and Quaternius (CC0). Engine: Godot. Spells: Effekseer. Pixel effects: pixelfx by Hugo Duprez. Lettering: Grenze Gotisch, Alegreya Sans.", 15, Color(.62, .68, .68)); at(c, -30, -16, 1, 1); menu.add_child(c); var n := label("Version " + str(ProjectSettings.get_setting("application/config/version")), 15, Color(.45, .52, .52)); at(n, 74, -16, 0, 1); menu.add_child(n)
func bars(D: Dictionary) -> Control:
	var g := GridContainer.new(); g.columns = 2; g.add_theme_constant_override("h_separation", 16); g.add_theme_constant_override("v_separation", 7)
	for q in [["Light", D.hp / 1.35, Color(1, .52, .18)], ["Speed", (D.sp - .8) * 310, Color(.5, .8, 1)], ["Dashes", D.da * 32, Color(.5, .92, .86)]]: g.add_child(label(q[0], 20, DIM)); var b := gauge(250, 14, q[2]); b.value = q[1]; b.size_flags_vertical = Control.SIZE_SHRINK_CENTER; g.add_child(b)
	return g
func choose() -> void:
	open(); var D: Dictionary = G.HEROES[G.cls]; var wn: String = G.weapon if G.weapon else D.weapon; var W: Dictionary = Hero.W[wn]; var L := col(12); at(L, 40, 0, 0, .5); menu.add_child(L); L.add_child(label("Who goes in?", 54, PALE, true)); var g := GridContainer.new(); g.columns = 2; L.add_child(g); var mine: Button
	for c in G.ORDER:
		var b := Button.new(); b.custom_minimum_size = Vector2(196, 116); b.clip_contents = true; var on: bool = c == G.cls; b.add_theme_stylebox_override("normal", pane(Color(.02, .06, .065), GOLD if on else Color(.14, .25, .245), 4 if on else 2, 0)); var p := pic("res://ui/p-%s.webp" % c, 0, 0, true); full(p); p.offset_left = 4; p.offset_top = 4; p.offset_right = -4; p.offset_bottom = -4; b.add_child(p); if not on: p.modulate = Color(.66, .72, .72)
		var n := label(G.HEROES[c].n, 20, GOLD if on else PALE); n.add_theme_constant_override("outline_size", 8); n.add_theme_color_override("font_outline_color", LEAD); at(n, 10, -5, 0, 1); b.add_child(n); b.pressed.connect(func(): Fx.sound("ui"); G.choose(c)); g.add_child(b); if on: mine = b
	var P := PanelContainer.new(); at(P, -46, 0, 1, .5); menu.add_child(P); ornate(P); var R := col(9); P.add_child(R); R.add_child(label(D.n, 58, GOLD, true)); R.add_child(text(D.d, 430, 22, PALE)); R.add_child(bars(D)); R.add_child(HSeparator.new())
	for q in [["Only the " + D.n, 27, trait_text(), "Always"], [Hero.AB[D.s][0], Data.SPELL_I[D.s], Hero.AB[D.s][1], key("ability")], [Hero.UL[G.cls], 19, "Your big move. Fills up while you fight.", key("ult")], [W.n, -1, "%s. Two more are waiting that only %s can lift." % [Data.WAY[wn][0], "the " + D.n], "Weapon"]]:
		var h := row(14); h.add_child(badge(q[1], 60) if q[1] >= 0 else pic("res://ui/w-%s.webp" % wn, 60, 60))
		var v := col(0); var t := row(10); t.add_child(label(q[0], 24, PALE)); t.add_child(label(q[3], 17, GOLD)); v.add_child(t); v.add_child(text(q[2], 350, 18)); h.add_child(v); R.add_child(h)
	R.add_child(HSeparator.new()); var m := row(8); R.add_child(m); 
	for k in G.MODES:
		var b := button(k, func(): G.mode = k; choose(), 20); b.size_flags_horizontal = Control.SIZE_EXPAND_FILL; if k == G.mode: b.add_theme_stylebox_override("normal", pane(Color(.4, .25, .2), GOLD, 2, 10))
		m.add_child(b)
	R.add_child(name_box(300)); var go := button("To the workshop", G.hub, 32); R.add_child(go); var back := button("Back", G.title, 20); L.add_child(back); first(mine)
	var B := PanelContainer.new(); B.add_theme_stylebox_override("panel", pane(Color(.012, .035, .04, .86), Color(.5, .36, .18), 2, 12)); at(B, -30 if G.touch else -47, -12, .5, 1); menu.add_child(B); var bv := col(4); B.add_child(bv); bv.add_child(label("Made for the " + D.n, 19, GOLD)); var br := row(16); bv.add_child(br); var F: Array = G.suited(G.cls)
	for q in 3: for k in F[q].slice(0, 3 if q == 0 else (1 if G.touch else 2)):
		var c := col(0); c.custom_minimum_size.x = 84; var im := pic("res://ui/w-%s.webp" % k, 54, 54) if q == 0 else badge(Data.SPELL_I[k] if q == 1 else Data.BOONS[k].i, 54); im.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; c.add_child(im)
		for t in [[Hero.W[k].n if q == 0 else (Hero.AB[k][0] if q == 1 else Data.BOONS[k].n), PALE, 14], [["Weapon", "Spell", "Light"][q], DIM, 13]]: var l := label(t[0], t[2], t[1]); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if " " in t[0] else TextServer.AUTOWRAP_OFF; l.custom_minimum_size.x = 84; c.add_child(l)
		br.add_child(c)
func trait_text() -> String: return {glassblower = "Every sixth hit bursts into flames around you.", lamplighter = "Every lamp you light heals you. A blow costs you half the Flow.", kindler = "Areas hurt 25% more, and fire jumps on when something dies.", cutter = "Half as much damage again from behind.", leadsmith = "You take 15% less damage and crack armour faster.", watcher = "Dash out of a blow at the last moment: your next hit is a double hit.", seamstress = "Every hit leaves a thread. The needle can pull them all.", bellringer = "Every eighth hit tolls and stuns everyone round you.", inkwright = "Whatever you kill leaves burning ink.", lensgrinder = "Double hits split and jump to two others."}[G.cls]
func fact(k: String) -> Array: # name, words, sign
	if k.begins_with("spell:"): var n := k.substr(6); return [Hero.AB[n][0], Hero.AB[n][1] + " Takes the place of " + Hero.AB[G.spell][0] + ".", Data.SPELL_I[n]]
	var B: Dictionary = Data.BOONS[k]; return [B.n, B.t, B.i]
func boons(L: Array) -> void:
	open(true); var v := col(20); at(v, 0, 0, .5, .5); menu.add_child(v); var t := label("Take one light with you" if G.seats.is_empty() else "One light, for all of you. A spell is for whoever takes it", 54 if G.seats.is_empty() else 40, GOLD, true); t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; t.add_theme_constant_override("outline_size", 12); t.add_theme_color_override("font_outline_color", LEAD); v.add_child(t); var r := row(22); r.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(r); var tips := {}; var also := {}; G.each(func(): var a: Array = G.advice(L); tips[a[0]] = tips.get(a[0], "") + ("Recommended for you:\n" + a[1] if G.seats.is_empty() else ("Recommended for " if not tips.has(a[0]) else ", ") + G.hero.called())); if G.seats.is_empty(): for q in L.size(): var a: Array = G.advise(L[q]); if not tips.has(q) and a[0] >= 3: also[q] = "Suits you too:\n" + a[1]
	var C := [Color(.2, .09, .05), Color(.03, .12, .13), Color(.1, .1, .07), Color(.09, .06, .14)]
	for i in L.size():
		var k: String = L[i]; var F := fact(k); var fits: bool = i in tips; var b := button("", G.take.bind(k)); b.custom_minimum_size = Vector2(316, 384); for q in ["normal", "hover"]: b.add_theme_stylebox_override(q, pane(Color(C[i], .95), Color(.3, .46, .44), 3, 16))
		b.add_theme_stylebox_override("focus", pane(Color(0, 0, 0, 0), GOLD, 6, 16)); var c := col(8); full(c); c.offset_left = 20; c.offset_right = -20; c.offset_top = 16; c.offset_bottom = -16; c.alignment = BoxContainer.ALIGNMENT_CENTER; c.mouse_filter = Control.MOUSE_FILTER_IGNORE; var im := badge(F[2], 128); im.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; c.add_child(im); var a := label(F[0], 38, PALE, true); var d := text(F[1], 276, 20, Color(.88, .92, .9)); var e := label(("Spell" if k.begins_with("spell:") else ("One of a kind" if Data.BOONS[k].has("one") else "Adds up")) if not fits and not also.has(i) else (tips[i] if fits else also[i]), 17, GOLD if fits else (Color(.7, 1, .95) if also.has(i) else DIM)); e.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; e.custom_minimum_size.x = 276; for l in [a, d, e]: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; c.add_child(l)
		b.add_child(c); r.add_child(b); b.pivot_offset = Vector2(158, 180); b.scale = Vector2.ZERO; b.create_tween().tween_property(b, "scale", Vector2.ONE, .4).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT).set_delay(.1 * i); if i == 0: b.create_tween().tween_callback(b.grab_focus).set_delay(.65) # not at once: you may still be hammering A
		b.mouse_entered.connect(b.grab_focus); b.focus_entered.connect(func(): Fx.sound("tick", Vector3.INF, -10); for o in r.get_children(): var on: bool = o == b; o.z_index = int(on); var w: Tween = o.create_tween().set_parallel(); w.tween_property(o, "scale", Vector2.ONE * (1.07 if on else .94), .12); w.tween_property(o, "modulate", Color.WHITE if on else Color(.66, .7, .7), .12)) # only one of them is lit: the one you would take
	var how := label("Stick or cross to choose, %s to take it" % Keys.label("p:0") if G.pad and not G.touch else ("Tap the one you want" if G.touch else "Click the one you want, or arrows and Enter"), 22, PALE); how.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(how)
# ---------- between the worlds ----------
func facet(k: String, done: Callable) -> void: # where does the splinter go?
	open(true); popup({}); var F: Dictionary = Loot.FACETS[k]; var v := box(F.n); var im := badge(F.i, 110); im.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; v.add_child(im); v.add_child(label("A facet changes what one of your moves does. Where do you set it?", 22, PALE)); var r := row(18); r.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(r); var one: Button; var close_ := func(): hud_back()
	for slot in Loot.SLOTS:
		var had: String = G.facets[slot]; var b := button("", func(): G.facets[slot] = k; done.call(); Fx.sound("power"); Fx.rise(G.hero.position, F.c); close_.call()); b.custom_minimum_size = Vector2(320, 290); var c := col(8); full(c); c.offset_left = 16; c.offset_right = -16; c.offset_top = 14; c.mouse_filter = Control.MOUSE_FILTER_IGNORE
		var p: Control = pic("res://ui/w-%s.webp" % G.weapon, 90, 90) if slot != "spell" else badge(Data.SPELL_I[G.spell], 90); p.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; c.add_child(p)
		for l in [label(Loot.SLOTS[slot], 34, GOLD, true), label({hit = G.hero.w.n, special = G.hero.w.sp, spell = Hero.AB[G.spell][0]}[slot], 19, DIM), text(F.t if slot == "hit" else F.s, 284, 20, PALE), text("Takes the place of %s." % Loot.FACETS[had].n if had else "", 284, 17, Color(1, .6, .5))]: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; c.add_child(l)
		b.add_child(c); r.add_child(b); if not one: one = b
	var x := button("Melt it for 8 glass", func(): done.call(); G.gain(8, G.hero.position); close_.call(), 22); v.add_child(x); back_to = close_; one.grab_focus.call_deferred()
func hud_back() -> void: close(); G.state = "play"; G.near = {}; play()
func card(i: int) -> void: # the pane you are about to enter, cut out of the great picture
	open(); var D: Dictionary = Data.LEVELS[i]; var bg := ColorRect.new(); bg.color = Color(.006, .012, .016); full(bg); menu.add_child(bg); var im := pic(realm_pic(D.id), 0, 0, true); full(im); menu.add_child(im); im.pivot_offset = get_viewport().get_visible_rect().size * Vector2(.6, .45); var w := im.create_tween().set_parallel(); w.tween_property(im, "modulate", Color.WHITE, .5).from(Color(1, 1, 1, 0)); w.tween_property(im, "scale", Vector2.ONE * 1.12, 4.0).from(Vector2.ONE)
	var sh := pic("res://ui/shade.webp", 0, 0); sh.stretch_mode = TextureRect.STRETCH_SCALE; full(sh); menu.add_child(sh)
	var v := col(6); at(v, 90, -80, 0, 1); menu.add_child(v); v.add_child(label("Pane %d" % [G.depth() + 1], 24, GOLD)); v.add_child(label(D.n, 88, PALE, true)); v.add_child(text(D.s, 640, 26, PALE)); v.add_child(text(D.how, 640, 21, GOLD))
	for l in v.get_children(): l.add_theme_constant_override("outline_size", 14); l.add_theme_color_override("font_outline_color", Color(.004, .01, .012))
	v.modulate.a = 0; v.create_tween().tween_property(v, "modulate:a", 1.0, .6).set_delay(.3)
func realm_pic(id: String) -> String: var p := "res://ui/r-%s.webp" % id; return p if ResourceLoader.exists(p) else "res://tex/bg-key.webp"
func shop() -> void:
	G.state = "shop"; open(); var v := box("The kiln altar"); var c := row(8); c.alignment = BoxContainer.ALIGNMENT_CENTER; c.add_child(badge(24, 40)); c.add_child(label("%d glass" % Save.glass(), 30, Color(.7, 1, .95))); v.add_child(c); var g := GridContainer.new(); g.columns = 3; g.add_theme_constant_override("h_separation", 12); g.add_theme_constant_override("v_separation", 12); v.add_child(g); var one: Button
	for k in Data.BUY:
		var U: Dictionary = Data.BUY[k]; var n := Save.has(k); var full_: bool = n >= U.m; var can: bool = not full_ and Save.glass() >= Save.price(k); var b := button("", func(): if Save.buy(k): Fx.sound("power"); shop()); b.custom_minimum_size = Vector2(370, 126); b.disabled = not can; var r := row(14); full(r); r.offset_left = 14; r.offset_right = -10; r.mouse_filter = Control.MOUSE_FILTER_IGNORE; r.add_child(badge(U.i, 78)); var t := col(2); t.alignment = BoxContainer.ALIGNMENT_CENTER; r.add_child(t); t.add_child(label(U.n, 26, GOLD if can else PALE, true)); t.add_child(text(U.t, 240, 17)); var d := row(5); for i in int(U.m): var p := PanelContainer.new(); p.custom_minimum_size = Vector2(minf(20, 128.0 / U.m), 9); p.add_theme_stylebox_override("panel", full_pip if i < n else empty_pip); d.add_child(p)
		d.add_child(label("  full" if full_ else "  %d glass" % Save.price(k), 18, DIM if not can else Color(.7, 1, .95))); t.add_child(d); r.modulate.a = 1.0 if can or full_ else .6; b.add_child(r); g.add_child(b); if can and not one: one = b
	var x := button("Back to the workshop", G.leave, 24); v.add_child(x); first(one if one else x)
func book() -> void:
	G.state = "shop"; open(); var v := box("The book of runs"); var r := row(44); r.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(r); var t := int(Save.get_("n_time", 0)); var f := int(Save.get_("fast", 0))
	for q in [[29, str(Save.get_("n_runs", 0)), "runs"], [27, str(Save.get_("n_won", 0)), "times at the end"], [23, str(Save.get_("n_kills", 0)), "struck down"], [24, str(Save.get_("n_glass", 0)), "glass found"], [7, "%d h %d min" % [t / 3600, t / 60 % 60], "played"], [6, "%d:%02d" % [f / 60, f % 60] if f else "none yet", "fastest win"]]: var c := col(0); r.add_child(c); c.alignment = BoxContainer.ALIGNMENT_CENTER; var i := badge(q[0], 56); i.size_flags_horizontal = Control.SIZE_SHRINK_CENTER; c.add_child(i); for w in [label(q[1], 36, PALE, true), label(q[2], 17, DIM)]: w.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; c.add_child(w)
	var ms := row(8); ms.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(label("That night: %d of 8 memories, %d of 17 voices" % [Story.found(), Story.heard()], 22, GOLD)); v.add_child(ms)
	for k in Story.TITLES: # every memory can be heard again
		var got: bool = Save.get_("mem_" + k, false); var b := button("", func(): scene(k, Story.TITLES[k], "m_" + k, func(): hush(); book())); b.custom_minimum_size = Vector2(138, 96); b.disabled = not got; b.tooltip_text = Story.TITLES[k] if got else ""; ms.add_child(b)
		if got: var i := pic("res://mem/%s.webp" % k, 0, 0, true); full(i); i.offset_left = 5; i.offset_top = 5; i.offset_right = -5; i.offset_bottom = -5; b.add_child(i)
		else: var q := label("?", 44, DIM, true); full(q); q.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; q.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; b.add_child(q)
	v.add_child(HSeparator.new()); var L: Array = Save.get_("runs", []); if L.is_empty(): v.add_child(label("The pages are still empty. Step into the mirror.", 24, DIM))
	for q in L.slice(0, 4): # one line for each run: who, with what, how far the five panes were lit
		var h := row(18); v.add_child(h); h.add_child(pic("res://ui/p-%s.webp" % q.hero, 58, 58, true)); var c := col(0); c.custom_minimum_size.x = 300; h.add_child(c); c.add_child(label(q.n + ", " + G.HEROES[q.hero].n if q.get("n", "") else G.HEROES[q.hero].n, 24)); c.add_child(label("%s, %s" % [Hero.W[q.weapon].n, str(q.mode) + (", %d vows" % q.vows if q.get("vows", 0) else "")], 17, DIM)); var d := row(5); d.custom_minimum_size.x = 190; h.add_child(d); for i in Data.LEVELS.size() - Data.HELD.size(): var p := PanelContainer.new(); p.custom_minimum_size = Vector2(19, 12); p.size_flags_vertical = Control.SIZE_SHRINK_CENTER; p.add_theme_stylebox_override("panel", full_pip if i < q.level or q.won else empty_pip); d.add_child(p)
		for w in ["%d kills" % q.kills, "%d:%02d" % [int(q.time) / 60, int(q.time) % 60], "%d glass" % q.glass, "Won" if q.won else "Ended by " + str(q.by)]: var l := label(w, 20, GOLD if w == "Won" else PALE); l.custom_minimum_size.x = 104; h.add_child(l)
	var x := button("Close the book", G.leave, 24); v.add_child(x); first(x)
func box(title_: String) -> VBoxContainer: var P := PanelContainer.new(); at(P, 0, 0, .5, .5); menu.add_child(P); ornate(P); P.modulate.a = 0; P.create_tween().tween_property(P, "modulate:a", 1.0, .18); var v := col(14); P.add_child(v); var t := label(title_, 60, GOLD, true); t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(t); return v
func pause() -> void:
	open(true); var v := box("Paused"); var b := button("Go on", G.resume, 28); for q in [b] + ([button("Bag", func(): G.state = "bag"; bag())] if G.was == "play" else []) + [button("Buttons", controls.bind(pause)), button("Controller", controller.bind(pause)), button("Settings", settings.bind(pause)), button("Leave this run" if G.was == "play" else "Title", func(): G.ended(false) if G.was == "play" else null; G.title()), button("Quit the game", G.quit)]: q.custom_minimum_size.x = 380; v.add_child(q)
	first(b)
func finish(won: bool, how_ := "") -> void:
	hush(); G.ended(won); G.state = "done"; open(); var v := box(("It is tomorrow" if how_ == "open" else "The window is whole") if won else ("The light went out, " + Save.who() if Save.who() else "The light went out")); var p := row(40); p.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(p)
	for q in [[str(G.kills), "struck down"], ["%d:%02d" % [int(G.clock) / 60, int(G.clock) % 60], "time"], [str(roundi(G.best_hit)), "hardest blow"], ["+%d" % G.glass, "glass to take home"]]:
		var c := col(0); var a := label(q[0], 52, PALE, true); var b := label(q[1], 19, DIM); for l in [a, b]: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; c.add_child(l)
		p.add_child(c)
	var t := text(("They walked out into the morning. Pieces of other evenings are still lying about, and people in them." if how_ == "open" else "The lamps are lit and everyone is home. Only you remember that it has been this evening before.") if won else "It ended in %s%s. The glass is yours to keep: melt it at the altar." % [G.L.n.replace("The ", "the "), ", by " + G.by if G.by else ""], 640, 22, PALE); t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(t); var b := button("Back to the workshop", G.hub, 28); v.add_child(b); v.add_child(button("Title", G.title)); first(b); Fx.music("hub")
func sipped() -> void: dash.gulp = 1.0
# written out in screens.gd
func settings(_back: Callable) -> void: pass
func controls(_back: Callable, _note := "") -> void: pass
func bag() -> void: pass
func opt_map() -> bool: return bool(G.opt("minimap", true))
func chart() -> void: pass
func lobby() -> void: pass
func controller(_back: Callable) -> void: pass
func name_box(_w: float) -> Control: return Control.new()
