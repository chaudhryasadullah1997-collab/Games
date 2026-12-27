# exp.sh DIR PRESET : with a screen, because the shaders can only be baked in by a running renderer
G=/tmp/dl/godot/Godot_v4.8-stable_linux.x86_64; [ $1 = apk ] && RM=mobile || RM=forward_plus
cd /root/gd/$1; cp -rn /root/gd/game/.godot . 2>/dev/null
timeout 600 $G --headless --path . --import > /tmp/f/exp-$1.log 2>&1
VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json timeout 1500 xvfb-run -a -s "-screen 0 640x360x24" $G --editor --rendering-method $RM --audio-driver Dummy --path . --export-release $2 >> /tmp/f/exp-$1.log 2>&1; echo "done $?" >> /tmp/f/exp-$1.log
