# lk.sh class level hall time words: one look at a hall in play
rm -f /tmp/f/lok/$2-$3-0.jpg; RES=${RES:-1120x630} TMO=230 FPS=15 N=12 bash /root/gd/shot.sh /tmp/f/lok/$2-$3 $1 $4 level=$2 hall=$3 q=1 sc=1 "${@:5}" > /tmp/f/lok/$2-$3.log 2>&1
