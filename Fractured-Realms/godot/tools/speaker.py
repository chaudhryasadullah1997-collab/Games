# most blows were nearly all bass, and a phone's speaker plays no bass. This adds the overtones of that bass, which the ear hears as the same deep blow
import wave,glob,os,numpy as np
from scipy.signal import butter,sosfilt
G='/root/gd/game/snd/'; B='/tmp/f/snd-bak/' # always from the untouched files
for p in sorted(glob.glob(B+'*.wav')):
    n=os.path.basename(p)
    if n[:-5] in('boom','whoof'): continue
    w=wave.open(p); P=w.getparams()
    if P.sampwidth!=2: print('skip',n); continue
    x=np.frombuffer(w.readframes(-1),'<i2').astype(float).reshape(-1,P.nchannels)/32768; pk=abs(x).max() or 1
    def share(y): S=np.abs(np.fft.rfft(y.mean(1)))**2; f=np.fft.rfftfreq(len(y),1/P.framerate); return S[(f>300)&(f<6000)].sum()/S.sum()
    s=share(x)
    if s>.25: continue
    d=np.tanh(x/pk*5)+.5*np.abs(np.tanh(x/pk*3)); d=sosfilt(butter(2,[300,4500],'band',fs=P.framerate,output='sos'),d,axis=0); d/=abs(d).max() or 1; g=0; y=x
    while share(y)<.38 and g<1.2: g+=.05; y=x*.9+d*pk*g
    y=y/max(1e-6,abs(y).max())*min(.92,pk*1.1); o=wave.open(G+n,'wb'); o.setparams(P); o.writeframes((y*32767).astype('<i2').tobytes()); o.close(); print(n[:-4],round(s,2),'->',round(share(y),2),'g',round(g,2),end='; ')
