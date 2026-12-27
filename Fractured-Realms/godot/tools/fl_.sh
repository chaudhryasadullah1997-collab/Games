# fl_.sh q level
cd /root/gd/game; VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json timeout -k 3 ${TMO:-400} xvfb-run -a -s "-screen 0 1280x720x24" /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --path . $RM --audio-driver Dummy --windowed --resolution 640x360 --fixed-fps 15 -- shot /tmp/f/lok/fl-$2 kindler 3 level=$2 hall=2 q=$1 sc=1 god fill $W > /tmp/f/fl-$2.txt 2>&1
