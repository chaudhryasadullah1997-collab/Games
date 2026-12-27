# conv.py in.glb out.json out.webp : read the model, take the green rim out of its picture, save a small picture
import trimesh,sys,json,numpy as np
from PIL import Image
n=sys.argv[4]
s=trimesh.load(sys.argv[1],process=False);m=list(s.geometry.values())[0]
im=m.visual.material.baseColorTexture.convert('RGB');a=np.asarray(im).astype(np.int16).copy()
heroes='lamplighter cutter leadsmith watcher seamstress bellringer inkwright lensgrinder kindler'.split()
r,g,b=a[...,0],a[...,1],a[...,2]
if n not in heroes and n not in('jelly',):
    k=1.06 if n not in('wasp','ant','orrery','draft','metronome','gazer') else 1.0
    lim=(np.maximum(r,b)*k).astype(np.int16);sp=g>lim;a[...,1]=np.where(sp,lim if k>1 else np.maximum(r,b),g)
    if n in('cat',): # its back was all green: black fur instead
        d=(g-lim).clip(0);w=(d/40).clip(0,1)[...,None];a[:]=(a*(1-w)+np.array([26,24,28])*w).astype(np.int16)
if n=='jelly':
    lim=np.maximum(r,b);d=(g-lim).clip(0);a[...,1]=np.where(d>0,lim,g);a[...,2]=np.maximum(b,(g*.95).astype(np.int16)*(d>30)+b*(d<=30))
if n=='ant': # a wasp without wings, in ant red
    l=a.mean(-1,keepdims=True);a=(l*np.array([1.35,.62,.42])).clip(0,255).astype(np.int16)
im=Image.fromarray(a.clip(0,255).astype(np.uint8));im.save(sys.argv[3],quality=86,method=6)
v=m.vertices;f=m.faces;uv=m.visual.uv
if n=='ant':
    c=v[f].mean(1);keep=~((np.abs(c[:,0])>.13)&(c[:,1]>.02));f=f[keep]
json.dump({'v':v.ravel().round(5).tolist(),'uv':uv.ravel().round(5).tolist(),'f':f.ravel().tolist()},open(sys.argv[2],'w'))
