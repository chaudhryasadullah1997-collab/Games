# k.json (KayKit) + u.json (UAL) -> js/clips.js : 15 rotations and the hip place for every 1/30 s
import json,base64,numpy as np
k=json.load(open('/tmp/f/k.json'));u=json.load(open('/tmp/f/u.json'))
KK=['1H_Melee_Attack_Chop','1H_Melee_Attack_Slice_Diagonal','1H_Melee_Attack_Slice_Horizontal','1H_Melee_Attack_Stab','2H_Melee_Attack_Chop','2H_Melee_Attack_Slice','2H_Melee_Attack_Spin','2H_Melee_Attack_Spinning','2H_Melee_Attack_Stab','2H_Melee_Idle','Block','Cheer','Death_A','Dodge_Forward','Dodge_Backward','Dodge_Left','Dodge_Right','Dualwield_Melee_Attack_Chop','Dualwield_Melee_Attack_Slice','Dualwield_Melee_Attack_Stab','Hit_A','Hit_B','Idle','Jump_Idle','PickUp','Spellcast_Raise','Spellcast_Shoot','Throw','Walking_Backwards']
S=lambda n:n.replace('_Melee_Attack','').replace('_Loop','').replace('_Melee','')
out,idx,o=[],{},0
for src,names in((k,KK),(u,['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sprint_Loop','Crouch_Fwd_Loop'])):
    for n in names:
        c=src['out'][n];f=np.array(c['f'])[:,:63];nm=S(n)
        if src is u:nm='u'+nm
        # neighbouring rotations must be on the same side
        for q in range(15):
            for i in range(1,len(f)):
                if (f[i,q*4:q*4+4]*f[i-1,q*4:q*4+4]).sum()<0:f[i,q*4:q*4+4]*=-1
        idx[nm]=[o,len(f)];o+=len(f);out.append(f)
a=np.concatenate(out);a[:,60:]=np.clip(a[:,60:],-3.9,3.9)/4
b=(np.clip(a,-1,1)*32767).round().astype('<i2').tobytes()
R={'k':k['rest'],'u':u['rest']}
open('/home/user/game/js/clips.js','w').write("'use strict';\n// Movement recorded by animators, free for any use (CC0): KayKit by Kay Lousberg, Universal Animation Library (names with u) by Quaternius.\n// Per 1/30 s: how far 15 bones have turned from the T pose, and where the hips are. [first frame, frames]\nconst CLIP="+json.dumps(idx,separators=(',',':'))+";\nconst CLIPD=(b=>new Int16Array(Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer))('"+base64.b64encode(b).decode()+"');\n")
print(o,len(b),idx)
# speed of the standing foot in the runs, hips-to-ankle lengths a second
import math
def rot(q,v):
    x,y,z,w=q;t=2*np.cross([x,y,z],v);return v+w*t+np.cross([x,y,z],t)
for n in['Walk_Loop','Jog_Fwd_Loop','Sprint_Loop']:
    f=np.array(u['out'][n]['f']);z=[]
    for r in f:
        d=[]
        for a_,b_ in((9,10),(12,13)):d.append(rot(r[a_*4:a_*4+4],np.array([0,-.5,0]))+rot(r[b_*4:b_*4+4],np.array([0,-.5,0])))
        z.append(d)
    z=np.array(z);v=[]
    for i in range(1,len(z)):
        s=0 if z[i,0,1]<z[i,1,1] else 1;v.append(-(z[i,s,2]-z[i-1,s,2])*30)
    print(n,u['out'][n]['d'],np.round(np.median(v),2),np.round(v,1))
