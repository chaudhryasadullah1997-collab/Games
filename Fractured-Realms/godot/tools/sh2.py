import sys,os
from PIL import Image
n=sys.argv[1:]; W=Image.new('RGB',(1680,473*((len(n)+1)//2)))
for i,a in enumerate(n):
    f=f'/tmp/f/lok/{a}.jpg'
    if os.path.exists(f): W.paste(Image.open(f).resize((838,471)),(i%2*840,i//2*473))
W.save('/tmp/f/t.jpg',quality=88)
