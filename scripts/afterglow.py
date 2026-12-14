"""Render Afterglow. Requires numpy and ffmpeg. Run from the portfolio root."""
import subprocess
import numpy as np
rate=44100
beat=60/112
n=round(64*beat*rate)
x=np.zeros((n,2))
rng=np.random.default_rng(723)
def add(start,y,pan=0):
    ids=(round(start*beat*rate)+np.arange(len(y)))%n
    x[ids]+=y[:,None]*np.sqrt([1-pan,1+pan])
def note(start,key,dur,gain,pan=0,kind='pluck'):
    t=np.arange(round(rate*dur*beat))/rate
    w=2*np.pi*440*2**((key-69)/12)*t
    env=np.minimum(1,t/(.065 if kind=='pad' else .008))*np.minimum(1,(t[-1]-t)/.08)
    y=np.sin(w)+.32*np.sin(2*w)+.12*np.sin(3*w)
    if kind=='pad': y=(.57*y+.43*np.sin(w*1.005))*(1-.31*np.exp(-8*(t%beat)))
    if kind=='pluck': y=(y+.24*np.sin(4.01*w))*np.exp(-4*t)
    add(start,gain*y*env,pan)
for bar in range(16):
    b=4*bar
    root,chord=[(38,[54,57,61,64]),(33,[52,56,59,61]),(40,[56,59,62,66]),(37,[52,56,59,64])][bar%4]
    for j,k in enumerate(chord):
        note(b+.028*j,k,4,.048,(j-1.5)*.38,'pad')
    for j in [0,1.5,2.5,3.5]:
        note(b+j,root if j<3 else root+12,1.2 if j==0 else .46,.151,0,'bass')
    for j,k in enumerate([0,2,3,1,2,3,2,1]):
        if (bar+j)%6==1: continue
        start=b+.5*j
        key=chord[k]+(12 if j%3 or bar<8 else 24)
        note(start,key,1.28,.074,.4*(-1)**j)
        note(start+.75,key,1.28,.021,-.6*(-1)**j)
    for j in range(4):
        t=np.arange(round(.36*rate))/rate
        if bar<15 or j<2:
            add(b+j,.38*np.sin(2*np.pi*(51*t+2.2*(1-np.exp(-43*t))))*np.exp(-13*t))
        noise=np.diff(rng.normal(size=len(t)+1))
        add(b+j+.5,.023*noise*np.exp(-36*t),.35)
        if j%2: add(b+j,.037*noise*np.exp(-19*t),-.18)
audio=np.tanh(x*1.6).astype('<f4')
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ac','2','-ar',str(rate),'-i','-','-b:a','160k','public/audio/afterglow.mp3'],input=audio.tobytes(),check=True)
