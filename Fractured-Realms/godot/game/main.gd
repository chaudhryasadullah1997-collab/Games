extends Node3D
# The run: which pane, which hall, which wave, what hits what, the camera. Hero, Foe, Realm and Side look after themselves.
const U := 1.0 / 62
const ORDER := ["lamplighter", "watcher", "seamstress", "bellringer", "inkwright", "lensgrinder", "kindler", "cutter", "leadsmith", "glassblower"]
const MODES := {Easy = [.8, 1.0, 1.0], Normal = [1.1, 1.15, 1.12], Hard = [1.5, 1.5, 1.22], Hell = [2.0, 1.9, 1.32]} # their damage, their health, how fast they strike again
var HEROES: Dictionary = JSON.parse_string(FileAccess.get_file_as_string("res://heroes.json"))
var realm: Realm; var hero: Hero; var hud: Screens; var cam: Camera3D; var env: WorldEnvironment; var lens: ShaderMaterial
var foes: Array = []; var shots: Array = []; var bolts: Array = []; var sounds: Array = []; var rings: Array = []; var fires: Array = []; var timers: Array = []; var walls: Array = []
var state := "title"; var cls := "lamplighter"; var mode := "Normal"; var mode_d := 1.0; var hall := -1; var wave := 0; var kills := 0; var clock := 0.0; var best_hit := 0.0; var freeze_t := 0.0; var pull_t := 0.0; var foe_v := 1.0; var turns := 3; var slow_t := 0.0; var amp := 0.0; var look := Vector3.ZERO; var pad := false; var touch := OS.has_feature("mobile") or "touch" in OS.get_cmdline_user_args(); var q := 2; var bot: Node; var spin := 0.0; var cfg := ConfigFile.new(); var demo_t := 0.0; var demo_i := 0
var panes: Array = []; var bag: Array = []; var known: Array = []; var flasks := 3; var queue: Array = []; var picked := ""; var L: Dictionary = Data.LEVELS[0]; var side := false; var weapon := ""; var spell := ""; var boons: Array = []; var curses: Array = []; var glass := 0; var spare := 0; var trial := {}; var fight := false; var near: Dictionary = {}; var after_pick: Callable; var map_t := 0.0; var by := ""; var still_t := 0.0; var eye := {px = 1.0, paper = 0.0, grey = 0.0}; var want := {px = 1.0, paper = 0.0, grey = 0.0}; var over := false; var forged := 0

func _ready() -> void:
	if not touch: DisplayServer.window_set_vsync_mode(DisplayServer.VSYNC_ADAPTIVE) # a picture that comes a little late is shown at once: with the strict kind 55 a second becomes 30
	if touch: get_window().content_scale_factor = 1.2; Engine.max_fps = 60; get_tree().quit_on_go_back = false
	if OS.get_cmdline_user_args(): Save.path = "user://test%d.cfg" % OS.get_process_id()
	Save.load_(); vows = Save.get_("vows", []).filter(func(v): return Data.VOWS.has(v)); Fx.root = self; cfg.load("user://settings.cfg"); Keys.load_(cfg); Keys.look = int(cfg.get_value("s", "pad_names", 0)); Input.joy_connection_changed.connect(pad_lost); env = Main_env.make(2); add_child(env); cam = Camera3D.new(); cam.fov = 38; cam.far = 190; add_child(cam); cam.make_current()
	var c := CanvasLayer.new(); c.layer = 0; add_child(c); var r := ColorRect.new(); r.set_anchors_preset(Control.PRESET_FULL_RECT); r.mouse_filter = Control.MOUSE_FILTER_IGNORE; lens = ShaderMaterial.new(); lens.shader = load("res://sh/lens.gdshader"); r.material = lens; c.add_child(r); r.visible = false; set_meta("lens", r)
	hud = Screens.new(); hud.G = self; add_child(hud)
	var guess := 0 if RenderingServer.get_video_adapter_type() == RenderingDevice.DEVICE_TYPE_INTEGRATED_GPU else 1; if touch: guess = 1 # it goes up by itself on a fast machine
	if int(cfg.get_value("s", "look_v", 0)) < 211: for k in ["quality", "pace_scale", "pace_q", "auto_scale", "auto_q"]: if cfg.has_section_key("s", k): cfg.erase_section_key("s", k) # High was far too heavy up to 2.1: everybody starts on Auto again, once
	cfg.set_value("s", "look_v", 211)
	auto = not cfg.has_section_key("s", "quality") or int(cfg.get_value("s", "quality")) < 0; scale_ = clampf(float(cfg.get_value("s", "pace_scale", 1.0)), .75, 1) if auto else 1.0; set_quality(int(cfg.get_value("s", "pace_q", guess)) if auto else int(cfg.get_value("s", "quality", guess))); set_volume(float(cfg.get_value("s", "volume", .8))); Fx.set_music(float(cfg.get_value("s", "music", .8))); Fx.set_voice(float(cfg.get_value("s", "voice", .8))); Fx.shaky = float(cfg.get_value("s", "shake", 1.0)); Fx.numbers = bool(cfg.get_value("s", "numbers", true)); set_full(bool(cfg.get_value("s", "full", true)))
	eye_h = clampi(int(opt("eye_h", 0)), 0, 2); cls = str(cfg.get_value("s", "hero", cls)); mode = str(cfg.get_value("s", "mode", mode)); if not HEROES.has(cls): cls = "lamplighter"
	if not MODES.has(mode): mode = "Normal"
	if "thumbs" in OS.get_cmdline_user_args(): var x: Node = load("res://ttest.gd").new(); x.G = self; add_child(x)
	elif ResourceLoader.exists("res://bot.gd") and OS.get_cmdline_user_args(): bot = load("res://bot.gd").new(); bot.G = self; add_child(bot)
	else: title(); if not cfg.get_value("s", "intro", false): intro()
func intro(id := "intro") -> void:
	if ResourceLoader.exists("res://vid/%s.ogv" % id): var i := Intro.new(); i.id = id; i.G = self; add_child(i)
func save(k: String, v: Variant) -> void: cfg.set_value("s", k, v); cfg.save("user://settings.cfg")
func set_quality(v: int) -> void:
	q = clampi(v, 0, 2); Fx.quality = q; Main_env.set_q(env.environment, q); var vp := get_viewport(); vp.msaa_3d = [Viewport.MSAA_DISABLED, Viewport.MSAA_2X, Viewport.MSAA_2X][q]; vp.screen_space_aa = Viewport.SCREEN_SPACE_AA_FXAA; vp.scaling_3d_mode = Viewport.SCALING_3D_MODE_FSR; vp.fsr_sharpness = 1.0; RenderingServer.viewport_set_measure_render_time(vp.get_viewport_rid(), true); vp.scaling_3d_scale = sharp(); vp.positional_shadow_atlas_size = [1024, 2048, 4096][q]
	for h in heroes: h.glow.shadow_enabled = not touch and seats.is_empty() and q > 1
	vp.mesh_lod_threshold = [5, 3, 2][q]; (env.get_child(0) as DirectionalLight3D).light_angular_distance = 0.0 # soft edges by distance cost a search for every dot
	if touch: vp.scaling_3d_mode = Viewport.SCALING_3D_MODE_BILINEAR; vp.msaa_3d = [Viewport.MSAA_DISABLED, Viewport.MSAA_2X, Viewport.MSAA_4X][q]; vp.positional_shadow_atlas_size = 0
	RenderingServer.directional_shadow_atlas_set_size([1024, 2048, 2048 if touch else 4096][q], true)
	if RenderingServer.get_current_rendering_method() != "forward_plus": return
	RenderingServer.directional_soft_shadow_filter_set_quality([1, 2, 3][q]); RenderingServer.positional_soft_shadow_filter_set_quality([1, 2, 2][q])
	RenderingServer.environment_set_ssao_quality(RenderingServer.ENV_SSAO_QUALITY_LOW, true, .5, 2, 40, 80); RenderingServer.environment_set_ssr_half_size(true); RenderingServer.environment_set_volumetric_fog_volume_size([48, 56, 64][q], [32, 48, 64][q])
# ---------- a picture as good as the machine can keep up with ----------
# auto: it also goes up again. Low, Medium or High chosen by hand: it only comes down, when the game would not be playable otherwise
var auto := true; var scale_ := 1.0; var roof := 1.0; var lag := .016; var slow_s := 0.0; var fine_s := 0.0; var failed_q := 9; var stall := 0
var log_n := 0; var log_t := 0.0; var log_max := 0.0; var log_late := 0 # late: pictures that took longer than a thirtieth of a second
func log_pace() -> void: # one line per hall, and every 20 seconds, in the game's own log file: how fast it really ran here
	if log_t > 5: print("pace %s %d: %.0f fps, longest %.0f ms, late %d, game %.1f ms, card %.1f ms, quality %d%s, dots %.2f of %s" % [L.id, hall, log_n / log_t, log_max * 1000, log_late, Performance.get_monitor(Performance.TIME_PROCESS) * 1000, RenderingServer.viewport_get_measured_render_time_gpu(get_viewport().get_viewport_rid()), q, " auto" if auto else "", get_viewport().scaling_3d_scale, get_window().size])
	log_n = 0; log_t = 0; log_max = 0; log_late = 0
func sharp() -> float: # what part of the screen's dots is really drawn; never more than 1080 lines, however big the screen is
	return clampf(([.67, .8, .9] if touch else [.72, .85, 1.0])[q] * scale_ * minf(1, 1080.0 / maxf(1, get_window().size.y)), .4, 1.0)
func pace(dt: float) -> void: # dt: real time
	if not get_window().has_focus() and DisplayServer.get_name() != "headless": return
	log_n += 1; log_t += dt; log_max = maxf(log_max, dt); log_late += int(dt > .034); if log_t > 20: log_pace()
	stall = stall + 1 if dt > .25 else 0; if dt > .25 and stall < 4: return # one stop is something being loaded, four in a row is a machine that cannot keep up
	lag = lerpf(lag, minf(dt, .25), .05); var hz := DisplayServer.screen_get_refresh_rate(); var good := 1.0 / minf(45 if touch else 60, hz if hz > 20 else 60.0); if not auto: good = maxf(good, 1 / 45.0)
	if lag > good * 1.18: slow_s += dt; fine_s = 0
	elif lag < good * 1.06: fine_s += dt; slow_s = 0
	if slow_s > .8 and scale_ > .7 and busy(good): roof = maxf(.7, scale_ - .02); scale_ = maxf(.7, scale_ - (.08 if lag < good * 1.6 else .15)); resharp()
	elif slow_s > 2.5 and q > 0 and (lag > good * 1.45 or state != "play"): lower() # in the middle of a fight too: one short hitch is better than a whole hall that crawls
	elif auto and fine_s > 12 and scale_ + .07 <= roof: scale_ += .07; resharp()
func busy(good: float) -> bool: var g := RenderingServer.viewport_get_measured_render_time_gpu(get_viewport().get_viewport_rid()); return g <= 0 or g > good * 900 # fewer dots only help when the graphics card is what is slow
func resharp() -> void: slow_s = -.4; fine_s = 0; get_viewport().scaling_3d_scale = sharp(); if auto: cfg.set_value("s", "pace_scale", scale_)
func lower() -> void:
	failed_q = q; scale_ = .85; roof = 1.0; slow_s = -1.5; fine_s = 0; lag = .016; set_quality(q - 1); if auto: cfg.set_value("s", "pace_scale", scale_); save("pace_q", q)
func regrade() -> void: # between two realms, where nobody sees a hitch: another step up or down
	if (scale_ <= .75 or slow_s > 2) and q > 0: lower(); return
	if not auto: return
	if scale_ >= .98 and fine_s > 5 and q + 1 < failed_q and q < (1 if touch else 2): set_quality(q + 1)
	slow_s = 0; fine_s = 0; cfg.set_value("s", "pace_scale", scale_); save("pace_q", q)
func set_volume(v: float) -> void: Fx.vol = v; AudioServer.set_bus_volume_db(0, linear_to_db(maxf(v, .0001))); AudioServer.set_bus_mute(0, v < .01)
func set_full(on: bool) -> void: if not touch and DisplayServer.get_name() != "headless" and not OS.get_cmdline_user_args(): DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN if on else DisplayServer.WINDOW_MODE_MAXIMIZED)

var mouse_off := false
func _input(e: InputEvent) -> void:
	if e is InputEventJoypadButton or (e is InputEventJoypadMotion and absf(e.axis_value) > .4):
		if seats.is_empty(): pad = true; Keys.last = e.device
		if seats.is_empty() and not mouse_off and not touch: # a mouse left lying in the middle must not keep the middle card lit
			mouse_off = true; Input.mouse_mode = Input.MOUSE_MODE_HIDDEN; var m := InputEventMouseMotion.new(); m.position = Vector2(-99, -99); m.global_position = m.position; get_viewport().push_input.call_deferred(m) # not from in here: the engine falls over
	elif e is InputEventMouse and e.position.x < -90: return
	elif (e is InputEventMouse or e is InputEventKey) and seats.is_empty(): pad = touch # thumbs aim by themselves, like a controller does
	if e is InputEventMouse and mouse_off: mouse_off = false; Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
	if e is InputEventMouseMotion and e.button_mask & MOUSE_BUTTON_MASK_MIDDLE: turn_view(e.relative * .005)
	if state == "choose" and e is InputEventMouseMotion and e.button_mask & MOUSE_BUTTON_MASK_LEFT: shown += e.relative.x * .012
	if e is InputEventMouseButton and e.pressed and state in ["play", "hub"] and not Keys.word(e) in Keys.live.values().reduce(func(a, b): return a + b, []): zoom = clampf(zoom + {4: -.08, 5: .08}.get(e.button_index, 0.0), .7, 1.4)
	if hud.lobby_on(): return
	if state == "boon" and e.is_pressed(): whose(e)
	if e.is_action_pressed("pause"): whose(e); back(false)
	elif e.is_action_pressed("ui_cancel") and state not in ["play", "hub", "title", "boon", "done", "map", "won", "lost"]: get_viewport().set_input_as_handled(); back(true)
	elif e.is_action_pressed("bag") and state in ["play", "hub"]: whose(e); was = state; state = "bag"; hud.bag()
	elif e.is_action_pressed("bag") and state == "bag": shut()
	elif e.is_action_pressed("map") and state in ["play", "chart"]: get_viewport().set_input_as_handled(); chart()
func whose(e: InputEvent) -> void: # the menu is for whoever asked for it
	if seats: for h in heroes: if h.dev == Keys.seat(e): as_(h)
func pad_lost(dev: int, on: bool) -> void:
	if on or state != "play": return
	if seats.any(func(s): return s.dev == dev) or seats.is_empty() and pad and Keys.last == dev: back(false); hud.toast("A controller is gone", "Switch it on again, then go on.")
# ---------- turning the view ----------
var turned := 0.0; var tilt := 0.0; var zoom := 1.0 # round the hero; up and down; the wheel of the mouse
func opt(k: String, d: Variant) -> Variant: return cfg.get_value("s", k, d)
func turn_view(v: Vector2) -> void:
	if side: return
	turned = wrapf(turned - v.x, -PI, PI); tilt = clampf(tilt + v.y * (-1 if opt("flip", false) else 1), -.42, .32)
func turn(dt: float) -> void: # the right stick, or two keys
	var v := Vector2.ZERO
	for d in (seats.map(func(s): return s.dev) if seats else [-1, Keys.last]):
		v.x += float(Keys.down("turn_r", d)) - float(Keys.down("turn_l", d)); if d >= 0 and opt("stick_turns", true): v += Keys.stick(d, true, dead())
		if Keys.down("behind", d): var a := atan2(-hero.face.x, -hero.face.z); turned = lerp_angle(turned, a, 1 - exp(-dt * 9)); tilt = lerpf(tilt, 0, 1 - exp(-dt * 6))
	turn_view(v.limit_length(1) * dt * lerpf(1.2, 5.0, float(opt("turn_v", .45))) * Vector2(1, .55))
func dead() -> float: return lerpf(.05, .45, float(opt("dead", .3)))
func rumble(weak: float, strong: float, t: float, dev := -9) -> void:
	var k := float(opt("rumble", .8)); if k < .03 or bot: return
	for d in ([dev] if dev >= 0 or seats and dev != -9 else (seats.map(func(s): return s.dev) if seats else ([Keys.last] if pad and not touch else []))): if d >= 0: Input.start_joy_vibration(d, minf(1, weak * k), minf(1, strong * k), t)
# whom a controller aims at: near, and rather where you push the stick
func sought(m: Vector3, far: float) -> Foe:
	if m.length() < .3: return nearest(hero.position, far)
	var b: Foe = null; var bd := INF; for f in foes: if f.live(): var s := spot(f); var g: float = gap(f, hero.position) if side else s.distance_to(hero.position); if g < far: var d := g * (1.7 - m.normalized().dot((s - hero.position).normalized())); if d < bd: bd = d; b = f
	return b
# ---------- who plays ----------
# hero is always the one whose turn it is: his weapon, his spell and his flasks are G.weapon, G.spell and G.flasks for that long
const OWN := ["cls", "weapon", "spell", "bag", "made", "facets", "sips", "nth", "flasks", "forged", "skill", "near", "still_t", "echo_t", "echoes"]
const TINT := [Color(1, .72, .3), Color(.35, .9, .95), Color(1, .45, .62), Color(.68, .56, 1)]
var made := {}; var facets := {hit = "", special = "", spell = ""}; var sips := 0.0; var nth := 0; const NOBODY := {k = "", f = "", m = 1.0, n = 0}; var src: Dictionary = NOBODY # how each weapon was made, what is set in strike, special and spell; how full the next flask is; src: which of the three a blow came from
var heroes: Array = []; var seats: Array = [] # seats: {dev, cls, weapon, spell, wear} of each player, empty when you play alone
func stow() -> void: if is_instance_valid(hero): for k in OWN: hero.own[k] = get(k)
func as_(h: Hero) -> void:
	if h == hero or not is_instance_valid(h): return
	stow(); hero = h; for k in OWN: if h.own.has(k): set(k, h.own[k])
	if h.dev != -2: pad = h.dev >= 0; Keys.last = maxi(0, h.dev)
func standing() -> Array: return heroes.filter(func(h): return is_instance_valid(h) and not h.dead)
func lead() -> Hero: var L := standing(); return L[0] if L else (heroes[0] if heroes else null)
func each(f: Callable) -> void: # once for everyone who still stands
	if heroes.size() < 2: f.call(); return
	var h0 := hero; for h in standing(): as_(h); f.call()
	as_(h0)
func run_on() -> void: # no gate holds you in the side realms: whoever runs past the ways gets the nearest one. before 2.1.1 nothing came any more, not even the boss
	if hall < 0 or realm.links[hall].open: return
	var W: Array = realm.spots.filter(func(s): return s.has("way")); if W: W[0].f.call()
	realm.links[hall].open = true
func arrived(h: Hero) -> bool:
	if not realm.entered(hall + 1, h.position): return false
	as_(h); return true
func prey(f: Foe) -> Hero: # whom this one goes for. it does not change its mind for every step
	if heroes.size() < 2: return hero
	var b: Hero = f.prey if is_instance_valid(f.prey) and not f.prey.dead else null; var bd: float = gap(f, b.position) - 2.0 if b else INF
	for h in standing(): var d := (minf(gap(f, h.position), gap(f, realm.m(h.position))) if realm is Theatre else gap(f, h.position)) + (6.0 if h.hidden_t > 0 else 0.0); if d < bd: bd = d; b = h
	f.prey = b; return b if b else hero
func crew_in(p: Vector3) -> void: # everyone who plays, side by side
	for i in maxi(1, seats.size()):
		if seats: cls = seats[i].cls; weapon = seats[i].weapon; spell = seats[i].spell
		get_tree().call_group("toss", "set", "done", true); bag = []; made = {}; facets = {hit = "", special = "", spell = ""}; sips = 0; flasks = most_flasks(); if Save.get_("named_" + weapon, false): made[weapon] = {r = 3, m = {}}
		near = {}; still_t = 0; echo_t = 0; echoes = []
		new_hero(p + Vector3((i + 1) / 2 * (1.3 if i % 2 else -1.3), 0, 0)); stow()
	as_(heroes[0])
func seated() -> void: # what they picked up in the workshop
	for h in heroes: as_(h); if seats: seats[h.seat].merge({weapon = weapon, spell = spell}, true)
func help_up(dt: float) -> void: # stand beside someone who fell, and they get up again
	for h in heroes:
		if not h.dead: continue
		var near_: bool = standing().any(func(q): return q.position.distance_to(h.position) < 1.9); h.help = maxf(0, h.help + dt * (.45 if near_ else -.3)); if h.help >= 1: h.rise(.45)
func together(dt: float) -> void: # one screen for all: nobody gets out of it
	if heroes.size() < 2: return
	var L := standing(); if L.is_empty(): return
	var c := middle(); var most := 14.0 if side else 13.0
	for h in L:
		var d: Vector3 = h.position - c; if d.length() < most: h.far_t = 0; continue
		if not side: h.position = realm.fit(c + d.limit_length(most), .32)
		h.far_t += dt; if h.far_t > (.7 if side else 2.5): h.far_t = 0; var q: Hero = L[0] if L[0] != h else L[1]; h.position = q.position; h.vel = Vector3.ZERO; h.vy = 0; h.safe = q.safe; Fx.ring(h.position, 1.6, TINT[h.seat], .5)
func middle() -> Vector3: var L := standing(); return hero.position if L.size() < 2 else L.reduce(func(a, h): return a + h.position, Vector3.ZERO) / L.size()
func spread() -> float: var c := middle(); return standing().reduce(func(a, h): return maxf(a, h.position.distance_to(c)), 0.0)
var was := "play" # what goes on when the menu closes
func back(quit: bool) -> void:
	if hud.back_to.is_valid(): var f: Callable = hud.back_to; hud.back_to = Callable(); f.call(); return
	if state in ["play", "hub"]: was = state; state = "pause"; hud.pause()
	elif state == "pause": resume()
	elif state in ["bag", "realms", "chart"]: shut()
	elif state in ["shop", "dress"]: leave()
	elif quit and state == "choose": title()
	elif quit and state == "title": get_tree().quit()
func _notification(n: int) -> void: # another app, or the back button of a phone
	if n == NOTIFICATION_APPLICATION_PAUSED and state == "play": back(false)
	elif n == NOTIFICATION_WM_GO_BACK_REQUEST: back(true)
	elif n == NOTIFICATION_WM_CLOSE_REQUEST: keep_run()
func in_run() -> bool: return hero != null and hero.play and state != "hub" and not (state in ["pause", "bag", "realms", "shop", "dress"] and was == "hub") and state not in ["title", "choose"]
func keep_run() -> void: if in_run(): ended(false) # the glass you earned is yours, also when you close the window
func quit() -> void: keep_run(); get_tree().quit()
func chart() -> void: # the large map, and back
	if state == "chart": shut()
	else: was = state; state = "chart"; hud.chart()
func shut() -> void: state = was; hud.play(); if state == "play" and last() and fight: hud.boss = foes.filter(func(f): return f.big).back() if foes.any(func(f): return f.big) else null
func leave() -> void: hud.play(); state = "hub"; near = {}
func resume() -> void: hud.ear = {}; hud.close(); state = was; hud.game.visible = true
func read_input() -> Dictionary:
	if bot: return bot.read()
	var alone: bool = hero.dev == -2; var dev: int = Keys.last if alone else hero.dev; var on := {}
	for k in Keys.live: var n: bool = Input.is_action_pressed(k) if alone else Keys.down(k, dev); on[k] = [n, Input.is_action_just_pressed(k) if alone else n and not hero.held_keys.get(k, false)]; hero.held_keys[k] = n
	var m := Input.get_vector("left", "right", "up", "down") if alone else Vector2(float(on.right[0]) - float(on.left[0]), float(on.down[0]) - float(on.up[0])).limit_length(1); if dev >= 0: m = (m + Keys.stick(dev, false, dead())).limit_length(1)
	var a := hero.position + hero.face * 4; var up := Vector3(0, 1, 0) if side else Vector3.ZERO; var mw := Vector3(m.x, 0, m.y).rotated(Vector3.UP, 0.0 if side else turned)
	if pad or dev == Keys.RIGHT:
		var s := Keys.stick(dev, true, .35) if side or not opt("stick_turns", true) else Vector2.ZERO; if touch and Touch.aim != Vector2.ZERO: s = Touch.aim
		var gun: bool = hero.w.k in ["gun", "bow"]; var e: Foe = sought(mw if not side else Vector3(m.x, 0, 0), 11.0 if side else (12.0 if gun else 9.0)) if opt("aim_help", true) else null; var way := func(v: Vector2) -> Vector3: return Vector3(v.x, -v.y, 0).normalized() if side else Vector3(v.x, 0, v.y).rotated(Vector3.UP, turned).normalized()
		if s.length() > .35: a = hero.position + up + way.call(s) * 5
		elif e: a = e.position + (Vector3(0, e.D.h * U * .5 + e.y, 0) if side else (e.vel * minf(.5, hero.position.distance_to(e.position) / maxf(8, float(hero.w.get("v", 900)) * U)) * .8 if gun else Vector3.ZERO)) # where it will be when the shot arrives
		elif m.length() > .2: a = hero.position + up + way.call(m) * 4
	else:
		var p := get_viewport().get_mouse_position(); var o := cam.project_ray_origin(p); var d := cam.project_ray_normal(p); var h := hero.position.y + .5
		if side: a = o + d * (-o.z / d.z) if d.z < -.01 else a
		elif d.y < -.01: a = o + d * ((h - o.y) / d.y); a.y = hero.position.y
	var j := func(k: String) -> bool: return on[k][1]
	var use: bool = j.call("use") or j.call("ability"); var r := {move = mw, aim = a, hit = on.hit[0], hit_now = j.call("hit"), special = j.call("special"), ability = j.call("ability"), ult = j.call("ult"), dash = j.call("dash"), use = use, jump = false, jump_on = false, hook = false, flask = j.call("flask"), swap = j.call("swap"), throw = j.call("throw")}
	if side: # the same keys, but space jumps
		r.dash = j.call("zip"); r.jump = j.call("jump"); r.jump_on = on.jump[0]; r.hook = on.special[0]; if pad and not touch and r.dash: r.ability = false; r.use = j.call("use")
	return r
const NOTHING := {hit = false, hit_now = false, special = false, ability = false, ult = false, dash = false, use = false, jump = false, jump_on = false, hook = false, flask = false, swap = false, throw = false}

# ---------- the run ----------
func wipe(all := true) -> void:
	for K in [foes, shots, fires, walls, bolts, sounds, lavas]: for o in K.duplicate(): (o if o is Node else o.n).queue_free()
	foes = []; shots = []; rings = []; fires = []; walls = []; bolts = []; sounds = []; lavas = []; timers = []; queue = []; for h in heroes: if is_instance_valid(h): as_(h); near = {}; for n in echoes: n.queue_free()
	for h in heroes: if is_instance_valid(h): as_(h); echoes = []
	as_(lead()); Engine.time_scale = 1; slow_t = 0; freeze_t = 0; pull_t = 0; trial = {}; fight = false; near = {}; hud.boss = null; hall = -1; wave = 0
	if all: for h in heroes: if is_instance_valid(h): h.queue_free()
	if all: heroes = []; hero = null
func new_hero(p: Vector3) -> void:
	Keys.two = seats.any(func(s): return s.dev == Keys.RIGHT); hero = Hero.new(); hero.seat = heroes.size(); if seats: hero.dev = seats[hero.seat].dev; hero.wear = seats[hero.seat].wear
	add_child(hero); heroes.append(hero); hero.setup(cls, self, weapon); hero.position = p
func place(r: Realm) -> void:
	if realm: realm.queue_free(); remove_child(realm)
	realm = r; add_child(realm); move_child(realm, 0); Fx.air(r, "hub" if r is Hub else str(L.id))
	if touch and not side: for l in r.find_children("*", "Light3D", true, false): if not l is DirectionalLight3D: l.distance_fade_enabled = true; l.distance_fade_begin = 15; l.distance_fade_length = 6; l.shadow_enabled = false # a phone lights only what is near
func view(px := 1.0, paper := 0.0, grey := 0.0, now := false) -> void:
	want = {px = px, paper = paper, grey = grey}
	if now: eye = want.duplicate()
func title() -> void:
	seats = []; turned = 0; tilt = 0; wipe(); get_tree().paused = false; state = "title"; set_level(0); weapon = ""; if not realm or realm.name != "Title": place(Realm.new(L)); realm.name = "Title"
	Main_env.mood(env, "drowned"); view(1, 0, 0, true); new_hero(realm.fit(Vector3(3.4, 0, 1.6), .3, 0)); look = Vector3.ZERO; Fx.music("hub"); hud.title()
func depth() -> int: return panes.size()
func tough(big: bool) -> float: var d := depth(); return 1 + .58 * d + (.08 if big else .26) * d * d # you grow faster than a straight line, so they do too
func index(id: String) -> int: return maxi(0, Data.LEVELS.find_custom(func(l): return l.id == id))
func open_pane(id: String) -> bool: return (id not in Data.HELD or bot != null) and id not in panes and (id != "window" or panes.size() >= 4 or int(Save.get_("n_won", 0)) > 0)
var web := {} # what your pattern adds, see web.gd
var poured := false
func most_flasks() -> int: return 1 if vowed("dry") else 3 + Save.has("flasks") - int(web.has("pour"))
func vowed(v: String) -> bool: return v in vows
var vows: Array = [] # promises made before the run, see Data.VOWS
func set_level(i: int) -> void: L = Data.LEVELS[i].duplicate(true); side = L.get("side", false); Fx.side = side; Fx.dots = L.id == "page"
func choose(c := cls) -> void:
	seats = []
	if state != "choose" or c != cls or not hero: wipe(); set_level(0); view(1, 0, 0, true); if c != cls or state != "choose": weapon = ""; picked = ""
	if not hero: cls = c; new_hero(Vector3(0, .62, 1.6)); hero.act("cheer"); demo_t = -3; demo_i = 0
	if not realm is Hub: place(Hub.new(self))
	if not realm.has_node("dais"): realm.dais(Vector3(0, .2, 1.6))
	Main_env.mood(env, "hub"); state = "choose"; hud.choose()
# the workshop between two runs
func hub() -> void:
	var k := weapon; wipe(); set_level(0); save("hero", cls); save("mode", mode); weapon = k if k in Data.ARMS[cls] and Save.owned(k) else HEROES[cls].weapon; spell = picked if picked else str(HEROES[cls].s); known = spells(); for s in seats: if s.weapon not in Data.ARMS[s.cls] or not Save.owned(s.weapon): s.weapon = HEROES[s.cls].weapon
	boons = []; curses = []; panes = []; made = {}; glass = 0; over = false; turned = 0; tilt = 0; view(1, 0, 0, true); Main_env.mood(env, "hub"); place(Hub.new(self)); crew_in(Vector3(0, .2, 5.4)); straw(); done_i = 0 if new_here() and not Save.get_("taught", false) and seats.is_empty() else 9; for h in heroes: h.play = true; h.face = Vector3.FORWARD
	look = Vector3.ZERO; state = "hub"; hud.play(); Fx.music("hub"); hud.toast("Welcome back, " + Save.who() if Save.who() else "The Workshop", "Pick a weapon from the table. Step into the mirror when you are ready."); later(1.8, greet)
func greet() -> void: # not over a menu: then the glazier waits until you are back
	if state != "hub": later(1.5, greet); return
	var k := Story.next_line(cls, false); if k and not Fx.mouth.playing: Story.say(k, "The glazier")
func spells() -> Array: # what you may start with: the ten every hero brings, and what you found
	var R := ORDER.map(func(c): return HEROES[c].s); for x in Save.get_("spells", []): if Hero.AB.has(x) and x not in R: R.append(x)
	return R
func start() -> void:
	seated(); mode_d = MODES[mode][0] * (1 + .07 * maxi(0, seats.size() - 1)); kills = 0; clock = 0; best_hit = 0; over = false; spare = Save.has("revive"); web = Web.sum(); glass = 0; boons = []; curses = []; panes = []; spell = picked if picked else str(HEROES[cls].s); known = [spell]; if not weapon: weapon = HEROES[cls].weapon
	wipe(); crew_in(Vector3.ZERO); each(ready_up)
	if Save.has("first"): apply(offer(1, false)[0])
func ready_up() -> void: # all you ever bought, and your coat
	hero.play = true; var u := hero.up; var c := coat(); u.crit = .04 + .03 * Save.has("crit") + float(c.get("crit", 0)); u.dmg += .05 * Save.has("dmg") + float(c.get("dmg", 0)); u.speed += .03 * Save.has("speed") + float(c.get("sp", 0)); u.dash += Save.has("dash") + int(c.get("dash", 0)); u.leech += float(c.get("leech", 0)); u.cd *= 1 - float(c.get("cd", 0)); u.take = 1 + float(c.get("take", 0)); u.fuse = 1 + .1 * Save.has("ult"); hero.mhp += 12 * Save.has("hp") + int(c.get("hp", 0)); u.dmg += web.get("dmg", 0.0); u.crit += web.get("crit", 0.0); u.speed += web.get("speed", 0.0); u.dash += int(web.get("dash", 0)); u.leech += web.get("leech", 0.0); u.area += web.get("area", 0.0); u.cd *= 1 - web.get("cd", 0.0); u.take += web.get("take", 0.0); u.fuse += web.get("fuse", 0.0); hero.mhp = (hero.mhp + web.get("hp", 0.0)) * (1 + web.get("life", 0.0)); hero.mhp *= .5 if vowed("thin") else 1.0; hero.hp = hero.mhp; hero.dashes = int(hero.D.da) + int(u.dash)
func coat() -> Dictionary: return Data.COATS[hero.wear if hero.wear else Save.coat()]
# which pane next? from the mirror in the workshop, or from the one a boss leaves behind
func realms(fresh: bool) -> void: was = state; state = "realms"; hud.realms(fresh)
func step_into(i: int, fresh: bool) -> void:
	if fresh: start()
	begin(i)
func begin(i: int) -> void:
	Fx.break_picture(); set_level(i); for W in L.waves.slice(0, -1): for j in (depth() + 1) / 2: W.append(W.pick_random()) # the further, the longer
	state = "map"; map_t = 0; hud.card(i); Fx.sound("power"); for c in curses.duplicate(): curse(c, false)
	if not bot: intro(L.id)
func build() -> void:
	poured = web.has("pour"); regrade(); wipe(false); place(SideRealm.new(L) if side else (Clock.new(L) if L.id == "clock" else (Kitchen.new(L) if L.id == "kitchen" else (Library.new(L) if L.id == "library" else (Arena.new(L) if L.id == "arena" else (Theatre.new(L) if L.id == "theatre" else Realm.new(L))))))); turned = 0; Trap.lay(realm, L.id); Fx.warm(realm.start + Vector3(0, .5, 0)); for h in heroes: if h.dead: h.rise(.5)
	for h in heroes: h.rest_all(); h.safe = realm.start; h.position = realm.fit(realm.start + Vector3((h.seat + 1) / 2 * (1.3 if h.seat % 2 else -1.3) * float(heroes.size() > 1), 0, 0), .32) if heroes.size() > 1 else realm.start; h.vel = Vector3.ZERO; h.kick = Vector3.ZERO; h.face = Vector3.RIGHT if side else Vector3.FORWARD
	for h in heroes: h.moves_(); Form.wear(h, str(L.id))
	look = Vector3.ZERO; turns = 3; Fx.music("walk")
	match L.id:
		"page": view(3.0 if opt("pixels", true) else 1.0, .3)
		"quiet": view(1, 0, 1.0)
		_: view()
	if L.id in ["page", "quiet"]: eye = {px = 1.0, paper = 0.0, grey = 0.0} # you see it happen
	did = []; way = {}; task = Task.new(); if env.environment.has_meta("full"): env.environment.remove_meta("full")
	if shade_: shade_.kill()
	Main_env.mood(env, L.id); meet_all()
var since := 0.0; var task := Task.new(); var way := {}; var did: Array = [] # what this hall asks; what was chosen for the next one; what this realm has asked already
func twisted(q: String) -> bool: return fight and task.tw == q
var shade_: Tween
func dim(on: bool) -> void: # one light is all there is
	if shade_: shade_.kill()
	var e: Environment = env.environment; if on and not e.has_meta("full"): e.set_meta("full", [e.ambient_light_energy, env.get_child(0).light_energy])
	var F: Array = e.get_meta("full", [e.ambient_light_energy, env.get_child(0).light_energy]); shade_ = create_tween().set_parallel(); shade_.tween_property(e, "ambient_light_energy", F[0] * (.3 if on else 1.0), .8); shade_.tween_property(env.get_child(0), "light_energy", F[1] * (.12 if on else 1.0), .8)
var warm: Array = [] # one of every monster of this realm, kept out of sight: nothing has to be loaded in the middle of a fight
func meet_all() -> void:
	for f in warm: f.queue_free()
	warm = []; Hero.scenes = {}; var K := {}
	for h in L.waves: for W in h: for i in range(0, W.size(), 2): K[W[i]] = 1
	if not side: K.nest = 1; K.thief = 1; K.scarecrow = 1; K.keeper = 1
	for k in K:
		var f: Foe = Boss.new() if Foe.K[k].has("boss") and k != "snuffer" else (Small.new() if side else Foe.new()); add_child(f); f.setup(k, self, hero.position + Vector3(randf_range(-3, 3), .5, -randf_range(1, 4)), 0); f.process_mode = Node.PROCESS_MODE_DISABLED; f.mesh.set_instance_shader_parameter("gone", .5); warm.append(f)
	for n in ["chest", "glass", "lantern", "brazier"] + heroes.reduce(func(l, h): return l + Data.ARMS[h.cls], []) if not side else []: warm.append(Things.model(self, n, hero.position + Vector3(randf_range(-3, 3), .5, -randf_range(1, 4)))) # what the end of a hall brings: opening the way cost a tenth of a second
	if not kept: for i in 40: if ResourceLoader.exists("res://ui/i%d.webp" % i): kept.append(load("res://ui/i%d.webp" % i))
	Fx.ring(hero.position, 1, L.c, .3); Fx.pillar(hero.position, 1, L.c)
static var kept: Array = []
func arrive() -> void:
	for f in warm: f.visible = false
	state = "play"; hud.play(); hud.toast(L.n, L.s)
	for h in heroes: Fx.shards(h.position + Vector3(0, 1, 0), 26, Form.F[L.id].c, 6); Fx.ring(h.position, 2.2, Form.F[L.id].c, .5)
	later(.8, func(): Fx.text(lead().position + Vector3(0, 2.8, 0), Form.F[L.id].n, Form.F[L.id].c.lightened(.3), 46))
	if not side: enter(0)
func last() -> bool: return hall == L.halls.size() - 1
func enter(k: int) -> void:
	log_pace(); hall = k; wave = 0; quiet_t = 0; realm.lock = k; for h in standing(): if h != hero and realm.hall_of(h.position) != k: h.position = realm.fit(hero.position + Vector3(randf_range(-1, 1), 0, 0), .32, k)
	if k == 0 and depth() > 0 and not side and way.is_empty() and randf() < .6: way = {k = ["ambush", "hunter", "keeper", "vigil", "dark", "lamps", "nests"].filter(func(q): return q not in did).pick_random(), tw = "", pay = Task.EASY.pick_random()}; if way.k == null: way = {}
	task = Task.new(); task.begin(self, k, way); way = {}; since = clock
	rally = 0.0; turns = [2, 3, 3, 4, 4][mini(k, 4)] + int(depth() > 1); fight = true; Fx.beast = str(L.id) if last() and L.id in Fx.VOICES else ""; Fx.music("window" if L.id == "window" else "boss_" + str(L.id) if last() else str(L.id) if L.id not in ["drowned", "kitchen", "library", "arena", "theatre"] else "battle"); if not task.holds(): later(.4 if k == 0 else .2, next_wave)
	if realm.pits.any(func(q): return q.hall == k): later(2.0, teach.bind("pit", "Mind the hole", "Knock them in, or make them charge past you. A dash carries you across."))
	if side and k > 0: later(2.0, teach.bind("plunge", "Plunge", "In the air, hold down and strike. What you land on throws you up again."))
func next_wave() -> void: # they come a handful at a time, as many as the place and the machine can hold
	var W: Array = L.waves[hall][wave]; wave += 1; var N := []; leader_due = (wave == L.waves[hall].size() or vowed("crown")) and not last()
	for i in range(0, W.size(), 2): for j in W[i + 1]: N.append(W[i])
	if task.k == "duel": wave = L.waves[hall].size(); N = N.slice(0, 5); later(.6, func(): for i in 2: leader_due = true; var f := spawn(task.pool.filter(func(q): return not Foe.K[q].has("weak")).pick_random(), hall); f.mhp *= 3.0; f.hp = f.mhp)
	if not last() and (task.tw == "many" or L.id == "page" or vowed("crowd")): for i in ceili(N.size() * (.5 if not vowed("crowd") else (1.0 if task.tw == "many" or L.id == "page" else .5))): N.append(N[randi() % N.size()])
	if curses.has("hunted") and not last(): N.append(W[0])
	if heroes.size() > 1 and not (last() and wave == L.waves[hall].size()): for i in ceili(N.size() * .4 * (heroes.size() - 1)): N.append(N[randi() % N.size()]) # more friends, more of them
	N.shuffle(); if new_here() and depth() == 0 and hall < 2 and not (side or task.k == "duel"): N = N.slice(0, ceili(N.size() * (.5 if hall == 0 else .75))) # the very first run starts gently
	queue.append_array(N if last() else pack(N)); call_in(); if last(): hud.boss = foes.back(); if last() and foes.back().big: present(foes.back())
# half as many, each of them worth two, and never all with the same job
func pack(N: Array) -> Array:
	var A := N.filter(func(q): return not Foe.K[q].has("weak")); var few: Array = N.filter(func(q): return Foe.K[q].has("weak")); var kinds := []; var rest := []; for q in A: (rest if q in kinds else kinds).append(q)
	var R: Array = (kinds + rest).slice(0, maxi(2, ceili(A.size() * .5)))
	if not side and R.size() > 1:
		var J := R.map(Foe.job_of); var other := []; for h in L.waves: for W in h: for i in range(0, W.size(), 2): if not Foe.K[W[i]].has("weak") and not Foe.K[W[i]].has("boss") and Foe.job_of(W[i]) not in J and W[i] not in other: other.append(W[i])
		if J.all(func(j): return j == J[0]) and other: R[-1] = other.pick_random()
	R.append_array(few.slice(0, ceili(few.size() * .5))); R.shuffle(); return R
# a sum gone wrong, or two monsters nobody can reach, must never hold a run up
var dull := 0.0; var dull_k := 0
func sound_(dt: float) -> void:
	for o in heroes + foes:
		if not (o.position + o.vel + o.kick).is_finite(): push_warning("lost its place: %s %s %s %s" % [o.name, o.position, o.vel, o.kick]); o.vel = Vector3.ZERO; o.kick = Vector3.ZERO; o.position = realm.fit(o.safe if o is Hero else lead().safe + Vector3(4, 1, 0), .5, hall)
	dull = dull + dt if foes and not last() and kills == dull_k and not queue else 0.0; dull_k = kills
	if dull > 90 and foes.size() <= 4: dull = 0; push_warning("out of reach: %s" % [foes.map(func(f): return [f.k, f.position, f.y, f.hp, f.state, f.born, f.hop])]); for f in foes.duplicate(): if not f.D.has("stone"): f.die(); kills += 1
var quiet_t := 0.0 # since the last blow. nobody hides behind a corner for ever
func gather() -> void:
	quiet_t = 0; for f in foes: if not f.D.has("stone"): f.position = realm.fit(hero.position + Vector3(randf_range(3, 5) * (1 if randf() < .5 else -1), 1, 0 if side else randf_range(-4, 4)), .5, hall); Fx.ring(f.position, 1.4, L.c, .6)
func call_in() -> void: # one in a picture: a whole wave at once made the game stop for a moment
	while queue and foes.size() < (7 if side else (8 if touch else 11)) + 3 * (heroes.size() - 1): spawn(queue.pop_front(), hall); if not last(): return
var leader_due := false # the last wave of a hall brings one that leads
func spawn(k: String, h: int, at := Vector3.INF) -> Foe:
	var near_: Vector3 = standing().pick_random().position if standing() else hero.position; var H: Dictionary = realm.halls[h]; var p: Vector3 = H.c if at == Vector3.INF else at; var big: bool = Foe.K[k].has("boss")
	if not big and at == Vector3.INF and side: # some on the ground, some up on the planks, the flying ones round your head: never one marching row
		p = realm.fit(Vector3(near_.x + randf_range(5, 13) * (1 if randf() < .5 else -1), near_.y + randf_range(0, 5), 0), .6, h)
		if p.distance_to(near_) < 4.5: p = realm.fit(Vector3(near_.x + (6 if near_.x < H.c.x else -6), p.y, 0), .6, h)
		if not Foe.K[k].has("air"): p = realm.under(Vector3(p.x, 9.5 if randf() < .5 else near_.y + 1, 0))
	elif not big and at == Vector3.INF:
		for t in 14: # round the hero, not on the far side of a hall as big as a square
			p = realm.fit(Realm.ring_pos(H.c, H.r * randf_range(.45, .85), randf() * TAU) if side else Realm.ring_pos(near_, randf_range(5.6, 9.5), randf() * TAU), .6, h); if standing().all(func(q): return p.distance_to(q.position) > 4.8): break
	var f: Foe = Boss.new() if big and k != "snuffer" else (Small.new() if side else Foe.new()); add_child(f); f.setup(k, self, p, h, MODES[mode][1] * tough(big) * (1 + (.65 if big else .3) * (heroes.size() - 1)) * ((1.65 if vowed("grudge") else 1.1) if big else 1 + .1 * h) * (1.5 if task.tw == "thick" and not big else 1.0)); foes.append(f); f.tree_exiting.connect(func(): foes.erase(f)); Fx.ring(p, 1.2 + f.r, L.c, .7); Fx.pillar(p, f.r * 1.6 + .3, L.c)
	if not big and not f.D.has("weak") and depth() + h > 0 and randf() < .1 + .04 * depth(): f.elite()
	if leader_due and not big and not f.D.has("weak") and not f.affix: leader_due = false; f.elite(true); Fx.sound("roar", p, -4, 1.3)
	return f
func cleared() -> void:
	var H: Dictionary = realm.halls[hall]; H.goal = 1.0; for l in H.lamps: realm.set_lamp(l, true)
	fight = false; Fx.sound("power"); realm.wave(hero.position, Color(1, .8, .5), 3); clear_shots(); slow(.3, .7)
	Save.keep(); var won: bool = task.close(); if bot: print("       won after %d s, %s" % [clock - since, "reward" if won else "none"])
	if last(): boss_down(); return
	Fx.music("walk"); later(1.5, pick.bind(won and task.pay == "light", open_hall))
func open_hall() -> void: # the way on, and what stands about in the hall
	for h in heroes: if h.dead: h.rise(.5)
	each(func(): hero.heal(12)); task.reward(); realm.lock = -1; Things.furnish(self)
	if hall < L.halls.size() - 2: Task.ways(self); hud.toast("Two ways on" if not Save.has("choice") else "Three ways on", "Choose what waits in the next hall.")
	else: realm.links[hall].open = true; hud.toast("The way is open", "Whoever rules here is behind that gate.")
	if task.ok and task.pay == "spell": pick.call_deferred(false, func(): pass, true)
	if hall in [0, 2]: Story.ghost(self, hall / 2, haunt())
func haunt() -> Vector3: # beside the way on, so that nobody walks past
	var H: Dictionary = realm.halls[hall]; if side: var q := Vector3.ZERO; for back in [5.0, 3.5, 2.5, 1.5]: q = realm.under(Vector3(H.x1 - back, H.c.y + 1, 0)); if realm.hard(Vector2i(floori(q.x), floori(q.y) - 1)): return Vector3(q.x, q.y, -.9)
	if side: return Vector3(H.x1 - 5.0, H.c.y, -.9)
	return realm.fit(Realm.ring_pos(H.c, H.r * .5, realm.dir(hall, hall + 1) + .45), .5, hall)
func boss_down() -> void:
	fight = false; clear_shots(); gain(25 + 10 * depth(), hero.position); trial = {}; panes.append(L.id); if Web.earn(): later(1.0, hud.toast.bind("A pane for your pattern", "Set it in the window in the workshop floor."))
	if L.id == "window": state = "won"; view(); Story.ghost(self, 0, realm.fit(lead().position + Vector3(1.7, 0, -1.5), .4)); later(5.5, hud.ending.bind(finale)); return
	for h in heroes: if h.dead: h.rise(.5)
	Fx.music("walk"); each(func(): hero.heal(25)); later(2.4, remember.bind(L.id, func(): pick(true, func(): Things.door(self); Things.fountain(self))))
func remember(id: String, then: Callable) -> void: # what really happened there. told once, then it is in the book
	if Save.get_("mem_" + id, false) and not (bot and bot.A.has("memory")): then.call(); return
	Save.put("mem_" + id, true); hud.scene(id, Story.TITLES[id], "m_" + id, func(): hud.hush(); hud.play(); state = "play"; then.call(), "What happened that night, %d of %d" % [Story.found(), Story.TITLES.size()])
func finale(how: String) -> void: Save.put("end_" + how, int(Save.get_("end_" + how, 0)) + 1); hud.scene(how, "Evening" if how == "mend" else "Morning", "end_" + how, hud.finish.bind(true, how))
# in the second and third stage of a boss the hall itself turns against you (stage.gd)
var tide := 2.0; var stage: Stage
func arena(dt: float) -> void:
	var H: Dictionary = realm.halls[hall]; var b: Foe = hud.boss; var d: float = b.D.d
	if not is_instance_valid(stage) or stage.b != b: stage = Stage.on(self, b)
	if intro_t <= 0 and stage.n < 3 and b.hp < b.mhp * (.66 if stage.n == 1 else .33): stage.next()
	stage.tick(dt); if stage.n < 2: return
	tide -= dt; if tide > 0: return
	var k := 1.0 if stage.n == 2 else .75 # the third stage hurries
	match L.id:
		"quiet": tide = 5.5 * k; var p := Realm.ring_pos(H.c, H.r * .9, randf() * TAU); Fx.sound("bell", p, -4, .7); shout(p + Vector3(0, .1, 0), 7.5, H.r * 1.6, d * .6)
		"city": tide = 3.6 * k; (b as Boss).drive(hero.position + hero.vel * .5, randi() % 4)
		"clock": tide = 2.4 * k; realm.rain(5); if realm.t < Clock.STILL - 1.7 and not realm.runs: realm.t += .9 # it hurries the clock
		"forge": tide = 1.5 * k; b.lob(b.position + Vector3(0, b.tall * .8, 0), realm.fit(hero.position + Vector3(randf_range(-6, 6), 0, randf_range(-6, 6)), .2, hall), 1.0, d * .8)
		"page": tide = 3.4 * k; (b as Boss).strip_at(Vector3(hero.position.x, H.c.y - 1, 0), Vector3.UP, 26, .5, 1.0, d * .8, Color(.9, .12, .1))
		"fall": tide = 2.2 * k; bolt(Vector3(hero.position.x + randf_range(-3, 3), hero.position.y + 11, 0), Vector3(0, -6.5, 0), d * .7, Color(1, .7, .35), .3, 4.0, b.D.n)
# three lights to choose from. rare: only the ones you can have once
func offer(n: int, rare: bool) -> Array:
	var P: Array = Data.BOONS.keys().filter(func(k): return boons.count(k) < Data.BOONS[k].get("one", 99) and (not rare or Data.BOONS[k].has("one"))); P.shuffle()
	if P.size() < n: var M: Array = Data.BOONS.keys().filter(func(k): return k not in P and not Data.BOONS[k].has("one")); M.shuffle(); P.append_array(M) # late in a run the rare ones run out
	var R: Array = P.slice(0, n)
	var fit: Array = P.filter(func(k): return advise(k)[0] >= 3); if n > 1 and fit and not R.any(func(k): return k in fit): R[randi() % R.size()] = fit[0] # one of them always suits you
	if n > 1 and randf() < .4 and known.size() < Hero.AB.size(): var S: Array = Hero.AB.keys().filter(func(k): return k not in known); R[n - 1] = "spell:" + str(S.pick_random())
	return R
# how well a light or a spell suits this hero, this weapon and what he already has: [points, why]
func advise(k: String) -> Array:
	var n := k.trim_prefix("spell:"); var S := k.begins_with("spell:"); var fast: bool = Hud.stats(weapon)[0] / Hud.stats(weapon)[2] < 17; var R := [[.5, "you have one already, and it adds up" if n in boons else "none of your lights does this yet"]]
	if n in Data.PAIR[weapon] and S == (n == Data.PAIR[weapon][0]): R.append([4.0, "made for the " + Hero.W[weapon].n])
	if Data.LIKES[cls].has(n) and S == Hero.AB.has(n): R.append([3.5, Data.LIKES[cls][n]])
	if not S:
		for b in boons: if n in Data.FRIENDS.get(b, []): R.append([3.0, "goes with " + Data.BOONS[b].n]); break
		if n in ["hp", "leech", "ward"] and (hero.hp < hero.mhp * .4 or hero.mhp < 85): R.append([3.0, "you have little light left" if hero.hp < hero.mhp * .4 else "you have little light"])
		if n in ["frost", "storm", "bleed", "fire"] and fast: R.append([2.0, "you hit often"])
		if n in ["crit", "moon", "dmg"] and not fast: R.append([1.8, "your blows are heavy"])
		if n == "crit" and hero.up.crit >= .15: R.append([2.5, "your chance of a double hit is high already"])
		if n in ["speed", "run"] and hero.up.speed >= 1.1: R.append([2.0, "you are fast already"])
	var top: Array = R.reduce(func(a, b): return b if b[0] > a[0] else a); return [R.reduce(func(a, b): return a + b[0], 0.0), top[1]]
func suited(c: String) -> Array: # what suits a hero before there is a run: [weapons, spells, lights]
	var S: Array = [str(HEROES[c].s)]; S.append_array(Data.LIKES[c].keys().filter(func(k): return Hero.AB.has(k))); S.append(Data.PAIR[HEROES[c].weapon][0]); var O := []; for s in S: if s not in O: O.append(s)
	return [Data.ARMS[c], O.slice(0, 2), Data.LIKES[c].keys().filter(func(k): return not Hero.AB.has(k)).slice(0, 2)]
func advice(L: Array) -> Array: # [which one, why]
	var b := 0; var bs := -1.0; for i in L.size(): var s: float = advise(L[i])[0]; if s > bs: bs = s; b = i
	return [b, advise(L[b])[1] if L else ""]
func pick(rare: bool, then: Callable, spells_ := false) -> void:
	if state != "play": return
	var S: Array = Hero.AB.keys().filter(func(k): return k not in known); S.shuffle(); after_pick = then; state = "boon"; hud.boons(offer(3 + Save.has("choice"), rare) if not spells_ or not S else S.slice(0, 3).map(func(k): return "spell:" + k))
func take(b: String) -> void: apply(b); was = "play"; hud.close(); state = "play"; if after_pick.is_valid(): after_pick.call()
func apply(b: String) -> void:
	if b.begins_with("spell:"): spell = b.substr(6); hero.ecd = 0; known.append(spell); Save.learned(spell); return
	boons.append(b); each(gift.bind(b))
func gift(b: String) -> void:
	var u := hero.up
	match b:
		"dmg": u.dmg += .2
		"speed": u.speed += .12
		"area": u.area += .18
		"cd": u.cd *= .8
		"leech": u.leech += 3
		"crit": u.crit += .15
		"dash": u.dash += 1
		"flame": u.flame = 1
		"hp": hero.mhp += 30; hero.hp = hero.mhp
		"crown": u.dmg += .6; hero.mhp = maxf(20, hero.mhp - 30); hero.hp = minf(hero.hp, hero.mhp)
func has(b: String) -> bool: return b in boons
func curse(c: String, on := true) -> void:
	if on == curses.has(c): return
	if on: curses.append(c)
	else: curses.erase(c)
	each(weigh.bind(c, 1 if on else -1))
func weigh(c: String, s: int) -> void:
	var u := hero.up
	match c:
		"heavy": u.speed -= .15 * s
		"rust": u.dmg -= .2 * s
		"clumsy": u.dash -= s; hero.dashes = mini(hero.dashes, maxi(1, int(hero.D.da) + int(u.dash)))
# up to two more weapons on your back
func better(k: String) -> float: return made.get(weapon, {}).get("m", {}).get(k, 0.0) # what the weapon in your hand adds
var deeds := 0; var steps := 0
func named(on: String) -> bool: # does its rule go off now
	if made.get(weapon, {}).get("r", 0) != 3 or Loot.NAMED[weapon].on != on: return false
	deeds += 1; return deeds % int(Loot.NAMED[weapon].k) == 0
func use(slot: String, again := 0.0) -> Dictionary: # a strike, a special or a spell begins: everything it hits will know. again: the part of its force that is left in an echo
	var f: String = facets[slot]; return {k = slot, f = f, n = 0, m = (again if again else 1.0) * {heavy = 1.35 if slot == "hit" else 1.7, quick = .92 if slot == "hit" else .85}.get(f, 1.0)}
func wait(slot: String) -> float: return {heavy = 1.33, quick = .6}.get(facets[slot], 1.0) * ((1 - better("cd")) if slot == "special" else 1.0)
func fill(n: float) -> void: # who fights gets a flask back, in time
	if flasks >= most_flasks(): sips = 0; return
	sips += n * (1 + better("sip")) / 55; if sips >= 1: sips = 0; flasks += 1; hud.sipped(); Fx.sound("mend", hero.position); Fx.text(hero.position + Vector3(0, 2.6, 0), "Flask full", Color(1, .5, .35), 36)
func set_facet(k: String, done: Callable) -> void: was = state; state = "memory"; hud.facet(k, done)
func hold(n: String, make := {}) -> void: # only for whose it is
	if n == weapon or n in bag: if made.has(n): Things.drop_arm(realm, hero.position + hero.face * -1.2, n, made[n]) # the better one of two
	if n in bag: bag.erase(n)
	if n == weapon: pass
	elif bag.size() < 2: bag.append(weapon)
	else: Things.drop_arm(realm, hero.position + hero.face * -1.2, weapon, made.get(weapon, {}))
	made.erase(n); if make: made[n] = make
	if make.get("r", 0) == 3 and not Save.get_("named_" + n, false): Save.put("named_" + n, true); hud.toast(Loot.NAMED[n].n, Loot.NAMED[n].l + " From now on it lies on your table.")
	weapon = n; hero.take(n); hero.act("cheer", 1.6); Fx.sound("power", hero.position); Fx.ring(hero.position, 2, Hero.W[n].c, .5)
func teach(k: String, a: String, b: String) -> void: # said once, in the moment it matters
	if Save.get_("l_" + k, false): return
	Save.put("l_" + k, true); hud.toast(a, b); slow(.35, .5)
# the first visit: one thing at a time, on a straw knight that does not hit back
const STEPS := [["move", "Walk to the straw knight"], ["hit", "Strike it"], ["dash", "Dash"], ["special", "Use your special"], ["ability", "Cast your spell"]]
var done_i := 9; var step_t := 0.0 # how many are done
func lesson(inp: Dictionary) -> void:
	if done_i >= STEPS.size() or not trying(): return
	step_t -= get_process_delta_time(); if step_t > 0 or done_i and not inp.get(STEPS[done_i][0], false): return
	done_i += 1; step_t = .5; Fx.sound("pickup", hero.position); Fx.ring(hero.position, 1.6, Color(1, .8, .45), .4)
	if done_i == STEPS.size(): Save.put("taught", true); Save.put("glass", Save.glass() + 20); Fx.sound("power", hero.position); hud.toast("That is all it takes", "Here are 20 glass. Now take a weapon you like from the tables, and step into the mirror.")
func new_here() -> bool: return int(Save.get_("n_runs", 0)) == 0
func trying() -> bool: return state == "hub" and foes.size() > 0 and foes[0].position.distance_to(hero.position) < 5 and near.is_empty() # out at the straw knight you may do anything
func straw() -> void:
	var f := Foe.new(); add_child(f); f.setup("straw", self, Vector3(5.4, .2, 3.4), 0); foes.append(f); f.mhp = 300; f.board = Label3D.new(); var t := f.board; t.text = "Try it on me"; t.font = Fx.font; t.font_size = 52; t.outline_size = 14; t.pixel_size = .005; t.billboard = BaseMaterial3D.BILLBOARD_ENABLED; t.position.y = 2.7; t.modulate = Color(1, .85, .5); f.add_child(t)
func drop(n: String) -> void: # out of the bag, onto the floor. never your last one
	if bag.is_empty(): return
	if n == weapon: weapon = bag.pop_front(); hero.take(weapon)
	else: bag.erase(n)
	Things.drop_arm(realm, hero.position + hero.face * 1.6, n, made.get(n, {})); made.erase(n); Fx.sound("heavy", hero.position, -6, 1.3)
func swap() -> void:
	if bag.is_empty() or hero.atk or hero.charge >= 0 or hero.dead: return
	bag.append(weapon); weapon = bag.pop_front(); hero.take(weapon); hero.scd = maxf(hero.scd, .6); if hero.fresh_cd <= 0: hero.fresh = 1.6; teach("swap", "Handover", "The first blow after you change weapons hurts twice as much. Every five seconds.")
	Fx.sound("tick", hero.position); Fx.text(hero.position + Vector3(0, 2.5, 0), hero.w.n, Color(hero.w.c, 1), 36); Fx.sparks(hero.position + Vector3(0, 1, 0), 10, hero.w.c, 4, .14)
func gain(n: int, p: Vector3) -> void: n = roundi(n * (2 if has("coin") else 1) * (1 + .2 * vows.size())); glass += n; Fx.text(p + Vector3(0, 2.6, 0), "+%d glass" % n, Color(.6, 1, .95), 34); Fx.sound("pickup", p, -8)
# sixty seconds, or twenty monsters. whoever fails does not come back
func dare(k: String) -> void:
	var pool := []
	for W in L.waves[hall]: for i in range(0, W.size(), 2): if not pool.has(W[i]): pool.append(W[i])
	trial = {k = k, t = 60.0 if k == "time" else 80.0, n = 0, goal = 12, s = 0.0, pool = pool}
	realm.lock = hall; fight = true; Fx.music("boss"); Fx.sound("bell", hero.position); hud.toast("Survive 60 seconds" if k == "time" else "Defeat 12 before the sand runs out", "Fail, and you die here.")
func dared(dt: float) -> void:
	trial.t -= dt; trial.s -= dt; var most: int = 3 + int(trial.k == "kills") + int((60 - trial.t) / 20) if trial.k == "time" else 5
	if trial.s <= 0 and foes.size() < most: trial.s = 2.0; spawn(trial.pool.pick_random(), hall)
	if trial.k == "time" and trial.t <= 0 or trial.k == "kills" and trial.n >= trial.goal:
		trial = {}; fight = false; for f in foes.duplicate(): if not f.dead: f.die()
		clear_shots(); Fx.music("walk"); gain(15, hero.position); slow(.3, .6); hud.toast("You held", "The sand has something for you."); later(1.6, pick.bind(true, func(): realm.lock = -1))
	elif trial.t <= 0: by = "the sand"; Fx.text(hero.position + Vector3(0, 2.6, 0), "The sand ran out", Color(1, .3, .25), 56); trial = {}; each(func(): hero.fall_())
func lose() -> void:
	if standing(): Fx.text(hero.position + Vector3(0, 2.8, 0), "Down", Color(1, .35, .3), 50); slow(.3, .4); hud.toast("%s fell" % hero.called(), "Stand beside them to help them up."); return
	slow(.3, 1.2); state = "lost"; Fx.music(""); get_tree().create_timer(2.4).timeout.connect(func(): if state == "lost": hud.finish(false))
func ended(won: bool) -> void: # into the book, once
	if over: return
	over = true; Save.note({hero = cls, weapon = weapon, mode = mode, vows = vows.size(), hard = MODES.keys().find(mode), level = panes.size() - int(won), n = Save.who(), won = won, kills = kills, time = clock, glass = glass, by = by, hit = best_hit})

func _process(dt: float) -> void:
	foes = foes.filter(func(f): return is_instance_valid(f) and not f.dead) # before anyone looks at them: the dead were freed at the end of the last frame
	if slow_t > 0: slow_t -= dt / Engine.time_scale; if slow_t <= 0: Engine.time_scale = 1
	if state == "map":
		var t0 := map_t; map_t += dt; if t0 < .2 and map_t >= .2: build()
		if map_t > (3.4 if not bot else .3) or (map_t > .8 and (Input.is_action_just_pressed("hit") or Input.is_action_just_pressed("use") or Input.is_action_just_pressed("dash"))): arrive()
		return
	if state in ["pause", "boon", "done", "shop", "realms", "bag", "chart", "memory"]: return
	var S := state in ["play", "lost", "won", "hub"]
	for i in range(timers.size() - 1, -1, -1): if i < timers.size(): var t: Array = timers[i]; t[0] -= dt; if t[0] <= 0: timers.remove_at(i); if t[2] == 0 or is_instance_id_valid(t[2]): as_(t[3] if is_instance_valid(t[3]) else hero); src = t[4]; due_(t[1]); src = NOBODY
	if not hero: return
	if state == "play": dread(dt)
	if S and showing(dt): realm.tick(dt)
	elif S:
		as_(lead())
		if freeze_t > 0 and freeze_t <= dt and realm is Clock: let_go()
		freeze_t = maxf(0, freeze_t - dt); if realm is Clock: want.grey = .9 if freeze_t > .12 else 0.0
		echo_t -= dt; clock += dt if state == "play" else 0.0; var on := state in ["play", "hub"]
		for h in heroes.duplicate():
			if not is_instance_valid(h): continue
			as_(h); var inp: Dictionary = read_input() if on and not h.dead else NOTHING.merged({move = Vector3.ZERO, aim = hero.position + hero.face})
			if on and not h.dead: find_near(); if near and inp.use: inp.use = false; inp.ability = false; near.f.call()
			if state == "hub": lesson(inp)
			if state == "hub" and not trying(): inp.ult = false; inp.ability = false
			if state in ["map", "choose", "shop", "title", "boon", "realms", "bag", "chart", "dress", "lobby"]: return # the menu that opened is for this hero
			h.tick(minf(dt, .05), inp); src = NOBODY; if state == "play" and not h.dead: pressure(dt)
		as_(lead()); together(dt); if heroes.size() > 1 and state == "play": help_up(dt)
		if pull_t > 0: pull_t -= dt; if hud.boss and is_instance_valid(hud.boss): drag(hud.boss.position, dt * 9); Fx.sparks(hero.position + Vector3(randf_range(-2, 2), 1, randf_range(-2, 2)), 1, Color(.6, .7, 1), 5, .15, (hud.boss.position - hero.position).normalized(), 0)
		for f in foes.duplicate(): if is_instance_valid(f) and not f.dead: as_(prey(f)); its_turn(f, dt)
		as_(lead()); foes = foes.filter(func(f): return is_instance_valid(f) and not f.dead); quiet_t += dt; crowd(); fly(dt); unpass(); burn(dt); push_walls(dt); theirs(dt); for l in realm.halls[maxi(hall, 0)].lamps: l.lock = maxf(0, l.lock - dt)
		if state == "play": sound_(dt); realm.tick(dt); for q in realm.traps: q.tick(dt)
		if state == "play" and fight and hud.boss and is_instance_valid(hud.boss) and not hud.boss.dead and hud.boss.big: arena(dt)
		if state == "play":
			if fight and not trial and not task.holds(): task.tick(dt)
			if trial: dared(dt)
			elif fight and task.holds(): task.tick(dt)
			elif fight and quiet_t > 25 and foes and not last(): gather()
			elif fight and queue: call_in()
			elif fight and wave > 0 and foes.size() <= (1 if wave < L.waves[hall].size() else 0) and not timers.any(func(t): return t[1] == next_wave or t[1].get_method() == "spawn"):
				if wave < L.waves[hall].size(): next_wave()
				elif realm.halls[hall].goal == 0: cleared()
			elif not fight and hall < L.halls.size() - 1 and realm.lock < 0 and standing().any(arrived): run_on(); enter(hall + 1)
	else: demo(dt)
	if not bot and state == "play": pace(dt / Engine.time_scale)
	camera(dt); hud.tick(dt)
func find_near() -> void: # what the hero stands beside
	var b := {}; var bd := 99.0; if not fight: for s in realm.spots: var d := s.p.distance_to(hero.position) as float; if d < s.r and d < bd: bd = d; b = s
	if b != near: near = b; hud.popup(b)
# the dark finds those who stand still
func pressure(dt: float) -> void:
	if not fight or hero.dead: still_t = 0; return
	if curses.has("thirst"): hero.hp = maxf(1, hero.hp - dt * .6)
	if side: return
	still_t = still_t + dt if hero.vel.length() < 1.2 and hero.dash_t <= 0 else maxf(0, still_t - dt * 3)
	if still_t > 2.6: still_t = 1.0; var p := hero.position; var w := Fx.warn(p, Vector3.ZERO, 0, 1.25, Color(.35, .2, .9)); w.create_tween().tween_method(func(v): w.set_instance_shader_parameter("p", v), 0.0, 1.0, .75); later(.75, func(): w.queue_free(); by = "the dark"; boom(p, 78, 12, Color(.5, .35, 1), 0))
# on the choosing screen the hero shows every move in turn, and turns with the mouse, a finger or the right stick
var shown := .3
func demo(dt: float) -> void:
	spin += dt; hero.pose(dt); demo_t += dt; for d in Input.get_connected_joypads(): var x := Input.get_joy_axis(d, JOY_AXIS_RIGHT_X); shown += x * dt * 3.2 if absf(x) > .2 else 0.0
	hero.face = Vector3(sin(shown + sin(spin * .4) * .12), 0, cos(shown + sin(spin * .4) * .12)) if state == "choose" else (Vector3(sin(spin * .7), 0, cos(spin * .7)) if state == "dress" else Vector3(-.55, 0, .8).normalized())
	if state == "choose" and demo_t > 4: demo_t = 0; var L: Array = ["atk0", "atk1", "atk2", "atk3", "atk_special", "atk_dash", "draw", "shoot", "cast"].filter(func(a): return hero.ap.has_animation(a)); var a: String = L[demo_i % L.size()]; demo_i += 1; hero.act(a); if a.begins_with("atk"): hero.trail_t = .5; Fx.sound("swing", hero.position, -10)
func camera(dt: float) -> void:
	if state in ["play", "hub", "won"] and not bot: turn(dt)
	var to: Vector3; var off: Vector3; var k := 1 - exp(-dt * 6); var fov := 38.0; var wide_ := 1 + clampf(spread() - 5.0, 0, 9) * .075
	if state in ["title", "lobby"]: off = Vector3(-4.4 + sin(spin * .1) * .5, -1.1, 6.0); to = Vector3(1.9, 2.6, 2.5)
	elif state == "choose": off = Vector3(0, .35, 5.5); to = hero.position + Vector3(.2, 1.03, 0)
	elif side:
		var c := middle(); var b: Foe = hud.boss if hud.boss and is_instance_valid(hud.boss) and not hud.boss.dead else null; var need := 1.0
		if b: var v: Vector3 = b.position + Vector3(0, b.y + b.tall * .4, 0) - c; need = clampf(maxf((absf(v.x) / 2 + 3.0) / 11.0, (absf(v.y) / 2 + 2.6) / 6.0), 1, 1.65); c += v * .5
		both_ = lerpf(both_, need, 1 - exp(-dt * 2.2)); wide_ = maxf(wide_, both_); fov = 23; off = Vector3(0, .9, 30.0 * wide_); to = (realm as SideRealm).gaze(c, hero.vel if heroes.size() < 2 and not b else Vector3.ZERO, wide_)
	elif state == "dress": off = Vector3(0, .9, 5.6); to = hero.position + Vector3(1.55, 1.15, 0)
	elif state == "hub": fov = VIEWS[eye_h][1]; off = around(VIEWS[eye_h][0] * .9 * wide_); var c := middle(); to = Vector3(c.x * .85, .6, c.z * .85 - .8 * cos(turned))
	else:
		var ahead := Vector3.ZERO if pad or heroes.size() > 1 else (hero.aim - hero.position).limit_length(6) * .16; to = middle() + ahead + (hero.vel * .16 if heroes.size() < 2 else Vector3.ZERO) + Vector3(0, [1.5, 1.1, .7][eye_h], 0); fov = VIEWS[eye_h][1]; off = around(VIEWS[eye_h][0] * open_up(dt) * wide_)
		var gap := (hud.boss.position - middle()) * Vector3(1, 0, 1) if hud.boss and is_instance_valid(hud.boss) else Vector3.ZERO
		both_ = lerpf(both_, clampf(gap.length() / 13, 1, 1.4), 1 - exp(-dt * 2.2)); to += gap.limit_length(9) * .34; off *= both_ # both of them in the picture
	if (realm is Clock or realm is Library or realm is Arena or realm is Theatre) and state in ["play", "won"]: var C: Vector3 = realm.halls[realm.here].c; var hx := to; to = hx.lerp(Vector3(C.x, hx.y, C.z), .34 if fight else .1) + Vector3(0, 1.0, 0); off = around([Vector3(0, 7.7, 13.4), Vector3(0, 9.8, 12.2), Vector3(0, 11.8, 9.6)][eye_h] * maxf(1, open_up(dt) * .96) * wide_); fov = 46.0 # the whole hall, wall and windows with it
	if (realm is Arena or realm is Theatre) and state in ["play", "won"]: var near_ := clampf((hero.position - realm.halls[realm.here].c).rotated(Vector3.UP, -turned).z / realm.halls[realm.here].r, 0, 1); to += Vector3(0, 1.1, 0) + Vector3(0, 0, -2.4 + 4.0 * near_).rotated(Vector3.UP, turned); off = around([Vector3(0, 8.2, 14.0), Vector3(0, 10.2, 13.2), Vector3(0, 12.4, 10.2)][eye_h] * maxf(1, open_up(dt) * .96) * wide_); fov = 52.0 # higher and wider: the steps and the tall windows belong to it
	if realm is Theatre and state in ["play", "won"]: to += Vector3(0, 1.3, 0); off *= 1.06 # the tall windows belong to it
	if touch and not side and state in ["play", "won"]: fov *= .84 # a phone is small: bring the fight closer
	if intro_t > 0 and is_instance_valid(star): var tall: float = star.tall; to = star.position + Vector3(0, star.y + tall * .52, 0); off = Vector3(0, .9, 22) if side else Vector3(0, tall * .32 + .4, tall * 1.55 + 2.2).rotated(Vector3.UP, turned + .25 * intro_t - .3); fov = 23.0 if side else 36.0; k = 1 - exp(-dt * 4)
	if bot and bot.A.has("close"): off = bot.wide_off; to = hero.position + Vector3(0, 1.0, 0); fov = 34; k = 1
	if bot and bot.wide: off = bot.wide_off; to = hero.position + Vector3(0, 1.6, -2); fov = 46; k = 1
	if look == Vector3.ZERO: k = 1; if side or fov_ == 38: fov_ = fov if not side else 38.0
	fov_ = lerpf(fov_, fov, 1 - exp(-dt * 2.6)); look = look.lerp(to, k); spin_off = spin_off.lerp(off, 1 - exp(-dt * 14) if k < 1 and not side and state in ["play", "hub"] else k * .6 if k < 1 and not side else (k * .42 if side else 1.0)); amp = Fx.shake * Fx.shaky; var t := Time.get_ticks_msec() * .04; var at := look
	if side and eye.px > 2: var g: float = 2 * spin_off.length() * tan(deg_to_rad(fov_ / 2)) / (get_viewport().get_visible_rect().size.y / eye.px); at = Vector3(snappedf(look.x, g), snappedf(look.y, g), look.z) # whole squares, or the picture swims
	var by_: float = 1.0 if touch and side and state in ["play", "won"] else 0.0; cam.h_offset = lerpf(cam.h_offset, 2.6 * by_, .1); cam.v_offset = lerpf(cam.v_offset, -1.5 * by_, .1) # on a phone the thumbs cover the lower right: the hero runs to the left of them
	cam.fov = fov_ - Fx.punch * (.15 if side else .3); cam.position = at + spin_off + Vector3(sin(t * 1.7), cos(t * 2.1), 0) * amp * amp * .5; cam.look_at(at + Vector3(sin(t * 1.3), 0, cos(t)) * amp * amp * .12)
	for q_ in eye: eye[q_] = move_toward(lerpf(eye[q_], want[q_], 1 - exp(-dt * 1.6)), want[q_], dt * .1)
	if is_instance_valid(Fx.wx): Fx.wx.position = Vector3(look.x, hero.position.y if not side else look.y - 4, look.z)
	var real := dt / maxf(.001, Engine.time_scale); draw_t = maxf(0, draw_t - real); draw_rest = maxf(0, draw_rest - real); lens.set_shader_parameter("drawn", 0.0 if draw_t <= 0 else (1.0 if draw_t > .13 else 2.0))
	if draw_t > 0: lens.set_shader_parameter("drawn_at", cam.unproject_position(draw_at) / get_viewport().get_visible_rect().size); lens.set_shader_parameter("seed", draw_at.x + draw_at.z)
	var bend: bool = quakes(dt); var on: bool = bend or draw_t > 0 or eye.px > 1.01 or eye.paper > .01 or eye.grey > .01; get_meta("lens").visible = on
	if on: var s := get_window().size.y / 900.0; lens.set_shader_parameter("px", maxf(1, roundf(eye.px * s))); lens.set_shader_parameter("paper", eye.paper); lens.set_shader_parameter("grey", eye.grey); lens.set_shader_parameter("warmth", .16 + .42 * hero.flow / 100); lens.set_shader_parameter("who", cam.unproject_position(hero.position + Vector3(0, 1, 0)) / get_viewport().get_visible_rect().size)
const VIEWS := [[Vector3(0, 7.7, 13.0), 41.0], [Vector3(0, 10.0, 10.8), 39.0], [Vector3(0, 10.8, 8.4), 38.0]] # how low the camera hangs: low shows the place, from above shows the floor
var both_ := 1.0 # seen from the side: how much wider, so that the boss is in it too
var fov_ := 38.0 # how wide the camera looks, before a blow nudges it
var eye_h := 0; var spin_off := Vector3(0, 9, 9); var open_ := 1.1
func open_up(dt: float) -> float: # close to the hero, and further back when the fight is spread out
	var D := foes.map(func(f): return f.position.distance_to(hero.position)).filter(func(d): return d < 14); D.sort(); var k := maxf(open_, 1.0) # nobody left: stay where you are, a won hall never pulls the picture in
	if D: k = remap(clampf(D[int(D.size() * .65)], 4.5, 10), 4.5, 10, .9, 1.08)
	if hud.boss and is_instance_valid(hud.boss): k = maxf(k, 1.0 + .03 * hud.boss.tall + clampf(hud.boss.position.distance_to(hero.position) - 9, 0, 9) * .035)
	open_ = lerpf(open_, k, 1 - exp(-dt * 1.1)); return open_
# a boss is shown before it fights: the camera goes to it, it roars, its name stands there. Any blow or dash goes on
var intro_t := 0.0; var star: Foe
func present(b: Foe) -> void:
	star = b; intro_t = clampf(Fx.say("b_" + L.id) + .3, 3.1, 7.0) if not Save.get_("met_" + L.id, false) else 3.1; Save.put("met_" + L.id, true); hud.film(b.D.n, L.bt); Fx.sound("bell", b.position, -2, .35); get_tree().create_timer(1.1).timeout.connect(func(): if is_instance_valid(b) and intro_t > 0: roar(b)) # first only its eyes, then the roar
# the light shrinks back from them: dark when they come and whenever they roar, dim in the second half, with a heartbeat at the end
var gloom := 0.0; var roar_t := 0.0; var beat := 0.0
func roar(b: Foe) -> void: roar_t = .9; Fx.sound("roar", b.position, 3, .7); Fx.sound("bell", b.position, -4, .4); shake(.8); Fx.ring(b.position + Vector3(0, .3, 0), 9, Color(1, .3, .15), .7); Fx.quake(b.position, 1.0)
func dread(dt: float) -> void:
	var b: Foe = hud.boss if is_instance_valid(hud.boss) and not hud.boss.dead else null; if not b and gloom < .01: return
	var to: float = 0.0 if not b else (.95 if intro_t > 2.3 and b == star else (.55 if b.fury else (.3 if b.low else .12)))
	roar_t = maxf(0, roar_t - dt); if roar_t > 0: to = maxf(to, .9 if fmod(roar_t * 9, 1.0) < .6 else .4)
	gloom = lerpf(gloom, to, 1 - exp(-dt * (14 if roar_t > 0 else 4)))
	var e: Environment = env.environment; if not e.has_meta("full"): e.set_meta("full", [e.ambient_light_energy, env.get_child(0).light_energy])
	var F: Array = e.get_meta("full"); if shade_: shade_.kill()
	e.ambient_light_energy = F[0] * (1 - .72 * gloom); env.get_child(0).light_energy = F[1] * (1 - .8 * gloom); e.background_energy_multiplier = 1 - .6 * gloom
	if b and b.fury and intro_t <= 0: beat -= dt; if beat <= 0: beat = 1.05; Fx.sound("heavy", hero.position, -9, .45); later(.2, Fx.sound.bind("heavy", hero.position, -13, .4)); rumble(.12, 0, .07)
func showing(dt: float) -> bool:
	if intro_t <= 0: return false
	intro_t -= dt; if not is_instance_valid(star) or intro_t < 2.5 and ["hit", "dash", "use", "jump"].any(func(a): return Input.is_action_just_pressed(a)): intro_t = 0
	if intro_t <= 0: hud.film(); return false
	for h in heroes: h.pose(dt)
	star.T += dt; star.state = "wind"; star.st = 9; star.born = maxf(0, star.born - dt); star.mesh.set_instance_shader_parameter("gone", star.born / .8); star.face = Vector3(sin(turned), 0, cos(turned)) if not side else star.face; star.pose(dt); star.state = "go"; RenderingServer.global_shader_parameter_set("hero", star.position); return true
func around(o: Vector3) -> Vector3: return o.rotated(Vector3.RIGHT, tilt * -1).rotated(Vector3.UP, turned) * zoom * (1 + tilt * -.35)
func quakes(dt: float) -> bool: # the rings of heavy blows, for the lens
	var R := PackedVector4Array(); var z := get_viewport().get_visible_rect().size
	for q in Fx.quakes.duplicate():
		q.t += dt; if q.t > .45 or cam.is_position_behind(q.p): Fx.quakes.erase(q); continue
		var s := cam.unproject_position(q.p) / z; R.append(Vector4(s.x, s.y, .04 + q.t * 1.5, q.k * (1 - q.t / .45)))
	var on := R.size() > 0; R.resize(4); lens.set_shader_parameter("quake", R); return on
func shake(a: float) -> void: Fx.shake = minf(1, maxf(Fx.shake, a) + a * .2); if a > .13: rumble(a * .5, a * .6, .08 + .2 * a)
func slow(k: float, t: float) -> void:
	if t < .1 and (heroes.size() > 1 or lag > .026): return # a crowd would never stop stopping, and on a slow machine a stop only looks like a stutter
	if not bot or bot.shots or bot.A.has("real"): Engine.time_scale = k; slow_t = t
# a heavy blow stops the world for a blink and turns it into a drawing. never twice within two seconds in The Quiet, five elsewhere, and it can be switched off
var draw_t := 0.0; var draw_rest := 0.0; var draw_at := Vector3.ZERO
func drawn(p: Vector3) -> void:
	if draw_rest > 0 or not bool(cfg.get_value("s", "flash", true)): return
	draw_t = .24; draw_rest = 2.0 if L.id == "quiet" else 5.0; draw_at = p; slow(.02, .1)
	if L.id == "quiet": return
	var c: Color = L.c; lens.set_shader_parameter("pen_dark", Color(c.r * .10, c.g * .10, c.b * .14 + .02)); lens.set_shader_parameter("pen_pale", c.lerp(Color.WHITE, .72)); lens.set_shader_parameter("pen_hot", hero.w.c)
func later(t: float, f: Callable) -> void: timers.append([t, f, f.get_object_id(), hero, src])
func unpass() -> void: if realm is Theatre: realm.through = false; realm.ghost = false
func its_turn(f: Foe, dt: float) -> void:
	var c := func(): f.tick(minf(dt, .05)); if f.affix: f.power(dt)
	if realm is Theatre: realm.meet(f, c)
	else: c.call()
func due_(c: Callable) -> void:
	if realm is Theatre and c.get_object() is Foe: realm.meet(c.get_object(), c)
	else: c.call()
# in the clock realm a blow in stopped time waits: a golden cut hangs in the air, and when time goes on they all land, one after the other
func store(e: Foe, d: float, o: Dictionary) -> void:
	var a := randf_range(-.9, .9); var n := e.held.size(); var c := e.position + Vector3(0, e.D.h * U * .5 + e.y, 0); var l := Vector3(cos(a), sin(a), randf_range(-.3, .3)) * (1.0 + e.tall * .5); e.held.append([d, o, src])
	if n < 14: Fx.beam(c - l, c + l, .07, Color(1, .82, .4), freeze_t + n * .055, 2.0)
	Fx.sound("tick", c, 2, 1.0 + .08 * mini(n, 12)); e.fl = .5
func let_go() -> void: # time goes on
	var most := 0; for e in foes.duplicate():
		var n: int = e.held.size(); if not n or not e.live(): e.held = []; continue
		most = maxi(most, n); var L: Array = e.held; e.held = []
		for i in n: later(i * .055, func(): if is_instance_valid(e) and e.live(): var c: Vector3 = e.position + Vector3(0, e.D.h * U * .5 + e.y, 0); src = L[i][2]; hit(e, L[i][0], L[i][1].merged({kn = 700 if i == n - 1 else 30}, true)); Fx.slash(e.position, hero.flat(e.position - hero.position).rotated(Vector3.UP, randf_range(-1, 1)), 1.5 + e.tall * .4, 2.4, Color(1, .8, .4), i % 2 == 0, randf_range(-.9, .9), .2); if i == n - 1: Fx.quake(c, .7); Fx.ring(e.position, 2.6, Color(1, .82, .42), .4); shake(.35); Fx.sound("finish", c, 0))
	Fx.sound("bell", hero.position, 0, .7)
	if most > 2: Fx.text(hero.position + Vector3(0, 3, 0), "%d at once" % most, Color(1, .86, .42), 52)
func freeze(t: float) -> void: freeze_t = t; Fx.ring(hero.position, 12, Color(.66, .77, 1), .8)

# ---------- who hits whom ----------
# how far a monster is, body and all. seen from the side it is as tall as it stands
func gap(e: Foe, p: Vector3) -> float:
	if not side: return e.position.distance_to(p)
	return Vector2(e.position.x - p.x, maxf(0, maxf(e.position.y + e.y - p.y - 1.5, p.y - e.position.y - e.y - e.D.h * U))).length()
func spot(e: Foe) -> Vector3: return realm.seen_at(e) if realm is Theatre else e.position # where a blow has to land to reach it
func all_(f: Callable) -> void: realm.all_(f) if realm is Theatre else each(f)
func nearest(p: Vector3, far: float) -> Foe:
	var b: Foe = null; for f in foes: if f.live() and not f.D.has("stone"): var d := gap(f, p) if side or p != hero.position else spot(f).distance_to(p); if d < far: far = d; b = f
	return b
var fallen := 0 # how many went down a hole
var rally := 0.0 # until when a leader has them all strike at once
var duo := -9.0 # until when a second one may join a blow
func turned_up() -> int: return turns + (4 if clock < rally else 0) + int(clock < duo)
func striking() -> int: return foes.reduce(func(n, f): return n + int(f.state == "wind" or not f.lunge.is_empty()), 0)
func crowd() -> void:
	for i in foes.size(): for j in range(i + 1, foes.size()): apart(foes[i], foes[j])
func apart(a: Foe, b: Foe) -> void:
	if side and absf(a.position.y + a.y - b.position.y - b.y) > 1.2: return
	if not a.hop.is_empty() or not b.hop.is_empty(): return
	var d := b.position - a.position; d.y = 0; d.z = 0 if side else d.z; var m := (a.r + b.r) * .95; var l := d.length(); if l < m and l > .001: d *= (m - l) / l * .5; a.position -= d * float(not a.big); b.position += d * float(not b.big)
# o: kn knock, po how hard it cracks, crit, burn, stun, w from a weapon, from where it came
var streak := 0; var streak_t := 0.0; var tolls := 0
func behind(e: Foe) -> bool: return e.stun > 0 or e.cracked > 0 or e.face.dot((e.position - hero.position).normalized()) > .25
var touch_t := 0.0 # what the realm adds to a blow, not for every monster of one swing
func hit(e: Foe, d: float, o := {}) -> void:
	if not e.live(): return
	if realm is Clock and freeze_t > 0 and not o.has("dot"): store(e, d, o); return
	if e.D.has("stone"): quiet_t = 0; if not o.has("dot"): Fx.sparks(e.position + Vector3(0, e.tall * .6, 0), 4, e.D.c, 3, .12); Fx.sound("parry", e.position, -10, .6)
	if e.D.has("stone"): return # it feels nothing
	if e.k == "straw": e.hp = 1e7
	var H := hero; var dot := o.has("dot"); var w: bool = o.get("w", 0) and not o.has("soft"); var m: float = H.up.dmg * (1 + .35 * H.flow / 100); var crit: bool = not dot and (o.get("crit", 0) or H.sure or randf() < H.up.crit + better("crit")) and not web.has("drop"); if dot: m *= 1 + web.get("dot", 0.0)
	if not dot and web.has("slow"): m *= .85
	var from: Vector3 = o.get("from", H.position); var c := e.position + Vector3(0, e.D.h * U * .5 + e.y, 0); var top := e.position + Vector3(0, e.D.h * U + .2 + e.y, 0)
	if w and realm is Theatre: d *= realm.both(e)
	var S := src if not dot and not o.has("soft") else NOBODY; m *= S.m; if o.get("w", 0): m *= 1 + .08 * forged + better("dmg") + (.05 * minf(15, steps) if named("climb") else 0.0); steps += 1
	if w:
		H.sure = false
		if H.triple and H.hidden_t > 0: m *= 3; H.triple = false; H.hidden_t = .01; Fx.text(top + Vector3(0, .9, 0), "From the dark", Color(.72, .77, 1), 36)
		if o.has("back") or behind(e): m *= (1.6 if H.w.has("back") else 1.0) * (1.5 if H.cls == "cutter" else 1.0)
		if H.fresh > 0: H.fresh = 0; H.fresh_cd = 5; m *= 2; o = o.merged({po = o.get("po", 1.0) + 3}, true); Fx.text(top + Vector3(0, .7, 0), "Handover", H.w.c.lightened(.3), 34); Fx.ring(e.position, 2.2, H.w.c, .35); Fx.sound("finish", e.position, -5, 1.3)
		if H.moon and has("moon"): m *= 2; Fx.ring(e.position, 1.6, Color(.8, .9, 1), .3)
		if H.ran > 4.0 and has("run"): m *= 1.7; Fx.text(top + Vector3(0, .4, 0), "Momentum", Color(1, .85, .6), 30)
		H.moon = false; H.ran = 0; H.stir(5)
	if has("chain"): m *= 1 + .08 * minf(8, streak)
	if e.lift > 0: m *= 1.5
	if e.cracked > 0: m *= 1.25
	var gape: bool = e.rows and e.rows.gape > 0 and e.cracked <= 0; if gape: m *= 1.5
	if e.frozen_t > 0: m *= 1.4
	if not e.affix and not e.big and foes.any(func(f): return f.affix and "Warding" in f.affix and f.live() and f.position.distance_to(e.position) < 7): m *= .5; if not dot and randf() < .25: Fx.text(top + Vector3(0, .4, 0), "Warded", Foe.ELITE.Warding, 26)
	var kept: float = 1.0 if dot else e.struck(from, w, o.get("po", 1.0) >= 3 or H.atk.get("big", false) and w); m *= kept; var shut := kept < 1
	if e.shield > 0 and not dot: e.shield -= 1; m *= .15; Fx.text(top, "Shield", Color(.7, .8, .9), 30); Fx.sound("tick", e.position)
	if crit: m *= 2
	if twisted("brittle"): m *= 1.4
	quiet_t = 0; d *= m; if e.big: var k := e.mhp * (.0165 if gape else .011); d /= 1 + pow(e.soak / k, 2); if d > k * 2: d = k * 2 * (1 + log(d / k / 2)) # nobody melts a boss: the more it took this second, the less the next blow does
	if e.big: e.soak += d
	if e.k == "straw": e.tally(d)
	e.hp -= d; best_hit = maxf(best_hit, d if d < 5000 else 0.0); e.fl = maxf(e.fl, .1 if dot else (.16 if e.big else .4))
	if has("reap") and not e.big and e.hp > 0 and e.hp < e.mhp / 6: e.hp = 0; Fx.text(top + Vector3(0, .4, 0), "Reaped", Color(.6, 1, .85), 34)
	if w and H.w.has("snip") and not e.big and e.hp > 0 and e.hp < e.mhp * H.w.snip: e.hp = 0; Fx.text(top + Vector3(0, .4, 0), "Snip", H.w.c, 34)
	Fx.text(top, str(roundi(d)), Color(1, .86, .5) if crit else (Color(1, .55, .25) if dot else Color.WHITE), 52 if crit else (26 if dot else 36))
	if o.get("burn", 0) or w and H.lit > 0: ignite(e)
	if o.get("stun", 0): e.stun = maxf(e.stun, o.stun / (3.0 if e.big else 1.0))
	if not dot:
		var way := e.position - from; way.y = 0; way = way.normalized() if way.length() > .01 else H.face; e.kick += way * float(o.get("kn", 100)) * (.2 if shut else 1.0) * U * (.12 if e.big else 1.0) * 1.15 * (1 + web.get("kn", 0.0))
		if o.get("w", 0) or crit: Fx.flip("jet", c - way * e.r, 1.4 if crit else .9, H.w.c, .3, way, .2)
		Fx.darts(c, 14 if crit else 8, H.w.c.lightened(.15), 13 if crit else 10, way + Vector3(0, .25, 0)); Fx.flash(c - way * e.r, .8 if crit else .5, Color(1, .9, .7), .1); if w or crit: Fx.glint(c - way * e.r * .6, 2.1 if crit else 1.25, Color(1, .82, .5) if crit else H.w.c)
		Fx.sound("crit" if crit else "hit", e.position, -3); H.ult = minf(100, H.ult + minf(3, .4 + d * .02) * H.up.get("fuse", 1.0))
		if w and slow_t <= 0: slow(.05, .04 if not crit and not H.atk.get("big", false) else .075)
		if w and (crit or e.hp <= 0) if L.id == "quiet" else e.hp <= 0 and (e.big or H.atk.get("big", false) or not foes.any(func(f): return f != e and f.live())): drawn(c)
		if w and not e.big and not shut and (e.state != "wind" or H.atk.get("big", false)): e.flinch = .17
		if crit: Fx.punch = maxf(Fx.punch, .7)
		if w and touch_t <= 0 and (crit or H.atk.get("big", false)): touch_t = .16; Magic.touch(c, way)
		if e.cracked <= 0 and not shut: e.poise -= o.get("po", 1.0) * (1.0 if not e.rows else (.5 if e.rows.busy() else (1.5 if gape else 1.0))) * (1.4 if H.cls == "leadsmith" else 1.0) * (1 + better("po") + web.get("po", 0.0)) * ((1.5 if S.k == "hit" else 2.0) if S.f == "fault" else 1.0); if e.poise <= 0: e.cracked = 2.6 if not e.big else 3.4; e.state = "go"; e.lunge = {}; e.drop_warns(); Fx.text(top, "Cracked", Color(.81, .91, 1), 44 if e.big else 24); teach("crack", "Cracked", "Dash through it%s to shatter it and get your dashes back." % (" (%s)" % hud.key("dash") if hud.key("dash") else "")); Fx.sound("shatter", e.position); Fx.shards(c, 12, Color(.8, .9, 1), 5); if named("crack"): Loot.wonder(self, e.position)
	if w and e.hp > 0: marks(e)
	if w: extras(e, d, crit)
	if S.k: Loot.struck(self, e, S, w)
	if e.hp <= 0 and not e.dead: slain(e, w, o)
func ignite(e: Foe) -> void:
	if e.chill > 0: # fire on frost: steam
		e.chill = 0; e.frozen_t = 0; var p := e.position; later(.02, func(): blast(p, 130, 34, {kn = 160, po = 1.5, c = Color(.85, .95, 1)})); return
	e.burn_t = 2.8
# what a blow leaves on a monster
func marks(e: Foe) -> void:
	if has("fire"): ignite(e)
	if has("bleed"): e.bleed_t = 4
	if hero.cls == "seamstress": e.stuck = mini(14, e.stuck + 1)
	if has("frost"): chill(e, 1)
func chill(e: Foe, n: int) -> void:
	e.chill = mini(5, e.chill + n); e.chill_t = 3.5; if e.burn_t > 0: e.burn_t = 0; ignite(e); return
	if e.chill >= 5: e.chill = 0; e.frozen_t = .7 if e.big else 2.2; Fx.shards(e.position + Vector3(0, 1, 0), 10, Color(.7, .95, 1), 3, .8); Fx.efk("cold", e.position, 1.6); Fx.sound("shatter", e.position, -4, 1.4); Fx.text(e.position + Vector3(0, 2.6, 0), "Frozen", Color(.7, .95, 1), 38)
# what else happens when a blow lands
func extras(e: Foe, d: float, crit: bool) -> void:
	var H := hero; var N: Array = foes.filter(func(f): return f != e and f.live() and gap(f, e.position) < 6.0); N.sort_custom(func(a, b): return a.position.distance_to(e.position) < b.position.distance_to(e.position)); tolls += 1; var c := e.position + Vector3(0, 1, 0)
	if has("thread"): for f in N.slice(0, 2): Fx.beam(c, f.position + Vector3(0, 1, 0), .05, Color(1, .2, .3), .25); hit(f, d * .33 / H.up.dmg, {soft = 1, kn = 0, po = .3})
	if has("storm") and tolls % 6 == 0: bolt_from(e, 3, 26)
	if H.cls == "lensgrinder" and crit: for f in N.slice(0, 2): Fx.beam(c, f.position + Vector3(0, 1, 0), .1, Color(.75, .95, 1), .2); hit(f, d * .5 / H.up.dmg, {soft = 1, kn = 20, po = .5})
	if H.cls == "bellringer" and tolls % 8 == 0: Fx.sound("bell", H.position, -4); ring(H.position, 240, 620, 18, {c = Color(1, .82, .5), kn = 220, po = 1.5, stun = .8})
	if H.cls == "glassblower" and tolls % 6 == 0: later(.03, blast.bind(H.position, 120, 24, {kn = 200, po = 1.5, burn = 1, c = Color(1, .42, .14)}))
func burst_open(p: Vector3) -> void: if web.has("drop"): later(.03, blast.bind(p, 150, 45, {kn = 260, po = 2, c = Color(1, .6, .85)})); hero.heal(4)
func bolt_from(e: Foe, n: int, d: float) -> void: # lightning, from one to the next
	var at := e.position + Vector3(0, 1, 0); var seen := [e]; Fx.sound("laser", e.position, -4, .7); Fx.efk("bolt", e.position, 1.2)
	for i in n + (2 if e.chill > 0 else 0):
		var b: Foe = null; var bd := 5.5; for f in foes: if f.live() and not seen.has(f): var x: float = f.position.distance_to(at); if x < bd: bd = x; b = f
		if not b: return
		var to := b.position + Vector3(0, 1, 0); var mid := (at + to) / 2 + Vector3(randf_range(-.4, .4), randf_range(-.2, .5), 0 if side else randf_range(-.4, .4)); Fx.beam(at, mid, .11, Color(.6, .85, 1), .22); Fx.beam(mid, to, .11, Color(.6, .85, 1), .22); seen.append(b); Fx.efk("volt", b.position, 1.2); hit(b, d, {soft = 1, kn = 30, po = .6}); at = to
var skill := 0 # what the weapon in the hand has learned
func learn() -> void:
	Save.c.set_value("s", "k_" + weapon, int(Save.get_("k_" + weapon, 0)) + 1); if Save.skill(weapon) == skill: return # kept on disk at the end of the hall
	skill = Save.skill(weapon); Save.keep(); var q: Array = Data.LEARN[skill - 1]; Fx.sound("power"); Fx.rise(hero.position, Hero.W[weapon].c); hud.toast("%s learns: %s" % [Hero.W[weapon].n, q[1]], q[2])
func slain(e: Foe, w: bool, o: Dictionary) -> void:
	var two := 1 if e.D.has("weak") or e.big else 2; for i in two: if e.k != "straw": learn() # the strong ones are worth two
	var H := hero; var p := e.position; e.die(); kills += 1; streak = streak + 1 if streak_t > 0 else 1; streak_t = 4; H.ult = minf(100, H.ult + 3 * two * H.up.get("fuse", 1.0)); H.stir(6 * two); glass += int(.35 * two * (2 if has("coin") else 1) * (1 + .2 * vows.size()) * (14 if e.lead else (5 if e.affix else 1)) * (1 + better("glass") + web.get("glass", 0.0)) + randf()); fill((8.0 if e.affix else 1.0) * two + 20 * float(e.big)); if named("kill"): Loot.wonder(self, p)
	if (e.lead or e.big or e.affix and randf() < .15) and trial.is_empty() and L.id != "window": Loot.spill(self, e)
	if trial: trial.n += 1
	if H.up.leech + better("leech") > 0 and H.hp > 0: H.hp = minf(H.mhp, H.hp + two * (H.up.leech + better("leech")) * (.5 if curses.has("dim") else 1.0))
	if H.w.has("life") and H.hp > 0: H.hp = minf(H.mhp, H.hp + 1.5 * two)
	if w: slow(.12, .07 if not e.big else .9)
	Fx.fly(p + Vector3(0, 1, 0), 8 if e.big or e.affix else 2, Color(.6, 1, .9)); if e.big: big_end(p)
	if has("burst"): later(.1, blast.bind(p, 120, 30, {kn = 200, po = 1.5, c = Color(1, .7, .4)}))
	if has("ink"): fire(p, 3.0, Color(.55, .35, 1))
	if H.cls == "inkwright": fire(p, 1.6, Color(.55, .35, 1))
	if H.cls == "kindler" and (o.has("burn") or e.burn_t > 0): for f in foes: if f.live() and f.position.distance_to(p) < 3.2: f.burn_t = 2.8
	if e.big: hud.boss = null; for f in foes.duplicate(): if f != e and not f.dead: f.die()
func big_end(p: Vector3) -> void:
	Fx.quake(p, 1.6); shake(1); Fx.punch = 4; Fx.sound("roar", p, 0, .8); Fx.pillar(p, 2.4, Color(1, .85, .6), 12, 1.6); Fx.glint(p + Vector3(0, 1.5, 0), 6, Color(1, .8, .5), .7)
	for i in 5: later(.12 + i * .16, func(): var q := p + Vector3(randf_range(-2.4, 2.4), randf_range(.4, 2.6), 0.0 if side else randf_range(-2.4, 2.4)); Fx.flash(q, 1.6, Color(1, .7, .35)); Fx.shards(q, 14, Color(.8, .9, 1), 8, 1.2); Fx.quake(q, .5); Fx.sound("shatter", q, -3, .8))
# dash through someone cracked: the finishing cut
func finish(e: Foe) -> void:
	e.cracked = 0; e.cracks += 1; e.poise = e.whole(); hero.inv = .45; hero.dashes = int(hero.D.da) + int(hero.up.dash); drawn(e.position + Vector3(0, 1, 0)); Fx.sound("finish", e.position); Fx.efk("eclipse", e.position + Vector3(0, 1, 0), 1.5, hero.w.c.lightened(.3)); Fx.efk("burst", e.position + Vector3(0, .8, 0), 1.6); Fx.text(e.position + Vector3(0, 2.6, 0), "Shatter", Color(1, .75, .4), 56); hero.ult = minf(100, hero.ult + 8); realm.wave(e.position, Color(1, .8, .55), 1.6); shake(.5); Fx.punch = 2.2; hero.hp = minf(hero.mhp, hero.hp + 4); Fx.beam(e.position - hero.dash_d * 3 + Vector3(0, 1, 0), e.position + hero.dash_d * 3 + Vector3(0, 1, 0), .3, Color.WHITE, .3); slow(.15, .1); Fx.quake(e.position, .8); Fx.glint(e.position + Vector3(0, 1, 0), 3.2, Color(1, .8, .5), .4)
	var p := e.position; hit(e, 190 if e.big else 9999, {kn = 0, po = 0, w = 0}); for f in foes: if f != e and f.live() and f.position.distance_to(p) < 2.2: hit(f, 24, {kn = 340, po = 2, from = p})
func arc(H: Hero, rg: float, wide: float, d: float, kn: float, po: float, lift := false) -> void:
	var rg0 := rg; rg *= U * H.up.area * (1 + better("reach")); var n := 0
	for e in foes.duplicate(): if e.live() and gap(e, H.position) < rg + e.r and (wide > 6 or absf(H.face.signed_angle_to(H.flat(e.position - H.position), Vector3.UP)) < wide / 2 + .15 or gap(e, H.position) < e.r + .3): hit(e, d, {kn = kn, po = po, w = 1, burn = H.w.get("burn", 0)}); n += 1; if lift and not e.big: e.lift = 1.4
	if n: shake(.1 + .04 * n)
	light_lamps(H.position + H.face * rg * .6, rg * .7); if realm is Theatre: realm.twin(arc.bind(H, rg0, wide, d, kn, po, lift))
func blast(p: Vector3, rad: float, d: float, o := {}) -> void:
	if realm is Library and o.get("burn", 0): realm.ignite(p, minf(rad * U * .6, 2.0), hero)
	var R: float = rad * U * hero.up.area; var c: Color = o.get("c", hero.w.c); Fx.ring(p, R * 1.1, c, .35); Fx.flash(p + Vector3(0, .6, 0), R * 1.2, c, .22); Fx.darts(p + Vector3(0, .3, 0), 8 if o.has("quiet") else 22, c, 5 + R * 4, Vector3.UP, 85, 1.2)
	if not o.has("quiet"): Fx.light(p + Vector3(0, 1.2, 0), c, 10 if o.get("burn", 0) else 5, R * 3.4, .35, .18 if o.get("burn", 0) else 0.0); Fx.sound("fire" if o.get("burn", 0) else "slam", p, -4); Fx.sound("boom", p, clampf(-13 + R * 3.4, -11, 1) - (0.0 if o.get("burn", 0) else 6.0), clampf(1.45 - R * .16, .75, 1.3)); # the part a phone's small speaker can play
	if not o.has("quiet"): shake(clampf(d / 160, .06, .5)); realm.wave(p, c, clampf(d / 60, .3, 1.5))
	if d >= 40 and not o.has("quiet"): Fx.quake(p, clampf(d / 90, .35, 1.3)); Wreck.push(p, R * 1.6, clampf(d / 50, .6, 1.5)); Fx.scorch(p, R * .8, c, 3.0); Fx.shards(p + Vector3(0, .2, 0), 10, Color(.42, .4, .4), 5 + R, .8)
	if not o.has("quiet"):
		if o.get("burn", 0): for i in 2: Fx.flip("burst", p + Vector3(0, .5 + .3 * i, 0), R * (1.35 - .3 * i), c, .75 - .2 * i, Vector3.ZERO, 1.0 - i)
		if o.get("burn", 0): Fx.sparks(p + Vector3(0, .4, 0), 14, Color(1, .6, .25), 7, .1, Vector3.UP, -7)
		elif d >= 40 or Fx.dots: Fx.flip("burst", p + Vector3(0, .5, 0), R * 1.2, c, .55, Vector3.ZERO, .5); if Fx.dots: Fx.efk("burst", p + Vector3(0, .3, 0), R * .9, c.lightened(.2))
	for e in foes.duplicate(): if e.live() and gap(e, p) < R + e.r: hit(e, d * (1.25 if hero.cls == "kindler" else 1.0), {kn = o.get("kn", 200), po = o.get("po", 1), burn = o.get("burn", 0), stun = o.get("stun", 0), from = p})
	light_lamps(p, R); if realm is Theatre: realm.twin(func(): blast(realm.m(p), rad, d, o))
# whose blow was that
func who(p: Vector3) -> String:
	var b := ""; var bd := 99.0; for f in foes: var d: float = f.position.distance_to(p); if d < bd: bd = d; b = f.D.n
	return b if b else by
func on_strip(p: Vector3, d: Vector3, len: float, w: float, who := Vector3.INF) -> bool:
	if who == Vector3.INF: who = hero.position
	for y in [.2, .9, 1.6] if side else [0]:
		var v := who + Vector3(0, y, 0) - p; if not side: v.y = 0
		var x := v.dot(d); if x > -w and x < len + w and (v - d * x).length() < w: return true
	return false
func line_hit(p: Vector3, d: Vector3, len: float, w: float, dm: float, o := {}) -> void:
	if side: p.y += 1
	for e in foes.duplicate(): if e.live() and on_strip(p, d, len, w + e.r, e.position + Vector3(0, e.y, 0)): hit(e, dm, o)
	if realm is Theatre: realm.twin(func(): line_hit(realm.m(p), Theatre.md(d), len, w, dm, o))
func ring(p: Vector3, rad: float, v: float, d: float, o: Dictionary) -> void: rings.append({p = p, r = .3, m = rad * U, v = v * U, d = d, o = o, seen = {}, who = hero, src = src}); Fx.ring(p, rad * U, o.c, rad / v); Fx.ring(p, rad * U * .8, o.c, rad / v); if realm is Theatre: realm.twin(func(): ring(realm.m(p), rad, v, d, o))
func beam(p: Vector3, d: Vector3, len: float, dm: float, c: Color, split: int, skip: Foe = null) -> void:
	if realm is Theatre and not skip: realm.twin(func(): beam(realm.m(p), Theatre.md(d), len, dm, c, split))
	var L := len * U; var b: Foe = null; for e in foes: if e.live() and e != skip and on_strip(p + (Vector3.UP if side else Vector3.ZERO), d, L, e.r + .2, e.position + Vector3(0, e.y, 0)): var x: float = (e.position - p).dot(d); if x < L and x > 0: L = x; b = e
	Fx.beam(p + Vector3(0, 1, 0), p + d * L + Vector3(0, 1, 0), .13 if split else .08, c, .11); if not b: for q in ceili(L) + 1: light_lamps(p + d * minf(q, L), .5) # all along the ray
	if not b: return
	hit(b, dm, {w = 1, po = .35, kn = 18}); if split: var N := foes.filter(func(e): return e.live() and e != b and e.position.distance_to(b.position) < 3.8); for e in N.slice(0, split): beam(b.position, hero.flat(e.position - b.position), 240, dm * .6, c, 0, b)
func boom(p: Vector3, rad: float, d: float, c: Color, quiet: int) -> void: # theirs
	if quiet == 0: Fx.efk("fire", p, rad * U * .9, c.lightened(.35)); Fx.flip("burst", p + Vector3(0, .5, 0), rad * U * 1.3, c.lightened(.2), .6)
	Fx.flash(p + Vector3(0, .5, 0), rad * U * 1.2, c); Fx.darts(p, 12, c, 9, Vector3.UP, 80); if quiet == 0: Fx.sound("slam", p); Fx.quake(p, .4); Fx.scorch(p, rad * U * .7, c, 2.5); Wreck.push(p, rad * U * 1.6, .9)
	all_(func(): if hero_gap(p) < rad * U + .15: hero.hurt(d, p))
# their blows, for everyone who stands in the way
func cut(p: Vector3, d: Vector3, len: float, w: float, dm: float, from: Vector3) -> void: all_(func(): if on_strip(p, d, len, w): hero.hurt(dm, from))
func on_fan(p: Vector3, d: Vector3, len: float, half: float) -> bool:
	if side: return on_strip(p + Vector3(0, .8, 0), d, len, 1.0)
	var v: Vector3 = hero.position - p; v.y = 0; var l := v.length(); return l < len + .15 and (l < .9 or absf(d.signed_angle_to(v, Vector3.UP)) < half + .3 / l)
func sweep(p: Vector3, d: Vector3, len: float, half: float, dm: float, from: Vector3) -> void: all_(func(): if on_fan(p, d, len, half): hero.hurt(dm, from))
func thump(p: Vector3, r: float, dm: float) -> void: all_(func(): if hero_gap(p) < r: hero.hurt(dm, p))
func drag(p: Vector3, k: float, far := 99.0) -> void: each(func(): if hero.position.distance_to(p) < far: hero.kick += hero.flat(p - hero.position) * k)
# something falls out of the dark: 0 burning glass, 1 a boot
func fall(p: Vector3, rad: float, d: float, c: Color, t: float, boot := 0) -> void:
	p = realm.under(realm.fit(p, .1, maxi(hall, 0))); var w := Fx.warn(p, Vector3.ZERO, 0, rad * U, Color(c, .7)); var b := MeshInstance3D.new(); b.mesh = Fx.tri; var s := 5.0 if boot else rad * U * 1.5; b.material_override = Fx.glass_m if not boot else Hero.prop_mat(); if boot: b.mesh = Kitchen.mesh_of("step", "foe"); b.material_override = Kitchen.leather()
	var hot := not boot and c.r > .9 and not Fx.dots; if hot: b.mesh = Realm.rock(3); b.material_override = Decor.glow_mat(Color(1, .3, .06), .9); s *= .3
	add_child(b); b.scale = Vector3.ONE * (s if not boot else 3.6); if hot: b.add_child(Flame.make("comet", 5.5, c).aim(Vector3(-1.5, -11, 0)))
	b.position = p + Vector3(1.5 * float(not boot), 11, 0); if not boot: b.rotation = Vector3(.3, randf() * 6, .2)
	var tw := b.create_tween(); tw.tween_property(b, "position", p, t).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD); if boot: tw.tween_interval(.25); tw.tween_property(b, "position:y", p.y + 14, .5).set_ease(Tween.EASE_IN)
	tw.tween_callback(b.queue_free); later(t, func():
		w.queue_free(); blast(p, rad, d, {kn = 300, po = 4 if boot else 1.5, burn = int(c.r > .9 and not boot), c = c})
		if boot: shake(.8); realm.wave(p, c, 2.5)
		else: Fx.shards(p + Vector3(0, .3, 0), 8, c, 5))
func well(p: Vector3, t: float, f: Callable) -> void:
	var w := Fx.warn(p, Vector3.ZERO, 0, 2.6, Color(.6, .5, 1, .8)); for i in 8: later(t * i / 8, func(): Fx.sparks(p + Vector3(randf_range(-2, 2), .5, randf_range(-2, 2)), 3, Color(.7, .6, 1), 2, .2); for e in foes: if e.live() and not e.big and e.position.distance_to(p) < 4.2: e.kick = (p - e.position) * 2.6)
	later(t, func(): w.queue_free(); f.call())
func fire(p: Vector3, t: float, c := Color(1, .45, .15)) -> void:
	if realm is Theatre: realm.twin(func(): fire(realm.m(p), t, c))
	if realm is Library: realm.ignite(p, 1.0, hero)
	if fires.size() > 40: fires[0].t = 0 # shortcut: the oldest goes out, fine until somebody wants more than forty
	p = realm.under(realm.fit(p, .1)); var n := Node3D.new(); n.position = p; add_child(n); var f := Fx.flame(1.5); f.position.y = .15; n.add_child(f); if c.b > .5: Fx.tint(f, c)
	if Fx.dots: f.visible = false; var q := Fx.px("fire", Vector3.ZERO, .8, false, Color(.75, .6, 1) if c.b > .5 else Color.WHITE, true); q.reparent(n, false); q.position = Vector3(0, 0, .5)
	fires.append({n = n, p = p, t = t, k = 0.0, who = hero})
# floor that burns whoever stands on it. you, too
var lavas: Array = []
func lava(p: Vector3, t: float, d: float, by_: String) -> void:
	if lavas.size() > 14: return
	p = realm.under(realm.fit(p, .1, maxi(hall, 0))); var n := Node3D.new(); n.position = p; add_child(n); for q in 3: var f := Fx.flame(1.5 - .2 * q); f.position = Vector3(.5, 0, 0).rotated(Vector3.UP, q * 2.1); n.add_child(f)
	var i := Fx.scorch(p, 1.5, Color(1, .4, .1), t); lavas.append({n = n, p = p, t = t, d = d, by = by_, k = .3, s = i})
func burn(dt: float) -> void:
	for l in lavas.duplicate():
		l.t -= dt; l.k -= dt; if l.k <= 0: each(func(): if hero.dash_t <= 0 and hero_gap(l.p) < 1.0: l.k = .8; by = l.by; hero.hurt(l.d, Vector3.INF))
		if l.t <= 0: l.n.queue_free(); lavas.erase(l)
	for f in fires.duplicate():
		as_(f.who); f.t -= dt; f.k += dt; if f.k > .33: f.k = 0; for e in foes.duplicate(): if e.live() and gap(e, f.p) < .8 + e.r: hit(e, 5, {dot = 1, po = 0})
		if f.t <= 0: f.n.queue_free(); fires.erase(f)
	for r in rings.duplicate():
		as_(r.who); src = r.src; r.r += r.v * dt; for e in foes.duplicate(): if e.live() and not r.seen.has(e) and absf(gap(e, r.p) - r.r) < .35 + r.v * dt + e.r: r.seen[e] = 1; hit(e, r.d, {kn = r.o.get("kn", 100), po = r.o.get("po", 1), burn = r.o.get("burn", 0), stun = r.o.get("stun", 0), w = r.o.get("w", 0), from = r.p})
		if r.r > r.m: rings.erase(r); light_lamps(r.p, r.m)
	src = NOBODY
func shoot(s: Dictionary) -> void:
	if realm is Theatre and not realm.through: var s2 := s.duplicate(); s2.p = realm.m(s.p); s2.v = Theatre.md(s.v); s2.twin = 1; realm.twin(shoot.bind(s2))
	var n := Node3D.new(); add_child(n); n.position = s.p + Vector3(0, 1.0, 0); var d: Vector3 = s.v.normalized(); n.look_at(n.position + d); s.n = n; s.seen = {}; s.who = hero; s.src = src; var c: Color = s.c
	match s.k:
		"wave": var i := Fx.show_mesh(Fx.sector(2.4, .5), Fx.slash_m, Transform3D(), 0, c); i.reparent(n, false); i.transform = Transform3D(Basis(Vector3.UP, PI).scaled(Vector3.ONE * 1.5), Vector3(0, 0, .9)); i.set_instance_shader_parameter("t", .5)
		"fire": flight(n, d, 1.0 + .45 * s.get("big", 0), c); var l := OmniLight3D.new(); l.light_color = c; l.light_energy = 3; l.omni_range = 4.5; n.add_child(l)
		"candle": flight(n, d, .55, c)
		"bubble":
			var b := Fx.show_mesh(Fx.ball, Fx.orb_m, Transform3D(Basis().scaled(Vector3.ONE * .42), Vector3.ZERO), 0, c); b.reparent(n, false); b.transform = Transform3D(Basis().scaled(Vector3.ONE * .42), Vector3.ZERO); b.create_tween().tween_property(b, "scale", Vector3.ONE * .8, s.life).set_trans(Tween.TRANS_SINE)
			var l := OmniLight3D.new(); l.light_color = c; l.light_energy = 3; l.omni_range = 4.5; n.add_child(l)
		"disc", "roll": # the weapon itself
			var m := Things.model(n, "owl" if s.k == "disc" else "wheel", Vector3.ZERO, 0, 1.5); s.spin = m; if s.k == "roll": m.rotation.y = PI / 2; m.find_child("m", true, false).visible = false
			else: m.rotation.x = 0.0 if side else PI / 2
			var o := Node3D.new(); n.add_child(o); m.reparent(o, false); m.position = -(m.basis * Vector3(.26 if s.k == "disc" else .36, 0, 0)); s.spin = o
		"paper":
			var m := MeshInstance3D.new(); m.mesh = Fx.tri; var k := StandardMaterial3D.new(); k.albedo_color = Color(1, .96, .84); k.emission_enabled = true; k.emission = Color(.5, .44, .3); m.material_override = k; m.rotation.x = -PI / 2; m.scale = Vector3(.55, .75, .2); n.add_child(m)
			for q in [-1, 1]: var g := m.duplicate(); g.position = Vector3(q * .16, .06, .1); g.rotation = Vector3(-PI / 2, 0, q * .9); g.scale = Vector3(.3, .5, .1); n.add_child(g)
		_:
			var i := Fx.show_mesh(Fx.quad, Fx.glow_m, Transform3D(), 0, Color(c, 2)); i.reparent(n, false); i.transform = Transform3D(Basis(Vector3.UP, PI / 2) * Basis(Vector3.RIGHT, -PI / 4), Vector3(0, 0, .3)).scaled_local(Vector3(.75 if s.k == "arrow" else .4, .13, 1)); i.set_instance_shader_parameter("kind", 1.0)
			var b := MeshInstance3D.new(); b.mesh = Fx.tri; b.material_override = Fx.glass_m; b.rotation.x = -PI / 2; b.scale = Vector3(.5, 1.0 if s.k == "arrow" else .5, .5); n.add_child(b)
	shots.append(s)
func flight(n: Node3D, d: Vector3, k: float, c: Color) -> void: # a burning ball with its tail, and embers that stay behind
	n.add_child(Flame.make("comet", 1.35 * k, c).aim(d)); var e := Fx.spray(1.1 * k); e.local_coords = false; e.amount = 12; e.lifetime = .5; e.spread = 80; e.scale_amount_min = .05; e.scale_amount_max = .12; n.add_child(e)
func fly(dt: float) -> void:
	for s in shots.duplicate():
		as_(s.who); src = s.src; if realm is Theatre: realm.ghost = s.has("twin"); realm.through = true
		if s.has("home"): var e := nearest(s.p, 9); if e: var sp: float = s.v.length(); s.v = (s.v + (e.position + Vector3(0, e.y, 0) - s.p).normalized() * dt * 60).normalized() * minf(12, sp + dt * 8); s.n.look_at(s.n.position + s.v)
		if s.has("turn"): # back to whoever threw it
			s.turn -= dt; if s.turn < 0:
				if not s.has("home2"): s.home2 = 1; s.seen.clear()
				var to: Vector3 = (hero.position if not s.has("twin") else realm.m(hero.position)) + Vector3(0, .1, 0) - s.p; if to.length() < .7: s.life = 0
				else: s.v = to.normalized() * maxf(13, s.v.length())
				if s.k == "arrow" and to.length() > .3: s.n.look_at(s.n.position + to)
		if s.has("every"): s.tick = s.get("tick", 0.0) + dt; if s.tick > s.every: s.tick = 0; s.seen.clear(); Fx.sparks(s.p + Vector3(0, .2, 0), 4, s.c, 4, .1)
		if s.has("spin"):
			if s.k == "roll": s.spin.rotation.x -= dt * 14
			elif side: s.spin.rotation.z += dt * 24
			else: s.spin.rotation.y += dt * 24
		s.p += s.v * dt; s.life -= dt; s.n.position = s.p + Vector3(0, 1.0, 0); var out: bool = realm.blocks(s.p, hall); var end: bool = s.life <= 0 or out
		for e in foes.duplicate():
			if not e.live() or s.seen.has(e) or (gap(e, s.p) if side else Vector2(e.position.x - s.p.x, e.position.z - s.p.z).length()) > e.r + s.r + .15: continue
			s.seen[e] = 1; if s.get("R", 0) > 0: end = true; break
			hit(e, s.d, {kn = s.get("kn", 60), po = s.get("po", 1), crit = s.get("crit", false), w = 1, from = s.p - s.v * .1, burn = s.get("burn", 0)}); if s.has("stick"): e.stuck = mini(14, e.stuck + 1)
			if not s.get("pierce", false): end = true; break
		light_lamps(s.p, .5); if end and s.has("turn") and not s.has("home2") and s.life > 0: s.turn = 0; end = false # a wall sends it home early
		if end:
			if s.k == "disc" and s.who.weapon == "owl" and s.who.held: s.who.held[0].visible = not s.who.armless
			if s.has("floor"): fire(s.p, s.floor)
			if s.get("R", 0) > 0: blast(s.p, s.R, s.d, {kn = 200, po = 1.6, burn = 1, c = s.c})
			else: Fx.sparks(s.p + Vector3(0, 1, 0), 4, s.c, 3, .12)
			s.n.queue_free(); shots.erase(s)
	src = NOBODY
func clear_shots() -> void:
	for K in [walls, bolts, sounds, lavas]: for w in K: w.n.queue_free()
	lavas = []; walls = []; bolts = []; sounds = []
func hero_gap(p: Vector3) -> float: return hero.position.distance_to(p) if not side else Vector2(hero.position.x - p.x, maxf(0, maxf(hero.position.y - p.y, p.y - hero.position.y - 1.8))).length()
# what they throw: slow balls of light you can walk between, or dash through
func bolt(p: Vector3, v: Vector3, d: float, c := Color(.4, 1, .9), size := .28, t := 5.0, name_ := "") -> void:
	if hero.w.c.b < .5 and c.r > .9 and c.b < .5: c = Color(.62, .34, 1) # what comes at you never has the colour of your own fire
	var n := Fx.show_mesh(Fx.ball, Fx.orb_m, Transform3D(Basis().scaled(Vector3.ONE * size), p), 0, c)
	if not Fx.dots: n.add_child(Flame.make("comet", 3.4, c).aim(v))
	bolts.append({n = n, v = v, d = d, r = size, t = t, by = name_, g = 0.0})
	if realm is Clock: bolts.back().go = .5; bolts.back().t = 30.0; realm.dress(bolts.back(), c); if bolts.size() > 70: bolts[0].n.queue_free(); bolts.pop_front()
# a sound that rolls outward: dash through it
func shout(p: Vector3, v: float, m: float, d: float, c := Color(1, .35, .3)) -> void:
	var n := Fx.show_mesh(Fx.quad, Fx.warn_m, Transform3D(Fx.lying(), p + Vector3(0, .08, 0)), 0, c); n.set_instance_shader_parameter("kind", 3.0); sounds.append({n = n, p = p, r = .3, v = v, m = m, d = d, hit = {}})
func theirs(dt: float) -> void:
	streak_t -= dt; touch_t -= dt; if freeze_t > 0: return
	all_(meet_bolts); var flow: float = realm.flow() if realm is Clock else 1.0; for b in bolts.duplicate():
		var k: float = 1.0 if b.get("mine", false) else flow; if realm is Clock and b.go > 0: b.go -= dt; k = lerpf(k, maxf(k, 1.0), minf(1, b.go * 3)) # it leaves the hand fast, then the thick air has it
		b.t -= dt; b.v.y -= b.g * dt; b.n.position += b.v * dt * k; var p: Vector3 = b.n.position
		if b.get("mine", false) and realm.ran(b): b.n.queue_free(); bolts.erase(b); continue
		if b.t <= 0 or realm.blocks(p - Vector3(0, 1, 0), hall): Fx.sparks(p, 6, Color(.5, 1, .9), 3, .14); b.n.queue_free(); bolts.erase(b)
	for s in sounds.duplicate():
		s.r += s.v * dt; s.n.scale = Vector3.ONE * s.r
		all_(func(): var who: Variant = [hero, realm.seen] if realm is Theatre else hero; if not s.hit.has(who) and absf(hero_gap(s.p) - s.r) < .25 + s.v * dt: s.hit[who] = 1; hero.hurt(s.d, s.p))
		if s.r > s.m: s.n.queue_free(); sounds.erase(s)
func meet_wall(w: Dictionary) -> void:
	var v: Vector3 = hero.position - w.c; if w.hit.has(hero) or absf(v.dot(w.d) - w.x) >= .3 or absf(v.dot(w.o) - w.gap) <= 1.35: return
	if hero.dash_t <= 0: w.hit[hero] = 1
	hero.hurt(18, hero.position - w.d)
func meet_bolts() -> void:
	for b in bolts.duplicate():
		if b.get("mine", false): continue
		var p: Vector3 = b.n.position; if (hero_gap(p) if side else Vector2(p.x - hero.position.x, p.z - hero.position.z).length()) >= b.r + .3: continue
		var gone: bool = hero.dash_t <= 0; if gone and b.by: by = b.by
		hero.hurt(b.d, p - b.v); if gone and bolts.has(b): Fx.sparks(p, 6, Color(.5, 1, .9), 3, .14); b.n.queue_free(); bolts.erase(b)
func turn_shots(_p: Vector3) -> void: # a parry sends them back
	for b in bolts.duplicate(): if b.n.position.distance_to(hero.position) < 5: shoot({p = b.n.position - Vector3(0, 1, 0), v = -b.v * 2.2, r = .3, d = 30, life = 1.2, k = "needle", c = Color(1, .8, .5)}); b.n.queue_free(); bolts.erase(b)
	for w in walls: w.n.queue_free()
	walls = []
# the Snuffer pushes a wave of black water through the hall, with one gap
func wall(h: int, along: bool) -> void:
	var H: Dictionary = realm.halls[h]; var s := 1.0 if randf() < .5 else -1.0; var d := Vector3(0, 0, s) if along else Vector3(s, 0, 0); var o := d.cross(Vector3.UP); var gap: float = clampf((hero.position - H.c).dot(o) + randf_range(-3.5, 3.5), -H.r * .6, H.r * .6); var n := Node3D.new(); add_child(n); var m := StandardMaterial3D.new(); m.albedo_color = Color(.02, .13, .14); m.emission_enabled = true; m.emission = Color(.05, .3, .3); m.emission_energy_multiplier = .5; m.rim_enabled = true; m.cull_mode = BaseMaterial3D.CULL_DISABLED; m.roughness = .08; var g := swell()
	var x: float = -H.r; while x < H.r:
		if absf(x - gap) > 1.9: var i := MeshInstance3D.new(); i.mesh = g; i.material_override = m; i.position = o * x; i.rotation.y = atan2(d.x, d.z); n.add_child(i)
		x += 1.62
	n.position = H.c - d * H.r; walls.append({n = n, d = d, o = o, gap = gap, c = H.c, x = -H.r, m = H.r, v = H.r * .36, hit = {}}); Fx.sound("heavy", hero.position)
static func swell() -> ArrayMesh: # one piece of a breaking wave
	var P := [Vector2(-.9, 0), Vector2(-.5, .75), Vector2(-.05, 1.35), Vector2(.4, 1.5), Vector2(.62, 1.25), Vector2(.35, 1.05), Vector2(.2, .6), Vector2(.45, 0)]; var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); s.set_smooth_group(1)
	for i in P.size() - 1: Realm.quad4(s, Vector3(-.82, P[i].y, P[i].x), Vector3(-.82, P[i + 1].y, P[i + 1].x), Vector3(.82, P[i + 1].y, P[i + 1].x), Vector3(.82, P[i].y, P[i].x))
	s.generate_normals(); return s.commit()
func push_walls(dt: float) -> void:
	for w in walls.duplicate():
		w.x += w.v * dt; w.n.position = w.c + w.d * w.x
		for i in w.n.get_children(): i.visible = Vector2(w.x, i.position.dot(w.o)).length() < w.m + .2
		each(meet_wall.bind(w))
		if w.x > w.m: w.n.queue_free(); walls.erase(w)
func ghost(H: Hero) -> void: # what a dash leaves behind
	var n: Node3D = H.skel.duplicate(); add_child(n); n.global_transform = H.skel.global_transform; var k := spirit(H.cls)
	for m in Hero.all_meshes(n): m.mesh = Lite.of(m.mesh, 5000); m.material_override = k; m.lod_bias = .2; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	var t := n.create_tween(); t.tween_method(func(v): for m in Hero.all_meshes(n): m.set_instance_shader_parameter("gone", v), .45, 1.0, .3); t.tween_callback(n.queue_free)
func spirit(c: String) -> ShaderMaterial: var k := ShaderMaterial.new(); k.shader = load("res://sh/ghost.gdshader"); k.set_shader_parameter("tex", load("res://hero/m-%s.webp" % c)); return k
# three pale echoes of the hero step out of the water and strike the nearest foe
var echoes: Array = []; var echo_t := 0.0
func echo(d: float) -> void:
	var e := nearest(hero.position, 8.5); if not e or echo_t > 0: return
	if has("echo"): d *= 1.6
	echo_t = .5 if has("echo") else 1.1; Fx.sound("power", e.position, -9, 1.5)
	if echoes.is_empty(): for i in 3: echoes.append(double())
	var a0 := atan2(hero.position.z - e.position.z, hero.position.x - e.position.x)
	for i in 3:
		var n: Node3D = echoes[i]; var to := e.position + Vector3(cos(a0 + (i - 1) * 1.25), 0, sin(a0 + (i - 1) * 1.25)) * (e.r + 1.35); n.position = hero.position; n.rotation.y = atan2(e.position.x - to.x, e.position.z - to.z); n.visible = true
		var ap := Hero.own_player(n); var L := ["atk%d" % i, "atk0", "atk_special", "shoot"].filter(func(q): return ap.has_animation(q)); ap.stop(); ap.play(L[0], 0, .8)
		var t := n.create_tween(); t.tween_property(n, "position", to, .13).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); t.tween_method(fade.bind(n), .1, 1.0, .5); t.tween_callback(n.hide)
		later(.14 + i * .06, strike_echo.bind(e, to, d, i))
func fade(v: float, n: Node3D) -> void: for m in Hero.all_meshes(n): m.set_instance_shader_parameter("gone", v)
func double() -> Node3D:
	var n: Node3D = load("res://hero/%s.glb" % hero.cls).instantiate(); add_child(n); n.scale = Vector3.ONE * 2; var S := Moves.skel_of(n); Hero.hold(S, "weapon", hero.weapon); Grip.give(S, hero.weapon, hero.cls); var ap := Hero.own_player(n); for l in ap.get_animation_library_list(): ap.remove_animation_library(l)
	ap.add_animation_library("", Moves.library(hero.cls, hero.weapon, S, ap.get_node(ap.root_node), side)); var k := spirit(hero.cls); for m in Hero.all_meshes(n): m.mesh = Lite.of(m.mesh, 5000); m.material_override = k; m.lod_bias = .2; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return n
func strike_echo(e: Variant, p: Vector3, d: float, i: int) -> void:
	if not is_instance_valid(e) or not e.live(): return
	var f := hero.flat(e.position - p); Fx.slash(p, f, 2.0, 2.4, Color(.4, 1, .9), i % 2 == 1, .35); hit(e, d, {kn = 40, po = .6, from = p})


# ---------- light ----------
func lit(p: Vector3) -> bool: return heroes.any(func(h): return p.distance_to(h.position) < h.light_r() * .82 and h.hidden_t <= 0) or realm.halls[maxi(hall, 0)].lamps.any(func(l): return l.on and l.p.distance_to(p) < 3.2)
func light_lamps(p: Vector3, rad: float) -> void:
	if realm is Clock and bolts: realm.turn(p, rad)
	if realm is Kitchen or realm is Library or realm is Arena: realm.strike(p, rad)
	if realm.kegs: Keg.struck(self, p, rad)
	for l in realm.halls[maxi(hall, 0)].lamps: if not l.on and l.lock <= 0 and l.p.distance_to(p) < rad + .5: realm.set_lamp(l, true); if hero.cls == "lamplighter" and state == "play": hero.heal(4)
