class_name Intro extends CanvasLayer
# the short film before the first game. Any button skips it
const LINES := [[.8, 5.6, "Isaude made one window that held the whole world."], [6.2, 9.0, "Then she let it fall."], [9.8, 14.6, "Eight panes remember it, each in its own way."], [15.2, 18.6, "Whoever still carries a light steps inside."]]
var G: Node3D; var film := VideoStreamPlayer.new(); var words := Label.new(); var hint := Label.new(); var t := 0.0
func _ready() -> void:
	layer = 50; get_viewport().disable_3d = true; AudioServer.set_bus_mute(1, true); var black := ColorRect.new(); black.color = Color.BLACK; black.set_anchors_preset(Control.PRESET_FULL_RECT); add_child(black)
	var box := AspectRatioContainer.new(); box.ratio = 848.0 / 480; box.set_anchors_preset(Control.PRESET_FULL_RECT); black.add_child(box); film.stream = load("res://vid/intro.ogv"); film.expand = true; box.add_child(film); film.finished.connect(end); film.play()
	for l in [words, hint]: l.theme = G.hud.th; l.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; l.add_theme_constant_override("outline_size", 14); l.add_theme_color_override("font_outline_color", Color(0, 0, 0, .8)); black.add_child(l); l.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_WIDE)
	words.add_theme_font_override("font", G.hud.head); words.add_theme_font_size_override("font_size", 46); words.offset_top = -170; words.offset_bottom = -90; hint.text = "Any button: skip"; hint.add_theme_font_size_override("font_size", 20); hint.offset_top = -46; hint.offset_bottom = -14; hint.modulate.a = .6
func _process(dt: float) -> void:
	t += dt; var a := 0.0
	for l in LINES: if t > l[0] and t < l[1] + .6: words.text = l[2]; a = minf((t - l[0]) / .6, (l[1] + .6 - t) / .6)
	words.modulate.a = clampf(a, 0, 1)
	if t > 34: end() # a film that will not play must never keep anybody out of the game
func _input(e: InputEvent) -> void:
	get_viewport().set_input_as_handled(); if t > .4 and e.is_pressed() and not e.is_echo() and not e is InputEventJoypadMotion: end()
func end() -> void:
	if is_queued_for_deletion(): return
	get_viewport().disable_3d = false; AudioServer.set_bus_mute(1, false); G.save("intro", true); queue_free()
