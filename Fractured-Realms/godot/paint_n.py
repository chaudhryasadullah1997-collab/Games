import numpy as np
def normals(P,F):
    _,q=np.unique(np.round(P,5),axis=0,return_inverse=True);q=q.ravel();n=np.zeros((q.max()+1,3));fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
    for k in range(3):np.add.at(n,q[F[:,k]],fn)
    n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12;return n[q],q
