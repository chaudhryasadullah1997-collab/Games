# the screen that puts weapons side by side: opens in the workshop and in a run, says true things, and hands you the one you take
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
	var H = load("res://hud.gd"); var D = load("res://data.gd"); G.cls = "kindler"; G.hub(); await process_frame; var U = G.hud
	for w in ["hub", "play"]:
		G.was = w; G.state = "bag"; G.weapon = "staff"; G.bag = ["censer"]; G.made = {}; G.near = {} if w == "hub" else {w = "candles", found = 1, made = {r = 2, m = {dmg = .4}}, p = Vector3.ZERO}
		U.compare(); await process_frame; var L: Array = U.rivals(); var B: Array = U.menu.find_children("*", "Button", true, false).filter(func(b): return b.text == "Take it")
		print("weigh ", "ok " if L.size() >= 3 and (B or w == "hub") else "BAD ", w, " ", L)
		if B: B[0].pressed.emit(); await process_frame; print("weigh ", "ok " if G.weapon != "staff" and (w == "hub" or "staff" in G.bag) else "BAD ", "took ", G.weapon, " bag ", G.bag)
	var P: Array = H.sheet("staff", {}); var Q: Array = H.sheet("staff", {r = 1, m = {dmg = .3}}); print("weigh ", "ok " if Q[0] > P[0] * 1.2 and "harder" in H.verdict("staff", {}, "staff", {r = 1, m = {dmg = .3}}) and "about" in H.verdict("staff", {}, "staff", {}) else "BAD ", H.verdict("staff", {}, "candles", {}))
	quit()
