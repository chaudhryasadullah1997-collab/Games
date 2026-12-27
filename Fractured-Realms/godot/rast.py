# small software rasteriser and glb reader
import numpy as np,json,struct,io
from PIL import Image
def glb(f):
    d=open(f,'rb').read();n=struct.unpack('<I',d[12:16])[0];j=json.loads(d[20:20+n]);b=d[28+n:]
    def A(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}[a['componentType']];k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];o=v.get('byteOffset',0)+a.get('byteOffset',0);return np.frombuffer(b,t,a['count']*k,o).reshape(-1,k)
    m=j['meshes'][0]['primitives'][0];im=j['images'][0];v=j['bufferViews'][im['bufferView']];T=Image.open(io.BytesIO(b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']])).convert('RGB')
    return A(m['attributes']['POSITION']).astype(float),A(m['attributes']['TEXCOORD_0']).astype(float),A(m['indices']).reshape(-1,3).astype(int),T
def rast(xy,z,F,W,H,cull=0):
    """which triangle covers each pixel, and where in it. bigger z is nearer"""
    I=np.full((H,W),-1,np.int32);B=np.zeros((H,W,3),np.float32);Z=np.full((H,W),-1e9,np.float32);T=xy[F];z=z[F]
    ar=(T[:,1,0]-T[:,0,0])*(T[:,2,1]-T[:,0,1])-(T[:,1,1]-T[:,0,1])*(T[:,2,0]-T[:,0,0])
    lo=np.maximum(np.floor(T.min(1)-.5).astype(int),0);hi=np.minimum(np.ceil(T.max(1)+.5).astype(int),[W,H])
    for t in range(len(F)):
        if abs(ar[t])<1e-9 or(cull and ar[t]*cull<0):continue
        x0,y0=lo[t];x1,y1=hi[t]
        if x1<=x0 or y1<=y0:continue
        X=np.arange(x0,x1)+.5;Y=(np.arange(y0,y1)+.5)[:,None];a,b,c=T[t]
        u=((b[0]-X)*(c[1]-Y)-(b[1]-Y)*(c[0]-X))/ar[t];v=((c[0]-X)*(a[1]-Y)-(c[1]-Y)*(a[0]-X))/ar[t];w=1-u-v;m=(u>=-1e-6)&(v>=-1e-6)&(w>=-1e-6)
        if not m.any():continue
        q=u*z[t,0]+v*z[t,1]+w*z[t,2];s=Z[y0:y1,x0:x1];m&=q>s
        s[m]=q[m];I[y0:y1,x0:x1][m]=t;S=B[y0:y1,x0:x1];S[m]=np.stack([u,v,w],-1)[m]
    return I,B,Z
def show(P,U,F,T,a,H=700,N=None):
    """picture of the model turned by a"""
    c,s=np.cos(a),np.sin(a);x=P[:,0]*c+P[:,2]*s;z=-P[:,0]*s+P[:,2]*c;W=int(H*.8);k=H*.94
    I,B,_=rast(np.stack([W/2+x*k,H/2-P[:,1]*k],1),z,F,W,H);m=I>=0;t=np.asarray(T).astype(np.float32);o=np.full((H,W,3),205,np.float32);uv=(U[F[I[m]]]*B[m][...,None]).sum(1);h,w=t.shape[:2]
    from scipy import ndimage as N_
    col=np.stack([N_.map_coordinates(t[...,i],[uv[:,1]*h-.5,uv[:,0]*w-.5],order=1,mode='nearest') for i in range(3)],-1)
    if N is not None:
        n=(N[F[I[m]]]*B[m][...,None]).sum(1);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9;L=np.array([-.4*c-(-.0)*s,.6,0]);nx=n[:,0]*c+n[:,2]*s;nz=-n[:,0]*s+n[:,2]*c;col*=(.45+.75*np.clip(-.45*nx+.55*n[:,1]+.7*nz,0,1))[:,None]
    o[m]=col;return Image.fromarray(np.clip(o,0,255).astype(np.uint8))
