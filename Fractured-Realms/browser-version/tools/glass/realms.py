# realms.py pictures outdir [id..] : floors, windows and walls of the realms out of their pictures.
# A floor is seen from above and folded like a kaleidoscope, so one clean slice gives a whole window without the figures that stand on it.
# The floor picture is a quarter of the pattern; the game mirrors it.
import sys,math
import numpy as np
from PIL import Image
from scipy import ndimage as N
SG,OUT=sys.argv[1:3];only=sys.argv[3:]
P={}
def pic(n):
    if n not in P:P[n]=np.asarray(Image.open(f'{SG}/{n}.webp').convert('RGB')).astype(np.float32)/255
    return P[n]
def homo(src,dst): # flat floor -> picture
    A=[]
    for (x,y),(u,v) in zip(src,dst):A+=[[x,y,1,0,0,0,-u*x,-u*y,-u],[0,0,0,x,y,1,-v*x,-v*y,-v]]
    h=np.linalg.svd(np.array(A,float))[2][-1].reshape(3,3)
    q=np.array([h@[x,y,1] for x,y in src]);q=q[:,:2]/q[:,2:];return h,np.abs(q-np.array(dst)).max()
def take(im,h,X,Y):
    q=[h[i,0]*X+h[i,1]*Y+h[i,2] for i in range(3)];c=[q[1]/q[2],q[0]/q[2]];return np.dstack([N.map_coordinates(im[...,k],c,order=1,mode='nearest') for k in range(3)])
def save(a,n,q=86):Image.fromarray((np.clip(a,0,1)*255).astype(np.uint8)).save(f'{OUT}/t-{n}.webp',quality=q);print(n,a.shape[:2],flush=True)
S=1024;g=(np.arange(S)+.5)/S;GX,GY=np.meshgrid(g,g)
def noise(seed,k,S=S): # soft cloud that repeats at the edges
    r=np.random.default_rng(seed).random((k,k)).astype(np.float32);r=np.tile(r,(3,3));return N.zoom(r,S/k,order=3,mode='grid-wrap')[S:2*S,S:2*S]
def fold(im,h,a0,n,R,inner,outer,rot=0.):
    # n mirrored slices; a0 the clean slice in degrees; what is nearer than inner is mirrored outwards; R: how far the quarter reaches
    r=np.hypot(GX,GY)*R;t=np.degrees(np.arctan2(GY,GX))+rot;w=360/n;f=np.abs((t+w/2)%w-w/2) if False else np.abs(((t%(2*w))-w));r=np.where(r<inner,2*inner-r,r);r=np.where(r>outer,2*outer-r,r);b=np.radians(a0+f);return take(im,h,r*np.cos(b),r*np.sin(b))
def sat(a,s,b=1.):l=a@np.array([.3,.59,.11],np.float32);return (l[...,None]+(a-l[...,None])*s)*b
DIA=[(math.cos(math.radians(t)),math.sin(math.radians(t))) for t in range(0,360,45)] # y points down, as in the picture
def rose84():
    h,e=homo(DIA,[(2221,771),(2067,1269),(1360,1432),(653,1269),(490,761),(807,372),(1360,227),(1922,372)]);print('84 off',round(e));return fold(pic(84),h,180,8,1.42,.7,1.5)
def floor(i):
    if i=='shadow':return sat(rose84(),1.25,1.5)
    if i=='sound':
        a=rose84();l=a.max(2);return np.dstack([l*.16,l*.55+.01,l*.62+.015])*1.1
    if i=='boss':
        A=[180,165,150,135,120,105,75,60,45,30,15,0,345,195];Q=[(553,782),(576,930),(657,1090),(761,1219),(930,1325),(1129,1388),(1577,1388),(1772,1298),(1906,1197),(2033,1070),(2132,915),(2149,776),(2132,625),(553,600)]
        h,e=homo([(math.cos(math.radians(t)),math.sin(math.radians(t))) for t in A],Q);print('74 off',round(e));return fold(pic(74),h,15,12,1.12,.34,1.07)
    if i=='space':
        h,e=homo([(-1,-1),(1,-1),(-1,1),(1,1)],[(915,715),(1760,710),(700,1230),(2045,1165)]);im=pic(77).copy()
        for x0,y0,x1,y1,dx,dy in [(560,900,800,1090,150,330),(930,900,1080,1130,150,190),(1140,1160,1230,1330,-90,-10)]: # sparks and a figure: the floor beside them instead
            m=np.zeros(im.shape[:2],np.float32);m[y0:y1,x0:x1]=1;m=N.gaussian_filter(m,9)[...,None];im=im*(1-m)+np.roll(im,(-dy,-dx),(0,1))*m
        a=take(im,h,-GX*1.5,GY*1.32);m=np.zeros((S,S),np.float32);m[90:500,350:490]=1;m=N.gaussian_filter(m,8)[...,None];a=a*(1-m)+a.transpose(1,0,2)*m;hot=((a[...,0]>.72)&(a[...,0]-a[...,2]>.3))|((a[...,2]>.72)&(a[...,2]-a[...,0]>.16));hot=N.binary_dilation(N.binary_opening(hot,iterations=2),iterations=16);ix=N.distance_transform_edt(hot,return_distances=False,return_indices=True);yy,xx=np.mgrid[:S,:S];my,mx=np.clip(2*ix[0]-yy,0,S-1),np.clip(2*ix[1]-xx,0,S-1);b=hot[my,mx];my[b],mx[b]=ix[0][b],ix[1][b];a[hot]=a[my[hot],mx[hot]];return a
    if i=='draft':
        h,e=homo([(-1,-1),(1,-1),(-1,1),(1,1)],[(943,549),(1793,540),(684,1287),(2064,1291)]);im=pic(79);R=2.05;r=np.hypot(GX,GY)*R;a=fold(im,h,45,8,R,.9,3);pl=np.array([.875,.872,.862])*(1+.05*(noise(3,9)-.5)+.03*(noise(4,60)-.5))[...,None];k=np.clip(np.maximum((.985-r)/.02,(r-np.where(abs(np.degrees(np.arctan2(GY,GX))-45)<13.5,1.5,1.25))/.02),0,1)[...,None];return a*(1-k)+pl*k
    if i=='tilted': # panes of the leaning hall
        q=[(395,1300),(745,1290),(900,1522),(300,1522)];h,e=homo([(0,0),(1,0),(1,1),(0,1)],q);return sat(take(pic(83),h,GX,GY),1.1,1.25)
    if i=='tiny': # the kitchen tiles, cut from the same amber glass
        n=3;X,Y=GX*n,GY*n;cx,cy=np.floor(X),np.floor(Y);u,v=X-cx-.5,Y-cy-.5;d=np.maximum(np.maximum(abs(u),abs(v)),(abs(u)+abs(v))*.7071);sq=(1-abs(u)-abs(v))/2*1.414;o=np.zeros((S,S,3),np.float32)
        base=np.array([.86,.55,.17]);tn=np.random.default_rng(3).random((n,n));tn=.82+.36*tn[cy.astype(int)%n,cx.astype(int)%n];o=base*(tn*(1+.55*(noise(8,7)-.5)+.3*(noise(9,28)-.5)+.25*(u+v)))[...,None]
        e=np.minimum(.5-np.maximum(abs(u),abs(v)),.6035*1-(abs(u)+abs(v))/1.0*.7071-.0);co=(abs(u)+abs(v))>.80;o[co]=np.array([.36,.17,.07])*(1+.5*(noise(2,30)-.5))[co][:,None]
        ed=np.minimum(.5-np.maximum(abs(u),abs(v))+co*9,abs(abs(u)+abs(v)-.80)*.7071);k=np.clip((ed-.012)/.008,0,1)[...,None];hi=np.exp(-((ed-.036)/.01)**2)[...,None]*.28;return (o*(1+hi)+hi*.05)*k+np.array([.13,.06,.02])*(1-k)
def window(i): # tall window in the middle of a square, stone round it
    im,q,mir,t=dict(shadow=(77,[(700,0),(935,0),(980,498),(750,530)],0,(.78,.72,1.15)),space=(77,[(700,0),(935,0),(980,498),(750,530)],0,(1,1,1)),boss=(77,[(130,0),(355,0),(445,600),(195,695)],0,(1,1,1)),
      tiny=(77,[(1890,0),(2010,0),(1964,530),(1900,530)],1,(1.05,.95,.7)),sound=(78,[(75,110),(310,5),(525,565),(275,665)],0,(.8,1,1.05)),draft=(79,[(625,0),(805,0),(838,225),(672,258)],0,(1,1,1)),tilted=(76,[(715,100),(850,100),(890,360),(745,385)],0,(.92,.62,1.12)))[i]
    h,_=homo([(0,0),(1,0),(1,1),(0,1)],q);W=.56;U=(GX-.5)/W+.5;V=GY;U=abs(U-.5)*2 if mir else U;a=take(pic(im),h,np.clip(U,0,1),np.clip((V-.02)/.96,0,1))*np.array(t)
    u=(GX-.5)/W*2;arch=np.where(V<.3,np.hypot(u,(.3-V)/.3*1.0),abs(u));k=np.clip((.985-arch)/.015,0,1)[...,None];return sat(a,1.15,1.05)*k+np.array([.03,.03,.04])*(1-k)
WALL=dict(shadow=(['#2c3056','#3a3a66','#232848','#454470'],'#0b0c18',8),tilted=(['#4d3358','#5e3f6a','#3e2a4a','#6d4a78'],'#150c1a',8),tiny=(['#6e3f1a','#8a5222','#5a3214','#9c6430'],'#1e0e05',6),sound=(['#0c1a20','#10242b','#091418','#142c34'],'#1f6f78',8),
 space=(['#4a3820','#5c4626','#33281c','#2c3350'],'#0d0a08',8),draft=(['#c9c8c3','#d8d7d2','#bdbcb8','#e2e1dc'],'#26241f',7),boss=(['#474c58','#565b68','#3a3e4a','#646873'],'#101116',8))
GL=dict(shadow='#5a4ac0 #2f7aa0 #7a4ab0',tilted='#c04ad0 #e05a90 #7a4ae0',tiny='#e89a24 #f3b840 #c86a16',sound='#1f8a94 #2ab0b8 #15606a',space='#3a6ad0 #e0a030 #5fb0e8',draft='#d02a2a #2a5ad0 #e8c020',boss='#d03a3a #3a9ad0 #e0b030')
def wall(i,big):
    cols,ink,rows=WALL[i];rows=rows-3 if big else rows;hx=lambda c:np.array([int(c[k:k+2],16) for k in (1,3,5)])/255;C=[hx(c) for c in cols];rng=np.random.default_rng(len(i)*7+big);o=np.zeros((S,S,3),np.float32);E=np.full((S,S),99.,np.float32);H=S/rows;wob=(noise(11+big,14)-.5)*7;wob2=(noise(21+big,14)-.5)*7;yy,xx=np.mgrid[:S,:S];Y=(yy+wob)%S;X0=(xx+wob2)%S;soft=(noise(31,6)-.5)*.5+(noise(32,24)-.5)*.35+(noise(33,90)-.5)*.2;T=np.zeros((S,S),np.float32)
    for r in range(rows):
        n=3+(r+big)%2+(0 if big else 1);c=np.cumsum(np.r_[0,rng.dirichlet(np.ones(n)*9)*S]);sh=rng.random()*S;m=(Y//H).astype(int)==r;x=(X0+sh)%S
        for k in range(n):
            q=m&(x>=c[k])&(x<c[k+1]);u=x[q]-c[k];w=c[k+1]-c[k];v=Y[q]-r*H;gl=rng.random()<(.1 if not big else .04);col=hx(GL[i].split()[rng.integers(3)]) if gl else C[rng.integers(4)]*(.88+.24*rng.random());e=np.minimum(np.minimum(u,w-u),np.minimum(v,H-v));lt=np.exp(-(np.minimum(u,v)-7)**2/14)*.34-np.exp(-(np.minimum(w-u,H-v)-7)**2/20)*.3
            o[q]=col*((1.15+.5*(1-v/H)*.4)*(1.1 if gl else 1)+soft[q]+lt)[:,None];E[q]=e
    for _ in range(4 if i!='sound' else 0): # cracks
        x,y,a=rng.random()*S,rng.random()*S,rng.random()*6
        for _ in range(26):
            x+=math.cos(a)*6;y+=math.sin(a)*6;a+=rng.normal()*.5;q=((xx-x%S)**2+(yy-y%S)**2)<4;o[q]*=.35
    k=np.clip((E-(3.4 if i!='draft' else 2.2))/1.8,0,1)[...,None];o=o*k+hx(ink)*(1-k)
    if i=='draft':ht=(np.sin((xx+yy)*.42+wob)>.55)&(soft<-.06);o[ht]*=.72
    return o
for i in WALL:
    if only and i not in only:continue
    save(floor(i),i+'-f',84);save(window(i),i+'-g',86);save(wall(i,0),i+'-w',82);save(wall(i,1),i+'-s',82)
