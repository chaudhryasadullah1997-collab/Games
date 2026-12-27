cd /root/gd/game; timeout -s KILL 100 /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --headless --path . --import 2>&1 | grep -A2 "SCRIPT ERROR" | head
