# read and write the packed models in js/m
import re,json,base64,numpy as np
D='/home/user/game/js/m/'
def read(n,root=D):
    s=open(root+n+'.js').read();a=s.index("={...")+5;b=s.index("},d:'")+1;h=json.loads(s[a:b]);raw=base64.b64decode(s[s.index("d:'")+3:s.rindex("'")]);o=0;N,T=h['n'],h['t']
    def t(d,k):
        nonlocal o;v=np.frombuffer(raw,d,N*k,o).reshape(N,k).copy();o+=v.nbytes;return v
    m={'h':h,'nor':t('i1',4)}
    if h.get('j'):m['si']=t('u1',4);m['sw']=t('u1',4)
    m['uv']=t('<u2',2);m['pos']=t('<i2',3)/6e4;m['ix']=np.frombuffer(raw,'<u2',T*3,o).reshape(T,3).astype(int);return m
def write(n,m):
    h=m['h'];h['n']=len(m['pos']);h['t']=len(m['ix']);b=m['nor'].astype('i1').tobytes()
    if h.get('j'):b+=m['si'].astype('u1').tobytes()+m['sw'].astype('u1').tobytes()
    b+=m['uv'].astype('<u2').tobytes()+np.clip(np.round(m['pos']*6e4),-32767,32767).astype('<i2').tobytes()+m['ix'].astype('<u2').tobytes()
    open(D+n+'.js','w').write('MDL['+json.dumps(n)+']={...'+json.dumps(h)+",d:'"+base64.b64encode(b).decode()+"'};\n")
