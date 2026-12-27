# ph.sh name class time words: the picture of a phone
N=${N:-60} TMO=170 RM=mobile RES=${RES:-2340x1080} FPS=${FPS:-20} bash /tmp/f/shot-old.sh /tmp/f/$1 $2 $3 touch ${@:4} > /tmp/f/$1.log 2>&1
