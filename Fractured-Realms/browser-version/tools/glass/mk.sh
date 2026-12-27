# sh mk.sh hero.. : builds the figures into ../../game (needs python3 with numpy, scipy, pillow)
cd "$(dirname "$0")"; for n in "$@"; do python3 run.py $n ../../game/js/m/$n.js ../../game/img/m-$n.webp || exit 1; done
