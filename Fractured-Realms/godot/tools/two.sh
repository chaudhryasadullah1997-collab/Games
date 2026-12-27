# one call per film: name level foes words
cd /tmp/f; for x in "$@"; do set -- $x; (n=$1; l=$2; k=$3; shift 3; RES=960x540 FPS=12 TMO=110 bash film.sh $n lamplighter ${S:-6} level=$l hall=1 q=1 god zoo2 zk=$k zc=1 "$@"; rm -rf fr_$n; mkdir fr_$n; ffmpeg -v error -i $n.avi -q:v 2 fr_$n/%03d.jpg; echo $n $(ls fr_$n | wc -l) $(grep -m2 "SCRIPT ERROR" $n.log)) & done; wait
python3 - "$@" <<'P'
import sys,glob
from PIL import Image
for a in sys.argv[1:]:
    n=a.split()[0];L=sorted(glob.glob(f'/tmp/f/fr_{n}/*.jpg'));P=L[24:];P=[P[i*len(P)//12] for i in range(12)] if len(P)>12 else L;w=Image.new('RGB',(1920,1440))
    for k,i in enumerate(P[:12]):w.paste(Image.open(i).resize((640,360)),(k%3*640,k//3*360))
    w.save(f'/tmp/f/c_{n}.jpg',quality=88)
P
