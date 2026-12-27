# pictures of a hero who strikes while walking left, right and back: feet must go where the body goes. OUT HERO ARM
extends SceneTree
class Thumbs extends Node:
	var inp := {}; var shots := false; var A := {}; var wide := 0.0; var wide_off := Vector3.ZERO; var G
	func read() -> Dictionary: return G.NOTHING.merged({move = Vector3.ZERO, aim = G.hero.position + Vector3(3, 0, 0)}).merged(inp, true)
func _init() -> void: go.call_deferred()
func go() -> void:
	var G = load("res://main.tscn").instantiate(); root.add_child(G); for i in 2: await process_frame
	var B := Thumbs.new(); B.G = G; G.add_child(B); G.bot = B; G.cls = OS.get_environment("HERO"); G.weapon = ""; G.start(); G.map_t = .3; G.set_level(G.index("arena")); G.build(); G.state = "play"; G.intro_t = 0; G.hud.play(); for i in 3: await process_frame
	G.hall = 0; G.queue = []; var H = G.hero; H.take(OS.get_environment("ARM")); G.auto = false; G.set_quality(0); G.hud.visible = false; for f in G.foes: f.queue_free()
	G.foes = []; for f in G.warm: f.visible = false
	var c := Camera3D.new(); c.fov = 30; root.add_child(c); var all: Array = []
	for way in [Vector3(-1, 0, 0), Vector3(1, 0, 0), Vector3(0, 0, -1)]:
		H.position = G.realm.halls[0].c; H.atk = {}; var row: Image = null
		for i in 22:
			B.inp = {move = way, aim = H.position + Vector3(0, 0, 4), hit = i > 6}; RenderingServer.render_loop_enabled = i > 7 and i % 2 == 1; c.position = H.position + Vector3(2.2, 3.2, 7.5); c.look_at(H.position + Vector3(0, .9, 0)); c.make_current(); await process_frame
			if i > 8 and i % 2 == 1: var im := root.get_texture().get_image(); im.convert(Image.FORMAT_RGB8); im = im.get_region(Rect2i(im.get_width() / 2 - 100, 0, 200, 240)); if not row: row = Image.create(200 * 7, 240, false, Image.FORMAT_RGB8)
			if i > 8 and i % 2 == 1: var im2 := root.get_texture().get_image(); im2.convert(Image.FORMAT_RGB8); row.blit_rect(im2, Rect2i(im2.get_width() / 2 - 100, 0, 200, 240), Vector2i((i - 9) / 2 * 200, 0))
		all.append(row)
	var o := Image.create(1400, 720, false, Image.FORMAT_RGB8); for i in 3: o.blit_rect(all[i], Rect2i(0, 0, 1400, 240), Vector2i(0, i * 240))
	o.save_jpg(OS.get_environment("OUT"), .9); print("walk ok"); quit()
