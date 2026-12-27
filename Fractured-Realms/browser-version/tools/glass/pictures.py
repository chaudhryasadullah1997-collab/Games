# pictures.py pictures imgdir : menu pictures cut from the originals (portraits, realms, weapons)
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as N
S,D=sys.argv[1:3];op=lambda n:Image.open(f'{S}/{n}.webp').convert('RGB');sv=lambda i,n,q=80:i.save(f'{D}/{n}.webp',quality=q)
for n,k in dict(key=94,shadow=84,tilted=83,tiny=82,sound=81,space=77,draft=79,bosses=85).items():sv(op(k).resize((1280,720),3),'a-'+n)
sv(op(80).resize((1600,900),3),'shop',74)
# left edge and top of a 1125x625 window on each hero picture (1328x1760), scaled by k
for n,(p,x,y,w) in dict(lensgrinder=(86,250,0,1000),inkwright=(87,240,90,900),bellringer=(88,250,260,900),seamstress=(89,190,120,950),watcher=(90,130,250,1000),leadsmith=(91,200,180,1050),cutter=(92,190,90,900),lamplighter=(93,250,110,900)).items():
    sv(op(p).crop((x,y,x+w,y+round(w*625/1125))).resize((1125,625),3),'p-'+n)
im=np.asarray(op(73)).astype(np.float32)/255;H,W=im.shape[:2];cw,ch=W/4,H/3;cut={}
for i,n in enumerate('blade cutters maul spear chain kiln bow needle prism pipe bell moth'.split()):
    r,c=divmod(i,4);y0,x0=round(r*ch),round(c*cw);a=im[y0:round((r+1)*ch),x0:round((c+1)*cw)];l=a.max(2);sat=N.gaussian_filter(l,1)
    e=N.gaussian_gradient_magnitude(l,1.2)>.02;m=N.binary_closing(e|(l>.5),iterations=4);lab,q=N.label(m);sz=np.bincount(lab.ravel());sz[0]=0;m=np.isin(lab,np.nonzero(sz>max(400,sz.max()*.004))[0]);m=N.binary_erosion(m,iterations=3)
    if n in('kiln','bell','moth','prism','pipe','maul'):m=N.binary_fill_holes(m)
    bg=np.array([.05,.05,.09]);g=np.clip((l-.17)*1.15,0,.55);al=np.maximum(np.clip(N.gaussian_filter(m.astype(np.float32),1.1),0,1),g*(N.distance_transform_edt(~m)<90))
    o=np.clip((a-bg*(1-al[...,None]))/np.maximum(al[...,None],.02),0,1);cut[n]=Image.fromarray((np.dstack([o,al])*255).astype(np.uint8),'RGBA')
def fit(i,n):
    b=i.getchannel('A').point(lambda v:255*(v>40)).getbbox();i=i.crop(b);i.thumbnail((256,256),3);sv(i,'w-'+n,86)
for n,i in cut.items():fit(i,n)
# no picture of the staff exists: the pipe's rod with the chain's lantern on it
rod=cut['pipe'];w,h=rod.size;k=np.asarray(rod).copy();yy,xx=np.mgrid[:h,:w];k[xx/w*500+375-yy/h*375>470]=0;LA=cut['chain'].crop((int(w*.5),int(h*.22),int(w*.82),int(h*.96)));la=LA.resize((round(LA.width*.62),round(LA.height*.62)),3).rotate(-45,3,expand=True)
st=Image.new('RGBA',rod.size);st.alpha_composite(Image.fromarray(k,'RGBA'));st.alpha_composite(la,(int(w*.62-la.width/2),max(0,int(h*.30-la.height/2))));fit(st,'staff')
# the lantern a thrown chain ends in
la=LA.copy();la.thumbnail((160,160),3);sv(la,'h-lantern',86)
