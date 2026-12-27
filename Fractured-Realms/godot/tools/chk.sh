# chk.sh script.gd ... : the first parse error of each
cd /root/gd/game; for f in "$@"; do echo "extends SceneTree
func _init(): load(\"res://$f\"); quit()" > /tmp/f/ck.gd; timeout -s KILL 25 /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --headless --path . --script /tmp/f/ck.gd 2>&1 | grep -A1 "SCRIPT ERROR" | grep -B1 "/$f" | head -${LN:-8}; done
