# st.sh name class level hall times words : several pictures of one fight
rm -f /tmp/f/lok/$1-*.jpg; RES=${RES:-1120x630} TMO=${TMO:-280} FPS=${FPS:-15} N=14 bash /root/gd/shot.sh /tmp/f/lok/$1 $2 $5 level=$3 hall=$4 q=${Q:-1} sc=1 god "${@:6}" > /tmp/f/lok/$1.log 2>&1
