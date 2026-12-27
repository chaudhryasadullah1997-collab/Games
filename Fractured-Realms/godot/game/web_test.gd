extends SceneTree
# the pattern: what may be set, what may be taken out, what it adds up to. godot --headless --path . --script res://web_test.gd
func _init() -> void:
	Save.path = "user://webtest.cfg"; Save.c = ConfigFile.new(); Save.put("runs", [{level = 3, won = true}, {level = 9, won = true}]); assert(Web.points() == 10)
	Save.put("pts", 6); assert(Web.all().size() == 30); assert(not Web.can("02")); assert(Web.turn("01")); assert(Web.turn("02")); assert(Web.turn("b0")); assert(Web.turn("12")); assert(not Web.turn("02")) # others hang on it
	assert(Web.turn("03")); assert(Web.left() == 1); assert(not Web.can("04")); assert(Web.turn("12")); assert(Web.turn("04")); assert(Web.left() == 0); assert(not Web.can("11"))
	var s := Web.sum(); assert(is_equal_approx(s.dmg, .48)); assert(s.has("lead")); assert(int(s.dash) == -1); assert(not Web.turn("03")); assert(Web.turn("04"))
	for i in 30: Web.earn()
	assert(Web.points() == Web.MOST); for a in Web.all(): for b in Web.links(a): assert(a in Web.links(b))
	DirAccess.remove_absolute(ProjectSettings.globalize_path(Save.path)); print("pattern ok"); quit()
