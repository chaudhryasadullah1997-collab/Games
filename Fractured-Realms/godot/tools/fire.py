# living fire: a small fluid simulation (heat rises, whirls, cools to smoke), saved as sheets of 6 x 6 pictures. R = heat, G = smoke
import numpy as np, sys
from scipy.ndimage import map_coordinates, gaussian_filter
from PIL import Image
N=320; OUT=256; K=6
Y,X=np.mgrid[0:N,0:N].astype(np.float32); x=(X/N-.5)*2; y=(.5-Y/N)*2   # y up, -1..1
ky=np.fft.fftfreq(N)[:,None]*2*np.pi; kx=np.fft.rfftfreq(N)[None]*2*np.pi; k2=kx**2+ky**2; k2[0,0]=1
rng=np.random.default_rng(7)
def adv(f,u,v,dt,mac=True):
    a=map_coordinates(f,[Y-v*dt,X-u*dt],order=1,mode='constant')
    if not mac: return a
    b=map_coordinates(a,[Y+v*dt,X+u*dt],order=1,mode='constant'); c=a+.5*(f-b)
    return np.clip(c,min(0,f.min()),f.max())
def proj(u,v,div=0.):
    U,V=np.fft.rfft2(u),np.fft.rfft2(v); D=1j*kx*U+1j*ky*V-(np.fft.rfft2(div) if np.ndim(div) else 0); P=D/-k2
    return np.fft.irfft2(U-1j*kx*P*1.0*1,s=(N,N)).astype('f4'),np.fft.irfft2(V-1j*ky*P,s=(N,N)).astype('f4')
def curlnoise(s,a):
    p=gaussian_filter(rng.standard_normal((N,N)).astype('f4'),s,mode='wrap'); p/=p.std(); return np.gradient(p,axis=0)*a*s,-np.gradient(p,axis=1)*a*s
def confine(u,v,e):
    w=np.gradient(v,axis=1)-np.gradient(u,axis=0); g=np.abs(gaussian_filter(w,1.2)); gy,gx=np.gradient(g); l=np.hypot(gx,gy)+1e-5; return e*gy/l*w, -e*gx/l*w
def blob(cx,cy,r,h=1.): return np.exp(-(((x-cx)**2+(y-cy)**2)/r**2)**1.5)*h
def run(kind):
    keep=0.
    u=np.zeros((N,N),'f4'); v=u.copy(); T=u.copy(); S=u.copy(); fr=[]; F=K*K
    loop=kind in('flame','comet'); warm=90 if loop else 0; sub=3; extra=12 if loop else 0
    edge=np.clip((1-np.maximum(abs(x),abs(y)))/.12,0,1)
    if kind=='burst':
        n=gaussian_filter(rng.standard_normal((N,N)),14); n/=n.std(); nz=np.clip(n,-1.2,2); T=blob(0,-.08,.13,1.3); jets=[(a+rng.uniform(-.25,.25),rng.uniform(.7,1.25)) for a in np.arange(11)*2*np.pi/11]
        ju=np.zeros((N,N),'f4'); jv=ju.copy()
        for a,p in jets: q=blob(.15*np.cos(a),-.08+.15*np.sin(a),.085*p); T=np.maximum(T,q*1.35); ju+=q*np.cos(a)*7.5*p; jv-=q*np.sin(a)*7.5*p
        T=T.astype('f4')
    if kind=='jet': n=gaussian_filter(rng.standard_normal((N,N)),9); n/=n.std(); T=np.clip(blob(-.62,0,.13)*(1.2+.5*n),0,2).astype('f4'); nz=np.clip(n,-1.2,2)
    for i in range(warm+(F+extra)*sub):
        t=(i-warm)/(F*sub); dt=1.; div=0.
        if kind=='burst':
            push=max(0,1-t*6); div=T*.17*push*(1+.5*nz); w=max(0,1-t*9); f=np.clip(T,0,1)*w*.5; rr=np.hypot(x,y+.08)+.05; u+=(x/rr*4.6*(1+.5*np.sin(np.arctan2(y+.08,x)*7+1))-u)*f; v+=(-(y+.08)/rr*4.6*(1+.5*np.sin(np.arctan2(y+.08,x)*5))-v)*f; (u.__iadd__(ju),v.__iadd__(jv)) if i==0 else 0; nx,ny=curlnoise(17,1.1*np.exp(-t*6)+.12); u+=nx*(T+S*.4); v+=ny*(T+S*.4); v-=T*.05+S*.008
            cool=.010+.034*t; soot=.42
        elif kind=='jet':
            k=np.exp(-t*16); b=blob(-.66,0,.15); kk=max(0,1-t*4); u+=b*4.2*kk; T=np.maximum(T,b*1.3*(kk>.25)); div=T*.13*kk*(1+.6*nz); nx,ny=curlnoise(12,1.2*np.exp(-t*4)); u+=nx*T; v+=ny*T; v-=T*.03; cool=.017+.03*t; soot=.36
        elif kind=='flame':
            b=blob(0,-.74,.27); wn=gaussian_filter(rng.standard_normal((N,N)),16); wn/=wn.std(); keep=.86*keep+.5*wn if i else wn; b=b*np.clip(1+.32*keep,0,1.6); b=b*(1+.35*np.sin(i*.31+x*9)+.2*np.sin(i*.17)); T=np.maximum(T,b); nx,ny=curlnoise(15,.24); u+=nx*(T+.05)-x*T*.05; v+=ny*T; v-=T*.17; v+=(-1.5-v)*.03*np.clip(1-T,0,1); u*=.98; v*=.985; cool=.0225; soot=.02
        else: # comet: it flies to the right, the wind blows its fire to the left
            b=blob(.52,0,.21); wn=gaussian_filter(rng.standard_normal((N,N)),9); wn/=wn.std(); keep=.8*keep+.6*wn if i else wn; T=np.maximum(T,b*np.clip(.95+.33*keep,.2,1.7)); nx,ny=curlnoise(12,.62); u+=nx*(T+.05); v+=ny*(T+.05); out=np.clip(1-T,0,1)
            u+=(-3.1-u)*(.05+.10*out); v+=-v*.05; hole=blob(.55,0,.14); u*=1-hole*.4; v*=1-hole*.4; v+=y*T*.35; cool=.0125; soot=.02 # pinched towards its axis (v grows downwards, y upwards)
        cx,cy=confine(u,v,.32); u+=cx; v+=cy
        u,v=proj(u.astype('f4'),v.astype('f4'),div); u*=edge; v*=edge
        u,v,T,S=adv(u,u,v,dt,False),adv(v,u,v,dt,False),adv(T,u,v,dt),adv(S,u,v,dt)
        lost=T-np.maximum(0,T-cool*(.35+T*T)); T=T-lost; S=np.maximum(0,S+lost*soot*10*.35)*(.985 if not loop else .95); T*=edge; S*=edge
        if i>=warm and (i-warm)%sub==sub-1: fr.append(np.stack([T,S],-1))
    if loop: # the end flows over into the beginning
        for j in range(extra): w=(j+.5)/extra; fr[j]=fr[j]*w+fr[F+j]*(1-w)
        fr=fr[:F]
    sh=np.zeros((OUT*K,OUT*K,3),'u1')
    for j,f in enumerate(fr[:F]):
        q=[np.asarray(Image.fromarray(f[...,c].astype('f4')).resize((OUT,OUT),Image.LANCZOS)) for c in(0,1)]; r,cn=divmod(j,K)
        sh[r*OUT:(r+1)*OUT,cn*OUT:(cn+1)*OUT,0]=np.clip(q[0]*200,0,255); sh[r*OUT:(r+1)*OUT,cn*OUT:(cn+1)*OUT,1]=np.clip(q[1]*170,0,255)
    Image.fromarray(sh).save(f'/tmp/fire/{kind}.png'); print(kind,np.max([f[...,0].max() for f in fr]),np.max([f[...,1].max() for f in fr]))
    h=sh[...,0]/255.*1.275; s=sh[...,1]/255.; ramp=np.stack([np.clip(h*2.2,0,1),np.clip(h*1.7-.35,0,1)**1.3,np.clip(h*2.2-1.35,0,1)],-1); a=np.clip(s*.7,0,1)[...,None]
    im=np.array([18,34,36])/255*(1-a)+a*.06; im=im*(1-np.clip(h*1.5,0,1)[...,None]*.6)+ramp; Image.fromarray((np.clip(im,0,1)*255).astype('u1')).resize((1100,1100)).save(f'/tmp/fire/{kind}-see.jpg')
for k in sys.argv[1:]: run(k)
