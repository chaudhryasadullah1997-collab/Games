class_name Save
# what stays between runs: glass, what was bought, which weapons are free, what happened before
static var c := ConfigFile.new(); static var path := "user://save.cfg"
static func load_() -> void: c = ConfigFile.new(); c.load(path)
static func keep() -> void: if c.save(path) != OK: push_warning("could not save")
static func get_(k: String, d: Variant) -> Variant: return c.get_value("s", k, d)
static func put(k: String, v: Variant) -> void: c.set_value("s", k, v); keep()
static func glass() -> int: return int(get_("glass", 0))
static func has(up: String) -> int: return int(get_("up_" + up, 0))
static func price(up: String) -> int: var U: Dictionary = Data.BUY[up]; return int(U.c * (1 + .8 * has(up)))
static func buy(up: String) -> bool:
	if has(up) >= int(Data.BUY[up].m) or glass() < price(up): return false
	c.set_value("s", "glass", glass() - price(up)); put("up_" + up, has(up) + 1); return true
static func owned(w: String) -> bool: return not Data.LOCKED.has(w) or w in get_("arms", [])
static func unlock(w: String) -> bool:
	if owned(w) or glass() < int(Data.LOCKED[w]): return false
	c.set_value("s", "glass", glass() - int(Data.LOCKED[w])); put("arms", get_("arms", []) + [w]); return true
static func forged(w: String) -> int: return int(get_("lv_" + w, 0))
static func forge(w: String) -> bool:
	var n := forged(w); if not owned(w) or n >= Data.FORGE or glass() < Data.forge_price(n): return false
	c.set_value("s", "glass", glass() - Data.forge_price(n)); put("lv_" + w, n + 1); return true
static func skill(w: String) -> int: return Data.LEARN.filter(func(q): return int(get_("k_" + w, 0)) >= q[0]).size() # what it has learned
static func has_coat(k: String) -> bool: var C: Dictionary = Data.COATS[k]; return k in get_("coats", []) or (int(get_("n_won", 0)) > 0 if C.has("need") else int(C.c) == 0)
static func coat() -> String: var k := str(get_("coat", "wool")); return k if Data.COATS.has(k) and has_coat(k) else "none"
static func wear(k: String) -> bool: # buys it first, if need be
	if not has_coat(k):
		if Data.COATS[k].has("need") or glass() < int(Data.COATS[k].c): return false
		c.set_value("s", "glass", glass() - int(Data.COATS[k].c)); c.set_value("s", "coats", get_("coats", []) + [k])
	put("coat", k); return true
static func who() -> String: return str(get_("name", ""))
static func learned(s: String) -> void: if s not in get_("spells", []): put("spells", get_("spells", []) + [s])
# one line in the book. r: hero, weapon, mode, level, won, kills, time, glass, by
static func note(r: Dictionary) -> void:
	var L: Array = get_("runs", []); L.push_front(r); c.set_value("s", "runs", L.slice(0, 12)); c.set_value("s", "glass", glass() + int(r.glass))
	for q in [["n_runs", 1], ["n_won", int(r.won)], ["n_kills", int(r.kills)], ["n_time", int(r.time)], ["n_glass", int(r.glass)]]: c.set_value("s", q[0], int(get_(q[0], 0)) + q[1])
	c.set_value("s", "far", maxi(int(get_("far", 0)), int(r.level) + int(r.won))); c.set_value("s", "hard", maxi(int(get_("hard", 0)), int(r.hard)))
	if r.won: var b := int(get_("fast", 0)); c.set_value("s", "fast", int(r.time) if b == 0 else mini(b, int(r.time)))
	keep()
