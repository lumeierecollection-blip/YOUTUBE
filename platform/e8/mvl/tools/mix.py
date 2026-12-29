"""Voice + music + cue-timed effects. Usage: mix.py DIR(with voice.wav, words.json, info.json, audio/) sfx.json OUT.wav
Levels are measured per stem; the final loudness pass is done by finish.sh."""
import json,sys,subprocess,numpy as np,soundfile as sf,os
D,CF,OUT=sys.argv[1:4]; SR=48000
C=json.load(open(CF)); I=json.load(open(D+"/info.json")); N=int(round(I["NF"]/30*SR)); cue=I["CUES"]; cue["END"]=I["DUR"]
def load(f,ch=2):
    r=subprocess.run(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac",str(ch),"-ar",str(SR),"-"],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32).reshape(-1,ch).copy()
rms=lambda x:np.sqrt(np.mean(x**2)+1e-12)
v=load(D+"/voice.wav",1); v=np.vstack([v,np.zeros((max(0,N-len(v)),1),np.float32)])[:N]
a=np.abs(v[:,0]); act=a>np.percentile(a,60); v*=10**(-20/20)/rms(v[act]); vo=np.repeat(v,2,1)
# side chain envelope from the voice
w=int(.03*SR); env=np.sqrt(np.convolve(v[:,0]**2,np.ones(w)/w,"same")); duck=np.clip(env/.05,0,1)
k=int(.18*SR); duck=np.convolve(duck,np.ones(k)/k,"same")
m=C["music"]; mu=load(f"{D}/audio/{m['file']}"); s=int(m["start"]*SR); mu=mu[s:s+N]; mu=np.vstack([mu,np.zeros((N-len(mu),2),np.float32)])
mu*=10**(m["db"]/20)/rms(mu); auto=np.interp(np.arange(N)/SR,*zip(*[(eval(str(t),{},cue),10**(g/20)) for t,g in m["auto"]]))
mu*=(auto*(1-.45*duck))[:,None]
fx=np.zeros((N,2),np.float32); log=[]
def tone(kind,d):
    t=np.arange(int(d*SR))/SR; rng=np.random.default_rng(3)
    if kind=="sub": y=np.sin(2*np.pi*(38*t+34*(1-np.exp(-t*9))/9*1.0))*np.exp(-t*3.2)
    elif kind=="thud": y=np.sin(2*np.pi*(62*t+60*(1-np.exp(-t*30))/30))*np.exp(-t*14)+.25*np.convolve(rng.standard_normal(len(t)),np.ones(40)/40,"same")*np.exp(-t*40)*4
    elif kind=="air":  # soft pass-by: band-limited noise with a moving centre
        n=rng.standard_normal(len(t)); F=np.fft.rfft(n); f=np.fft.rfftfreq(len(n),1/SR); y=np.fft.irfft(F*np.exp(-((np.log2(f+1)-9.0)/1.1)**2),len(n)); y*=np.sin(np.pi*t/d)**2; y/=np.abs(y).max()
    elif kind=="hum": y=(np.sin(2*np.pi*(55*t+ (190/(2*d))*t**2))+.4*np.sin(2*np.pi*(110*t+(380/(2*d))*t**2))+.2*np.sin(2*np.pi*(221*t+(700/(2*d))*t**2)))*np.linspace(.1,1,len(t))**1.6
    elif kind=="tick": y=np.sin(2*np.pi*1900*t)*np.exp(-t*160)+.5*np.sin(2*np.pi*700*t)*np.exp(-t*90)
    elif kind=="snap": y=np.sin(2*np.pi*(240*t+90*(1-np.exp(-t*25))/25))*np.exp(-t*22)+.6*rng.standard_normal(len(t))*np.exp(-t*220)
    return np.repeat((y/np.abs(y).max()).astype(np.float32)[:,None],2,1)
for e in C["fx"]:
    t=eval(str(e["t"]),{},cue); x=tone(e["synth"],e.get("d",1)) if "synth" in e else load(f"{D}/audio/{e['file']}")
    if "from" in e: x=x[int(e["from"]*SR):]
    if "d" in e: x=x[:int(e["d"]*SR)]
    if "rate" in e: idx=np.arange(0,len(x)-1,e["rate"]); x=np.stack([np.interp(idx,np.arange(len(x)),x[:,c]) for c in(0,1)],1).astype(np.float32)
    x=x/(np.abs(x).max()+1e-9); fo=min(len(x),int(e.get("fade",.06)*SR)); x[-fo:]*=np.linspace(1,0,fo)[:,None]; fi=min(len(x),int(.003*SR)); x[:fi]*=np.linspace(0,1,fi)[:,None]
    x=x*10**(e["db"]/20); p=e.get("pan",0); x[:,0]*=min(1,1-p); x[:,1]*=min(1,1+p)
    i=int(t*SR); j=0
    if i<0: j=-i;i=0
    n=min(len(x)-j,N-i); 
    if n>0: fx[i:i+n]+=x[j:j+n]
    log.append(dict(t=round(float(t),3),what=e.get("synth") or e["file"],why=e["why"],db=e["db"]))
if len(sys.argv)>4: 
    for n,y in(("voice",vo),("music",mu),("fx",fx)): sf.write(f"{sys.argv[4]}/{n}.wav",y,SR)
mix=vo+mu+fx; sf.write(OUT,mix,SR,subtype="FLOAT")
db=lambda x:round(float(20*np.log10(rms(x))),1)
json.dump(dict(voice_db=db(vo[act]),music_under_voice_db=db(mu[act]),fx_db=db(fx),cues=log),open(OUT+".json","w"),indent=1); print(open(OUT+".json").read()[:400])
