# rigfoe.py name : a stiff monster (foe0/) -> the same monster with the 19 bones of the heroes, so that it can hold a weapon and use their movements
import sys,json,struct,numpy as np
n=sys.argv[1];J={'snuffer':dict(sh=(.13,.14),el=(.215,-.01),ha=(.265,-.17),head=.21,hip=-.145,leg=(.10,.115,.14),knee=-.29,foot=-.43),}.get(n) or json.load(open(f'/root/gd/foe0/{n}.json')) # the painted ones bring theirs (relief.py)
def load(p):
    d=open(p,'rb').read();m=struct.unpack('<I',d[12:16])[0];return json.loads(d[20:20+m]),d[28+m:]
j,b=load(f'/root/gd/foe0/{n}.glb');t,_=load('/root/gd/game/hero/regulator.glb');p=j['meshes'][0]['primitives'][0]
def A(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];k={'VEC3':3,'VEC2':2,'SCALAR':1}[a['type']];return np.frombuffer(b,{5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']],a['count']*k,v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,k)
P,Nn,U,F=A(p['attributes']['POSITION']),A(p['attributes']['NORMAL']),A(p['attributes']['TEXCOORD_0']),A(p['indices']);x,y=P[:,0],P[:,1];sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
M=np.zeros((len(P),19));hip=J['hip'];up=sm(hip+.0,hip+.11,y);hd=sm(J['head']-.035,J['head']+.03,y);hd=hd*(1-sm(J['out'][1][0],J['out'][2][0],np.abs(x))) if J.get('high') else hd;M[:,0]=1-up;M[:,1]=up*(1-hd);M[:,2]=up*hd
# legs: near the bone they follow it; a robe swings along half as much
dn=1-sm(hip-.07,hip+.03,y);lx=np.interp(-y,[-hip,-J['knee'],-J['foot']],J['leg']);kn=1-sm(J['knee']-.03,J['knee']+.03,y);ft=1-sm(J['foot']-.02,J['foot']+.02,y)
if J.get('stiff'):kn=kn*0 # iron legs do not bend
for sg,k in((1,9),(-1,12)):
    s=dn*sm(-.045,.045,x*sg)
    if J.get('robe'):a_=(.6,.09,.17) if 'part' in J else (.34,.03,.07);s=s*(a_[0]+(1-a_[0])*np.maximum(1-sm(a_[1],a_[2],np.hypot(x*sg-lx,P[:,2])),ft))
    M[:,k]=s*(1-kn);M[:,k+1]=s*kn*(1-ft);M[:,k+2]=s*kn*ft
M[:,0]=np.clip(M[:,0]-M[:,9:15].sum(1),0,1)
for sg,k in((1,3),(-1,6)):
    a,e,h=[np.array([sg*J[q][0],J[q][1]]) for q in('sh','el','ha')];X=P[:,:2];L,L2=np.linalg.norm(e-a),np.linalg.norm(h-e);u,u2=(e-a)/L,(h-e)/L2;q,q2=(X-a)@u,(X-e)@u2
    near=np.minimum(np.linalg.norm(X-a-np.clip(q,0,L)[:,None]*u,axis=1),np.linalg.norm(X-e-np.clip(q2,0,L2+.13)[:,None]*u2,axis=1));out=np.interp(-y,[-J['sh'][1],-hip,.5],[J['sh'][0]-.03,.13 if n!='snuffer' else .165,9]) if n!='snuffer' else np.interp(-y,[-.14,.02,.12,.29,.3],[.10,.125,.155,.185,9])
    if 'out' in J:o_=J['out'];side=sm(np.interp(-y,o_[0],o_[1]),np.interp(-y,o_[0],o_[2]),x*sg);near=near*0
    else:side=sm(-.012,.012,x*sg-out)
    s=sm(-.03,.045,q)*(1-sm(.07,.11,near))*side*(1-hd*(M[:,2]>.5));f=sm(-.03,.03,q2);w=sm(L2-.02,L2+.02,q2);M*=(1-s)[:,None];M[:,k]+=s*(1-f);M[:,k+1]+=s*f*(1-w);M[:,k+2]+=s*f*w
# parts that belong to one place: 1 a leg inside a robe, 2 wings, 3 a skirt of glass
part=np.array(J.get('part',[0]*len(P)))
if part.any():
    q=part==1;M[q]=0;d=np.where(x>0,0,3)
    up_=1-sm(hip-.05,hip+.0,y);M[q,0]=(1-up_)[q]
    for a,v in((9,up_*(1-kn)),(10,up_*kn*(1-ft)),(11,up_*kn*ft)):M[np.where(q)[0],(a+d)[q]]=v[q]
    M[part==2]=np.eye(19)[1];M[part==3]=np.eye(19)[0]
# neighbours share: no torn seams
W=np.unique(np.round(P,5),axis=0,return_inverse=True)[1].ravel();m=W.max()+1;E=W[F.reshape(-1,3)];E=np.vstack([E[:,[0,1]],E[:,[1,2]],E[:,[2,0]]]);E=np.vstack([E,E[:,::-1]]);V0=np.zeros((m,19));c=np.bincount(W,minlength=m);np.add.at(V0,W,M);V0/=c[:,None];dg=np.bincount(E[:,0],minlength=m).clip(1)
for _ in range(4):
    S=np.zeros_like(V0);np.add.at(S,E[:,0],V0[E[:,1]]);V0=.5*V0+.5*S/dg[:,None]
M=V0[W];o=np.argsort(-M,1)[:,:4];w4=np.take_along_axis(M,o,1);w4/=w4.sum(1,keepdims=True);assert np.isfinite(w4).all()
R={0:(0,hip-.02,0),1:(0,.09,0),2:(0,J['head']-hip-.07,-.01)};g,kn_,fo=J['leg']
for sg,k,l in((1,3,9),(-1,6,12)):
    R[k]=(sg*J['sh'][0],J['sh'][1]-hip-.07,-.02);R[k+1]=(sg*(J['el'][0]-J['sh'][0]),J['el'][1]-J['sh'][1],.015);R[k+2]=(sg*(J['ha'][0]-J['el'][0]),J['ha'][1]-J['el'][1],.04)
    R[l]=(sg*g,0,0);R[l+1]=(sg*(kn_-g),J['knee']-hip+.02,.01);R[l+2]=(sg*(fo-kn_),J['foot']-J['knee'],-.01)
nodes=t['nodes']
for k,v in R.items():nodes[k]['translation']=[float(q) for q in v]
par={c:i for i,q in enumerate(nodes) for c in q.get('children',[])};world=lambda i:np.array(nodes[i].get('translation',[0,0,0]),float)+(world(par[i]) if par.get(i,99)<19 else 0)
IB=np.tile(np.eye(4,dtype='<f4'),(19,1,1))
for i in range(19):IB[i,3,:3]=-world(i)
B=b'';V=[];Ac=[]
def add(a,ty,ct,mm=False):
    global B;a=np.ascontiguousarray(a);V.append(dict(buffer=0,byteOffset=len(B),byteLength=a.nbytes));B+=a.tobytes();B+=b'\0'*(-len(B)%4);e=dict(bufferView=len(V)-1,componentType=ct,count=len(a),type=ty)
    if mm:e['min']=a.min(0).tolist();e['max']=a.max(0).tolist()
    Ac.append(e);return len(Ac)-1
ib=add(IB.reshape(19,16),'MAT4',5126);at=dict(POSITION=add(P.astype('<f4'),'VEC3',5126,True),NORMAL=add(Nn.astype('<f4'),'VEC3',5126),TEXCOORD_0=add(U.astype('<f4'),'VEC2',5126),JOINTS_0=add(o.astype('u1'),'VEC4',5121),WEIGHTS_0=add(w4.astype('<f4'),'VEC4',5126));ix=add(F.astype('<u4').reshape(-1,1),'SCALAR',5125)
nodes[-1]['name']=n;G=dict(asset=dict(version='2.0'),scene=0,scenes=t['scenes'],nodes=nodes,meshes=[dict(primitives=[dict(attributes=at,indices=ix)])],skins=[dict(joints=list(range(19)),inverseBindMatrices=ib)],accessors=Ac,bufferViews=V,buffers=[dict(byteLength=len(B))])
H=json.dumps(G,separators=(',',':')).encode();H+=b' '*(-len(H)%4);open(f'/root/gd/game/foe/{n}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(H)+len(B))+struct.pack('<II',len(H),0x4E4F534A)+H+struct.pack('<II',len(B),0x4E4942)+B);print(n,len(P),len(F)//3)
