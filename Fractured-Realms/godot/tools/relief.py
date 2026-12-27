# relief.py name : one painted front view (pics/NAME.png, arms clear of the body) -> a solid monster in foe0/NAME.glb with its texture and the places of its joints
# a coat is two sheets, open at the hem, with a lining; legs walk inside it; arms, fingers and feet are round; heads and hats are turned round their axis
import sys,json,struct,numpy as np,cv2
from PIL import Image
from scipy import ndimage as N,sparse as S
from scipy.sparse.linalg import spsolve
from scipy.spatial import Delaunay
sys.path.insert(0,'/root/gd');from paint_n import normals
n=sys.argv[1];C={
 'wickless':dict(cx=640,hem=860,w=[(21,5),(60,62),(230,68),(262,120),(300,168),(330,170),(420,105),(500,92),(620,122),(760,170),(860,222),(1000,285),(1200,372)],d=[(60,0),(68,30),(82,56),(100,64),(235,66),(275,74),(330,84),(420,76),(500,70),(620,92),(760,125),(860,150),(1000,185),(1200,235)],arm=[(230,112,150),(380,112,150),(400,95,125),(560,120,170),(590,260,330),(800,260,330),(801,999,1000)],
  leg=[(537,1005),(583,960),(572,1100),(572,1150),(582,1212),(545,1242),(500,1264),(446,1250),(446,1215),(500,1188),(518,1150),(533,1100)],hip=(600,600,22),y0=1005,tile=(1015,1090),foot=(1165,.5,1.0),lin=(598,1015,18,70),J=dict(sh=(505,330),el=(385,440),ha=(160,565),head=262,hip=575,knee=850,foot=1165),palm=.8),
 'walker':dict(cx=640,hem=800,w=[(170,60),(178,68),(208,124),(225,120),(240,125),(255,132),(300,132),(360,100),(460,64),(560,90),(700,142),(850,212),(1000,275),(1200,360)],d=[(170,64),(240,74),(300,74),(360,68),(460,54),(560,74),(700,108),(850,150),(1000,188),(1200,240)],arm=[(240,92,132),(330,92,132),(400,90,125),(470,110,160),(480,200,280),(720,200,280),(721,999,1000)],
  leg=[(527,935),(562,935),(556,1040),(570,1040),(572,1060),(562,1215),(510,1240),(425,1245),(422,1200),(480,1160),(492,1040),(518,1040)],hip=(598,560,22),y0=945,tile=(960,1030),foot=(1165,.4,1.35),lin=(612,690,56,180),J=dict(sh=(528,285),el=(440,425),ha=(312,555),head=235,hip=530,knee=800,foot=1130),palm=.8)}[n]
im=np.asarray(Image.open(f'/root/gd/pics/{n}.png').convert('RGB'));H=1280;bg=np.median(im[:20].reshape(-1,3),0);m=np.abs(im.astype(int)-bg).max(2)>30;l,_=N.label(m);k=np.bincount(l.ravel());k[0]=0;M=l==k.argmax();D_=np.abs(im.astype(int)-bg).max(2);l,k=N.label(~M);o=N.mean(D_,l,range(k+1));o[0]=99;o[l[0,0]]=0;M|=(o>7)[l] # wax as grey as the paper is no hole
yy,xx=np.mgrid[:H,:H];cx=C['cx'];f32=lambda a:a.astype(np.float32)
poly=lambda q:cv2.fillPoly(np.zeros((H,H),np.uint8),[np.int32(q)],1)>0
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));big=lambda b:(lambda l:l==np.argmax(np.r_[0,np.bincount(l.ravel())[1:]]))(N.label(b)[0])
mir=lambda q:[(2*cx-x,y) for x,y in q]
legs=poly(C['leg'])|poly(mir(C['leg']));legs=N.binary_dilation(legs,iterations=5)&(yy>C['y0']-70)
# what is coat, what is seen under it
if n=='wickless':
    a=im.astype(int);teal=(cv2.GaussianBlur(f32(a[...,2]-a[...,0]),(0,0),1.6)>1.)&(yy>843);teal=N.binary_opening(teal,iterations=2);under=teal|legs|(yy>1140);B=M&~(legs&(yy>1090))&(yy<1190)|(legs&(yy>950)&(yy<1090));F=N.binary_opening(B&~under,iterations=2);top=np.zeros_like(M);parts=[]
else:
    lamp=poly([(571,132),(600,124),(637,119),(680,124),(707,135),(701,170),(692,200),(672,235),(668,275),(651,282),(651,305),(627,305),(627,282),(606,275),(602,235),(585,205),(574,180)]);hat=big(M&(yy<176)&~N.binary_erosion(lamp,iterations=1)|(lamp&(yy<136)));op=poly([(636,535),(622,590),(605,700),(596,800),(590,880),(585,1100),(693,1100),(684,880),(680,770),(668,700),(652,600)]);boots=(yy>1040)&(np.abs(xx-cx)>65)&(np.abs(xx-cx)<218)&N.binary_dilation(legs,iterations=8)
    under=op|legs&(yy>880)|lamp|hat;B=big((M&~hat&~boots&~(legs&(yy>990)))|(lamp&(yy>176))|(legs&(yy>880)&(yy<960)));B=N.binary_opening(B,iterations=1);F=B&~under;top=yy<250;parts=[('hat',hat&(yy<124)&(np.abs(xx-cx)<66)),('lamp',lamp)]
B=big(B);l,_=N.label(F);k=np.bincount(l.ravel());F=(k>500)[l]&F
def prof(p):q=np.array(p,float);return np.interp(yy[:,0],q[:,0],q[:,1])[:,None]
def round_(m,s=2): # a tube over its middle line: half as thick as wide
    q=cv2.resize(m.astype(np.uint8),None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA)>0;ix=-np.ones(q.shape,int);ix[q]=np.arange(q.sum());K=q.sum();r,c=np.where(q);A=[S.diags(np.full(K,4.))]
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):
        j=ix[np.clip(r+dy,0,q.shape[0]-1),np.clip(c+dx,0,q.shape[1]-1)];o=j>=0;A.append(S.csr_matrix((-np.ones(o.sum()),(np.where(o)[0],j[o])),(K,K)))
    u=np.zeros(q.shape,np.float32);u[q]=np.sqrt(np.maximum(spsolve(sum(A).tocsc(),np.full(K,2.)),0));return cv2.resize(u,(m.shape[1],m.shape[0]))*s*(m)
ax=np.abs(xx-cx);dt=lambda b:cv2.distanceTransform(b.astype(np.uint8),cv2.DIST_L2,5);shut=lambda e,r:np.sqrt(np.clip(1-(1-np.clip(e/r,0,1))**2,0,1))
W,Dp=prof(C['w']),prof(C['d']);q=np.array(C['arm'],float);s=sm(np.interp(yy[:,0],q[:,0],q[:,1])[:,None],np.interp(yy[:,0],q[:,0],q[:,2])[:,None],ax)
e=dt(B|top&(yy>170));z=Dp*np.sqrt(np.clip(1-(ax/W)**2,0.0,1));z=np.maximum(z,.12*Dp*(ax>.99*W));op_=sm(C['hem']-60,C['hem'],yy);z*=op_+(1-op_)*shut(e,14)
if n=='walker':z=np.where(top,Dp*np.sqrt(np.clip(1-(ax/W)**2,.02,1)),z)
zr=round_(B)*C['palm'];zb=cv2.GaussianBlur(f32(z*(1-s)+zr*s),(0,0),2.5)*np.where(op_>.5,1,shut(e-1,6));zb=np.where(top&(n=='walker'),z,zb)
if n=='wickless':wick=round_(B&(yy<72));zb=np.where(yy<70,wick,zb)
pts=lambda p:np.array([(p[:,0]-cx),p[:,1],p[:,2]],float).T
out=[] # place, texture place
def tri(mask,step=11):
    P=[];
    for c in cv2.findContours(mask.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)[0]:
        c=c[:,0].astype(float)
        if len(c)<12:continue
        a=cv2.approxPolyDP(c.astype(np.int32)[:,None],1.1,True)[:,0].astype(float)
        for p,q_ in zip(a,np.roll(a,-1,0)):
            k=max(1,int(np.hypot(*(q_-p))//(step*.8)));P+=[p+(q_-p)*i/k for i in range(k)]
    r=np.arange(0,H,step*.87);g=np.array([(x+(i%2)*step/2,y) for i,y in enumerate(r) for x in np.arange(0,H-step,step)]);d=dt(mask);g=g[d[g[:,1].astype(int),g[:,0].astype(int)]>step*.55];p=np.unique(np.vstack([np.array(P),g]),axis=0);t=Delaunay(p).simplices;big_=N.binary_dilation(mask,iterations=1)
    ok=np.ones(len(t),bool);v=p[t]
    for w in((1/3,1/3,1/3),(.5,.5,0),(0,.5,.5),(.5,0,.5),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7)):c=np.einsum('i,tij->tj',np.array(w),v).round().astype(int);ok&=big_[c[:,1].clip(0,H-1),c[:,0].clip(0,H-1)]
    t=t[ok];v=p[t];a,b=v[:,1]-v[:,0],v[:,2]-v[:,0];w=a[:,0]*b[:,1]-a[:,1]*b[:,0]>0;t[w]=t[w][:,::-1];return p,t # turned so that y up gives a front face
def put(p,t,z,uv,back=False):out.append((np.c_[p[:,0]-cx,p[:,1],z],t[:,::-1] if back else t,uv))
at=lambda a,p:N.map_coordinates(a,[p[:,1],p[:,0]],order=1,mode='nearest')
fr=lambda p:np.c_[p[:,0]/2560,p[:,1]/1280];bk=lambda p:np.c_[(p[:,0]+1280)/2560,p[:,1]/1280]
p,t=tri(F);put(p,t,at(zb,p),fr(p));p,t=tri(B);put(p,t,-at(zb,p),bk(p),True)
a=B&(yy>C['hem']-(300 if n=='walker' else 60))&(ax<W-6);a=big(a);p,t=tri(a,18);put(p,t,-at(zb,p)+5,np.c_[(20+(p[:,0]-p[:,0].min())/np.ptp(p[:,0])*260)/2560,(20+(p[:,1]-p[:,1].min())/np.ptp(p[:,1])*260)/1280])
for name,q in parts:
    rows=np.array([ax[y][q[y]].max() if q[y].any() else 0 for y in range(H)],float)
    if name=='hat':rows=N.maximum_filter1d(rows,3)
    w=N.gaussian_filter1d(rows,1.2)[:,None];z=np.sqrt(np.clip(w**2-ax**2,0,None))*shut(dt(q)-1,4);z=np.where(q,z,0)
    if name=='hat':z=np.minimum(z,150)
    p,t=tri(q,9);o=10 if name=='lamp' else 0;put(p,t,at(z,p)+o,fr(p));put(p,t,-at(z,p)*(.92 if name=='lamp' else 1)+o,bk(p) if name=='hat' else fr(p),True)
if n=='walker': # the brim: in the picture one looks up at it, so it is laid anew as a torn disc, with the paint of its upper edge
    A=np.arange(44)*2*np.pi/44;rr=np.array([50,70,95,120,142,158.]);up_=np.maximum(np.cos(A),0)**2;rng=np.random.default_rng(3);tear=1-.07*rng.random(44);G_=np.array([[r*(tear[i] if r>150 else 1)*np.sin(t) for i,t in enumerate(A)] for r in rr]);Z_=np.array([[r*(tear[i] if r>150 else 1)*np.cos(t) for i,t in enumerate(A)] for r in rr]);line=lambda r:np.interp(r,[50,62,70,100,140,158],[104,116,122,133,143,147]);Yb=np.repeat(line(rr)[:,None],44,1)+4*np.cos(3*A)*(rr[:,None]/158)**2-34*up_*((rr[:,None]-50)/108);Z_=np.where(Z_>0,Z_*(1-.42*up_*((rr[:,None]-50)/108)),Z_) # turned up in front: from above you must see the lamp
    i,k_=np.mgrid[:5,:44];a,b_,c_,d_=(i*44+k_).ravel(),((i+1)*44+k_).ravel(),((i+1)*44+(k_+1)%44).ravel(),(i*44+(k_+1)%44).ravel();t=np.vstack([np.c_[a,b_,c_],np.c_[a,c_,d_]]);gx=G_.ravel();uy=line(np.maximum(np.abs(gx),50))+7
    out.append((np.c_[gx,Yb.ravel(),Z_.ravel()],t,fr(np.c_[cx+gx*.96,uy])))
# one leg, and the same one in the mirror; under the coat its skin runs on
hx,hy,hw=C['hip'];y0=C['y0'];vis=poly(C['leg'])&M;row=np.where(vis[y0+6])[0];l0,l1=row.min(),row.max();up=poly([(hx-hw,hy),(hx+hw,hy),(l1,y0+8),(l0,y0+8)]);L=big(vis&(yy>y0)|up);zl=round_(L)*shut(dt(L)-1,4);p,t=tri(L,11);z=at(zl,p);uv=p.copy();h=p[:,1]<y0+6;mid=np.interp(p[:,1],[hy,y0],[hx,(l0+l1)/2]);wd=np.interp(p[:,1],[hy,y0],[hw,(l1-l0)/2]);a,b=C['tile'];u=(y0+6-p[:,1])%(2*(b-a));ty=a+np.minimum(u,2*(b-a)-u)
cen=np.array([np.where(vis[min(int(y),b)])[0].mean() for y in ty]);uv[h]=np.c_[cen+(p[:,0]-mid)/wd*(l1-l0)*.36,ty][h]
def foot(p,z):
    a,ky,kz=C['foot'];d=np.maximum(p[:,1]-a,0);return np.c_[p[:,0],a*(d>0)+d*ky+p[:,1]*(d<=0)],z+d*kz-sm(0,40,d)*18
for g in(1,-1):
    for b_ in(0,1):
        P2,z2=foot(p,-z if b_ else z);P2[:,0]=cx+g*(P2[:,0]-cx);put(P2,t,z2,fr(uv),b_^(g<0))
V=np.vstack([o[0] for o in out]);U=np.vstack([o[2] for o in out]);k=np.cumsum([0]+[len(o[0]) for o in out]);T=np.vstack([o[1]+k[i] for i,o in enumerate(out)])
y0_,y1_=V[:,1].min(),V[:,1].max();SC=1/(y1_-y0_);V=np.c_[V[:,0]*SC,.5-(V[:,1]-y0_)*SC,V[:,2]*SC];Nn,_=normals(V,T);V=V.astype('<f4')
Y=lambda y:.5-(y-y0_)*SC;Xx=lambda x:abs(x-cx)*SC;j=C['J'];ha=Xx(j['ha'][0]);mid=lambda y:np.interp(y,[hy,y0],[hx,(l0+l1)/2])
J=dict(sh=(Xx(j['sh'][0]),Y(j['sh'][1])),el=(Xx(j['el'][0]),Y(j['el'][1])),ha=(ha,Y(j['ha'][1])),head=Y(j['head']),hip=Y(j['hip']),leg=(Xx(mid(j['hip'])),Xx(mid(j['knee'])),Xx((l0+l1)/2)),knee=Y(j['knee']),foot=Y(foot(np.array([[0,j['foot']]],float),0)[0][0,1]),robe=1,out=[[-Y(a[0]) for a in C['arm']],[a[1]*SC for a in C['arm']],[a[2]*SC for a in C['arm']]])
json.dump(J,open(f'/root/gd/foe0/{n}.json','w'));print({k:v for k,v in J.items() if k!='out'},len(V),len(T))
# the picture without its paper and without the ink line round it (a black seam down the side), and the back of it: no face, no opening, no rope ends
def bleed(a,m):iy,ix=N.distance_transform_edt(~m,return_distances=False,return_indices=True);return a[iy,ix]
front=bleed(im,N.binary_erosion(M,iterations=4));back=front.copy();clone=lambda b,s,d:cv2.seamlessClone(b[s[1]:s[3],s[0]:s[2]].copy(),b,np.full((s[3]-s[1],s[2]-s[0]),255,np.uint8),d,cv2.NORMAL_CLONE)
seen=B&~F if n=='wickless' else B&(legs&(yy>880))
if n=='wickless':
    back=cv2.inpaint(back,(poly([(598,165),(632,165),(632,192),(598,192)])|poly([(652,165),(686,165),(686,192),(652,192)])).astype(np.uint8),9,cv2.INPAINT_TELEA);r=back[490:795,578:655][:,::-1];back[490:795,655:732]=cv2.resize(back[490:795,560:655][:,::-1],(77,305));back=clone(back,(560,400,640,470),(637,355))
else:
    r=op&B;half=np.where(xx<cx,xx-(cx-xx)*0-80,xx+80);back[r]=front[yy[r],np.clip(half[r],0,1279)];back=clone(back,(556,640,600,860),(612,745)) if 0 else back
    lampb=lamp&(yy>170);back[lampb]=cv2.resize(front[370:520,570:632],(150,150))[np.clip((yy[lampb]-170)%150,0,149),np.clip(np.abs(xx[lampb]-640),0,149)];back[280:470,625:652]=cv2.resize(front[330:470,585:612],(27,190))
last=np.where(seen,0,1);yf=np.maximum.accumulate(np.where(F&~seen,yy,0),0);r=seen&(yf>0);back[r]=back[np.clip(2*yf[r]-yy[r]-4,0,1279),xx[r]]
x,y,w_,h_=C['lin'];sw=cv2.resize(front[y:y+h_,x:x+w_],(300,300),interpolation=cv2.INTER_CUBIC);sw=np.hstack([sw[:,::-1],sw])[:,::2];front=front.copy();front[:300,:300]=(sw*np.linspace(.45,1,300)[:,None,None]).astype(np.uint8)
hs=front.max(2)/255.;gl=np.zeros((H,H))
if n=='wickless':gl[poly([(603,168),(632,168),(632,190),(603,190)])|poly([(652,168),(682,168),(682,190),(652,190)])]=1;gl*=sm(.9,.99,hs)
else:gl=sm(.35,.95,hs)*lamp*sm(255,240,yy)*.85
gl=cv2.GaussianBlur(f32(gl),(0,0),1.2);gb=gl*(n=='walker');
if n=='wickless':front,back=[(q*(1-.3*sm(.5,.9,q.max(2)/255.))[...,None]).astype(np.uint8) for q in(front,back)] # wax burns out white under the lamps
rgba=np.hstack([np.dstack([front,255*(1-.9*gl)]),np.dstack([back,255*(1-.9*gb*0)])]).astype(np.uint8)
Image.fromarray(rgba).resize((2048,1024),Image.LANCZOS).save(f'/root/gd/game/foe/m-{n}.webp',quality=92,exact=True)
b=b'';Vw=[];Ac=[]
for a,ty,ct in((V,'VEC3',5126),(Nn.astype('<f4'),'VEC3',5126),(U.astype('<f4'),'VEC2',5126),(T.astype('<u4').reshape(-1,1),'SCALAR',5125)):Vw.append(dict(buffer=0,byteOffset=len(b),byteLength=a.nbytes));b+=a.tobytes();Ac.append(dict(bufferView=len(Vw)-1,componentType=ct,count=len(a),type=ty))
G=json.dumps(dict(asset=dict(version='2.0'),meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2),indices=3)])],accessors=Ac,bufferViews=Vw,buffers=[dict(byteLength=len(b))])).encode();G+=b' '*(-len(G)%4)
open(f'/root/gd/foe0/{n}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(G)+len(b))+struct.pack('<II',len(G),0x4E4F534A)+G+struct.pack('<II',len(b),0x4E4942)+b)
if len(sys.argv)>2: # a look at it from four sides
    from rast import show
    v=[show(V,U,T,Image.fromarray((rgba[...,:3]*.8).astype(np.uint8)),t,700,Nn) for t in(0,.8,1.57,3.14)];o=Image.new('RGB',(sum(i.width for i in v),700));x=0
    for i in v:o.paste(i,(x,0));x+=i.width
    o.save(sys.argv[2],quality=88)
