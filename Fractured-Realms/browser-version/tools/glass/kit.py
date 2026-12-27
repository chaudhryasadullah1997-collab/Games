# Turns a flat stained-glass picture into a jointed 3D figure: every part of the body is a faceted solid whose
# outline and glass come straight from the picture. Pixel places are in the picture, 3D places in figure heights
# (y .5 at the top, -.5 at the soles, the figure looks along +z, picture right is +x).
import json,base64,math,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
V=lambda *a:np.array(a,float)
unit=lambda v:v/(np.linalg.norm(v) or 1)
TAU=math.tau
SGN=lambda b,m:b if not m else {3:6,4:7,5:8,6:3,7:4,8:5,9:12,10:13,11:14,12:9,13:10,14:11}.get(b,b)
class Fig:
    bk=None # a picture of the back too: its places are at bk minus the x of the front
    K=int(__import__('os').environ.get('ROUND','2')) # how much rounder than the given places
    def __init__(s,name,pic,px,J=None,bg=1):
        s.name=name;s.im=Image.open(pic).convert('RGB');s.S=1/px;s.T=[];s.J=J or dict(sh=(.115,.285,-.02),el=(.2,.155,-.005),wr=(.27,.045,.035),hip=(.062,-.02,0),kn=(.082,-.23,.01),an=(.094,-.44,0));bg and s.fill_bg()
    # ---- the picture ----
    def fill_bg(s):
        # the empty dark around the figure is filled with the glass beside it, mirrored, so an edge never shows a hole
        from scipy import ndimage as N
        a=np.asarray(s.im).astype(np.int16);H,W=a.shape[:2];c=np.median(np.concatenate([a[:9].reshape(-1,3),a[-9:].reshape(-1,3),a[:,:9].reshape(-1,3),a[:,-9:].reshape(-1,3)]),0)
        near=(np.abs(a-c).max(2)<30)&(a[...,2]-a[...,0]>4)&(a[...,0]-a[...,1]>-12)|(np.abs(a-c).max(2)<7);near=N.binary_opening(near,iterations=2);lb,_=N.label(near);e=np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]]));bg=np.isin(lb,e[e>0]);bg=N.binary_dilation(bg,iterations=7)
        iy,ix=N.distance_transform_edt(bg,return_distances=False,return_indices=True);yy,xx=np.mgrid[:H,:W];my,mx=np.clip(2*iy-yy,0,H-1),np.clip(2*ix-xx,0,W-1);b=bg[my,mx];my[b],mx[b]=iy[b],ix[b];o=np.asarray(s.im).copy();o[bg]=o[my[bg],mx[bg]];s.im=Image.fromarray(o)
    def clone(s,poly,dx,dy,soft=3):
        m=Image.new('L',s.im.size,0);ImageDraw.Draw(m).polygon(poly,fill=255);m=m.filter(ImageFilter.GaussianBlur(soft));o=s.im.transform(s.im.size,Image.AFFINE,(1,0,dx,0,1,dy));s.im=Image.composite(o,s.im,m)
    # ---- triangles: [(position, pixel, {bone:weight})]*3 ----
    def tri(s,a,b,c):
        if np.linalg.norm(np.cross(b[0]-a[0],c[0]-a[0]))>1e-9:s.T.append((a,b,c))
    # rounder: between the given places a curve is laid, k steps in each direction. The picture and the bones go straight
    def fine(s,G,k=3):
        R,C=len(G),len(G[0]);P=np.array([[c[0] for c in r] for r in G]);U=np.array([[c[1] for c in r] for r in G],float)
        W=np.zeros((R,C,17));
        for i,r in enumerate(G):
            for j,c in enumerate(r):
                for b,v in c[2].items():W[i,j,b]=v
        def up(A,ax,curve,ring):
            A=np.moveaxis(A,ax,0);n=len(A);o=[]
            if n<3 and curve:curve=False
            for i in range(n-1):
                a,b=A[i],A[i+1];p=A[i-1] if i else (A[n-2] if ring else a);q=A[i+2] if i+2<n else (A[1] if ring else b)
                for j in range(k):
                    t=j/k;L=a*(1-t)+b*t
                    if curve:
                        # a slope never larger than the steps beside it, so a curve cannot swing past its places
                        l=lambda x,y:np.where(x*y>0,np.sign(x)*np.minimum(np.abs(x+y)/2,2*np.minimum(np.abs(x),np.abs(y))),0) if not ring else (x+y)/2
                        m0,m1=l(a-p,b-a),l(b-a,q-b);t2,t3=t*t,t*t*t;L=(2*t3-3*t2+1)*a+(t3-2*t2+t)*m0+(3*t2-2*t3)*b+(t3-t2)*m1
                    o.append(L)
            o.append(A[-1]);return np.moveaxis(np.array(o),0,ax)
        ring=np.abs(P[:,0]-P[:,-1]).max()<1e-9
        P=up(up(P,0,1,0),1,1,ring);U=up(up(U,0,0,0),1,0,0);W=up(up(W,0,0,0),1,0,0)
        if ring:P[:,-1]=P[:,0]
        return [[(P[i,j],tuple(U[i,j]),{b:v for b,v in enumerate(W[i,j]) if v>1e-4}) for j in range(P.shape[1])] for i in range(P.shape[0])]
    def grid(s,G,flip=False,k=None):
        k=s.K if k is None else k
        if k>1:G=s.fine(G,k)
        for i in range(len(G)-1):
            for j in range(len(G[i])-1):
                a,b,c,d=G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1]
                if flip:a,b,c,d=a,d,c,b
                if (i+j)%2:s.tri(a,b,c);s.tri(a,c,d)
                else:s.tri(a,b,d);s.tri(b,c,d)
    # a solid along a line. st: one row per ring: full (xl,yl,xr,yr) or half (xm,ym,xr,yr[,xe,ye]) picture places
    # path: ring centres; r: ring half widths (None: from the picture) ; depth: thickness over width
    def tube(s,st,path,w,r=None,depth=.85,n=12,half=0,lat=None,caps=(1,1),both=False,sq=1.,dz=None,open_=0,jag=0.,bkst=None):
        P=[V(*p) for p in path];K=len(P);dep=depth if isinstance(depth,(list,tuple)) else [depth]*K
        for m in ([0,1] if both else [0]):
            G=[]
            for i in range(K):
                t=unit(P[min(K-1,i+1)]-P[max(0,i-1)]);L=V(*lat) if lat is not None else V(1,0,0);L=unit(L-t*L.dot(t));D=np.cross(t,L)
                if lat is None and D[2]<0:D=-D
                q=st[i];wd=r[i] if r else math.hypot(q[2]-q[0],q[3]-q[1])*s.S/(1 if half else 2);dp=dz[i] if dz else wd*dep[i];row=[]
                bk=s.bk if not half else None;ks=list(range(n//2+1))+list(range(n//2,n+1)) if bk else list(range(n+1))
                for kk,k in enumerate(ks):
                    a=k/n*TAU;c_,s_=math.cos(a),math.sin(a);f=lambda v:math.copysign(abs(v)**sq,v)
                    jk=1+jag*(((i*7+k%n*5)%3)-1);p=P[i]+(L*f(c_)*wd+D*f(s_)*dp)*jk
                    if half:
                        g=math.atan2(abs(c_),s_)/math.radians(half);g=g if g<=1 else max(0,2-g);px=(q[0]+(q[2]-q[0])*g,q[1]+(q[3]-q[1])*g)
                    else:
                        u=a/math.pi;u=u if u<=1 else 2-u;rear=bk and kk>n//2;qq=bkst[i] if rear and bkst else q;px=(qq[2]+(qq[0]-qq[2])*u,qq[3]+(qq[1]-qq[3])*u)
                        if rear:px=(bk-px[0],px[1])
                    ww=w(i/(K-1),p) if callable(w) else w[i]
                    if m:p=p*V(-1,1,1);ww={SGN(b,1):v for b,v in ww.items()}
                    row.append((p,px,ww))
                G.append(row)
            if s.K>1:G=s.fine(G,s.K)
            K_,n_=len(G),len(G[0])-1
            # start and end closed
            for e,i in ((0,0),(1,K_-1)):
                if caps[e]:
                    c=sum(x[0] for x in G[i][:-1])/n_;pc=(np.mean([x[1][0] for x in G[i][:-1]]),np.mean([x[1][1] for x in G[i][:-1]]));cv=(c,pc,G[i][0][2])
                    for k in range(n_):s.tri(*((cv,G[i][k],G[i][k+1])))
            s.grid(G,k=1)
    # an open sheet: st full rows, L and R 3D edges, bulge backwards; cols columns
    def sheet(s,st,L,R,w,cols=10,bulge=0.,wave=0.,mir=False):
        G=[]
        for i,q in enumerate(st):
            row=[]
            for k in range(cols+1):
                u=k/cols;p=V(*L[i])*(1-u)+V(*R[i])*u;b=bulge[i] if isinstance(bulge,(list,tuple)) else bulge
                p=p+V(0,0,-b*math.sin(u*math.pi)+wave*(i/(len(st)-1))*math.cos(u*math.pi*5));v=abs(2*u-1) if mir else u
                row.append((p,(q[0]+(q[2]-q[0])*v,q[1]+(q[3]-q[1])*v),w(i/(len(st)-1),p) if callable(w) else w[i]))
            G.append(row)
        s.grid(G)
    # a hood or a hair shell: half rows (mid, rim, side). Everything nearer the middle than the rim is open or sunk in
    def hood(s,st,path,r,w,sweep=150,n=7,ni=3,sink=.5,inner=True,front=None):
        G=[[],[]]
        for i,q in enumerate(st):
            xm,ym,xr,yr=q[:4];e=q[4:6] if len(q)>4 else None;rx,rz=r[i];C=V(*path[i])
            ue=0 if e is None else math.hypot(e[0]-xm,e[1]-ym)/max(1,math.hypot(xr-xm,yr-ym))
            ae=math.radians(q[6]) if len(q)>6 else ue*math.radians(sweep)
            cols=[]
            if inner:
                for k in range(ni):
                    a=ae*k/ni;f=k/ni;cols.append((a,sink if ae>.02 else 1,(xm+((e or (xm,ym))[0]-xm)*f*.9,ym+((e or (xm,ym))[1]-ym)*f*.9)))
                cols.append((ae,sink if ae>.02 else 1,(e or (xm,ym))));
            for k in range(n+1):
                f=k/n;a=ae+(math.pi-ae)*f;g=min(1,(a-ae)/max(.01,math.radians(sweep)-ae));e_=e or (xm,ym);g=g if a<=math.radians(sweep) else max(0,1-(a-math.radians(sweep))/2)
                cols.append((a,1,(e_[0]+(xr-e_[0])*g,e_[1]+(yr-e_[1])*g)))
            for m in (0,1):
                row=[]
                for a,k_,px in cols:
                    p=C+V(math.sin(a)*rx*k_,0,math.cos(a)*rz*k_);p=p*V(-1 if m else 1,1,1);row.append((p,px,w(i/(len(st)-1),p) if callable(w) else w[i] if isinstance(w,list) else w))
                G[m].append(row)
        s.grid(G[0]);s.grid(G[1],True)
    # a crystal between two points: px a triangle in the picture
    def spike(s,a,b,r,px,w,n=4,mid=.35):
        a,b=V(*a),V(*b);t=unit(b-a);L=unit(np.cross(t,V(.3,.2,1)));D=np.cross(t,L);A=(a,px[0],w);B=(b,px[2],w);c=a+(b-a)*mid
        R=[(c+(L*math.cos(k/n*TAU)+D*math.sin(k/n*TAU))*r,px[1] if k%2 else ((px[0][0]+px[1][0])/2,(px[0][1]+px[1][1])/2),w) for k in range(n+1)]
        for k in range(n):s.tri(A,R[k],R[k+1]);s.tri(B,R[k+1],R[k])
    def ball(s,c,r,px,w,nu=8,nv=5):
        c=V(*c);r=V(*r) if isinstance(r,(tuple,list)) else V(r,r,r);x0,y0,x1,y1=px;G=[]
        for i in range(nv+1):
            b=math.pi*(i/nv-.5);row=[]
            for k in range(nu+1):
                a=k/nu*TAU;u=a/math.pi;u=u if u<1 else 2-u;row.append((c+r*V(math.cos(a)*math.cos(b),math.sin(b),math.sin(a)*math.cos(b)),(x1+(x0-x1)*u,y1+(y0-y1)*i/nv),w))
            G.append(row)
        s.grid(G,True)
    # a face. lm: picture places of landmarks; the visible half is used for both sides
    # chin nose brow eye(outer corner) mouth(corner) jaw(corner under the ear) top(hairline middle)
    LM=dict(chin=(0,0),nose=(0,.36),brow=(0,.62),eye=(42,.55),mouth=(24,.2),jaw=(84,.2),top=(0,.86),ear=(88,.5))
    ZP=[(0,.80),(.06,.90),(.13,.93),(.2,.96),(.27,.95),(.33,1.05),(.36,1.17),(.41,1.12),(.5,1.02),(.56,.95),(.62,.99),(.72,.97),(.86,.84),(1,.3)]
    XP=[(0,.34),(.06,.5),(.13,.66),(.2,.8),(.33,.93),(.5,1.),(.62,1.),(.72,.98),(.86,.8),(.95,.5),(1,.25)]
    def fpt(s,a,v,C,R):
        z=np.interp(v,*zip(*s.ZP));x=np.interp(v,*zip(*s.XP));zb=np.interp(v,[0,.1,.35,.6,.86,1],[.05,.3,.75,1,.85,.25])
        ca,sa=math.cos(a),math.sin(a);base=np.interp(v,[0,.06,.2,.33,.5,.62,.86,1],[.72,.84,.9,.9,.9,.94,.82,.3])
        k=math.exp(-(a/.2)**2) if .3<v<.6 else math.exp(-(a/.42)**2);zf=base+(z-base)*k
        if .5<v<.6:zf-=.07*math.exp(-((a-.42)/.2)**2) # eye sockets
        return V(C[0]+x*R[0]*sa,C[1]+(v-.5)*2*R[1],C[2]+(ca*zf if ca>0 else ca*zb)*R[2])
    def face(s,C,R,lm,w,sgn=1,nu=13,sweep=115,tilt=0.):
        C=V(*C);rot=lambda p:p if not tilt else C+np.array([[1,0,0],[0,math.cos(tilt),-math.sin(tilt)],[0,math.sin(tilt),math.cos(tilt)]])@(p-C)
        A=[];B=[]
        for k,q in lm.items():
            a,v=s.LM[k];p=s.fpt(math.radians(a),v,V(0,0,0),V(1,1.35,1.05));A.append([p[0]*sgn,p[1],p[2],1]);B.append(q)
        M=np.linalg.lstsq(np.array(A),np.array(B,float),rcond=None)[0];res=np.abs(np.array(A)@M-np.array(B)).max();print(s.name,'face fit, worst landmark off by',round(res),'px')
        vs=[0,.05,.1,.15,.2,.25,.3,.35,.39,.44,.5,.55,.6,.66,.74,.82,.9,1];us=[0,.06,.13,.22,.32,.44,.58,.75,.95,1.2,1.5,1.9,2.5,math.pi];Gs=[[],[]]
        for v in vs:
            for m in (0,1):
                row=[]
                for a in us:
                    p=rot(s.fpt(a,v,C,V(*R)));q=s.fpt(min(a,math.radians(sweep)),v,V(0,0,0),V(1,1.35,1.05));px=np.array([q[0]*sgn,q[1],q[2],1])@M
                    if m:p=V(2*C[0]-p[0],p[1],p[2])
                    row.append((p,tuple(px),w))
                Gs[m].append(row)
        s.grid(Gs[0],True);s.grid(Gs[1])
    # ---- limbs, both sides at once. at: where along the arm: 0 shoulder, 1 elbow, 2 wrist, 3 fingertips; the leg: 0 hip, 1 knee, 2 ankle ----
    def _at(s,L,t,off=(0,0,0)):
        i=max(0,min(len(L)-2,math.floor(t)));a,b=V(*L[i]),V(*L[i+1]);return tuple(a+(b-a)*(t-i)+V(*off))
    def armline(s):
        J=s.J;c=J['wr'];return [J['sh'],J['el'],c,(c[0]+.03,c[1]-.085,c[2]+.03)]
    def aw(s,t):
        if t<.1:k=ss(-.3,.1,t);return mixw(({1:1},1-k),({3:1},k))
        e,h=ss(.8,1.2,t),ss(1.85,2.1,t);return mixw(({3:1},1-e),({4:1},e*(1-h)),({5:1},e*h))
    def arm(s,st,at,r=None,both=True,**k):s.tube(st,[s._at(s.armline(),t) for t in at],[s.aw(t) for t in at],r=r,both=both,**{**dict(n=12,depth=.95),**k})
    def fist(s,st,thumb,k=1.,at=(1.9,2.35,2.75,3.)):
        s.arm(st,at,r=[.026*k,.037*k,.035*k,.023*k],depth=.85,n=8);c=s.J['wr']
        s.tube(thumb,[(c[0]-.012*k,c[1]-.01,c[2]+.02),(c[0]-.022*k,c[1]-.035,c[2]+.03+.015*k),(c[0]-.012*k,c[1]-.058,c[2]+.04+.015*k)],[{5:1}]*3,r=[.012*k,.014*k,.008*k],depth=1,both=True,n=6)
    def lw(s,t):
        h,k,a=ss(-.25,.15,t),ss(.82,1.18,t),ss(1.85,2.1,t);return mixw(({0:1},1-h),({9:1},h*(1-k)),({10:1},k*(1-a)),({11:1},k*a))
    def leg(s,st,at,r,**k):L=[s.J['hip'],s.J['kn'],s.J['an']];s.tube(st,[s._at(L,t) for t in at],[s.lw(t) for t in at],r=r,both=True,**{**dict(n=12,depth=1.05),**k})
    def foot(s,st,k=1.,toe=0.):
        x=s.J['an'][0];s.tube(st,[(x,-.466,-.045*k),(x,-.457,-.02),(x+.003,-.463,.02),(x+.008,-.474,.062*k),(x+.012,-.484+toe,.1*k)],[{11:1}]*5,r=[.03,.043,.037,.026,.012],dz=[.026*k,.036*k,.038*k,.034*k,.014*k],lat=(0,1,0),both=True,n=8)
    # ---- write the game file ----
    def save(s,js,webp,crop,size=2048,q=84,smooth=1.,light=1.0,shine=0,still=False):
        x0,y0,x1,y1=crop;k=size/max(x1-x0,y1-y0);W,H=round((x1-x0)*k),round((y1-y0)*k)
        im=s.im.crop(crop).resize((W,H),Image.LANCZOS);a=np.asarray(im).astype(np.float32)/255
        a=a*light*(1-.38*a.max(2,keepdims=True)**2);mx,mn=a.max(2),a.min(2)
        # bright glass shines by its own light: kept in the alpha channel (1 = no light of its own)
        e=np.clip((mx-.32)/.6,0,1)*(.35+.65*np.clip((mx-mn)/(mx+.01)*1.3,0,1))*.10;e=np.where(mx>.8,np.maximum(e,shine),e);out=np.dstack([a,1-e]);Image.fromarray((out*255).astype(np.uint8),'RGBA').save(webp,quality=q,alpha_quality=80,exact=True)
        P=np.array([[v[0] for v in t] for t in s.T],np.float32);U=np.array([[v[1] for v in t] for t in s.T],np.float32);n=len(P)
        fn=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]);ar=np.linalg.norm(fn,axis=1,keepdims=True);fn/=ar+1e-12
        key={};idx=np.empty((n,3),int)
        for i in range(n):
            for j in range(3):idx[i,j]=key.setdefault(tuple(np.round(P[i,j]*8000).astype(int)),len(key))
        # soft from face to face, but an edge sharper than 55 degrees stays an edge
        fl=idx.reshape(-1);o=np.argsort(fl,kind='stable');st=np.searchsorted(fl[o],np.arange(len(key)+1));F3=np.repeat(fn,3,0);A3=np.repeat(fn*ar,3,0);N=np.zeros((n*3,3))
        for v in range(len(key)):
            c=o[st[v]:st[v+1]];N[c]=(np.where(F3[c]@F3[c].T>.57,1.,0.)@A3[c])
        N=N.reshape(n,3,3);N/=np.linalg.norm(N,axis=2,keepdims=True)+1e-12;N=fn[:,None]*(1-smooth)+N*smooth
        P=P.reshape(-1,3);N=N.reshape(-1,3);U=(U.reshape(-1,2)-[x0,y0])*k/[W,H];U[:,1]=1-U[:,1];assert np.abs(P).max()<.546,np.abs(P).max();assert len(P)<65536
        B=np.zeros((len(P),4),np.uint8);Wt=np.zeros((len(P),4),np.uint8);i=0
        for t in s.T:
            for v in t:
                L=sorted(v[2].items(),key=lambda q:-q[1])[:4];S=sum(q[1] for q in L);g=[round(q[1]/S*255) for q in L];g[0]+=255-sum(g)
                for j,(b,_) in enumerate(L):B[i,j]=b;Wt[i,j]=g[j]
                i+=1
        # same corners once
        uvq=np.clip(U,0,1)*65535;R=np.concatenate([np.round(N*127),B,Wt,np.round(uvq),np.round(P*60000)],1).astype(np.int32);_,f,inv=np.unique(R,axis=0,return_index=True,return_inverse=True);inv=inv.reshape(-1);R=R[f]
        nr=np.zeros((len(R),4),np.int8);nr[:,:3]=R[:,:3];raw=nr.tobytes()+(b'' if still else R[:,3:7].astype(np.uint8).tobytes()+R[:,7:11].astype(np.uint8).tobytes())+R[:,11:13].astype(np.uint16).tobytes()+R[:,13:16].astype(np.int16).tobytes()+inv.astype(np.uint16).tobytes()
        head=dict(name=s.name,n=len(R),t=n,lo=[round(float(v),4) for v in P.min(0)],hi=[round(float(v),4) for v in P.max(0)],**({} if still else dict(j=s.J)))
        open(js,'w').write(f'MDL["{s.name}"]={{...{json.dumps(head)},d:\'{base64.b64encode(raw).decode()}\'}};\n');print(s.name,len(R),n,W,H)
# ---- ready-made joints: how much of each bone at a place ----
def ss(a,b,x):x=max(0,min(1,(x-a)/(b-a)));return x*x*(3-2*x)
def mixw(*L):
    o={}
    for d,k in L:
        for b,v in d.items():
            if v*k>.004:o[b]=o.get(b,0)+v*k
    return o
def skirt(t,p,legs=.6,drop=1.):
    q=ss(.05,-.12,p[1])*drop;z=ss(.02,-.1,p[2]);lr=ss(-.08,.08,p[0]);kn=ss(-.18,-.32,p[1])*.5;L=legs*(1-.5*z);return mixw(({0:1},1-q),({15:1},q*(1-L)),({9:1-kn,10:kn},q*L*lr),({12:1-kn,13:kn},q*L*(1-lr)))
def torso(t,p):
    u=ss(-.02,.16,p[1]);return mixw(({0:1},1-u),({1:1},u))
def mantle(t,p):
    k=ss(.07,.17,abs(p[0]))*.6;return mixw(({1:1},1-k),({3 if p[0]>0 else 6:1},k))
