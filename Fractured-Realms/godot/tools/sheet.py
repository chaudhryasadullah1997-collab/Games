import sys,glob
from PIL import Image
w=Image.new('RGB',(1920,360*2*len(sys.argv[2:])));y=0
for n in sys.argv[2:]:
    L=sorted(glob.glob(f'/tmp/f/fr_{n}/*.jpg'));P=L[min(24,len(L)//2):];P=[P[i*len(P)//6] for i in range(6)]
    for k,i in enumerate(P):w.paste(Image.open(i).resize((640,360)),(k%3*640,y+k//3*360))
    y+=720
w.save(sys.argv[1],quality=86)
