# two.sh "args for s.sh" "args" : two stills under each other -> Q.jpg
cd /tmp/f; rm -f tw?-*.jpg; (RES=${RES:-960x540} TMO=${TMO:-75} bash s.sh tw1 $1) & (RES=${RES:-960x540} TMO=${TMO:-75} bash s.sh tw2 $2) & wait; grep -h "SCRIPT\|SHADER" -A2 tw?.log | head -8
python3 -c "
from PIL import Image; import glob
s=Image.new('RGB',(960,1080))
for i in (1,2):
  L=sorted(glob.glob(f'tw{i}-*.jpg'))
  if L: s.paste(Image.open(L[-1]).resize((960,540)),(0,540*(i-1)))
s.save('Q.jpg')"
