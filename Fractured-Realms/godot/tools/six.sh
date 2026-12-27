# six.sh hall dz time class : the six realms from above, two at a time. ONLY="1 4" some of them
cd /tmp/f; H=${1:-1}; DZ=${2:--8}; T=${3:-3}; C=${4:-cutter}; L=(x drowned quiet space city forge window); O=${ONLY:-1 2 3 4 5 6}; rm -f six?-*.jpg
r(){ k=$1; h=$H; [ $k = 6 ] && h=0; RES=960x540 TMO=${TMO:-75} bash s.sh six$k $C $T level=${L[$k]} hall=$h dz=$DZ still; }
a=($O); n=${#a[@]}; (for ((i=0;i<n;i+=2)); do r ${a[$i]}; done) & (for ((i=1;i<n;i+=2)); do r ${a[$i]}; done) & wait
grep -h "SCRIPT\|SHADER\|rror" six?.log | sort | uniq -c | head -5
python3 -c "
from PIL import Image
import glob
o='$O'.split(); s=Image.new('RGB',(1920,540*((len(o)+1)//2)))
for i,k in enumerate(o):
  L=sorted(glob.glob(f'six{k}-*.jpg'))
  if L: s.paste(Image.open(L[-1]).resize((960,540)),(i%2*960,i//2*540))
s.save('Q.jpg')"
