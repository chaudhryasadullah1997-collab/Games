# walk.sh out hero weapon
cd /root/gd/game; OUT=$1 HERO=$2 ARM=$3 VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json timeout 110 xvfb-run -a -s "-screen 0 640x360x24" /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --path . --windowed --resolution 420x240 --fixed-fps 20 --audio-driver Dummy --script res://walk_test.gd 2>&1 | grep "walk ok\|SCRIPT\|at: .*gd:"
