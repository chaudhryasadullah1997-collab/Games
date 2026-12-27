# monsters.py srcgame dstgame [name..] : makes a painted monster model into one of stained glass:
# its surface is cut into flat panes with lead between them, coloured from the realm pictures.
import sys,re,json,base64,os,math
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage as N
H=lambda s:[np.array([int(c[i:i+2],16) for i in (1,3,5)])/255 for c in s.split()]
WHITE='#5f7f96 #8fb3c4 #b9d3dc #d8e6ec #c9b9e6 #a8e0dc #efe3f2 #ffffff'
AMBER='#4a1f08 #7a3a0c #a8560f #cf7a16 #e89a24 #f3b840 #ffdf8a'
CYAN='#04181d #082a30 #0c3a40 #12525a #1b6f76'
# name: panes, colours dark to light, lead colour, how much the lead and the glass shine by themselves
C=dict(moth=(110,WHITE,'#1b2230',0,.35),lampeater=(130,WHITE+' #ffb04a','#1b2230',0,.35),wickless=(130,'#3b5066 #5f7f96 #8fb3c4 #b9d3dc #d8e6ec #c9b9e6 #ffffff','#141a26',0,.3),
 goat=(140,'#8a63c4 #b08be0 #cdb4f2 #e6d6fb #f6eefe #ffd0f0 #ffffff','#24143a',0,.35),imp=(140,'#4a1140 #7a1a55 #a8286a #cf4a86 #e87aa0 #8a3ac0 #ffb0a0','#1a0820',0,.3),chandelier=(150,'#5a3a10 #8a5f1a #b8862a #dcae46 #f6d878 #fff2c0 #b45adf','#1c1208',0,.45),bob=(90,'#3a1a5e #5e2a94 #8a44c8 #b478ea #d8b0fa #8d8398 #f0dcff','#17101f',0,.35),
 ant=(120,AMBER,'#241004',0,.35),spider=(120,'#3a1806 #6a3209 #9a5512 #c87a1c #e8a43a #ffd27a #e9dcc0','#1c0c03',0,.3),wasp=(120,'#6a3a06 #b06a0e #e09a1c #f7c640 #ffe89a #fff6d8 #ffffff','#1c1004',0,.4),
 cat=(120,CYAN,'#52e6f2',.9,.1),bat=(120,CYAN,'#52e6f2',.9,.1),listener=(140,CYAN,'#52e6f2',.9,.1),choir=(150,CYAN+' #3a8f96','#52e6f2',.9,.1),metronome=(120,'#1a1408 #2c2410 #4a3a16 #6a5420 #12525a','#52e6f2',.7,.1),
 jelly=(120,'#0f5a78 #1c86a0 #35b3c4 #6fdfe2 #b0f4f0 #d8fbff #a48af0','#0a2436',0,.8),gazer=(130,'#15204a #24367c #3a58b8 #5f86e0 #9ab8fa #7a4ad0 #f0c050','#0a0d20',0,.4),orrery=(150,'#5a3a10 #8a5f1a #b8862a #dcae46 #f6d878 #2a4aa0 #6fa0f0','#1a1206',0,.35),
 snuffer=(230,'#1e0a38 #34125c #4c1c82 #6a2aa8 #8a44c8 #b478ea #5a2a94','#0c0616',0,.25),draft=(0,'','#1c1814',0,.12))
def load(p):
    s=open(p).read();h=json.loads(re.search(r'\{\.\.\.(\{.*?\}),d:',s,re.S).group(1));b=base64.b64decode(re.search(r"d:'([^']*)'",s).group(1));n,t=h['n'],h['t'];o=4*n
    uv=np.frombuffer(b,np.uint16,n*2,o).reshape(-1,2)/65535;o+=4*n;P=np.frombuffer(b,np.int16,n*3,o).reshape(-1,3)/6e4;o+=6*n;return h,uv,P,np.frombuffer(b,np.uint16,t*3,o).reshape(-1,3).astype(int)
def spread(P,k,rng): # corners far apart from each other
    i=rng.integers(len(P));L=[i];d=((P-P[i])**2).sum(1)
    for _ in range(k-1):i=int(np.argmax(d*(.05+.95*rng.random(len(P))**2)));L.append(i);d=np.minimum(d,((P-P[i])**2).sum(1))
    return P[L]
def where(uv,P,F,S): # for every point of the texture: its place on the body
    M=np.zeros((S,S,3),np.float32);ok=np.zeros((S,S),bool);T=np.stack([uv[:,0]*S-.5,(1-uv[:,1])*S-.5],1)
    for f in F:
        a,b,c=T[f];x0,y0=np.floor(np.minimum(np.minimum(a,b),c)).astype(int)-1;x1,y1=np.ceil(np.maximum(np.maximum(a,b),c)).astype(int)+2;x0,y0=max(0,x0),max(0,y0);x1,y1=min(S,x1),min(S,y1)
        d=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1])
        if abs(d)<1e-9 or x1<=x0 or y1<=y0:continue
        x=np.arange(x0,x1)[None]-a[0];y=np.arange(y0,y1)[:,None]-a[1];u=(x*(c[1]-a[1])-(c[0]-a[0])*y)/d;v=((b[0]-a[0])*y-x*(b[1]-a[1]))/d;e=.8/max(1,abs(d))**.5+.02;m=(u>-e)&(v>-e)&(u+v<1+e)
        q=P[f[0]]+u[...,None]*(P[f[1]]-P[f[0]])+v[...,None]*(P[f[2]]-P[f[0]]);M[y0:y1,x0:x1][m]=q[m];ok[y0:y1,x0:x1]|=m
    return M,ok
def go(n,src,dst,S=1024):
    k,pal,lead,ls,gs=C[n];rng=np.random.default_rng(sum(map(ord,n)));h,uv,P,F=load(f'{src}/js/m/{n}.js');im=np.asarray(Image.open(f'{src}/img/m-{n}.webp').convert('RGB').resize((S,S))).astype(np.float32)/255;lum=im.max(2)
    M,ok=where(uv,P,F,S);X=M[ok];lead=H(lead)[0]
    if n=='draft': # drawn on paper, as in her picture: cream, with ink lines
        l=im[ok]@[.3,.59,.11];l=(l-np.quantile(l,.03))/(np.quantile(l,.97)-np.quantile(l,.03));l=np.clip(l,0,1);ln=(np.sin((X[:,0]*1.2+X[:,1]*.8+X[:,2]*.5)*330+np.sin(X[:,1]*40)*2)>.45)&(l<.42);ln|=(np.sin((X[:,0]*.7-X[:,1]*1.1+X[:,2])*360)>.55)&(l<.2)
        c=np.array([.34,.29,.22])+(np.array([.93,.86,.72])-np.array([.34,.29,.22]))*(l**.7)[:,None];c[ln]*=.45;c*=.62;a=np.full(len(X),1.);P2,Nn=P,None
    else:
        ST=np.array([1,.62,1.]);X=X*ST;s=spread(P*ST,k,rng);T=cKDTree(s);d,i=T.query(X,k=3);b=lambda j:(d[:,j]**2-d[:,0]**2)/(2*np.linalg.norm(s[i[:,j]]-s[i[:,0]],axis=1)+1e-9);e=np.minimum(b(1),b(2))
        l=lum[ok];cl=np.bincount(i[:,0],l,k)/np.maximum(1,np.bincount(i[:,0],minlength=k));rk=np.argsort(np.argsort(cl))/k;pal=H(pal);m=len(pal)
        ci=np.clip((rk*.7+rng.random(k)*.42-.06)*m,0,m-1).astype(int);col=np.array([pal[q] for q in ci])*(.85+.3*rng.random((k,1)))
        if n=='snuffer': # a bronze bell for a head, candles behind the glass
            top=s[:,1]>.24*.62;br=H('#5a4018 #8a6424 #b88a3a #e0b860');col[top]=[br[q] for q in rng.integers(0,4,top.sum())]
            for q in np.flatnonzero(~top&(rng.random(k)<.2)):col[q]=H('#ff9a3a')[0]
        g=rng.normal(size=(k,3));g/=np.linalg.norm(g,axis=1,keepdims=True);sz=np.sqrt(np.bincount(i[:,0],minlength=k).max());t=((X-s[i[:,0]])*g[i[:,0]]).sum(1);t/=np.abs(t).max()*.5
        cloud=sum(np.sin(X@v*f+p)for v,f,p in [(rng.normal(size=3),38,1),(rng.normal(size=3),67,2),(rng.normal(size=3),110,4)])/3
        c=col[i[:,0]]*(1+.34*np.clip(t,-1,1)+.13*cloud)[:,None]*(.82+.36*np.clip(l,0,1))[:,None]
        w=.0036*(.95 if ls else .85);edge=np.clip((e-w)/(w*.55),0,1)[:,None];rim=np.exp(-((e-w*2.1)/(w*.6))**2)[:,None]*.35;c=c*(1+rim)+rim*.1;c=c*edge+lead*(1-edge);c=np.clip(c,0,1.2);c=c*.8*(1-.36*c.max(1,keepdims=True)**2);a=1-(gs*.36*edge[:,0]*np.clip(c.max(1),0,1)+ls*.24*(1-edge[:,0]))
        hot=lum[ok]>.93;c[hot]=im[ok][hot];a[hot]=.8
        # flat panes: every corner moves to the plane of its pane
        fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]);vi=T.query(P*ST)[1];vn=np.zeros_like(P)
        for j in range(3):np.add.at(vn,F[:,j],fn)
        pn=np.zeros((k,3));np.add.at(pn,vi,vn);pc=np.stack([np.bincount(vi,P[:,q],k) for q in range(3)],1)/np.maximum(1,np.bincount(vi,minlength=k))[:,None];q=np.linalg.norm(pn,axis=1)/(np.bincount(vi,np.linalg.norm(vn,axis=1),k)+1e-9);pn/=np.linalg.norm(pn,axis=1,keepdims=True)+1e-9
        off=((P-pc[vi])*pn[vi]).sum(1);ok2=q[vi]>.55;P2=P-pn[vi]*(np.clip(off,-.03,.03)*.75*ok2)[:,None];sm=vn/(np.linalg.norm(vn,axis=1,keepdims=True)+1e-9);Nn=np.where(ok2[:,None],pn[vi]*.7+sm*.3,sm);Nn/=np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9
    o=np.zeros((S,S,4),np.float32);o[ok,:3]=np.clip(c,0,1);o[ok,3]=np.clip(a,0,1);ix=N.distance_transform_edt(~ok,return_distances=False,return_indices=True);o=o[ix[0],ix[1]];Image.fromarray((o*255).astype(np.uint8),'RGBA').save(f'{dst}/img/m-{n}.webp',quality=84,alpha_quality=75,exact=True)
    if Nn is not None:
        t=open(f'{src}/js/m/{n}.js').read();raw=bytearray(base64.b64decode(re.search(r"d:'([^']*)'",t).group(1)));nv=h['n'];nq=np.zeros((nv,4),np.int8);nq[:,:3]=np.round(Nn*127);raw[:4*nv]=nq.tobytes();raw[8*nv:14*nv]=np.round(np.clip(P2,-.546,.546)*6e4).astype(np.int16).tobytes()
        open(f'{dst}/js/m/{n}.js','w').write(t[:t.index("d:'")]+"d:'"+base64.b64encode(bytes(raw)).decode()+"'};\n")
    print(n,round(ok.mean(),2),os.path.getsize(f'{dst}/img/m-{n}.webp')//1024,'K',flush=True)
if __name__=='__main__':
    for n in sys.argv[3:] or C:go(n,*sys.argv[1:3])
