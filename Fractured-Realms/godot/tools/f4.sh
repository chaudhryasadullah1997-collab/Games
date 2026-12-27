cd /tmp/fire; for k in burst jet flame comet; do python3 /root/gd/tools/fire3.py $k $1 1 2>&1 | grep -v "^\w* [0-9]* [0-9]* \[" & done; wait; python3 /tmp/f/seefire.py burst jet; cp /tmp/f/v.jpg /tmp/f/va.jpg; python3 /tmp/f/seefire.py flame comet
python3 -c "
from PIL import Image
a=Image.open('/tmp/f/va.jpg');b=Image.open('/tmp/f/v.jpg');o=Image.new('RGB',(1920,1920));o.paste(a,(0,0));o.paste(b,(0,960));o.save('/tmp/f/v.jpg')"
