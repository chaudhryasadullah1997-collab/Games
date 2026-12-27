class_name SideRealm extends Realm
# A pane without depth: seen from the side, one square is one metre. The map is drawn in letters.
# o a spring  ? a plank the quill draws when you come near  ! here the ink begins to run after you  . here it gives up
# # stone  = plank you can jump through  ~ plank that gives way  ^ thorns  t thorns that come and go  x swinging blade  p press  * glass  c candle  H a light to hook on to  [ ] a fight in between  C chest  S here you begin
const MAPS := {page = [["", "", "", "                      *", "            *   *    ===", "      c    ===  ===         ", "   S               x      c ", "############################", "############################", "############################", "############################"],
	["", "", "      *         *           ", "                            ", "     ==    *   ==       *   ", "          ===        ===    ", "                            ", "###    #       #   #     ###", "###    #       #   #     ###", "###^^^^#^^^^^^^#^^^#^^^^^###", "############################"],
	["", "", "", "[        ======        ]", "                        ", "    ====        ====    ", "                        ", "########################", "########################", "########################", "########################"],
	["         ##  *         *         ", "         ##                  C   ", "     ##  ##~~~  ~~~  ~~~  #######", "     ##  ##               #######", "     ##  ##               #######", "     ##                   #######", "     ##                   #######", "     ##        c          #######", "           ##########     #######", "################################ ", "################################ ", "################################ "],
	["                  ", "                  ", "##                ", "####              ", "######   *        ", "########          ", "########          ", "########^^        ", "############      ", "############# c   ", "##################", "##################", "##################", "##################"],
	["", "", "[                        ]", "     ===         ===      ", "                          ", "           ====           ", "                          ", "##########################", "##########################", "##########################", "##########################"],
	["", "", "               ########               ", "         *     ########     *         ", "               ########               ", "                                      ", "  c    tt  tt     p     tt  tt   c    ", "######################################", "######################################", "######################################", "######################################"],
	["", "", "      *      *      *       ", "                            ", "     ~~~    ===    ~~~      ", "                            ", "  c                       c ", "####      ##    ##      ####", "####      ##    ##      ####", "####^^^^^^##^^^^##^^^^^^####", "############################"],
	["", "", "[     ===            ===     ]", "                              ", "             ====             ", "                              ", "                              ", "##############################", "##############################", "##############################", "##############################"],
	["                                      ", "                   *                  ", "            * *          * *          ", "                  ???                 ", "           ====         ====          ", "                                      ", "                                      ", "                                      ", "   c    o        tt    x      o    c  ", "######################################", "######################################", "######################################", "######################################"],
	["                                                                          ", "                                       * * *                              ", "                                                                          ", "                                                                          ", "                                      ########           *   *            ", "                         *   *        ########                            ", "                            ???       ########              ??            ", "             *  *  ##   ???           ########                            ", "   c  !            ##              o  ########     ^    ???         .  c  ", "############????########       #########################      ############", "############    ########       #########################      ############", "############^^^^########^^^^^^^#########################^^^^^^############", "##########################################################################"],
	["", "", "[                              ]", "    =====              =====    ", "                                ", "              ====              ", "                                ", "################################", "################################", "################################", "################################"],
	["              *              ", "            ====             ", "                       *     ", "       ====        ====      ", "                             ", "  ===         ===         c  ", "                             ", "#####   t     p     t   #####", "#####^^###^^^###^^^###^^#####", "#############################", "#############################"],
	["", "", "        *    *       ", "                     ", "       ~~~  ~~~      ", "                     ", "                   c ", "####             ####", "####             ####", "####^^^^^^^^^^^^^####", "#####################"],
	["", "", "[                          ]", "                            ", "    ===              ===    ", "                            ", "                            ", "############################", "############################", "############################", "############################"]],
	fall = [["", "", "            H        H       ", "                             ", "                  *       *  ", "    c                        ", "  S                          ", "#######                  ####", "#######                  ####", "  ###                      ##", "                             ", "", ""],
	["", "       H       H       H      ", "", "", "           *       *       *  ", "", " c                            ", "##                          ##", "##                          ##", "#                            #", "", "", ""],
	["", "", "[      H       H       H      ]", "                               ", "                               ", "           ===     ===         ", "                               ", "####                        ###", "####                        ###", " ##                          ##", "", "", ""],
	["           H       H          C  ", "                             ====", "     H     *                     ", "                 *       H       ", "                                 ", "                                 ", "  c                              ", "###                              ", "###                              ", "##              ~~~           ###", "                              ###", "                               ##", "", ""],
	["", "      H        H        H      ", "                               ", "          *         *          ", "                               ", "                               ", "  c              x             ", "###           ######        ###", "###            ####         ###", " ##                          ##", "", "", ""],
	["", "[     H       H       H       H   ]", "                                   ", "                                   ", "          ===             ===      ", "                                   ", "                                   ", "###               ===           ###", "###                             ###", "##                               ##", "", "", ""],
	["", "       H      H       H      H      ", "                                    ", "                                    ", "          *       *       *         ", "                                    ", "  c                                 ", "###              ===             ###", "###                              ###", "##                                ##", "", "", ""],
	["", "        H         H         ", "                            ", "             *              ", "                            ", "                            ", "  c          p              ", "###        ####          ###", "###         ##           ###", "##                        ##", "", "", ""],
	["", "[      H       H       H       ]", "                                ", "                                ", "                                ", "         ===        ===         ", "                                ", "####                         ###", "####                         ###", "##                            ##", "", "", ""],
	["", "", "       H      ", "   *      *   ", "              ", "", " c            ", "###         ##", "###         ##", "##           #", "", "", ""],
	["", "       H      H       H      H      ", "                                    ", "                                    ", "          *       *       *         ", "                                    ", "  c               x                 ", "###              ===             ###", "###                              ###", "##                                ##", "", "", ""],
	["", "[     H       H       H      H    ]", "                                   ", "                                   ", "                                   ", "              =======              ", "                                   ", "###                             ###", "###                             ###", "##                               ##", "", "", ""],
	["", "", "       H      ", "   *      *   ", "              ", "", " c            ", "###         ##", "###         ##", "##           #", "", "", ""],
	["", "[      H        H        H       ]", "                                  ", "                                  ", "                                  ", "                                  ", "                                  ", "###           ======           ###", "###                            ###", "##                              ##", "", "", ""]]}
var L := {}; var cells := {}; var wide := 0; var deep := 14; var hooks: Array = []; var loose := {}; var thorns: Array = []; var blades: Array = []; var springs: Array = []; var drawn := {}; var floods: Array = []; var quill: Node3D; var glass: Array = []; var candles: Array = []; var back: Node3D; var segs: Array = []; var birds: Array = []; var airs: Array = []; var town: ShaderMaterial; var sky_: ShaderMaterial

func _init(l: Dictionary) -> void:
	L = l; plan = l; prepare(); var x0 := 0; var open := -1
	for seg in MAPS[L.id]:
		segs.append(x0)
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
					"x", "p": blades.append([p, "axe" if ch == "x" else "press"])
					"*": glass.append({p = p + Vector3(0, .5, 0), n = null})
					"c": candles.append(p)
					"C": chest_at = p
					"o": springs.append({p = p, n = null, t = 0.0})
					"!": floods.append({x0 = p.x, x1 = p.x + 60, x = -INF, on = false, n = null})
					".": floods.back().x1 = p.x
					_: cells[Vector2i(x0 + x, y)] = ch
		x0 += w
	wide = x0; L.halls = halls; for i in halls.size() - 1: links.append({a = i, b = i + 1, open = false, up = 0.0, gate = null})
var chest_at := Vector3.INF
func _ready() -> void:
	var G := Fx.root; var page: bool = L.id == "page"; var ink := smat(Color(.60, .46, .48) if page else Color(.44, .54, .60), "block", .34, .2); var top_ := smat(Color(.62, .46, .40) if page else Color(.95, .88, .72), "block", .5, .6); var planky := smat(Color(.78, .54, .36) if page else Color(.62, .72, .74), "block", .5, .8); var solid := []; var tops := []; var planks := []
	for k in cells:
		var p := Vector3(k.x + .5, k.y + .5, -.9)
		match cells[k]:
			"#": solid.append(Transform3D(Basis(), p)); if not hard(k + Vector2i(0, 1)): tops.append(Transform3D(Basis(), p + Vector3(0, .5, 0)))
			"=": planks.append(Transform3D(Basis(), p + Vector3(0, .38, 0)))
			"?": drawn[k] = {t = -1.0, n = put(box(1.0, .2, 2.4), Transform3D(Basis(), p + Vector3(0, .38, 0)), planky)}; drawn[k].n.visible = false
			"~": loose[k] = {t = -1.0, n = put(box(.96, .22, 2.2), Transform3D(Basis(), p + Vector3(0, .38, .2)), smat(Color(1.3, .75, .5), "block", .8))}
			"^", "t":
				var n := Node3D.new(); n.position = Vector3(k.x + .5, k.y, 0); add_child(n); var parts := []; for i in 5: parts.append([cyl(.11, .0, .62 + .16 * (i % 2), 5), Transform3D(Basis(Vector3.BACK, (i - 2) * .12), Vector3((i - 2) * .2, .3, (i % 3 - 1) * .45))])
				var m := MeshInstance3D.new(); m.mesh = glue(parts); m.material_override = flat_mat(Color(.1, .05, .06) if page else Color(.55, .5, .5)); n.add_child(m); thorns.append({n = n, p = n.position, timed = cells[k] == "t", up = 1.0, ph = float(k.x / 2 % 2)})
	for k in cells.keys(): if cells[k] in ["^", "t"]: cells.erase(k)
	many(box(1.002, 1.002, 3.2), solid, ink); many(box(1.08, .16, 3.4), tops, top_); var rng := RandomNumberGenerator.new(); rng.seed = 7; Street.stone(self, page, rng); Street.scaffold(self, rng); Street.pools(self)
	# the picture behind, side by side and every other one turned round
	var bw := 74.0 if page else 60.0; var bh := bw * (1756.0 / 4096 if page else 1316.0 / 3072); var bm := Fx.mat("back"); bm.set_shader_parameter("tex", load("res://tex/bg-%s.webp" % ("town" if page else "shaft"))); bm.set_shader_parameter("air", Color(.86, .8, .66, .3) if page else Color(.03, .10, .13, .46)); var q := QuadMesh.new(); q.size = Vector2(bw, bh); bm.set_shader_parameter("dusk", float(page)); back = Node3D.new(); add_child(back); sky_ = bm; dress(page)
	for i in range(-1, int(wide / bw) + 2): var m := MeshInstance3D.new(); m.mesh = q; m.material_override = bm; m.position = Vector3(i * bw + 20, bh * (.33 if page else .3), -22); m.scale.x = 1 if i % 2 == 0 else -1; m.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; back.add_child(m)
	rng.randomize(); for i in halls.size(): Keg.fill(self, i, 2, rng)
	for h in hooks: hook_light(h)
	for g in glass: var m := MeshInstance3D.new(); m.mesh = Fx.tri; m.material_override = Fx.glass_m; m.scale = Vector3.ONE * .9; m.position = g.p; add_child(m); g.n = m
	for p in candles: var n := put(glue([[cyl(.16, .14, .9, 8), at_(0, .45, 0)], [cyl(.3, .24, .16, 8), at_(0, .06, 0)]]), Transform3D(Basis(), p), flat_mat(Color(.85, .78, .62))); var f := Fx.flame(.8); f.position.y = 1.02; n.add_child(f); var l := OmniLight3D.new(); l.light_color = Color(1, .6, .25); l.light_energy = 2.4; l.omni_range = 5; l.position = Vector3(0, 1.4, .8); n.add_child(l)
	if chest_at != Vector3.INF: Things.chest(self, chest_at)
# what makes it a place: houses with lit windows behind, things to pass by, and dark shapes in front that slide by faster
func dress(page: bool) -> void:
	var rng := RandomNumberGenerator.new(); rng.seed = 11; var few: bool = Fx.quality == 0; var near := Decor.mat(self, Color(.75, .55, .42) if page else Color(.55, .75, .78), .45, .2, 3.0); var shade := flat_mat(Color(.022, .014, .03) if page else Color(.008, .022, .028)); shade.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED
	town = layer("near-town" if page else "near-shaft", 50.0 if page else 58.0, -9.5 if page else -12.0, 3.4 if page else -7.0, Color(.86, .66, .48, .38) if page else Color(.03, .11, .13, .62))
	for s in springs: spring(s)
	town.set_shader_parameter("lamps", 1.0 if page else .75); town.set_shader_parameter("soft", 0.0 if page else 1.6)
	if page: Street.alcoves(self, rng); Street.furnish(self, rng); Street.crows(self, rng)
	# on the floor, behind whoever walks there
	var tuft := []; var x := 3; while x < wide - 2:
		var y := top_of(x); if y > 0 and y == top_of(x + 1) and cells.get(Vector2i(x, y), "") == "":
			for i in 3: tuft.append(Transform3D(Basis(Vector3.UP, rng.randf() * TAU).scaled(Vector3.ONE * rng.randf_range(.5, .9)), Vector3(x + rng.randf(), y, [-2.0, -1.6, .55][i])))
			if x % 5 == 0 and not page:
				var n: String = ["rubble_half", "column", "gravemarker_A", "shrine_candles", "column", "candle_triple", "ribcage", "plaque_candles"][rng.randi() % 8]
				put(Decor.mesh(n), Transform3D(Basis(Vector3.UP, rng.randf_range(-.4, .4)).scaled(Vector3.ONE * .8), Vector3(x + .5, y, -1.75)), near)
			if x % 9 == 4: lantern(Vector3(x + .5, y, -1.5), not few or x % 18 == 4)
		x += 1
	var g := ShaderMaterial.new(); g.shader = load("res://sh/grass.gdshader"); g.set_shader_parameter("low", Color(.05, .035, .02) if page else Color(.02, .05, .05)); g.set_shader_parameter("high", Color(.42, .24, .1) if page else Color(.12, .3, .28)); many(Decor.reed(), tuft, g, false)
	# planks hang on ropes, stone has roots or chains below it
	var rope := []; for k in cells: if cells[k] == "~" and (k.x % 3 == 0): rope.append(Transform3D(Basis().scaled(Vector3(1, 9, 1)), Vector3(k.x + .5, k.y + 5.4, -1.7)))
	many(cyl(.025, .025, 1, 4), rope, flat_mat(Color(.16, .1, .07) if page else Color(.08, .1, .1)), false)
	# close to the eye: only dark shapes
	x = 0; while x < wide:
		var n2: String = ["fence", "fence_broken", "grave_A", "tree_dead_medium", "bush", "gravestone"][rng.randi() % 6]; var tall := n2.begins_with("tree"); put(Decor.mesh(n2), Transform3D(Basis(Vector3.UP, rng.randf_range(-.5, .5)).scaled(Vector3.ONE * (1.7 if not tall else 1.25)), Vector3(x, -.6 if not tall else -1.4, 6.5)), shade, false); x += rng.randi_range(5, 10)
func layer(n: String, w: float, z: float, y: float, air: Color) -> ShaderMaterial: # a cut-out picture that slides by faster than the far one
	var t: Texture2D = load("res://tex/%s.webp" % n); var m := ShaderMaterial.new(); m.shader = load("res://sh/layer.gdshader"); m.set_shader_parameter("tex", t); m.set_shader_parameter("air", air); var q := QuadMesh.new(); q.size = Vector2(w, w * t.get_height() / t.get_width())
	for i in int(wide / w) + 3: put(q, at_((i - .5) * w, y + q.size.y / 2, z).scaled_local(Vector3(1 if i % 2 else -1, 1, 1)), m, false)
	return m
func spring(s: Dictionary) -> void: # a jack-in-the-box without the jack
	var n := Node3D.new(); n.position = s.p; add_child(n); s.n = n; var iron := flat_mat(Color(.16, .12, .1)); iron.metallic = .6; var red := flat_mat(Color(.62, .1, .08)); var coil := []
	for i in 5: var tm := TorusMesh.new(); tm.inner_radius = .26; tm.outer_radius = .34; tm.rings = 14; tm.ring_segments = 6; coil.append([tm, at_(0, .1 + i * .1, 0)])
	var a := MeshInstance3D.new(); a.mesh = glue(coil); a.material_override = iron; n.add_child(a); var b := MeshInstance3D.new(); b.mesh = glue([[cyl(.62, .56, .16, 14), at_(0, .62, 0)]]); b.material_override = red; n.add_child(b)
	var l := Things.lamp(n, Vector3(0, 1.0, .9), Color(1, .5, .3), 1.6, 3.0); l.shadow_enabled = false
func quill_() -> Node3D: # the pen of whoever still draws this street
	var n := Node3D.new(); add_child(n); var s := SurfaceTool.new(); s.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in 42: # two rows of barbs along a bent shaft
		var y0 := .5 + i * .08; var y1 := y0 + .2; var x0 := y0 * y0 * .055; var x1 := y1 * y1 * .055; var w := sin((i + 1) / 43.0 * PI) * .42 + .05
		for sd in [-1.0, 1.0]: for v in [Vector3(x0, y0, 0), Vector3(x1, y1, 0), Vector3(x0 + sd * w * .9, y0 + .42, .02 * sd)]: s.add_vertex(v)
	s.generate_normals(); var m := MeshInstance3D.new(); m.mesh = s.commit(); var fm := flat_mat(Color(.93, .88, .8)); fm.cull_mode = BaseMaterial3D.CULL_DISABLED; fm.emission_enabled = true; fm.emission = Color(.5, .42, .32); m.material_override = fm; n.add_child(m)
	var p := MeshInstance3D.new(); p.mesh = cyl(.0, .05, .6, 6); p.position.y = .3; p.material_override = flat_mat(Color(.05, .04, .05)); n.add_child(p); n.scale = Vector3.ONE * 1.15; return n
func top_of(x: int) -> int: # the floor you walk on, or 0 where it is a pit
	for y in range(9, 0, -1): if hard(Vector2i(x, y - 1)) and not hard(Vector2i(x, y)): return y
	return 0
func lantern(p: Vector3, lit: bool) -> void:
	var o: Dictionary = lamp(p); if not lit: o.light.queue_free()
	var f := MeshInstance3D.new(); f.mesh = Fx.quad; f.material_override = Fx.glow_m; f.position = o.fire.position + Vector3(0, .1, .3); f.scale = Vector3.ONE * 1.6; f.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(f); f.set_instance_shader_parameter("col", Color(1, .5, .16, .4))
func flat_mat(c: Color) -> StandardMaterial3D: var m := StandardMaterial3D.new(); m.albedo_color = c; m.roughness = .7; return m
func hook_light(h: Dictionary) -> void: # a small chandelier with a ring under it
	var n := Node3D.new(); n.position = h.p; add_child(n); h.n = n; var o: Node3D = load("res://prop/lustre.glb").instantiate(); o.scale = Vector3.ONE * .62; o.position.y = 1.75; n.add_child(o); for m in Hero.all_meshes(o): m.material_override = Hero.paint_mat("lustre", 6.0)
	var c := MeshInstance3D.new(); c.mesh = cyl(.03, .03, 12, 5); c.position.y = 7.6; c.material_override = flat_mat(Color(.12, .11, .1)); n.add_child(c)
	var t := MeshInstance3D.new(); var tm := TorusMesh.new(); tm.inner_radius = .2; tm.outer_radius = .28; t.mesh = tm; t.rotation.x = PI / 2; var gm := StandardMaterial3D.new(); gm.albedo_color = Color(1, .75, .3); gm.emission_enabled = true; gm.emission = Color(1, .6, .2); gm.emission_energy_multiplier = 3; t.material_override = gm; n.add_child(t); h.ring = gm
	var l := OmniLight3D.new(); l.light_color = Color(1, .65, .3); l.light_energy = 3; l.omni_range = 7; l.position = Vector3(0, .4, 1.2); n.add_child(l); h.light = l

# ---- where things may stand ----
func hard(k: Vector2i) -> bool: return cells.get(k, "") == "#"
func full(x: float, y: float) -> bool: return hard(Vector2i(floori(x), floori(y)))
func board(k: Vector2i) -> bool: var c: String = cells.get(k, ""); return c == "=" or c == "~" and loose[k].t < 5 or c == "?" and drawn[k].t > .12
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
	var h := 11.0 * k; var x := p.x + clampf(vel.x * .35, -2, 2); if lock >= 0: x = clampf(x, halls[lock].x0 + h - 2.5, halls[lock].x1 - h + 2.5) if halls[lock].r > h else halls[lock].c.x
	return Vector3(clampf(x, h, wide - h), maxf(p.y + 1.4, 6.6 * k) if not L.has("hook") else clampf(p.y + .8, 6.4 * k, maxf(maxf(6.4 * k, 8.8), p.y - 2.4)), 0)

# ---- running, jumping, climbing, hanging ----
func walk(H: Hero, dt: float, inp: Dictionary) -> void:
	var top: float = Hero.RUN * 1.3 * float(H.D.sp) * H.up.speed; var mx: float = inp.move.x; H.foot -= dt; H.wall -= dt; H.buf_jump -= dt; if inp.jump: H.buf_jump = .14
	through = inp.move.z > .6 and inp.jump_on
	if H.diving: H.vel.x = move_toward(H.vel.x, mx * top * .5, dt * 60); H.vy = -21
	# the hook: hold it and it pulls, let go and you fly on
	if L.has("hook") and inp.hook and H.rope.is_empty() and not H.prey and H.rope_cd <= 0 and not H.diving: throw(H, inp.aim, mx)
	if H.rope and (not inp.hook or H.rope.off > 0 or H.dead): loose_rope(H)
	if H.prey: pounce(H, dt); return
	if H.rope: swing(H, dt, mx)
	else:
		var air := H.foot <= 0; H.vel.x = move_toward(H.vel.x, mx * top * (.75 if H.atk and not air else 1.0), dt * (38 if air else 90) * (.45 if air and absf(H.vel.x) > top and signf(mx) == signf(H.vel.x) else 1.0)); H.vel.z = 0
		H.flung = maxf(0, H.flung - dt); H.vy -= dt * (24 if H.vy > 0 and (inp.jump_on or H.flung > 0) else 42) * (.35 if H.atk and air and H.vy < 0 else 1.0); H.vy = maxf(H.vy, -19 if not H.diving else -21); if H.position.y > deep - 1.5: H.vy = minf(H.vy, 3) # no flying out of the picture
		# hands on the wall
		var wd := 0; if air: for s in [-1, 1]: if full(H.position.x + s * .42, H.position.y + 1.0) and full(H.position.x + s * .42, H.position.y + .3): wd = s
		if wd and signf(mx) == wd and H.vy < -3.2: H.vy = -3.2; H.face = Vector3(-wd, 0, 0); if randf() < dt * 14: Fx.sparks(H.position + Vector3(wd * .35, 1, 0), 1, Color(.8, .75, .65), 1.5, .1)
		if H.buf_jump > 0 and not through:
			if not air: up(H, 13.4)
			elif wd: up(H, 12.8); H.vel.x = -wd * top * 1.35; H.face = Vector3(-wd, 0, 0)
			elif H.jumps > 0: H.jumps -= 1; up(H, 12.0); Fx.ring(H.position - Vector3(0, .6, 0), .9, Color(.7, .95, 1), .3); H.act("dash", 1.4)
		if not inp.jump_on and H.vy > 6 and H.flung <= 0: H.vy = move_toward(H.vy, 6, dt * 60)
	var p0 := H.position; var v2 := Vector3(H.vel.x + H.kick.x, H.vy, 0) * dt; H.position = step(p0, v2, .3, 1.7)
	if H.vy < 0 and H.position.y > p0.y + v2.y + .0001:
		if H.foot <= 0 and H.vy < -9: Fx.sparks(H.position, 7, Color(.75, .7, .6), 3, .14); Fx.sound("tick", H.position, -6)
		H.vy = -1; H.foot = .1; H.jumps = 1; crumble(H.position)
		if hard(Vector2i(floori(H.position.x), floori(H.position.y - .5))) and not thorns.any(func(t): return absf(t.p.x - H.position.x) < 1.6): H.safe = H.position
	elif H.vy > 0 and H.position.y < p0.y + v2.y - .0001: H.vy = 0
	line(H, H.rope.p if H.rope else Vector3.INF)
	if H.position.y < -2.5: H.hurt_by(10, "the drop"); if not H.dead: H.position = H.safe + Vector3(0, 1.2, 0); H.vy = 6; H.vel = Vector3.ZERO; H.kick = Vector3.ZERO; H.inv = 1.4; H.jumps = 1; Fx.flash(H.position + Vector3(0, 1, 0), 2, Color(1, .8, .5)); if Fx.root.heroes.size() < 2: Fx.root.look = gaze(H.position, Vector3.ZERO)
func up(H: Hero, v: float) -> void: H.vy = v; H.buf_jump = 0; H.foot = 0; Fx.sound("dash", H.position, -9, 1.3); Fx.sparks(H.position, 5, Color(.8, .75, .65), 2.4, .12)
func aim_hook(H: Hero, a: Vector3) -> Dictionary: # the light that lies best where you point
	var b := {}; var bd := 1.25; var c := H.position + Vector3(0, 1, 0); for h in hooks: if h.off <= 0 and h.p.distance_to(c) < 13 and h.p.y > H.position.y + .8 and (lock < 0 or h.p.x > halls[lock].x0 and h.p.x < halls[lock].x1): var x: float = (a - c).angle_to(h.p - c) + h.p.distance_to(c) * .035 + h.p.distance_to(a) * .03; if x < bd: bd = x; b = h
	return b
# the hook goes to a light, or to a monster when you point at that: then you fly there and strike
func throw(H: Hero, a: Vector3, mx: float) -> void:
	var c := H.position + Vector3(0, 1, 0); var h := aim_hook(H, a); var e: Foe = null; var bd: float = (a - c).angle_to(h.p - c) - .1 if h else .7
	for f in Fx.root.foes: if f.live() and Fx.root.gap(f, H.position) < 10 and Fx.root.gap(f, H.position) > 1.6 and not full(f.position.x, f.position.y + f.y + .5): var x: float = (a - c).angle_to(f.position + Vector3(0, f.y + f.tall * .5, 0) - c); if x < bd: bd = x; e = f
	if e: H.prey = e; H.rope_cd = .6; H.atk = {}; H.act("dash", 1.0); Fx.sound("needle", H.position, 2, .8); Fx.glint(e.position + Vector3(0, e.y + e.tall * .5, 0), 1.6, Color(1, .8, .45)); return
	if not h: return
	H.rope = h; h.t = 0; H.jumps = 1; H.bumped = {}; H.rope_l = H.position.distance_to(h.p) - 1.7; Fx.sound("needle", H.position); Fx.sparks(h.p, 8, Color(1, .75, .35), 4, .13); H.act("hang", 1.0)
	var n := reach(H); var g := Vector3(n.y, -n.x, 0); var s := signf(mx) if mx else signf(h.p.x - H.position.x); var v := Vector3(H.vel.x, H.vy, 0); v += g * s * maxf(0, 10.0 - v.dot(g) * s); H.vel.x = v.x; H.vy = v.y # you always start with a swing
func reach(H: Hero) -> Vector3: var n: Vector3 = H.rope.p - H.position - Vector3(0, 1.7, 0); n.z = 0; return n.normalized() if n.length() > .05 else Vector3.UP
# a pendulum: the rope is reeled in to a good length, the stick drives you on, letting go throws you
func swing(H: Hero, dt: float, mx: float) -> void:
	var h: Dictionary = H.rope; h.t += dt; if h.t > 6: burn_out(h); loose_rope(H); return
	var far: float = (h.p - H.position - Vector3(0, 1.7, 0)).length(); var n := reach(H); var g := Vector3(n.y, -n.x, 0); var low: float = under(h.p).y; H.rope_l = move_toward(minf(H.rope_l, far), clampf(H.rope_l, 2.2, maxf(2.2, minf(5.2, h.p.y - low - 2.1) if low < h.p.y - 1 else 5.2)), dt * 11)
	var v := Vector3(H.vel.x, H.vy, 0) + Vector3(0, -30, 0) * dt + g * mx * 20 * dt; var out := v.dot(n); var pull := clampf((far - H.rope_l) * 14, 0, 15); if far > H.rope_l and out < pull: v += n * (pull - out)
	v = v.limit_length(17); H.vel = Vector3(v.x, 0, 0); H.vy = v.y; H.foot = 0; if absf(v.x) > 2: H.face = Vector3(signf(v.x), 0, 0)
	if v.length() > 9: H.trail_t = .1; if randf() < dt * 30: Fx.sparks(H.position + Vector3(0, .6, 0), 1, Color(1, .7, .35), 1.5, .11)
	if h.n: h.n.rotation.z = lerpf(h.n.rotation.z, clampf(-n.x * .3, -.3, .3), minf(1, dt * 6))
	if v.length() > 7: for e in Fx.root.foes.duplicate(): # whoever is in the way is kicked aside
		if e.live() and Fx.root.gap(e, H.position) < e.r + .6 and H.bumped.get(e, -1.0) < H.T: H.bumped[e] = H.T + .5; Fx.root.src = Fx.root.use("hit"); Fx.root.hit(e, 16 + v.length() * 1.7, {w = 1, po = 2.4, kn = 420, from = H.position - v.normalized()}); Fx.slash(H.position, H.face, 1.7, 4, H.w.c, v.y > 0); Fx.sound("heavy", H.position, -3)
	if H.buf_jump > 0: H.buf_jump = 0; loose_rope(H); H.vy = maxf(H.vy + 4, 11.5); Fx.sound("dash", H.position, -6)
func loose_rope(H: Hero) -> void:
	H.rope = {}; H.rope_cd = .1; H.vel.x *= 1.25; H.vy = maxf(H.vy, 4) * 1.15; H.flung = .35; H.jumps = 1; H.act("dash", .9)
func pounce(H: Hero, dt: float) -> void:
	var e := H.prey; var G := Fx.root; if not is_instance_valid(e) or not e.live() or H.dead: H.prey = null; line(H, Vector3.INF); return
	var to := e.position + Vector3(0, e.y + e.tall * .5 - 1, 0) - H.position; to.z = 0; var l := to.length(); var d := to.normalized(); H.inv = maxf(H.inv, .1); H.face = Vector3(signf(to.x) if absf(to.x) > .1 else H.face.x, 0, 0); H.vel = Vector3(d.x * 4, 0, 0); H.vy = 0; line(H, e.position + Vector3(0, e.y + e.tall * .5, 0)); H.ghost_t += dt; if H.ghost_t > .035: H.ghost_t = 0; G.ghost(H)
	var p0 := H.position; H.position = step(p0, d * minf(l, dt * 27), .3, 1.7); var stuck := H.position.distance_to(p0) < dt * 6
	if l > e.r + .9 + dt * 27 and not stuck: return
	H.prey = null; line(H, Vector3.INF); if stuck and l > e.r + 1.6: H.vy = 6; return
	G.src = G.use("hit"); H.snap(); H.act("atk_dash", 1.2); Fx.slash(H.position, H.face, 2.4, 4, H.w.c); H.trail_t = .2; G.hit(e, 38, {w = 1, po = 3, kn = 260}); Fx.quake(e.position + Vector3(0, 1, 0), .6); G.shake(.3); H.vy = 11.5; H.vel.x = -H.face.x * 2; H.foot = 0; H.jumps = 1; H.dashes = maxi(H.dashes, 1); H.inv = maxf(H.inv, .35)
func line(H: Hero, to: Vector3) -> void: # the rope itself
	if to == Vector3.INF: if is_instance_valid(H.rope_n): H.rope_n.visible = false; return
	if to == Vector3.INF: return
	if not is_instance_valid(H.rope_n): var m := StandardMaterial3D.new(); m.albedo_color = Color(.9, .6, .25); m.emission_enabled = true; m.emission = Color(1, .55, .18); m.emission_energy_multiplier = .8; m.metallic = .4; m.roughness = .4; H.rope_n = put(cyl(.035, .035, 1, 6), Transform3D(), m, false)
	var a := H.position + H.body.position + H.body.basis.orthonormalized() * Vector3(0, 1.9, .15); var d := to - a; H.rope_n.visible = true; H.rope_n.transform = Transform3D(Basis(Quaternion(Vector3.UP, d.normalized())).scaled_local(Vector3(1, maxf(.1, d.length()), 1)), (a + to) / 2)
func burn_out(h: Dictionary) -> void: h.off = 2.6; h.t = 0; Fx.sound("tick", h.p); Fx.sparks(h.p, 8, Color(1, .6, .2), 3, .14)
func crumble(p: Vector3) -> void: for x in [-.25, .25]: var k := Vector2i(floori(p.x + x), floori(p.y - .5)); if loose.has(k) and loose[k].t < 0: loose[k].t = 0; Fx.sound("tick", p, -4, .7)
func tick(dt: float) -> void:
	if town and L.id == "page": Street.tick(self, dt)
	var G := Fx.root; var now := Time.get_ticks_msec() * .001
	for k in loose:
		var l: Dictionary = loose[k]; if l.t < 0: continue
		l.t += dt; l.n.position.x = k.x + .5 + (sin(now * 60) * .04 if l.t < .55 else 0.0); if l.t > .55 and l.t < 5: l.t = 5; Fx.shards(l.n.position, 6, Color(.6, .4, .3), 3, .6); l.n.visible = false
		if l.t > 7.6: l.t = -1; l.n.visible = true
	for t in thorns:
		if t.timed: var ph := fmod(now + t.ph * .9, 1.8); t.up = move_toward(t.up, 1.0 if ph > .95 else 0.0, dt * (9 if ph > .95 else 5)); t.n.position.y = t.p.y - .62 * (1 - t.up) + (.12 if ph > .7 and ph < .95 else 0.0)
	for k in drawn: # the way is drawn while you run
		var l: Dictionary = drawn[k]; if l.t < 0:
			if G.heroes.any(func(h): return not h.dead and k.x + .5 - h.position.x < 7.4 and k.x + .5 - h.position.x > -3): l.t = 0; l.n.visible = true; l.n.scale.x = .02; pen(Vector3(k.x + .5, k.y + .9, .7))
		elif l.t < .3: l.t += dt; var g: float = clampf(l.t / .26, .02, 1); l.n.scale.x = g; l.n.position.x = k.x + g * .5
	if is_instance_valid(quill): quill.position = quill.position.lerp(pen_to, 1 - exp(-dt * 13)); quill.rotation.z = -.45 + sin(now * 23) * .12; pen_t -= dt; quill.scale = Vector3.ONE * 1.15 * clampf(pen_t * 3, .001, 1); quill.visible = pen_t > 0
	for s in springs: s.t = maxf(0, s.t - dt); var y: float = 1.0 - sin(clampf(s.t / .45, 0, 1) * PI) * .1 + (sin(s.t * 34) * s.t * 1.6); s.n.scale = Vector3(1, clampf(y, .4, 1.9), 1)
	for f in floods: flood(f, dt)
	for g in glass: g.n.rotation.y += dt * 2
	for h in hooks: if h.off > 0 or h.light.light_energy < 3: h.off -= dt; var on: float = 0.0 if h.off > 0 else 1.0; h.light.light_energy = move_toward(h.light.light_energy, 3.0 * on, dt * 9); h.ring.emission_energy_multiplier = 3 * on; h.ring.albedo_color = Color(1, .75, .3) if on else Color(.15, .12, .1)
	G.each(touches)
var pen_to := Vector3.ZERO; var pen_t := 0.0
func pen(p: Vector3) -> void:
	if not is_instance_valid(quill): quill = quill_(); quill.position = p + Vector3(-2, 5, 0)
	pen_to = p; pen_t = 1.1; Fx.sparks(p, 5, Color(.1, .06, .08), 2.5, .12); Fx.sound("tick", p, -10, 1.5)
const INK_V := 4.7 # you run 6.3
func flood(f: Dictionary, dt: float) -> void: # f.x: how far the ink has come
	var G := Fx.root; var L_: Array = G.standing(); if L_.is_empty(): return
	var last: float = L_.reduce(func(a, h): return minf(a, h.position.x), INF); var first: float = L_.reduce(func(a, h): return maxf(a, h.position.x), -INF)
	if not f.on:
		if f.x == -INF and first > f.x0 and first < f.x1:
			f.on = true; f.x = f.x0 - 8.5; var q := QuadMesh.new(); q.size = Vector2(40, 24); var m := ShaderMaterial.new(); m.shader = load("res://sh/inkflood.gdshader"); m.set_shader_parameter("wav", noise); f.n = put(q, at_(f.x - 20, 7, 1.6), m, false); f.m = m; G.hud.toast("She spilled the ink", "Run! Do not let it catch you."); G.shake(.6); Fx.sound("roar", Vector3(f.x, 5, 0), 0, .6); Fx.sound("slam", Vector3(f.x, 5, 0), 0, .7)
		return
	if f.has("end"): f.end += dt; f.m.set_shader_parameter("gone", f.end / 1.2); if f.end > 1.2: f.on = false; f.n.queue_free()
	if f.has("end"): return
	f.x = maxf(f.x + INK_V * dt, last - 8.5); f.n.position.x = f.x - 20 + 2.4; G.shake(clampf(.16 - (last - f.x) * .012, 0, .14))
	for h in L_: if h.position.x < f.x + .2: G.as_(h); h.inv = 0; h.hurt_by(16, "the ink"); h.kick = Vector3(9, 0, 0); h.vy = 8; h.inv = 1.2; f.x -= 6.5; Fx.shards(h.position + Vector3(0, 1, 0), 16, Color(.05, .04, .08), 7); break
	if last > f.x1: f.end = 0.0; Fx.sound("power", G.hero.position); G.gain(12, G.lead().position); G.each(func(): G.hero.heal(10)); G.hud.toast("You outran it", "12 glass, and a little light.")
func touches() -> void: # what this one hero runs into
	var G := Fx.root; var H: Hero = G.hero; var c := H.position + Vector3(0, .8, 0)
	for t in thorns:
		if t.up > .6 and absf(H.position.x - t.p.x) < .62 and H.position.y < t.p.y + .55 and H.position.y > t.p.y - .4 and H.inv <= 0 and H.dash_t <= 0: H.hurt_by(12, "thorns"); H.vy = 11; H.jumps = 1; if not t.timed and not H.dead: H.position = H.safe; H.vy = 3; H.vel = Vector3.ZERO; H.inv = 1.2
	for s in springs: if absf(H.position.x - s.p.x) < .72 and H.position.y < s.p.y + .5 and H.position.y > s.p.y - .2 and H.vy <= 2 and s.t < .25: s.t = .45; H.vy = 19.0; H.flung = .7; H.foot = 0; H.jumps = 1; H.diving = false; H.act("dash", 1.2); Fx.sound("bow", s.p, 2, .7); Fx.ring(s.p + Vector3(0, .6, 0), 1.4, Color(1, .6, .4), .35); Fx.sparks(s.p + Vector3(0, .7, 0), 10, Color(1, .7, .5), 5, .14)
	for g in glass.duplicate(): if g.p.distance_to(c) < 1.2: glass.erase(g); g.n.queue_free(); G.gain(1, H.position - Vector3(0, 1, 0)); Fx.sparks(g.p, 6, Color(.7, 1, .95), 3, .13)
	for p in candles: if p.distance_to(H.position) < 1.2 and p.distance_to(lit_at) > 1 and lock < 0: lit_at = p; for q in G.heroes: q.safe = p; if not q.dead: q.heal(6)
var lit_at := Vector3.INF
func _process(_dt: float) -> void: pass
