import sys
from PIL import Image
L=sys.argv[1:]; w=Image.new('RGB',(1600,450*((len(L)+1)//2)))
for i,x in enumerate(L): w.paste(Image.open(f'/tmp/f/lok/{x}-0.jpg').convert('RGB').resize((800,450)),(i%2*800,i//2*450))
w.save('/tmp/f/t.jpg',quality=86)
