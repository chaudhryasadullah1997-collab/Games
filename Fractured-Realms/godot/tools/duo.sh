# duo.sh name times words...: the same moment on the PC and on the phone
(RES=1600x900 TMO=280 FPS=20 N=20 bash /root/gd/shot.sh /tmp/f/$1-pc kindler $2 hall=1 q=2 sc=1 "${@:3}" > /tmp/f/$1-pc.log 2>&1) &
(RES=1600x740 TMO=280 FPS=20 N=20 RM=mobile bash /root/gd/shot.sh /tmp/f/$1-ph kindler $2 touch hall=1 q=1 "${@:3}" > /tmp/f/$1-ph.log 2>&1) & wait
grep -h "SCRIPT ERROR\|SHADER ERROR" /tmp/f/$1-*.log; python3 - $1 <<'P'
import sys,glob
from PIL import Image
a=sorted(glob.glob(f'/tmp/f/{sys.argv[1]}-pc-*.jpg'));b=sorted(glob.glob(f'/tmp/f/{sys.argv[1]}-ph-*.jpg'));n=max(len(a),len(b))
o=Image.new('RGB',(1600,n*450))
for i,f in enumerate(a): o.paste(Image.open(f).resize((800,450)),(0,i*450))
for i,f in enumerate(b): o.paste(Image.open(f).resize((800,370)),(800,i*450))
o.save('/tmp/f/v.jpg',quality=93)
P
