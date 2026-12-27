class_name Screens extends Hud
# the bigger menus: realms, bag, anvil, wardrobe, settings, buttons
var ear := {} # which button is being chosen right now: {a action, pad, back}
func mark(b: Button, on: bool) -> Button:
	if on: b.add_theme_stylebox_override("normal", pane(Color(.4, .25, .2), GOLD, 2, 10))
	return b
func name_box(w: float) -> Control:
	var r := row(10); r.add_child(label("Your name", 20, DIM)); var e := LineEdit.new(); e.max_length = 14; e.text = Save.who(); e.placeholder_text = "Nobody yet"; e.custom_minimum_size = Vector2(w, 44); e.add_theme_stylebox_override("normal", pane(Color(.02, .06, .065, .95), Color(.2, .34, .33), 2, 8)); e.add_theme_stylebox_override("focus", pane(Color(0, 0, 0, 0), GOLD, 2, 8)); e.add_theme_font_size_override("font_size", 23)
	e.text_changed.connect(func(t: String): Save.put("name", t.strip_edges())); e.text_submitted.connect(func(_t): e.release_focus()); r.add_child(e); return r
func shade(a := .6) -> void: var c := ColorRect.new(); c.color = Color(.004, .012, .016, a); full(c); menu.add_child(c)

# ---------- which pane next ----------
func tapped(got: Array, i: int, fresh: bool) -> void: # with a thumb the first tap tells about a realm, the second goes in
	if G.touch and got[0] != i and not G.bot: got[0] = i; return
	G.step_into(i, fresh)
func realms(fresh: bool) -> void:
	open(); shade(.86); var v := col(16); at(v, 0, 0, .5, .5); v.set_meta("fit", 1); menu.add_child(v); var t := label("Where does the mirror lead?", 56 if not G.touch else 42, GOLD, true); t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(t); var g := GridContainer.new(); var vw: float = menu.size.x; g.columns = 7 if vw > 1700 else 6; var sz := Vector2(1, .72) * minf(300, (vw - 60) / g.columns - 20); g.add_theme_constant_override("h_separation", 20); g.add_theme_constant_override("v_separation", 20); v.add_child(g); var info := col(2); var a := label("", 34, PALE, true); var b := text("", 1180, 21, PALE); var c := text("", 1180, 19, GOLD); for l in [a, b, c]: l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; info.add_child(l)
	info.custom_minimum_size.y = 120; var one: Button; var got := [-1]
	for i in Data.LEVELS.size():
		if Data.LEVELS[i].id in Data.HELD and not G.bot: continue
		var D: Dictionary = Data.LEVELS[i]; var ok: bool = G.open_pane(D.id); var whole: bool = D.id in G.panes; var x := button("", tapped.bind(got, i, fresh)); x.custom_minimum_size = sz; x.clip_contents = true; x.disabled = not ok; for q in ["normal", "disabled", "hover", "pressed"]: x.add_theme_stylebox_override(q, pane(Color(.02, .05, .055), GOLD if q == "hover" else (D.c.darkened(.35) if ok else Color(.12, .18, .18)), 4 if q == "hover" else 3, 0))
		var p := pic(realm_pic(D.id), 0, 0, true); full(p); p.offset_left = 4; p.offset_top = 4; p.offset_right = -4; p.offset_bottom = -4; p.modulate = Color.WHITE if ok else Color(.24, .28, .3); x.add_child(p); var sh := ColorRect.new(); sh.color = Color(.004, .012, .016, .72); sh.mouse_filter = Control.MOUSE_FILTER_IGNORE; x.add_child(sh); sh.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE); sh.offset_top = -58; sh.offset_left = 4; sh.offset_right = -4; sh.offset_bottom = -4
		var n := label(D.n, 25, PALE if ok else DIM, true); at(n, 14, -22, 0, 1); x.add_child(n); var m := label("Whole again" if whole else ("" if ok else "After four panes"), 16, GOLD if whole else DIM); at(m, 14, -7, 0, 1); x.add_child(m); if not m.text: at(n, 14, -14, 0, 1)
		var tell := func(): a.text = D.n; b.text = D.s; c.text = "Boss: %s. %s%s" % [Foe.K[D.boss].n, D.how, " Tap again to go in." if G.touch and ok else ""]
		x.mouse_entered.connect(tell); x.focus_entered.connect(tell); g.add_child(x); if ok and not one: one = x; tell.call()
		x.pivot_offset = sz / 2; x.modulate.a = 0; x.create_tween().tween_property(x, "modulate:a", 1.0, .25).set_delay(.05 * i)
	v.add_child(info); var r := row(30); r.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(r); r.add_child(label("%d of %d panes whole. The more you mend first, the harder the next one, and the more glass it gives." % [G.depth(), Data.LEVELS.size() - Data.HELD.size()], 19, DIM)); r.add_child(button("Not yet", G.shut, 22)); first(one)

# ---------- what you carry ----------
func bag() -> void:
	open(); shade(.7); var play: bool = G.was == "play"; var H: Hero = G.hero; var P := PanelContainer.new(); at(P, 0, 0, .5, .5); menu.add_child(P); ornate(P); var o := row(34); P.add_child(o); var L := col(9); o.add_child(L); var D: Dictionary = H.D
	var p := pic("res://ui/p-%s.webp" % G.cls, 300, 230, true); L.add_child(p); L.add_child(label(H.called(), 40, GOLD, true)); if H.called() != D.n: L.add_child(label("The " + D.n, 19, DIM))
	var u := H.up; var g := GridContainer.new(); g.columns = 2; g.add_theme_constant_override("h_separation", 26); g.add_theme_constant_override("v_separation", 3); L.add_child(g); var C: Dictionary = G.coat()
	for q in [["Light", "%d of %d" % [ceili(H.hp), roundi(H.mhp)]], ["Damage", "%d%%" % (u.dmg * (1 + .08 * G.forged + G.better("dmg")) * 100)], ["Double hits", "%d%%" % ((u.crit + G.better("crit")) * 100)], ["Speed", "%d%%" % (float(D.sp) * u.speed * 100)], ["Dashes", str(maxi(1, int(D.da) + int(u.dash)))], ["Light from kills", str(snappedf(u.leech + G.better("leech"), .1))], ["Blows you feel", "%d%%" % (u.take * 100)], ["Flasks", "%d of %d" % [G.flasks, G.most_flasks()]], ["Coat", C.n]]: g.add_child(label(q[0], 19, DIM)); g.add_child(label(str(q[1]), 20, PALE))
	var M := col(10); o.add_child(M); M.add_child(label("Weapons", 32, PALE, true)); var one: Button
	for i in 3:
		var n: String = G.weapon if i == 0 else (G.bag[i - 1] if i <= G.bag.size() else ""); var b := button("", func(): if i: G.bag[i - 1] = G.weapon; G.weapon = n; H.take(n); Fx.sound("power"); bag()); b.custom_minimum_size = Vector2(430, 96); mark(b, i == 0); b.disabled = n == ""; M.add_child(b); if i == 0: one = b
		if n and play and G.bag: var x := button("Drop", func(): G.drop(n); bag(), 17); at(x, -8, 8, 1, 0); b.add_child(x)
		var r := row(14); full(r); r.offset_left = 12; r.mouse_filter = Control.MOUSE_FILTER_IGNORE; b.add_child(r); if n == "": r.add_child(label("Empty. Leaders and chests drop them.", 19, DIM)); continue
		r.add_child(pic("res://ui/w-%s.webp" % n, 80, 80)); var c := col(0); c.alignment = BoxContainer.ALIGNMENT_CENTER; r.add_child(c); var mk: Dictionary = G.made.get(n, {}); var lv := Save.forged(n); c.add_child(label(Loot.name_(n, mk) + ("  +%d" % lv if lv else ""), 26, Loot.colour(mk) if mk else Hero.W[n].c.lightened(.3), true)); var say_ := text(", ".join(["%d a second" % Loot.worth(n, mk)] + Loot.words(mk)) + (". " + Loot.NAMED[n].t if mk.get("r", 0) == 3 else ""), 320, 15, PALE if mk else DIM); c.add_child(say_); c.add_child(label(("In your hand" if i == 0 else "Take it in your hand") + ".  " + Data.WAY[n][0], 16, GOLD))
	var fr := row(10); M.add_child(fr) # what is set in strike, special and spell
	for s in Loot.SLOTS:
		var k: String = G.facets[s]; var c := row(6); c.custom_minimum_size.x = 136; c.add_child(badge(Loot.FACETS[k].i if k else 28, 34)); var cc := col(-3); cc.add_child(label(Loot.SLOTS[s], 14, DIM)); cc.add_child(label(Loot.FACETS[k].n if k else "no facet", 16, Loot.FACETS[k].c if k else DIM)); c.add_child(cc); if not k: c.modulate.a = .5
		fr.add_child(c); c.tooltip_text = (Loot.FACETS[k].t if s == "hit" else Loot.FACETS[k].s) if k else ""
	M.add_child(label("Spells you know", 32, PALE, true)); var gs := GridContainer.new(); gs.columns = 6; M.add_child(gs); var what := text("", 430, 18, PALE); what.custom_minimum_size.y = 74; var ks: Array = G.known.map(func(k): return "spell:" + k); var top: int = G.advice(ks)[0]; var tell := func(k: String): what.text = "%s: %s Again after %d seconds." % [Hero.AB[k][0], Hero.AB[k][1], Hero.AB[k][2] * u.cd] + ("\nRecommended: %s." % G.advise("spell:" + k)[1] if "spell:" + k == ks[top] else "")
	for k in G.known:
		var b := button("", func(): G.spell = k; G.picked = k if not play else G.picked; Fx.sound("power"); bag()); b.custom_minimum_size = Vector2(66, 66); mark(b, k == G.spell); var im := badge(Data.SPELL_I[k], 54); im.position = Vector2(6, 6); b.add_child(im); if "spell:" + k == ks[top]: b.draw.connect(func(): b.draw_colored_polygon(PackedVector2Array([Vector2(56, -4), Vector2(66, 8), Vector2(56, 20), Vector2(46, 8)]), GOLD))
		b.mouse_entered.connect(tell.bind(k)); b.focus_entered.connect(tell.bind(k)); gs.add_child(b)
	M.add_child(what); tell.call(G.spell); var R := col(6); o.add_child(R); R.add_child(label("Lights you carry", 32, PALE, true)); var sc := ScrollContainer.new(); sc.custom_minimum_size = Vector2(390, 520); sc.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; R.add_child(sc); var li := col(8); sc.add_child(li); var seen := {}; for b in G.boons: seen[b] = seen.get(b, 0) + 1
	if seen.is_empty(): li.add_child(text("None yet. After every hall you choose one of three." if play else "In the workshop you carry none. They come back with every run.", 370, 19))
	for k in seen: li.add_child(line(Data.BOONS[k].i, Data.BOONS[k].n + (" x%d" % seen[k] if seen[k] > 1 else ""), Data.BOONS[k].t, PALE))
	for k in G.curses: li.add_child(line(Data.CURSES[k].i, Data.CURSES[k].n, Data.CURSES[k].t, Color(1, .45, .4)))
	if rivals().size() > 1: M.add_child(button("Compare weapons", compare, 22))
	var x := button("Close", G.shut, 24); R.add_child(x); first(one)
func rivals() -> Array: # what you can choose from now: in the workshop all your own, in a run what you carry and what lies at your feet
	var L: Array = [[G.weapon, G.made.get(G.weapon, {}), "In your hand"]]
	if G.was == "hub": for n in Data.ARMS[G.cls]: if n != G.weapon: L.append([n, {}, "Yours" if Save.owned(n) else "Costs %d glass" % Data.LOCKED[n]])
	if G.was != "hub": for n in G.bag: L.append([n, G.made.get(n, {}), "In your bag"])
	if G.was != "hub" and G.near.has("found"): L.append([G.near.w, G.near.get("made", {}), "At your feet"])
	return L.slice(0, 4)
func to_hand(n: String) -> void:
	if G.was != "hub": G.bag[G.bag.find(n)] = G.weapon
	G.weapon = n; G.hero.take(n); Fx.sound("power"); compare()
func compare() -> void:
	open(); shade(.7); var L := rivals(); var v := box("Which weapon?"); var w := 230 if L.size() < 4 else 200; var g: GridContainer = versus(L, w); g.add_theme_constant_override("h_separation", 34); v.add_child(g); var one: Button
	g.add_child(label("Good for", 19, DIM)); for q in L: var c := col(2); g.add_child(c); c.add_child(label(Data.WAY[q[0]][0], 20, GOLD)); c.add_child(text(Data.WAY[q[0]][1], w, 16, PALE))
	g.add_child(label("Special", 19, DIM)); for q in L: var c := col(2); g.add_child(c); c.add_child(label(Hero.W[q[0]].sp, 20)); c.add_child(text(Hero.W[q[0]].spt, w, 15)); for t in Loot.words(q[1]): c.add_child(label("+ " + t, 16, Loot.colour(q[1])))
	g.add_child(Control.new()); for i in L.size():
		var n: String = L[i][0]; var can: bool = i > 0 and L[i][2] in ["Yours", "In your bag"]; var b := button("Take it" if can else L[i][2], to_hand.bind(n), 20); b.disabled = not can; mark(b, i == 0); g.add_child(b); if can and not one: one = b
	var x := button("Back", bag, 24); v.add_child(x); first(one if one else x)
func line(i: int, a: String, b: String, c: Color) -> Control: var r := row(12); r.add_child(badge(i, 50)); var v := col(0); v.add_child(label(a, 22, c)); v.add_child(text(b, 300, 16)); r.add_child(v); return r

# ---------- the large map ----------
func chart() -> void:
	open(); shade(.72); var P := PanelContainer.new(); at(P, 0, 0, .5, .5); menu.add_child(P); ornate(P); var v := col(10); P.add_child(v); v.add_child(label(G.L.n, 46, GOLD, true)); v.add_child(label("Hall %d of %d" % [maxi(0, G.hall) + 1, G.realm.halls.size()] + ("" if G.foes.is_empty() else ".  %d left in this one" % (G.foes.size() + G.queue.size())), 21, DIM)); var c := Chart.new(); c.G = G; c.large = true; c.custom_minimum_size = Vector2(1180, 560); v.add_child(c)
	var r := row(26); r.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(r); for q in [[Color(1, .95, .8), "You"], [Chart.FOE, "Monsters"], [Color(1, .7, .3), "Lights to hook on to" if G.L.has("hook") else "Lamps"], [GOLD, "The way on"]]: var h := row(8); var d := ColorRect.new(); d.color = q[0]; d.custom_minimum_size = Vector2(14, 14); d.size_flags_vertical = Control.SIZE_SHRINK_CENTER; h.add_child(d); h.add_child(label(q[1], 19, PALE)); r.add_child(h)
	var b := button("Close", G.shut, 24); v.add_child(b); first(b)

# ---------- the anvil ----------
func smith() -> void:
	G.state = "shop"; open(); shade(.45); var v := box("The anvil"); v.add_child(purse()); var g := GridContainer.new(); g.columns = 4; g.add_theme_constant_override("h_separation", 12); g.add_theme_constant_override("v_separation", 12); v.add_child(g); var one: Button; var L: Array = Data.ARMS[G.cls].filter(Save.owned); L.sort_custom(func(a, b): return a == G.weapon and b != a)
	for n in L:
		var lv := Save.forged(n); var top := lv >= Data.FORGE; var cost: int = Data.forge_price(lv); var can: bool = not top and Save.glass() >= cost; var S := stats(n); var b := button("", func(): if Save.forge(n): Fx.sound("slam"); Fx.sound("bell", Vector3.INF, -6, 1.8); G.forged = Save.forged(G.weapon); smith()); b.custom_minimum_size = Vector2(318, 122); b.disabled = not can; if n == G.weapon: mark(b, true)
		var r := row(10); full(r); r.offset_left = 10; r.mouse_filter = Control.MOUSE_FILTER_IGNORE; b.add_child(r); r.add_child(pic("res://ui/w-%s.webp" % n, 84, 84)); var c := col(1); c.alignment = BoxContainer.ALIGNMENT_CENTER; r.add_child(c); c.add_child(label(Hero.W[n].n, 22, Hero.W[n].c.lightened(.3), true)); c.add_child(label("%d a second" % (S[0] * (1 + .08 * lv)) + ("" if top else ", then %d" % (S[0] * (1.08 + .08 * lv))), 17, PALE)); var d := row(3); c.add_child(d); for i in Data.FORGE: var p := PanelContainer.new(); p.custom_minimum_size = Vector2(15, 9); p.add_theme_stylebox_override("panel", full_pip if i < lv else empty_pip); d.add_child(p)
		c.add_child(label("Perfect" if top else "%d glass" % cost, 18, GOLD if top else (Color(.7, 1, .95) if can else DIM))); r.modulate.a = 1.0 if can or top else .6; g.add_child(b); if can and not one: one = b
	v.add_child(text("Every blow of the hammer: 8% more damage, for good, in every run.", 900, 19)); var x := button("Back to the workshop", G.leave, 24); v.add_child(x); first(one if one else x)
func purse() -> Control: var c := row(8); c.alignment = BoxContainer.ALIGNMENT_CENTER; c.add_child(badge(24, 40)); c.add_child(label("%d glass" % Save.glass(), 30, Color(.7, 1, .95))); return c

# ---------- how hard, and what you promise ----------
func oath(at_ := "") -> void:
	G.state = "shop"; open(); shade(.45); var v := box("Vows"); var M := row(12); M.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(M); var one: Button
	for k in G.MODES: var b := button(k, func(): G.mode = k; G.save("mode", k); Fx.sound("ui"); oath(k), 26); b.custom_minimum_size = Vector2(222, 62); mark(b, k == G.mode); M.add_child(b); if k == (at_ if at_ else G.mode): one = b
	var how: Array = G.MODES[G.mode]; v.add_child(text("%s: their blows count %d%%, their lives %d%%." % [G.mode, how[0] * 100, how[1] * 100], 924, 19)); v.add_child(HSeparator.new())
	var g := GridContainer.new(); g.columns = 2; g.add_theme_constant_override("h_separation", 12); g.add_theme_constant_override("v_separation", 12); v.add_child(g)
	for k in Data.VOWS:
		var V: Dictionary = Data.VOWS[k]; var on: bool = G.vowed(k); var b := button("", swear.bind(k)); b.custom_minimum_size = Vector2(456, 104); mark(b, on); g.add_child(b); if k == at_: one = b
		var r := row(14); full(r); r.offset_left = 14; r.offset_right = -10; r.mouse_filter = Control.MOUSE_FILTER_IGNORE; b.add_child(r); r.add_child(badge(V.i, 64)); var c := col(1); c.alignment = BoxContainer.ALIGNMENT_CENTER; r.add_child(c); c.add_child(label(V.n + (", sworn" if on else ""), 24, GOLD if on else PALE, true)); c.add_child(text(V.t, 340, 17)); r.modulate.a = 1.0 if on else .8
	var n: int = G.vows.size(); v.add_child(label("Every vow pays a fifth more glass. Now: %d%% more." % (n * 20) if n else "Every vow pays a fifth more glass. You may leave them all alone.", 21, Color(.7, 1, .95) if n else DIM)); var x := button("Back to the workshop", G.leave, 24); v.add_child(x); first(one)
func swear(k: String) -> void:
	if G.vowed(k): G.vows.erase(k)
	else: G.vows.append(k)
	Save.put("vows", G.vows); Fx.sound("bell" if G.vowed(k) else "ui", Vector3.INF, -8, 1.4); oath(k)

# ---------- your pattern: panes set in lead between two runs ----------
func pattern(at_ := "01") -> void:
	G.state = "shop"; open(); shade(.45); var P := PanelContainer.new(); at(P, 0, 0, .5, .5); menu.add_child(P); ornate(P); var h := row(26); P.add_child(h); var W := Web.new(); W.at_ = at_; W.pics = dash.pic; h.add_child(W); var v := col(12); v.custom_minimum_size.x = 420; h.add_child(v)
	v.add_child(label("Your pattern", 52, GOLD, true)); v.add_child(text("Every boss you defeat leaves one pane. Set them in lead from the middle outwards. Take them out and set them again as often as you like.", 420, 20)); var n := Web.left(); v.add_child(label("%d %s to set, %d in all" % [n, "pane" if n == 1 else "panes", Web.points()], 26, Color(.7, 1, .95) if n else DIM)); v.add_child(HSeparator.new())
	var info := col(8); info.custom_minimum_size.y = 236; v.add_child(info); var one: Button
	for id in Web.all():
		var b := Button.new(); b.flat = true; var r := 52.0 if Web.key(id) else 32.0; b.position = Web.place(id) - Vector2(r, r); b.size = Vector2(r, r) * 2; b.focus_mode = Control.FOCUS_ALL; for s in ["normal", "hover", "pressed", "focus"]: b.add_theme_stylebox_override(s, StyleBoxEmpty.new())
		b.focus_entered.connect(pane_info.bind(W, info, id)); b.mouse_entered.connect(b.grab_focus); b.pressed.connect(func(): if Web.turn(id): Fx.sound("bell" if id in Web.taken() else "shatter", Vector3.INF, -8, 1.5); pattern(id)); W.add_child(b); if id == at_: one = b
	v.add_child(HSeparator.new()); var S := Web.sum(); var L := []; for q in [["dmg", "%+d%% damage", 100], ["crit", "%+d%% double hits", 100], ["speed", "%+d%% speed", 100], ["dash", "%+d dash", 1], ["hp", "%+d light", 1], ["take", "Blows hurt %+d%%", 100], ["leech", "%+d light for a kill", 1], ["dot", "%+d%% fire and poison", 100], ["area", "%+d%% wider", 100], ["cd", "%d%% sooner", 100], ["fuse", "%+d%% big move", 100], ["po", "%+d%% cracking", 100], ["kn", "knock %+d%% further", 100], ["glass", "%+d%% glass", 100]]: if S.has(q[0]): L.append(q[1] % roundi(S[q[0]] * q[2]))
	v.add_child(text(",  ".join(L) if L else "Nothing set yet.", 420, 21, PALE)); var sp := Control.new(); sp.size_flags_vertical = Control.SIZE_EXPAND_FILL; v.add_child(sp)
	if Web.taken(): v.add_child(button("Take them all out", func(): Save.put("pattern", []); Fx.sound("shatter"); pattern(), 22))
	v.add_child(button("Back to the workshop", G.leave, 24)); first(one)
func pane_info(W: Web, info: Control, id: String) -> void:
	W.at_ = id; W.queue_redraw(); for c in info.get_children(): c.queue_free()
	var q := Web.about(id); var on: bool = id in W.T; var A: Dictionary = Web.ARMS[Web.arm(id)]; info.add_child(label(A.n if id[0] != "b" else "%s and %s" % [A.n, Web.ARMS[(Web.arm(id) + 1) % 6].n], 18, A.c)); info.add_child(label(q.n, 34, PALE, true)); info.add_child(text(q.t, 420, 23, Color(.7, 1, .9)))
	if q.has("but"): info.add_child(text(q.but, 420, 23, Color(1, .6, .5)))
	info.add_child(text(("Set. Press to take it out." if Web.holds(W.T.filter(func(x): return x != id)) else "Set. Others hang on it.") if on else ("Press to set it, for %d %s." % [Web.cost(id), "panes" if Web.key(id) else "pane"] if Web.can(id) else ("You need %d more." % (Web.cost(id) - Web.left()) if Web.left() < Web.cost(id) else "Set one beside it first.")), 420, 19, GOLD if Web.can(id) else DIM))

# ---------- the wardrobe ----------
static func coat_facts(C: Dictionary) -> Array: # what it does, in short words; good ones first
	var R := []; for q in [["hp", "%+d light", 1, 1], ["dmg", "%+d%% damage", 100, 1], ["crit", "%+d%% double hits", 100, 1], ["sp", "%+d%% speed", 100, 1], ["dash", "%+d dash", 1, 1], ["leech", "%+d light for every kill", 1, 1], ["cd", "Spells %d%% sooner", 100, 1], ["take", "Blows hurt %+d%%", 100, -1]]: if C.has(q[0]): R.append([q[1] % roundi(C[q[0]] * q[2]), C[q[0]] * q[3] > 0])
	return R
func put_on(k: String) -> void:
	if Save.wear(k): Fx.sound("power"); if G.seats: G.hero.wear = k; G.seats[G.hero.seat].wear = k
	G.hero.dress(); wardrobe()
static func cloth(on: Control, o: Vector2, C: Dictionary, k := 1.0) -> void: # a coat on a hook. o: the middle of its left side
	var Q := PackedVector2Array([Vector2(16, -34), Vector2(42, -34), Vector2(56, 30), Vector2(44, 36), Vector2(29, 31), Vector2(14, 36), Vector2(2, 30)]); for i in Q.size(): Q[i] = o + Q[i] * k
	on.draw_polygon(Q, PackedColorArray([C.col.lightened(.25), C.col.lightened(.1), C.col, C.col.darkened(.3), C.col, C.col.darkened(.3), C.col])); Q.append(Q[0]); on.draw_polyline(Q, C.get("rim", Color(.3, .3, .3)), 3 * k, true)
	for i in [20, 29, 38]: on.draw_line(o + Vector2(i, -26) * k, o + Vector2((i - 29) * 1.7 + 29, 28) * k, Color(0, 0, 0, .3), 2 * k, true)
func wardrobe() -> void:
	G.state = "dress"; open(); var P := PanelContainer.new(); at(P, -46, 0, 1, .5); menu.add_child(P); ornate(P); var v := col(10); P.add_child(v); var h := row(30); v.add_child(h); h.add_child(label("The wardrobe", 48, GOLD, true)); h.add_child(purse()); var g := GridContainer.new(); g.columns = 2; g.add_theme_constant_override("h_separation", 10); g.add_theme_constant_override("v_separation", 10); v.add_child(g); var one: Button
	for k in Data.COATS:
		var C: Dictionary = Data.COATS[k]; var mine := Save.has_coat(k); var on: bool = (G.hero.wear if G.hero.wear else Save.coat()) == k; var can: bool = mine or not C.has("need") and Save.glass() >= int(C.c); var b := button("", put_on.bind(k)); b.custom_minimum_size = Vector2(396, 104); b.disabled = not can; mark(b, on); g.add_child(b); if on: one = b
		var r := row(12); full(r); r.offset_left = 12; r.mouse_filter = Control.MOUSE_FILTER_IGNORE; b.add_child(r); var s := Control.new(); s.custom_minimum_size = Vector2(58, 0); s.mouse_filter = Control.MOUSE_FILTER_IGNORE; r.add_child(s); s.draw.connect(func(): cloth(s, Vector2(0, s.size.y / 2), C))
		var c := col(0); c.alignment = BoxContainer.ALIGNMENT_CENTER; r.add_child(c); c.add_child(label(C.n, 22, GOLD if on else PALE, true)); var f := row(10); for q in coat_facts(C): f.add_child(label(q[0], 16, Color(.6, 1, .75) if q[1] else Color(1, .55, .5)))
		c.add_child(f if f.get_child_count() else label("Changes nothing", 16, DIM)); c.add_child(label("You wear it" if on else ("Yours" if mine else ("Win once to earn it" if C.has("need") else "%d glass" % C.c)), 16, GOLD if on else (DIM if mine or C.has("need") else Color(.7, 1, .95)))); r.modulate.a = 1.0 if can else .55
	var x := button("Back to the workshop", G.leave, 24); v.add_child(x); first(one)

# ---------- settings ----------
func slider(t: String, k: String, d: float, f: Callable) -> Control:
	var r := row(16); var l := label(t, 21, PALE); l.custom_minimum_size.x = 210; r.add_child(l); var s := HSlider.new(); s.max_value = 1; s.step = .05; s.value = float(G.cfg.get_value("s", k, d)); s.custom_minimum_size = Vector2(330, 30); s.size_flags_vertical = Control.SIZE_SHRINK_CENTER; s.value_changed.connect(func(x): f.call(x); G.save(k, x)); r.add_child(s); return r
func check(t: String, k: String, d: bool, f: Callable) -> Control: var c := CheckButton.new(); c.text = t; c.button_pressed = bool(G.cfg.get_value("s", k, d)); c.add_theme_font_size_override("font_size", 21); c.toggled.connect(func(x): f.call(x); G.save(k, x)); return c
func settings(back: Callable) -> void:
	open(); back_to = back; shade(.4); var v := box("Settings"); v.add_child(name_box(330)); v.add_child(HSeparator.new()); var r := row(8); var l := label("Graphics", 21, PALE); l.custom_minimum_size.x = 210; r.add_child(l); v.add_child(r)
	for i in range(-1, 3):
		var on: bool = i < 0 if G.auto else i == G.q; var b := button(["Auto", "Low", "Medium", "High"][i + 1], func(): G.auto = i < 0; G.scale_ = 1.0; G.roof = 1.0; G.failed_q = 9; G.set_quality(G.q if i < 0 else i); G.save("quality", i); settings(back), 21); b.custom_minimum_size.x = 100; mark(b, on); r.add_child(b); if on: first(b)
	var e := row(8); l = label("Camera", 21, PALE); l.custom_minimum_size.x = 210; e.add_child(l); v.add_child(e); for i in 3: var b := button(["Low", "Middle", "From above"][i], func(): G.eye_h = i; G.save("eye_h", i); settings(back), 21); mark(b, i == G.eye_h); e.add_child(b)
	v.add_child(label("Auto keeps the game smooth: it draws less when your computer or phone cannot keep up.", 17, DIM))
	v.add_child(slider("Everything", "volume", .8, G.set_volume)); v.add_child(slider("Music", "music", .8, Fx.set_music)); v.add_child(slider("Voices", "voice", .8, Fx.set_voice)); v.add_child(slider("Shaking of the picture", "shake", 1.0, func(x): Fx.shaky = x)); v.add_child(check("Ink flashes in The Quiet", "flash", true, func(_x): pass)); v.add_child(check("Damage numbers", "numbers", true, func(x): Fx.numbers = x)); v.add_child(check("Small map in the corner", "minimap", true, func(_x): pass)); v.add_child(check("Pixel look in The Flat Page", "pixels", true, func(_x): pass)); if not G.touch: v.add_child(check("Full screen", "full", true, G.set_full))
	if G.touch: v.add_child(slider("Size of the buttons", "thumb", .5, func(_x): pass)); v.add_child(check("Left-handed", "lefty", false, func(_x): pass))
	v.add_child(HSeparator.new()); for t in ["Left thumb: slide to run. You aim at the nearest monster by yourself. Hold Strike to fire, slide on it to aim yourself. Slide on the free part of the right half: the view turns."] if G.touch else ["Dash through a cracked monster to shatter it.", "Flow, the ring round your portrait, rises while you move and hit. More Flow: faster, harder blows.", "A flask takes a moment to drink. Dash, or be hit, and you lose the sip."]: v.add_child(label(t, 18, DIM))
	v.add_child(button("Back", back, 24))
# ---------- your own buttons ----------
func controls(back: Callable, note := "") -> void:
	open(); back_to = back; shade(.4); var v := box("Buttons"); var o := row(40); v.add_child(o); var K: Array = Keys.NAMES.keys(); var n := label(note if note else "Choose what you want to change, then press the new button.", 20, GOLD if note else DIM); n.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; var one: Button
	for half in 2:
		var g := GridContainer.new(); g.columns = 3; g.add_theme_constant_override("h_separation", 10); g.add_theme_constant_override("v_separation", 7); o.add_child(g); for t in ["", "Keyboard, mouse", "Controller"]: var l := label(t, 17, DIM); l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; g.add_child(l)
		for a in K.slice(half * 10, half * 10 + 10):
			g.add_child(label(Keys.NAMES[a], 21, PALE)); for pad in [false, true]:
				var walk: bool = pad and Keys.STICKS.has(a); var t: String = Keys.STICKS[a] if walk else Keys.of(a, pad); var here: bool = not ear.is_empty() and ear.a == a and ear.pad == pad; var b := button("Press..." if here else t, func(): ear = {a = a, pad = pad, back = back, t = Time.get_ticks_msec()}; controls(back, "Press the new button for: %s. Escape: leave it." % Keys.NAMES[a]), 19); b.custom_minimum_size = Vector2(150, 40); b.disabled = walk; mark(b, here); g.add_child(b); if not one or here: one = b
	v.add_child(n); var r := row(16); r.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(r); r.add_child(button("As it was at first", func(): Keys.reset(); Keys.keep(G.cfg); G.save("keyed", 1); controls(back, "Everything is back to how it was."), 22)); r.add_child(button("Back", func(): ear = {}; back.call(), 24)); first(one)
# ---------- the controller ----------
func controller(back: Callable) -> void:
	open(); back_to = back; shade(.55); var v := box("Controller"); var J := Input.get_connected_joypads(); var n := label("Connected: " + ", ".join(J.map(func(j): return Input.get_joy_name(j))) if J else "No controller found yet. Connect one by cable or Bluetooth, then press any button on it.", 20, PALE if J else GOLD); n.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; v.add_child(n)
	var view := PadView.new(); view.H = self; view.custom_minimum_size = Vector2(1060, 430); v.add_child(view); var o := row(50); v.add_child(o); var a := col(8); var b := col(8); o.add_child(a); o.add_child(b)
	var r := row(8); var l := label("Names of the buttons", 21, PALE); l.custom_minimum_size.x = 210; r.add_child(l); a.add_child(r); for i in 3: var q := button(["Auto", "Xbox", "PlayStation"][i], func(): Keys.look = i; G.save("pad_names", i); controller(back), 19); mark(q, i == Keys.look); r.add_child(q); if i == Keys.look: first(q)
	a.add_child(slider("Speed of the view", "turn_v", .45, func(_x): pass)); a.add_child(slider("Dead middle of a stick", "dead", .3, func(_x): pass)); a.add_child(slider("Vibration", "rumble", .8, func(x): G.save("rumble", x); G.rumble(.6, .6, .25, Keys.last)))
	b.add_child(check("Right stick turns the view (off: it aims)", "stick_turns", true, func(_x): pass)); b.add_child(check("Up and down the other way round", "flip", false, func(_x): pass)); b.add_child(check("Help me aim at the nearest monster", "aim_help", true, func(_x): pass)); b.add_child(label("Hero walks by itself? Make the dead middle bigger.", 17, DIM))
	var w := row(16); w.alignment = BoxContainer.ALIGNMENT_CENTER; v.add_child(w); w.add_child(button("Change the buttons", controls.bind(controller.bind(back)), 22)); w.add_child(button("Back", back, 24))
func lobby() -> void: G.state = "lobby"; open(); shade(.82); var l := Lobby.new(); l.G = G; l.H = self; full(l); menu.add_child(l)
func _input(e: InputEvent) -> void: # listening for the new button
	if ear.is_empty() or Time.get_ticks_msec() - ear.t < 150: return
	var b := Keys.word(e); if b == "" or not (e is InputEventKey or e is InputEventMouseButton or e is InputEventJoypadButton or e is InputEventJoypadMotion): return
	get_viewport().set_input_as_handled(); var q := ear; if b == "k:4194305": ear = {}; controls(q.back, "Nothing changed."); return
	if Keys.pads(b) != q.pad: ear.t = Time.get_ticks_msec(); return
	ear = {}; var other := Keys.bind(q.a, b); Keys.keep(G.cfg); G.save("keyed", 1); controls(q.back, "%s is now %s.%s" % [Keys.NAMES[q.a], Keys.label(b), "  %s took over the old button." % Keys.NAMES[other] if other else ""])
