# swings.py: takes the blows out of Quaternius' Universal Animation Library 1 and 2 (CC0) and writes them body-free to game/hero/swings.json.
# per picture (30 a second): turn of hips, chest and head, where the hips are, both hands from their shoulders in arm lengths, the elbows, where each fist points and which way its knuckles look, the legs
import json,struct,sys
import numpy as np
SRC='/root/gd/ual/%s.glb'; OUT='/root/gd/game/hero/swings.json'
CLIPS={'UAL1':['A_TPose','Sword_Attack','Punch_Jab','Punch_Cross','Spell_Simple_Shoot','Spell_Double_Shoot_Loop','Kick','Sword_Idle','Hit_Chest','Pistol_Shoot'],
 'UAL2':['Melee_Hook','Melee_Hook_Rec','Melee_Uppercut','Melee_Combo','OverhandThrow','Shield_Dash','Shield_OneShot','Sword_Dash','Sword_GroundPound','Sword_Heavy_A','Sword_Heavy_A_Rec','Sword_Heavy_B','Sword_Heavy_B_Rec','Sword_Heavy_C','Sword_Heavy_C_Rec','Sword_Heavy_D',
 'Sword_Light_A','Sword_Light_A_Rec','Sword_Light_B','Sword_Light_B_Rec','Sword_Light_C','Sword_Light_C_Rec','Sword_Light_D','Sword_Regular_A','Sword_Regular_A_Rec','Sword_Regular_B','Sword_Regular_B_Rec','Sword_Regular_C','Sword_UpperCut','Sword_Aerial_A','Sword_Aerial_B','TreeChopping_Loop','Zombie_Scratch','Zombie_Bite','Zombie_Idle_Loop','Zombie_Walk_Fwd_Loop','Zombie_Run_Fwd_Loop']}
def mat(q):
    x,y,z,w=q/np.linalg.norm(q); return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def quat(m):
    K=np.array([[m[0,0]-m[1,1]-m[2,2],0,0,0],[m[0,1]+m[1,0],m[1,1]-m[0,0]-m[2,2],0,0],[m[0,2]+m[2,0],m[1,2]+m[2,1],m[2,2]-m[0,0]-m[1,1],0],[m[2,1]-m[1,2],m[0,2]-m[2,0],m[1,0]-m[0,1],m[0,0]+m[1,1]+m[2,2]]])/3
    v=np.linalg.eigh(K)[1][:,-1]; return v if v[3]>=0 else -v
class Glb:
    def __init__(s,f):
        d=open(f,'rb').read(); n=struct.unpack('<I',d[12:16])[0]; s.j=json.loads(d[20:20+n]); s.b=d[28+n:]; N=s.j['nodes']; s.at={x['name']:i for i,x in enumerate(N)}; s.up={c:i for i,x in enumerate(N) for c in x.get('children',[])}; s.an={a['name']:a for a in s.j['animations']}
    def arr(s,i):
        a=s.j['accessors'][i]; v=s.j['bufferViews'][a['bufferView']]; c={'SCALAR':1,'VEC3':3,'VEC4':4}[a['type']]; o=v.get('byteOffset',0)+a.get('byteOffset',0); assert a['componentType']==5126 and v.get('byteStride',c*4)==c*4
        return np.frombuffer(s.b,'<f4',a['count']*c,o).reshape(-1,c).astype(float)
    def pose(s,name,fps=30):
        a=s.an[name]; tr={}; end=0
        for c in a['channels']:
            S=a['samplers'][c['sampler']]; t=s.arr(S['input'])[:,0]; v=s.arr(S['output']); v=v if S.get('interpolation')!='CUBICSPLINE' else v[1::3]; tr[c['target']['node'],c['target']['path']]=(t,v); end=max(end,t[-1])
        for f in range(int(round(end*fps))+1):
            T=f/fps; done={}
            def w(i):
                if i in done: return done[i]
                n=s.j['nodes'][i]; p=np.array(n.get('translation',[0,0,0]),float); q=np.array(n.get('rotation',[0,0,0,1]),float)
                if (i,'translation') in tr: t,v=tr[i,'translation']; p=np.array([np.interp(T,t,v[:,k]) for k in range(3)])
                if (i,'rotation') in tr:
                    t,v=tr[i,'rotation']; k=int(np.clip(np.searchsorted(t,T)-1,0,max(0,len(t)-2))); u=np.clip((T-t[k])/max(1e-6,t[min(k+1,len(t)-1)]-t[k]),0,1); A,B=v[k],v[min(k+1,len(t)-1)]; q=A*(1-u)+(B if A@B>=0 else -B)*u
                M=np.eye(4); M[:3,:3]=mat(q); M[:3,3]=p; done[i]=M if i not in s.up else w(s.up[i])@M; return done[i]
            yield lambda n:w(s.at[n])
R=lambda v,k=3:[round(float(x),k) for x in v]
out={}; g={k:Glb(SRC%k) for k in CLIPS}
P0=next(g['UAL1'].pose('A_TPose')); names=['pelvis','spine_02','Head']+[b+s for s in ('_l','_r') for b in ('thigh','calf','foot')]; Z={n:P0(n)[:3,:3] for n in names}; hip0=P0('pelvis')[:3,3]; LEG=hip0[1]-P0('foot_l')[1,3]
print('T pose: hips',R(hip0),'hand',R(P0('hand_r')[:3,3]),'toe',R(P0('ball_r')[:3,3]-P0('foot_r')[:3,3]))
for k,L in CLIPS.items():
    for c in L[k=='UAL1' and 1 or 0:] if k=='UAL1' else L:
        F=[]; tip=[]
        for w in g[k].pose(c):
            o=[]
            for n in ('pelvis','spine_02','Head'): o+=R(quat(w(n)[:3,:3]@Z[n].T))
            o+=R((w('pelvis')[:3,3]-hip0)/LEG)
            for s in ('_l','_r'):
                S,E,H=(w(n+s)[:3,3] for n in ('upperarm','lowerarm','hand')); arm=np.linalg.norm(E-S)+np.linalg.norm(H-E); d=w('index_01'+s)[:3,3]-w('pinky_01'+s)[:3,3]; d/=np.linalg.norm(d); e=w('middle_01'+s)[:3,3]-H; e-=d*(e@d); e/=np.linalg.norm(e); o+=R((H-S)/arm)+R((E-S)/arm)+R(d)+R(e)
                if s=='_r': tip.append(H+d*.9)
            for s in ('_l','_r'):
                for n in ('thigh','calf','foot'): o+=R(quat(w(n+s)[:3,:3]@Z[n+s].T))
            F.append(o)
        v=np.linalg.norm(np.diff(np.array(tip),axis=0),axis=1)*30; out[c]=F; print('%-24s %.2f s  fastest %.2f s  %s'%(c,(len(F)-1)/30,(v.argmax()+.5)/30,' '.join('%d'%x for x in v)))
json.dump(out,open(OUT,'w'),separators=(',',':')); import os; print(os.path.getsize(OUT))
