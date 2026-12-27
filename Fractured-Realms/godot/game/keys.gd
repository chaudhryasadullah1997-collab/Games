class_name Keys
# which key, mouse button or controller button does what. A button is written as a word: k:68 a key by its place, m:1 a mouse button, p:0 a controller button, a:5 a trigger
const NAMES := {up = "Walk up", down = "Walk down", left = "Walk left", right = "Walk right", hit = "Strike", special = "Special, hook", dash = "Dash", jump = "Jump (side view)", ability = "Spell", ult = "Big move", flask = "Drink a flask", swap = "Next weapon", throw = "Throw your weapon", use = "Use, take", bag = "Bag", map = "Map", pause = "Menu", turn_l = "Turn the view left", turn_r = "Turn the view right", behind = "View behind you"}
const FIRST := {up = ["k:87", "k:4194320"], down = ["k:83", "k:4194322"], left = ["k:65", "k:4194319"], right = ["k:68", "k:4194321"], hit = ["m:1", "p:2", "a:5"], special = ["m:2", "p:3", "p:9"], dash = ["k:32", "k:4194325", "p:0"], jump = ["k:32", "k:87", "p:0"], ability = ["k:69", "p:1", "a:4"], ult = ["k:82", "p:10"], flask = ["k:81", "p:11"], swap = ["k:88", "p:14"], throw = ["k:71", "p:13"], use = ["k:70", "p:1"], bag = ["k:73", "k:4194306", "p:4"], map = ["k:77", "p:12"], pause = ["k:4194305", "p:6"], turn_l = ["k:90"], turn_r = ["k:67"], behind = ["k:86", "p:8"]}
const STICKS := {up = "Left stick", down = "Left stick", left = "Left stick", right = "Left stick", turn_l = "Right stick", turn_r = "Right stick"} # these need no button on a controller
const SHARE := [["dash", "jump"], ["use", "ability"], ["up", "jump"], ["use", "flask"]] # these two may sit on one button: they never fight
const XBOX := {"p:0": "A", "p:1": "B", "p:2": "X", "p:3": "Y", "p:4": "View", "p:6": "Menu", "p:7": "Left stick", "p:8": "Right stick", "p:9": "LB", "p:10": "RB", "p:11": "D-pad up", "p:12": "D-pad down", "p:13": "D-pad left", "p:14": "D-pad right", "a:4": "LT", "a:5": "RT"}
const PS := {"p:0": "Cross", "p:1": "Circle", "p:2": "Square", "p:3": "Triangle", "p:4": "Create", "p:6": "Options", "p:7": "L3", "p:8": "R3", "p:9": "L1", "p:10": "R1", "a:4": "L2", "a:5": "R2"}
const RIGHT := -3 # the second player on one keyboard: the arrows and the letters beside them. No mouse, so the blows look for a monster by themselves, as on a controller
const SECOND := {up = ["k:4194320"], down = ["k:4194322"], left = ["k:4194319"], right = ["k:4194321"], hit = ["k:74"], special = ["k:75"], dash = ["k:76"], jump = ["k:76"], zip = ["k:72"], ability = ["k:85"], ult = ["k:79"], flask = ["k:80"], use = ["k:89"], swap = ["k:78"], throw = ["k:44"]}
static var two := false # somebody plays on it
static func taken(b: String) -> bool: return SECOND.values().any(func(l): return b in l)
static func seat(e: InputEvent) -> int: # whose device this came from
	if e is InputEventJoypadButton or e is InputEventJoypadMotion: return e.device
	return RIGHT if two and e is InputEventKey and (e.physical_keycode in [KEY_ENTER, KEY_KP_ENTER] or taken("k:%d" % e.physical_keycode)) else -1
static var now := {} # action: list of buttons
static var live := {} # the same, with what a dash is in the side view
static var look := 0 # what the buttons are called: 0 look at the controller, 1 Xbox, 2 PlayStation
static var last := 0 # the controller that was touched last
static func pads(b: String) -> bool: return b[0] in ["p", "a"]
static func reset() -> void: now = FIRST.duplicate(true); apply()
static func load_(c: ConfigFile) -> void:
	now = FIRST.duplicate(true)
	for a in FIRST:
		if not c.has_section_key("keys", a): continue
		var L: Variant = c.get_value("keys", a); if L is Array and L.all(func(b): return b is String and b.length() > 2 and b[0] in "kmpa" and b.substr(2).is_valid_int()): now[a] = L
	apply()
static func keep(c: ConfigFile) -> void: for a in now: c.set_value("keys", a, now[a])
static func event(b: String) -> InputEvent:
	var n := int(b.substr(2)); match b[0]:
		"k": var e := InputEventKey.new(); e.physical_keycode = n as Key; return e # by place on the keyboard, so AZERTY works too
		"m": var e := InputEventMouseButton.new(); e.button_index = n as MouseButton; return e
		"p": var e := InputEventJoypadButton.new(); e.button_index = n as JoyButton; e.device = -1; return e
	var e := InputEventJoypadMotion.new(); e.axis = n as JoyAxis; e.axis_value = 1.0; e.device = -1; return e
static func word(e: InputEvent) -> String: # the other way round; nothing for what cannot be bound
	if e is InputEventKey and e.pressed and not e.echo: return "k:%d" % (e.physical_keycode if e.physical_keycode else e.keycode)
	if e is InputEventMouseButton and e.pressed: return "m:%d" % e.button_index
	if e is InputEventJoypadButton and e.pressed: return "p:%d" % e.button_index
	if e is InputEventJoypadMotion and e.axis >= JOY_AXIS_TRIGGER_LEFT and e.axis_value > .6: return "a:%d" % e.axis
	return ""
static func apply() -> void:
	var L := now.duplicate(); L.zip = now.dash.filter(func(b): return b not in now.jump) # seen from the side, dash keeps the buttons that jump does not take
	if not L.zip.any(func(b): return not pads(b)): L.zip.append("k:4194325")
	if not L.zip.any(pads): L.zip.append("p:1")
	live = L
	for q in [["ui_accept", JOY_BUTTON_A], ["ui_cancel", JOY_BUTTON_B]]: var e := InputEventJoypadButton.new(); e.button_index = q[1]; e.device = -1; if not InputMap.action_has_event(q[0], e): InputMap.action_add_event(q[0], e) # the engine leaves these two out
	for a in L:
		if InputMap.has_action(a): InputMap.action_erase_events(a)
		else: InputMap.add_action(a, .35)
		for b in L[a]: if not (b[0] == "m" and Fx.root and Fx.root.touch): InputMap.action_add_event(a, event(b))
# is it down on this one device? -1 is keyboard and mouse, from 0 on a controller
static func down(a: String, dev: int) -> bool:
	if dev == RIGHT: return SECOND.get(a, []).any(func(b): return Input.is_physical_key_pressed(int(b.substr(2)) as Key))
	var L: Array = live[a]; if two and dev == -1: var F := L.filter(func(b): return not taken(b)); L = F if F.any(func(b): return not pads(b)) else L
	for b in L:
		var n := int(b.substr(2)); match b[0]:
			"k": if dev < 0 and Input.is_physical_key_pressed(n as Key): return true
			"m": if dev < 0 and Input.is_mouse_button_pressed(n as MouseButton): return true
			"p": if dev >= 0 and Input.is_joy_button_pressed(dev, n as JoyButton): return true
			"a": if dev >= 0 and Input.get_joy_axis(dev, n as JoyAxis) > .4: return true
	return false
# a stick, with the dead middle cut out and the rest stretched, so that a little push is a slow walk
static func stick(dev: int, right: bool, dead: float) -> Vector2:
	if dev < 0: return Vector2.ZERO
	var v := Vector2(Input.get_joy_axis(dev, JOY_AXIS_RIGHT_X if right else JOY_AXIS_LEFT_X), Input.get_joy_axis(dev, JOY_AXIS_RIGHT_Y if right else JOY_AXIS_LEFT_Y)); return round_off(v, dead)
static func round_off(v: Vector2, dead: float) -> Vector2: return Vector2.ZERO if v.length() <= dead else v.normalized() * minf(1, (v.length() - dead) / (.95 - dead))
static func sony(dev := last) -> bool: var n := Input.get_joy_name(dev).to_lower(); return look == 2 or look == 0 and ["ps3", "ps4", "ps5", "sony", "dual", "playstation"].any(func(w): return w in n)
static func shares(a: String, b: String) -> bool: return a == b or SHARE.any(func(s): return a in s and b in s)
# put a button on an action. whoever had it gets the old one in return, so nothing is ever without a button. gives back who that was
static func bind(a: String, b: String) -> String:
	var pad := pads(b); if pad and STICKS.has(a): return "" # the stick does that
	var L: Array = now[a]; var old := ""; for q in L: if pads(q) == pad: old = q; break
	if old == b: return ""
	var other := ""; for o in now: if o != a and b in now[o] and not shares(a, o): other = o; now[o].erase(b); if old and old not in now[o]: now[o].push_front(old)
	if other and old: for o in now: if o not in [a, other] and old in now[o] and not shares(o, other): now[o][now[o].find(old)] = b # it shared the old button with a, now it shares the new one
	L = L.filter(func(q): return pads(q) != pad); L.push_front(b); now[a] = L; apply(); return other
static func label(b: String) -> String:
	match b[0]:
		"k":
			var k := int(b.substr(2)) as Key; if DisplayServer.get_name() != "headless": var m := DisplayServer.keyboard_get_label_from_physical(k); if m: k = m
			return OS.get_keycode_string(k)
		"m": return {1: "Left mouse", 2: "Right mouse", 3: "Middle mouse", 4: "Wheel up", 5: "Wheel down", 8: "Mouse 4", 9: "Mouse 5"}.get(int(b.substr(2)), "Mouse " + b.substr(2))
	return (PS if sony() else XBOX).get(b, XBOX.get(b, "Button " + b.substr(2)))
static func of(a: String, pad: bool, dev := -1) -> String: # the name of the button that does this
	if dev == RIGHT: return label(SECOND[a][0]) if SECOND.has(a) else ""
	for b in now.get(a, []): if pads(b) == pad: return label(b)
	return ""
# checks itself: godot --headless --path . --script res://keys_test.gd
