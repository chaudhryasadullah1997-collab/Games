class_name SideRealm extends Realm
# A pane without depth: seen from the side, one square is one metre. The map is drawn in letters.
# # stone  = plank you can jump through  ~ plank that gives way  ^ thorns  t thorns that come and go  * glass  c candle  H a light to hook on to  [ ] a fight in between  C chest  S here you begin
const MAPS := {page = [["", "", "", "                      *", "            *   *    ===", "      c    ===  ===         ", "   S                      c ", "############################", "############################", "############################", "############################"],
	["", "", "      *         *           ", "                            ", "     ==    *   ==       *   ", "          ===        ===    ", "                            ", "###    #       #   #     ###", "###    #       #   #     ###", "###^^^^#^^^^^^^#^^^#^^^^^###", "############################"],
	["", "", "", "[        ======        ]", "                        ", "    ====        ====    ", "                        ", "########################", "########################", "########################", "########################"],
	["         ##  *         *         ", "         ##                  C   ", "     ##  ##~~~  ~~~  ~~~  #######", "     ##  ##               #######", "     ##  ##               #######", "     ##                   #######", "     ##                   #######", "     ##        c          #######", "           ##########     #######", "################################ ", "################################ ", "################################ "],
	["                  ", "                  ", "##                ", "####              ", "######   *        ", "########          ", "########          ", "########^^        ", "############      ", "############# c   ", "##################", "##################", "##################", "##################"],
	["", "", "[                        ]", "     ===         ===      ", "                          ", "           ====           ", "                          ", "##########################", "##########################", "##########################", "##########################"],
	["", "", "               ########               ", "         *     ########     *         ", "               ########               ", "                                      ", "  c    tt  tt     *     tt  tt   c    ", "######################################", "######################################", "######################################", "######################################"],
	["", "", "      *      *      *       ", "                            ", "     ~~~    ===    ~~~      ", "                            ", "  c                       c ", "####      ##    ##      ####", "####      ##    ##      ####", "####^^^^^^##^^^^##^^^^^^####", "############################"],
	["", "", "[     ===            ===     ]", "                              ", "             ====             ", "                              ", "                              ", "##############################", "##############################", "##############################", "##############################"],
	["", "", "        *        *        *       ", "                                  ", "      ====     ====     ====      ", "                                  ", "  c        tt       tt        c   ", "##################################", "##################################", "##################################", "##################################"],
	["", "", "      *         *           ", "                            ", "     ==    *   ==       *   ", "          ===        ===    ", "                            ", "###    #       #   #     ###", "###    #       #   #     ###", "###^^^^#^^^^^^^#^^^#^^^^^###", "############################"],
	["", "", "[                              ]", "    =====              =====    ", "                                ", "              ====              ", "                                ", "################################", "################################", "################################", "################################"],
	["              *              ", "            ====             ", "                       *     ", "       ====        ====      ", "                             ", "  ===         ===         c  ", "                             ", "#####   t           t   #####", "#####^^###^^^###^^^###^^#####", "#############################", "#############################"],
	["", "", "        *    *       ", "                     ", "       ~~~  ~~~      ", "                     ", "                   c ", "####             ####", "####             ####", "####^^^^^^^^^^^^^####", "#####################"],
	["", "", "[                          ]", "                            ", "    ===              ===    ", "                            ", "                            ", "############################", "############################", "############################", "############################"]],
	fall = [["", "", "            H        H       ", "                             ", "                  *       *  ", "    c                        ", "  S                          ", "#######                  ####", "#######                  ####", "  ###                      ##", "                             ", "", ""],
	["", "       H       H       H      ", "", "", "           *       *       *  ", "", " c                            ", "##                          ##", "##                          ##", "#                            #", "", "", ""],
	["", "", "[      H       H       H      ]", "                               ", "                               ", "           ===     ===         ", "                               ", "####                        ###", "####                        ###", " ##                          ##", "", "", ""],
	["           H       H          C  ", "                             ====", "     H     *                     ", "                 *       H       ", "                                 ", "                                 ", "  c                              ", "###                              ", "###                              ", "##              ~~~           ###", "                              ###", "                               ##", "", ""],
	["", "      H        H        H      ", "                               ", "          *         *          ", "                               ", "                               ", "  c             tt             ", "###           ######        ###", "###            ####         ###", " ##                          ##", "", "", ""],
	["", "[     H       H       H       H   ]", "                                   ", "                                   ", "          ===             ===      ", "                                   ", "                                   ", "###               ===           ###", "###                             ###", "##                               ##", "", "", ""],
	["", "       H      H       H      H      ", "                                    ", "                                    ", "          *       *       *         ", "                                    ", "  c                                 ", "###              ===             ###", "###                              ###", "##                                ##", "", "", ""],
	["", "        H         H         ", "                            ", "             *              ", "                            ", "                            ", "  c         tt              ", "###        ####          ###", "###         ##           ###", "##                        ##", "", "", ""],
	["", "[      H       H       H       ]", "                                ", "                                ", "                                ", "         ===        ===         ", "                                ", "####                         ###", "####                         ###", "##                            ##", "", "", ""],
	["", "", "       H      ", "   *      *   ", "              ", "", " c            ", "###         ##", "###         ##", "##           #", "", "", ""],
	["", "       H      H       H      H      ", "                                    ", "                                    ", "          *       *       *         ", "                                    ", "  c                                 ", "###              ===             ###", "###                              ###", "##                                ##", "", "", ""],
	["", "[     H       H       H      H    ]", "                                   ", "                                   ", "                                   ", "              =======              ", "                                   ", "###                             ###", "###                             ###", "##                               ##", "", "", ""],
	["", "", "       H      ", "   *      *   ", "              ", "", " c            ", "###         ##", "###         ##", "##           #", "", "", ""],
	["", "[      H        H        H       ]", "                                  ", "                                  ", "                                  ", "                                  ", "                                  ", "###           ======           ###", "###                            ###", "##                              ##", "", "", ""]]}
var L := {}; var cells := {}; var wide := 0; var deep := 14; var hooks: Array = []; var loose := {}; var thorns: Array = []; var glass: Array = []; var candles: Array = []; var back: Node3D

func _init(l: Dictionary) -> void:
	L = l; plan = l; prepare(); var x0 := 0; var open := -1
	for seg in MAPS[L.id]:
		var w: int = seg.reduce(func(m, r): return maxi(m, r.length()), 0)
		for i in seg.size():
			var y: int = seg.size() - 1 - i; for x in seg[i].length():
				var ch: String = seg[i][x]; var p := Vector3(x0 + x + .5, y, 0)
				match ch:
					" ": pass
					"S": start = p
					"[": open = x0 + x
					"]": halls.append({c = Vector3((open + x0 + x + 1) / 2.0, 4, 0), r = (x0 + x + 1 - open) / 2.0, x0 = float(open), x1 = float(x0 + x + 1), lamps = [], lit = 0.0, goal = 0.0})
					"H": hooks.append({p = p + Vector3(0, .5, 0), t = 0.0, off = 0.0, n = null})
					"*": glass.append({p = p + Vector3(0, .5, 0), n = null})
					"c": candles.append(p)
					"C": chest_at = p
					_: cells[Vector2i(x0 + x, y)] = ch
		x0 += w
	wide = x0; L.halls = halls; for i in halls.size() - 1: links.append({a = i, b = i + 1, open = false, up = 0.0, gate = null})
var chest_at := Vector3.INF
func _ready() -> void:
	var G := Fx.root; var page: bool = L.id == "page"; var ink := smat(Color(.62, .5, .38) if page else Color(.8, .95, 1), "block", .34, .2); var top_ := smat(Color(.2, .15, .12) if page else Color(.62, .72, .74), "block", .5, .6); var solid := []; var tops := []; var planks := []
	for k in cells:
		var p := Vector3(k.x + .5, k.y + .5, -.9)
		match cells[k]:
			"#": solid.append(Transform3D(Basis(), p)); if not hard(k + Vector2i(0, 1)): tops.append(Transform3D(Basis(), p + Vector3(0, .5, 0)))
			"=": planks.append(Transform3D(Basis(), p + Vector3(0, .38, 0)))
			"~": loose[k] = {t = -1.0, n = put(box(.96, .22, 2.2), Transform3D(Basis(), p + Vector3(0, .38, .2)), smat(Color(1.3, .75, .5), "block", .8))}
			"^", "t":
				var n := Node3D.new(); n.position = Vector3(k.x + .5, k.y, 0); add_child(n); var parts := []; for i in 5: parts.append([cyl(.11, .0, .62 + .16 * (i % 2), 5), Transform3D(Basis(Vector3.BACK, (i - 2) * .12), Vector3((i - 2) * .2, .3, (i % 3 - 1) * .45))])
				var m := MeshInstance3D.new(); m.mesh = glue(parts); m.material_override = flat_mat(Color(.1, .05, .06) if page else Color(.55, .5, .5)); n.add_child(m); thorns.append({n = n, p = n.position, timed = cells[k] == "t", up = 1.0, ph = float(k.x / 2 % 2)})
	for k in cells.keys(): if cells[k] in ["^", "t"]: cells.erase(k)
	many(box(1.002, 1.002, 3.2), solid, ink); many(box(1.08, .16, 3.4), tops, top_); many(box(1.0, .2, 2.4), planks, top_)
	# the picture behind, side by side and every other one turned round
	var bw := 74.0 if page else 60.0; var bh := bw * (1756.0 / 4096 if page else 1316.0 / 3072); var bm := Fx.mat("back"); bm.set_shader_parameter("tex", load("res://tex/bg-%s.webp" % ("town" if page else "shaft"))); bm.set_shader_parameter("air", Color(.86, .8, .66, .3) if page else Color(.05, .13, .16, .3)); var q := QuadMesh.new(); q.size = Vector2(bw, bh); bm.set_shader_parameter("dusk", float(page)); back = Node3D.new(); add_child(back); dress(page)
	for i in range(-1, int(wide / bw) + 2): var m := MeshInstance3D.new(); m.mesh = q; m.material_override = bm; m.position = Vector3(i * bw + 20, bh * (.33 if page else .3), -22); m.scale.x = 1 if i % 2 == 0 else -1; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; back.add_child(m)
	for h in hooks: hook_light(h)
	for g in glass: var m := MeshInstance3D.new(); m.mesh = Fx.tri; m.material_override = Fx.glass_m; m.scale = Vector3.ONE * .9; m.position = g.p; add_child(m); g.n = m
	for p in candles: var n := put(glue([[cyl(.16, .14, .9, 8), at_(0, .45, 0)], [cyl(.3, .24, .16, 8), at_(0, .06, 0)]]), Transform3D(Basis(), p), flat_mat(Color(.85, .78, .62))); var f := Fx.flame(.8); f.position.y = 1.02; n.add_child(f); var l := OmniLight3D.new(); l.light_color = Color(1, .6, .25); l.light_energy = 2.4; l.omni_range = 5; l.position = Vector3(0, 1.4, .8); n.add_child(l)
	if chest_at != Vector3.INF: Things.chest(self, chest_at)
# what makes it a place: houses with lit windows behind, things to pass by, and dark shapes in front that slide by faster
func dress(page: bool) -> void:
	var rng := RandomNumberGenerator.new(); rng.seed = 11; var few: bool = Fx.quality == 0; var near := Decor.mat(self, Color(.75, .55, .42) if page else Color(.55, .75, .78), .45, .2, 3.0); var shade := flat_mat(Color(.022, .014, .03) if page else Color(.008, .022, .028)); shade.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	if page: town(rng)
	# on the floor, behind whoever walks there
	var tuft := []; var x := 3; while x < wide - 2:
		var y := top_of(x); if y > 0 and y == top_of(x + 1) and cells.get(Vector2i(x, y), "") == "":
			for i in 3: tuft.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(.5, .9)), Vector3(x + rng.randf(), y, [-2.0, -1.6, .55][i])))
			if x % 5 == 0:
				var n: String = (["crates_stacked", "barrel_large", "fence", "grave_A", "bench", "post", "tree_dead_small", "barrel_small_stack", "fence_broken", "shrine_candles"] if page else ["rubble_half", "column", "gravemarker_A", "shrine_candles", "barrel_large", "candle_triple", "ribcage", "plaque_candles"])[rng.randi() % (10 if page else 8)]
				put(Decor.mesh(n), Transform3D(Basis(Vector3.UP, rng.randf_range(-.4, .4)).scaled(Vector3.ONE * (.8 if n != "tree_dead_small" else 1.5)), Vector3(x + .5, y, -1.75)), near)
			if x % 9 == 4: lantern(Vector3(x + .5, y, -1.5), not few or x % 18 == 4)
		x += 1
	var g := ShaderMaterial.new(); g.shader = load("res://sh/grass.gdshader"); g.set_shader_parameter("low", Color(.05, .035, .02) if page else Color(.02, .05, .05)); g.set_shader_parameter("high", Color(.42, .24, .1) if page else Color(.12, .3, .28)); many(Decor.reed(), tuft, g, false)
	# planks hang on ropes, stone has roots or chains below it
	var rope := []; for k in cells: if cells[k] in ["=", "~"] and (k.x % 3 == 0): rope.append(Transform3D(Basis().scaled(Vector3(1, 9, 1)), Vector3(k.x + .5, k.y + 5.4, -1.7)))
	many(cyl(.025, .025, 1, 4), rope, flat_mat(Color(.16, .1, .07) if page else Color(.08, .1, .1)), false)
	# close to the eye: only dark shapes
	x = 0; while x < wide:
		var n2: String = ["fence", "fence_broken", "grave_A", "tree_dead_medium", "bush", "gravestone"][rng.randi() % 6]; var tall := n2.begins_with("tree"); put(Decor.mesh(n2), Transform3D(Basis(Vector3.UP, rng.randf_range(-.5, .5)).scaled(Vector3.ONE * (1.7 if not tall else 1.25)), Vector3(x, -.6 if not tall else -1.4, 6.5)), shade, false); x += rng.randi_range(5, 10)
func top_of(x: int) -> int: # the floor you walk on, or 0 where it is a pit
	for y in range(9, 0, -1): if hard(Vector2i(x, y - 1)) and not hard(Vector2i(x, y)): return y
	return 0
func lantern(p: Vector3, lit: bool) -> void:
	var o: Dictionary = lamp(p); if not lit: o.light.queue_free()
	var f := MeshInstance3D.new(); f.mesh = Fx.quad; f.material_override = Fx.glow_m; f.position = o.fire.position + Vector3(0, .1, .3); f.scale = Vector3.ONE * 1.6; f.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(f); f.set_instance_shader_parameter("col", Color(1, .5, .16, .4))
func town(rng: RandomNumberGenerator) -> void: # two rows of crooked houses, the far one paler
	for row in 2:
		var walls := []; var roofs := []; var beams := []; var lit := []; var blind := []; var z := -15.0 + row * 6.5; var x := -14.0
		while x < wide + 14:
			var w := rng.randf_range(3.6, 6.0); var h := rng.randf_range(4.5, 8.0) + (2.4 if row == 0 else 0.0); var y0 := .5; var lean := rng.randf_range(-.035, .035); var B := Transform3D(Basis(Vector3.BACK, lean), Vector3(x, y0, z)); if rng.randf() < (.3 if row else .1): x += w + rng.randf_range(1, 4); continue
			walls.append([box(w, h, 2.4), B * at_(0, h / 2, 0)]); if rng.randf() < .7: walls.append([box(w * 1.12, h * .42, 2.8), B * at_(0, h * .79, 0)])
			var rh := rng.randf_range(2.0, 3.8); var P := PrismMesh.new(); P.size = Vector3(w * 1.32, rh, 3.3); roofs.append([P, B * at_(0, h + rh / 2 - .05, 0)]); if rng.randf() < .6: walls.append([box(.6, 2.0, .6), B * at_(w * .28, h + rh * .62, .2)])
			if rng.randf() < .3: var S := PrismMesh.new(); S.size = Vector3(1.5, 3.4, 1.5); walls.append([box(1.3, h + 5, 1.3), B * at_(-w * .3, h / 2 + 2, .4)]); roofs.append([S, B * at_(-w * .3, h + 6.1, .4)])
			for bx in [-.52, .52]: beams.append([box(.16, h * .42, .1), B * at_(bx * w, h * .79, 1.45)])
			beams.append([box(w * 1.12, .16, .12), B * at_(0, h * .58, 1.45)]); beams.append([box(w * 1.12, .14, .12), B * at_(0, h, 1.45)]); beams.append([box(.13, h * .5, .1), B * Transform3D(Basis(Vector3.BACK, .7), Vector3(-w * .3, h * .79, 1.43))])
			for ix in int(w / 1.5): for iy in int(h / 2.1): var q := B * at_((ix - (int(w / 1.5) - 1) * .5) * 1.35, 1.7 + iy * 2.05, 1.47); (lit if rng.randf() < .42 else blind).append(q)
			x += w + rng.randf_range(-.3, 1.2)
		var far := .5 if row == 0 else .0; put(glue(walls), Transform3D(), brick(Color(.62, .42, .46), far), false); put(glue(roofs), Transform3D(), brick(Color(.3, .2, .34), far), false); mist(z + 2.2, 6.5 if row == 0 else 5.0); put(glue(beams), Transform3D(), haze(Color(.08, .045, .06), far), false); many(box(.62, .95, .06), blind, haze(Color(.09, .06, .1), far), false)
		var gm := flat_mat(Color(1, .62, .25)); gm.emission_enabled = true; gm.emission = Color(1, .5, .16); gm.emission_energy_multiplier = 1.5 - far; many(box(.62, .95, .06), lit, gm, false); var bars := []; for q in lit + blind: bars.append(q * at_(0, 0, .05)); bars.append(q * Transform3D(Basis(Vector3.BACK, PI / 2).scaled(Vector3(1, .62, 1)), Vector3(0, .1, .05)))
		many(box(.06, .95, .04), bars, haze(Color(.06, .035, .05), far), false)
func brick(c: Color, far: float) -> StandardMaterial3D: # painted stone, paler the farther
	var m := flat_mat(c.lerp(Color(.5, .32, .42), far)); m.albedo_texture = load("res://tex/block.webp"); m.uv1_triplanar = true; m.uv1_scale = Vector3.ONE * .3; m.emission_enabled = far > 0; m.emission = Color(.34, .17, .2); m.emission_energy_multiplier = far; return m
func mist(z: float, h: float) -> void: # low fog between the rows, so that whoever fights in front stands out
	var g := Gradient.new(); g.set_color(0, Color(.95, .52, .34, 0)); g.set_color(1, Color(.95, .5, .36, .8)); var t := GradientTexture2D.new(); t.gradient = g; t.fill_from = Vector2(0, 0); t.fill_to = Vector2(0, 1); var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.albedo_texture = t; m.texture_repeat = false; m.disable_fog = true
	var q := QuadMesh.new(); q.size = Vector2(wide + 60, h); put(q, at_(wide / 2.0, 3.2 + h / 2 - 1.0, z), m, false)
func haze(c: Color, far: float) -> StandardMaterial3D: return flat_mat(c.lerp(Color(.62, .33, .28), far))
func flat_mat(c: Color) -> StandardMaterial3D: var m := StandardMaterial3D.new(); m.albedo_color = c; m.roughness = .7; return m
func hook_light(h: Dictionary) -> void: # a small chandelier with a ring under it
	var n := Node3D.new(); n.position = h.p; add_child(n); h.n = n; var o: Node3D = load("res://prop/lustre.glb").instantiate(); o.scale = Vector3.ONE * .62; o.position.y = 1.75; n.add_child(o); for m in Hero.all_meshes(o): m.material_override = Hero.paint_mat("lustre", 6.0)
	var c := MeshInstance3D.new(); c.mesh = cyl(.03, .03, 12, 5); c.position.y = 7.6; c.material_override = flat_mat(Color(.12, .11, .1)); n.add_child(c)
	var t := MeshInstance3D.new(); var tm := TorusMesh.new(); tm.inner_radius = .2; tm.outer_radius = .28; t.mesh = tm; t.rotation.x = PI / 2; var gm := StandardMaterial3D.new(); gm.albedo_color = Color(1, .75, .3); gm.emission_enabled = true; gm.emission = Color(1, .6, .2); gm.emission_energy_multiplier = 3; t.material_override = gm; n.add_child(t); h.ring = gm
	var l := OmniLight3D.new(); l.light_color = Color(1, .65, .3); l.light_energy = 3; l.omni_range = 7; l.position = Vector3(0, .4, 1.2); n.add_child(l); h.light = l

# ---- where things may stand ----
func hard(k: Vector2i) -> bool: return cells.get(k, "") == "#"
func full(x: float, y: float) -> bool: return hard(Vector2i(floori(x), floori(y)))
func board(k: Vector2i) -> bool: var c: String = cells.get(k, ""); return c == "=" or c == "~" and loose[k].t < 5
var through := false # down and jump: fall through a plank
# move something that is half wide and tall high, a little at a time
func step(p: Vector3, d: Vector3, half := .3, tall := 1.7, zone := -2) -> Vector3:
	if zone == -2: zone = lock
	half = minf(half, .6); tall = minf(tall, 2.4); var n := maxi(1, ceili(maxf(absf(d.x), absf(d.y)) / .3)); d /= n
	for i in n:
		var x := p.x + d.x; var e := x + half * signf(d.x); var free := true; if d.x != 0: for h in [.05, tall * .5, tall]: if full(e, p.y + h): free = false
		if free: p.x = x
		var y := p.y + d.y; if d.y > 0: if full(p.x - half * .8, y + tall) or full(p.x + half * .8, y + tall): y = p.y
		if d.y < 0: for s in [-half * .8, 0.0, half * .8]:
			var k := Vector2i(floori(p.x + s), floori(y)); if hard(k) and y < k.y + 1: y = maxf(y, k.y + 1.0)
			elif board(k) and not (through and tall == 1.7) and p.y >= k.y + .999 and y < k.y + 1: y = maxf(y, k.y + 1.0)
		p.y = y
	var a := .5; var b := wide - .5; if zone >= 0: a = halls[zone].x0 + half; b = halls[zone].x1 - half
	p.x = clampf(p.x, a, b); p.y = minf(p.y, 17); p.z = 0; return p
func fit(p: Vector3, r: float, zone := -1) -> Vector3:
	p.z = 0; if zone < 0: zone = lock
	var a := .5; var b := wide - .5; if zone >= 0: a = halls[zone].x0 + r; b = halls[zone].x1 - r
	p.x = clampf(p.x, a, b); p.y = clampf(p.y, 0, 15); for i in 12: if full(p.x, p.y + .05): p.y = floorf(p.y) + 1
	return p
func under(p: Vector3) -> Vector3: # the floor below
	for i in 13: var k := Vector2i(floori(p.x), floori(p.y) - i - 1); if hard(k) or board(k): return Vector3(p.x, k.y + 1, 0)
	return p
func blocks(p: Vector3, _h: int) -> bool: return full(p.x, p.y + 1) or p.y < -3 or p.y > 19
func hall_of(p: Vector3) -> int:
	for k in halls.size(): if p.x > halls[k].x0 and p.x < halls[k].x1: return k
	return -1
func entered(k: int, p: Vector3) -> bool: return p.x > halls[k].x0 + 2.2
func wet(_p: Vector3) -> bool: return false
func ripple(_p: Vector3, _k := 1.0) -> void: pass
func wave(_p: Vector3, _c: Color, _k := 1.0) -> void: pass
func gaze(p: Vector3, vel: Vector3, k := 1.0) -> Vector3: # k: how much wider the picture is than for one player
	var h := 11.0 * k; var x := p.x + clampf(vel.x * .35, -2, 2); if lock >= 0: x = clampf(x, halls[lock].x0 + h, halls[lock].x1 - h) if halls[lock].r > h else halls[lock].c.x
	return Vector3(clampf(x, h, wide - h), maxf(p.y + 1.4, 6.6 * k) if not L.has("hook") else clampf(p.y + .8, 6.4 * k, maxf(maxf(6.4 * k, 8.8), p.y - 2.4)), 0)

# ---- running, jumping, climbing, hanging ----
func walk(H: Hero, dt: float, inp: Dictionary) -> void:
	var top: float = Hero.RUN * 1.3 * float(H.D.sp) * H.up.speed; var mx: float = inp.move.x; H.foot -= dt; H.wall -= dt; H.buf_jump -= dt; if inp.jump: H.buf_jump = .14
	through = inp.move.z > .6 and inp.jump_on
	if H.diving: H.vel.x = move_toward(H.vel.x, mx * top * .5, dt * 60); H.vy = -21
	# the hook: hold it and it pulls, let go and you fly on
	if L.has("hook") and inp.hook and H.rope.is_empty() and H.rope_cd <= 0 and not H.diving: var h := aim_hook(H, inp.aim); if h: H.rope = h; h.t = 0; H.jumps = 1; Fx.sound("needle", H.position); H.act("cast", 1.4, true)
	if H.rope and (not inp.hook or H.rope.off > 0 or H.dead): loose_rope(H)
	if H.rope:
		var to: Vector3 = H.rope.p + Vector3(0, -2.0, 0) - H.position; to.z = 0; var far := to.length(); H.rope.t += dt; var v := Vector3(H.vel.x, H.vy, 0)
		if far > .5: v = v.lerp(to / far * 17, 1 - exp(-dt * 7)); v.x += mx * dt * 16
		else: v = v.lerp(to * 6 + Vector3(mx * 1.5, 0, 0), 1 - exp(-dt * 14))
		H.vel = Vector3(v.x, 0, 0); H.vy = v.y; if H.rope.t > 2.4: burn_out(H.rope)
		if H.buf_jump > 0: H.buf_jump = 0; loose_rope(H); H.vy = maxf(H.vy, 11.5); Fx.sound("dash", H.position, -6)
	else:
		var air := H.foot <= 0; H.vel.x = move_toward(H.vel.x, mx * top * (.75 if H.atk and not air else 1.0), dt * (38 if air else 90) * (.45 if air and absf(H.vel.x) > top and signf(mx) == signf(H.vel.x) else 1.0)); H.vel.z = 0
		H.vy -= dt * (24 if H.vy > 0 and inp.jump_on else 42) * (.35 if H.atk and air and H.vy < 0 else 1.0); H.vy = maxf(H.vy, -19 if not H.diving else -21); if H.position.y > deep - 1.5: H.vy = minf(H.vy, 3) # no flying out of the picture
		# hands on the wall
		var wd := 0; if air: for s in [-1, 1]: if full(H.position.x + s * .42, H.position.y + 1.0) and full(H.position.x + s * .42, H.position.y + .3): wd = s
		if wd and signf(mx) == wd and H.vy < -3.2: H.vy = -3.2; H.face = Vector3(-wd, 0, 0); if randf() < dt * 14: Fx.sparks(H.position + Vector3(wd * .35, 1, 0), 1, Color(.8, .75, .65), 1.5, .1)
		if H.buf_jump > 0 and not through:
			if not air: up(H, 13.4)
			elif wd: up(H, 12.8); H.vel.x = -wd * top * 1.35; H.face = Vector3(-wd, 0, 0)
			elif H.jumps > 0: H.jumps -= 1; up(H, 12.0); Fx.ring(H.position - Vector3(0, .6, 0), .9, Color(.7, .95, 1), .3); H.act("dash", 1.4)
		if not inp.jump_on and H.vy > 6: H.vy = move_toward(H.vy, 6, dt * 60)
	var p0 := H.position; var v2 := Vector3(H.vel.x + H.kick.x, H.vy, 0) * dt; H.position = step(p0, v2, .3, 1.7)
	if H.vy < 0 and H.position.y > p0.y + v2.y + .0001:
		if H.foot <= 0 and H.vy < -9: Fx.sparks(H.position, 7, Color(.75, .7, .6), 3, .14); Fx.sound("tick", H.position, -6)
		H.vy = -1; H.foot = .1; H.jumps = 1; crumble(H.position)
		if hard(Vector2i(floori(H.position.x), floori(H.position.y - .5))) and not thorns.any(func(t): return absf(t.p.x - H.position.x) < 1.6): H.safe = H.position
	elif H.vy > 0 and H.position.y < p0.y + v2.y - .0001: H.vy = 0
	if H.rope: Fx.beam(H.position + Vector3(H.face.x * .2, 1.7, 0), H.rope.p, .045, Color(1, .8, .45), .05)
	if H.position.y < -2.5: H.hurt_by(10, "the drop"); if not H.dead: H.position = H.safe + Vector3(0, 1.2, 0); H.vy = 6; H.vel = Vector3.ZERO; H.kick = Vector3.ZERO; H.inv = 1.4; H.jumps = 1; Fx.flash(H.position + Vector3(0, 1, 0), 2, Color(1, .8, .5)); if Fx.root.heroes.size() < 2: Fx.root.look = gaze(H.position, Vector3.ZERO)
func up(H: Hero, v: float) -> void: H.vy = v; H.buf_jump = 0; H.foot = 0; Fx.sound("dash", H.position, -9, 1.3); Fx.sparks(H.position, 5, Color(.8, .75, .65), 2.4, .12)
func aim_hook(H: Hero, a: Vector3) -> Dictionary: # the light that lies best where you point
	var b := {}; var bd := 1.25; var c := H.position + Vector3(0, 1, 0); for h in hooks: if h.off <= 0 and h.p.distance_to(c) < 13 and h.p.y > H.position.y + .8 and (lock < 0 or h.p.x > halls[lock].x0 and h.p.x < halls[lock].x1): var x: float = (a - c).angle_to(h.p - c) + h.p.distance_to(c) * .035 + h.p.distance_to(a) * .03; if x < bd: bd = x; b = h
	return b
func loose_rope(H: Hero) -> void: H.rope = {}; H.rope_cd = .12; H.vy = maxf(H.vy, 4) * 1.12; H.jumps = 1
func burn_out(h: Dictionary) -> void: h.off = 2.6; h.t = 0; Fx.sound("tick", h.p); Fx.sparks(h.p, 8, Color(1, .6, .2), 3, .14)
func crumble(p: Vector3) -> void: for x in [-.25, .25]: var k := Vector2i(floori(p.x + x), floori(p.y - .5)); if loose.has(k) and loose[k].t < 0: loose[k].t = 0; Fx.sound("tick", p, -4, .7)
func tick(dt: float) -> void:
	var G := Fx.root; var now := Time.get_ticks_msec() * .001
	for k in loose:
		var l: Dictionary = loose[k]; if l.t < 0: continue
		l.t += dt; l.n.position.x = k.x + .5 + (sin(now * 60) * .04 if l.t < .55 else 0.0); if l.t > .55 and l.t < 5: l.t = 5; Fx.shards(l.n.position, 6, Color(.6, .4, .3), 3, .6); l.n.visible = false
		if l.t > 7.6: l.t = -1; l.n.visible = true
	for t in thorns:
		if t.timed: var ph := fmod(now + t.ph * .9, 1.8); t.up = move_toward(t.up, 1.0 if ph > .95 else 0.0, dt * (9 if ph > .95 else 5)); t.n.position.y = t.p.y - .62 * (1 - t.up) + (.12 if ph > .7 and ph < .95 else 0.0)
	for g in glass: g.n.rotation.y += dt * 2
	for h in hooks: if h.off > 0 or h.light.light_energy < 3: h.off -= dt; var on: float = 0.0 if h.off > 0 else 1.0; h.light.light_energy = move_toward(h.light.light_energy, 3.0 * on, dt * 9); h.ring.emission_energy_multiplier = 3 * on; h.ring.albedo_color = Color(1, .75, .3) if on else Color(.15, .12, .1)
	G.each(touches)
func touches() -> void: # what this one hero runs into
	var G := Fx.root; var H: Hero = G.hero; var c := H.position + Vector3(0, .8, 0)
	for t in thorns:
		if t.up > .6 and absf(H.position.x - t.p.x) < .62 and H.position.y < t.p.y + .55 and H.position.y > t.p.y - .4 and H.inv <= 0 and H.dash_t <= 0: H.hurt_by(12, "thorns"); H.vy = 11; H.jumps = 1; if not t.timed and not H.dead: H.position = H.safe; H.vy = 3; H.vel = Vector3.ZERO; H.inv = 1.2
	for g in glass.duplicate(): if g.p.distance_to(c) < 1.2: glass.erase(g); g.n.queue_free(); G.gain(1, H.position - Vector3(0, 1, 0)); Fx.sparks(g.p, 6, Color(.7, 1, .95), 3, .13)
	for p in candles: if p.distance_to(H.position) < 1.2 and p.distance_to(lit_at) > 1 and lock < 0: lit_at = p; for q in G.heroes: q.safe = p; if not q.dead: q.heal(6)
var lit_at := Vector3.INF
func _process(_dt: float) -> void: pass
