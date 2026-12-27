cd /root/gd/game; timeout 100 /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --headless --path . --import 2>&1 | grep -iE "error" | grep -v "^ *at" | sort | uniq -c | head -${1:-20}
