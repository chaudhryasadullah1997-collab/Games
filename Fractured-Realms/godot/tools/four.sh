# four.sh times words -- "class arm" x4  -> Q.jpg
cd /tmp/f; T=$1; W="$2"; shift 3; k=0; go(){ for q in "$@"; do i=${q%%:*}; set -- ${q#*:}; rm -f h_$i-*; RES=640x500 FPS=30 TMO=${TMO:-80} bash s.sh h_$i $1 $T level=${LV:-drowned} zoo swing close cy=${CY:-3.6} cz=${CZ:-6.4} arm=$2 $W; done; }
go "0:$1" "1:$2" & go "2:$3" "3:$4" & wait
python3 -c "
from PIL import Image;import os
n=len('$T'.split(',')); s=Image.new('RGB',(n*460,1440))
for r in range(4):
  for i in range(n):
    p='/tmp/f/h_%d-%d.jpg'%(r,i)
    if os.path.exists(p): s.paste(Image.open(p).resize((460,360)),(i*460,r*360))
s.save('/tmp/f/Q.jpg')"
grep -h "SCRIPT ERROR" -A2 h_?.log | sort | uniq -c | head
