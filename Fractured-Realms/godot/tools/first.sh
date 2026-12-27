# first.sh levels... : see first_test.gd
cd /root/gd/game; export HERO=${HERO:-cutter} HALL=${HALL:-1} SECS=${SECS:-25} Q=${Q:-0}
printf '%s\n' "$@" | xargs -P${J:-2} -I{} sh -c 'rm -rf /tmp/f/ud_{}; mkdir -p /tmp/f/ud_{}; LEVEL={} XDG_DATA_HOME=/tmp/f/ud_{} VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json timeout -s KILL 560 xvfb-run -a -s "-screen 0 640x360x24" /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --path . --windowed --resolution 160x90 --fixed-fps 15 --audio-driver Dummy --script res://first_test.gd 2>&1 | grep "^FIRST\|SCRIPT" > /tmp/f/first-{}.txt'
