# can every card of a choice be taken: with the mouse, a finger, the arrows, the cross and the stick of a controller
extends SceneTree
var G: Node
func _init() -> void: go.call_deferred()
func send(e: InputEvent) -> void: Input.parse_input_event(e); Input.flush_buffered_events(); await process_frame; await process_frame
func key(k: int) -> void: for p in [true, false]: var e := InputEventKey.new(); e.keycode = k as Key; e.physical_keycode = k as Key; e.pressed = p; await send(e)
func pad(k: int) -> void: for p in [true, false]: var e := InputEventJoypadButton.new(); e.button_index = k as JoyButton; e.pressed = p; e.pressure = float(p); await send(e)
func stick(x: float) -> void: for v in [x * .3, x * .7, x, x * .6, 0.0]: var e := InputEventJoypadMotion.new(); e.axis = JOY_AXIS_LEFT_X; e.axis_value = v; await send(e)
func mouse(p: Vector2) -> void:
	var m := InputEventMouseMotion.new(); m.position = p; m.global_position = p; await send(m)
	for d in [true, false]: var e := InputEventMouseButton.new(); e.button_index = MOUSE_BUTTON_LEFT; e.pressed = d; e.position = p; e.global_position = p; await send(e)
func finger(p: Vector2) -> void: for d in [true, false]: var e := InputEventScreenTouch.new(); e.index = 0; e.pressed = d; e.position = p; await send(e)
func name_of(b: Button) -> String: # which light or spell a card shows
	var t: String = b.get_child(0).get_child(1).text; var A: Dictionary = load("res://hero.gd").AB; var D: Dictionary = load("res://data.gd").BOONS
	for k in A: if A[k][0] == t: return k
	for k in D: if D[k].n == t: return k
	return "?"
func go() -> void:
	seed(3); G = load("res://main.tscn").instantiate(); G.touch = OS.get_environment("TOUCH") != ""; root.add_child(G); for i in 2: await process_frame
	var B = load("res://bot.gd").new(); B.A = PackedStringArray(["play", "kindler", "9999", "god", "level=drowned", "hall=0"]); B.G = G; G.bot = B; root.add_child(B); for i in 20: await process_frame
	G.bot = null; B.set_process(false); G.auto = false; root.size = Vector2i(1920, 1080); for i in 3: await process_frame
	print("pick state ", G.state, " size ", root.size)
	for sp in [true, false]:
		for how in ["mouse", "finger", "arrows", "cross", "stick"]:
			for want in 3:
				var got := [""]; G.state = "play"; G.known.resize(1); G.boons.clear(); G.pick(false, func(): got[0] = "taken", sp)
				var R: Array = G.hud.menu.find_children("*", "Button", true, false).filter(func(b): return b.custom_minimum_size == Vector2(316, 384)); var known: Array = G.known.duplicate(); var had: Array = G.boons.duplicate(); var W: Array = []
				var names := R.map(name_of)
				for i in 40: await process_frame
				var c: Vector2 = root.get_final_transform() * R[want].get_global_transform_with_canvas() * (R[want].size / 2)
				match how:
					"mouse": await mouse(c)
					"finger": await finger(c)
					"arrows": for i in want: await key(KEY_RIGHT)
					"cross": for i in want: await pad(JOY_BUTTON_DPAD_RIGHT)
					"stick": for i in want: await stick(1.0)
				var f := root.gui_get_focus_owner(); var at := R.find(f) if f else -1
				if how in ["arrows"]: await key(KEY_ENTER)
				if how in ["cross", "stick"]: await pad(JOY_BUTTON_A)
				if got[0]: at = want if names[want] in G.known + G.boons else 9
				print("pick ", "ok  " if got[0] and at == want else "BAD ", "spells " if sp else "lights ", how, " wanted ", want, " focus ", at, " taken ", got[0] != "", " at ", c.round())
				if not got[0]: G.take("spell:frost" if sp else "dmg")
	# the mouse forgotten on the middle card, a controller in the hands: only the card of the controller may be lit
	G.state = "play"; G.known.resize(1); G.pick(false, func(): pass, true); var M: Array = G.hud.menu.find_children("*", "Button", true, false).filter(func(b): return b.custom_minimum_size == Vector2(316, 384)); for i in 40: await process_frame
	var mv := InputEventMouseMotion.new(); mv.position = root.get_final_transform() * (M[1].get_global_transform_with_canvas() * (M[1].size / 2)); mv.global_position = mv.position; await send(mv); var was: bool = M[1].is_hovered(); await pad(JOY_BUTTON_DPAD_RIGHT); for i in 20: await process_frame
	print("pick ", "ok  " if was and not M[1].is_hovered() and M[2].has_focus() and M[2].scale.x > 1 and M[1].scale.x < 1 else "BAD ", "forgotten mouse ", was, M.map(func(b): return [b.is_hovered(), b.has_focus(), b.scale.x]))
	quit()
