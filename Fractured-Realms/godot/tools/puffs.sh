cd /root/gd; printf '%s\n' "$@" | xargs -P4 -I{} sh -c 'python3 tools/puff.py {} /tmp/f/p-{}.jpg && { [ {} = critic ] && cp foe0/critic.glb game/foe/ || python3 tools/rigfoe.py {}; }' 2>&1 | tail -30
montage $(printf '/tmp/f/p-%s.jpg ' "$@") -tile 2x -geometry 1000x+0+0 /tmp/f/ppa.jpg
