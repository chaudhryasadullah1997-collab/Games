# white paper that shows through the painted hems: only on the lowest part of the coat.
import sys;sys.path[:0]=['/tmp/f','/root/gd']
from hand import *
from scipy import ndimage as nd
for n in ('kindler','seamstress','watcher'):
    P,U,F,M,B,_=hero(n);im=Image.open(G+f'hero/m-{n}.webp');a=np.asarray(im).astype(np.float32);c=a[...,:3];h,w=c.shape[:2];y=P[F][:,:,1].mean(1);m=Image.new('L',(w,h));d=ImageDraw.Draw(m)
    for t in U[F[y<P[:,1].min()+.42]]:d.polygon([(float(u*w),float(v*h)) for u,v in t],fill=1,outline=1)
    m=np.asarray(m)>0;mn,mx=c.min(-1),c.max(-1);bad=m&(mn>95)&(mx-mn<60);bad=nd.binary_dilation(bad,iterations=5)&m;ok=m&~bad;W=nd.gaussian_filter(ok.astype(np.float32),14)+1e-4
    fill=np.stack([nd.gaussian_filter(c[...,k]*ok,14)/W for k in range(3)],-1);k=nd.gaussian_filter(bad.astype(np.float32),1.5)[...,None];lum=c.mean(-1,keepdims=True);fine=np.clip(.75+.5*(lum/np.maximum(1,nd.gaussian_filter(lum[...,0],5)[...,None])-.5),.7,1.3)
    a=a.copy();a[...,:3]=c*(1-k)+fill*fine*k;Image.fromarray(a.clip(0,255).astype('u1'),im.mode).save(G+f'hero/m-{n}.webp',quality=94);print(n,'hem %.1f %% bad'%(100*bad.sum()/m.sum()))
