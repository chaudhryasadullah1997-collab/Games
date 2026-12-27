# px.sh name x : one look at a place in a side realm (LV=page)
rm -f /tmp/f/lok/$1-0.jpg; RES=${RES:-1120x630} TMO=230 FPS=15 N=14 bash /root/gd/shot.sh /tmp/f/lok/$1 ${3:-cutter} ${T:-2} level=${LV:-page} hall=0 px=$2 q=1 sc=1 "${@:4}" > /tmp/f/lok/$1.log 2>&1
