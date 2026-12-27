# does the picture get lighter on a slow machine and better on a fast one
extends SceneTree
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); await process_frame; await process_frame; G.set_process(false); G.L = load("res://data.gd").LEVELS[0]
	for c in [["auto at 10 a second", true, 1, .1, 0], ["High by hand at 12 a second", false, 2, .083, 0], ["frozen, 3 a second", true, 2, .35, 0], ["High by hand at 40 a second stays", false, 2, .025, 2], ["fast goes up", true, 1, .0166, 2]]:
		G.auto = c[1]; G.scale_ = 1.0; G.roof = 1.0; G.failed_q = 9; G.lag = .016; G.slow_s = 0; G.fine_s = 0; G.state = "play"; G.set_quality(c[2])
		for i in int(20 / c[3]): G.pace(c[3])
		if c[1]: G.regrade()
		print("pace ", "ok " if G.q == c[4] else "BAD ", c[0], " -> quality ", G.q, " dots ", snappedf(G.scale_, .01), " ", G.failed_q)
	quit()
