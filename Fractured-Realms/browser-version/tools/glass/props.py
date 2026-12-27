# props.py img [name..] : the painted things that stand in the rooms, redrawn as stained glass; pictures.py does the menus
import sys,shutil,os
import numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy import ndimage as N
D,SRC=sys.argv[1:3];H=lambda s:np.array([[int(c[i:i+2],16) for i in (1,3,5)] for c in s.split()])/255
T=dict(tomb=(60,'#26304e #3a4a78 #5a6ea0 #8a9ac4 #7a5aa8'),angel=(80,'#26304e #3f5480 #6a86b0 #a4bcd8 #8a74c0'),brazier=(60,'#241c18 #4a3020 #7a4a1c #c87a1c #ffc050'),pew=(46,'#3a1838 #5e2450 #8a3468 #b45a80'),door=(70,'#2a1c40 #4a2c68 #7a4a98 #b08050'),bread=(54,'#7a4412 #a8641c #d0902c #eebc58 #ffe4a0'),cup=(50,'#a89878 #cdbd98 #e8dcbc #fff6de #d8b878'),boot=(60,'#3a1a08 #5c2c0e #82441a #a8622a #c88844'),
 anvil=(40,'#2c2c3c #444458 #64647e #8c8ca8'),meteor=(40,'#3a2018 #6a3418 #b05a1c #ff9a3a'),pillar=(60,'#2c3056 #3a3a66 #545488'),weight=(36,'#3a1a5e #5e2a94 #8a44c8'),portal=(60,'#1a4a80 #2a7ab0 #50b0e0 #a0e8ff'),hound=(70,'#5f7f96 #8fb3c4 #d8e6ec #c9b9e6'),planet=(50,'#24367c #3a58b8 #5f86e0 #b8862a'))
for n in sys.argv[3:] or T:
    k,p=T[n];p=H(p);im=Image.open(f'{SRC}/{n}.webp').convert('RGBA');a=np.asarray(im).astype(np.float32)/255;h,w=a.shape[:2];al=a[...,3];m=al>.35;l=a[...,:3].max(2)
    yy,xx=np.nonzero(m);X=np.stack([xx,yy],1).astype(float);rng=np.random.default_rng(len(n)*3+k);s=[X[rng.integers(len(X))]];d=((X-s[0])**2).sum(1)
    for _ in range(k-1):i=int(np.argmax(d*(.05+.95*rng.random(len(X))**2)));s.append(X[i]);d=np.minimum(d,((X-X[i])**2).sum(1))
    s=np.array(s);d,i=cKDTree(s).query(X,k=3);b=lambda j:(d[:,j]**2-d[:,0]**2)/(2*np.linalg.norm(s[i[:,j]]-s[i[:,0]],axis=1)+1e-9);e=np.minimum(b(1),b(2));e=np.minimum(e,N.distance_transform_edt(np.pad(m,1))[1:-1,1:-1][m]-.6)
    ll=l[m];cl=np.bincount(i[:,0],ll,k)/np.maximum(1,np.bincount(i[:,0],minlength=k));rk=np.argsort(np.argsort(cl))/k;c=p[np.clip((rk*.8+rng.random(k)*.3-.05)*len(p),0,len(p)-1).astype(int)]*(.85+.3*rng.random((k,1)));g=rng.normal(size=(k,2));t=((X-s[i[:,0]])*g[i[:,0]]).sum(1);t/=np.abs(t).max()*.6
    r=max(w,h)/300;o=c[i[:,0]]*(1+.3*np.clip(t,-1,1))[:,None]*(.62+.65*np.clip(ll/(np.quantile(ll,.9)+.01),0,1.2))[:,None];q=np.clip((e/r-.9)/.9,0,1)[:,None];hi=np.exp(-((e/r-2.9)/.8)**2)[:,None]*.22;o=(o*(1+hi)+hi*.1)*q+np.array([.05,.05,.07])*(1-q);bright=(ll>.9);o[bright]=a[...,:3][m][bright]
    a=a.copy();a[...,:3][m]=np.clip(o,0,1);Image.fromarray((a*255).astype(np.uint8),'RGBA').save(f'{D}/{n}.webp',quality=88);print(n,end=' ')
print()
