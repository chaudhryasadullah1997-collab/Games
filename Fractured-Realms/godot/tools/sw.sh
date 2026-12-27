# sw.sh out hero weapon:anim ... : one strip per movement, big
cd /root/gd/game; O=$1; H=$2; shift 2; i=0; rm -f /tmp/f/sw_*.jpg
printf '%s\n' "$@" | cat -n | xargs -P4 -L1 sh -c 'timeout 60 xvfb-run -a -s "-screen 0 1600x500x24" /tmp/dl/godot/Godot_v4.8-stable_linux.x86_64 --path . --audio-driver Dummy --resolution 1600x500 sheet.tscn -- /tmp/f/sw_$(printf %02d $1).jpg '$H' ${2%%:*} ${2##*:} >/tmp/f/sw_$1.log 2>&1' x
python3 - $O "$@" <<'P'
import sys,glob
from PIL import Image,ImageDraw
L=sorted(glob.glob('/tmp/f/sw_*.jpg')); I=[Image.open(x).convert('RGB') for x in L]; I=[x.crop((0,60,x.width,x.height-40)) for x in I]
h=I[0].height; w=Image.new('RGB',(1600,h*len(I)))
for i,x in enumerate(I): w.paste(x,(0,i*h)); ImageDraw.Draw(w).text((8,i*h+4),sys.argv[2+i],fill='white')
w.save(sys.argv[1],quality=85)
P
