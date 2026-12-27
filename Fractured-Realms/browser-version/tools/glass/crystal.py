# crystal.py srcgame dstgame [name..] : makes a monster model into cut crystal, as in picture 84:
# few large flat facets with bright edges, a warm heart inside. Colours per monster come from monsters.py.
import sys,os,json,base64,re
import numpy as np, fast_simplification as fs
from PIL import Image
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from monsters import load,H,C
ICE='#46505f #6d7a8c #93a3b3 #b7c6d0 #d3dfe6 #ecf4f8 #ffffff'
# colours dark to light (default: monsters.py), facets, share of facets that catch a rainbow colour
W=dict(moth=(ICE,900,.4),lampeater=(ICE,900,.3),wickless=(ICE,900,.25),cat=(None,900,0),bat=(None,900,0),listener=(None,900,0),choir=(None,900,0),metronome=(None,900,0),goat=('#5a4a86 #8d7cb8 #b9a9dc #d9cdf0 #efe7fb #ffffff',900,.25),spider=(None,1100,0),chandelier=(None,1200,.1),orrery=(None,1200,.1))
RB=H('#f2a9d6 #9fe6dc #f6e3a0 #a9c4ff #c9a6f2')
S,G=1024,32
def go(n,src,dst):
    pal,tn,ir=W.get(n,(None,900,.08));k,p0,lead,ls,gs=C[n];pal=H(pal or p0);line=H(lead)[0] if ls else None
    h,uv,P,F=load(f'{src}/js/m/{n}.js');im=np.asarray(Image.open(f'{src}/img/m-{n}.webp').convert('RGB'));hh,ww=im.shape[:2]
    c=uv[F].mean(1);hot=im[np.clip(((1-c[:,1])*hh).astype(int),0,hh-1),np.clip((c[:,0]*ww).astype(int),0,ww-1)].max(1)>240;hc=P[F].mean(1)[hot]
    _,i,inv=np.unique(np.round(P*4000).astype(int),axis=0,return_index=True,return_inverse=True);f=inv.reshape(-1)[F];f=f[(f[:,0]!=f[:,1])&(f[:,1]!=f[:,2])&(f[:,0]!=f[:,2])]
    V=P[i].astype(np.float32)
    if len(f)>tn:V,f=fs.simplify(V,f.astype(np.int32),target_count=tn,agg=5)
    f=f[:G*G];Q=V[f];N=np.cross(Q[:,1]-Q[:,0],Q[:,2]-Q[:,0]);ar=np.linalg.norm(N,axis=1);ok=ar>1e-9;f,Q,N=f[ok],Q[ok],N[ok]/ar[ok][:,None];t=len(f);rng=np.random.default_rng(sum(map(ord,n)))
    E={};[E.setdefault(tuple(sorted((int(f[a,j]),int(f[a,(j+1)%3])))),[]).append(a) for a in range(t) for j in range(3)]
    lt=N@(np.array([-.45,.75,.48]));m=len(pal);r=np.clip((lt*.42+.5+rng.normal(size=t)*.13)*m,0,m-1).astype(int);col=pal[r] if isinstance(pal,np.ndarray) else np.array([pal[q] for q in r])
    ri=rng.random(t)<ir;col[ri]=col[ri]*.35+np.array(RB)[rng.integers(0,5,ri.sum())]*.7
    lo,hi=Q.reshape(-1,3).min(0),Q.reshape(-1,3).max(0);ctr=(Q.mean(1)*ar[ok][:,None]).sum(0)/ar[ok].sum();d=np.linalg.norm((Q.mean(1)-ctr)/(hi-lo),axis=1);heart=np.exp(-(d/.19)**2)*(0 if ls else .8);A=H('#ffa63a')[0]
    im=np.zeros((S,S,4),np.float32);c_=S//G;y,x=np.mgrid[0:c_,0:c_]+.5;pad=3;w=c_-2*pad;uvs=np.zeros((t,3,2));u=(x-pad)/w;v=(y-pad)/w;B=[1-u-v,u,v]
    for a in range(t):
        gx,gy=a%G,a//G;uvs[a]=[((gx*c_+pad+px*w)/S,1-(gy*c_+pad+py*w)/S) for px,py in((0,0),(1,0),(0,1))]
        e=np.full((c_,c_),9.)
        for j in range(3):
            o=E[tuple(sorted((int(f[a,j]),int(f[a,(j+1)%3]))))];L=not(len(o)==2 and N[o[0]]@N[o[1]]>(.72 if ls else .95))
            if L:e=np.minimum(e,B[(j+2)%3])
        g=np.clip(1+.30*(B[int(rng.integers(3))]-.33),.7,1.3)[...,None];k_=np.exp(-(np.maximum(e,0)/(.06 if ls else .07))**2)[...,None];q=col[a]*g*(1-heart[a])+A*1.1*heart[a]
        q=q*(1-k_)+(line if ls else np.clip(col[a]*1.25+.22,0,1))*k_;al=1-np.clip(heart[a]*.3+(ls*.22*k_[...,0] if ls else 0),0,.95)
        s=(slice(gy*c_,gy*c_+c_),slice(gx*c_,gx*c_+c_));im[s][...,:3]=np.clip(q,0,2)**(1.3 if ls else 1.55)*(1-k_*0 if not ls else np.where(k_>.4,1.,.45))*(1 if ls else .6);im[s][...,3]=al
        if len(hc) and np.min(((hc-Q[a].mean(0))**2).sum(1))<.012**2:im[s][...,:3]=[1,.93,.75];im[s][...,3]=.7
    n3=np.repeat(N,3,0);raw=np.zeros((3*t,4),np.int8);raw[:,:3]=np.round(n3*127);P3=Q.reshape(-1,3)
    b=raw.tobytes()+np.round(uvs.reshape(-1,2)*65535).astype(np.uint16).tobytes()+np.round(np.clip(P3,-.546,.546)*6e4).astype(np.int16).tobytes()+np.arange(3*t).astype(np.uint16).tobytes()
    h.update(n=3*t,t=t);s=open(f'{src}/js/m/{n}.js').read();head=s[:s.index('{...')];tail=s[s.index("d:'"):];tail=tail[tail.index("'",3)+1:]
    open(f'{dst}/js/m/{n}.js','w').write(head+'{...'+json.dumps(h,separators=(',',':'))+",d:'"+base64.b64encode(b).decode()+"'"+tail)
    Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8),'RGBA').save(f'{dst}/img/m-{n}.webp',quality=86,alpha_quality=80,exact=True);print(n,t,round(os.path.getsize(f'{dst}/img/m-{n}.webp')/1024),'K',flush=True)
if __name__=='__main__':
    for n in sys.argv[3:] or [k for k in C if k not in('snuffer','draft')]:go(n,*sys.argv[1:3])
