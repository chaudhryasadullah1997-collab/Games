extends Node
# presses the screen the way thumbs do: added to the running game by the argument "thumbs"
var G: Node3D; var n := 0; var part := 0; var p0 := Vector3.ZERO
func tap(i: int, p: Vector2, on: bool) -> void: var e := InputEventScreenTouch.new(); e.index = i; e.position = get_viewport().get_final_transform() * p; e.pressed = on; Input.parse_input_event(e)
func drag(i: int, p: Vector2) -> void: var e := InputEventScreenDrag.new(); e.index = i; e.position = get_viewport().get_final_transform() * p; Input.parse_input_event(e)
func _process(_d: float) -> void:
	var T: Touch = G.hud.game.find_children("*", "", true, false).filter(func(c): return c is Touch)[0]; var H: Hero = G.hero
	if part == 0: part = 1; G.cls = "lamplighter"; G.hub(); return
	if part == 2 and G.state != "play" and n == 0 or part == 4 and G.state != "play" and n == 0: return
	n += 1
	if part == 1: match n: # the workshop: walk to a weapon and take it
		5: H.position = Vector3(-3.75, .2, -.95)
		10: print("popup: ", G.near.get("w", "none"), " ", G.hud.pop != null); tap(1, T.spot("ability"), true)
		12: tap(1, Vector2.ZERO, false); print("took it: ", G.weapon == G.near.get("w", "")); H.position = Vector3(0, .2, -7.2)
		20: tap(1, T.spot("ability"), true)
		24: tap(1, Vector2.ZERO, false); print("the mirror asks where to: ", G.state); G.step_into(G.index("space"), true); n = 0; part = 2; return
	if part == 2: match n:
		5: p0 = H.position; tap(0, Vector2(200, 500), true); drag(0, Vector2(300, 500))
		20: print("moved right: ", H.position.x - p0.x > .5); tap(1, T.spot("hit"), true)
		26: drag(1, T.spot("hit") + Vector2(0, -120))
		29: print("sliding on Strike aims up: ", (H.aim - H.position).normalized().dot(Vector3(0, 0, -1).rotated(Vector3.UP, G.turned)) > .95)
		30: print("strikes while running: ", not H.atk.is_empty() or H.charge >= 0, " ", H.vel.x > .2); tap(1, Vector2.ZERO, false); drag(0, Vector2(200, 380))
		46: tap(0, Vector2.ZERO, false); tap(2, T.spot("dash"), true)
		48: print("dashes: ", H.dash_t > 0 or H.dashes < 2); tap(2, Vector2.ZERO, false)
		90: print("stops: ", H.vel.length() < .1); tap(3, T.spot("pause"), true); tap(3, Vector2.ZERO, false)
		94: print("pauses: ", G.state == "pause"); G.notification(NOTIFICATION_WM_GO_BACK_REQUEST)
		96: print("back button goes on: ", G.state == "play"); G.queue = []; for f in G.foes: f.queue_free()
		97: G.queue = []; H.hp = 30; H.inv = 9.0; tap(1, T.spot("flask"), true)
		98: tap(1, Vector2.ZERO, false)
		170: print("drinks: ", H.hp > 30, " ", G.flasks); G.bag = ["rapier"]; tap(1, T.spot("swap"), true)
		174: tap(1, Vector2.ZERO, false); print("other weapon: ", H.weapon == "rapier"); tap(1, T.spot("bag"), true)
		180: tap(1, Vector2.ZERO, false); print("opens the bag: ", G.state); G.resume(); tap(1, T.spot("map"), true)
		183: tap(1, Vector2.ZERO, false); print("opens the map: ", G.state == "chart"); G.back(false); print("map closes: ", G.state == "play")
		186: n = 0; part = 4; G.begin(G.index("fall"))
	if part == 4: match n:
		5: p0 = H.position; tap(2, T.spot("jump"), true)
		20: print("jumps: ", H.position.y - p0.y > .8); tap(2, Vector2.ZERO, false); H.position = Vector3(9, 7, 0); H.vy = 0; tap(1, T.spot("special"), true)
		28: print("hook holds: ", not H.rope.is_empty()); tap(1, Vector2.ZERO, false)
		32: print("lets go: ", H.rope.is_empty()); get_tree().quit()
