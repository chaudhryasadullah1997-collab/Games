G=/tmp/dl/godot/Godot_v4.8-stable_linux.x86_64
cd /root/gd/$1; cp -rn /root/gd/game/.godot . 2>/dev/null
timeout 600 $G --headless --path . --import > /tmp/f/exp-$1.log 2>&1
timeout 900 $G --headless --path . --export-release $2 >> /tmp/f/exp-$1.log 2>&1; echo "done $?" >> /tmp/f/exp-$1.log
