cd /tmp/f; rm -f play3.done; for x in "$@"; do set -- $x; (n=$1;c=$2;l=$3;s=$4;h=$5;shift 5; FPS=12 RES=640x360 TMO=200 bash film.sh $n $c $s level=$l hall=$h q=1 god "$@" >/dev/null 2>&1; rm -rf fr_$n; mkdir fr_$n; ffmpeg -v error -i $n.avi -q:v 3 -vf scale=640:-1 fr_$n/%03d.jpg; python3 - $n <<'P'
import sys,glob
from PIL import Image
L=sorted(glob.glob(f'/tmp/f/fr_{sys.argv[1]}/*.jpg'))[-48:][::2]; w=Image.new('RGB',(4*480,6*270)); print(len(L))
for k,x in enumerate(L): w.paste(Image.open(x).resize((480,270)),(k%4*480,k//4*270))
w.save(f'/tmp/f/c_{sys.argv[1]}.jpg',quality=85)
P
) & done; wait; echo ok > play3.done
