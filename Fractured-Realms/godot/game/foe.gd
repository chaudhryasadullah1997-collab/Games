class_name Foe extends Node3D
# A monster. The knights have a skeleton, the others are bent by the graphics card. One brain per kind.
const U := 1.0 / 62
const K := {
	knight = {n = "Rusted Knight", h = 134, hp = 90, sp = 92, r = 21, d = 14, kind = -1, fly = 0, po = 8, c = Color(.55, .3, .16), arm = "blade"}, halberd = {n = "Halberdier", h = 142, hp = 120, sp = 84, r = 22, d = 18, kind = -1, fly = 0, po = 10, c = Color(.5, .3, .18), arm = "spear"},
	jelly = {n = "Drowned Light", h = 100, hp = 30, sp = 74, r = 17, d = 9, kind = 4, fly = 1.0, po = 4, c = Color(.45, 1, .92)}, lampeater = {n = "Lamp-eater", h = 82, hp = 50, sp = 135, r = 22, d = 13, kind = 1, fly = 0, po = 6.5, c = Color(.3, .38, .4)}, wickless = {n = "Wickless", h = 146, hp = 70, sp = 100, r = 20, d = 15, kind = -1, fly = 0, po = 9, c = Color(.35, .42, .45)}, snuffer = {n = "The Snuffer", h = 262, hp = 4200, sp = 84, r = 50, d = 17, kind = -1, fly = 0, po = 60, c = Color(.4, .5, .55), boss = 1},
	listener = {n = "Listener", h = 146, hp = 85, sp = 120, r = 20, d = 14, kind = -1, fly = 0, po = 8, c = Color(.45, .45, .48)}, gazer = {n = "Gazer", h = 152, hp = 60, sp = 80, r = 21, d = 10, kind = -1, fly = 0, po = 6, c = Color(.5, .5, .55)}, goat = {n = "Bell Goat", h = 118, hp = 150, sp = 96, r = 27, d = 20, kind = 1, fly = 0, po = 12, c = Color(.35, .35, .38)}, metronome = {n = "Metronome", h = 150, hp = 130, sp = 0, r = 22, d = 13, kind = 7, fly = 0, po = 10, c = Color(.4, .4, .42)},
	imp = {n = "Ink Imp", h = 88, hp = 46, sp = 130, r = 17, d = 10, kind = -1, fly = 0, po = 5, c = Color(.15, .13, .16)}, bat = {n = "Ink Bat", h = 62, hp = 28, sp = 170, r = 18, d = 9, kind = 3, fly = 0, po = 3.5, c = Color(.15, .13, .16), air = 1}, moth = {n = "Wick Moth", h = 80, hp = 44, sp = 120, r = 20, d = 9, kind = 3, fly = 0, po = 5, c = Color(.6, .5, .4), air = 1}, wasp = {n = "Lantern Wasp", h = 70, hp = 52, sp = 150, r = 19, d = 12, kind = 3, fly = 0, po = 5.5, c = Color(.8, .55, .25), air = 1}, spider = {n = "Chain Spider", h = 84, hp = 90, sp = 90, r = 25, d = 13, kind = 1, fly = 0, po = 8, c = Color(.3, .3, .33)},
	draft = {n = "The First Draft", h = 250, hp = 4200, sp = 105, r = 44, d = 14, kind = -1, fly = 0, po = 50, c = Color(.2, .18, .2), boss = 1}, choir = {n = "The Choir", h = 265, hp = 4300, sp = 70, r = 52, d = 15, kind = 6, fly = .35, po = 60, c = Color(.6, .6, .62), boss = 1}, chandelier = {n = "The Chandelier", h = 250, hp = 3000, sp = 150, r = 62, d = 15, kind = 4, fly = 0, po = 55, c = Color(.8, .6, .3), boss = 1, air = 1}, isaude = {n = "Isaude", h = 158, hp = 8680, sp = 150, r = 24, d = 17, kind = -1, fly = 0, po = 60, c = Color(.9, .75, .6), boss = 1, dir = "hero"},
	crow = {n = "Candle Cage", ai = "gazer", h = 112, hp = 60, sp = 85, r = 21, d = 11, kind = 7, fly = .8, po = 6, c = Color(1, .72, .35), air = 1, lamp = 1}, crane = {n = "Folded Crane", ai = "gazer", h = 58, hp = 56, sp = 95, r = 21, d = 10, kind = 3, fly = 1.0, po = 5, c = Color(.75, .65, .45), air = 1},
	# m: whose body it borrows. ai: whose brain. tint and glow make it its own. weak: small fry, comes in crowds
	mite = {n = "Lamp Louse", m = "spider", h = 34, hp = 16, sp = 175, r = 13, d = 6, kind = 1, fly = 0, po = 2, c = Color(.4, .8, .75), tint = Color(.7, 1.1, 1.05), glow = .25, weak = 1},
	comet = {n = "Comet Mite", ai = "mite", h = 46, hp = 20, sp = 200, r = 13, d = 7, kind = 1, fly = 0, po = 2, c = Color(.4, .6, 1), weak = 1, lamp = 1},
	voidjelly = {n = "Hollow Light", ai = "jelly", h = 128, hp = 44, sp = 80, r = 18, d = 11, kind = 4, fly = 1.0, po = 5, c = Color(.7, .45, 1)},
	starmoth = {n = "Star Moth", ai = "starmoth", h = 74, hp = 52, sp = 130, r = 20, d = 10, kind = 3, fly = .9, po = 5, c = Color(.6, .7, 1)},
	pull = {n = "Gravity Eye", h = 112, hp = 150, sp = 62, r = 27, d = 12, kind = 4, fly = 1.0, po = 11, c = Color(.6, .35, 1), lamp = 1},
	sentry = {n = "Star Clock", ai = "metronome", h = 172, hp = 150, sp = 0, r = 23, d = 14, kind = 7, fly = 0, po = 11, c = Color(1, .8, .45)},
	stray = {n = "Stray", h = 58, hp = 26, sp = 190, r = 15, d = 8, kind = 1, fly = 0, po = 3, c = Color(.2, .2, .24), weak = 1},
	walker = {n = "Night Walker", ai = "wickless", h = 168, hp = 80, sp = 105, r = 20, d = 15, kind = -1, fly = 0, po = 9, c = Color(.3, .32, .4)},
	runner = {n = "Hood", ai = "listener", h = 140, hp = 88, sp = 150, r = 20, d = 14, kind = -1, fly = 0, po = 8, c = Color(.5, .4, .3)},
	buzz = {n = "Streetlight Wasp", ai = "starmoth", h = 52, hp = 58, sp = 160, r = 19, d = 11, kind = 3, fly = .8, po = 5, c = Color(1, .7, .3), lamp = 1},
	ant = {n = "Furnace Ant", h = 74, hp = 66, sp = 125, r = 22, d = 11, kind = 1, fly = 0, po = 6, c = Color(1, .4, .12), tint = Color(1.5, .7, .45), glow = .45},
	spark = {n = "Spark Louse", ai = "mite", h = 48, hp = 18, sp = 190, r = 13, d = 7, kind = 1, fly = 0, po = 2, c = Color(1, .5, .15), weak = 1, burst = 1},
	cinder = {n = "Cinder Knight", m = "knight", ai = "knight", h = 138, hp = 120, sp = 100, r = 21, d = 16, kind = -1, fly = 0, po = 10, c = Color(1, .4, .15), arm = "blade", tint = Color(1.5, .62, .42), glow = .35, hot = 1},
	ram = {n = "Bellows Ram", ai = "goat", h = 124, hp = 190, sp = 104, r = 29, d = 21, kind = 1, fly = 0, po = 14, c = Color(1, .45, .2)},
	guard = {n = "Brass Guard", m = "knight", tx = "brass", ai = "knight", h = 138, hp = 105, sp = 98, r = 21, d = 15, kind = -1, fly = 0, po = 9, c = Color(1, .72, .3), arm = "blade"}, pike = {n = "Hour Pike", m = "halberd", tx = "brass", ai = "halberd", h = 146, hp = 135, sp = 90, r = 22, d = 18, kind = -1, fly = 0, po = 11, c = Color(1, .72, .3), arm = "spear"},
	panther = {n = "Pendulum Panther", h = 92, hp = 105, sp = 150, r = 24, d = 14, kind = 1, fly = 0, po = 8, c = Color(1, .7, .3)}, owlet = {n = "Clock Owl", h = 96, hp = 62, sp = 105, r = 20, d = 11, kind = 3, fly = .9, po = 5.5, c = Color(.5, .8, 1)}, beetle = {n = "Wound Beetle", ai = "goat", h = 112, hp = 200, sp = 92, r = 30, d = 20, kind = 1, fly = 0, po = 14, c = Color(1, .75, .3)},
	cog = {n = "Little Winder", m = "beetle", ai = "mite", h = 40, hp = 20, sp = 180, r = 13, d = 7, kind = 1, fly = 0, po = 2, c = Color(1, .75, .3), weak = 1},
	amberant = {n = "Amber Ant", tint = Color(.92, .62, .36), ai = "file", h = 78, hp = 74, sp = 125, r = 22, d = 12, kind = 1, fly = 0, po = 6.5, c = Color(1, .6, .2)}, sting = {n = "Glass Wasp", tint = Color(.92, .62, .36), ai = "stab", h = 84, hp = 54, sp = 120, r = 20, d = 13, kind = 3, fly = 1.15, po = 5.5, c = Color(1, .75, .25)}, weaver = {n = "Thread Weaver", h = 122, hp = 210, sp = 74, r = 34, d = 14, kind = 1, fly = 0, po = 13, c = Color(1, .45, .3)},
	crumbling = {n = "Little Ant", tint = Color(.92, .62, .36), m = "amberant", ai = "mite", h = 38, hp = 18, sp = 180, r = 13, d = 6, kind = 1, fly = 0, po = 2, c = Color(1, .6, .2), weak = 1},
	folded = {n = "Folded Sting", h = 84, hp = 58, sp = 150, r = 21, d = 12, kind = 1, fly = 0, po = 5, c = Color(.95, .86, .66), paper = 1}, bookmaw = {n = "Bookmaw", ai = "maw", h = 128, hp = 270, sp = 105, r = 38, d = 16, kind = 1, fly = 0, po = 14, c = Color(1, .80, .5), paper = 1, glow = .08}, censor = {n = "The Censor", h = 158, hp = 96, sp = 90, r = 24, d = 12, kind = -1, fly = 0, po = 6.5, c = Color(1, .55, .2), glow = .3, wet = 1},
	inkpot = {n = "Spilt Ink", ai = "mite", h = 52, hp = 24, sp = 165, r = 15, d = 7, kind = 1, fly = 0, po = 2.5, c = Color(.30, .22, .55), weak = 1, wet = 1}, tale = {n = "The Unfinished Tale", h = 168, hp = 5900, sp = 230, r = 62, d = 16, kind = 7, fly = .55, po = 64, c = Color(1, .86, .6), boss = 1, glow = .06, tint = Color(.95, .97, 1.12)},
	blot = {n = "Ink Blot", ai = "mite", h = 58, hp = 24, sp = 165, r = 16, d = 7, kind = 4, fly = 0, po = 2.5, c = Color(.05, .045, .06), weak = 1}, bigblot = {n = "Great Blot", m = "blot", h = 118, hp = 210, sp = 84, r = 34, d = 13, kind = 4, fly = 0, po = 12, c = Color(.05, .045, .06), split = "blot"},
	scribble = {n = "Scribbled Wolf", h = 86, hp = 88, sp = 185, r = 23, d = 13, kind = 1, fly = 0, po = 6.5, c = Color(.05, .045, .06), cuts = 1}, papercrane = {n = "Paper Crane", m = "crane", ai = "dive_", h = 74, hp = 58, sp = 110, r = 21, d = 11, kind = 3, fly = 1.1, po = 5, c = Color(.95, .95, .92), tint = Color(1.45, 1.75, 2.4), air = 1}, compass = {n = "The Compass", h = 168, hp = 170, sp = 88, r = 24, d = 16, kind = -1, fly = 0, po = 11, c = Color(1, .72, .25)},
	dancer = {n = "Glass Dancer", h = 158, hp = 92, sp = 150, r = 22, d = 14, kind = -1, fly = 0, po = 6.5, c = Color(.72, .88, 1), skin = "crystal"}, cygnet = {n = "Little Swan", m = "understudy", ai = "file", h = 56, hp = 24, sp = 150, r = 16, d = 7, kind = 7, fly = 0, po = 2.5, c = Color(.72, .88, 1), weak = 1, skin = "crystal"},
	critic = {n = "The Critic", h = 122, hp = 84, sp = 92, r = 23, d = 12, kind = 7, fly = .75, po = 7, c = Color(1, .22, .20), glow = .12}, marionette = {n = "The Marionette", h = 190, hp = 260, sp = 78, r = 27, d = 18, kind = -1, fly = 0, po = 16, c = Color(1, .72, .4)},
	understudy = {n = "The Understudy", h = 322, hp = 5400, sp = 178, r = 72, d = 16, kind = 7, fly = 0, po = 64, c = Color(.72, .88, 1), boss = 1, skin = "crystal"},
	scrawl = {n = "The Scrawl", h = 262, hp = 5200, sp = 190, r = 58, d = 16, kind = -1, fly = 0, po = 62, c = Color(.05, .045, .06), boss = 1},
	step = {n = "The Step", ai = "treads", h = 419, hp = 5400, sp = 60, r = 84, d = 17, kind = 7, fly = 0, po = 66, c = Color(1, .6, .3), boss = 1},
	nest = {n = "Black Nest", h = 165, hp = 700, sp = 0, r = 34, d = 0, kind = 6, fly = 0, po = 22, c = Color(1, .6, .2), weak = 1, lamp = 1, fixed = 1}, thief = {n = "The Glass Thief", ai = "nest", h = 130, hp = 460, sp = 285, r = 22, d = 0, kind = -1, fly = 0, po = 14, c = Color(.6, .95, .9), weak = 1, lamp = 1, glow = .2},
	scarecrow = {n = "The Scarecrow", ai = "nest", h = 188, hp = 1e7, sp = 150, r = 22, d = 12, kind = -1, fly = 0, po = 1e6, c = Color(1, .78, .4), fixed = 1, stone = 1}, keeper = {n = "The Lighthouse Keeper", ai = "nest", h = 330, hp = 1e7, sp = 0, r = 46, d = 11, kind = -1, fly = 0, po = 1e6, c = Color(.65, .9, 1), fixed = 1, stone = 1, lamp = 1},
	straw = {n = "Straw Knight", m = "knight", h = 138, hp = 300, sp = 0, r = 24, d = 0, kind = -1, fly = 0, po = 9, c = Color(1, .75, .35), arm = "blade", tint = Color(1.7, 1.25, .6), fixed = 1}, # in the workshop, to try things on
	regulator = {n = "The Regulator", h = 270, hp = 4500, sp = 118, r = 46, d = 16, kind = -1, fly = 0, po = 60, c = Color(1, .72, .3), boss = 1},
	orrery = {n = "The Orrery", h = 290, hp = 4600, sp = 88, r = 54, d = 16, kind = 1, fly = .4, po = 62, c = Color(1, .8, .45), boss = 1, lamp = 1}, cat = {n = "The Landlord", h = 262, hp = 4400, sp = 190, r = 50, d = 16, kind = -1, fly = 0, po = 58, c = Color(.15, .15, .2), boss = 1}, bob = {n = "The Iron Mouth", h = 330, hp = 4600, sp = 66, r = 72, d = 16, kind = 7, fly = .25, po = 70, c = Color(.6, .35, .2), boss = 1, lamp = 1}}
# those made from a painting, with bones and bare hands: which movement goes with whatever has none of its own
const BARE := {wickless = "slam", walker = "slam", listener = "slam", runner = "slam", gazer = "cast", censor = "throw", imp = "atk0", thief = "hit", dancer = "cast", marionette = "slam", compass = "slam", scarecrow = "atk0", keeper = "cast", draft = "cast", cat = "slam", scrawl = "atk0"}
const ELITE := {Swift = Color(.4, .8, 1), Shielded = Color(.8, .85, .95), Volatile = Color(1, .45, .2), Many = Color(.75, .4, 1), Stormbound = Color(.55, .65, 1), Warding = Color(1, .85, .45), Grasping = Color(.3, .85, .7)}
const EYES := { # where they burn, in the measures of the body: the place, and how wide
	wickless = [Vector4(-.020, .368, .052, .011), Vector4(.021, .369, .049, .011)],
	snuffer = [Vector4(0.014, 0.151, 0.046, 0.015), Vector4(0.085, 0.151, 0.037, 0.015)],
	choir = [Vector4(-0.010, 0.441, 0.217, 0.036), Vector4(0.128, 0.403, 0.245, 0.033), Vector4(-0.140, 0.337, 0.237, 0.036), Vector4(0.041, 0.263, 0.324, 0.048), Vector4(0.207, 0.268, 0.197, 0.026)],
	scarecrow = [Vector4(-0.031, 0.384, 0.057, 0.013), Vector4(0.025, 0.384, 0.058, 0.013)],
	runner = [Vector4(-0.018, 0.340, 0.069, 0.010), Vector4(0.018, 0.340, 0.067, 0.010)],
	draft = [Vector4(0.019, 0.426, 0.036, 0.009)],
	cat = [Vector4(-0.037, 0.368, 0.111, 0.010), Vector4(0.037, 0.368, 0.111, 0.010)],
	scrawl = [Vector4(-0.021, 0.400, 0.065, 0.009), Vector4(0.022, 0.400, 0.066, 0.009)],
	orrery = [Vector4(-0.007, 0.182, 0.040, 0.045)],
	bob = [Vector4(-0.152, 0.071, 0.124, 0.061), Vector4(0.126, 0.071, 0.120, 0.061)],
	tale = [Vector4(-0.086, 0.180, 0.427, 0.016), Vector4(0.044, 0.178, 0.470, 0.016), Vector4(0.000, -0.030, 0.499, 0.068)]}
var skin_: ShaderMaterial; var stare := 1.0
var G: Node3D; var prey: Hero; var k := ""; var D := {}; var mesh: MeshInstance3D; var hall := 0; var hp := 1.0; var mhp := 1.0; var r := .3; var big := false
var vel := Vector3.ZERO; var kick := Vector3.ZERO; var face := Vector3.BACK; var yaw := 0.0; var born := .9; var dead := false; var stun := 0.0; var lift := 0.0; var poise := 0.0; var cracked := 0.0; var burn_t := 0.0; var blaze: Flame; var burn_k := 0.0; var stuck := 0; var cd := 1.0; var state := "go"; var st := 0.0; var fn: Callable; var after := 0.0; var lunge := {}; var hop := {}; var ph := 0.0; var g := 0.0; var bend := 0.0; var arms := 0.0; var fl := 0.0; var y := 0.0; var T := 0.0; var warns: Array = []; var moves: Array = []; var low := false; var ap: AnimationPlayer; var swing := []; var step := 0.0; var frozen := false; var base := 0.0; var chill := 0; var chill_t := 0.0; var frozen_t := 0.0; var bleed_t := 0.0; var venom_t := 0.0; var shield := 0; var affix := ""; var vy := 0.0; var tall := 1.0; var fast := 1.0; var floor_ := false

func setup(kind: String, game: Node3D, p: Vector3, h: int, hard := 1.0) -> Foe:
	k = kind; G = game; D = K[k]; if not D.has("boss") and not D.has("weak") and not D.has("fixed"): D = D.duplicate(); D.hp *= 1.8; D.d *= 1.2; D.po *= 1.4; D.h *= 1.1; D.r *= 1.08 # fewer, but each of them counts
	fast = (1.2 if G.vowed("quick") else 1.0) * G.MODES[G.mode][2]; hall = h; big = D.has("boss"); tall = D.h * U; mhp = D.hp * hard; hp = mhp; poise = D.po; r = D.r * U; position = p; cd = randf_range(.3, 1.2); ph = randf() * TAU; T = ph; born = .7 if not big else .1
	var o: Node3D = Hero.scene("res://%s/%s.glb" % [D.get("dir", "foe"), D.get("m", k)]); add_child(o); mesh = Hero.all_meshes(o)[0]; mesh.mesh = Lite.of(mesh.mesh, (9000 if D.has("boss") else 7000) if G.touch else (27000 if D.has("boss") else 16000)); mesh.lod_bias = .3; mesh.layers = 3; var b := mesh.get_aabb(); var s: float = D.h * U / b.size.y * (1.0 if big else (1.14 if not G.side else randf_range(.9, 1.3)))
	o.scale = Vector3.ONE * s; o.position.y = -b.position.y * s; mesh.extra_cull_margin = 3
	if D.kind < 0: o.scale = Vector3.ONE * D.h * U; o.position.y = 0; b = AABB(Vector3.ZERO, Vector3.ONE); ap = Hero.own_player(o); rig(o)
	var jel: bool = D.get("m", k) == "jelly"; var m := Hero.toon(D.get("tx", D.get("m", k)), D.get("dir", "foe")); m.shader = load("res://sh/foe.gdshader"); var ink := ShaderMaterial.new(); ink.shader = load("res://sh/foeink.gdshader"); if jel: m.shader = load("res://sh/ghost.gdshader"); m.set_shader_parameter("bends", true); mesh.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; if not G.touch: var l := OmniLight3D.new(); l.light_color = D.c; l.light_energy = 1.1; l.omni_range = 3.6; l.position.y = 1.4; add_child(l)
	for q in [m, ink]: q.set_shader_parameter("kind", float(D.kind)); q.set_shader_parameter("low", b.position.y); q.set_shader_parameter("tall", b.size.y)
	if D.has("tint"): var c: Color = D.tint; m.set_shader_parameter("tint", Vector3(c.r, c.g, c.b))
	m.set_shader_parameter("burn", D.c.lightened(.2)); if D.has("glow"): m.set_shader_parameter("glow", float(D.glow))
	if D.has("lamp") and (big or not G.touch): var l := OmniLight3D.new(); l.light_color = D.c; l.light_energy = 3.0 if big else 1.0; l.omni_range = 9.0 if big else 3.2; l.position.y = tall * .6; add_child(l)
	if not jel: m.next_pass = ink
	if k in ["wickless", "walker"]: m.set_shader_parameter("grim", .8); m.set_shader_parameter("eye_c", Color(.75, .95, 1))
	if big and k != "isaude": m.set_shader_parameter("grim", 1.0 if k not in ["step", "scrawl", "snuffer"] else (.35 if k == "snuffer" else 0.0)); if big and (BARE.has(k) or k == "regulator"): m.set_shader_parameter("grim", .25 if k != "scrawl" else 0.0)
	if EYES.has(k): skin_ = m; var L := PackedVector4Array(EYES[k]); m.set_shader_parameter("eyed", L.size()); L.resize(5); m.set_shader_parameter("eyes", L)
	if D.has("skin"): m.shader = load("res://sh/%s.gdshader" % D.skin); m.next_pass = null
	if G.side: ink.set_shader_parameter("thick", .0021)
	if k == "step": Kitchen.leg_(mesh, mesh)
	mesh.material_override = m; mesh.set_instance_shader_parameter("gone", 1.0); base = 0.0 if G.side else float(D.fly); y = base; face = G.hero.flat(G.hero.position - p); yaw = atan2(face.x, face.z); if big: rows = Rows.new(self)
	return self
func arm_(o: Node3D, w: String) -> Skeleton3D: # a boss with bones: movements and weapon of the heroes, and its rows
	var s := Moves.skel_of(o); ap.add_animation_library("", Moves.library(k, w, s, ap.get_node(ap.root_node))); Rows.arm(ap, k, s); Hero.hold(s, "weapon", w if w != "cutters" else "blade"); if w == "cutters": Hero.hold(s, "weapon2", "blade")
	ap.play("idle"); return s
var hit_at := .1; var rows: Rows; var sway := Vector3.ZERO
func rows_turn(v: Vector3, f: float) -> void: sway = v; if mesh.get_parent() != self and not ap: (mesh.get_parent() as Node3D).position.z = f
func rig(o: Node3D) -> void: # a rusty blade or halberd in the hand
	if k == "snuffer": arm_(o, "anchor"); return
	if BARE.has(k): hit_at = .35; var own := Moves.skel_of(o); ap.add_animation_library("", Moves.claws(k, own, ap.get_node(ap.root_node))); if big: Rows.arm(ap, k, own)
	if BARE.has(k): ap.play("idle"); return
	for a in ["idle", "walk", "run"]: ap.get_animation(a).loop_mode = Animation.LOOP_LINEAR
	ap.play("idle"); var s: Skeleton3D = o.find_children("*", "Skeleton3D", true, false)[0]; var h := BoneAttachment3D.new(); h.bone_name = "weapon"; s.add_child(h); var p: Node3D = load("res://prop/%s.glb" % D.arm).instantiate(); h.add_child(p); var m := StandardMaterial3D.new(); m.albedo_color = Color(.3, .19, .12) if not D.has("tx") else Color(.85, .62, .28); m.metallic = .55; m.roughness = .5; for i in Hero.all_meshes(p): i.material_override = m
var lead := false; var pw := 2.0; var soak := 0.0; var age := 0.0
func elite(leads := false) -> void: # one in ten or so: stronger, marked, worth more. one in every hall leads the rest: two powers, and it always drops something
	lead = leads; var K := ELITE.keys(); K.shuffle(); affix = " ".join(K.slice(0, 2 if lead and G.depth() + hall > 0 else 1)); mhp *= 4.2 if lead else 1.9; hp = mhp; poise *= 2.2 if lead else 1.4; scale = Vector3.ONE * (1.42 if lead else 1.18); r *= 1.3 if lead else 1.12; if "Swift" in affix: fast *= 1.45
	if "Shielded" in affix: shield = 4
	var l := OmniLight3D.new(); var ec: Color = ELITE[affix.get_slice(" ", 0)]; l.light_color = ec; l.light_energy = 2.2 + 1.5 * float(lead); l.omni_range = 3.4; l.position.y = 1.2; add_child(l); var t := Label3D.new(); t.text = affix + " " + str(D.n); t.font = Fx.font; t.font_size = 22; t.outline_size = 8; t.pixel_size = .0052; t.billboard = BaseMaterial3D.BILLBOARD_ENABLED; t.modulate = ec; t.position.y = tall + .35; t.no_depth_test = true; add_child(t); if lead: t.font_size = 30; t.outline_size = 11
func power(dt: float) -> void: # what its powers do while it lives
	if not live() or calm(): return
	pw -= dt; if pw > 0: return
	pw = 3.6; if "Stormbound" in affix: for i in 3 if lead else 2: var p: Vector3 = G.realm.under(G.realm.fit(G.hero.position + (Vector3(randf_range(-2.6, 2.6), 0, randf_range(-2.6, 2.6)) if i else G.hero.vel * .4), .2, hall)); circle(p + Vector3(0, .1, 0), 78, .85, func(): Fx.beam(p + Vector3(0, 9, 0), p, .3, Color(.65, .75, 1), .3); G.by = str(D.n); G.boom(p, 78, D.d * .8, Color(.65, .75, 1), 0), Color(.6, .7, 1))
	if "Grasping" in affix and G.hero.position.distance_to(position) < 11: Fx.sound("bell", position, -8, .5); for i in 4: G.later(i * .1, func(): if live(): G.drag(position, 2.4, 12.0); Fx.beam(position + Vector3(0, 1, 0), G.hero.position + Vector3(0, 1, 0), .07, Color(.3, .85, .7), .12))
func live() -> bool: return not dead and born <= 0 and falling == 0
var held: Array = []; var flinch := 0.0 # blows that wait for time to go on; a moment lost to a blow
# nobody can be locked for good. whoever was held too long breaks free, cannot be held for a while, and answers at once
var jam := 0.0; var grit := 0.0; var cracks := 0
func whole() -> float: return D.po * (1.0 + (.4 if big else .25) * cracks) # every time it cracks, the next crack takes more
func hold_out(dt: float) -> void:
	grit = maxf(0, grit - dt)
	if D.has("weak") or D.has("fixed") or cracked > 0: return
	if grit > 0: stun = 0; flinch = 0; frozen_t = 0; lift = 0; chill = 0; mesh.set_instance_shader_parameter("flash", Color(1, .22, .08, maxf(fl, .10 + .08 * sin(T * 9)))); return
	if rows and rows.busy() and cracked <= 0: stun = 0; frozen_t = 0; lift = 0; return # nothing stops it in the middle of a row but a broken poise
	if stun > 0 or flinch > 0 or frozen_t > 0 or lift > 0: jam += dt
	else: jam = maxf(0, jam - dt * .4)
	if jam > (.9 if big else (1.1 if affix else 1.6)) * (1.35 if G.mode == "Easy" else 1.0): break_free(7.0 if big else (5.0 if affix else 3.5))
func break_free(t: float) -> void:
	if rows: rows.stop(); rows.shut()
	jam = 0; grit = t; stun = 0; flinch = 0; frozen_t = 0; lift = 0; burn_t = 0; state = "go"; lunge = {}; drop_warns(); cd = 0; moves.clear(); Fx.sound("roar", position, 0 if big else -8, .8 if big else 1.4); Fx.ring(position + Vector3(0, .2, 0), 5.0 if big else 2.2, Color(1, .28, .1), .45); Fx.text(position + Vector3(0, tall + .5 + y, 0), "Breaks free", Color(1, .42, .25), 50 if big else 32)
	G.teach("free", "It breaks free", "Held too long, it tears loose: for a while nothing can stop it. Dash away from the blow that follows.")
	if big: var p := position; circle(p, 300, .6, func(): G.boom(p, 300, D.d, Color(1, .4, .2), 0); G.shake(.5)); wind(.6, func(): pass, .25)
# ---- it reads you: it guards when you keep striking, comes for whoever stands far away or drinks, and holds a blow back so that you dodge too soon ----
const ARMED := ["knight", "halberd", "compass", "marionette"] # they block. a heavy blow, or one from behind, gets through
const SPRINGS := ["lampeater", "listener", "panther", "scribble", "ant", "maw", "folded", "wickless", "file"] # they jump back, and at you
const JOB := {knight = "wall", halberd = "wall", wickless = "wall", goat = "wall", compass = "wall", marionette = "wall", bigblot = "wall", maw = "wall", jelly = "shot", gazer = "shot", metronome = "shot", owlet = "shot", censor = "shot", critic = "shot", ant = "shot", weaver = "shot", pull = "shot", lampeater = "leap", listener = "leap", panther = "leap", folded = "leap", scribble = "leap", dancer = "leap", starmoth = "leap", stab = "leap", file = "leap", dive_ = "leap"}
static func job_of(q: String) -> String: return JOB.get(K[q].get("ai", q), "")
var flank := 0.0
# one stands in front, one shoots from behind it, one comes from the side. true: it is busy with that
func work(to: Vector3, d: float, dt: float) -> bool:
	if big or G.side or D.has("weak") or D.has("fixed") or G.hero.hidden_t > 0: return false
	match JOB.get(D.get("ai", k), ""):
		"wall": # between you and whoever shoots
			if cd < .3 or d < 2.2 + r: return false
			var S: Array = G.foes.filter(func(f): return f.live() and job_of(f.k) == "shot" and f.position.distance_to(position) < 11); if S.is_empty(): return false
			var p: Vector3 = to + G.hero.flat(S[0].position - to) * minf(3.2, S[0].position.distance_to(to) * .55); G.teach("wall", "It shields the others", "One stands in front, one shoots from behind. Dash past it, or throw your weapon over it.")
			if p.distance_to(position) > .8: go(p, D.sp * 1.15)
			else: vel *= .85; if ans <= 0 and d < 5: close_up(1.3)
			return true
		"shot": # it does not let you come near
			if d < 3.4 and ans <= 0 and D.sp > 0 and grit <= 0: ans = 4.5; kick = apart_(to) * 10; sq_v -= 2; Fx.sound("dash", position, -10, 1.2); return true
		"leap": # round you, then at your back
			if flank > 0:
				flank -= dt; var p: Vector3 = G.realm.fit(to - G.hero.face * 2.8, r, hall); go(p, D.sp * 1.3, .5 if d < 3.5 else 0.0); if flank <= 0 or p.distance_to(position) < 1.1: flank = 0; spring(.55)
				return true
			if d > 2.5 and d < 9 and cd <= .3 and ans <= 0 and randf() < dt * 1.5 * wits(): ans = 6; flank = 1.8
	return false
const STIFF := ["step", "tale", "chandelier"] # too big, or never on the ground
var beaten := 0.0; var spells := 0.0; var ans := 1.5; var guard := 0.0; var blocks := 0; var shell: MeshInstance3D; var afar := 0.0; var fury := false
func wits() -> float: return [.7, 1.0, 1.25, 1.5][G.MODES.keys().find(G.mode)] * (1.4 if fury else 1.0)
func hold_back(t: float) -> float: return t + (randf_range(.22, .45) if randf() < .28 * wits() else 0.0)
func struck(from: Vector3, w: bool, heavy: bool) -> float: # what part of a blow gets through
	if w: beaten += 1.0
	else: spells += 1.0
	if guard <= 0 or calm(): return 1.0
	var way_ := from - position; way_.y = 0; if way_.normalized().dot(face) < .15: return 1.3
	var at_ := position + face * (r + .5) + Vector3(0, tall * .55, 0); Fx.sound("parry", position, -4, .8 if heavy else 1.2); Fx.sparks(at_, 12, Color(1, .8, .4), 6, .13)
	if w and heavy and not big: open_up(); stun = 1.0; Fx.text(position + Vector3(0, tall + .5, 0), "Guard broken", Color(1, .85, .45), 38); Fx.sound("shatter", position, -4); Fx.shards(at_, 14, Color(1, .8, .45), 6); return 1.2
	blocks += 2 if heavy else 1; Fx.text(position + Vector3(0, tall + .4, 0), "Blocked", Color(1, .8, .45), 30); shell.scale = Vector3.ONE * 1.18
	if w: G.hero.kick -= G.hero.flat(position - G.hero.position) * 3.5
	return .15
func close_up(t: float) -> void: # the guard goes up: a pane of gold in front of it
	guard = t; blocks = 0; beaten = 0; ans = 4.5; vel *= .3; Fx.sound("tick", position, -2, .6); G.teach("guard", "It guards", "Get behind it, or break the guard with a heavy blow. Strike into it and it strikes back.")
	if not shell:
		shell = MeshInstance3D.new(); var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES); var q := func(i: int, j: int) -> Vector3: var a := (i / 6.0 - .5) * 1.9; return Vector3(sin(a) * (r + .55), tall * (.08 + .8 * j), cos(a) * (r + .55))
		for i in 6: for c in [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]: s.set_uv(Vector2((i + c[0]) / 6.0, c[1])); s.add_vertex(q.call(i + c[0], c[1]))
		s.generate_normals(); shell.mesh = s.commit(); var m := ShaderMaterial.new(); m.shader = load("res://sh/guard.gdshader"); shell.material_override = m; shell.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(shell)
	shell.visible = true; shell.scale = Vector3.ONE * .6
func open_up() -> void: guard = 0; if shell: shell.visible = false
func answer(to: Vector3, d: float, dt: float) -> bool: # true: it does this now, not what its kind always does
	if D.has("weak") or D.has("fixed"): return false
	var H: Hero = G.hero; afar = afar + dt if d > 7 else 0.0; var ai: String = D.get("ai", k)
	if guard > 0:
		guard -= dt; shell.scale = shell.scale.lerp(Vector3.ONE, minf(1, dt * 14)); go(to, D.sp * (.35 if d > 2 + r else 0.0))
		if blocks >= (3 if big else 2): open_up(); riposte()
		elif guard <= 0: open_up(); cd = minf(cd, .25)
		return true
	if big and not fury and hp < mhp * .33: fury = true; fast *= 1.12; grit = 2; ans = 0
	if ans > 0 or G.side and (not big or D.has("air")): return false
	if H.drink > 0 and d < 10 and k not in STIFF: ans = 5; Fx.text(position + Vector3(0, tall + .5, 0), "!", Color(1, .3, .2), 70); spring(.5); return true
	if big and not G.side and k not in STIFF and (afar > 2.2 / wits() or spells >= 4): ans = 5; spells = 0; afar = 0; grit = maxf(grit, 1.1); close_in(d); return true # whoever only throws things from far away gets a visit
	if (big or ai in ARMED) and k not in STIFF and not (big and lunge) and (beaten >= (5.0 if big else 2.0) or not big and d < 3 and H.atk and not H.atk.done and randf() < .5): close_up(1.5 if big else 1.2); return true
	if ai in SPRINGS and beaten >= 2 and not G.side: beaten = 0; ans = 4; kick = apart_(to) * 9; Fx.sound("dash", position, -8, 1.2); G.later(.28, func(): if live() and not calm() and state == "go": spring(.42)); return true
	return false
func riposte() -> void: # what comes back out of a guard
	Fx.glint(position + face * r + Vector3(0, tall * .6, 0), 2.6, Color(1, .8, .4)); Fx.sound("parry", position, 0, 1.5); var q: Vector3 = G.hero.flat(G.hero.position - position); if not G.side: face = q
	if big: var p := position + (Vector3(0, .8, 0) if G.side else Vector3.ZERO); circle(p, r / U + 175, .5, func(): G.boom(p, r / U + 175, D.d * 1.1, Color(1, .75, .35), 0); G.shake(.4)); wind(.5, func(): pass, .3); return
	strip(q, 190, 44, .38); var f := func(): Fx.slash(position, q, 3.0, 2.6, Color(1, .8, .4), false, .3); Fx.sound("swing", position); kick += q * 4; G.cut(position, q, 190 * U, 44 * U + .25, D.d * 1.1, position)
	if ap: blow("atk1", hit_at, .38, f, .5)
	else: wind(.38, f, .5)
func spring(t: float) -> void: # a jump to where you are about to be
	if D.has("air") and not big: cd = 0; return
	var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .25, r, hall); if G.side: p = G.realm.under(p + Vector3(0, .2, 0))
	var rad := 85.0 if not big else r / U + 70; circle(p + Vector3(0, .4 if G.side else 0.0, 0), rad, t + .1, func(): pass); Fx.sound("growl", position, -2, .8 if big else 1.1)
	wind(t - .25, func(): hop = {a = position, b = p, t = 0.0, m = .32, h = 130 if not big else 220, f = func(): G.boom(p, rad, D.d, Color(1, .5, .35), 0); state = "rest"; st = .5; if big: G.shake(.4)}, .1)
func close_in(d: float) -> void:
	var q: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .2 - position); face = q; var len := minf(d + 2.0, 13.0); strip(q, len / U, r / U + 8, .6); Fx.sound("roar", position, -3, 1.1); G.teach("near", "It comes for you", "Stay far away for long and it runs you down. Dash to the side.")
	wind(.6, func(): dash(q, len / .4 / U, .4, D.d); G.later(.5, func(): if live() and not calm(): riposte()), .7)

func calm() -> bool: return stun > 0 or flinch > 0 or frozen_t > 0 or lift > 0 or cracked > 0 or G.freeze_t > 0

func pair_up() -> void: # somebody on your other side joins in
	if big or G.side or G.clock < G.duo + 1.2 or randf() > .4 * wits(): return
	var h: Vector3 = G.hero.position; var L: Array = G.foes.filter(func(f): return f != self and f.live() and not f.big and f.state == "go" and not f.calm() and f.guard <= 0 and f.position.distance_to(h) < 7); if L.is_empty(): return
	L.sort_custom(func(a, b): return (a.position - h).normalized().dot(position - h) < (b.position - h).normalized().dot(position - h)); L[0].cd = 0; G.duo = G.clock + .9
func wind(t: float, f: Callable, rest: float) -> void: pair_up(); t /= 1.0 if warns else fast; state = "wind"; st = t; wt = t; hand = -hand; fn = f; after = rest; vel = Vector3.ZERO; swing = []; if BARE.has(k): var a: String = BARE[k]; ap.stop(); swing = [a if a != "atk0" or hand > 0 else "atk1", wt, hit_at]
func circle(p: Vector3, rad: float, t: float, f: Callable, col := Color(1, .23, .16)) -> void: warns.append({n = Fx.warn(p, Vector3.ZERO, 0, rad * U, col), t = 0.0, m = t, f = f, free = true})
func strip(d: Vector3, len: float, w: float, t: float, f := Callable()) -> void: warns.append({n = Fx.warn(position, d, len * U, w * U), t = 0.0, m = t, f = f, free = false})
func drop_warns(all := false) -> void: for q in warns.duplicate(): if all or not q.free: q.n.queue_free(); warns.erase(q)
func dash(d: Vector3, v: float, t: float, dm: float) -> void: lunge = {d = d, v = v * U, t = t, dm = dm, hit = false}; Fx.sound("dash", position)
var way := Vector3.INF; var way_t := 0.0; var way_to := Vector3.ZERO # the next corner on the way there; INF: straight on
func go(to: Vector3, sp: float, side := 0.0) -> void:
	var d := (to - position); if not (G.side and D.has("air")): d.y = 0
	if G.side: d.z = 0
	elif not big and G.hall >= 0 and (G.clock > way_t or way_to.distance_to(to) > 2.5): way_t = G.clock + randf_range(.2, .35); way_to = to; way = Way.next(G.realm, G.hall, position, to, r); if way == to: way = Vector3.INF
	if not G.side and not big and way != Vector3.INF: d = way - position; d.y = 0
	elif not G.side and G.realm.pits and not big: var q: Dictionary = G.realm.pit_at(position, r + 1.1); if q: var o: Vector3 = position - q.c; o.y = 0; if d.dot(o) < 0: var t := o.cross(Vector3.UP); d = t * signf(t.dot(d) + .001) + o * .25 # round the hole
	vel = vel.lerp(d.normalized().rotated(Vector3.BACK if G.side else Vector3.UP, side if not G.side or D.has("air") else 0.0) * sp * U * G.foe_v * fast * (1.6 if G.side and G.L.has("hook") and d.length() > 5 else 1.0), .14) # up there they must keep up with a hook

# Those whose turn it is not do not queue up behind each other: they spread round you and wait for an opening
const RING := ["knight", "halberd", "listener", "goat", "ant", "imp"]
var shy := 2.0; var horn := 5.0
func circle_(to: Vector3, d: float) -> bool:
	if big or G.side or not D.get("ai", k) in RING: return false
	if d < 2.6 and G.clock > shy and G.hero.atk and not G.hero.atk.done and not warns: # some see the blow coming
		shy = G.clock + randf_range(2.5, 4.5); if randf() < .55: kick = apart_(to) * 8.0; sq_v -= 2.0; Fx.sound("dash", position, -14, 1.3); Fx.sparks(position + Vector3(0, .1, 0), 5, Color(.7, .75, .7, .5), 2, .1); return true
	if d > 6.5 or cd <= .25 and G.striking() < G.turned_up(): return false
	var W: Array = G.foes.filter(func(f): return f.live() and not f.big and f.D.get("ai", f.k) in RING); if W.size() < 3: return false
	var a: float = TAU * W.find(self) / W.size() + G.clock * .16; var p: Vector3 = G.realm.fit(to + Vector3(cos(a), 0, sin(a)) * (3.4 + r), r, hall); var off := p.distance_to(position)
	if off < .5: vel *= .85
	else: go(p, D.sp * clampf(off * .7, .5, 1.15), clampf((3.0 - d) * .5, 0, .9)) # never straight through you
	return true
func apart_(to: Vector3) -> Vector3: return G.hero.flat(position - to).rotated(Vector3.UP, randf_range(-.5, .5))
# the one that leads a hall calls them: for a moment everybody strikes at once. Crack it, stun it or run
func rally(d: float) -> bool:
	if not lead or big or G.side or d > 11 or age < horn or G.foes.size() < 3: return false
	G.teach("horn", "It calls the others", "Crack it or stun it before the ring is full, or be ready to dash."); horn = age + 11; Fx.sound("roar", position, -2, 1.25); Fx.text(position + Vector3(0, tall + .7, 0), "To me!", Color(1, .75, .35), 40)
	circle(position, 330, 1.1, func(): pass, Color(1, .7, .25)); warns.back().free = false
	wind(1.1, func(): G.rally = G.clock + 1.8; Fx.ring(position, 5.5, Color(1, .7, .3), .5); Fx.sound("bell", position, -4, .7); for f in G.foes: if f != self and f.live() and f.position.distance_to(position) < 10: f.cd = randf_range(0, .5); Fx.ring(f.position, 1.0, Color(1, .7, .3), .4), 1.0)
	return true

func tick(dt: float) -> void:
	T += dt; age += dt; quiet += dt; if board and quiet > 2.5: board.modulate = Color(.7, .72, .7)
	soak *= exp(-dt * 1.4); for q in warns.duplicate():
		if G.freeze_t > 0: break
		q.t += dt; q.n.set_instance_shader_parameter("p", q.t / q.m)
		if q.t >= q.m: q.n.queue_free(); warns.erase(q); if q.f.is_valid(): q.f.call()
	if falling > 0: falling += dt; position.y -= dt * 22 * falling; mesh.set_instance_shader_parameter("gone", clampf(falling * 1.6 - .2, 0, 1)); if falling > .55: falling = 0; hp = 0; G.slain(self, false, {})
	if falling > 0 or dead: return
	fl = maxf(0, fl - dt * 7); mesh.set_instance_shader_parameter("flash", Color(1, 1, 1, fl))
	if born > 0: born -= dt; mesh.set_instance_shader_parameter("gone", clampf(born / .8, 0, 1)); return
	if (burn_t > 0) != is_instance_valid(blaze):
		if burn_t > 0 and not Fx.dots: blaze = Flame.make("flame", clampf(tall * .5, .5, 1.8)); blaze.position = Vector3(0, tall * .12, 0); add_child(blaze)
		elif blaze: blaze.queue_free(); blaze = null
	if burn_t > 0: burn_t -= dt; burn_k += dt; if burn_k > .33: burn_k = 0; G.hit(self, 3.0, {dot = 1, po = 0}); Fx.sparks(position + Vector3(0, D.h * U * .5, 0), 5, Color(1, .45, .12), 2.5, .16, Vector3.UP, 2)
	if bleed_t > 0 or venom_t > 0:
		bleed_t -= dt; venom_t -= dt; burn_k += dt; if burn_k > .4: burn_k = 0; if bleed_t > 0: G.hit(self, 2.0 + 3.0 * minf(4, vel.length()), {dot = 1, po = 0}); Fx.sparks(position + Vector3(0, tall * .4, 0), 3, Color(.8, .08, .08), 2, .12)
		if venom_t > 0 and burn_k == 0: G.hit(self, mhp * (.004 if big else .03), {dot = 1, po = 0}); Fx.sparks(position + Vector3(0, tall * .6, 0), 3, Color(.4, .9, .3), 2, .12, Vector3.UP, 2)
	if chill_t > 0: chill_t -= dt; if chill_t <= 0: chill = 0
	frozen_t = maxf(0, frozen_t - dt); if chill > 0 or frozen_t > 0: mesh.set_instance_shader_parameter("flash", Color(.55, .85, 1, maxf(fl, .5 if frozen_t > 0 else .08 * chill)))
	if dead: return
	if D.has("fixed"): kick = Vector3.ZERO; lift = 0
	if cracked > 0: cracked -= dt; if cracked <= 0: cracks += 1; poise = whole(); if big: break_free(3.0)
	hold_out(dt)
	ans -= dt * wits(); beaten = maxf(0, beaten - dt * .8); spells = maxf(0, spells - dt * .7); if guard > 0 and calm(): open_up()
	stun = maxf(0, stun - dt); flinch -= dt; lift = maxf(0, lift - dt); var H: Hero = G.hero; var to: Vector3 = H.position; var d := to.distance_to(position)
	if hop:
		hop.t += dt; var q := minf(1, hop.t / hop.m); position = hop.a.lerp(hop.b, q); y = sin(q * PI) * hop.h * U; if q >= 1: var f: Callable = hop.f; hop = {}; y = base; sq_v -= 3.4; f.call()
	elif calm():
		if rows and (stun > 0 or cracked > 0 or lift > 0): rows.stop(); rows.shut()
		vel *= .8; lunge = {}; if state == "wind" and G.freeze_t <= 0: state = "go"; drop_warns()
	else:
		cd -= dt * fast
		if state == "wind":
			if st > .2 and st - dt <= .2 and not D.has("weak"): Fx.glint(position + face * r + Vector3(0, y + tall * .6, 0), 2.4 if big else 1.1, Color(1, .4, .25)) # the last moment to dodge
			st -= dt; if st <= 0: state = "rest"; st = after; snap = 1.0; fn.call()
		elif lunge: pass
		elif state == "rest":
			st -= dt; vel *= .85; if st <= 0: state = "go"; if not big and not G.side and d < 2.8 and D.get("ai", k) in RING and randf() < .45: kick = apart_(to) * 6.0 # it does not stay standing in front of you
		else:
			if not big and grit <= 0 and cd <= 0 and G.striking() >= G.turned_up(): cd = randf_range(.15, .45) # they take turns
			if G.side: face = H.flat(to - position) if absf(to.x - position.x) > .3 else face
			elif d > .1: var a := lerp_angle(atan2(face.x, face.z), atan2(to.x - position.x, to.z - position.z), minf(1, dt * 9)); face = Vector3(sin(a), 0, cos(a))
			if H.hidden_t > 0: vel *= .9
			elif rows and rows.tick(to, d, dt): pass
			elif not G.task.leads(self, dt) and not answer(to, d, dt) and not rally(d) and not work(to, d, dt) and not circle_(to, d): call(D.get("ai", k), to, d, dt)
	var v := vel + kick; if chill > 0: v *= .55
	if lunge: lunge.t -= dt; v += lunge.d * lunge.v; if lunge.t <= 0: lunge = {}
	if G.side:
		if G.freeze_t <= 0 and hop.is_empty(): sideways(v, dt)
		kick *= exp(-3.1 * dt); if not dead: touch(G.gap(self, to)); pose(dt)
		return
	if G.freeze_t <= 0: position += v * dt
	if burn_t <= 0 and kick.length() > 1.2: for q in G.realm.hearths: if q.distance_to(position) < 1.3 + r: G.ignite(self); Fx.flip("burst", position + Vector3(0, .8, 0), 2.4, Color(1, .45, .12), .5); Fx.sound("fire", position)
	var thrown: bool = G.realm.pits and not big and not D.has("fixed") and D.fly < .5 and hop.is_empty() and (kick.length() > 1.6 or not lunge.is_empty())
	if thrown: var q: Dictionary = G.realm.pit_at(position, -.05); if q: drop_in(q); return
	G.realm.over = thrown
	kick *= exp(-3.1 * dt); if hop.is_empty(): var p0 := position; position = G.realm.fit(position, r, hall); G.realm.over = false; var out := p0 - position; out.y = 0 # thrown against the rail
	if hop.is_empty() and kick.length() > 4 and not big: var edge := Vector2(position.x - G.realm.halls[hall].c.x, position.z - G.realm.halls[hall].c.z); if edge.length() > G.realm.halls[hall].r - r + .1 and kick.normalized().dot(Vector3(edge.x, 0, edge.y).normalized()) > .3: var pw := kick.length(); kick = -kick * .35; Fx.text(position + Vector3(0, 2, 0), "Slam", Color(.79, .7, 1), 36); G.burst_open(position); G.shake(.2); Fx.sound("slam", position); G.hit(self, 10 + pw * 2.6, {po = 2.4, kn = 0})
	if dead: return
	touch(d); pose(dt)
func sideways(v: Vector3, dt: float) -> void: # seen from the side there is weight
	if not D.has("air") or calm(): vy = maxf(-16, vy - 34 * dt) if lift <= 0 and not (big and D.has("air") and position.y < 5.5) else 0.0; v.y = vy + kick.y
	var p0 := position; position = G.realm.step(position, Vector3(v.x, v.y, 0) * dt, r, tall, hall); floor_ = position.y - p0.y > v.y * dt + .0001 and v.y < 0; if floor_: vy = -1
	if D.has("air") and not calm(): vy = 0
	if position.y > -2.5: return
	if big: position = G.realm.under(Vector3(G.realm.halls[hall].c.x, 12, 0)) if not D.has("air") else Vector3(position.x, 5, 0); vy = 0 # it must stay where you can see and reach it
	else: Fx.text(Vector3(position.x, 1.5, 0), "Down it goes", Color(1, .8, .5), 38); Fx.sound("fell", position, -2, .7); G.fallen += 1; hp = 0; G.slain(self, false, {})
func touch(d: float) -> void:
	if lunge and not lunge.hit: G.all_(func(): if lunge and G.hero.position.distance_to(position) < r + .42: lunge.hit = true; G.hero.hurt(lunge.dm, position))
	if (big or G.side) and not (lunge and lunge.hit) and d < r + (.15 if big else .0) and hop.is_empty() and born <= 0 and not calm() and G.hero.atk.is_empty() and vel.length() > 1.5: G.hero.hurt(8 if big else 5, position) # it has to run into you; standing close to strike it is fair
func pose(dt: float) -> void:
	if skin_ and ap: # its eyes go where its head goes
		var s := Moves.skel_of(ap.get_parent()); var i := s.find_bone("head"); var M := s.get_bone_global_pose(i) * s.get_bone_global_rest(i).affine_inverse(); var V := PackedVector4Array(); V.resize(5); for j in EYES[k].size(): var q: Vector4 = EYES[k][j]; var p := M * Vector3(q.x, q.y, q.z); V[j] = Vector4(p.x, p.y, p.z, q.w)
		skin_.set_shader_parameter("eyes", V)
	if skin_: stare = lerpf(stare, 2.6 if state == "wind" or fury else 1.0 + .3 * sin(T * 3), 1 - exp(-dt * 9)); skin_.set_shader_parameter("stare", stare) # its eyes flare before it strikes
	var sp := vel.length() + (4.0 if lunge else 0.0); var stop: bool = G.freeze_t > 0 or frozen; if not stop: ph += dt * (3.0 + sp * 3.2)
	g = lerpf(g, clampf(sp / 1.6, 0, 1.3), .15); var wb := .0; if state == "wind" and warns: wb = -.35
	bend = lerpf(bend, wb if state == "wind" else (.45 if lunge else (.25 if stun > 0 else .08 * sin(T * 2))), .2); arms = lerpf(arms, 1.0 if state == "wind" or lunge else (.8 if k in ["wickless", "walker"] else 0.0), .15)
	if y < .3 and sp > .5 and not G.side: step += dt * sp; if step > 1.1: step = 0; G.realm.ripple(position, .8 if not big else 1.8)
	yaw = lerp_angle(yaw, atan2(face.x, face.z), 1 - exp(-dt * 12)); flex(dt, stop)
	var kl := kick.rotated(Vector3.UP, -yaw).normalized() if kick.length() > .3 and not G.side else Vector3(0, 0, -1); var am := fl * (.12 if big else .5); if rows: rows.every(dt)
	rotation = Vector3(kl.z * am, yaw, -kl.x * am - lean) + sway # thrown the way the blow went
	var up: float = y + (.8 + sin(T * 2) * .15) * minf(1, lift * 3) if lift > 0 else y; if D.fly and lift <= 0: up += sin(T * 2.6) * .16
	if G.side and D.has("air"): up += sin(T * 2.6) * .12
	if ap: body(sp, stop, up); return
	mesh.get_parent().position.y = -mesh.get_aabb().position.y * mesh.get_parent().scale.y + up if mesh.get_parent() != self else 0.0
	mesh.rotation.z = sin(T * 3) * .25 if lift > 0 else (sin(T * 40) * .06 if cracked > 0 else 0.0)
	mesh.set_instance_shader_parameter("gait", Vector4(ph, g, bend, twist)); mesh.set_instance_shader_parameter("reach", Vector4(arms, 0.0 if stop else T * 14, 0, strike))

# the weight of a body: it crouches and turns away before it strikes, snaps through, and gives a little when it is hit or lands
var wt := .9; var hand := 1.0; var snap := 0.0; var strike := 0.0; var twist := 0.0; var sq := 0.0; var sq_v := 0.0; var lean := 0.0; var fl0 := 0.0; var size := 0.0
func flex(dt: float, stop: bool) -> void:
	if stop: return
	var x := clampf(1 - st / wt, 0, 1) if state == "wind" else 0.0; snap *= exp(-dt * 7); x = smoothstep(0, .75, x)
	strike = lerpf(strike, -x if state == "wind" else maxf(snap, 1.0 if lunge else 0.0), 1 - exp(-dt * (14 if state == "wind" else 40))); twist = strike * hand * (.28 if big else .55)
	if fl > fl0: sq_v -= .7 if big else 2.0
	fl0 = fl; var want := -.10 * x + .10 * snap; if hop: want = .16 * absf(cos(clampf(hop.t / hop.m, 0, 1) * PI))
	sq_v += ((want - sq) * 300 - sq_v * 17) * dt; sq = clampf(sq + sq_v * dt, -.28, .3); lean = lerpf(lean, clampf(vel.rotated(Vector3.UP, -yaw).x * .07, -.22, .22) if not G.side else 0.0, 1 - exp(-dt * 6))
	var o := ap.get_parent() as Node3D if ap else mesh.get_parent() as Node3D
	if o != self: if size == 0: size = o.scale.y
	if o != self: var w := 1 / sqrt(1 + sq); o.scale = Vector3(size * w, size * (1 + sq), size * w)

# the knights: the blow creeps up while the floor warns, and lands when the warning ends
func body(sp: float, stop: bool, up: float) -> void:
	var o := ap.get_parent() as Node3D; o.position.y = up; o.rotation.z = sin(T * 3) * .25 if lift > 0 else (sin(T * 40) * .05 if cracked > 0 else 0.0); ap.speed_scale = 0.0 if stop else 1.0; if stop: return
	if hop and ap.has_animation("slam"): # both arms up while it flies, down where it lands
		if ap.current_animation != "slam": ap.play("slam", .1)
		ap.speed_scale = 0; ap.seek(hit_at * (.15 + .85 * clampf(hop.t / hop.m, 0, 1)), true); return
	if state == "wind" and swing: var x: float = 1 - clampf(st / swing[1], 0, 1); if ap.current_animation != swing[0]: ap.play(swing[0], .12)
	if state == "wind" and swing: var x: float = 1 - clampf(st / swing[1], 0, 1); ap.speed_scale = swing[2] / swing[1] * (.35 + 2.6 * x * x * x)
	elif stun > 0 or flinch > 0 or cracked > 0:
		if ap.current_animation != "hit": ap.play("hit", .08, .6)
	elif ap.current_animation in ["", "idle", "walk", "run", "hit"]: var a := "idle" if sp < .35 else ("walk" if sp < 1.9 else "run"); if ap.current_animation != a: ap.play(a, .2, 1.0 if a == "idle" else clampf(sp / (1.2 if a == "walk" else 3.4), .6, 1.6))
func blow(a: String, at_t: float, t: float, f: Callable, rest: float) -> void: wind(t, f, rest); if ap: swing = [a, t, at_t]; ap.stop()
func knight(to: Vector3, d: float, _dt: float) -> void:
	if d < 2.4 and cd <= 0: cd = randf_range(1.6, 2.5); Fx.sound("growl", position, -6); cut_("atk0", .58, 1 + randi() % 3)
	elif d > 3.6 and d < 7 and cd <= 0 and randf() < .5: cd = randf_range(2.4, 3.4); var p: Vector3 = G.realm.fit(to + G.hero.vel * .4, r, hall); Fx.sound("growl", position, -4); circle(p, 95, .85, func(): pass); blow("atk2" if ap.has_animation("atk2") else "atk0", .16, .85, func(): Fx.sound("heavy", position), .8); G.later(.45, func(): if is_instance_valid(self) and not dead and not calm(): hop = {a = position, b = p, t = 0.0, m = .4, h = 130, f = func(): G.boom(p, 95, D.d * 1.1, Color(1, .6, .35), 0); G.realm.wave(p, Color(.5, .9, .85), .8)})
	else: go(to, D.sp * (1.35 if d > 5 else 1.0), .9 if d < 2.6 else 0.0)
func cut_(a: String, t: float, n: int) -> void:
	t = hold_back(t); var q := face; var claw_ := hit_at > .1; var len := 150.0 if not claw_ else (190.0 if k == "wickless" else 225.0); strip(q, len, 46, t); blow(a, hit_at, t, func():
		for i in 3 if claw_ else 1: Fx.slash(position, q, (2.5 if not claw_ else len * U * .8) - i * .42, 2.3, Color(1, .72, .45) if not claw_ else Color(.6, .95, .9), a == "atk1", .3 + i * .22)
		Fx.sound("swing", position); kick += q * 1.6; G.cut(position, q, len * U, 46 * U + .25, D.d, position)
		if n > 1: again("atk1" if a == "atk0" else "atk0", .4, n - 1), .8)
func again(a: String, t: float, n := 1) -> void: face = G.hero.flat(G.hero.position - position); cut_(a, t, n)
func halberd(to: Vector3, d: float, _dt: float) -> void:
	if d < 3.6 and cd <= 0:
		cd = randf_range(2.2, 3.2); Fx.sound("growl", position, -6)
		if d < 2.0 or randf() < .35: var t := hold_back(.8); circle(position, 178, t, func(): pass, Color(1, .23, .16)); warns.back().free = false; blow("atk2", .18, t, func(): Fx.slash(position, face, 3.0, 6.0, Color(1, .72, .45), false, .05, .34); Fx.sound("heavy", position); G.realm.wave(position, Color(.5, .9, .85), .8); G.thump(position, 178 * U + .2, D.d * 1.2), 1.1)
		else: var q := face; var t := hold_back(.62); strip(q, 260, 26, t); blow("atk0", .1, t, func(): Fx.thrust(position, q, 4.2, .4, Color(1, .72, .45)); Fx.sound("swing", position); kick += q * 2.4; G.cut(position, q, 260 * U, 26 * U + .25, D.d, position), .95)
	else: go(to, D.sp, 1.3 if d < 2.6 else 0.0)
# hangs in the air and throws three pale rays
func jelly(to: Vector3, d: float, _dt: float) -> void:
	if d < 6.5 and cd <= 0 and randf() < .45: cd = randf_range(2.4, 3.4); wind(.7, func(): Fx.sound("laser", position, -8, 1.3); var a0 := randf() * TAU; for i in 9: G.bolt(position + Vector3(0, 1.0, 0), Vector3.RIGHT.rotated(Vector3.UP, a0 + i * TAU / 9) * 4.6, D.d * .8, Color(.4, 1, .9), .24, 3.0, D.n), .6)
	elif d < 6.5 and cd <= 0:
		cd = randf_range(2.6, 4.0); var L := []; for a in [-.42, 0, .42]: var q := face.rotated(Vector3.UP, a); L.append(q); strip(q, 460, 13, .95); warns.back().n.set_instance_shader_parameter("col", Color(.35, 1, .9))
		wind(.95, func():
			Fx.sound("laser", position, -6); for q in L: Fx.beam(position + Vector3(0, .5, 0), position + q * 460 * U + Vector3(0, .5, 0), .2, Color(.4, 1, .9), .3); G.cut(position, q, 460 * U, 13 * U + .2, D.d, position), .7)
	elif d < 3.2: go(position * 2 - to, D.sp * 1.2, .5)
	else: go(to, D.sp, sin(T * .7 + ph) * 1.2)
func lampeater(to: Vector3, d: float, _dt: float) -> void:
	var L: Dictionary = {}; var b := d * .8; for l in G.realm.halls[hall].lamps: if l.on and l.p.distance_to(position) < b: b = l.p.distance_to(position); L = l
	if L and d > 3.4:
		go(L.p, D.sp); if b < 1.15: G.realm.set_lamp(L, false); Fx.text(L.p + Vector3(0, 2, 0), "Swallowed", Color(.6, .62, .75), 34); Fx.sound("growl", position)
		return
	if d > 3.6 and d < 8 and cd <= 0 and randf() < .4: cd = 2.6; wind(.5, func(): Fx.sound("shot", position); for a in [-.25, 0, .25]: G.bolt(position + Vector3(0, .9, 0) + face * .6, face.rotated(Vector3.UP, a) * 7, D.d * .7, Color(1, .75, .35), .26, 2.0, D.n), .7)
	elif d < 4.4 and cd <= 0: var a := face; var t := hold_back(.5); strip(a, 300, 24, t); cd = 2.5; Fx.sound("growl", position); wind(t, func(): dash(a, 660, .42, D.d), 1.0)
	else: go(to, D.sp * (.4 if d < 3 else 1.0), 1.3 if d < 3.6 else 0.0)
func wickless(to: Vector3, d: float, _dt: float) -> void:
	# it only walks in the dark: your light and the lamps hold it still, but not its arms
	frozen = G.lit(position) and d > 1.6
	if d < (2.6 if k == "wickless" else 3.1) and cd <= 0: frozen = false; cd = randf_range(2.0, 2.9); Fx.sound("growl", position); cut_("atk0", .6, 2 if k == "wickless" or d < 2 else 1) # one long arm after the other
	elif d < 8 and cd <= 0 and randf() < .5: cd = 3.4; frozen = false; blow("slam", hit_at, .55, func(): Fx.sound("heavy", position, -5); for i in 3: G.later(i * .28, func(): if is_instance_valid(self) and not dead: var q: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .3, .1, hall); circle(q, 60, .6, func(): G.boom(q, 60, D.d * .8, Color(.4, .85, .8), i); Fx.shards(q, 8, Color(.2, .4, .4), 6))), .8)
	elif frozen: vel *= .8
	else: go(to, D.sp * 1.3)

# it has no eyes. it jumps at the place where it heard you, and lands where you were
func listener(to: Vector3, d: float, _dt: float) -> void:
	if d < 2.3 and cd <= 0: cd = randf_range(1.5, 2.4); claw(2)
	elif d < 8 and cd <= 0 and hop.is_empty(): cd = randf_range(2.2, 3.4); Fx.sound("growl", position); pounce(2 if randf() < .4 else 1)
	else: go(to, D.sp, .8 if d < 3 else sin(T + ph) * .5)
func claw(n: int) -> void:
	var q: Vector3 = G.hero.flat(G.hero.position - position); face = q; var t := hold_back(.42); strip(q, 140, 40, t); blow("atk%d" % (n % 2), hit_at, t, func():
		Fx.slash(position, q, 2.3, 2.2, Color(1, .5, .4), n % 2 == 0, .4); Fx.sound("swing", position); kick += q * 2; G.cut(position, q, 140 * U, 40 * U + .2, D.d, position)
		if n > 1: claw(n - 1), .6)
func pounce(n: int) -> void:
	if dead or calm(): return
	var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .3, r, hall); circle(p, 85, .8, func(): pass); wind(.42, func(): hop = {a = position, b = p, t = 0.0, m = .38, h = 150, f = func(): G.boom(p, 85, D.d, Color(1, .5, .4), 0); state = "rest"; st = .7; if n > 1: G.later(.2, pounce.bind(n - 1))}, .1)
# an eye that keeps its distance and fills the air
func gazer(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 10:
		cd = randf_range(2.6, 3.8); var kind_ := randi() % 3; Fx.sound("tick", position); var up := Vector3(0, .5 if G.side else 1.0, 0); var ax := Vector3.BACK if G.side else Vector3.UP
		wind(.6, func():
			var dir: Vector3 = (G.hero.position + Vector3(0, 1, 0) - position - up); if not G.side: dir.y = 0
			dir.z = 0.0 if G.side else dir.z; dir = dir.normalized()
			match kind_:
				0: for a in [-.4, -.2, 0, .2, .4]: G.bolt(position + up, dir.rotated(ax, a) * 5.5, D.d, Color(1, .45, .3), .25, 4, D.n)
				1: for i in 12: G.later(i * .07, func(): if is_instance_valid(self) and not dead: G.bolt(position + up, dir.rotated(ax, i * .52) * 4.2, D.d, Color(1, .55, .3), .22, 4, D.n))
				2: for i in 4: G.later(i * .16, func(): if is_instance_valid(self) and not dead: G.bolt(position + up, (G.hero.position + Vector3(0, 1.0, 0) - position - up).normalized() * 8, D.d, Color(1, .35, .25), .2, 3, D.n))
			Fx.sound("shot", position, -4), .9)
	elif d < 4: go(position * 2 - to, D.sp * 1.3, .6)
	else: go(to + (Vector3(0, 2.6, 0) if G.side else Vector3.ZERO), D.sp, sin(T * .6 + ph) * 1.3)
# runs straight. if it meets the wall it has to shake its head
func goat(to: Vector3, d: float, _dt: float) -> void:
	if d < 2.0 and cd <= 0: cd = 1.8; circle(position, 130, .6, func(): pass); warns.back().free = false; wind(.6, func(): Fx.sound("bell", position, -6, 1.4); G.shout(position, 6.0, 4.5, D.d * .7), .8)
	elif d < 10 and cd <= 0: cd = randf_range(2.8, 3.8); var a: Vector3 = G.hero.flat(to + G.hero.vel * .25 - position); face = a; strip(a, 620, 34, .75); Fx.sound("growl", position, 0, .7); wind(.75, func(): dash(a, 900, .68, D.d), 1.1)
	else: go(to, D.sp, 1.2 if d < 4 else 0.0)
# keeps time: every beat a ring runs out. step through it
func metronome(_to: Vector3, d: float, _dt: float) -> void:
	vel = Vector3.ZERO; if cd <= 0: cd = 2.1; if d < 13: wind(.35, func(): Fx.sound("tick", position, 4, .6); G.shout(position, 5.5, 9.0, D.d), .1)

# small fry: runs at you from the side, jumps, dies fast. there are always more
func mite(to: Vector3, d: float, _dt: float) -> void:
	if d < 3.2 and cd <= 0: cd = randf_range(1.4, 2.6); var a: Vector3 = G.hero.flat(to + G.hero.vel * .2 - position); face = a; wind(.34, func(): Fx.sound("growl", position, -14, 1.8); dash(a, 640, .36, D.d), .5)
	else: go(to, D.sp, .9 * sin(T * 1.3 + ph) if d > 2.5 else 1.3)
# flutters round you and lets burning dust fall
func starmoth(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 10 and randf() < .5: cd = randf_range(2.4, 3.4); var a: Vector3 = G.hero.flat(to + G.hero.vel * .2 - position); face = a; strip(a, 520, 24, .6); wind(.6, func(): dash(a, 880, .55, D.d), .6)
	elif cd <= 0 and d < 10: cd = randf_range(2.4, 3.6); wind(.45, func(): Fx.sound("shot", position, -6, 1.3); for i in 5: G.bolt(position + Vector3(0, .9, 0), face.rotated(Vector3.UP, (i - 2) * .36) * (5.0 + absf(i - 2)), D.d * .8, D.c, .22, 3.0, D.n), .5)
	else: go(to, D.sp, 1.5 if d < 5 else .5 * sin(T + ph))
# an eye that pulls the room towards itself, then shuts
func pull(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 11:
		cd = randf_range(4.2, 5.4); circle(position, 210, 1.7, func(): pass, D.c); warns.back().free = false; Fx.sound("power", position, -5, .6)
		for i in 16: G.later(i * .1, func(): if is_instance_valid(self) and not dead and not calm(): G.drag(position, 1.15, 12); Fx.sparks(position + Vector3(randf_range(-3, 3), 1, randf_range(-3, 3)), 2, D.c, 2, .14))
		wind(1.7, func(): G.boom(position, 215, D.d * 1.6, D.c, 0); G.shake(.3); G.realm.wave(position, D.c, 1.4), 1.3)
	elif d < 4: go(position * 2 - to, D.sp * 1.2, .5)
	else: go(to, D.sp, sin(T * .6 + ph))
# pounces low and quick, and never stands still
func stray(to: Vector3, d: float, _dt: float) -> void:
	if d < 5 and cd <= 0 and hop.is_empty(): cd = randf_range(1.6, 2.8); var p: Vector3 = G.realm.fit(to + G.hero.vel * .25, r, hall); face = G.hero.flat(p - position); wind(.3, func(): Fx.sound("growl", position, -10, 1.9); hop = {a = position, b = p, t = 0.0, m = .3, h = 70, f = func(): Fx.slash(position, face, 1.3, 2.4, Color(1, .8, .6)); G.thump(position, .95, D.d)}, .3)
	else: go(to, D.sp, 1.35 if d < 3.4 else .7 * sin(T * 1.7 + ph))
# waits, low, for the clock. With every stroke it leaps, twice
var leapt := -1
func panther(to: Vector3, d: float, _dt: float) -> void:
	var R: Clock = G.realm as Clock; if not R: stray(to, d, _dt); return
	if R.runs and leapt != R.strokes and d < 13 and hop.is_empty(): leapt = R.strokes; cd = 1.5; bound(2)
	elif d < 2.2 and cd <= 0: cd = randf_range(1.8, 2.6); claw(1)
	else: go(to, D.sp * (1.0 if d > 6 else .55), 1.4 if d < 5.5 else .5 * sin(T + ph))
func bound(n: int) -> void:
	if dead or calm(): return
	var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .35, r, hall); face = G.hero.flat(p - position); circle(p, 78, .62, func(): pass); wind(.28, func(): Fx.sound("growl", position, -6, 1.2); hop = {a = position, b = p, t = 0.0, m = .34, h = 110, f = func(): Fx.slash(position, face, 1.8, 2.8, D.c); G.boom(p, 78, D.d, D.c, 1); state = "rest"; st = .3; if n > 1: G.later(.1, bound.bind(n - 1))}, .1)
# ants keep to their file: where the first one runs, two more follow
func file(to: Vector3, d: float, _dt: float) -> void:
	if d < 2.0 and cd <= 0: cd = randf_range(1.8, 2.6); claw(1)
	elif d < 9 and cd <= 0: var n := 0; charge(); for f in G.foes: if f != self and n < 2 and f.k == k and f.live() and f.state == "go" and not f.calm() and f.position.distance_to(position) < 8: n += 1; f.cd = 3; G.later(n * .38, f.charge)
	else: go(to, D.sp * (.5 if d < 5 else 1.0), .9 * sin(T * .7 + ph) if d < 7 else 0.0)
func charge() -> void:
	if not live() or calm() or state == "wind": return
	cd = randf_range(3.0, 4.2); var a: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .25 - position); face = a; strip(a, 520, 26, .6); wind(.6, func(): dash(a, 860, .55, D.d); Fx.sparks(position + Vector3(0, .2, 0), 8, D.c, 4, .14), .7)
# hangs over you, comes down with its sting first, and is stuck in the floor
func stab(to: Vector3, d: float, _dt: float) -> void:
	if base < D.fly: base = minf(D.fly, base + _dt * 2.4); y = base
	if cd <= 0 and d < 9: cd = randf_range(3.2, 4.4); var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .3, r, hall); face = G.hero.flat(p - position); circle(p, 74, .72, func(): pass); wind(.45, func(): Fx.sound("dash", position, -4, 1.5); hop = {a = position, b = p, t = 0.0, m = .27, h = 110, f = func(): G.boom(p, 74, D.d, D.c, 1); base = 0.0; y = 0.0; cracked = 1.4; Fx.text(p + Vector3(0, 1.7, 0), "Stuck", D.c, 36); Fx.scorch(p, .7, D.c)}, .1)
	elif d < 4: go(position * 2 - to, D.sp, 1.3)
	else: go(to, D.sp, 1.3 * sin(T * .8 + ph))
# throws a thread along the floor. It pulls you in, and then the legs come down
func weaver(to: Vector3, d: float, _dt: float) -> void:
	if d < 3.4 and cd <= 0: cd = 3.0; circle(position, 185, .8, func(): pass); warns.back().free = false; wind(.8, func(): G.boom(position, 185, D.d * 1.2, D.c, 1); G.shake(.3); G.realm.wave(position, D.c, 1.2), .9)
	elif d < 12 and cd <= 0: cd = randf_range(3.4, 4.6); var a: Vector3 = G.hero.flat(to + G.hero.vel * .3 - position); face = a; strip(a, 780, 22, .75); wind(.75, func(): Fx.sound("needle", position, 2, .7); Fx.beam(position + Vector3(0, .9, 0), position + a * 12.5 + Vector3(0, .4, 0), .09, Color(1, .3, .2), .45); G.each(func(): if G.on_strip(position, a, 12.5, 22 * U + .35): G.hero.hurt(D.d * .5, position); if G.hero.dash_t <= 0: G.hero.kick += G.hero.flat(position - G.hero.position) * (G.hero.position.distance_to(position) * 3.1); cd = .15), .35)
	else: go(to, D.sp, .6 * sin(T * .5 + ph) if d < 7 else 0.0)
# hangs its shots in the air: a fan, a ring, or a row across your way
func owlet(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 13:
		cd = randf_range(2.6, 3.6); var how := randi() % 3; Fx.sound("tick", position, 0, .8); var up := Vector3(0, 1.15, 0); wind(.55, func():
			var a: Vector3 = G.hero.flat(G.hero.position - position); Fx.sound("shot", position, -4, 1.2)
			for i in [5, 8, 6][how]:
				var v: Vector3 = a.rotated(Vector3.UP, (i - 2) * .3) * 7.0 if how == 0 else (a.rotated(Vector3.UP, i * TAU / 8) * 5.0 if how == 1 else a * (3.0 + i * 1.6))
				G.bolt(position + up, v, D.d, Color(.35, .75, 1) if i % 2 else Color(1, .5, .14), .25, 20.0, D.n), .6)
	elif d < 5: go(position * 2 - to, D.sp * 1.2, .6)
	else: go(to, D.sp, sin(T * .7 + ph) * 1.3)
# stabs from far, over its own head, and is gone to the side
func folded(to: Vector3, d: float, _dt: float) -> void:
	if d < 4.6 and cd <= 0: cd = randf_range(1.9, 3.0); var a: Vector3 = G.hero.flat(to + G.hero.vel * .15 - position); face = a; strip(a, 270, 22, .48); wind(.48, func(): Fx.thrust(position, a, 4.3, .3, D.c); Fx.sound("swing", position, -2, 1.5); G.cut(position, a, 270 * U, 22 * U + .22, D.d, position); kick += a.cross(Vector3.UP) * (7.0 if randf() < .5 else -7.0), .55)
	else: go(to, D.sp, 1.4 * signf(sin(ph * 9)) if d < 5 else .5 * sin(T + ph))
# a book that bites. It jumps, falls open, and its pages fly
func maw(to: Vector3, d: float, _dt: float) -> void:
	if d < 3.0 and cd <= 0: cd = randf_range(2.2, 3.0); bite(3)
	elif d < 9 and cd <= 0 and hop.is_empty():
		cd = randf_range(3.0, 4.2); var p: Vector3 = G.realm.fit(to + G.hero.vel * .35, r, hall); face = G.hero.flat(p - position); Fx.sound("growl", position, 0, .7); circle(p, 118, .9, func(): pass); wind(.48, func(): hop = {a = position, b = p, t = 0.0, m = .42, h = 170, f = func():
			G.boom(p, 118, D.d * 1.1, D.c, 1); G.shake(.3); G.realm.wave(p, D.c, 1.0); state = "rest"; st = 1.0; var a0 := randf() * TAU; for i in 8: G.bolt(p + Vector3(0, .9, 0), Vector3.RIGHT.rotated(Vector3.UP, a0 + i * TAU / 8) * 6.5, D.d * .6, D.c, .24, 1.6, D.n)}, .1)
	else: go(to, D.sp, .3 * sin(T * .6 + ph))
func bite(n: int) -> void:
	if dead or calm(): return
	var a: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .2 - position); face = a; strip(a, 190, 46, .46); wind(.46, func(): Fx.sound("slam", position, -8, 1.6); Fx.slash(position, a, 2.7, 2.4, D.c, n % 2 == 0, .5); dash(a, 520, .2, D.d); G.cut(position, a, 190 * U, 46 * U + .2, D.d, position); if n > 1: G.later(.1, bite.bind(n - 1)), .5)
# hangs back and lets burning quills fall. Where one lands, the floor burns
func censor(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 12:
		cd = randf_range(3.0, 4.2); Fx.sound("needle", position, -2, .8); wind(.55, func():
			if G.realm is Library: G.realm.spill(position, 1.1, 8.0)
			for i in 4: G.later(i * .14, func(): if is_instance_valid(self) and not dead and not calm(): quill(G.realm.fit(G.hero.position + G.hero.vel * .4 + G.hero.flat(G.hero.position - position).cross(Vector3.UP) * (i - 1.5) * 2.1, .2, hall))), .9)
	elif d < 5: go(position * 2 - to, D.sp * 1.2, .6)
	else: go(to, D.sp, sin(T * .6 + ph) * 1.2)
func quill(p: Vector3) -> void:
	var a := position + Vector3(0, tall * .7, 0); var n := MeshInstance3D.new(); n.mesh = Library.quill_(); n.material_override = Decor.glow_mat(Color(1, .55, .18), 1.6); G.add_child(n); var by: String = D.n; var dm: float = D.d; var col: Color = D.c; Fx.sound("shot", a, -8, 1.4)
	var w := Fx.warn(p, Vector3.ZERO, 0, .85, col); var t := n.create_tween(); t.tween_method(func(q: float): var x := a.lerp(p, q) + Vector3(0, sin(q * PI) * 1.8, 0); if x.distance_to(n.position) > .01: n.look_at_from_position(x, x * 2 - n.position); w.set_instance_shader_parameter("p", q); if randf() < .5: Fx.sparks(x, 1, col, 1.2, .14), 0.0, 1.0, .85).set_ease(Tween.EASE_IN).set_trans(Tween.TRANS_QUAD)
	t.tween_callback(func(): n.queue_free(); w.queue_free(); G.by = by; G.boom(p, 56, dm, col, 1); if G.realm is Library: G.realm.ignite(p, .9))
# a wolf made of pen strokes. Runs straight across you, and across your line, twice
func scribble(to: Vector3, d: float, _dt: float) -> void:
	if d < 8 and cd <= 0: cd = randf_range(2.6, 3.8); across(2)
	else: go(to, D.sp * (.62 if d < 5 else 1.0), 1.35 * signf(sin(ph * 9)) if d < 6 else .4 * sin(T + ph))
func across(n: int) -> void:
	if dead or calm(): return
	var a: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .25 - position); face = a; strip(a, 480, 24, .5); Fx.sound("growl", position, -8, 1.3); wind(.5, func(): dash(a, 920, .5, D.d); if n > 1: G.later(.62, across.bind(n - 1)), .35)
# a lump of ink. Jumps, lands flat, and a wave runs out of it
func bigblot(to: Vector3, d: float, _dt: float) -> void:
	if d < 8.5 and cd <= 0 and hop.is_empty(): cd = randf_range(3.0, 4.2); var p: Vector3 = G.realm.fit(to + G.hero.vel * .3, r, hall); face = G.hero.flat(p - position); circle(p, 125, .95, func(): pass); wind(.5, func(): hop = {a = position, b = p, t = 0.0, m = .45, h = 190, f = func(): G.boom(p, 125, D.d * 1.1, D.c, 1); G.shout(p, 4.2, 6.0, D.d * .5, Color(.1, .09, .12)); Fx.scorch(p, 1.9, D.c, 7.0); Fx.shards(p, 16, D.c, 6); G.shake(.3); state = "rest"; st = .9}, .1)
	else: go(to, D.sp, .3 * sin(T * .6 + ph))
# folded out of the paper it stands on. Comes down along a line, and drops darts when you are far
func dive_(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 6.5: cd = randf_range(2.6, 3.6); var a: Vector3 = G.hero.flat(to + G.hero.vel * .2 - position); face = a; strip(a, 560, 22, .58); wind(.58, func(): dash(a, 950, .55, D.d); Fx.sound("dash", position, -4, 1.4), .6)
	elif cd <= 0 and d < 12: cd = randf_range(2.6, 3.8); wind(.5, func(): Fx.sound("needle", position, -4, 1.3); for i in 3: G.bolt(position + Vector3(0, 1.0, 0), face.rotated(Vector3.UP, (i - 1) * .22) * 8.5, D.d * .8, Color(1, .3, .2), .22, 2.4, D.n), .6)
	elif d < 4: go(position * 2 - to, D.sp * 1.2, .7)
	else: go(to, D.sp, 1.1 * sin(T * .7 + ph))
# puts its needle down and draws. Whoever is inside when the circle closes has bad luck. The way you do it
func compass(to: Vector3, d: float, _dt: float) -> void:
	if d < 5.2 and cd <= 0: cd = randf_range(3.2, 4.4); var c := position; circle(c, 255, 1.25, func(): pass); warns.back().free = false; Fx.sound("needle", c, 0, .7); wind(1.25, func(): pass, 1.2); for i in 20: G.later(i * .062, spin_.bind(c, i))
	else: go(to, D.sp, .5 * sin(T * .5 + ph))
func spin_(c: Vector3, i: int) -> void:
	if dead or calm() or state != "wind": return
	var a := TAU * i / 19 + .4; var v := Vector3(cos(a), 0, sin(a)); face = v; Fx.sparks(c + v * 255 * U + Vector3(0, .1, 0), 3, D.c, 2, .13, Vector3.UP, 2)
	if i == 19: G.boom(c, 255, D.d * 1.2, D.c, 1); G.shout(c, 6.0, 9.0, D.d * .6, D.c); Fx.sound("bell", c, 0, 1.3); G.realm.wave(c, D.c, 1.0)
# goes round you on her toes, and then comes through you, turning
func dancer(to: Vector3, d: float, _dt: float) -> void:
	if d < 7 and cd <= 0: cd = randf_range(2.8, 3.8); turn_(2 if G.depth() > 1 else 1)
	else: go(to, D.sp * (.7 if d < 6 else 1.0), 1.45 * signf(sin(ph * 9)) if d < 5.5 else .3 * sin(T + ph))
func turn_(n: int) -> void:
	if dead or calm(): return
	var a: Vector3 = G.hero.flat(G.hero.position + G.hero.vel * .25 - position); face = a; strip(a, 430, 40, .55); Fx.sound("needle", position, -6, 1.7); wind(.55, func(): dash(a, 820, .52, D.d); Fx.sound("swing", position, -2, 1.4); for i in 6: G.later(i * .085, func(): if live() and not calm(): face = face.rotated(Vector3.UP, 1.9); Fx.slash(position, face, 1.5, 3.0, D.c, false, .1, .2)); if n > 1: G.later(.7, turn_.bind(n - 1)), .5)
# keeps its distance and throws roses. the thorns break on the glass
func critic(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 12:
		cd = randf_range(2.8, 3.8); face = G.hero.flat(to - position); wind(.6, func(): Fx.sound("bow", position, -4, .8); for i in 2 if big else 1: var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .5, .2, hall); rose_(p), .8)
	elif d < 5: go(position * 2 - to, D.sp * 1.2, .6)
	else: go(to, D.sp, 1.2 * sin(T * .7 + ph))
func rose_(p: Vector3) -> void:
	circle(p, 92, .8, func(): G.boom(p, 92, D.d, D.c, 1); Fx.shards(p, 12, D.c, 5); for i in 6: G.bolt(p + Vector3(0, .8, 0), Vector3.RIGHT.rotated(Vector3.UP, i * TAU / 6 + ph) * 5.5, D.d * .6, D.c, .2, 1.5, D.n))
	var b := Fx.show_mesh(Fx.ball, Fx.orb_m, Transform3D(Basis().scaled(Vector3.ONE * .3), position + Vector3(0, 1.4, 0)), .8, D.c); var a := position + Vector3(0, 1.4, 0); b.create_tween().tween_method(func(x: float): b.position = a.lerp(p, x) + Vector3(0, sin(x * PI) * 3.0, 0), 0.0, 1.0, .78)
# as long as it hangs it feels little. dash through it, and the strings are cut
func marionette(to: Vector3, d: float, _dt: float) -> void:
	G.teach("strings", "It hangs on strings", "Dash through the puppet to cut it loose.")
	if d < 3.6 and cd <= 0: cd = randf_range(2.8, 3.8); circle(position, 200, .95, func(): pass); warns.back().free = false; Fx.sound("growl", position, -4, .8); wind(.95, func(): G.boom(position, 200, D.d * 1.2, D.c, 1); G.shake(.4); G.realm.wave(position, D.c, 1.4); G.shout(position, 5.0, 6.5, D.d * .5, D.c), 1.0)
	elif d < 9 and cd <= 0: cd = randf_range(3.2, 4.2); var p: Vector3 = G.realm.fit(to + G.hero.vel * .3, r, hall); circle(p, 130, 1.0, func(): pass); wind(.45, func(): hop = {a = position, b = p, t = 0.0, m = .55, h = 260, f = func(): G.boom(p, 130, D.d * 1.1, D.c, 1); G.shake(.4); state = "rest"; st = .9}, .1) # pulled up, and let fall
	else: go(to, D.sp, .3 * sin(T * .6 + ph))
# spits fire in an arc. where it lands, the floor burns for a while
func nest(_to: Vector3, _d: float, _dt: float) -> void: vel = Vector3.ZERO # it only stands there, and others crawl out of it (task.gd)
var sum := 0.0; var quiet := 9.0; var from_t := 0.0; var board: Label3D # the straw knight counts what you do
func straw(_to: Vector3, _d: float, dt: float) -> void: vel = Vector3.ZERO
func tally(d: float) -> void:
	hp = 1e7; if quiet > 2.5: sum = 0; from_t = T
	quiet = 0; sum += d; board.text = "%d a second" % (sum / maxf(1, T - from_t)); board.modulate = Color(1, .85, .5)
func ant(to: Vector3, d: float, _dt: float) -> void:
	if cd <= 0 and d < 2.2: cd = randf_range(1.6, 2.4); var a := face; strip(a, 150, 36, .42); wind(.42, func(): Fx.slash(position, a, 2.0, 2.0, D.c); Fx.sound("swing", position); G.cut(position, a, 150 * U, 36 * U + .2, D.d, position), .5)
	elif cd <= 0 and d < 11: cd = randf_range(2.8, 4.2); wind(.5, spit.bind(1), .5)
	else: go(to, D.sp * (.5 if d < 5 else 1.0), 1.2 * sin(T * .8 + ph) if d < 6 else 0.0)
func spit(n: int) -> void: Fx.sound("shot", position, -4, .8); for i in n: var p: Vector3 = G.realm.fit(G.hero.position + G.hero.vel * .5 + (Vector3(randf_range(-3, 3), 0, randf_range(-3, 3)) if i else Vector3.ZERO), .2, hall); lob(position + Vector3(0, tall * .7, 0), p, .8 + i * .07, D.d)
func lob(a: Vector3, p: Vector3, t: float, dm: float) -> void: # a burning lump on its way
	var n := Node3D.new(); n.add_child(Fx.flame(1.3)); G.add_child(n); var w := n.create_tween(); w.tween_method(func(q: float): n.position = a.lerp(p, q) + Vector3(0, sin(q * PI) * 3.4, 0), 0.0, 1.0, t); w.tween_callback(n.queue_free); var col: Color = D.c; var by: String = D.n
	var x := Fx.warn(p, Vector3.ZERO, 0, 1.05, col); x.create_tween().tween_method(func(v): x.set_instance_shader_parameter("p", v), 0.0, 1.0, t); G.later(t, func(): x.queue_free(); G.by = by; G.boom(p, 66, dm, col, 1); G.lava(p, 3.0, dm * .5, by))

# The Snuffer is not after you. It is after the light.
func snuffer(to: Vector3, d: float, _dt: float) -> void:
	if not low and hp < mhp * .66: low = true; G.realm.wave(position, Color(.45, .85, .85), 2); for i in 3: G.spawn("jelly", hall)
	if d > 12: leap(2); return # it does not let you get out of sight
	go(to, D.sp, .5); if cd > 0: return
	if moves.is_empty(): moves = ["hat", "drip", "walls", "hat", "inhale"]
	var m: String = moves.pop_front(); moves.append(m); var n := 4 if low else 3
	match m:
		"hat": cd = n * 1.15 + 1.1; leap(n)
		"drip": cd = 2.8; wind(.45, drip, .9)
		"walls": cd = n * 1.0 + 2; wind(.6, func(): for i in n: G.later(i * 1.05, func(): if not dead: G.wall(hall, i % 2 == 1)), 1.4)
		"inhale": cd = 5.4; inhale()
func drip() -> void: # wax falls in curling arms
	for i in 8:
		for j in range(1, 5):
			var a := ph + i * TAU / 8 + j * .25; var p := position + Vector3(cos(a), 0, sin(a)) * j * 130 * U
			if G.realm.fit(p, .1, hall).distance_to(p) < .6: G.later(j * .22, drop.bind(p, i))
func drop(p: Vector3, i: int) -> void: if not dead: circle(p, 52, .7, func(): G.boom(p, 52, D.d * .85, Color(1, .62, .3), i))
func leap(n: int) -> void:
	if dead: return
	var on: Array = G.realm.halls[hall].lamps.filter(func(l): return l.on and l.p.distance_to(G.hero.position) < 10); var L: Dictionary = on.pick_random() if n == 1 and on else {}
	var p: Vector3 = L.p + Vector3(0, 0, .4) if L else G.realm.fit(G.hero.position + G.hero.vel * .35, .4, hall); circle(p, 130, .95, func(): pass); wind(.5, jump.bind(p, n), .1)
func jump(p: Vector3, n: int) -> void: hop = {a = position, b = p, t = 0.0, m = .44, h = 380, f = land.bind(p, n)}; Fx.sound("dash", position)
func land(p: Vector3, n: int) -> void:
	G.boom(p, 135, D.d * 1.25, Color(.45, .8, .85), 0); G.shake(.6); G.realm.wave(p, Color(.4, .8, .8), 1.8); state = "rest"; st = 1.3 if n <= 1 else .35
	for l in G.realm.halls[hall].lamps: if l.p.distance_to(p) < 2.2: G.realm.set_lamp(l, false)
	if n > 1: G.later(.15, leap.bind(n - 1))
func inhale() -> void:
	# it draws in the light. Only one or two lamps stay: stand beside one
	var L: Array = G.realm.halls[hall].lamps.duplicate(); L.shuffle(); for i in L.size(): G.realm.set_lamp(L[i], i < (1 if low else 2)); L[i].lock = 3.4
	G.hud.toast("It draws in the light", "Stand beside a burning lamp."); Fx.sound("power", position); G.pull_t = 3.0; wind(3.0, gulp.bind(L), 1.6)
func gulp(L: Array) -> void:
	Fx.ring(position, 16, Color(.45, .85, .85), .6); Fx.sound("bell", position); G.shake(.7); G.realm.wave(position, Color(.4, .8, .8), 2.5)
	G.each(func(): if not L.any(func(l): return l.on and l.p.distance_to(G.hero.position) < 2.7): G.hero.inv = 0; G.hero.hurt(D.d * 2.2, position))
	G.later(.8, func(): for l in L: G.realm.set_lamp(l, true))

# over the edge. The strong ones climb out again, but not for free
func drop_in(q: Dictionary) -> void:
	kick = Vector3.ZERO; lunge = {}; drop_warns(); Fx.text(position + Vector3(0, 2, 0), "Down it goes", Color(1, .8, .5), 38); Fx.sound("fell", position, -2, .7); G.hero.stir(8); G.fallen += 1; G.burst_open(position)
	if affix or k == "thief": var o: Vector3 = (position - q.c); o.y = 0; o = o.normalized() if o.length() > .05 else Vector3.RIGHT; hop = {a = q.c, b = G.realm.fit(q.c + o * (q.r + 1.4), r, hall), t = 0.0, m = .7, h = 170, f = func(): G.hit(self, mhp * .35, {po = 6, kn = 0, dot = 1})}; position = q.c; return
	falling = .0001; position = position.lerp(q.c, .5)
var falling := 0.0
func die() -> void:
	dead = true; if burn_t > 0: mesh.material_override.set_shader_parameter("burn", Color(1, .42, .1)); G.later(.45, func(): if is_instance_valid(blaze): blaze.queue_free()) # it dies as embers
	drop_warns(true); if "Volatile" in affix: var p1 := position; var w1 := Fx.warn(p1, Vector3.ZERO, 0, 2.4, Color(1, .4, .2)); G.later(.7, func(): w1.queue_free(); G.boom(p1, 150, 18, Color(1, .5, .2), 0))
	if "Many" in affix: for i in 2: G.later(.3 + i * .1, G.spawn.bind(k, hall, position + Vector3(i - .5, 0, 0)))
	if D.has("burst"): var p2 := position; var dm: float = D.d; var by: String = D.n; G.later(.35, func(): G.by = by; G.boom(p2, 85, dm, Color(1, .5, .15), 1))
	if G.realm is Library: if D.has("wet"): G.realm.spill(position, 2.3 if k == "inkpot" else 1.7); Fx.shards(position + Vector3(0, .6, 0), 12, Library.INK, 5)
	if G.realm is Library and D.has("paper") and burn_t > 0: G.realm.ignite(position, 1.2)
	if D.has("split"): for i in 3: G.later(.12 + i * .06, G.spawn.bind(D.split, hall, position + Vector3(1.2, 0, 0).rotated(Vector3.UP, i * TAU / 3)))
	if D.has("hot"): G.lava(position, 2.5, 6, D.n)
	drop_arm(); var way_: Vector3 = G.hero.flat(position - G.hero.position); Wreck.burst(position, "clock" if G.realm is Clock else "stone", 14 if big else (2 if D.has("weak") else 5), way_)
	var h: float = D.h * U; Fx.scorch(position, .7 + r * 1.3, D.c); Fx.shards(position + Vector3(0, h * .5, 0), 90 if big else (8 if D.has("weak") else 20), D.c, 9 if big else 6.5, 1.6 if big else 1.0); Fx.sparks(position + Vector3(0, h * .5, 0), 60 if big else 16, Color(1, .6, .25), 7, .16); Fx.light(position + Vector3(0, 1, 0), Color(1, .7, .4), 6, 7, .35); Fx.sound("fell", position, -4 if D.has("weak") else 0); Fx.sound("shatter", position, -8); G.realm.wave(position, Color(1, .62, .3), 2.5 if big else .7)
	# it falls apart along a glowing cut
	if k == "step": for q in mesh.get_children(): q.free() # the leg goes up into the dark
	var a := randf_range(-.6, .6); var hold := mesh.get_parent() as Node3D; for s in [1.0, -1.0]:
		var c := hold.duplicate() as Node3D; G.add_child(c); c.global_transform = hold.global_transform; var m: MeshInstance3D = Hero.all_meshes(c)[0]; m.material_override = mesh.material_override
		m.set_instance_shader_parameter("gait", Vector4(ph, g, bend, twist)); m.set_instance_shader_parameter("reach", Vector4(arms, T * 14, 0, strike)); m.set_instance_shader_parameter("cut", Vector4(sin(a), cos(a), s, 1)); var side: Vector3 = global_basis.x * sin(a) * s + Vector3(0, .5 if s > 0 else -.1, 0) + (G.hero.face * (.7 + minf(2.4, kick.length() * .25))); var t := c.create_tween().set_parallel(); t.tween_property(c, "global_position", c.global_position + side * h * .5, .6).set_ease(Tween.EASE_OUT).set_trans(Tween.TRANS_QUAD); t.tween_property(c, "rotation:x", c.rotation.x + s * .7, .6); t.tween_method(func(v): m.set_instance_shader_parameter("gone", v), 0.0, 1.0, .6).set_delay(.12); t.chain().tween_callback(c.queue_free)
	queue_free()
func drop_arm() -> void: # what it held falls out of its hand, and lies there a while
	if not D.has("arm") or not Wreck.on(): return
	for h in find_children("*", "BoneAttachment3D", true, false): for m in Hero.all_meshes(h):
		var x: Transform3D = m.global_transform; var k := x.basis.get_scale().x; var A: AABB = m.mesh.get_aabb(); var b := Wreck.body(null, null, Transform3D(x.basis.orthonormalized(), x * A.get_center()), G.hero.face * 3 + Vector3(randf_range(-1, 1), 5, randf_range(-1, 1)), Wreck.box((A.size * k).max(Vector3.ONE * .06)), 1.0, 12.0)
		var i := MeshInstance3D.new(); i.mesh = m.mesh; i.material_override = m.material_override; i.scale = Vector3.ONE * k; i.position = -A.get_center() * k; b.add_child(i); return
