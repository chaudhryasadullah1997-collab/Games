class_name Hero extends Node3D
# The one you play. Numbers for reach, speed and time are those of the browser game: 62 units there are one metre here.
const U := 1.0 / 62
const RUN := 300 * U
# melee: hits as [reach, width, damage, knock, crack], the last one of a combo is big. ranged: how often, how hard, how fast
const W := {
	kiln = {tm = [[0.06, 0.2, 230], [0.06, 0.2, 230], [0.08, 0.25, 260], [0.16, 0.52, 480]], n = "Kiln Gauntlets", c = Color(1, .42, .14), k = "melee", burn = 1, hits = [[84, 1.5, 14, 60, 1], [84, 1.5, 14, 60, 1], [94, 2.0, 22, 120, 1.4], [98, 2.2, 28, 300, 2.3]], burst = [66, 86, 26], sp = "Uppercut", spt = "Throws everyone in front of you into the air.", scd = 3.2},
	blade = {tm = [[0.1, 0.34, 250], [0.1, 0.36, 250], [0.2, 0.6, 440]], n = "Wick Blade", c = Color(1, .62, .26), k = "melee", hits = [[126, 2.5, 26, 170, 1.2], [126, 2.5, 26, 170, 1.2], [154, 3.1, 54, 460, 2.9]], wave = 26, sp = "Parry", spt = "Stops a blow and turns it back.", scd = 1.8},
	cutters = {tm = [[0.05, 0.18, 170], [0.05, 0.18, 170], [0.05, 0.18, 170], [0.05, 0.18, 170], [0.12, 0.42, 500]], n = "Diamond Cutters", c = Color(.62, .92, 1), k = "melee", back = 2.0, hits = [[92, 1.9, 12, 40, .6], [92, 1.9, 12, 40, .6], [92, 1.9, 12, 40, .6], [92, 1.9, 12, 40, .6], [116, 2.6, 41, 300, 2.1]], sp = "Blink cut", spt = "Cuts a straight line to where you aim.", scd = 2.6},
	spear = {tm = [[0.1, 0.3, 280], [0.1, 0.3, 280], [0.18, 0.62, 140]], n = "Pen Spear", c = Color(.84, .74, 1), k = "melee", hits = [[190, 0, 22, 190, 1.1], [190, 0, 22, 190, 1.1], [172, 7, 42, 380, 2.9]], sp = "Underline", spt = "One very long thrust through everyone.", scd = 3.2},
	maul = {n = "Lead Maul", c = Color(.72, .64, 1), k = "maul", hold = .85, sp = "Gravity well", spt = "Pulls everyone to one place, then crushes it.", scd = 5.5},
	bow = {n = "Shard Bow", c = Color(.62, .88, 1), k = "bow", hold = .62, sp = "Falling glass", spt = "Nine shards rain on where you aim.", scd = 5.0},
	staff = {n = "Cinder Staff", c = Color(1, .48, .18), k = "gun", rate = 2.1, v = 860, d = 19, R = 92, life = .75, shot = "fire", sp = "Meteors", spt = "Three burning rocks fall where you aim.", scd = 5.5},
	needle = {n = "Needle and Thread", c = Color(1, .5, .7), k = "gun", rate = 6.0, v = 980, d = 9, R = 0, life = .55, shot = "needle", sp = "Pull the thread", spt = "Rips every needle out again. More needles, more damage.", scd = .9},
	bell = {n = "Handbell", c = Color(1, .82, .5), k = "gun", rate = 2.2, v = 560, d = 17, R = 235, life = 1.0, shot = "ring", sp = "Toll", spt = "A great ring that stuns.", scd = 5.0},
	scythe = {n = "Drowned Scythe", c = Color(.55, .95, .8), k = "melee", life = 1, tm = [[.18, .5, 200], [.18, .5, 200], [.26, .74, 160]], an = [["atk2", 1.25], ["atk2", 1.25], ["atk2", .85]], hits = [[150, 3.3, 25, 150, 1.3], [150, 3.3, 25, 150, 1.3], [170, 7, 48, 330, 2.6]], sp = "Reap", spt = "Drags everyone near to you and cuts them all.", scd = 4.0},
	anchor = {n = "Ship's Anchor", c = Color(1, .7, .42), k = "melee", tm = [[.24, .66, 260], [.24, .66, 260], [.3, .9, 340]], an = [["atk0", 1.0], ["atk_dash", .8], ["atk0", .75]], hits = [[165, 2.4, 40, 380, 2.6], [165, 2.6, 44, 380, 2.8], [150, 7, 78, 600, 4.4]], sp = "Cast the anchor", spt = "Throws it in a line and hauls the first ones it hits back to you.", scd = 3.6},
	rapier = {n = "Glass Rapier", c = Color(.7, 1, .88), k = "melee", tm = [[.06, .19, 200], [.06, .19, 200], [.06, .19, 200], [.12, .42, 460]], an = [["atk0", 1.0], ["atk1", 1.0], ["atk0", 1.0], ["atk_dash", 1.0]], hits = [[165, 0, 14, 40, .7], [165, 0, 14, 40, .7], [165, 0, 14, 40, .7], [215, 0, 36, 280, 2.1]], sp = "Flurry", spt = "Eight thrusts in half a second. Nothing can hit you meanwhile.", scd = 3.4},
	crossbow = {n = "Moon Crossbow", c = Color(.75, .85, 1), k = "gun", rate = 2.3, v = 1250, d = 21, R = 0, life = .7, shot = "bolt", sp = "Moon bolt", spt = "One heavy bolt that bursts where it lands.", scd = 4.0},
	prism = {n = "Prism Lens", c = Color(.75, .95, 1), k = "gun", rate = 10.0, v = 0, d = 6, R = 0, life = 0.0, shot = "beam", sp = "Overload", spt = "Five beams at once.", scd = 6.0},
	pole = {n = "Lighter's Pole", c = Color(1, .8, .42), k = "melee", tm = [[.12, .36, 200], [.12, .38, 200], [.2, .66, 160]], hits = [[190, 0, 24, 150, 1.0], [165, 2.4, 26, 200, 1.4], [178, 7, 48, 380, 2.7]], lamp = 1, sp = "Throw the lantern", spt = "It bursts where you aim, blinds them and lights every lamp near it.", scd = 4.5},
	censer = {n = "Burning Censer", c = Color(1, .55, .2), k = "melee", burn = 1, tm = [[.16, .46, 160], [.16, .46, 160], [.24, .74, 120]], hits = [[172, 3.4, 22, 130, 1.1], [172, 3.4, 22, 130, 1.1], [185, 7, 44, 320, 2.4]], floor = 2.2, sp = "Procession", spt = "Swings it round you three times and leaves a ring of fire.", scd = 4.4},
	candles = {n = "Candelabrum", c = Color(1, .72, .34), k = "gun", rate = 2.0, v = 520, d = 13, R = 0, life = 1.5, shot = "flame", fan = [-.5, 0, .5], sp = "Blow them out", spt = "Everyone who burns goes up in one breath. Nobody burning? Then a ring of fire.", scd = 4.0},
	shards = {n = "Throwing Shards", c = Color(.5, .9, 1), k = "gun", rate = 2.7, v = 1150, d = 12, R = 0, life = .5, shot = "bolt", back = 1.6, fan = [-.17, 0, .17], sp = "Out and home", spt = "Twelve knives fly out in a circle, and all of them come back.", scd = 4.0},
	pavise = {n = "Window Shield", c = Color(.62, .78, 1), k = "melee", tm = [[.1, .32, 260], [.1, .34, 260], [.2, .62, 420]], hits = [[112, 2.4, 22, 300, 2.0], [112, 2.6, 24, 320, 2.2], [128, 3.2, 50, 560, 4.0]], guard = .5, sp = "Charge", spt = "Runs over everyone in front of you. Nothing gets through meanwhile.", scd = 3.4},
	owl = {n = "Owl Ring", c = Color(.75, .9, 1), k = "gun", rate = 1.25, v = 900, d = 36, R = 0, life = 2.0, shot = "disc", sp = "Night flight", spt = "The ring circles you for two seconds and cuts everyone it passes.", scd = 5.0},
	shears = {n = "Great Shears", c = Color(1, .45, .55), k = "melee", snip = .2, tm = [[.12, .36, 260], [.12, .38, 200], [.2, .62, 340]], hits = [[172, 0, 24, 120, 1.2], [140, 2.6, 27, 180, 1.3], [165, 2.2, 58, 340, 3.0]], sp = "Snip", spt = "One cut through everyone in front. Whoever is under a third of their life falls.", scd = 4.0},
	whip = {n = "Thread Whip", c = Color(1, .3, .4), k = "melee", tm = [[.15, .38, 0], [.15, .38, 0], [.22, .62, 0]], hits = [[400, 0, 21, -260, .9], [400, 0, 21, -260, .9], [300, 3.0, 40, -420, 2.2]], lash = 1, sp = "Lasso", spt = "Pulls everyone in front of you to your feet and trips them.", scd = 3.8},
	clapper = {n = "Bell Clapper", c = Color(1, .78, .42), k = "melee", tm = [[.18, .5, 260], [.18, .5, 260], [.28, .82, 300]], hits = [[145, 2.5, 34, 300, 2.2], [145, 2.5, 34, 300, 2.2], [150, 3.0, 62, 520, 3.8]], toll = 1, sp = "Strike the hour", spt = "Hits the floor. Three rings roll out, one after another, and stun.", scd = 5.0},
	fork = {n = "Tuning Fork", c = Color(.82, .92, 1), k = "melee", tm = [[.1, .32, 180], [.1, .34, 180], [.18, .58, 220]], hits = [[160, 0, 17, 120, 1.0], [150, 2.0, 18, 140, 1.0], [180, 0, 34, 300, 2.4]], hum = 9, sp = "The right note", spt = "A wall of sound to three sides. It cracks whatever is brittle.", scd = 4.2},
	brush = {n = "Great Brush", c = Color(.62, .45, 1), k = "melee", tm = [[.15, .42, 200], [.15, .42, 200], [.24, .72, 160]], hits = [[175, 3.0, 20, 140, 1.0], [175, 3.0, 20, 140, 1.0], [185, 7, 42, 340, 2.4]], floor = 2.6, ink = 1, sp = "Spill", spt = "Throws the whole pot of ink ahead. It burns where it lies.", scd = 4.6},
	drafts = {n = "Book of Drafts", c = Color(1, .95, .8), k = "gun", rate = 2.6, v = 420, d = 21, R = 0, life = 2.0, shot = "bird", fan = [-.35, .35], sp = "Loose pages", spt = "Twelve birds at once.", scd = 5.5},
	wheel = {n = "Grinding Wheel", c = Color(1, .82, .5), k = "melee", tm = [[.06, .17, 90], [.05, .16, 60], [.05, .16, 60], [.05, .16, 60], [.05, .16, 60], [.12, .42, 380]], hits = [[112, 1.8, 11, 30, .9], [112, 1.8, 11, 30, .9], [112, 1.8, 11, 30, .9], [112, 1.8, 11, 30, .9], [112, 1.8, 11, 30, .9], [130, 2.4, 36, 320, 2.6]], sp = "Let it roll", spt = "The stone rolls on by itself and grinds through everyone.", scd = 3.8},
	telescope = {n = "Star Telescope", c = Color(.6, .8, 1), k = "gun", rate = 1.05, v = 0, d = 66, R = 0, life = 0.0, shot = "ray", sp = "Bring it down", spt = "You saw which star. It falls where you look.", scd = 5.5},
	blowpipe = {n = "Blowpipe", c = Color(1, .6, .22), k = "gun", rate = 1.25, v = 330, d = 36, R = 120, life = 1.5, shot = "bubble", floor = 2.4, sp = "The great bubble", spt = "Lifts everyone where you aim into the air, then bursts.", scd = 5.0},
	greatpane = {n = "Greatpane", c = Color(.55, .8, 1), k = "melee", tm = [[.17, .5, 260], [.17, .5, 260], [.28, .86, 340]], hits = [[168, 2.8, 32, 260, 1.8], [168, 2.8, 32, 260, 1.8], [175, 3.0, 58, 480, 3.2]], glass = 1, sp = "Break the pane", spt = "Fourteen pieces fly in every direction. The blade grows again.", scd = 4.6}}
const AB := {
	boot = ["Boot", "A giant boot comes down where you aim.", 10.0], flare = ["Flare", "A burst of light that stuns and lights every lamp.", 7.0], pyre = ["Pyre", "Three rings of fire roll out from you.", 7.0], snuff = ["Snuff", "Vanish. Your next hit does triple damage.", 9.0], tilt = ["Tilt", "The room tips. Everyone falls the way you aim.", 5.0], float = ["Float", "Lifts everyone off the floor. They take half as much again.", 9.0], leash = ["Leash", "Threads tie everyone near you together and pull.", 9.0], toll = ["Bell", "Shoves and stuns everyone round you.", 6.0], ink = ["Ink", "A burning line of ink that runs ahead of you.", 6.0], reflect = ["Reflect", "Your reflection fights beside you for seven seconds.", 14.0],
	frost = ["Frost", "Cold rolls out of you. Whoever is hit three times freezes.", 8.0], spears = ["Spears", "Three spears of glass follow your blows, then fly off by themselves.", 9.0], ravens = ["Ravens", "Six ink birds hunt whoever is nearest.", 8.0]}
const UL := {glassblower = "Seven Worlds", lamplighter = "Daybreak", kindler = "Cinderfall", cutter = "Thousand Cuts", leadsmith = "Cathedral Falls", watcher = "Still Life", seamstress = "Stitch the World", bellringer = "The Great Bell", inkwright = "Black Page", lensgrinder = "White Light"}
const HERO_TINT := Color(1, .62, .3)
var mark: MeshInstance3D
func foot_ring() -> void: # a thin ring under you with a point where you look: your eye finds it in any crowd
	var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); var n := 48
	for i in n: var a := TAU * i / n; var b := TAU * (i + 1) / n; for v in [[a, .3], [b, .3], [b, .34], [a, .3], [b, .34], [a, .34]]: s.add_vertex(Vector3(sin(v[0]) * v[1], 0, cos(v[0]) * v[1]))
	for v in [Vector3(-.075, 0, .34), Vector3(.075, 0, .34), Vector3(0, 0, .44)]: s.add_vertex(v)
	mark = MeshInstance3D.new(); mark.mesh = s.commit(); var m := Fx.mat("foot"); m.set_shader_parameter("col", Color(G.TINT[seat] if G.seats else Main_env.LINE.get(G.L.id, Main_env.GOLD), .95)); mark.material_override = m; mark.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; mark.position.y = .05; body.add_child(mark)
var G: Node3D # the main scene: foes, realm, shots
var cls := ""; var weapon := ""; var held: Array = []; var D := {}; var w := {}; var body: Node3D; var mesh: MeshInstance3D; var skel: Skeleton3D; var ap: AnimationPlayer; var tree: AnimationTree; var glow: OmniLight3D
var hp := 100.0; var mhp := 100.0; var vel := Vector3.ZERO; var kick := Vector3.ZERO; var aim := Vector3.ZERO; var face := Vector3.BACK; var yaw := 0.0
var dashes := 2; var dash_t := 0.0; var dash_d := Vector3.ZERO; var dash_cd := 0.0; var after_dash := 0.0; var buf_dash := 0.0; var buf_hit := 0.0; var inv := 0.0; var atk := {}; var last_i := -1; var last_t := -9.0; var charge := -1.0; var acd := 0.0; var scd := 0.0; var ecd := 0.0; var ult := 0.0; var parry := 0.0; var hidden_t := 0.0; var triple := false; var twin := 0.0; var twin_n: Node3D; var hits_n := 0; var flow := 0.0; var dead := false; var ghost_t := 0.0; var slot := 0; var T := 0.0; var step_t := 0.0; var idle_t := 0.0; var up := {dmg = 1.0, speed = 1.0, area = 1.0, cd = 1.0, leech = 0.0, crit = .04, dash = 0, flame = 0, take = 1.0, fuse = 1.0}
var flung := 0.0; var toss_cd := 0.0; var armless := false; var fresh := 0.0; var fresh_cd := 0.0; var moon := false; var sure := false; var ran := 0.0; var trail_t := 0.0; var trail: MeshInstance3D; var tips: Array = []; var ward := 10.0; var spears_n: Array = []; var vy := 0.0; var foot := 0.0; var jumps := 0; var wall := 0.0; var rope := {}; var rope_cd := 0.0; var rope_l := 0.0; var rope_n: MeshInstance3D; var prey: Foe; var lean_ := 0.0; var bumped := {}; var buf_jump := 0.0; var again := false; var mist := 0.0
var lit := 0.0; var form_n: Array = []; var drink := 0.0; var drunk := 0.0; var cape: Cape; var grip: Grip; var play := false # false on the choosing screen
# with more players: what is mine while somebody else has the turn (see G.OWN), my place, my controller (-2: whatever is used), my coat, how far they have helped me up
var own := {}; var seat := 0; var dev := -2; var wear := ""; var held_keys := {}; var help := 0.0; var far_t := 0.0; var safe := Vector3.ZERO

static func toon(name: String, dir_: String) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://sh/%s.gdshader" % ("hero" if dir_ == "hero" else "foe")); m.set_shader_parameter("tex", load("res://%s/m-%s.webp" % [dir_, name])); return m
static func all_meshes(n: Node) -> Array: return n.find_children("*", "MeshInstance3D", true, false)

func setup(c: String, game: Node3D, arm := "") -> Hero:
	weapon = arm; cls = c; G = game; D = G.HEROES[c]; mhp = float(D.hp); hp = mhp; dashes = int(D.da)
	body = load("res://hero/%s.glb" % c).instantiate(); body.scale = Vector3.ONE * 2.0; add_child(body); skel = body.find_children("*", "Skeleton3D", true, false)[0]; mesh = all_meshes(body)[0]
	var m := toon(c, "hero"); var ink := ShaderMaterial.new(); ink.shader = load("res://sh/ink.gdshader"); ink.set_shader_parameter("lit", float(G.state not in ["choose", "title", "hub", "lobby", "dress"])); m.next_pass = ink; mesh.material_override = m; var xr := ShaderMaterial.new(); xr.shader = load("res://sh/xray.gdshader"); ink.next_pass = xr if not G.side else null; mesh.extra_cull_margin = 2; mesh.lod_bias = 1.0 if G.state in ["choose", "title"] else .25
	if G.state not in ["choose", "title"]: mesh.mesh = Lite.of(mesh.mesh, 10000 if G.touch else 40000)
	ap = own_player(body)
	take(weapon if weapon else D.weapon)
	blend(); glow = OmniLight3D.new(); glow.position = Vector3(0, 2.0, 0); glow.light_color = HERO_TINT; glow.light_energy = 2.6; glow.light_specular = .03; glow.omni_range = 8; glow.omni_attenuation = 1.1; glow.shadow_enabled = not G.touch and G.seats.is_empty() and Fx.quality > 1; glow.light_size = .12; glow.light_volumetric_fog_energy = .7; glow.light_cull_mask = 1; glow.shadow_caster_mask = 1; add_child(glow)
	# the hero has a soft light of its own from the side of the camera, so the paint stays readable
	for i in all_meshes(body): i.layers = 2
	if G.has_method("arena"): foot_ring()
	var fill := OmniLight3D.new(); fill.position = Vector3(-1.6, 2.9, 2.6); fill.light_color = Color(1, .95, .9); fill.light_energy = 1.05; fill.omni_range = 7; fill.omni_attenuation = .8; fill.light_cull_mask = 2; fill.light_volumetric_fog_energy = 0; add_child(fill)
	trail = MeshInstance3D.new(); trail.mesh = ImmediateMesh.new(); trail.material_override = ShaderMaterial.new(); trail.material_override.shader = load("res://sh/trail.gdshader"); trail.top_level = true; trail.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; trail.extra_cull_margin = 9; add_child(trail)
	dress(); return self
func dress() -> void: # the coat you chose
	if cape: cape.pin.queue_free(); cape.queue_free(); cape = null
	var c := wear if wear else str(Save.coat()); if c not in ["none", "wool"]: cape = Cape.new(); cape.setup(self, Data.COATS[c])
static func own_player(o: Node3D) -> AnimationPlayer: # the two newest bodies come without movements of their own
	var L := o.find_children("*", "AnimationPlayer", true, false); if L: return L[0]
	var p := AnimationPlayer.new(); o.add_child(p); return p
static func paint_mat(n: String, glow := 4.0) -> ShaderMaterial: # painted weapons and furniture
	if mats.has(n): return mats[n]
	var m := ShaderMaterial.new(); m.shader = load("res://sh/arm.gdshader"); m.set_shader_parameter("tex", load("res://prop/t-%s.webp" % n)); m.set_shader_parameter("glow", glow); var k := ShaderMaterial.new(); k.shader = load("res://sh/ink.gdshader"); m.next_pass = k; mats[n] = m; return m
static var mats := {}
static var scenes := {} # a scene nobody holds is read from the disk again each time: a knight cost 13 ms per knight
static func scene(p: String) -> Node3D:
	if not scenes.has(p): scenes[p] = load(p)
	return scenes[p].instantiate()
const HANDLE := {blade = Vector3(-.01, 0, 0), cutters = Vector3(.01, 0, 0), needle = Vector3(.05, 0, 0), prism = Vector3(.05, 0, 0), rapier = Vector3(.01, .04, 0)} # the middle of the handle
static func hold(s: Skeleton3D, bone: String, n: String) -> Node3D:
	var b := BoneAttachment3D.new(); b.bone_name = bone; s.add_child(b); var p: Node3D = scene("res://prop/%s.glb" % n); b.add_child(p); p.position = -HANDLE.get(n, Vector3.ZERO); p.scale = Vector3.ONE * {staff = .8, kiln = .98}.get(n, 1.0)
	for i in all_meshes(p): i.material_override = paint_mat(n)
	return b
# the bow's string is a stiff part of its model. In the hand it is taken out and drawn here, so that it bends, with an arrow on it
var strung := {}
static var bare: ArrayMesh
func string() -> void:
	var p: Node3D = held[0].get_child(0); var m: MeshInstance3D = all_meshes(p)[0]
	if not bare:
		var A := m.mesh.surface_get_arrays(0); var V: PackedVector3Array = A[Mesh.ARRAY_VERTEX]
		for i in V.size(): if absf(V[i].z) < .005 and absf(V[i].x + .0971) < .005 and absf(absf(V[i].y) - .4753) < .0002: V[i] = Vector3.ZERO
		A[Mesh.ARRAY_VERTEX] = V; bare = ArrayMesh.new(); bare.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, A)
	m.mesh = bare; var hand := BoneAttachment3D.new(); hand.bone_name = "hand_r"; skel.add_child(hand); held.append(hand)
	var bit := func(size: Vector3, c: Color) -> MeshInstance3D: var i := MeshInstance3D.new(); i.mesh = BoxMesh.new(); i.mesh.size = size; var k := StandardMaterial3D.new(); k.albedo_color = c; k.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; i.material_override = k; i.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; p.add_child(i); return i
	var tip := MeshInstance3D.new(); tip.mesh = Fx.tri; tip.material_override = Fx.glass_m; tip.rotation = Vector3(0, 0, -PI / 2); tip.position.x = .52; tip.scale = Vector3.ONE * .16
	var shaft: MeshInstance3D = bit.call(Vector3(.52, .008, .008), Color(.75, .93, 1)); shaft.add_child(tip); tip.position.x = .27
	strung = {p = p, hand = hand, s = [bit.call(Vector3(.006, 1, .006), Color(.62, .55, .45)), bit.call(Vector3(.006, 1, .006), Color(.62, .55, .45))], arrow = shaft, a = 0.0}
func draw_string(dt: float) -> void:
	strung.a = lerpf(strung.a, 1.0 if charge > .1 else 0.0, 1 - exp(-dt * (14 if charge > .1 else 40))); var rest_ := Vector3(-.097, 0, 0); var at: Vector3 = strung.p.to_local(strung.hand.global_transform * (Hands.H[cls].r[0] as Vector3)); var nock := rest_.lerp(at, strung.a)
	for i in 2: var end := Vector3(-.097, .475 - .95 * i, 0); var d := nock - end; strung.s[i].transform = Transform3D(Basis(Quaternion(Vector3.UP, d.normalized())).scaled_local(Vector3(1, d.length(), 1)), (end + nock) / 2)
	var aim := (Vector3(.03, nock.y * .3, 0) - nock).normalized(); strung.arrow.visible = charge > .1; strung.arrow.transform = Transform3D(Basis(Quaternion(Vector3.RIGHT, aim)), nock + aim * .26)
# another weapon in the hand, and its movements in the body
func take(n: String) -> void:
	armless = false; weapon = n; w = W[n]; G.forged = Save.forged(n); G.skill = Save.skill(n); for h in held: h.queue_free()
	held = [hold(skel, "weapon", n)]; if n in ["kiln", "cutters"]: held.append(hold(skel, "weapon2", n))
	strung = {}; if n == "bow": string()
	grip = Grip.give(skel, n, cls); for h in held: for i in all_meshes(h): i.layers = 2
	moves_()
func moves_() -> void: # the movements for this weapon, and for how this realm is seen
	for l in ap.get_animation_library_list(): ap.remove_animation_library(l)
	ap.add_animation_library("", Moves.library(cls, weapon, skel, ap.get_node(ap.root_node), G.side))
	if tree: for s in 2: if not ap.has_animation(tree.tree_root.get_node("act%d" % s).animation): tree.tree_root.get_node("act%d" % s).animation = "idle"; tree.set("parameters/shot%d/request" % s, AnimationNodeOneShot.ONE_SHOT_REQUEST_ABORT) # a movement only the old weapon had
static func prop_mat() -> ShaderMaterial: var m := ShaderMaterial.new(); m.shader = load("res://sh/prop.gdshader"); var k := ShaderMaterial.new(); k.shader = load("res://sh/ink.gdshader"); m.next_pass = k; return m

# idle and run mixed by speed, with two blow slots on top so one blow flows into the next
func blend() -> void:
	var t := AnimationNodeBlendTree.new(); var an := func(n: String) -> AnimationNodeAnimation: var a := AnimationNodeAnimation.new(); a.animation = n; return a
	t.add_node("idle", an.call("idle")); t.add_node("run", an.call("run")); t.add_node("pace", AnimationNodeTimeScale.new()); t.add_node("go", AnimationNodeBlend2.new()); t.connect_node("pace", 0, "run"); t.connect_node("go", 0, "idle"); t.connect_node("go", 1, "pace")
	var from := "go"
	for s in 2:
		t.add_node("act%d" % s, an.call("idle")); t.add_node("ts%d" % s, AnimationNodeTimeScale.new()); t.connect_node("ts%d" % s, 0, "act%d" % s); var o := AnimationNodeOneShot.new(); o.fadein_time = .06; o.fadeout_time = .16; t.add_node("shot%d" % s, o); t.connect_node("shot%d" % s, 0, from); t.connect_node("shot%d" % s, 1, "ts%d" % s); from = "shot%d" % s
		for b in ["chest", "head", "arm_l", "fore_l", "hand_l", "arm_r", "fore_r", "hand_r", "weapon", "weapon2"]: o.set_filter_path(NodePath(str(body.get_path_to(skel)) + ":" + b), true)
	t.connect_node("output", 0, from); tree = AnimationTree.new(); tree.tree_root = t; body.add_child(tree); tree.root_node = tree.get_path_to(ap.get_node(ap.root_node)); tree.anim_player = tree.get_path_to(ap); tree.active = true
# play one movement over the run. top: only from the waist up
func act(n: String, speed := 1.0, top := false) -> void:
	if not ap.has_animation(n): return
	whole = 0.0 if top else ap.get_animation(n).length / speed
	tree.set("parameters/shot%d/request" % slot, AnimationNodeOneShot.ONE_SHOT_REQUEST_FADE_OUT); slot = 1 - slot; var t: AnimationNodeBlendTree = tree.tree_root; t.get_node("act%d" % slot).animation = n; t.get_node("shot%d" % slot).filter_enabled = top; tree.set("parameters/ts%d/scale" % slot, speed); tree.set("parameters/shot%d/request" % slot, AnimationNodeOneShot.ONE_SHOT_REQUEST_FIRE)
func rest() -> void: for s in 2: tree.set("parameters/shot%d/request" % s, AnimationNodeOneShot.ONE_SHOT_REQUEST_FADE_OUT)

func flat(v: Vector3) -> Vector3: v.y = 0; v.z = 0.0 if G and G.side else v.z; return v.normalized() if v.length() > .001 else face
# where a shot goes: along the face, but seen from the side also up and down
func way() -> Vector3:
	if not G.side: return face
	var b: Foe = null; var bd := .35; var v := aim - position - Vector3(0, 1, 0); v.z = 0; v = v.normalized() if v.length() > .1 else face
	for e in G.foes: if e.live(): var u: Vector3 = e.position + Vector3(0, e.y + e.D.h * U * .5 - 1, 0) - position; u.z = 0; if u.length() < 11: var a := v.angle_to(u); if a < bd: bd = a; b = e; v = u.normalized()
	return v
func fan(d: Vector3, a: float) -> Vector3: return d.rotated(Vector3.BACK if G.side else Vector3.UP, a)
func stir(n: float) -> void: n *= .5 if n > 0 and G.web.has("echo") else 1.0; flow = clampf(flow + n, 0, 100)
func ahead(d: float) -> Vector3: return position + face * d * U
func snap(k := 1.0) -> void: # turn toward the aim, and a little toward whoever stands there
	face = flat(aim - position); var b: Foe = null; var bd := .5
	for e in G.foes: if e.live() and G.spot(e).distance_to(position) < 210 * U * k + e.r: var a := absf(face.signed_angle_to(flat(G.spot(e) - position), Vector3.UP)); if a < bd and (not G.side or absf(e.position.y - position.y) < 2.5): bd = a; b = e
	if b: face = flat(G.spot(b) - position)

# how far to slide so that this blow reaches whoever snap() turned to
func reach_to(h: float) -> float:
	var b := 9.0; for e in G.foes: if e.live() and absf(face.signed_angle_to(flat(G.spot(e) - position), Vector3.UP)) < .35 and (not G.side or absf(e.position.y + e.y - position.y) < 1.8): b = minf(b, G.spot(e).distance_to(position) - e.r)
	var long: float = float(w.hits[0][0]) * U * .62; return clampf(b - long, 0, minf(2.4, h * 24)) if b < 4.4 else 0.0

func tick(dt: float, inp: Dictionary) -> void:
	T += dt; if dead: return
	var side: bool = G.side
	flow = maxf(0, flow - dt * (2.0 if vel.length() > 2 or dash_t > 0 else 16.0)); ward = maxf(0, ward - dt); mist -= dt; rope_cd -= dt; ran = minf(9, ran + vel.length() * dt)
	if again and ecd < spell_cd() - .7: again = false; cast(G.spell)
	stop_cd -= dt; fresh -= dt; fresh_cd -= dt; inv -= dt; parry -= dt; acd -= dt; buf_dash -= dt; buf_hit -= dt; after_dash -= dt; scd = maxf(0, scd - dt); ecd = maxf(0, ecd - dt); var quick: float = (1 + .22 * flow / 100 + G.better("quick")) * {heavy = .88, quick = 1.18}.get(G.facets.hit, 1.0)
	if hidden_t > 0: hidden_t -= dt; mesh.set_instance_shader_parameter("gone", .55 if hidden_t > 0 else 0.0)
	var most := maxi(1, int(D.da) + int(up.dash)); if dashes < most: dash_cd += dt; if dash_cd > .8: dash_cd = 0; dashes += 1
	aim = inp.aim; var mv: Vector3 = inp.move; if inp.dash: buf_dash = .16
	if inp.hit_now: buf_hit = .3
	if side: mv = Vector3(mv.x, 0, 0)
	# ---- run ----
	var slow := 1.0
	if atk: slow = (.5 if mv.length() > .1 else .2) if atk.big and atk.t < atk.h + .12 else (.8 if atk.t < atk.h + .1 else .95)
	elif charge >= 0: slow = .6
	elif acd > 0 and w.k == "gun": slow = .78
	var want: Vector3 = mv * RUN * float(D.sp) * up.speed * slow * (1.0 if G.fight or side else 1.3); vel = vel.lerp(want, 1 - exp(-(15.0 if mv.length() > .1 else 17.0) * dt)); idle_t = 0.0 if mv.length() > .1 else idle_t + dt
	if buf_dash > 0 and dashes > 0 and dash_t <= 0: go_dash(flat(mv) if mv.length() > .1 else flat(aim - position))
	if dash_t > 0:
		dash_t -= dt; vy = 0.0; if side: position = G.realm.step(position, dash_d * 1120 * U * (.5 + maxf(0, dash_t) / .17) * dt)
		else: position += dash_d * 1120 * U * (.5 + maxf(0, dash_t) / .17) * dt; vel = dash_d * RUN; ghost_t += dt; if ghost_t > (.035 if Fx.quality > 1 else .06): ghost_t = 0; G.ghost(self)
		for e in G.foes.duplicate():
			if not e.live() or G.gap(e, position) > e.r + .7: continue
			if e.cracked > 0:
				if e.get_meta("cut", 0.0) < G.clock + 5.6: G.finish(e) # not in the same dash that cut it loose
			elif G.realm is Theatre and e.k == "marionette": G.realm.snip(e)
			elif G.web.has("dancer") and e not in grazed: grazed.append(e); G.hit(e, 30, {po = 1.5, kn = 60}); Fx.slash(e.position, dash_d, 1.4, 3, Color(.7, .95, 1), false, .2)
		if dash_t <= 0 and not side and G.realm.pit_at(position, .1): dash_t = .02 # never lands in a hole
		if dash_t <= 0: after_dash = .2; inv = maxf(inv, .08)
	elif side: G.realm.walk(self, dt, inp); plunge(inp)
	else: position += (vel + kick) * dt
	kick *= exp(-8 * dt); if not side: G.realm.over = dash_t > 0; position = G.realm.fit(position, .32); G.realm.over = false
	# ---- strike ----
	if inp.special and scd <= 0 and not G.L.has("hook") and dash_t <= .03 and (not atk or atk.done): special()
	if inp.ability and ecd <= 0: ability()
	if inp.ult and ult >= 100: ultimate()
	sip(dt, inp.get("flask", false)); toss_cd = maxf(0, toss_cd - dt); if inp.get("throw", false): Toss.throw(G)
	if inp.get("swap", false) and not armless: G.swap()
	if armless: inp = inp.merged({hit = false, hit_now = false, special = false, ult = false}, true)
	if atk:
		if atk.t < atk.h and atk.get("far", 0.0) > 0: # it arrives exactly when the blow lands
			var st := minf(atk.far, atk.far * dt * quick / maxf(atk.h - atk.t, dt)); atk.far -= st; position = G.realm.step(position, face * st) if side else G.realm.fit(position + face * st, .32); if st > dt * 9: ghost_t += dt; if ghost_t > (.035 if Fx.quality > 1 else .06): ghost_t = 0; G.ghost(self)
		atk.t += dt * quick
		if atk.push and atk.t >= atk.h - .06: kick += face * float(atk.push) * U * (1.15 if vel.length() > 1 else .8); atk.push = 0; trail_t = .16 + (atk.d - atk.h) * .45
		if not atk.done and atk.t >= atk.h: atk.done = true; strike(atk.i)
		if atk.t >= atk.d: last_i = atk.i; last_t = T; atk = {}
	var ds := dash_t > 0 or after_dash > 0
	if diving: pass
	elif w.k == "melee":
		if (buf_hit > 0 or inp.hit) and dash_t <= .03 and (not atk or (atk.done and atk.t > atk.d * .55)):
			var n: int = w.hits.size(); var i: int = 99 if ds else ((atk.i + 1) % n if atk and atk.i != 99 else ((last_i + 1) % n if last_i >= 0 and last_i != 99 and T - last_t < .5 else 0)); buf_hit = 0; after_dash = 0; snap()
			var q: Array = [.05, .36, 380] if i == 99 else w.tm[i]; var close: bool = G.foes.any(func(e): return e.live() and G.gap(e, position) < e.r + 52 * U); var on: bool = side or i == 99 or mv.length() < .2 or flat(mv).dot(face) > .4 # the stick leads: a blow only carries you forward if you are not walking another way
			atk = {i = i, t = 0.0, h = q[0], d = q[1], push = 0.0 if close or not on else float(q[2]), big = i == 99 or i == n - 1, done = false, far = reach_to(q[0]) if on else 0.0}; act("atk_dash" if i == 99 else "atk%d" % i, quick, vel.length() > 1.5 or side); if on and not side and i != 99: vel = vel.lerp(face * vel.length(), .35)
	elif w.has("hold"):
		if ds and buf_hit > 0 and dash_t <= .03 and acd <= 0: buf_hit = 0; after_dash = 0; snap(); acd = .35; atk = {i = 99, t = 0.0, h = .05, d = .34, push = 300.0 if w.k == "maul" else 0.0, big = true, done = false}; act("atk_dash" if w.k == "maul" else "shoot")
		elif inp.hit and acd <= 0 and dash_t <= 0 and not atk:
			if charge < 0: charge = 0; act("charge" if w.k == "maul" else "draw", .7 / w.hold if w.k == "bow" else 1.0, true)
			if charge < 1 and charge + dt / w.hold >= 1: Fx.flash(position + Vector3(0, 1.2, 0), 1.0, Color.WHITE); Fx.sound("tick", position)
			charge = minf(1.3, charge + dt * quick / w.hold); snap(3); if charge > .95 and w.k == "maul": tree.set("parameters/ts%d/scale" % slot, 0.0)
		elif charge >= 0 and not inp.hit:
			if charge > .18: release(minf(charge, 1), charge >= .95 and charge < 1.25)
			else: rest()
			charge = -1
	elif (inp.hit or buf_hit > 0) and acd <= 0 and dash_t <= 0 and held[0].visible: buf_hit = 0; snap(4); gun(ds); after_dash = 0; acd = 1 / float(w.rate) / quick
	if twin > 0: twin -= dt; if twin <= 0 and twin_n: twin_n.queue_free(); twin_n = null
	if twin_n: twin_n.position = position + Vector3(sin(T * .9), 0, cos(T * .9)) * 2.2
	follow(dt); pose(dt, mv)

# he looks at the monster and walks another way: the hips turn to where he goes, the chest (grip.gd) stays on the monster, and going back the legs run backwards
var hips := 0.0; var astern := false; var whole := 0.0 # whole: how long a movement of the whole body still has the legs
func turn_hips(dt: float, sp: float) -> void:
	whole -= dt; var a := 0.0
	if play and not G.side and sp > .6 and dash_t <= 0 and whole <= 0:
		a = angle_difference(yaw, atan2(vel.x, vel.z)); astern = absf(a) > (1.6 if astern else 1.95); if astern: a = wrapf(a + PI, -PI, PI)
	else: astern = false
	hips = lerpf(hips, clampf(a, -1.35, 1.35), 1 - exp(-dt * 14)); grip.twist = hips

func pose(dt: float, mv := Vector3.ZERO) -> void:
	var sp := Vector2(vel.x, vel.z).length(); if dash_t > 0: sp = RUN
	grip.free = drink > 0 or ecd > spell_cd() - .5 if play else false
	tree.set("parameters/go/blend_amount", lerpf(tree.get("parameters/go/blend_amount"), clampf(sp / 2.6, 0, 1), 1 - exp(-dt * 16))); tree.set("parameters/pace/scale", clampf(sp / 3.6, .5, 1.6) * (-1.0 if astern else 1.0))
	if play and not atk and charge < 0 and dash_t <= 0 and sp > .6 and acd <= -.15: var a := lerp_angle(atan2(face.x, face.z), atan2(vel.x, vel.z), 1.0 if G.side else 1 - exp(-dt * 16)); face = Vector3(sin(a), 0, cos(a))
	var want := atan2(face.x, face.z); yaw = lerp_angle(yaw, want, 1 - exp(-dt * (30 if atk else 18))); turn_hips(dt, sp); body.rotation = Vector3(0, yaw + hips, 0); if mark: mark.visible = play and not dead and not G.side and G.fight
	if G.side and play: # it leans in the picture, and hangs from the hand that holds the rope
		var r := Vector3.ZERO; if rope: r = rope.p - position - Vector3(0, 1.7, 0)
		lean_ = lerp_angle(lean_, clampf(-atan2(r.x, r.y), -1.3, 1.3) if rope else -clampf(vel.x * .02, -.16, .16), 1 - exp(-dt * 14)); body.basis = (Basis(Vector3.BACK, lean_) * Basis(Vector3.UP, yaw)).scaled(Vector3.ONE * 2); body.position = Vector3(0, 1.7, 0) - Basis(Vector3.BACK, lean_) * Vector3(0, 1.7, 0) if rope else body.position.lerp(Vector3.ZERO, minf(1, dt * 12))
	elif body.position: body.position = Vector3.ZERO
	if sp > 1 and not G.side: step_t += dt * sp; if step_t > 1.35: step_t = 0; Fx.sound("step", position); G.realm.ripple(position); if G.realm.wet(position): Fx.sparks(position + Vector3(0, .1, 0), 6, Color(.45, .75, .72, .5), 2.2, .07)
	if weapon == "wheel" and held: grind += dt * (26 if atk else 4); (held[0].find_child("spin", true, false) as Node3D).transform = Transform3D(Basis(), Vector3(.36, 0, 0)) * Transform3D(Basis(Vector3.BACK, -grind), Vector3.ZERO) * Transform3D(Basis(), Vector3(-.36, 0, 0))
	draw_trail(dt); if strung: draw_string(dt)
	if G.heroes.size() < 2 or G.lead() == self: RenderingServer.global_shader_parameter_set("hero", position)
	glow.light_energy = lerpf(glow.light_energy, (2.8 if hidden_t <= 0 else .5) * (.55 + .45 * hp / mhp) + sin(T * 13) * .08, 1 - exp(-dt * 7)); glow.omni_range = light_r() + 2.4
func light_r() -> float: return (130 + 215 * hp / mhp) * U * (.35 if hidden_t > 0 else 1.0) * (.65 if G.curses.has("dim") else 1.0)
# the ribbon the swung weapon leaves: the last places of its handle and its point, smoothed
const TRAIL := .24 # how long a blow hangs in the air
var long_ := 0.0
func stretch(dt: float) -> void: # in the blow itself the weapon is a little longer: at this distance that is what the eye catches
	long_ = lerpf(long_, 1.0 if trail_t > 0 and not atk.is_empty() else 0.0, 1 - exp(-dt * 30)); if not held or w.k != "melee" or weapon in ["kiln", "whip", "pavise"]: return
	var b: float = {staff = .8, kiln = .98}.get(weapon, 1.0); for q in held: if q.get_child_count(): var X := q.get_child(0) as Node3D; var H: Vector3 = HANDLE.get(weapon, Vector3.ZERO); X.scale = Vector3.ONE * b * (1 + .24 * long_); X.position = -H - H * b * .24 * long_
func draw_trail(dt: float) -> void:
	stretch(dt)
	trail_t -= dt; for q in tips: q[2] += dt
	tips = tips.filter(func(q): return q[2] < TRAIL); var M: ImmediateMesh = trail.mesh; M.clear_surfaces()
	if trail_t > 0 and held and held[0].visible and weapon != "rapier": var X := (held[0] as Node3D).get_child(0) as Node3D; var len: float = {spear = .62, scythe = .5, maul = .5, anchor = .5, rapier = .6, blade = .55, cutters = .3, kiln = .16, pole = .62, censer = .72, brush = .74, greatpane = .74, clapper = .66, whip = .8, pavise = .25}.get(weapon, .5); var o := position + Vector3(0, 1.1, 0); tips.append([X.global_transform * Vector3(len * .12, 0, 0) - o, X.global_transform * Vector3(len, 0, 0) - o, 0.0, o])
	if tips.size() < 3: return
	trail.material_override.set_shader_parameter("col", w.c if lit <= 0 else Library.HOT); M.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for i in tips.size() - 1:
		var b: Array = tips[i]; var c: Array = tips[i + 1] # round the shoulder, not straight: a fast blow turns a quarter in one frame
		for k in 6:
			var u := k / 6.0; for z in 2: M.surface_set_uv(Vector2(clampf(lerpf(b[2], c[2], u) / TRAIL, 0, 1), z)); M.surface_set_color(Color(clampf(minf(i + u, tips.size() - 1 - i - u) / 1.5, 0, 1), 0, 0)); M.surface_add_vertex((b[3] as Vector3).lerp(c[3], u) + (b[z] as Vector3).slerp(c[z], u))
	M.surface_end()
# glass spears that float beside you
func follow(dt: float) -> void:
	for i in range(spears_n.size() - 1, -1, -1):
		var s: Dictionary = spears_n[i]; s.t -= dt; var a: float = T * 2.2 + i * TAU / 3; var e: Foe = G.nearest(position, 9)
		s.n.position = s.n.position.lerp(position + Vector3(cos(a) * .9, 1.7 + sin(T * 3 + i) * .1, 0.0 if G.side else sin(a) * .9), 1 - exp(-dt * 12)); if e: s.n.look_at(e.position + Vector3(0, 1.01, 0))
		if s.t < 0 and e or s.t < -6:
			if e: var d: Vector3 = e.position + Vector3(0, e.y, 0) - s.n.position + Vector3(0, 1, 0); d.y = d.y if G.side else 0.0; G.shoot({p = s.n.position - Vector3(0, 1, 0), v = d.normalized() * 17, r = .3, d = 42, life = 1.0, k = "arrow", c = Color(.7, .95, 1), po = 2, kn = 200, pierce = true}); Fx.sound("bow", position)
			s.n.queue_free(); spears_n.remove_at(i)
func rest_all() -> void:
	diving = false; atk = {}; charge = -1; drink = 0; rope = {}; rest(); vy = 0; hidden_t = 0; for s in spears_n: s.n.queue_free()
	spears_n = []

# in the side realms: down and strike in the air. Whatever you land on throws you up again
var diving := false; var grind := 0.0; var second := false
func plunge(inp: Dictionary) -> void:
	if not diving:
		if foot > 0 or rope or inp.move.z < .5 or buf_hit <= 0 or (atk and not atk.done): return
		diving = true; buf_hit = 0; charge = -1; snap(); atk = {i = 0, t = 0.0, h = 9.0, d = 1.2, push = 0, big = true, done = true}; act("atk_dash", .8); Fx.sound("swing", position, 0, .8)
	trail_t = .1
	for e in G.foes:
		if e.live() and G.gap(e, position) < e.r + .55 and position.y > e.position.y + e.y - .3: G.src = G.use("hit"); G.hit(e, 46, {w = 1, po = 3, kn = 160, back = 1}); land(12.5); jumps = 1; dashes = maxi(dashes, 1); inv = maxf(inv, .3); return
	if foot > 0: G.src = G.use("hit"); G.blast(position, 120, 34, {kn = 420, po = 2, c = w.c}); G.shake(.3); land(5.0)
	elif vy > 0 or dead: diving = false
func land(v: float) -> void: diving = false; vy = v; foot = 0; atk = {}; Fx.ring(position, 1.7, w.c, .3); Fx.sound("heavy", position, -3)

var grazed := []
func go_dash(d: Vector3) -> void:
	grazed = []
	for e in G.foes: if e.live() and e.cracked > 0 and G.spot(e).distance_to(position) < 270 * U and d.angle_to(flat(G.spot(e) - position)) < .7: d = flat(G.spot(e) - position); break
	dash_d = d; face = d; dash_t = .17; dashes -= 1; dash_cd = 0; buf_dash = 0; diving = false; atk = {}; charge = -1; rope = {}; moon = true; stir(4); act("dash"); Fx.sound("dash", position); Fx.sparks(position + Vector3(0, .3, 0), 10, Color(.4, .85, .8, .6), 5, .16, -d); for i in 3 if not G.side else 0: G.realm.ripple(position + d * i, 1.4)
	if up.flame: for i in 4: G.fire(position + d * i * .8, 1.6)

func tip() -> Vector3: return ((held[0] as Node3D).get_child(0) as Node3D).global_transform * Vector3(.42, 0, 0) if held and held[0].visible else position + face * .6 + Vector3(0, 1.1, 0) # where the weapon ends
func strike(i: int, part := 0.0) -> void:
	G.src = G.use("hit", part); if not part and G.facets.hit == "twice": G.later(.2, func(): if not dead: strike(i, .35))
	var c: Color = w.c if lit <= 0 else Library.HOT; hits_n += 1; if i == 99 and not part and G.skill > 0: G.later(.17, func(): if not dead: act("atk_dash", 1.6, true); strike(99, .6))
	if w.k == "maul" or w.k == "bow": # dash strike of the two you hold
		if w.k == "maul": G.blast(ahead(70), 135, 62, {kn = 560, po = 4, c = c}); Fx.slash(position, face, 2.4, 2.8, c); G.realm.wave(ahead(70), c, 1.4)
		else: for q in [-.2, 0, .2]: arrow(fan(way(), q), .8, false)
		return
	Fx.sound("heavy" if atk.get("big", false) else "swing", position)
	if i == 99:
		if weapon in ["blade", "spear", "rapier", "pole", "fork", "shears", "wheel"]: thrust({blade = 225, spear = 290, rapier = 270, pole = 280, fork = 260, shears = 235, wheel = 200}[weapon], 26, 42, 190, 1.4); mark_floor(false)
		elif weapon == "scythe": G.arc(self, 160, 4.0, 40, 200, 2.0); Fx.slash(position, face, 2.7, 4.2, c, false, .1)
		elif weapon in ["censer", "brush", "greatpane", "whip", "clapper"]: G.arc(self, 170, 7, 42, 260, 2.0); Fx.slash(position, face, 2.8, 6, c, false, .1); mark_floor(true)
		elif weapon == "anchor": G.arc(self, 150, 7, 60, 500, 3.6); Fx.slash(position, face, 2.6, 6, c); G.shake(.4)
		elif weapon == "cutters": G.arc(self, 125, 7, 26, 90, 1.6); Fx.slash(position, face, 125 * U, 6, c)
		else: G.blast(ahead(60), 115, 38, {kn = 420, po = 3, burn = w.get("burn", 0), c = c})
		return
	var h: Array = w.hits[i]
	if w.has("lash"): lash(h[0] * U)
	mark_floor(i == w.hits.size() - 1)
	if h[1] == 0:
		thrust(h[0], 20, h[2], h[3], h[4]); if i == w.hits.size() - 1: G.shake(.2); G.echo(h[2] * .4)
		return
	G.arc(self, h[0], h[1], h[2], h[3], h[4]); Fx.slash(position, face, h[0] * U * up.area * (1 + G.better("reach")) * 1.12, minf(h[1] + .5, 6), Color(c, .5), i % 2 == 1, .1 if h[1] > 3 else .32, .34 if i == w.hits.size() - 1 else .26)
	if i == w.hits.size() - 1:
		G.shake(.25); G.echo(h[2] * .4)
		if w.has("wave"): G.shoot({p = ahead(50), v = face * 640 * U, r = .45, d = w.wave, life = .55, pierce = true, k = "wave", c = c, kn = 200, po = 1.0})
		if w.has("burst"): G.blast(ahead(w.burst[0]), w.burst[1], w.burst[2], {kn = 320, po = 1.7, burn = 1, c = c})
		if w.has("lamp"): G.light_lamps(position, 6); Fx.light(position + Vector3(0, 2, 0), c, 8, 9, .4)
		if w.has("toll"): Fx.sound("bell", position, -3, .8); G.ring(position, 330, 620, 24, {c = c, kn = 160, po = 1.2, stun = .7, w = 1})
		if w.has("glass"): shatter(7, .55, 15)
	if twin > 0 and twin_n: G.blast(twin_n.position + face * 1.4, 80, h[2] * .6, {kn = 60, po = .5, c = Color(.5, .9, .85), quiet = 1})
# what some weapons leave behind with every blow: fire, ink, a wave of sound
func mark_floor(big: bool) -> void:
	if w.has("floor"): for q in ([-1.0, -.35, .35, 1.0] if big else [0.0]): G.fire(position + fan(face, q) * (2.1 if big else 1.8), float(w.floor), Color(.55, .35, 1) if w.has("ink") else Color(1, .45, .15))
	if w.has("hum"): G.shoot({p = ahead(60), v = way() * 11, r = .4, d = float(w.hum) * (2.0 if big else 1.0), life = .5, pierce = true, k = "wave", c = w.c, kn = 120, po = .8 if not big else 2.0})
# the thread of the whip: a bent line that runs out and is gone
func lash(len: float) -> void:
	var a: Vector3 = held[0].global_position; var d := way(); var s := d.cross(Vector3.BACK if G.side else Vector3.UP); var last := a; len *= up.area * (1 + G.better("reach"))
	for k in 9: var u := (k + 1) / 9.0; var p := a + d * len * u + s * sin(u * TAU) * .5 * (1 - u); Fx.beam(last, p, .07, w.c, .2); last = p
	Fx.glint(last, 1.4, w.c)
# the glass blade breaks, and is whole again a moment later
func shatter(n: int, wide: float, d: float) -> void:
	Fx.sound("shatter", position, -2, .9); Fx.shards(ahead(100) + Vector3(0, 1, 0), 12, Color(.6, .85, 1), 6)
	for k in n: G.shoot({p = position + face * .5, v = fan(way(), (k / float(n - 1) - .5) * 2 * wide) * randf_range(13, 17), r = .16, d = d, life = .55, k = "arrow", c = [Color(.5, .8, 1), Color(1, .7, .35), Color(1, .4, .45)][k % 3], po = .5, kn = 90, pierce = true})
	var g: Node3D = held[0].find_child("glass", true, false); if g: g.scale = Vector3(.12, 1, 1); g.create_tween().tween_property(g, "scale", Vector3.ONE, .5).set_delay(.3).set_trans(Tween.TRANS_BACK).set_ease(Tween.EASE_OUT)
func thrust(len: float, wd: float, d: float, kn: float, po: float) -> void: len *= up.area * (1 + G.better("reach")); Fx.thrust(position, way(), len * U, .34, Color(w.c, .8)); G.line_hit(position, way(), len * U, wd * U, d, {kn = kn, po = po, w = 1})
func arrow(d: Vector3, ch: float, perfect: bool) -> void: G.shoot({p = position + d * .5, v = d * (620 + 560 * ch) * U, r = .16, d = 14 + 34 * ch, life = 1.1, pierce = true, k = "arrow", c = Color(1, .91, .69) if perfect else w.c, crit = perfect, kn = 120 + 160 * ch, po = 1 + 2 * ch})
func release(ch: float, perfect: bool) -> void:
	var o := w; G.src = G.use("hit"); if G.facets.hit == "twice": G.later(.2, func(): if not dead and is_same(w, o): G.src = G.use("hit", .35); (arrow(way(), ch, false) if w.k == "bow" else G.blast(ahead(80), 110, 24 + 50 * ch, {kn = 200, po = 1.5, c = w.c})))
	acd = .22; snap(3)
	if w.k == "maul":
		tree.set("parameters/ts%d/scale" % slot, 1.0); act("atk0", 1.4); kick += face * 260 * ch * U; atk = {i = 0, t = 0.0, h = 9.0, d = .4, push = 0, big = true, done = true}; Fx.sound("heavy", position); trail_t = .3; Fx.slash(position, face, 2.3, 2.7, Color(w.c, .5), false, .5); G.arc(self, 120, 2.5, 22 + 48 * ch, 300 + 620 * ch, 2 + 4 * ch); G.shake(.15 + .3 * ch)
		if ch > .95: G.blast(ahead(85), 105, 20, {kn = 300, po = 2, c = w.c}); G.realm.wave(ahead(85), w.c, 1.5)
	else: act("shoot", 1.0, true); arrow(way(), ch, perfect); kick -= face * 120 * ch * U; Fx.sound("bow", position); G.realm.wave(position, w.c, .3)
var nth := 0; var shots := 0
func gun(ds: bool, part := 0.0) -> void:
	var o := w; G.src = G.use("hit", part); if not part and G.facets.hit == "twice": G.later(.5 / w.rate, func(): if not dead and is_same(w, o): gun(ds, .35)) # unless he changed weapons in between
	shots += 1; act("shoot1" if shots % 2 == 0 and ap.has_animation("shoot1") else "shoot", 1.0 if w.rate < 3 else 2.0, true); var fw := way(); var p := position + fw * .7
	for q in (w.get("fan", [0]) if not ds or w.shot in ["beam", "ray", "disc"] else ([-.24, 0, .24] if not w.has("fan") else [-.6, -.3, 0, .3, .6])):
		var d := fan(fw, q)
		match w.shot:
			"fire": # two quick ones, then a heavy one; the staff kicks back
				nth += 1; var h := 1.0 if nth % 3 == 0 else 0.0; Fx.sound("whoof", p, -7 + 4 * h, 1.15 - .3 * h)
				Fx.flip("jet", p + Vector3(0, 1.05, 0), 1.0 + .5 * h, w.c, .34, d, .3); Fx.light(p + Vector3(0, 1.2, 0), w.c, 5 + 4 * h, 5, .16); kick -= d * (1.6 + 2.6 * h); G.shake(.05 + .1 * h); if h: Fx.punch = maxf(Fx.punch, .5)
				G.shoot({p = p, v = d * w.v * U * (1 - .12 * h), r = .22 + .12 * h, d = w.d * (1 + .9 * h), R = w.R * (1 + .4 * h), life = w.life, k = "fire", c = w.c, burn = 1, big = h})
			"needle": Fx.sound("needle", p); G.shoot({p = p, v = fan(d, randf_range(-.05, .05)) * w.v * U, r = .12, d = w.d, life = w.life, k = "needle", c = w.c, po = .35, kn = 25, stick = 1})
			"bolt": Fx.sound("bow", p); G.shoot({p = p, v = d * w.v * U, r = .16, d = w.d, life = w.life, pierce = true, k = "arrow", c = w.c, po = .8, kn = 60})
			"ring": Fx.sound("bell", p, -9, 1.6); G.ring(position, w.R * up.area, w.v, w.d, {c = w.c, kn = 160, po = .8, w = 1})
			"beam": Fx.sound("laser", p, -8); G.beam(p, d, 560, w.d, w.c, 2)
			"flame": Fx.sound("fire", p, -12, 1.5); G.shoot({p = p, v = d * w.v * U, r = .2, d = w.d, life = w.life, k = "candle", c = w.c, burn = 1, home = 1, po = .6, kn = 40})
			"bird": Fx.sound("dash", p, -12, 1.7); G.shoot({p = p, v = d * w.v * U, r = .25, d = w.d, life = w.life, k = "paper", c = w.c, home = 1, po = .8, kn = 60})
			"bubble": Fx.sound("fire", p, -9, .7); G.shoot({p = p, v = d * w.v * U, r = .3, d = w.d, R = w.R, life = w.life, k = "bubble", c = w.c, burn = 1, floor = w.floor})
			"disc": Fx.sound("swing", p, 0, 1.3); held[0].visible = false; G.shoot({p = p, v = d * w.v * U, r = .55, d = w.d, life = w.life, turn = .42, pierce = true, k = "disc", c = w.c, po = 1.3, kn = 130})
			"ray": Fx.sound("laser", p, 0, .6); var L_: float = 15.0 if not G.side else 11.0; Fx.beam(p + Vector3(0, 1, 0), p + d * L_ + Vector3(0, 1, 0), .34, w.c, .35); Fx.glint(p + Vector3(0, 1, 0) + d * .5, 2.4, w.c); G.line_hit(p, d, L_, .3, w.d, {kn = 260, po = 2.8, w = 1}); for z in 8: G.light_lamps(p + d * z * 1.8, 1.0)

func special_cd() -> float: return w.scd * up.cd * G.wait("special")
func spell_cd() -> float: return AB[G.spell][2] * up.cd * G.wait("spell")
func special(part := 0.0) -> void: # part: the echo of one
	G.src = G.use("special", part); var left := scd; if not part and G.facets.special == "twice": G.later(.5, func(): if not dead: special(.55))
	if G.has("whirl"): for e in G.foes: if e.live() and not e.big and G.gap(e, position) < 6: e.kick = (position - e.position) * 2.6
	if w.k != "melee": G.later(.2, G.echo.bind(16.0))
	if not part and G.web.has("echo"): ecd *= .35
	scd = left if part else special_cd(); snap(2); if not part and G.skill > 2: second = not second; scd = .35 if second else scd
	if not part and G.skill > 1: G.later(.7, func(): sure = true)
	var c: Color = w.c; var a := aim; if a.distance_to(position) > 7: a = position + flat(a - position) * 7
	if w.k in ["bow", "gun"]: act("cast" if weapon != "bow" else "rain", 1.2 if weapon != "bow" else 1.0, true)
	else: act("atk_special" if weapon != "blade" else "parry", 1.1); atk = {i = 0, t = 0.0, h = 9.0, d = .36, push = 0, big = true, done = true}; trail_t = .3
	match weapon:
		"kiln": Fx.sound("heavy", position); G.arc(self, 115, 2.2, 60, 40, 4, true); Fx.slash(position, face, 2.2, 2.6, c, false, 1.1, .36); kick += face * 200 * U; G.shake(.2)
		"blade": parry = .42; Fx.sound("tick", position); Fx.ring(position, 1.5, c, .4)
		"cutters": var l := clampf(a.distance_to(position), 2, 4.8); var p0 := position; position = G.realm.fit(position + face * l, .32); inv = maxf(inv, .25); Fx.beam(p0 + Vector3(0, 1, 0), position + Vector3(0, 1, 0), .35, c, .25); G.line_hit(p0, face, l, .6, 35, {kn = 60, po = 3, w = 1, back = 1}); Fx.sound("dash", position)
		"spear": Fx.sound("heavy", position); thrust(380, 34, 40, 320, 3)
		"maul": G.well(a, .75, func(): G.blast(a, 150, 55, {kn = 120, po = 4, c = c}))
		"bow": for i in 9: G.later(.12 + i * .07, func(): var q := a + Vector3(randf_range(-1.4, 1.4), 0, randf_range(-1.4, 1.4)); G.fall(q, 46, 24, c, .18))
		"staff": for i in 3: G.later(i * .18, func(): var q := a + (Vector3.ZERO if i == 0 else Vector3(randf_range(-1.6, 1.6), 0, randf_range(-1.6, 1.6))); G.fall(q, 98, 45, c, .4))
		"needle":
			var k := 0; for e in G.foes: if e.live() and e.stuck > 0: Fx.beam(e.position + Vector3(0, 1, 0), position + Vector3(0, 1, 0), .08, c, .25); k += 1; G.hit(e, 14 * e.stuck, {kn = -160, po = e.stuck * .6, w = 1}); e.stuck = 0
			if k: Fx.sound("finish", position)
			else: scd = .2
		"bell": G.ring(position, 420, 700, 50, {c = c, kn = 300, po = 2, stun = 1.2, w = 1}); Fx.sound("bell", position)
		"prism": for i in 5: G.later(i * .05, func(): for q in [-.36, -.18, 0, .18, .36]: G.beam(position + face * .5, fan(way(), q), 620, 9, c, 0)); Fx.sound("laser", position)
		"scythe":
			for e in G.foes: if e.live() and not e.big and G.gap(e, position) < 6.5: e.kick = (position - e.position) * 3.2; Fx.beam(e.position + Vector3(0, 1, 0), position + Vector3(0, 1, 0), .05, c, .3)
			G.later(.22, func(): trail_t = .3; act("atk2", 1.3); Fx.slash(position, face, 3.2, 6, Color(c, .6), false, .1); Fx.sound("heavy", position); G.arc(self, 190, 7, 62, 120, 3.2); G.shake(.3))
		"anchor": cast_anchor()
		"rapier": inv = maxf(inv, .55); for i in 8: G.later(i * .06, func(): if not dead: act("atk%d" % (i % 3), 2.4, true); Fx.thrust(position + Vector3(0, randf_range(-.3, .3), 0), fan(way(), randf_range(-.12, .12)), 2.9, .16, c); G.line_hit(position, way(), 2.9 * up.area, .35, 11, {kn = 20, po = .7, w = 1}); Fx.sound("needle", position))
		"crossbow": Fx.sound("heavy", position); kick -= face * 3; G.shoot({p = position + way() * .6, v = way() * 15, r = .35, d = 90, R = 150, life = .8, k = "fire", c = c})
		"pole": G.fall(a, 120, 42, c, .3); G.later(.32, func(): Fx.light(a + Vector3(0, 2, 0), c, 14, 12, .8); G.light_lamps(a, 7); G.blast(a, 190, 12, {kn = 80, po = 1, stun = 1.3, c = c}); for i in 3: G.fire(a + Vector3.RIGHT.rotated(Vector3.UP, i * 2.1) * (1.0 if not G.side else 0.0), 3.0))
		"censer":
			for i in 3: G.later(i * .2, func(): if not dead: trail_t = .22; act("atk2", 1.6, true); Fx.slash(position, face, 3.1, 6, c, i % 2 == 1, .1); Fx.sound("swing", position, 0, .8); G.arc(self, 190, 7, 20, 160, 1.4); for k in 3: G.fire(position + Vector3.RIGHT.rotated(Vector3.UP, (i + k * 3) * TAU / 9) * 2.4 * (1.0 if not G.side else .6), 3.0))
		"candles":
			var N: Array = G.foes.filter(func(e): return e.live() and e.burn_t > 0 and G.gap(e, position) < 10); Fx.sound("fire", position)
			for e in N.slice(0, 8): e.burn_t = 0; G.blast(e.position, 95, 34, {kn = 180, po = 1.6, c = c, quiet = 1})
			if N.is_empty(): G.ring(position, 330, 600, 26, {c = c, kn = 160, po = 1.0, burn = 1})
		"shards": for i in 12: var d := fan(face, i * TAU / 12); G.shoot({p = position + d * .4, v = d * 14, r = .2, d = 15, life = 1.1, turn = .65, pierce = true, k = "arrow", c = c, po = .7, kn = 40})
		"pavise": Fx.sound("heavy", position); inv = maxf(inv, .55); dash_d = face; dash_t = .3; for i in 6: G.later(i * .05, func(): if not dead: G.arc(self, 118, 3.4, 14, 420, 1.7); Fx.ring(position + face, 1.4, c, .2))
		"owl": held[0].visible = false; for i in 12: G.later(i * .17, circle.bind(i))
		"shears":
			Fx.sound("heavy", position); G.later(.12, snip); for q in [false, true]: Fx.slash(position, face, 3.4, 1.0, c, q, .4)
		"whip":
			Fx.sound("swing", position, 0, .7); var was := face
			for q in [-.45, -.15, .15, .45]: face = fan(was, q); lash(6.8)
			face = was
			for e in G.foes.duplicate(): if e.live() and before_me(e, 7.4, .8): G.hit(e, 28, {w = 1, po = 1.6, kn = 0, stun = 1.0}); e.kick = (position + face * 1.4 - e.position) * (3.4 if not e.big else 0.0)
		"clapper": G.shake(.4); G.realm.wave(position, c, 1.6); for i in 3: G.later(.08 + i * .3, func(): Fx.sound("bell", position, -2, .7 + i * .12); G.ring(position, 420, 560, 24, {c = c, kn = 180, po = 1.4, stun = .9, w = 1}))
		"fork": Fx.sound("bell", position, 0, 1.9); for q in [-.7, 0, .7]: G.shoot({p = position + face * .5, v = fan(way(), q) * 12, r = .7, d = 30, life = .7, pierce = true, k = "wave", c = c, kn = 260, po = 3.2})
		"brush": Fx.sound("slam", position, -4, .8); for i in 9: G.later(i * .025, func(): var d := fan(face, [-.5, 0, .5][i % 3]); var q := position + d * (1.6 + i / 3 * 1.6); G.fire(q, 4.0, Color(.55, .35, 1)); G.blast(q, 85, 17, {kn = 120, po = .9, c = c, quiet = 1}))
		"drafts": for i in 12: G.later(i * .05, func(): if not dead: G.shoot({p = position + Vector3(0, .3, 0), v = fan(face, i * TAU / 12) * 7, r = .25, d = 21, life = 2.4, k = "paper", c = c, home = 1, po = .8, kn = 70})); if i % 3 == 0: Fx.sound("dash", position, -10, 1.6)
		"wheel": Fx.sound("heavy", position); G.shoot({p = position + face * .6, v = face * 8.5, r = .7, d = 13, life = 1.25, every = .14, pierce = true, k = "roll", c = c, po = 1.3, kn = 30})
		"telescope": Fx.sound("power", position); G.fall(a, 175, 105, c, .7)
		"blowpipe": G.well(a, .45, bubble.bind(a))
		"greatpane": shatter(14, PI * 13 / 14.0, 24); G.blast(position + face * 1.2, 120, 34, {kn = 340, po = 2.4, c = c})
func before_me(e: Foe, far: float, wide: float) -> bool: return G.gap(e, position) < far + e.r and absf(face.signed_angle_to(flat(e.position - position), Vector3.UP)) < wide
func circle(i: int) -> void: # the owl ring on its way round you
	if dead or weapon != "owl": return
	Fx.slash(position, fan(face, i * 2.1), 2.9, 3.4, w.c, false, .08, .22); G.arc(self, 175, 7, 12, 60, .8); if i % 3 == 0: Fx.sound("swing", position, -6, 1.5)
	if i == 11 and held and not armless: held[0].visible = true
func snip() -> void:
	Fx.sound("finish", position, -2, 1.3)
	for e in G.foes.duplicate():
		if not e.live() or not before_me(e, 3.7, .75): continue
		G.hit(e, 46, {w = 1, po = 2.4, kn = 120}); if e.live() and not e.big and e.hp < e.mhp / 3: Fx.text(e.position + Vector3(0, 2.4, 0), "Snip", w.c, 44); G.hit(e, 9999, {w = 1, kn = 0})
func bubble(a: Vector3) -> void:
	Fx.flash(a + Vector3(0, 1.4, 0), 3.4, w.c, .5); for e in G.foes: if e.live() and not e.big and e.position.distance_to(a) < 3.4: e.lift = 1.5
	G.later(.75, G.blast.bind(a, 175, 52, {kn = 320, po = 3, burn = 1, c = w.c}))
func ability() -> void: ecd = spell_cd(); again = G.has("twice"); cast(G.spell)
func cast(n: String, part := 0.0) -> void:
	G.src = G.use("spell", part); if not part and G.facets.spell == "twice": G.later(.5, func(): if not dead: cast(n, .55))
	act("cast", 1.2, true); snap(1); var a := aim; if a.distance_to(position) > 8: a = position + (way() if G.side else flat(a - position)) * 8
	Fx.sound("power", position); if not Fx.dots: Magic.sigil(position, 1.7, w.c, {frost = 6, tilt = 3, float = 3, snuff = 4, toll = 8, flare = 8}.get(n, 5), .75)
	else: Fx.ring(position, 1.8, w.c, .45)
	if G.has("venom"): for e in G.foes: if e.live() and G.gap(e, position) < 7: e.venom_t = 5
	match n:
		"boot": G.fall(a, 150, 110, Color(1, .7, .35), .45, 1)
		"flare": Fx.efk("holy", position, 3.4, Color(1, .86, .6), 1.2); G.blast(position, 330, 20, {kn = 200, po = 1.5, stun = 1.6, c = Color(1, .82, .5)}); Fx.light(position + Vector3(0, 3, 0), Color(1, .8, .5), 14, 16, .9); G.clear_shots(); G.light_lamps(position, 8)
		"pyre": Fx.efk("pyre", position, 3.4, Color(1, .8, .6)); for i in 3: G.later(i * .28, func(): Fx.roll(position, 330 * U, w.c, 330.0 / 520); Fx.sound("fire", position, -6); G.ring(position, 330, 520, 18, {c = w.c, kn = 160, po = 1, burn = 1}))
		"snuff": hidden_t = 3.0; triple = true
		"tilt": Fx.efk("whirl", position + face * 2, 2.6); G.shake(.5); for e in G.foes: if e.live(): e.kick += face * (190 if e.big else 900) * U; e.stun = maxf(e.stun, .5)
		"float": Fx.efk("venom", a, 2.6, Color(.75, .8, 1)); for e in G.foes: if e.live() and e.position.distance_to(a) < 230 * U: e.lift = 3.0 if not e.big else .8
		"leash": for e in G.foes: if e.live() and e.position.distance_to(position) < 400 * U: Fx.beam(e.position + Vector3(0, 1, 0), a + Vector3(0, .5, 0), .07, w.c, .5); if not e.big: e.kick = (a - e.position) * 3; G.hit(e, 20, {kn = 0, po = 2}); e.stun = maxf(e.stun, .4 if e.big else 1.2)
		"toll": Fx.efk("holy", position, 4.4, Color(1, .8, .45), 1.2); G.blast(position, 290, 25, {kn = 620, po = 2, stun = 1.2, c = w.c}); Fx.sound("bell", position)
		"ink": var p0 := position; var d := face; for i in 9: G.later(i * .05, func(): G.fire(p0 + d * (1 + i * .85), 3.2, Color(.55, .35, 1)); G.blast(p0 + d * (1 + i * .85), 50, 10, {kn = 40, po = .5, c = Color(.6, .4, 1), quiet = 1}))
		"reflect":
			twin = 7; if twin_n: twin_n.queue_free()
			twin_n = load("res://hero/%s.glb" % cls).instantiate(); twin_n.scale = Vector3(-2, 2, 2); G.add_child(twin_n); for m in all_meshes(twin_n): m.material_override = G.spirit(cls); m.lod_bias = .2; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
		"frost": Fx.efk("ice", position + face * 1.6, 2.0, Color.WHITE, 2.4); for i in 3: G.later(i * .3, func(): Fx.ring(position, 5, Color(.65, .92, 1), .5); Fx.sound("shatter", position, -8, 1.5); for e in G.foes.duplicate(): if e.live() and G.gap(e, position) < 5: G.hit(e, 12, {kn = 30, po = .8, soft = 1}); if e.live(): G.chill(e, 2))
		"spears": for i in 3: var m := MeshInstance3D.new(); m.mesh = Fx.tri; m.material_override = Fx.glass_m; m.rotation.x = -PI / 2; m.scale = Vector3(.9, 1.5, .9); var h := Node3D.new(); h.add_child(m); G.add_child(h); h.position = position + Vector3(0, 1.5, 0); spears_n.append({n = h, t = 1.2 + i * .35})
		"ravens": for i in 6: G.later(i * .1, func(): var e: Foe = G.nearest(position, 14); if e: G.shoot({p = position + Vector3(0, .4, 0), v = fan(face, (i - 2.5) * .5) * 8, r = .3, d = 24, life = 2.2, k = "raven", c = Color(.62, .45, 1), kn = 80, po = 1, home = 1}); Fx.sound("dash", position, -10, 1.5))
func cast_anchor() -> void: # out on its chain, and back with whoever it caught
	var d := way(); var p0 := position + Vector3(0, 1, 0); var len := 7.0; var got := []; Fx.sound("heavy", position); held[0].visible = false; var n: Node3D = load("res://prop/anchor.glb").instantiate(); G.add_child(n); n.scale = Vector3.ONE * 2; n.position = p0; for m in all_meshes(n): m.material_override = paint_mat("anchor")
	n.basis = Basis(d, Vector3.BACK if G.side else Vector3.UP, d.cross(Vector3.BACK if G.side else Vector3.UP)).scaled(Vector3.ONE * 2); var tw := n.create_tween(); tw.tween_property(n, "position", p0 + d * len, .18).set_ease(Tween.EASE_OUT)
	G.later(.12, func(): for e in G.foes.duplicate(): if e.live() and G.on_strip(position + (Vector3(0, 1, 0) if G.side else Vector3.ZERO), d, len, .55 + e.r, e.position + Vector3(0, e.y, 0)): G.hit(e, 46, {kn = 0, po = 3, stun = 1.0, w = 1}); got.append(e))
	for i in 5: G.later(.05 * i, func(): if is_instance_valid(n): Fx.beam(position + Vector3(0, 1, 0), n.position, .05, Color(.7, .6, .5), .07))
	G.later(.24, func():
		Fx.sound("slam", position + d * len); G.shake(.3); for e in got: if is_instance_valid(e) and not e.dead and not e.big: e.kick = (position + d * 1.2 - e.position) * 3.2
		if is_instance_valid(n): var t := n.create_tween(); t.tween_property(n, "position", position + Vector3(0, 1, 0), .16); t.tween_callback(func(): n.queue_free(); if held: held[0].visible = true))
func ultimate() -> void:
	ult = 0; inv = 1.8; act("cheer" if cls != "glassblower" else "atk3", 1.4); Fx.sound("power", position); Fx.text(position + Vector3(0, 2.6, 0), UL[cls], Color(1, .88, .6), 64); G.slow(.35, .5); if not Fx.dots: Magic.sigil(position, 4.2, w.c, 7, 1.7)
	var N: Array = G.foes.filter(func(e): return e.live()); N.sort_custom(func(x, y): return x.position.distance_to(position) < y.position.distance_to(position)); var c: Color = w.c
	match cls:
		"glassblower":
			var C := [Color(.72, .64, 1), Color(1, .7, .28), Color(.25, .88, .93), Color(.5, .7, 1), Color(.95, .93, .86), Color(1, .82, .48), Color(1, .42, .18)]
			for i in 7: G.later(i * .2, func():
				if dead: return
				var e: Foe = G.nearest(position, 12); if e: var d := flat(position - e.position); position = G.realm.fit(e.position + d * (e.r + .6), .32); face = -d
				act("atk%d" % (i % 4), 1.6); var z := i == 6; Fx.efk("eclipse" if z else "volt", ahead(60), 3.6 if z else 2.0, C[i]); G.blast(ahead(60), 240 if z else 135, 95 if z else 32, {kn = 460 if z else 50, po = 5 if z else 1.5, burn = int(z), c = C[i]}); G.shake(.6 if z else .2))
		"lamplighter": heal(25); G.light_lamps(position, 99); Fx.efk("holy", position, 5.0, Color(1, .82, .5)); for i in 3: G.later(i * .3, func(): G.clear_shots(); Fx.sound("bell", position); G.ring(position, 680, 980, 62, {c = Color(1, .81, .48), kn = 430, po = 2, stun = .7}))
		"cutter": for i in 14: G.later(i * .08, func(): var L: Array = G.foes.filter(func(e): return e.live()); if L and not dead: var e: Foe = L[i % L.size()]; var d := Vector3.RIGHT.rotated(Vector3.UP, randf() * TAU); G.ghost(self); position = G.realm.fit(e.position + d * (e.r + .6), .32); face = -d; act("atk%d" % (i % 4), 2.0); Fx.slash(e.position, -d, 1.7, 2.4, c, i % 2 == 0, randf_range(-1, 1)); G.hit(e, 24, {crit = 1, kn = 60, po = 1.4, w = 1}))
		"watcher": Fx.efk("whirl", position, 5.0, Color(.66, .77, 1), .7); G.freeze(3.0); up.crit += 1; G.later(4.5, func(): up.crit -= 1)
		"seamstress":
			var a := position + face * 3; for e in N: Fx.beam(e.position + Vector3(0, 1, 0), a, .1, c, .6); e.stuck = mini(14, e.stuck + 6); if not e.big: e.kick = (a - e.position) * 3; e.stun = maxf(e.stun, .6 if e.big else 1.7)
			G.later(.55, func(): Fx.efk("eclipse", a + Vector3(0, 1, 0), 3.4, c); G.blast(a, 240, 150, {kn = 60, po = 6, c = c}))
		"bellringer": for i in 4: G.later(i * .45, func(): Fx.efk("holy", position, 5.0, c, 1.6); Fx.sound("bell", position); G.shake(.4); G.clear_shots(); G.ring(position, 1000, 1250, 60, {c = c, kn = 240, po = 2, stun = 1.2}))
		"lensgrinder": Fx.efk("storm", position, 5.0, Color.WHITE, 1.8); for i in 12: G.later(i * .09, func(): for q in 6: G.beam(position, face.rotated(Vector3.UP, q * TAU / 6 + i * .09), 900, 13, c, 0))
		_: for i in 9: G.later(i * .13, func(): var L: Array = G.foes.filter(func(e): return e.live()); var q: Vector3 = (L[i % L.size()] as Foe).position if L else position + Vector3(randf_range(-4, 4), 0, randf_range(-4, 4)); G.fall(q, 128, 46, c, .35))

# a flask: stand it for most of a second, then it is yours. dash or be hit, and it is spilled
func sip(dt: float, want: bool) -> void:
	drunk -= dt; if want and drink <= 0 and drunk <= 0 and dash_t <= 0:
		if G.twisted("dry"): drunk = .5; Fx.sound("tick", position); Fx.text(position + Vector3(0, 2.4, 0), "It is dry in here", Color(.7, .75, .75), 34); return
		if G.flasks <= 0: drunk = .5; Fx.sound("tick", position); Fx.text(position + Vector3(0, 2.4, 0), "Empty", Color(.7, .75, .75), 34); return
		if hp >= mhp: return
		drink = .7; atk = {}; charge = -1; act("cast", 1.0, true); Fx.sound("needle", position, -6, .6)
	if drink <= 0: return
	if dash_t > 0: drink = 0; return
	drink -= dt; vel *= 1 - minf(1, dt * 5); Fx.sparks(position + Vector3(0, 1.7, 0), 1, Color(1, .35, .2), 1.5, .1, Vector3.UP, 1.5)
	if drink <= 0: G.flasks -= 1; drunk = .4; heal(mhp * (.38 + .06 * Save.has("flask"))); Fx.ring(position, 2.2, Color(1, .45, .25), .5); Fx.light(position + Vector3(0, 1.4, 0), Color(1, .5, .25), 5, 7, .5); Fx.rise(position, Color(1, .5, .25)); G.hud.sipped()
func heal(n: float) -> void: n *= .5 if G.curses.has("dim") else 1.0; hp = minf(mhp, hp + n); Fx.text(position + Vector3(0, 2.3, 0), "+%d" % roundi(n), Color(1, .72, .42)); Fx.sound("mend", position, -6)
var stop_cd := 0.0 # until you can stop time again
func hurt(d: float, from := Vector3.INF) -> void:
	if dead or not play: return
	if dash_t > 0:
		if inv < 0:
			inv = .1; ult = minf(100, ult + 6); stir(18); sure = cls == "watcher"; if not G.realm is Clock or stop_cd > 0: G.slow(.4, .3)
			Fx.text(position + Vector3(0, 2.3, 0), "Perfect", Color(.81, .91, 1)); Fx.ring(position, 2, Color(.81, .91, 1)); Fx.sound("crit", position)
			if stop_cd <= 0 and Magic.gift(self): stop_cd = 4.0
			if G.realm is Library: G.realm.ignite(position, 2.2, self); G.realm.alight(self) # the page you stood on
			if G.realm is Arena: G.realm.flick(self) # one stroke, all round the nearest
			if G.realm is Theatre: G.realm.pulse(self) # one step, in two places
			if G.realm is Clock and stop_cd <= 0: stop_cd = 4.5; G.freeze(1.8); Fx.sound("slam", position, -2, 1.6); G.teach("stopped", "Time stops", "Strike! Every blow you land now waits, and they all fall at once.") # what the Clockwork form can do
			if G.realm is Kitchen: var near_: Array = G.foes.filter(func(e): return e.live() and e.position.distance_to(position) < 8); near_.sort_custom(func(p, q): return p.position.distance_to(position) < q.position.distance_to(position)); for e in near_.slice(0, 3): Fx.beam(position + Vector3(0, 1.4, 0), e.position + Vector3(0, .8, 0), .07, Color(1, .7, .25), .25); G.hit(e, 20 + 5 * G.depth(), {po = 1.5, soft = 1, from = position}) # what the Insect form can do: it stings the nearest three
			if G.has("mirror"): G.blast(from if from != Vector3.INF and from.distance_to(position) < 5 else position, 110, 46, {kn = 260, po = 2.5, c = Color(.7, .95, 1)})
		return
	if inv > 0: return
	if G.realm is Theatre and G.realm.struck(self, d, from): return
	if parry > 0: parry = 0; inv = .5; scd = 0; G.slow(.15, .12); Fx.text(position + Vector3(0, 2.3, 0), "Parry", Color(1, .82, .48), 50); G.turn_shots(position); Fx.sound("parry", position, 3); Fx.punch = 1.5; G.blast(position, 150, 60, {kn = 480, po = 3, c = w.c}); return
	if G.has("ward") and ward <= 0: ward = 10; inv = .5; Fx.text(position + Vector3(0, 2.3, 0), "Warded", Color(.8, .85, .95), 40); Fx.ring(position, 1.6, Color(.8, .85, .95)); Fx.sound("tick", position); return
	G.steps = 0
	if w.has("guard") and from != Vector3.INF and face.dot(flat(from - position)) > .3: d *= w.guard; Fx.sound("parry", position, -4, .7); Fx.sparks(position + face * .7 + Vector3(0, 1.1, 0), 12, w.c, 5, .14); Fx.text(position + Vector3(0, 2.3, 0), "Blocked", w.c, 34)
	if cls == "leadsmith": d *= .85
	if G.curses.has("brittle"): d *= 1.33
	if G.twisted("brittle"): d *= 1.4
	stir(-15.0 if cls == "lamplighter" else -30.0); if G.has("thorns"): G.later(.05, func(): G.blast(position, 130, 30, {kn = 260, po = 2, c = Color(.9, .3, .3)}))
	G.by = G.who(from) if from != Vector3.INF else G.by
	G.rumble(.6, .8, .22, dev); hp -= d * G.mode_d * (1.25 if G.last() and G.vowed("grudge") else 1.0) * up.take * (1.0 + .4 * G.depth()); if drink > 0: drink = 0; Fx.text(position + Vector3(0, 2.5, 0), "Spilled", Color(1, .5, .4), 34)
	inv = .75; act("hit", 1.0, true); mesh.set_instance_shader_parameter("flash", Color(1, .15, .1, .9)); get_tree().create_timer(.12).timeout.connect(func(): mesh.set_instance_shader_parameter("flash", Color(1, 1, 1, 0)))
	Fx.sound("hurt", position); Fx.shards(position + Vector3(0, 1, 0), 10, Color(1, .3, .2), 4, .6); G.shake(.45); G.hud.sting(); if from != Vector3.INF: kick += flat(position - from) * 230 * U
	if hp <= 0 and G.poured: G.poured = false; G.spare += 1
	if hp <= 0 and G.spare > 0: G.spare -= 1; hp = mhp * .5; inv = 2.5; Fx.text(position + Vector3(0, 2.6, 0), "The spare flame", Color(1, .8, .45), 56); G.slow(.25, .9); G.clear_shots(); G.blast(position, 260, 60, {kn = 600, po = 3, burn = 1, c = Color(1, .6, .25)}); return
	if hp <= 0: fall_()
func hurt_by(d: float, what: String) -> void: G.by = what; hurt(d)
func called() -> String: return Save.who() if seat == 0 and Save.who() else ("Player %d" % (seat + 1) if G.seats else str(D.n))
func rise(part: float) -> void: # a friend helped, or the hall is clear
	dead = false; help = 0; hp = mhp * part; inv = 2.0; vel = Vector3.ZERO; kick = Vector3.ZERO; ap.stop(); tree.active = true; act("cheer", 1.5); Fx.ring(position, 2.4, Color(1, .8, .45), .5); Fx.rise(position, Color(1, .75, .4)); Fx.sound("mend", position); Fx.text(position + Vector3(0, 2.5, 0), "Up again", Color(1, .85, .5), 44)
func fall_() -> void:
	hp = 0; dead = true; atk = {}; charge = -1; drink = 0; rope = {}; help = 0; vel = Vector3.ZERO; if G.seats: rest(); tree.active = false; ap.play("death") # and stays down
	else: act("death")
	Fx.sound("die", position); G.lose()
