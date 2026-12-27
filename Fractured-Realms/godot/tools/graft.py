# the Bellringer's own hands were torn off the coat: takes them away and sews on the closed fists of the Lamplighter. run after fists.py
import sys;sys.path[:0]=['/root/gd','/tmp/f']
from hand import *
import re,json,struct
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
K=['POSITION','NORMAL','TEXCOORD_0','JOINTS_0','WEIGHTS_0']
def get(path):
    d,j,o=load(path);p=j['meshes'][0]['primitives'][0];a=p['attributes'];v={k:acc(d,j,o,a[k]).astype(float) for k in a};F=acc(d,j,o,p['indices']).astype(int).reshape(-1,3)
    nn=j['nodes'];par={c:i for i,x in enumerate(nn) for c in x.get('children',[])}
    def w(i):t=np.array(nn[i].get('translation',[0,0,0]),float);return t+(w(par[i]) if i in par and par[i]<17 else 0)
    M=np.zeros((len(v['POSITION']),19));W=v['WEIGHTS_0']/v['WEIGHTS_0'].sum(1,keepdims=True)
    for c in range(4):np.add.at(M,(np.arange(len(M)),v['JOINTS_0'][:,c].astype(int)),W[:,c])
    return d,j,o,p,v,F,[w(i) for i in range(17)],M
def tex(n):return np.asarray(Image.open(f'/root/gd/game/hero/m-{n}.webp').convert('RGB'))
def pick(T,U):h,w=T.shape[:2];return T[np.clip((U[:,1]*h).astype(int),0,h-1),np.clip((U[:,0]*w).astype(int),0,w-1)].astype(int)
def rot(a,b):
    a,b=a/np.linalg.norm(a),b/np.linalg.norm(b);x=np.cross(a,b);c=a@b;S=np.array([[0,-x[2],x[1]],[x[2],0,-x[0]],[-x[1],x[0],0]]);return np.eye(3)+S+S@S/(1+c)
D=get('/root/gd/game/hero/lamplighter.glb');O=get('/root/gd/hero-open/bellringer.glb');G=get('/tmp/f/bellringer-old.glb');TD=tex('lamplighter');TB=np.asarray(Image.open('/tmp/f/m-bellringer-whole.webp').convert('RGB'))
hands=open('/tmp/f/hands-old.gd').read();vec=lambda n,s:np.array([[float(x) for x in t.split(',')] for t in re.findall(r'Vector3\(([^)]*)\)',re.search(r'\t%s = \{.*'%n,hands).group(0))]).reshape(2,3,3)['lr'.index(s)]
P=O[4]['POSITION'];cb=pick(TB,O[4]['TEXCOORD_0']);skin=(cb[:,0]>70)&(cb[:,0]>cb[:,2]*1.35)&(cb[:,0]>cb[:,1]*1.12);gone=np.zeros(len(P),bool);parts=[];new=[]
for s,h,f in(('l',5,4),('r',8,7)):
    fb=O[6][h]-O[6][f];fb/=np.linalg.norm(fb);t=(P-O[6][h])@fb;off=P-O[6][h];side=np.sign(O[6][h][0]);gone|=(np.linalg.norm(off,axis=1)<.24)&(t>-.045)&(P[:,0]*side>.15)&(skin|((O[7][:,h]>.5)&(t>.03)&(P[:,0]*side>.24)))
    v=D[4];Q=v['POSITION'];fd=D[6][h]-D[6][f];fd/=np.linalg.norm(fd);cd=pick(TD,v['TEXCOORD_0']);m=(D[7][:,h]+D[7][:,f]>.6)&((Q-D[6][h])@fd>-.035)&(cd[:,0]>cd[:,2]*1.12)&(cd[:,0]>60)
    F=D[5][m[D[5]].sum(1)>=2];_,weld=np.unique(np.round(Q,5),axis=0,return_inverse=True);weld=weld.ravel();e=weld[np.concatenate([F[:,:2],F[:,1:]])];_,lab=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(weld.max()+1,)*2),directed=False)
    l=lab[weld[F[:,0]]];F=F[l==np.bincount(l).argmax()];ids,Fi=np.unique(F,return_inverse=True);R=rot(fd,fb);S=1.06
    x={k:v[k][ids].copy() for k in K};x['POSITION']=(x['POSITION']-D[6][h])@R.T*S+O[6][h];x['NORMAL']=x['NORMAL']@R.T
    parts.append((x,Fi.reshape(-1,3)));H=vec('lamplighter',s);new.append([R@H[0]*S,R@H[1],R@H[2]]);print(s,'sewn on',len(ids),'points',len(F),'triangles')
# texture: the old sheet a little lower, the skin of the new hands in the strip below it
ST=320;N=2048;sheet=np.zeros((N,N,3),'u1');sheet[:N-ST]=np.asarray(Image.fromarray(TB).resize((N,N-ST),Image.LANCZOS));X,Y,row=8,N-ST+8,0
for x,F in parts:
    U=x['TEXCOORD_0'];_,w=np.unique(np.round(U,6),axis=0,return_inverse=True);w=w.ravel();e=w[np.concatenate([F[:,:2],F[:,1:]])];_,lab=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(w.max()+1,)*2),directed=False);lab=lab[w];boxes=[]
    for l in np.unique(lab):q=U[lab==l]*TD.shape[0];a=np.floor(q.min(0)).astype(int)-5;b=np.ceil(q.max(0)).astype(int)+6;boxes.append((b[1]-a[1],l,a.clip(0),b.clip(0,TD.shape[0])))
    for hh,l,a,b in sorted(boxes,key=lambda z:-z[0]):
        z=min(1,(ST-20)/(b-a)[1]);sz=np.maximum(1,((b-a)*z).astype(int))
        if X+sz[0]>N-8:X=8;Y+=row+4;row=0
        assert Y+sz[1]<=N,(Y,sz)
        im=np.asarray(Image.fromarray(TD[a[1]:b[1],a[0]:b[0]]).resize(tuple(sz),Image.LANCZOS)).astype(float);sheet[Y:Y+sz[1],X:X+sz[0]]=(im*(.96,.86,.78)).clip(0,255);k=lab==l;U[k]=((U[k]*TD.shape[0]-a)*(sz/(b-a))+[X,Y])/N;X+=sz[0]+4;row=max(row,sz[1])
d,j,o,p,v,F,_,_=G;Jn=v['JOINTS_0']
for h,fo in((5,4),(8,7)):Jn[Jn==h]=fo # the cuff stays on the arm when the wrist turns
F=F[gone[F].sum(1)==0];v['TEXCOORD_0'][:,1]*=(N-ST)/N;n=len(v['POSITION']);allF=[F]
for x,f in parts:allF.append(f+n);n+=len(x['POSITION']);v={k:np.concatenate([v[k],x[k]]) for k in K}
raw=bytearray(d[o:]);raw+=b'\0'*(-len(raw)%4);p['attributes']={k:p['attributes'][k] for k in K}
def put(i,V,fmt):
    A=j['accessors'][i];b=V.astype(fmt).tobytes();j['bufferViews'].append(dict(buffer=0,byteOffset=len(raw),byteLength=len(b)));raw.extend(b+b'\0'*(-len(b)%4));A.update(bufferView=len(j['bufferViews'])-1,byteOffset=0,count=len(V))
    if 'min' in A:A['min']=V.min(0).tolist();A['max']=V.max(0).tolist()
for k in K:put(p['attributes'][k],v[k],TY[j['accessors'][p['attributes'][k]]['componentType']])
j['accessors'][p['indices']]['componentType']=5125;put(p['indices'],np.concatenate(allF).reshape(-1,1),'<u4')
A=j['accessors'][p['indices']];A.pop('min',0);A.pop('max',0);j['buffers'][0]['byteLength']=len(raw);js=json.dumps(j).encode();js+=b' '*(-len(js)%4)
open('/root/gd/game/hero/bellringer.glb','wb').write(struct.pack('<4sII',b'glTF',2,28+len(js)+len(raw))+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(raw),b'BIN\0')+raw)
Image.fromarray(sheet).save('/root/gd/game/hero/m-bellringer.webp',quality=94)
t='\tbellringer = {%s}'%', '.join('%s = [%s]'%(s,', '.join('Vector3(%.4f, %.4f, %.4f)'%tuple(q) for q in r)) for s,r in zip('lr',new));open('/root/gd/game/hands.gd','w').write(re.sub(r'\tbellringer = \{[^\n]*\}',t,hands))
