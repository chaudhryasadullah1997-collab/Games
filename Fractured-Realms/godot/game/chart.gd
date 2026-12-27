class_name Chart extends Control
# the map: halls, bridges, lamps, you, and what hunts you. small and round in the corner, large on the page that the map button opens
var G: Node3D; var large := false; var n := 0
const FOE := Color(1, .32, .26); const LAND := Color(.13, .25, .25); const FAR := Color(.07, .13, .135); const EDGE := Color(.55, .75, .7)
static func small_one(g: Node3D) -> Control:
	var o := Control.new(); var r := 74.0 if g.touch else 96.0; o.custom_minimum_size = Vector2(r, r) * 2; o.size = o.custom_minimum_size; o.mouse_filter = Control.MOUSE_FILTER_IGNORE
	var disc := Control.new(); disc.size = o.size; disc.mouse_filter = Control.MOUSE_FILTER_IGNORE; disc.clip_children = CanvasItem.CLIP_CHILDREN_AND_DRAW; disc.draw.connect(func(): disc.draw_circle(o.size / 2, r, Color(.012, .035, .04, .86))); o.add_child(disc)
	var c := Chart.new(); c.G = g; c.size = o.size; c.mouse_filter = Control.MOUSE_FILTER_IGNORE; disc.add_child(c)
	var rim := Control.new(); rim.size = o.size; rim.mouse_filter = Control.MOUSE_FILTER_IGNORE; rim.draw.connect(func(): rim.draw_arc(o.size / 2, r, 0, TAU, 72, Hud.LEAD, 8, true); rim.draw_arc(o.size / 2, r, 0, TAU, 72, Hud.GOLD, 2.5, true); rim.draw_arc(o.size / 2, r - 6, 0, TAU, 72, Color(Hud.GOLD, .3), 1, true)); o.add_child(rim); return o
func _process(_dt: float) -> void:
	n += 1; if is_visible_in_tree() and (n % 3 == 0 or large): queue_redraw()
func flat(p: Vector3) -> Vector2: var v := p.rotated(Vector3.UP, -G.turned); return Vector2(v.x, v.z) # up on the map is up on the screen
func _draw() -> void:
	if not G or not G.realm or not G.hero or G.realm is Hub: return
	if G.side: across(); return
	var R: Realm = G.realm; var k := 2.5 * size.x / 192; var mid := size / 2; var c := flat(G.middle())
	if large:
		var b := Rect2(flat(R.halls[0].c), Vector2.ZERO); for H in R.halls: b = b.merge(Rect2(flat(H.c) - Vector2.ONE * H.r, Vector2.ONE * H.r * 2))
		k = minf(size.x / (b.size.x + 10), size.y / (b.size.y + 10)); c = b.get_center()
	var at := func(p: Vector3) -> Vector2: return mid + (flat(p) - c) * k
	for i in R.links.size():
		var L: Dictionary = R.links[i]; var a: Vector2 = at.call(R.halls[L.a].c); var b: Vector2 = at.call(R.halls[L.b].c); var u := (b - a).normalized(); a += u * R.halls[L.a].r * k; b -= u * R.halls[L.b].r * k
		draw_line(a, b, LAND.lightened(.15) if L.open else FAR, Realm.WIDE * 2 * k); if not L.open: draw_line(a - u.orthogonal() * Realm.WIDE * k, a + u.orthogonal() * Realm.WIDE * k, Hud.DIM, 2)
		elif G.hall == L.a and not G.fight: chevron((a + b) / 2, u, 9.0 if large else 7.0)
	for i in R.halls.size():
		var H: Dictionary = R.halls[i]; var p: Vector2 = at.call(H.c); var r: float = H.r * k; var seen: bool = i <= G.hall; draw_circle(p, r, LAND if seen else FAR); draw_arc(p, r, 0, TAU, 64, Hud.GOLD if i == G.hall else (EDGE if seen else Color(EDGE, .3)), 2, true)
		if not seen or large: word(p + Vector2(0, 7), "Boss" if i == R.halls.size() - 1 else (str(i + 1)), 20 if large else 16, Color(FOE if i == R.halls.size() - 1 else EDGE, .9 if not seen else .35))
		if seen: for q in R.pits: if q.hall == i: draw_circle(at.call(q.c), q.r * k, Color(0, .02, .03)); draw_arc(at.call(q.c), q.r * k, 0, TAU, 20, Color(EDGE, .8), 1, true)
		if seen: for l in H.lamps: draw_circle(at.call(l.p), 2.6 if large else 1.8, Color(1, .7, .3) if l.on else Color(.3, .32, .32))
	things(at)
func across() -> void: # a pane seen from the side is a long strip; on the large map it is cut into rows
	var R: SideRealm = G.realm; var k := 5.0 * size.x / 192; var x0 := G.middle().x as float; var y0 := G.middle().y as float; var mid := size / 2; var rows := 1; var span := float(R.wide)
	if large: rows = maxi(1, int(sqrt(size.y * R.wide / (14.0 * size.x)))); span = ceilf(R.wide / float(rows)); k = size.x / span; for i in range(1, rows): draw_line(Vector2(0, i * size.y / rows), Vector2(size.x, i * size.y / rows), Color(EDGE, .25), 1)
	var at := func(p: Vector3) -> Vector2:
		if not large: return mid + Vector2(p.x - x0, y0 - p.y) * k
		var row := clampi(int(p.x / span), 0, rows - 1); return Vector2((p.x - row * span) * k, (row + 1) * size.y / rows - 6 - p.y * k)
	for q in R.cells:
		if not large and (absf(q.x - x0) > 21 or absf(q.y - y0) > 21): continue
		var p: Vector2 = at.call(Vector3(q.x + .001, q.y + 1, 0)); draw_rect(Rect2(p, Vector2(k + .5, k + .5) if R.cells[q] == "#" else Vector2(k + .5, k * .4)), LAND.lightened(.12))
	for t in R.thorns: draw_circle(at.call(t.p), maxf(2, k * .3), Color(FOE, .6))
	for h in R.hooks: draw_circle(at.call(h.p), maxf(2.5, k * .35), Color(1, .85, .5))
	for i in R.halls.size(): var H: Dictionary = R.halls[i]; word(at.call(Vector3(H.c.x, 9.5, 0)), "Boss" if i == R.halls.size() - 1 else str(i + 1), 18, FOE if i == R.halls.size() - 1 else Hud.GOLD)
	things(at)
func things(at: Callable) -> void:
	for s in G.realm.spots: if s.has("i"): var p: Vector2 = at.call(s.p); var z := 30.0 if large else 18.0; draw_circle(p, z * .6, Hud.LEAD); draw_texture_rect(G.hud.dash.pic("res://ui/i%d.webp" % s.i), Rect2(p - Vector2(z, z) / 2, Vector2(z, z)), false)
	for f in G.foes: if is_instance_valid(f) and not f.dead: var p: Vector2 = at.call(f.position); var z: float = (8.0 if f.big else 3.6) * (1.4 if large else 1.0); draw_circle(p, z + 1.5, Hud.LEAD); draw_circle(p, z, FOE)
	for w in G.task.marks(): draw_arc(at.call(w), 9.0 if large else 7.0, 0, TAU, 20, Hud.GOLD, 2.5, true)
	for h in G.heroes:
		if not is_instance_valid(h): continue
		var p: Vector2 = at.call(h.position); var u := flat(h.face).normalized() if not G.side else Vector2(signf(h.face.x), 0); chevron(p, u if u != Vector2.ZERO else Vector2.UP, 13.0 if large else 10.0, G.TINT[h.seat] if G.heroes.size() > 1 else Color(1, .95, .8))
func chevron(p: Vector2, u: Vector2, z: float, c := Hud.GOLD) -> void: var o := u.orthogonal(); var P := PackedVector2Array([p + u * z, p + o * z * .75 - u * z * .7, p - u * z * .25, p - o * z * .75 - u * z * .7]); draw_colored_polygon(P, c); P.append(P[0]); draw_polyline(P, Hud.LEAD, 1.5, true)
func word(p: Vector2, s: String, z: int, c: Color) -> void: var f: Font = G.hud.th.default_font; draw_string(f, p - Vector2(f.get_string_size(s, 0, -1, z).x / 2, 0), s, 0, -1, z, c)
