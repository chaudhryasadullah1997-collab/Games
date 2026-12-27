extends SceneTree
# a realm's film holds the game still, then lets it go on. Needs vid/drowned.ogv; without it the game must simply go on
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await create_timer(1).timeout
	for c in G.get_children(): if c.has_method("end") and c.get("id") == "intro": c.end()
	G.start(); G.begin(0); await process_frame; var there := ResourceLoader.exists("res://vid/drowned.ogv"); var ok := paused == there
	var t: float = G.map_t; await create_timer(1).timeout; ok = ok and (G.map_t == t) == there
	await create_timer(3).timeout; ok = ok and not paused and G.map_t > t; await create_timer(4).timeout; ok = ok and G.state == "play"
	print("film test ", "ok" if ok else "BAD", " film there: ", there, " state ", G.state); quit()
