# v4.sh a b c d : four pictures in one
python3 - "$@" <<'P'
import sys
from PIL import Image
a=Image.new('RGB',(1840,1036))
for i,n in enumerate(sys.argv[1:5]): a.paste(Image.open(f'/tmp/f/{n}.jpg').resize((920,518)),((i%2)*920,(i//2)*518))
a.save('/tmp/f/v.jpg')
P
