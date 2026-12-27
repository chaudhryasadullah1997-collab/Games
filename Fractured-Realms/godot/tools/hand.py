import sys;sys.path[:0]=['/tmp/f','/root/gd']
from gl import *;from rast import *
from PIL import Image,ImageDraw
import numpy as np
import os;G=os.environ.get('GG','/root/gd/game/')
def hero(n):
    d,j,o=load(G+'hero/'+n+'.glb');p=j['meshes'][0]['primitives'][0];a=p['attributes'];P=acc(d,j,o,a['POSITION']).astype(float);U=acc(d,j,o,a['TEXCOORD_0']).astype(float);J=acc(d,j,o,a['JOINTS_0']).astype(int);W=acc(d,j,o,a['WEIGHTS_0']).astype(float)
    ac=j['accessors'][a['WEIGHTS_0']]; W=W/W.sum(1,keepdims=True)
    F=acc(d,j,o,p['indices']).astype(int).reshape(-1,3);full=np.zeros((len(P),19))
    for c in range(4):np.add.at(full,(np.arange(len(P)),J[:,c]),W[:,c])
    n_=j['nodes'];par={c:i for i,x in enumerate(n_) for c in x.get('children',[])}
    def w(i):t=np.array(n_[i].get('translation',[0,0,0]),float);return t+(w(par[i]) if i in par and par[i]<17 else 0)
    return P,U,F,full,np.array([w(i) for i in range(17)]),(d,j,o)
def view(P,U,F,T,R,c,s,H=300):
    Q=(P-c)@R.T;x=np.stack([Q[:,0]*s+H/2,H/2-Q[:,1]*s],1);I,B,_=rast(x,Q[:,2],F,H,H);im=np.full((H,H,3),200,np.uint8);m=I>=0;uv=(U[F[I[m]]]*B[m][...,None]).sum(1);im[m]=T[np.clip((uv[:,1]%1*T.shape[0]).astype(int),0,T.shape[0]-1),np.clip((uv[:,0]%1*T.shape[1]).astype(int),0,T.shape[1]-1)];return Image.fromarray(im)
if __name__=='__main__':
    names=sys.argv[1:];S=Image.new('RGB',(1800,300*len(names)))
    for r,n in enumerate(names):
        P,U,F,M,B,_=hero(n);T=np.asarray(Image.open(G+f'hero/m-{n}.webp').convert('RGB'))
        for k,(h,fo) in enumerate([(8,7),(5,4)]):
            m=M[:,h]>.5;c=P[m].mean(0);f=(B[h]-B[fo]);f/=np.linalg.norm(f);Q=P[m]-B[h];e,v=np.linalg.eigh(np.cov((P[m]).T));print(n,h,'bone',B[h].round(3),'dir',f.round(2),'len',(Q@f).min().round(3),(Q@f).max().round(3),'long',v[:,2].round(2),'wide',v[:,1].round(2),'thin',v[:,0].round(2),np.sqrt(e).round(3))
            keep=(M[:,h]+M[:,fo]>.5);FF=F[keep[F].all(1)]
            for q,R in enumerate([np.eye(3),np.array([[0,0,-1],[0,1,0],[1,0,0]]),np.array([[0,0,1],[0,1,0],[-1,0,0]])]): S.paste(view(P,U,FF,T,np.array(R,float),c,1700),((k*3+q)*300,r*300))
    S.save('/tmp/f/b.jpg',quality=90)
