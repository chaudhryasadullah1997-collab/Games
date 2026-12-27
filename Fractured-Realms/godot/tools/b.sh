# b.sh words : one headless test player
cd /root/gd/game; timeout ${TMO:-100} /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --headless --path . --fixed-fps 30 -- "$@" 2>&1 | grep -v "Godot Eng\|^$\|leaked\|preset\|still in use\|io.resource\|cleanup"  | awk '{k=$0; if(!(k in s)||s[k]<2)print; s[k]++}' | head -${N:-40}
