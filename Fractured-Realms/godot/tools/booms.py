# the body of a fire shot: "boom" (it bursts) and "whoof" (it leaves the staff). Pure arithmetic, no samples
import numpy as np, wave
from scipy.signal import butter, sosfilt
R=44100
def save(n,x):
    x=np.tanh(x*1.6); x=x/np.abs(x).max()*.89; x[-600:]*=np.linspace(1,0,600); w=wave.open(f'/root/gd/game/snd/{n}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
def noise(rng,n,lo,hi): return sosfilt(butter(2,[lo,hi],'band',fs=R,output='sos'),rng.standard_normal(n))
for k in range(3):
    rng=np.random.default_rng(k+3); n=int(R*1.05); t=np.arange(n)/R; f=48+(150+14*k)*np.exp(-t*17); body=np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*6.5)
    crack=noise(rng,n,900,6500)*np.exp(-t*55)*.9; roar=noise(rng,n,160,1500)*np.exp(-t*5.2)*(1-np.exp(-t*90))*2.1; hiss=noise(rng,n,1400,5200)*np.exp(-t*4.4)*.13*(1-np.exp(-t*30))
    pops=np.zeros(n)
    for at in rng.uniform(.12,.8,16): i=int(at*R); m=min(n-i,500); pops[i:i+m]+=rng.standard_normal(m)*np.exp(-np.arange(m)/60)*rng.uniform(.05,.22)*(1-at)
    save(f'boom{k}',body*.7+crack*1.5+roar+hiss+sosfilt(butter(2,900,'high',fs=R,output='sos'),pops))
    n=int(R*.42); t=np.arange(n)/R; env=(1-np.exp(-t*85))*np.exp(-t*9.5); a=noise(rng,n,220,1500)*env; b=noise(rng,n,1500,5500)*env*np.exp(-t*8)*.5; f=95+(190+20*k)*np.exp(-t*26); save(f'whoof{k}',a*1.3+b+np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*17)*.75)
