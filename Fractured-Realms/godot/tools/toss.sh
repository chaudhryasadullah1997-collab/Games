cd /root/gd/game; G=/tmp/dl/godot/Godot_v4.8-stable_linux.x86_64
for q in "$@"; do (REALMS="$q" timeout ${T:-80} $G --headless --path . --fixed-fps 30 --audio-driver Dummy --script res://toss_test.gd > /tmp/f/toss-${q%% *}.log 2>&1; echo "== $q"; grep -E "kegs|toss |SCRIPT ERROR|at: .*res" /tmp/f/toss-${q%% *}.log | head -12) & done; wait
