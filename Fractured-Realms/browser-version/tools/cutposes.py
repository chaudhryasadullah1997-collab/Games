# cuts v3 green sheets: grid of rows x cols, each connected blob goes to the nearest cell
import sys,numpy as np
from PIL import Image
from scipy import ndimage as nd
import os
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
S=R+'/art/sheets/v3-';O=R+'/game/img/'
T='w s'.split()
def pose(n):return [[x+'-'+t for x in n.split()] for t in T]
SH={'dark':pose('moth lampeater wickless soot'),'tilted':pose('goat imp chandelier bob'),'tiny':pose('ant spider wasp cat'),'sound':pose('bat listener choir metronome'),'space':pose('jelly hound gazer orrery'),
'bosses':[['snuffer-w','snuffer-s','draft-w','draft-s']],'props':[['urn','barrel','pew','angel'],['door','anvil','chest','spikes']]}
for sh in sys.argv[1:] or SH:
    a=np.asarray(Image.open(S+sh+'.png').convert('RGB')).astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2]
    al=1-np.clip((g-np.maximum(r,b)-28)/110,0,1);g2=np.minimum(g,np.maximum(r,b)*1.04+2)
    fr=np.where(al[...,None]>.02,np.clip(np.dstack([r,g2,b])/np.maximum(al[...,None],.35)*np.where(al[...,None]<1,.75,1),0,255),0)
    m=al>.35;lab,n=nd.label(nd.binary_dilation(m,iterations=3));sz=nd.sum(m,lab,range(1,n+1));C=nd.center_of_mass(m,lab,range(1,n+1));bx=nd.find_objects(lab)
    rows=SH[sh];N=sum(map(len,rows));big=[i for i in np.argsort(-sz)[:N]];big.sort(key=lambda i:C[i][0])
    order=[];k=0
    for row in rows:order+=list(zip(row,sorted(big[k:k+len(row)],key=lambda i:C[i][1])));k+=len(row)
    own={}
    for i in range(n):
        if sz[i]>3:own[i]=i if i in big else min(big,key=lambda j:np.hypot(*[max(bx[j][d].start-C[i][d],0,C[i][d]-bx[j][d].stop) for d in(0,1)]))
    for nm,i in order:
        mk=np.isin(lab,[k+1 for k in own if own[k]==i]);ys,xs=np.where(mk&m);A=(al*mk*255).astype(np.uint8)
        im=Image.fromarray(np.dstack([fr.astype(np.uint8),A]),'RGBA').crop((xs.min()-1,ys.min()-1,xs.max()+2,ys.max()+2));raw=im.size
        base=nm.split('-')[0];H=420 if base in('snuffer','cat','soot','bob','metronome','orrery','draft') else 300;k=min(1,H/max(im.size))
        im=im.resize([max(1,round(v*k)) for v in im.size],Image.LANCZOS);im.save(O+nm+'.webp',quality=86,method=4);print(nm,raw,im.size,end='; ')
