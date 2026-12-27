extends SceneTree
# the buttons never get lost: whatever you put where, every action keeps one key and one controller button
func _init() -> void:
	await process_frame; var K: Script = load("res://keys.gd"); K.reset(); seed(3)
	for i in 3000:
		var a: String = K.NAMES.keys().pick_random(); var b: String = ["k:%d" % randi_range(65, 90), "m:%d" % randi_range(1, 5), "p:%d" % randi_range(0, 14), "a:%d" % randi_range(4, 5)].pick_random(); if K.pads(b) and K.STICKS.has(a): continue
		K.bind(a, b)
		if b not in K.now[a]: print("lost ", a, " ", b); quit(); return
		for o in K.now: if not K.now[o].any(func(q): return not K.pads(q)): print("no key ", o, " after ", a, " ", b, " ", K.now); quit(); return; if not K.STICKS.has(o): assert(K.now[o].any(K.pads), o)
		for o in K.now: if o != a: assert(b not in K.now[o] or K.shares(a, o), "%s on %s and %s" % [b, a, o])
	assert(K.round_off(Vector2(.15, .1), .2) == Vector2.ZERO); assert(is_equal_approx(K.round_off(Vector2(0, -1), .2).y, -1)); assert(K.round_off(Vector2(.3, 0), .2).x < .2)
	var e := InputEventJoypadButton.new(); e.button_index = JOY_BUTTON_A; e.device = 2; e.pressed = true; assert(InputMap.event_is_action(e, "ui_accept"), "A does nothing in the menus")
	for a in K.SECOND: assert(K.SECOND[a].all(func(b): return a in ["up", "down", "left", "right"] or not K.FIRST.values().any(func(l): return b in l)), "both players on " + a) # two on one keyboard
	K.reset(); K.two = true; var kb := InputEventKey.new(); kb.physical_keycode = KEY_J; assert(K.seat(kb) == K.RIGHT); kb.physical_keycode = KEY_E; assert(K.seat(kb) == -1)
	for q in [[KEY_UP, true], [KEY_J, true]]: var p := InputEventKey.new(); p.physical_keycode = q[0]; p.pressed = true; Input.parse_input_event(p)
	Input.flush_buffered_events(); assert(K.down("up", K.RIGHT) and not K.down("up", -1) and K.down("hit", K.RIGHT) and not K.down("hit", -1), "the halves mix"); K.two = false; assert(K.down("up", -1))
	print("keys ok"); quit()
