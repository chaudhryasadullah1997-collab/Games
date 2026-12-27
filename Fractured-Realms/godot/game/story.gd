class_name Story
# What happened that night, told in pieces: the glazier in the workshop, a memory after every boss, the drowned who still speak, things they left behind, two ways to end it.
# every line that is spoken: its name is the file in vo/
const LINES := {
	i1 = "The night the sea came, Isaude poured our town into a window.", i2 = "Then she let it fall.", i3 = "Eight pieces. Each one remembers that night, and each remembers it wrong.", i4 = "You still carry a light. Go in, and ask them what happened.",
	m_drowned = "The harbour keeper put the lamp out an hour early, to save the oil. Eleven boats were still at sea. They could hear the bells. They never found the harbour.",
	m_page = "Isaude drew her daughter again and again, to get her right for the glass. The wrong ones went into a drawer. She never locked it.",
	m_quiet = "They sang, so the boats would know where home was. The water came up, and they sang on. A girl in a red coat started the last verse. Isaude heard it stop.",
	m_fall = "Forty of them carried the great lamp up the tower. When the steps ran out, they kept climbing. Isaude saw their light from across the water. She had a furnace. She had no boat.",
	m_space = "The astronomer had known for nine days. He checked it, and checked it again, and told no one. He wanted so much to be wrong.",
	m_city = "Somebody found one piece in the mud, and hung it in a stairwell. For a hundred years, people have walked past us on their way up to bed.",
	m_clock = "At ten past four, the clockmaker heard the water on the stairs. He put both hands on the great wheel, and held it. As long as the clock did not strike, it had not happened yet. He is still holding it.",
	m_forge = "The furnace asked a memory for every pane. She gave it her wedding, her mother's voice, the smell of rain. For the last pane, it asked for a name. Her daughter's name.",
	end_mend = "So I poured it again, and this time nothing was missing. The lamps are lit. Everyone is home. It is evening, and it will always be evening. Maren asks me when it will be tomorrow. I tell her, soon.",
	end_open = "We took out the last pane, and it was morning. Real morning. One by one they went out into it. Maren held my hand. She asked if it would hurt. I said, look. It is tomorrow.",
	g_first = "Awake? Good. You were in eleven pieces this time. I am only the glazier. Take a weapon. The mirror is over there.", g_again = "There you are again. Poured, cooled, standing. Do not thank me.",
	g_m1 = "You found one. So that is how the lamp went out. I always wondered. No. I did not wonder. I knew.", g_m3 = "Three. It is strange, to hear it told from their side.", g_m5 = "Five. Do you ever ask yourself, why I know you all by name?", g_m7 = "Maren. You brought me her name. Maren.",
	g_mend = "Same evening. Same lamps. Are you happy? They are happy. Listen to them.", g_open = "It was morning. I saw it. And you came back for the others, did you not? There is always another piece.",
	g_l0 = "You lasted longer this time. Not much longer.", g_l1 = "Glass remembers every time it breaks. So do you, I think.", g_l2 = "The furnace asked about you. I told it nothing.",
	h_lamplighter = "You lit our streets, every night at six. You are late.", h_watcher = "You saw the wave first. Nobody believed you. I did not believe you.", h_seamstress = "Forty shrouds, and you left the names open. You were hoping.", h_bellringer = "You rang until the rope went slack. I heard every stroke.",
	h_inkwright = "You wrote all their names down, that night. The ink ran. You remember them anyway.", h_lensgrinder = "You ground the lens for the harbour lamp. It was a good lens. It was never the lens.", h_kindler = "You carried fire to my door, when mine had gone out. That is how all this began.", h_cutter = "You robbed half this town. And then you carried the other half up the stairs.",
	h_leadsmith = "You made the lead that holds the panes. It held. The rest was me.", h_glassblower = "My apprentice. You told me not to do it. You were right, and I did it.",
	e_drowned0 = "Is that the harbour lamp? No. No, that is you.", e_drowned1 = "We could hear the bells. We rowed towards the bells.", e_page0 = "My nose is wrong. She said she would fix it tomorrow.", e_page1 = "If you turn the page, does it hurt?", e_quiet0 = "Do not stop singing. If we stop, we will hear the water.", e_quiet1 = "She had a red coat. You could see it from anywhere.",
	e_fall0 = "I counted two hundred steps. My feet are still counting.", e_fall1 = "Do not look down. There is no down any more.", e_space0 = "Nine days, he knew. He bought my bread, and he said nothing.", e_space1 = "It was such a clear night. We all said so.", e_city0 = "I walk past that window every day. Tonight, something moved in it.", e_city1 = "My grandmother said, the people in there are waiting for morning.",
	e_forge0 = "It asked me what I would miss the least. I should have lied.", e_forge1 = "The glass was still warm, when she put us in.", e_clock0 = "I was only going to stop it for a minute.", e_clock1 = "Listen. Nothing. Is it not beautiful? Nothing has happened yet.", e_library0 = "I went home before the end. I thought there would be another evening.", e_library1 = "Did the dragon get home? You were there. Tell me.", e_arena0 = "She drew all night, and in the morning there were ten of us.", e_arena1 = "Do not close it all the way round me. Please. Leave a little gap.", m_arena = "Before the window, there was a drawing. One night, on the kitchen floor, with ink up to her elbows. Ten people, and a wolf she had not meant to draw. In the morning she had the colours ready: red, blue, yellow. And she looked at it, and thought: if I colour them in, they will be finished. So she left us white. She said she would come back to it.", e_theatre0 = "Row four, seat nine. I bought two tickets.", e_theatre1 = "She never once looked at us. She was looking at the one in the glass.", m_theatre = "There was a girl who had to learn the swan, and nobody to teach her. So Isaude poured her a mirror, as tall as the stage. They practised together all winter, she and the one in the glass. On the evening itself the water came in under the doors. The girl is here somewhere, with the rest of us. But nobody told the other one. She has been waiting for her cue ever since.", m_library = "Every evening she read to the whole town. The night the water came, she was in the middle of a sentence. She looked up, and she closed the book. Nobody ever heard how it ended. It has been waiting for the last word ever since.", e_kitchen0 = "We called up to her for a year. She had such heavy shoes.", e_kitchen1 = "I like it under the table. It is the only place she ever sat still.", m_kitchen = "She swept the floor, and counted eight pieces. The smallest had rolled under the table, and we were in it. We called up to her for a year. She walked over us every night, looking for us.", e_window0 = "Mama? Is it tomorrow?"}
const TITLES := {drowned = "The lamp", page = "The drawer", quiet = "The song", fall = "Two hundred steps", space = "Nine days", city = "A hundred years", forge = "The price", clock = "Ten past four", kitchen = "Under the table", library = "Half a sentence", arena = "Ten people and a wolf", theatre = "The other one"}
# who speaks: a body from the heroes, how big. the coat is Maren
const GHOSTS := {drowned = [["leadsmith", 1.0], ["seamstress", 1.0]], page = [["lensgrinder", .62], ["seamstress", .6]], quiet = [["inkwright", 1.0], ["lamplighter", 1.0]], fall = [["watcher", 1.0], ["seamstress", 1.0]], space = [["kindler", 1.0], ["lamplighter", 1.0]], city = [["cutter", 1.0], ["seamstress", 1.0]], forge = [["glassblower", 1.0], ["inkwright", 1.0]], window = [["redcoat", 1.05]], clock = [["bellringer", 1.0], ["watcher", 1.0]], kitchen = [["seamstress", .9], ["lensgrinder", .62]], library = [["leadsmith", 1.0], ["seamstress", .6]], arena = [["inkwright", 1.0], ["cutter", 1.0]], theatre = [["watcher", 1.0], ["seamstress", .7]]}
# what they left behind: hall, thing, metres high (boat: long), how far out, name, words, what you do, lamp
const LAND := {
	drowned = [[0, "boat", 7.5, .6, "The Marigold", "Eleven boats went out. This one came back by itself.", "Look under the net", Color(.5, .95, 1)], [2, "bigbell", 3.6, .58, "The great bell", "It fell when the rope went slack. Somebody was still holding on.", "Touch it", Color(1, .75, .4)], [4, "beacon", 8.5, .84, "The harbour lamp", "Cold. The oil is still full to the brim.", "Open the glass", Color(.6, .9, 1)]],
	quiet = [[1, "organ", 7.5, .8, "The organ", "The last note is still pressed down.", "Lift the key", Color(1, .97, .9)], [2, "coat", 1.9, .3, "A red coat", "Everything in here is wet. The coat is dry.", "Fold it over the chair", Color(1, .5, .4)]],
	space = [[1, "scope", 6.2, .6, "The astronomer's eye", "It does not point at the stars. It points at the sea.", "Look through it", Color(.75, .6, 1)], [3, "desk", 2.3, .5, "Nine days of sums", "The same answer, nine times over. The last page says: tell them.", "Turn the page", Color(1, .75, .4)]],
	city = [[0, "noodle", 3.3, .55, "The night kitchen", "The soup is still warm. There is nobody here, apart from you.", "Eat something", Color(1, .5, .4)], [2, "stop", 3.0, .7, "The last bus", "The next one comes at six in the morning. It has never come.", "Sit down for a moment", Color(.4, .95, 1)], [4, "pane", 5.0, .84, "The window on the stairs", "There we are, all of us. From out here we look very small.", "Wipe the glass", Color(1, .75, .45)]],
	forge = [[1, "crucible", 4.4, .6, "The last pour", "It never set. She never came back to finish it.", "Warm your hands", Color(1, .5, .15)], [3, "rack", 3.4, .6, "Everybody", "One small figure for each of us she saved. The first ten look like you.", "Find yourself", Color(1, .7, .4)]],
	library = [[1, "book", 3.4, .8, "The book she closed", "It opens by itself, at the same page, every time you look away.", "Read the last line", Color(1, .75, .4)], [3, "desk", 3.6, .7, "Her reading desk", "The candle has burned down exactly as far as page 211.", "Sit down", Color(1, .75, .4)]],
	arena = [[1, "desk", 3.6, .66, "The drawing table", "Three pots of colour. The lids have never been off.", "Try to open the red one", Color(1, .75, .4)], [3, "pane", 5.0, .7, "The first pane", "It is only paper, held up to the light. You can see all ten of you in it, and something with teeth.", "Hold it to the light", Color(1, .75, .45)]],
	theatre = [[1, "horse", 2.6, .68, "Something from the first act", "It was only on for a minute. It got the longest applause.", "Pat its neck", Color(1, .75, .5)], [3, "coat", 1.9, .62, "Row four, seat nine", "A coat over the back of the seat, to keep it free. It is still free.", "Leave it there", Color(1, .6, .45)]],
	kitchen = [[1, "cup", 6.0, .72, "Her cup", "Cold tea, up to here. She poured it, and heard something at the door.", "Knock on it", Color(1, .75, .4)], [3, "nut", 3.0, .6, "A walnut", "Maren made boats out of the shells. This one never sailed.", "Put your ear to it", Color(1, .75, .4)]],
	window = [[0, "horse", 2.6, .62, "Maren's horse", "Made from what was left over.", "Set it rocking", Color(1, .6, .9)]]}
static func found() -> int: return TITLES.keys().filter(func(k): return Save.get_("mem_" + k, false)).size()
static func heard() -> int: return LINES.keys().filter(func(k): return k.begins_with("e_") and Save.get_("said_" + k, false)).size()
static func say(k: String, who := "") -> float: # speaks it, and writes it at the foot of the picture
	var t := Fx.say(k); Fx.root.hud.speak(who, LINES[k], maxf(t, 1.6 + LINES[k].length() * .05)); if not Save.get_("said_" + k, false): Save.put("said_" + k, true)
	return t
# ---------- the workshop ----------
static func next_line(cls: String, asked: bool) -> String: # what the glazier has to say now. asked: you went and stood beside her
	var new := func(k: String) -> bool: return not Save.get_("said_" + k, false)
	if new.call("g_first"): return "g_first"
	var top: Array = [[7, "g_m7"], [5, "g_m5"], [3, "g_m3"], [1, "g_m1"]].filter(func(q): return found() >= q[0]); if top and new.call(top[0][1]): return top[0][1]
	for k in ["open", "mend"]: if Save.get_("end_" + k, 0) and new.call("g_" + k): return "g_" + k
	if int(Save.get_("n_runs", 0)) > 0 and new.call("g_again"): return "g_again"
	if asked and new.call("h_" + cls): return "h_" + cls
	return (["g_l0", "g_l1", "g_l2", "h_" + cls] if asked else ["g_l0", "g_l1", "g_l2"]).pick_random() if asked or randf() < .5 else ""
static func workshop(R: Realm) -> void:
	var G: Node3D = Fx.root; var y := .2; var p := Vector3(-3.9, y, 2.2); var m := Things.model(R, "glazier", p, .9, 1.68, 1.0); R.blocks_.append({c = p, x = .35, z = .35, a = 0.0}); Things.lamp(R, p + Vector3(.5, 1.5, .6), Color(1, .6, .3), 2.4, 3.6)
	var t := m.create_tween().set_loops(); t.tween_property(m, "scale:y", 1.71, 1.7).set_trans(Tween.TRANS_SINE); t.tween_property(m, "scale:y", 1.68, 1.7).set_trans(Tween.TRANS_SINE)
	R.spots.append({p = p + Vector3(.9, 0, .5), r = 1.35, n = "The glazier", t = "She poured you, and will pour you again. She knows more than she says.", act = "Listen", i = 14, f = func(): say(next_line(G.cls, true), "The glazier")})
	# the window in the floor: a pane for every memory, and the last one for the end
	var q := MeshInstance3D.new(); var pm := PlaneMesh.new(); pm.size = Vector2.ONE * 6.4; q.mesh = pm; q.position = Vector3(0, y + .025, 2.4); var s := ShaderMaterial.new(); s.shader = load("res://sh/mosaic.gdshader"); s.set_shader_parameter("tex", load("res://tex/rose.webp")); var bits := 0; var i := 0
	for k in TITLES:
		if i < 8 and Save.get_("mem_" + k, false): bits |= 1 << i # the ninth is the one she never counted
		i += 1
	if Save.get_("end_mend", 0) or Save.get_("end_open", 0): bits |= 1 << 8
	s.set_shader_parameter("lit", bits); q.material_override = s; R.add_child(q); if bits: Things.lamp(R, Vector3(0, y + .8, 2.4), Color(1, .75, .8), 1.0 + .3 * found(), 5)
# ---------- in the halls ----------
static func ghost_mat(c: Color) -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://sh/drowned.gdshader"); m.render_priority = 5; m.set_shader_parameter("tint", Vector3(c.r, c.g, c.b)); return m
static func ghost(G: Node3D, n: int, p: Vector3) -> void: # someone who never got out. comes close, speaks once, goes
	var id: String = G.L.id; if not GHOSTS.has(id) or n >= GHOSTS[id].size(): return
	var q: Array = GHOSTS[id][n]; var o := Ghost.new(); o.position = p; o.key = "e_%s%d" % [id, n]; G.realm.add_child(o); var coat: bool = q[0] == "redcoat"; o.m = ghost_mat(Color(.62, .05, .04) if coat else Color(.35, .85, 1)); var b: Node3D = load("res://%s/%s.glb" % ["prop" if coat else "hero", q[0]]).instantiate(); b.scale = Vector3.ONE * q[1] * (1.0 if coat else 2.0); o.add_child(b); if coat: b.position.y = .35
	o.m.set_shader_parameter("tex", load("res://prop/t-redcoat.webp" if coat else "res://hero/m-%s.webp" % q[0]))
	for i in Hero.all_meshes(b): i.material_override = o.m; i.lod_bias = .3; i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	for a in b.find_children("*", "AnimationPlayer", true, false): a.play("idle"); a.speed_scale = .5
	Things.lamp(o, Vector3(0, 1.4, .5), Color(1, .3, .25) if coat else Color(.4, .85, 1), 1.8, 4.5)
class Ghost extends Node3D:
	var key := ""; var m: ShaderMaterial; var t := -1.0; var here := 1.0
	func _process(dt: float) -> void:
		var G: Node3D = Fx.root; var h: Hero = G.lead(); if not h or not G.state in ["play", "won"]: return
		var d := h.position - position; d.y = 0; here = minf(1, here + dt * .8) if t == 0 else move_toward(here, 0.0, dt * .7); rotation.y = lerp_angle(rotation.y, atan2(d.x, d.z), 1 - exp(-dt * 2))
		if t < 0 and d.length() < 4.6 and not G.fight: t = Story.say(key) + 1.2; Fx.sound("bell", position, -18, 1.9); G.gain(6, position)
		if t > 0: t = maxf(0, t - dt)
		m.set_shader_parameter("gone", here)
		if t == 0 and here >= 1: queue_free()
static func land(R: Realm, k: int, free: Callable) -> void: # one great thing in a hall: you see it from the door
	for q in LAND.get(R.plan.get("id", ""), []):
		if q[0] != k: continue
		var H: Dictionary = R.halls[k]; var far: float = H.r * q[3]; var a := -PI / 2
		for i in 40: # as near to the far end as the stairs and the lamps allow
			a = -PI / 2 + (i + 1) / 2 * .11 * (1 if i % 2 else -1); var c := Realm.ring_pos(H.c, far, a); if free.call(a, .3) and H.lamps.all(func(l): return l.p.distance_to(c) > 3.2): break
		var p := Realm.ring_pos(H.c, far, a); p.y = H.c.y + maxf(R.ground(p.x, p.z), .12); var n: String = q[1]; var s: float = q[2]; var turn: float = atan2(H.c.x - p.x, H.c.z - p.z) + {boat = .7, bigbell = .5, scope = .4, desk = PI, crucible = .3}.get(n, 0.0); var o := Node3D.new(); o.position = p; o.rotation.y = turn; R.add_child(o); var foot := 0.0
		if n == "pane": foot = 1.0; var b := MeshInstance3D.new(); b.mesh = Realm.glue([[Realm.box(3.4, .4, 1.8), Realm.at_(0, .2, 0)], [Realm.box(2.6, .8, 1.3), Realm.at_(0, .7, 0)]]); b.material_override = R.trim; o.add_child(b)
		var m := Things.model(o, n, Vector3(0, foot, 0), 0, s, {pane = 2.6, horse = 1.8, stop = 3.0, crucible = 4.0}.get(n, 2.0)); var box := Hero.all_meshes(m)[0].mesh.get_aabb() as AABB
		if n == "boat": m.rotation.z = .1; m.position.y = -.25
		if n == "coat": var c := Things.model(o, "redcoat", Vector3(.03, .87, -.07), .12, 1.3, 0.0); for i in Hero.all_meshes(c): i.set_instance_shader_parameter("flash", Color(.5, .02, .02, .35))
		if n == "rack": figures(R, o)
		if n == "horse": var t := m.create_tween().set_loops(); t.tween_property(m, "rotation:x", .07, 1.6).set_trans(Tween.TRANS_SINE); t.tween_property(m, "rotation:x", -.07, 1.6).set_trans(Tween.TRANS_SINE)
		if n == "rack": R.blocks_.append({c = p + Vector3(sin(turn), 0, cos(turn)) * 1.2, x = 2.3, z = 1.0, a = turn})
		R.blocks_.append({c = p, x = box.size.x * s * .46, z = box.size.z * s * .46, a = turn}); R.lands.append(p); Things.lamp(R, p + Vector3(0, minf(3.4, s * .6) + .6, 0) + (H.c - p).normalized() * (box.size.z * s * .5 + 1.0), q[7], 5.0, 5.5 + s * .5)
		var sp := {p = p + (H.c - p).normalized() * (box.size.z * s * .46 + (2.2 if n == "rack" else .5)), r = 2.0 + box.size.x * s * .25, n = q[4], t = q[5], act = q[6], i = 14}; sp.f = func() -> void:
			var G: Node3D = Fx.root; R.spots.erase(sp); Fx.sound("pickup", p); Fx.rise(p, q[7]); G.gain(8, sp.p); if n == "noodle": G.hero.heal(20)
			if n == "bigbell": Fx.sound("bell", p, 2, .5); R.wave(p, Color(1, .8, .5), 3); G.shake(.4)
			if n == "organ": for i in 4: Fx.sound("bell", p, -4, [.5, .6, .75, 1.0][i])
		R.spots.append(sp)
static func figures(R: Realm, o: Node3D) -> void: # the ten of you, small, in glass, on two steps before the shelf
	var st := MeshInstance3D.new(); st.mesh = Realm.glue([[Realm.box(4.4, .72, .7), Realm.at_(0, .36, 1.15)], [Realm.box(4.6, .36, .7), Realm.at_(0, .18, 1.77)]]); st.material_override = R.trim; o.add_child(st); var i := 0
	for c in Fx.root.ORDER:
		var b: Node3D = load("res://hero/%s.glb" % c).instantiate(); b.scale = Vector3.ONE * .7; b.position = Vector3((i % 5 - 2) * .78, .72 - .36 * (i / 5), 1.15 + .62 * (i / 5)); o.add_child(b); var g := StandardMaterial3D.new(); g.albedo_color = Color(1, .6, .2) if i % 2 else Color(.2, .8, .75); g.emission_enabled = true; g.emission = g.albedo_color * .8; g.roughness = .1; i += 1
		for a in b.find_children("*", "AnimationPlayer", true, false): if a.has_animation("idle"): a.play("idle"); a.speed_scale = 0 # they stand still, for ever
		for m in Hero.all_meshes(b): m.material_override = g; m.lod_bias = .1; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
