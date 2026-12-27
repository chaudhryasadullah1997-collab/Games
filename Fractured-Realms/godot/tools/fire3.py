# explosions in three dimensions: a small fluid simulation of hot gas, looked at from the front. Sheets of 6 x 6 pictures. R = heat you see, G = how thick it is, B = the light on its smoke
import numpy as np, sys, time
from numba import njit, prange, set_num_threads
import scipy.fft as F
from scipy.ndimage import gaussian_filter
from PIL import Image
kind=sys.argv[1]; N=int(sys.argv[2]); CPU=int(sys.argv[3]); set_num_threads(CPU); OUT=256; K=6; SUB=3; q=N/128
z,y,x=np.meshgrid(*[np.linspace(-1,1,N,dtype='f4')]*3,indexing='ij') # y up
rng=np.random.default_rng(11)
f1=np.fft.fftfreq(N)*2*np.pi; fr_=np.fft.rfftfreq(N)*2*np.pi; kz,ky,kx=[a.astype('f4') for a in np.meshgrid(f1,f1,fr_,indexing='ij')]; k2=kx*kx+ky*ky+kz*kz; k2[0,0,0]=1
@njit(parallel=True,fastmath=True)
def adv(f,u,v,w,s):
    n=f.shape[0]; o=np.empty_like(f)
    for k in prange(n):
        for j in range(n):
            for i in range(n):
                a=min(max(i-u[k,j,i]*s,0.),n-1.001); b=min(max(j-v[k,j,i]*s,0.),n-1.001); c=min(max(k-w[k,j,i]*s,0.),n-1.001)
                i0=int(a); j0=int(b); k0=int(c); a-=i0; b-=j0; c-=k0
                o[k,j,i]=((f[k0,j0,i0]*(1-a)+f[k0,j0,i0+1]*a)*(1-b)+(f[k0,j0+1,i0]*(1-a)+f[k0,j0+1,i0+1]*a)*b)*(1-c)+((f[k0+1,j0,i0]*(1-a)+f[k0+1,j0,i0+1]*a)*(1-b)+(f[k0+1,j0+1,i0]*(1-a)+f[k0+1,j0+1,i0+1]*a)*b)*c
    return o
def sharp(f,u,v,w): a=adv(f,u,v,w,1.); b=adv(a,u,v,w,-1.); return np.clip(a+.5*(f-b),0,f.max())
def proj(u,v,w,div):
    U,V,W=[F.rfftn(a,workers=CPU) for a in(u,v,w)]; P=(1j*(kx*U+ky*V+kz*W)-F.rfftn(div,workers=CPU))/-k2
    return [F.irfftn(A-1j*k*P,s=(N,N,N),workers=CPU).astype('f4') for A,k in((U,kx),(V,ky),(W,kz))]
def noise(s):
    a=F.irfftn(F.rfftn(rng.standard_normal((N,N,N)).astype('f4'),workers=CPU)*np.exp(-k2*(s*q)**2/2),s=(N,N,N),workers=CPU).astype('f4'); return a/a.std()
def curl(s,a):
    p=[noise(s) for _ in range(3)]; g=lambda f,ax:np.gradient(f,axis=ax); m=a*s*q*q
    return (g(p[2],1)-g(p[1],0))*m,(g(p[0],0)-g(p[2],2))*m,(g(p[1],2)-g(p[0],1))*m
def confine(u,v,w,e):
    g=lambda f,ax:np.gradient(f,axis=ax); a,b,c=g(w,1)-g(v,0),g(u,0)-g(w,2),g(v,2)-g(u,1); m=np.sqrt(a*a+b*b+c*c); nx,ny,nz=g(m,2),g(m,1),g(m,0); l=np.sqrt(nx*nx+ny*ny+nz*nz)+1e-4; nx/=l; ny/=l; nz/=l
    return e*(ny*c-nz*b),e*(nz*a-nx*c),e*(nx*b-ny*a)
def ball(cx,cy,cz,r): return np.exp(-(((x-cx)**2+(y-cy)**2+(z-cz)**2)/r**2)**1.5)
edge=np.clip((1-np.maximum(np.maximum(abs(x),abs(y)),abs(z)))/.1,0,1).astype('f4')
u=np.zeros((N,N,N),'f4'); v=u.copy(); w=u.copy(); S=u.copy(); lump=np.clip(1+.55*noise(5),.1,2.2); big=np.clip(1+.35*noise(11),.3,2.)
if kind=='burst':
    T=ball(0,-.08,0,.17)*lump
    for i in range(16): a=i*2.39996; h=1-(i+.5)/8; d=np.array([np.cos(a)*np.sqrt(1-h*h),h,np.sin(a)*np.sqrt(1-h*h)]); r=rng.uniform(.08,.13); T=np.maximum(T,ball(*(d*.18+[0,-.08,0]),r)*rng.uniform(.8,1.5))
elif kind=='jet': T=ball(-.7,0,0,.13)*lump
else: T=S.copy()
loop=kind in('flame','comet'); WARM=48 if loop else 0; EXTRA=10 if loop else 0; T=T.astype('f4'); frames=[]; t0=time.time(); keep=noise(6) if loop else 0
for i in range(-WARM,(K*K+EXTRA)*SUB):
    t=0. if loop else i/(K*K*SUB); hot=np.minimum(T,1)
    if kind=='burst':
        div=hot*.175*max(0,1-t*7)*big; a=curl(9,.6*np.exp(-t*5)+.10); b=curl(4,.45*np.exp(-t*5)+.05); v+=q*(T*.03+S*.003); cool=.008+.022*t
    elif kind=='flame':
        if i%3==0: keep=.75*keep+.66*noise(6)
        T=np.maximum(T,ball(0,-.70,0,.23)*np.clip(1.4+.4*keep,.6,2.)); div=hot*.03; a=curl(9,.17); b=curl(4,.14); v+=q*T*.20; out=1-hot; u+=-x*q*(T+.1)*.16; w+=-z*q*(T+.1)*.16; v*=.985; cool=.078
    elif kind=='comet': # it flies to the right, the wind blows its fire to the left
        if i%3==0: keep=.75*keep+.66*noise(5)
        T=np.maximum(T,ball(.52,0,0,.19)*np.clip(1.3+.35*keep,.7,1.9)); div=hot*.02; a=curl(8,.42); b=curl(4,.22); u+=(-2.6*q-u)*(.05+.12*(1-hot)); v+=-v*.05-y*q*T*.10; w+=-w*.05-z*q*T*.10; cool=.034
    else:
        kk=max(0,1-t*4.5); b0=ball(-.7,0,0,.14); T=np.maximum(T,b0*1.35*lump*(kk>.3)); u+=b0*2.7*q*kk; div=hot*.15*kk*big; a=curl(8,.8*np.exp(-t*4)+.08); b=curl(4,.45*np.exp(-t*4)+.05); v+=q*(T*.03+S*.004); cool=.012+.022*t
    M=np.minimum(T+S*.5,1); u+=(a[0]+b[0])*M; v+=(a[1]+b[1])*M; w+=(a[2]+b[2])*M
    c=confine(u,v,w,.30*q); u+=c[0]*M; v+=c[1]*M; w+=c[2]*M
    u,v,w=proj(u,v,w,div.astype('f4')); u*=edge*.985; v*=edge*.985; w*=edge*.985
    u,v,w,T,S=adv(u,u,v,w,1.),adv(v,u,v,w,1.),adv(w,u,v,w,1.),sharp(T,u,v,w),sharp(S,u,v,w)
    T2=np.maximum(0,T-cool*(.25+T*T)); S=(S+(T-T2)*(.05 if loop else 1.6))*(.93 if loop else .992 if t<.5 else .985)*edge; T=T2*edge
    if i>=0 and i%SUB==SUB-1:
        dens=S*.75+np.minimum(T,1.2)*(1.9 if loop else 1.1); step=9./N; al=1-np.exp(-dens*step*2.2)
        # light from above and a little from the front
        sh=np.exp(-gaussian_filter(np.cumsum(S[:,::-1,:],axis=1)[:,::-1,:],1.5*q)*step*1.1)
        tr=np.cumprod(1-al,axis=0); tr=np.concatenate([np.ones((1,N,N),'f4'),tr[:-1]]); seen=tr*al
        frames.append(np.stack([(seen*np.minimum(T,1.4)).sum(0),1-(1-al).prod(0),(seen*sh).sum(0)],-1)[::-1].astype('f4'))
        if i%18==2: print(kind,i,round(time.time()-t0),frames[-1].reshape(-1,3).max(0),flush=True)
for j in range(EXTRA): m=(j+.5)/EXTRA; frames[j]=frames[j]*m+frames[K*K+j]*(1-m) # the end flows over into the beginning
rim=np.clip((1-np.maximum(abs(x[0]),abs(y[0])))/.16,0,1)[...,None]; sh=np.zeros((OUT*K,OUT*K,3),'u1')
for j,f in enumerate(frames[:K*K]):
    f=f*rim
    r,c=divmod(j,K)
    for ch,g in enumerate((210,255,255)): sh[r*OUT:(r+1)*OUT,c*OUT:(c+1)*OUT,ch]=np.clip(np.asarray(Image.fromarray(f[...,ch]).resize((OUT,OUT),Image.BICUBIC))*g,0,255)
Image.fromarray(sh).save(f'/tmp/fire/{kind}3.png')
