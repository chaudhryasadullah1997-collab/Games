# v4w.sh a b c d : four phone pictures, middle parts
python3 - "$@" <<'P'
import sys
from PIL import Image
a=Image.new('RGB',(2000,1240))
for i,n in enumerate(sys.argv[1:5]): im=Image.open(f'/tmp/f/{n}.jpg').crop((420,60,1700,1000)); im=im.resize((1000,734)).crop((0,60,1000,680)); a.paste(im,((i%2)*1000,(i//2)*620))
a.save('/tmp/f/v.jpg',quality=92)
P
