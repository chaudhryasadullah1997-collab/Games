# nr.sh out "hero weapon anim part ..." : how weapons are held
cd /root/gd/game; xvfb-run -a -s "-screen 0 1920x1080x24" timeout -s KILL 100 /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --path . --audio-driver Dummy --rendering-driver vulkan --resolution 1600x900 near.tscn -- /tmp/f/$1 $2 > /tmp/f/nr-$1.log 2>&1
