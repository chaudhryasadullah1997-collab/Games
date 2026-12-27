# Cuts monsters, props and heroes out of the green sheets in art/sheets into game/img. Overwrites them.
# Needs: pip install pillow numpy scipy. Usage: python tools/cut.py [sheet ...]
import sys,os,numpy as np
from PIL import Image
from scipy import ndimage as nd
B=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));S=B+'/art/sheets/';O=B+'/game/img/'
SHEETS={'h1':'lamplighter cutter leadsmith watcher','h2':'seamstress bellringer inkwright lensgrinder','dark':'moth lampeater wickless soot','tilt':'goat imp chandelier bob','tiny':'ant spider wasp cat','sound':'bat listener choir metronome','props':'snuffer brazier weight box','mage':'kindler w-staff wax','p1':'pillar tomb cup bread','p2':'boot candle portal jar','space':'jelly hound gazer orrery','draft':'draft meteor planet'}
for sh in (sys.argv[1:] or SHEETS):
    if not os.path.exists(S+sh+'.png'):print('no',sh);continue
    im=Image.open(S+sh+'.png').convert('RGB')
    a=np.asarray(im).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2]
    ex=g-np.maximum(r,b)                      # how green the pixel is
    al=1-np.clip((ex-28)/110,0,1)
    g2=np.minimum(g,np.maximum(r,b)*1.04+2)   # despill
    out=np.dstack([r,g2,b])
    fr=np.where(al[...,None]>.02,np.clip(out/np.maximum(al[...,None],.35)*np.where(al[...,None]<1,.75,1),0,255),0)
    m=al>.35;lab,n=nd.label(nd.binary_dilation(m,iterations=3))
    sz=nd.sum(m,lab,range(1,n+1));names=SHEETS[sh].split()
    big=[i+1 for i in np.argsort(-sz)[:len(names)]];cx={i:nd.center_of_mass(m,lab,i) for i in range(1,n+1) if sz[i-1]>3}
    big.sort(key=lambda i:cx[i][1]);own={i:i for i in big}
    for i in cx:
        if i not in own:own[i]=min(big,key=lambda j:abs(cx[j][1]-cx[i][1]))
    for nm,i in zip(names,big):
        mk=np.isin(lab,[k for k in own if own[k]==i]);ys,xs=np.where(mk&m)
        A=(al*mk*255).astype(np.uint8);im2=Image.fromarray(np.dstack([fr.astype(np.uint8),A]),'RGBA').crop((xs.min()-1,ys.min()-1,xs.max()+2,ys.max()+2))
        H=420 if nm in('snuffer','cat','soot','bob','metronome','boot','orrery','draft') else 300;k=min(1,H/max(im2.size));im2=im2.resize((max(1,round(im2.width*k)),max(1,round(im2.height*k))),Image.LANCZOS)
        im2.save(O+nm+'.webp',quality=86,method=4);print(nm,im2.size)
