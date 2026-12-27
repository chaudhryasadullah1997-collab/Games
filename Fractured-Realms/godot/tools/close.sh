# close.sh name class level [words]: a fight from close by, 30 pictures a second, as a sheet of every second picture
cd /tmp/f; FPS=30 RES=480x270 TMO=${TMO:-110} bash film.sh $1 $2 9 level=$3 hall=1 q=0 god close cy=${CY:-3.4} cz=${CZ:-5.2} ${@:4}
rm -rf /tmp/f/fr_$1; mkdir /tmp/f/fr_$1; ffmpeg -v error -i $1.avi -q:v 3 /tmp/f/fr_$1/%03d.jpg 2>/dev/null
python3 - $1 ${OFF:-0} <<'P'
import sys,glob
from PIL import Image
L=sorted(glob.glob(f'/tmp/f/fr_{sys.argv[1]}/*.jpg')); o=int(sys.argv[2]) or max(0,len(L)-61); print(len(L)); L=L[o::2][:30]
w=Image.new('RGB',(5*384,6*216))
for k,x in enumerate(L): w.paste(Image.open(x).resize((384,216)),(k%5*384,k//5*216))
w.save(f'/tmp/f/c_{sys.argv[1]}.jpg',quality=85)
P
