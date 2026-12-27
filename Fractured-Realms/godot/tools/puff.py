# puff.py NAME [look.jpg] : one painted front view (pics/k/PIC.png, arms clear of the body, plain paper) -> a solid monster in foe0/NAME.glb, its texture and joints; then rigfoe.py NAME
# the outline is blown up like a balloon (thin limbs round, a broad body flatter); a robe stays wide down to its hem and has legs of its own inside; wings are flat; numbers are in thousandths of the picture
import sys,json,struct,numpy as np,cv2
from PIL import Image
from scipy import ndimage as N,sparse as S
from scipy.sparse.linalg import spsolve
from scipy.spatial import Delaunay
sys.path.insert(0,'/root/gd');from paint_n import normals
no=(999,1000)
C={
 'listener':dict(pic='listener',fat=1.3,R=700,arm=[(235,85,110),(330,80,100),(400,85,110),(500,110,140),(700,110,140),(701,*no)],J=dict(sh=(410,275),el=(350,420),ha=(325,560),head=215,hip=520,knee=690,foot=900,leg=(440,405,395)),flat=[([(300,0),(470,100),(460,190),(380,200),(300,100)],.3)],back=[((500,175,42,52),(0,-0))],bump=[(500,185,30,34,14)]),
 'runner':dict(pic='hood',edge=8,fat=1.1,R=700,eyes=[(484,182,9),(516,182,9)],fix=lambda r,g,b:(np.minimum(g,b)-r>14)&(b>42),arm=[(160,100,125),(300,95,120),(310,105,135),(440,110,140),(450,*no)],J=dict(sh=(400,215),el=(270,235),ha=(130,235),head=180,hip=500,knee=690,foot=880,leg=(445,385,380)),back=[([(440,230),(440,150),(465,105),(500,85),(535,105),(560,150),(560,230),(500,300)],(0,170))],hood=[(500,150,52,55)]),
 'gazer':dict(pic='gazer',arm=[(180,110,145),(330,125,150),(345,135,170),(440,150,200),(441,*no)],J=dict(sh=(395,240),el=(250,270),ha=(120,280),head=205,hip=500,knee=700,foot=905,leg=(440,400,365)),hem=785,shin=[(385,800),(405,820),(405,900),(400,920),(350,985),(300,985),(295,950),(350,910),(365,860),(368,800)],back=[((500,125,55,60),(0,-75)),([(422,235),(578,235),(566,420),(650,810),(350,810),(434,420)],(60,360,405))],glow=[(500,127,30,30)],bump=[(500,125,40,40,22)]),
 'censor':dict(pic='censor',arm=[(140,100,130),(290,108,130),(340,120,150),(450,135,170),(590,165,250),(591,*no)],J=dict(sh=(395,190),el=(280,240),ha=(145,265),head=165,hip=480,knee=700,foot=905,leg=(440,375,345)),hem=775,shin=[(345,735),(400,735),(395,790),(370,860),(362,905),(368,945),(355,985),(290,990),(285,960),(335,910),(340,850)],paint=[([(332,690),(412,690),(405,870),(325,870)],(75,0)),([(588,690),(668,690),(675,870),(595,870)],(-75,0))],back=[([(455,195),(455,90),(500,55),(545,90),(545,195),(500,215)],(0,190))]),
 'imp':dict(pic='ink_imp',thin=11,edge=8,fix=lambda r,g,b:(np.maximum(r,g)>62)&(b-r<70)&~((yy<372*K_)&(np.abs(xx-cx)<130*K_)),arm=[(370,120,160),(480,135,160),(560,150,180),(720,165,200),(721,*no)],J=dict(sh=(370,430),el=(270,520),ha=(165,570),head=360,hip=680,knee=760,foot=850,leg=(400,375,370)),wing=[(40,470),(90,410),(180,310),(240,270),(310,265),(310,310),(355,340),(335,380),(312,410),(262,475),(160,475)],back=[([(385,215),(615,215),(620,350),(500,372),(380,350)],(0,215))],glow=[(431,261,28,26),(569,261,28,26)],bump=[(500,320,70,50,16),(500,560,90,90,22)]),
 'thief':dict(pic='glass_thief',arm=[(210,115,150),(260,125,150),(330,135,165),(450,180,220),(451,*no)],J=dict(sh=(375,270),el=(255,300),ha=(115,370),head=215,hip=620,knee=700,foot=880,leg=(430,400,385)),flat=[([(300,70),(410,130),(405,200),(330,170)],.5)],back=[([(425,235),(430,150),(500,105),(570,150),(575,235),(500,255)],(400,448,508)),([(420,270),(580,270),(565,440),(435,440)],(235,448,508))],glow=[(472,168,13,8),(530,168,13,8)],hood=[(500,185,50,50)]),
 'dancer':dict(pic='glass_dancer',pointe=1,thr=9,arm=[(165,70,95),(240,70,95),(270,85,120),(400,130,170),(401,*no)],J=dict(sh=(420,185),el=(300,255),ha=(200,315),head=150,hip=440,knee=650,foot=820,leg=(440,415,385)),tutu=(352,515),waist=[(452,345),(548,345),(572,420),(612,478),(608,520),(515,500),(485,500),(392,520),(388,478),(428,420)],glow=[(500,250,45,75)]),
 'marionette':dict(pic='marionette',fat=1.15,R=700,arm=[(255,100,112),(300,100,112),(360,105,125),(430,110,150),(600,110,150),(601,*no)],J=dict(sh=(385,310),el=(275,310),ha=(165,320),head=245,hip=560,knee=710,foot=920,leg=(450,435,425)),back=[((500,195,45,48),(0,-105)),([(485,260),(515,260),(515,470),(485,470)],(45,0))],bump=[(500,195,14,20,12)]),
 'draft':dict(pic='first_draft',arm=[(170,85,115),(230,62,90),(300,62,95),(350,98,130),(400,125,160),(450,135,172),(500,158,178),(560,174,182),(561,*no)],J=dict(sh=(410,215),el=(365,345),ha=(305,440),head=160,hip=470,knee=735,foot=900,leg=(455,415,395)),hem=620,eyes=[(517,92,8)],shin=[(405,640),(445,640),(435,740),(405,880),(405,920),(350,980),(305,985),(305,950),(370,880),(385,800),(385,735),(400,680)],back=[((500,95,52,68),(0,330))],glow=[(517,92,13,9)],bump=[(500,115,12,18,10)]),
 'regulator':dict(pic='regulator',fat=1.35,R=800,arm=[(90,90,110),(200,108,128),(260,122,142),(310,125,180),(400,130,220),(530,140,230),(531,*no)],J=dict(sh=(365,190),el=(275,285),ha=(185,370),head=185,hip=440,knee=605,foot=860,leg=(430,395,365)),back=[((500,115,66,66),(370,378,428)),((500,295,86,90),(200,378,428))],glow=[(500,115,58,58)],bump=[(500,295,75,75,25),(500,115,60,60,12)]),
 'cat':dict(pic='landlord',eyes=[(467,151,9),(533,151,9)],R=600,arm=[(200,185,215),(250,160,200),(300,150,185),(370,155,185),(440,160,195),(500,170,230),(501,*no)],J=dict(sh=(340,275),el=(230,380),ha=(140,420),head=225,hip=540,knee=720,foot=890,leg=(420,380,340)),hem=785,shin=[(345,805),(435,805),(425,850),(400,900),(400,960),(260,968),(258,925),(300,890),(340,850)],back=[([(400,215),(600,215),(630,430),(660,490),(345,490),(375,430)],(0,56,53,52)),([(345,480),(655,480),(690,700),(705,795),(295,795),(310,700)],(0,56,53,52)),((500,140,92,95),(20,335,395))],glow=[(467,151,14,9),(533,151,14,9)],bump=[(500,185,45,35,24)]),
 'scrawl':dict(pic='scrawl',fat=1.2,R=600,arm=[(190,90,115),(250,80,105),(300,65,100),(400,60,110),(500,110,180),(640,110,180),(641,*no)],J=dict(sh=(395,230),el=(325,380),ha=(262,510),head=195,hip=510,knee=700,foot=890,leg=(445,400,375)),back=[((500,130,48,60),(0,140))],eyes=[(481,122,8),(520,122,8)],glow=[(481,122,10,8),(520,122,10,8)],bump=[(500,165,20,30,34)]),
 'compass':dict(pic='compass',fat=.8,stiff=1,pointe=1,arm=[(0,*no)],J=dict(sh=(440,250),el=(400,250),ha=(370,250),head=385,hip=440,knee=700,foot=930,leg=(465,395,330)),back=[((500,238,85,65),(-105,470,530))],glow=[(500,235,22,22)],bump=[(500,238,60,40,16)]),
 'scarecrow':dict(pic='scarecrow_sq',thr=18,arm=[(230,95,150),(300,120,185),(420,150,190),(430,*no)],J=dict(sh=(409,251),el=(285,285),ha=(165,300),head=240,hip=438,knee=643,foot=899,leg=(455,430,395)),eyes=[(474,178,11),(521,178,11)],back=[((474,178,17,17),(0,0)),((521,178,17,17),(0,0)),([(410,252),(590,252),(580,470),(420,470)],(0,128,121,110))]),
 'keeper':{'pic': 'lighthouse_keeper_sq', 'high': 1, 'R': 600, 'arm': [(338, 135, 171), (410, 148, 175), (473, 166, 193), (500, 207, 235), (563, 220, 242), (564, 999, 1000)], 'J': {'sh': (378, 383), 'el': (255, 383), 'ha': (158, 364), 'head': 353, 'hip': 680, 'knee': 761, 'foot': 822, 'leg': (419, 388, 365)}, 'hem': 720, 'shin': [(331, 748), (451, 748), (451, 812), (441, 864), (285, 865), (284, 838), (331, 812)], 'glow': [(500, 256, 70, 56)], 'back': [([(446, 365), (554, 365), (581, 716), (419, 716)], (0, 40, 56, 66))]},
 'critic':dict(pic='critic',mask=1,flat=[],arm=[(0,*no)],J=dict(sh=(440,250),el=(400,250),ha=(370,250),head=385,hip=440,knee=700,foot=930,leg=(465,395,330)),pointe=1,back=[((500,450,215,300),(0,66,26,30))],glow=[(402,453,40,20),(597,453,40,20)]),
}
H=1280;K_=H/1000;n=sys.argv[1];c=C[n];im=np.asarray(Image.open(f"/root/gd/pics/k/{c['pic']}.png").convert('RGB').resize((H,H),Image.LANCZOS))
yy,xx=np.mgrid[:H,:H];cx=500*K_;f32=lambda a:a.astype(np.float32);sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1));dt=lambda b:cv2.distanceTransform(b.astype(np.uint8),cv2.DIST_L2,5);shut=lambda e,r:np.sqrt(np.clip(1-(1-np.clip(e/r,0,1))**2,0,1))
big=lambda b:(lambda l:l==np.argmax(np.r_[0,np.bincount(l.ravel())[1:]]))(N.label(b)[0]);poly=lambda q:cv2.fillPoly(np.zeros((H,H),np.uint8),[np.int32(np.array(q,float)*K_)],1)>0;mir=lambda q:[(1000-x,y) for x,y in q]
def area(q):return cv2.ellipse(np.zeros((H,H),np.uint8),(int(q[0]*K_),int(q[1]*K_)),(int(q[2]*K_),int(q[3]*K_)),0,0,360,1,-1)>0 if isinstance(q,tuple) else poly(q)
# the figure without its paper
bg=np.stack([cv2.GaussianBlur(f32(cv2.resize(np.median(np.r_[im[:14].reshape(-1,3),im[:,:14].reshape(-1,3),im[:,-14:].reshape(-1,3)],0)[None,None].astype(np.float32),(H,H))),(0,0),1)],0)[0];D=np.abs(cv2.GaussianBlur(im,(0,0),.8).astype(float)-bg).max(2);M=big(D>c.get('thr',30));l,k=N.label(~M);o=N.mean(D,l,range(k+1));sz=np.bincount(l.ravel());keep=(o>(7 if n!='dancer' else -1))|(sz<60);keep[0]=False;keep[l[0,0]]=False
if n=='dancer':keep&=sz<30000
M|=keep[l];t=c.get('thin',5);M=big(N.binary_opening(M,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(t,t))) if t else M)
def puff(m,s=2): # round where it is thin
    q=cv2.resize(m.astype(np.uint8),None,fx=1/s,fy=1/s,interpolation=cv2.INTER_AREA)>0;ix=-np.ones(q.shape,int);ix[q]=np.arange(q.sum());k=q.sum();r,co=np.where(q);A=[S.diags(np.full(k,4.))]
    for dy,dx in((0,1),(1,0),(0,-1),(-1,0)):
        j=ix[np.clip(r+dy,0,q.shape[0]-1),np.clip(co+dx,0,q.shape[1]-1)];o=j>=0;A.append(S.csr_matrix((-np.ones(o.sum()),(np.where(o)[0],j[o])),(k,k)))
    u=np.zeros(q.shape,np.float32);u[q]=np.sqrt(np.maximum(spsolve(sum(A).tocsc(),np.full(k,2.)),0));z=cv2.resize(u,(m.shape[1],m.shape[0]))*s*m;z*=c.get('fat',1);return z/(1+z/c.get('R',420))*shut(dt(m)-1,5)
out=[]
def tri(mask,step=11):
    P=[]
    for q in cv2.findContours(mask.astype(np.uint8),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)[0]:
        q=q[:,0].astype(float)
        if len(q)<12:continue
        a=cv2.approxPolyDP(q.astype(np.int32)[:,None],1.1,True)[:,0].astype(float)
        for p,b in zip(a,np.roll(a,-1,0)):
            k=max(1,int(np.hypot(*(b-p))//(step*.8)));P+=[p+(b-p)*i/k for i in range(k)]
    r=np.arange(0,H,step*.87);g=np.array([(x+(i%2)*step/2,y) for i,y in enumerate(r) for x in np.arange(0,H-step,step)]);d=dt(mask);g=g[d[g[:,1].astype(int),g[:,0].astype(int)]>step*.55];p=np.unique(np.vstack([np.array(P),g]),axis=0);t=Delaunay(p).simplices;fat=N.binary_dilation(mask,iterations=1);ok=np.ones(len(t),bool);v=p[t]
    for w in((1/3,1/3,1/3),(.5,.5,0),(0,.5,.5),(.5,0,.5),(.7,.15,.15),(.15,.7,.15),(.15,.15,.7)):q=np.einsum('i,tij->tj',np.array(w),v).round().astype(int);ok&=fat[q[:,1].clip(0,H-1),q[:,0].clip(0,H-1)]
    t=t[ok];v=p[t];a,b=v[:,1]-v[:,0],v[:,2]-v[:,0];w=a[:,0]*b[:,1]-a[:,1]*b[:,0]>0;t[w]=t[w][:,::-1];return p,t
def put(p,t,z,uv,back=False,part=0):out.append((np.c_[p[:,0]-cx,p[:,1],z],t[:,::-1] if back else t,uv,np.full(len(p),part)))
at=lambda a,p:N.map_coordinates(a,[p[:,1],p[:,0]],order=1,mode='nearest');fr=lambda p:np.c_[p[:,0]/(2*H),p[:,1]/H];bk=lambda p:np.c_[(p[:,0]+H)/(2*H),p[:,1]/H]
ank=c['J']['foot']*K_
def foot(p,z): # painted from above, so the toes hang down: laid flat and forward
    if 'pointe' in c:return p,z
    d=np.maximum(p[:,1]-ank,0);return np.c_[p[:,0],np.minimum(p[:,1],ank)+d*.5],z+d*1.0-sm(0,40,d)*14
B=M.copy();wing=None;hem=c.get('hem')
if 'wing' in c:wing=M&poly(c['wing']);wing=[big(wing),big(M&poly(mir(c['wing'])))];B=big(M&~wing[0]&~wing[1])
if 'tutu' in c:B=big((M&((yy<c['tutu'][0]*K_)|(yy>(c['tutu'][1]-20)*K_)|(np.abs(xx-cx)>250*K_)))|poly(c['waist']))
if hem: # the robe goes on under its hem, so that it stays as wide there
    sh=[poly(c['shin']),poly(mir(c['shin']))];rows=[np.where(B[int(y)])[0] for y in np.linspace((hem-60)*K_,(hem-6)*K_,12)];w=np.array([[r.min(),r.max()] for r in rows]);y=np.linspace((hem-60)*K_,(hem-6)*K_,12);E=B&(yy<hem*K_)
    a,b=[np.polyval(np.polyfit(y,w[:,i],1),yy) for i in(0,1)];ph=[poly(q) for q,_ in c.get('paint',[])];low=yy>(hem+60)*K_;B=big(N.binary_opening((B&~(low&(sh[0]|sh[1])))|(E),iterations=3));E|=(yy>=(hem-1)*K_)&(xx>a)&(xx<b)&(yy<(hem+260)*K_);z=puff(E|B)*np.where(yy>(hem-120)*K_,shut(dt(B),13),1)
else:z=puff(B)
for q,k in c.get('flat',[]):
    for e in(q,mir(q)):z=np.where(poly(e),z*k,z)
if 'flat' in c:z=cv2.GaussianBlur(f32(z),(0,0),4)*shut(dt(B),6)
if 'mask' in c:e=np.clip(1-((xx/K_-500)/200)**2-((yy/K_-455)/(270+0*yy))**2,0,1);z=np.minimum(z,9*K_)+0*e
zf=z.copy()
if 'mask' in c:zf+=95*K_*np.sqrt(e)*(z>0);z=np.minimum(z,6*K_)
for x,y,rx,ry,h in c.get('bump',[]):zf+=h*K_*np.exp(-(((xx/K_-x)/rx)**2+((yy/K_-y)/ry)**2))*(z>0)
for x,y,rx,ry in c.get('hood',[]):zf-=.75*z*np.clip(1.25*(1-((xx/K_-x)/rx)**2-((yy/K_-y)/ry)**2),0,1) # an empty hood is deep
p,t=tri(B);rim=at(dt(B),p)>4;zf_,zb_=at(zf,p)*rim,at(z,p)*rim
if not hem:q,zf_=foot(p,zf_);q2,zb_=foot(p,-zb_)
else:q=q2=p;zb_=-zb_
put(q,t,zf_,fr(p));put(q2,t,zb_,bk(p),True)
for i,w in enumerate(wing or []):
    p,t=tri(w,13);e=at(np.minimum(puff(w),14*K_)*shut(dt(w),5),p);b=-55*K_+(np.abs(p[:,0]-cx)-150*K_)*-.25;put(p,t,b+e*.5,fr(p),part=2);put(p,t,b-e*.5,bk(p),True,2)
if hem: # legs of its own
    j=c['J'];hx,hy=j['leg'][0]*K_,(j['hip']-10)*K_;V_=sh[0]&M;y0=c['shin'][0][1]*K_+26;row=np.where(V_[int(y0)])[0];l0,l1=row.min(),row.max();hw=(l1-l0)*.75;up=cv2.fillPoly(np.zeros((H,H),np.uint8),[np.int32([(hx-hw,hy),(hx+hw,hy),(l1,y0+4),(l0,y0+4)])],1)>0;L=big(V_&(yy>y0)|up);zl=puff(L);p,t=tri(L);e=at(zl,p);uv=p.copy();h=p[:,1]<y0+4;mid=np.interp(p[:,1],[hy,y0],[hx,(l0+l1)/2]);wd=np.interp(p[:,1],[hy,y0],[hw,(l1-l0)/2]);T_=60*K_;u=(y0+4-p[:,1])%(2*T_);ty=y0+4+np.minimum(u,2*T_-u);cen=np.array([np.where(V_[int(y)])[0].mean() for y in ty]);uv[h]=np.c_[cen+(p[:,0]-mid)/wd*(l1-l0)*.34,ty][h]
    for g in(1,-1):
        for b in(0,1):P2,z2=foot(p,-e if b else e);P2=P2.copy();P2[:,0]=cx+g*(P2[:,0]-cx);put(P2,t,z2,fr(uv),b^(g<0),1)
if 'tutu' in c: # two rings of thin glass blades
    rng=np.random.default_rng(5)
    for ring,(ra,rb,ya,yb,m_) in enumerate(((70,250,385,440,22),(66,215,372,392,20),(64,190,395,490,18))):
        for i in range(m_):
            a=2*np.pi*(i+.5*ring)/m_;L_=(rb-ra)*(.85+.25*rng.random());d=np.array([np.sin(a),0,np.cos(a)]);s=np.array([np.cos(a),0,-np.sin(a)]);dy=(yb-ya)*rng.uniform(.8,1.15);A=d*ra+[0,ya,0];w=26
            pt=[A-s*7,A+s*7,A+d*L_*.62+s*w+[0,dy*.62,0],A+d*L_+[0,dy,0],A+d*L_*.62-s*w+[0,dy*.62,0],A+d*L_*.55+[0,dy*.55-7,0]];P=np.array(pt)*K_;f=np.array([[0,1,5],[1,2,5],[2,3,5],[3,4,5],[4,0,5]]);u0=rng.choice([470,485,500,515]);uv=np.array([(x+u0,y+255) for x,y in((0,0),(10,0),(22,38),(8,80),(-10,38),(5,34))])*K_
            for bk_ in(0,1):out.append((P+[0,(1.5 if bk_ else 0),0],f[:,::-1] if bk_ else f,fr(uv),np.full(6,3)))
V=np.vstack([o[0] for o in out]);U=np.vstack([o[2] for o in out]);k=np.cumsum([0]+[len(o[0]) for o in out]);T=np.vstack([o[1]+k[i] for i,o in enumerate(out)]);part=np.concatenate([o[3] for o in out])
y0_,y1_=V[:,1].min(),V[:,1].max();SC=1/(y1_-y0_)
if c.get('eyes'):print('\t%s = ['%n+', '.join('Vector4(%.3f, %.3f, %.3f, %.3f)'%((x*K_-cx)*SC,.5-(y*K_-y0_)*SC,max(0,float(zf[int(y*K_),int(x*K_)])-(4 if 'hood' not in c else -30))*SC,r_*K_*SC) for x,y,r_ in c['eyes'])+'],')
V=np.c_[V[:,0]*SC,.5-(V[:,1]-y0_)*SC,V[:,2]*SC];Nn,_=normals(V,T);V=V.astype('<f4');Y=lambda y:.5-(y*K_-y0_)*SC;X=lambda x:abs(x*K_-cx)*SC;j=c['J']
J=dict({k:(X(j[k][0]),Y(j[k][1])) for k in('sh','el','ha')},head=Y(j['head']),hip=Y(j['hip']),leg=[X(x) for x in j['leg']],knee=Y(j['knee']),foot=Y(j['foot']),robe=1 if hem else 0,out=[[-Y(a[0]) for a in c['arm']],[a[1]*K_*SC for a in c['arm']],[a[2]*K_*SC for a in c['arm']]],part=part.tolist())
J.update(stiff=c.get('stiff',0),high=c.get('high',0));json.dump(J,open(f'/root/gd/foe0/{n}.json','w'));print(n,len(V),len(T),'high',round((y1_-y0_)/K_),'wide',round(np.ptp(V[:,0]),2),'deep',round(np.ptp(V[:,2]),2))
# the picture without paper and without the ink line round it; the back: no face, no opening
bleed=lambda a,m:a[tuple(N.distance_transform_edt(~m,return_distances=False,return_indices=True))]
front=bleed(im,N.binary_erosion(M,iterations=c.get('edge',4)));
if 'fix' in c:front=cv2.inpaint(front,cv2.dilate((c['fix'](*[front[...,i].astype(int) for i in(0,1,2)])&N.binary_dilation(M,iterations=20)).astype(np.uint8),np.ones((7,7),np.uint8)),7,cv2.INPAINT_TELEA)
q=f32(N.binary_erosion(B,iterations=c.get('edge',4)+4));q=q if q.sum()>9 else f32(B);soft=cv2.GaussianBlur(f32(front)*q[...,None],(0,0),sigmaX=9,sigmaY=22)/np.maximum(cv2.GaussianBlur(q,(0,0),sigmaX=9,sigmaY=22),1e-4)[...,None];w=(1-sm(5,17,dt(B)))*(cv2.GaussianBlur(q,(0,0),sigmaX=9,sigmaY=22)>.02) # the turn of the side has few points of the picture: one colour there, no stripes
w=np.where(B,w,1)[...,None];front=np.where(cv2.dilate(B.astype(np.uint8),np.ones((9,9)))[...,None]>0,front*(1-w)+soft*w,front).clip(0,255).astype(np.uint8)
def cloth(col):return np.clip(np.array(col)*(.78+.26*np.sin((xx-cx)*(.075-.028*yy/H)+.5*np.sin(yy/70.))*sm(.15,.5,yy/H)+.4*N.gaussian_filter(np.random.default_rng(3).standard_normal((H,H)),(7,1)))[...,None],0,255)
def over(a,src,q,d): # cloth from somewhere else, with a soft edge
    m=cv2.GaussianBlur(f32(area(q)),(0,0),5)[...,None];w=(d[2]-d[1])*K_ if len(d)==3 else 0;s=cloth(d[1:]) if len(d)==4 else src[np.clip(yy+int(d[0]*K_),0,H-1),(d[1]*K_+w-np.abs((xx-cx)%(2*w)-w)).astype(int).clip(0,H-1)] if w else src[np.clip(yy+int(d[1]*K_),0,H-1),np.clip(xx+int(d[0]*K_),0,H-1)];return (a*(1-m)+s*m).astype(np.uint8)
for q,d in c.get('paint',[]):front=over(front,front,q,d)
back=front.copy()
for q,d in c.get('back',[]):
    if d==(0,0):r=area(q).astype(np.uint8);back=cv2.inpaint(back,r,5,cv2.INPAINT_TELEA)
    else:back=over(back,front,q,d)
gl=np.zeros((H,H))
for q in c.get('glow',[]):gl=np.maximum(gl,area(q)*sm(.35 if n!='imp' else .8,.95,front.max(2)/255.))
gl=cv2.GaussianBlur(f32(gl),(0,0),1.4);rgba=np.hstack([np.dstack([front,255*(1-.9*gl)]),np.dstack([back,np.full((H,H),255.)])]).astype(np.uint8);Image.fromarray(rgba).resize((2048,1024),Image.LANCZOS).save(f'/root/gd/game/foe/m-{n}.webp',quality=92,exact=True)
b=b'';Vw=[];Ac=[]
for a,ty,ct in((V,'VEC3',5126),(Nn.astype('<f4'),'VEC3',5126),(U.astype('<f4'),'VEC2',5126),(T.astype('<u4').reshape(-1,1),'SCALAR',5125)):Vw.append(dict(buffer=0,byteOffset=len(b),byteLength=a.nbytes));b+=a.tobytes();Ac.append(dict(bufferView=len(Vw)-1,componentType=ct,count=len(a),type=ty))
G=json.dumps(dict(asset=dict(version='2.0'),meshes=[dict(primitives=[dict(attributes=dict(POSITION=0,NORMAL=1,TEXCOORD_0=2),indices=3)])],accessors=Ac,bufferViews=Vw,buffers=[dict(byteLength=len(b))])).encode();G+=b' '*(-len(G)%4)
open(f'/root/gd/foe0/{n}.glb','wb').write(struct.pack('<III',0x46546C67,2,28+len(G)+len(b))+struct.pack('<II',len(G),0x4E4F534A)+G+struct.pack('<II',len(b),0x4E4942)+b)
if len(sys.argv)>2:
    from rast import show
    v=[show(V,U,T,Image.fromarray((rgba[...,:3]*.8).astype(np.uint8)),t,520,Nn) for t in(0,.8,1.57,3.14)];o=Image.new('RGB',(sum(i.width for i in v),520));x=0
    for i in v:o.paste(i,(x,0));x+=i.width
    o.save(sys.argv[2],quality=88)
