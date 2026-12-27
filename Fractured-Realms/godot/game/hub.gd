class_name Hub extends Realm
# The workshop between two runs: weapons on the tables, glass to spend, the book of earlier runs, the mirror that starts one
var G: Node3D; var arms := {}
func _init(g: Node3D) -> void: G = g; super({id = "hub", dry = 1, halls = [[Vector3.ZERO, 13.0, 6]]}); start = Vector3(0, .2, 5.4)
func solid(p: Vector3, x: float, z: float, a := 0.0) -> void: blocks_.append({c = p, x = x, z = z, a = a})
func _ready() -> void:
	super(); var y := .2
	for l in halls[0].lamps: set_lamp(l, true)
	var who_: Array = G.seats.map(func(q): return q.cls) if G.seats else [G.cls]; var all_ := []; for c in who_: for n in Data.ARMS[c]: if n not in all_: all_.append(n)
	for s in 2:
		var x: float = -3.75 if s == 0 else 3.75; Things.model(self, "table", Vector3(x, y, -2.3)); solid(Vector3(x, y, -2.3), 2.65, .98); Things.model(self, "lustre", Vector3(x, 6.6, -2.6), 0, 1.0, 6); Things.lamp(self, Vector3(x, 3.6, -1.6), Color(1, .66, .34), 4.2, 7.5); put(cyl(.03, .03, 9, 5), at_(x, 11, -2.6), dark)
		var lot: Array = all_.slice(s * 6, s * 6 + 6); var gap_: float = 1.55 if lot.size() < 4 else .84 # yours alone: three of them, with room round each
		if lot.is_empty(): spells(x, y)
		for i in lot.size():
			var n: String = lot[i]; var p := Vector3(x + (i - (lot.size() - 1) / 2.0) * gap_, y + 1.5, -2.15); var o := Node3D.new(); o.position = p; add_child(o); var m: Node3D = Things.model(o, n, Vector3.ZERO); arms[n] = {o = o, m = m, up = 0.0, tip = tip(o, n)}; lay(n)
			if not Save.owned(n): price(o, n)
			var spot := {p = Vector3(p.x, y, -.95), r = .62, w = n}; spot.f = pick.bind(n); spots.append(spot)
	# the mirror where a run begins
	Things.model(self, "mirror", Vector3(0, y, -8.6), 0, 1.25, 7); solid(Vector3(0, y, -8.6), 1.1, .4); Things.lamp(self, Vector3(0, y + 2.4, -7.0), Color(.55, .95, 1), 4, 7)
	for s in [-1, 1]: Things.model(self, "gargoyle", Vector3(s * 2.6, y, -8.7), -s * .35, 1.15); solid(Vector3(s * 2.6, y, -8.7), .7, .6)
	spots.append({p = Vector3(0, y, -7.6), r = 1.7, n = "The broken window", t = "Every pane is a way in. Choose where you begin.", act = "Choose a realm", i = 21, f = func(): G.realms(true)})
	Things.model(self, "altar", Vector3(-9.6, y, 2.6), PI / 2 - .2, 1.05, 5); solid(Vector3(-9.6, y, 2.6), 1.5, .75, PI / 2 - .2); Things.lamp(self, Vector3(-8.4, y + 2.2, 2.8), Color(1, .6, .3), 2.6, 5); spots.append({p = Vector3(-8.1, y, 2.8), r = 1.6, n = "The kiln altar", t = "Melt the glass you brought home into more light, more flasks, more luck.", act = "Spend glass", i = 24, f = func(): G.hud.shop()})
	Things.model(self, "book", Vector3(9.4, y, 2.6), -PI / 2 + .3, 1.05, 5); solid(Vector3(9.4, y, 2.6), .55, .55); Things.lamp(self, Vector3(8.3, y + 2.2, 3.0), Color(1, .8, .5), 2.2, 4.5); spots.append({p = Vector3(8.2, y, 2.8), r = 1.5, n = "The book", t = "Every run you made is written here.", act = "Read", i = 29, f = func(): G.hud.book()})
	# the anvil, still hot
	var iron := StandardMaterial3D.new(); iron.albedo_color = Color(.13, .14, .16); iron.metallic = .8; iron.roughness = .38; var at0 := Vector3(-8.7, y, -3.2); put(glue([[cyl(.62, .56, .75, 9), at_(0, .37, 0)]]), Transform3D(Basis(), at0), wood()); put(glue([[box(.62, .2, .46), at_(0, .84, 0)], [box(.36, .2, .3), at_(0, 1.02, 0)], [box(1.05, .24, .44), at_(0, 1.23, 0)], [cyl(.2, .02, .62, 10), Transform3D(Basis(Vector3.BACK, PI / 2), Vector3(-.82, 1.24, 0))]]), Transform3D(Basis(Vector3.UP, .5), at0), iron)
	var hot := MeshInstance3D.new(); hot.mesh = box(.6, .05, .1); var hm := StandardMaterial3D.new(); hm.emission_enabled = true; hm.emission = Color(1, .36, .08); hm.emission_energy_multiplier = 3; hot.material_override = hm; hot.position = at0 + Vector3(.1, 1.38, 0); hot.rotation.y = .7; add_child(hot); var h := Things.model(self, "maul", at0 + Vector3(.85, .75, .3), 0, 1.0); h.rotation = Vector3(0, .4, 1.25); solid(at0, .8, .6); Things.lamp(self, at0 + Vector3(.6, 2.0, .8), Color(1, .45, .15), 3, 5.5); var f := Fx.flame(.5); f.position = at0 + Vector3(0, 1.45, 0); add_child(f)
	spots.append({p = at0 + Vector3(1.2, 0, .6), r = 1.6, n = "The anvil", t = "Forge a weapon you own. It hits harder in every run from now on.", act = "Forge", i = 35, f = func(): G.hud.smith()})
	# the wardrobe, with a few coats out
	Things.model(self, "shelf", Vector3(8.9, y, -3.4), -.95, .95); solid(Vector3(8.9, y, -3.4), 1.1, .55, -.95); Things.lamp(self, Vector3(7.6, y + 2.3, -2.4), Color(1, .75, .5), 2.4, 5); var rack := [[Color(.42, .03, .05), -.8], [Color(.05, .06, .26), 0.0], [Color(.42, .27, .05), .8]]
	for q in rack: var o := Vector3(10.2, y, -.7 + q[1] * 1.0); put(cyl(.05, .05, 1.7, 6), at_(o.x, y + .85, o.z), wood()); var m := StandardMaterial3D.new(); m.albedo_color = q[0]; m.roughness = .9; put(cyl(.42, .2, 1.15, 9), at_(o.x, y + 1.05, o.z), m); put(cyl(.17, .1, .2, 8), at_(o.x, y + 1.72, o.z), wood()); solid(o, .4, .4)
	spots.append({p = Vector3(7.9, y, -2.4), r = 1.7, n = "The wardrobe", t = "Every coat changes what you can do.", act = "Try on coats", i = 33, f = func(): G.hud.wardrobe()})
	Things.model(self, "shelf", Vector3(-6.6, y, -7.6), .75, .85); solid(Vector3(-6.6, y, -7.6), 1.0, .5, .75); spots.append({p = Vector3(-5.6, y, -6.5), r = 1.4, n = "The faces", t = "Go as somebody else.", act = "Change hero", i = 27, f = func(): (G.choose() if G.seats.is_empty() else G.hud.lobby())})
	Things.model(self, "chest", Vector3(6.6, y, -7.4), -.7, 1.0); solid(Vector3(6.6, y, -7.4), .8, .6, -.7); spots.append({p = Vector3(5.7, y, -6.4), r = 1.4, n = "Vows", t = "How hard it will be, and what you promise for more glass.", act = "Choose", i = 27, f = func(): G.hud.oath()})
	Story.workshop(self)
	var n: int = Web.left(); spots.append({p = Vector3(0, y, 2.4), r = 1.5, n = "Your pattern", t = "%d %s to set. They change how you fight in every run." % [n, "pane" if n == 1 else "panes"] if n else "Every boss leaves a pane to set here.", act = "Set panes", i = 21, f = func(): G.hud.pattern()})
	# somebody lives here
	var k := Decor.mat(self, Color(.62, .5, .42), .3, 0.0, 0.0); Decor.piece(self, "rug_oval_A", Vector3(-4.7, y + .01, 7.2), .6, 1.5, Decor.mat(self, Color(.42, .1, .09), .85, 0.0, 0.0), false); Decor.piece(self, "armchair", Vector3(-6.2, y, 6.6), 2.3, .85, k); Decor.piece(self, "armchair", Vector3(-3.6, y, 8.6), 3.0, .85, k); Decor.piece(self, "cabinet_medium_decorated", Vector3(10.9, y, 6.0), -PI / 2 - .3, 1.3, k); Decor.piece(self, "barrel_large", Vector3(-11.0, y, -1.1), 0, .8, k); Decor.piece(self, "barrel_small_stack", Vector3(-10.9, y, -4.8), .8, .8, k); Decor.piece(self, "crates_stacked", Vector3(6.6, y, 8.6), 2.6, .7, k); Decor.piece(self, "coin_stack_large", Vector3(-10.4, y, 5.2), 0, .7, k); Decor.piece(self, "candle_triple", Vector3(-5.2, y, 8.2), 0, .8, Decor.mat(self), false); Things.lamp(self, Vector3(-4.2, y + 1.4, 7.4), Color(1, .6, .3), 2.2, 5); Decor.piece(self, "shelf_B_large_decorated", Vector3(3.2, y, 9.9), PI, 1.5, k)
# whoever plays alone finds the spells they know on the other table, each burning in its own glass
var glows := {}
func spells(x: float, y: float) -> void:
	var L: Array = G.suited(G.cls)[1]; for k in G.spells(): if k not in L: L.append(k)
	L = L.slice(0, 7); for i in L.size():
		var k: String = L[i]; var p := Vector3(x + (i - (L.size() - 1) / 2.0) * .72, y + 1.62, -2.2); var o := Node3D.new(); o.position = p; add_child(o); put(cyl(.17, .13, .1, 12), at_(p.x, y + 1.38, p.z), wood())
		var b := MeshInstance3D.new(); b.mesh = SphereMesh.new(); b.mesh.radius = .3; b.mesh.height = .6; b.material_override = Fx.mat("globe"); b.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; o.add_child(b)
		var s := Sprite3D.new(); s.texture = load("res://ui/i%d.webp" % Data.SPELL_I[k]); s.pixel_size = .42 / s.texture.get_width(); s.billboard = BaseMaterial3D.BILLBOARD_ENABLED; s.no_depth_test = false; s.position = Vector3(0, .42, .1); o.add_child(s); glows[k] = {o = o, b = b, y = p.y}
		var W: Array = Hero.AB[k]; spots.append({p = Vector3(p.x, y, -.95), r = .5, n = W[0], t = "%s Again after %d seconds.%s" % [W[1], W[2], " Recommended for the %s." % G.HEROES[G.cls].n if k in G.suited(G.cls)[1] else ""], act = "Take this spell", i = Data.SPELL_I[k], f = learn.bind(k), sp = k})
func learn(k: String) -> void: G.spell = k; G.picked = k; Fx.sound("power"); Fx.rise(G.hero.position, Color(.5, .85, 1)); G.hero.act("cast", 1.2, true); G.hud.toast(Hero.AB[k][0], "This spell goes in with you.")
func dais(p: Vector3) -> void: # where you look at whoever goes in
	var o := Node3D.new(); o.name = "dais"; o.position = p; add_child(o); var m := MeshInstance3D.new(); m.mesh = glue([[cyl(1.62, 1.55, .16, 40), at_(0, .08, 0)], [cyl(1.36, 1.3, .14, 40), at_(0, .23, 0)], [cyl(1.12, 1.06, .12, 40), at_(0, .36, 0)]]); m.material_override = smat(Color(.62, .66, .64)); o.add_child(m)
	var gold := StandardMaterial3D.new(); gold.albedo_color = Color(.75, .5, .2); gold.metallic = .9; gold.roughness = .3; gold.emission_enabled = true; gold.emission = Color(.5, .26, .06); var r := MeshInstance3D.new(); var t := TorusMesh.new(); t.inner_radius = 1.0; t.outer_radius = 1.045; r.mesh = t; r.material_override = gold; r.position.y = .42; r.scale.y = .4; o.add_child(r)
	for q in [[Vector3(-2.4, 3.6, 3.2), Color(1, .84, .66), 3.4, 26.0], [Vector3(2.2, 3.2, -2.4), Color(.5, .85, 1), 7.0, 30.0]]: var s := SpotLight3D.new(); o.add_child(s); s.position = q[0]; s.look_at_from_position(p + q[0], p + Vector3(0, 1.3, 0)); s.light_color = q[1]; s.light_energy = q[2]; s.spot_range = 9; s.spot_angle = q[3]; s.shadow_enabled = q[0].z > 0
	for i in 6: var a := PI * (.62 + i * .152) if i < 3 else PI * (.08 + (i - 3) * .152); var c := Vector3(cos(a), 0, -sin(a)) * 1.46; var k := Decor.piece(self, "candle_triple", p + c + Vector3(0, .16, 0), i * 1.3, .8, Fx.mat("wax"), false); for q in [Vector3(0, .60, 0), Vector3(.18, .54, .12), Vector3(.21, .76, -.04)]: var f := MeshInstance3D.new(); f.mesh = Fx.quad; f.material_override = Fx.mat("candle"); f.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; f.position = q; f.scale = Vector3.ONE * .17; k.add_child(f)
func wood() -> StandardMaterial3D: var m := StandardMaterial3D.new(); m.albedo_color = Color(.2, .12, .07); m.roughness = .75; return m
func lay(n: String) -> void: # on its side, the handle towards you
	var m: Node3D = arms[n].m; m.basis = Basis(Vector3.UP, PI / 2) * Basis(Vector3.RIGHT, PI / 2) * Basis.from_scale(Vector3.ONE * (1.55 if n not in ["scythe", "anchor", "staff", "spear", "pole", "brush", "blowpipe", "greatpane", "censer"] else 1.25)); m.position = Vector3(0, .04, .25)
func tip(o: Node3D, n: String) -> Label3D: var t := Label3D.new(); t.text = Data.WAY[n][0]; t.font = Fx.font; t.font_size = 40; t.outline_size = 14; t.pixel_size = .005; t.modulate = Color(1, .8, .4); t.billboard = BaseMaterial3D.BILLBOARD_ENABLED; t.position = Vector3(0, .6, .1); o.add_child(t); return t
func price(o: Node3D, n: String) -> void:
	for i in Hero.all_meshes(o): i.set_instance_shader_parameter("flash", Color(.01, .02, .025, .85))
	var t := Label3D.new(); t.name = "price"; t.text = str(Data.LOCKED[n]); t.font = Fx.font; t.font_size = 60; t.outline_size = 16; t.pixel_size = .005; t.modulate = Color(.6, 1, .95); t.billboard = BaseMaterial3D.BILLBOARD_ENABLED; t.position = Vector3(0, .5, .5); o.add_child(t)
func pick(n: String) -> void:
	if n not in Data.ARMS[G.cls]: Fx.sound("growl", G.hero.position, -4); G.hud.toast("It will not let you lift it", "Only the %s can." % G.HEROES[Data.owner_of(n)].n); return
	if not Save.owned(n):
		if not Save.unlock(n): Fx.sound("growl", G.hero.position, -4); G.hud.toast("Not enough glass", "This one costs %d. You have %d." % [Data.LOCKED[n], Save.glass()]); return
		arms[n].o.get_node("price").queue_free(); Fx.sound("power"); Fx.sparks(arms[n].o.position, 24, Color(.6, 1, .95), 5, .2)
	G.weapon = n; G.hero.take(n); G.hero.act("atk0" if Hero.W[n].k in ["melee", "maul"] else "shoot"); G.hero.trail_t = .5; Fx.sound("swing", G.hero.position); G.hud.popup(G.near)
func _process(dt: float) -> void:
	super(dt); for n in arms: # gold letters over what suits you, and no prices while you choose who goes in
		var a: Dictionary = arms[n]; if a.o.has_node("price"): a.o.get_node("price").visible = G.state != "choose"
		if a.tip: a.tip.visible = G.state == "hub" and G.weapon != n
	if G.state != "hub": return
	for k in glows: var g: Dictionary = glows[k]; g.o.position.y = g.y + (.14 if G.spell == k else 0.0) + sin(Time.get_ticks_msec() * .002 + g.o.position.x * 3) * .02; g.b.set_instance_shader_parameter("col", Color(1, .75, .35) if G.spell == k else Color(.4, .7, .9))
	for n in arms: # the one you look at lifts off the table and turns; the one you carry is gone from it
		var a: Dictionary = arms[n]; var on: bool = G.near.get("w", "") == n or G.heroes.any(func(h): return h != G.hero and h.own.get("near", {}).get("w", "") == n); a.up = move_toward(a.up, 1.0 if on else 0.0, dt * 4); a.o.visible = G.weapon != n; var u: float = smoothstep(0, 1, a.up); a.o.position.y = 1.7 + u * .75; a.o.rotation.y = (a.o.rotation.y + dt * 1.6) if on else lerp_angle(a.o.rotation.y, 0.0, dt * 6); a.o.rotation.x = u * .5
		if Save.owned(n): for i in Hero.all_meshes(a.m): i.set_instance_shader_parameter("flash", Color(1, .9, .7, u * .08))
