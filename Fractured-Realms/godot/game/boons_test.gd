# --script res://boons_test.gd : three gifts, even when every rare one is taken
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await process_frame; await process_frame
	G.start()
	var B: Dictionary = load("res://data.gd").BOONS; var bad := 0
	for left in 6:
		G.boons = B.keys().filter(func(k): return B[k].has("one")).slice(left)
		for i in 40: var o = G.offer(3, true); if o == null or o.size() != 3 or o[0] == o[1] or o[1] == o[2] or o[0] == o[2]: bad += 1
	print("boons ok" if bad == 0 else "boons BAD %d" % bad); quit()
