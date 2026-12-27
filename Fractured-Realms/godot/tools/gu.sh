# gt.sh script seconds : run one test headless with a hard limit, show result and errors
cd ${DIR:-/root/gd/game}; timeout -s KILL ${2:-50} stdbuf -oL /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --headless --path . --audio-driver Dummy ${3} --script res://$1.gd > /tmp/f/gt-${T:-$1}.log 2>&1
grep -v "^$\|Godot Engine" /tmp/f/gt-${T:-$1}.log | cut -c1-200 | head -${LN:-12}
