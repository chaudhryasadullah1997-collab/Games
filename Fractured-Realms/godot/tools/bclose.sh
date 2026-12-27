# bclose.sh name class level seconds [words]: the boss fight from nearby; sheet of the last seconds
cd /tmp/f; FPS=${FPS:-15} RES=480x270 TMO=${TMO:-115} bash film.sh $1 $2 $4 level=$3 hall=4 q=0 god bhp=${BHP:-1} close cy=${CY:-5.2} cz=${CZ:-8.0} ${@:5}
rm -rf fr_$1; mkdir fr_$1; ffmpeg -v error -i $1.avi -q:v 3 fr_$1/%03d.jpg 2>/dev/null
python3 - $1 ${OFF:-0} ${N:-48} ${STEP:-1} <<'P'
import sys,glob
from PIL import Image,ImageDraw
L=sorted(glob.glob(f'/tmp/f/fr_{sys.argv[1]}/*.jpg')); n=int(sys.argv[3]);st=int(sys.argv[4]);o=int(sys.argv[2]) or max(0,len(L)-n*st); print(len(L)); L=L[o::st][:n]
w=Image.new('RGB',(6*320,-(-n//6)*180))
for k,x in enumerate(L): im=Image.open(x).resize((320,180)); ImageDraw.Draw(im).text((4,4),x[-7:-4],fill='white'); w.paste(im,(k%6*320,k//6*180))
w.save(f'/tmp/f/c_{sys.argv[1]}.jpg',quality=85)
P
