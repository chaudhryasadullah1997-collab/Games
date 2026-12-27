# film.sh name words... : real play as a film with sound (play CLASS SECONDS words)
cd ${GD:-/root/gd/game}; rm -f /tmp/f/$1.avi
VK_ICD_FILENAMES=/usr/share/vulkan/icd.d/lvp_icd.json timeout -k 3 ${TMO:-560} xvfb-run -a -s "-screen 0 1280x720x24" /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --path . --write-movie /tmp/f/$1.avi --windowed --resolution ${RES:-640x360} --fixed-fps ${FPS:-15} -- play "${@:2}" > /tmp/f/$1.log 2>&1
