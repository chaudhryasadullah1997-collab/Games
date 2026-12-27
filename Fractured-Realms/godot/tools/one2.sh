DIR=/tmp/f/gA RES=1200x675 TMO=60 bash /tmp/f/shotd.sh /tmp/f/$1 $2 ${3:-1.3} level=$4 hall=${5:-0} ${@:6} >/tmp/f/$1.log 2>&1
