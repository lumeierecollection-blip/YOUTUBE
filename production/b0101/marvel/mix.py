"""Voice, one low bed, a few effects tied to picture cues (all the approved build's "Dark Times" bed and synthesised effects), mux and measured QA.
mix.py ASSETS BUILT FILM_DIR"""
import sys,json,re,pathlib,subprocess,wave,hashlib
import numpy as np
D=pathlib.Path(__file__).parent;A=pathlib.Path(sys.argv[1])/'audio';C=json.load(open(pathlib.Path(sys.argv[2])/'config.json'));F=pathlib.Path(sys.argv[3])
SR=48000;DUR=C['dur'];N=int(SR*DUR);L=C['lines'];db=lambda x:10**(x/20)
def load(p,ss=0,t=None):
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',str(p),'-ac','2','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.check_output(c),np.float32).reshape(-1,2).copy()
def fade(x,i=.01,o=.08):
    n=len(x);a=min(int(i*SR),n);b=min(int(o*SR),n)
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def put(bus,x,t,peak=None,rms=None):
    if peak is not None: x=x*(db(peak)/max(np.abs(x).max(),1e-6))
    if rms is not None: x=x*(db(rms)/max(np.sqrt((x**2).mean()),1e-6))
    i=max(0,int(t*SR));x=x[:max(0,N-i)];bus[i:i+len(x)]+=x
def sfx(n,t=1.0,ss=0): return fade(load(A/(n+'.mp3'),ss)[:int(t*SR)])
voice=np.zeros((N,2),np.float32);put(voice,load(D/'voice.mp3',ss=C['offset']),0)
bed=np.zeros((N,2),np.float32);fx=np.zeros((N,2),np.float32)
mu=load(A/'music-Dark_Times.mp3');j=np.argmax(np.abs(mu).max(1)>.08*np.abs(mu).max());put(bed,fade(mu[j:j+N],.2,.5),0,rms=-31)
def synth(kind,d):
    n=int(d*SR);t=np.arange(n)/SR;r=np.random.default_rng(54)
    if kind=='sub': x=np.sin(2*np.pi*np.cumsum(70*np.exp(-t*2.2)+30)/SR)*np.exp(-t*3)
    elif kind=='thud': x=np.sin(2*np.pi*np.cumsum(140*np.exp(-t*12)+45)/SR)*np.exp(-t*10)
    else:
        z=r.standard_normal(n);y=np.zeros(n);s=0.
        for i in range(n): s+=(.01+.18*np.sin(np.pi*i/n)**2)*(z[i]-s);y[i]=s
        x=y*np.sin(np.pi*np.arange(n)/n)**2
    return np.stack([x,x],1).astype(np.float32)
put(fx,synth('sub',1.2),0,peak=-11)
for i in (1,3,4,6,7,8,9,10,11,12,14,16,18): put(fx,synth('air',.5),L[i]-.28,peak=-20)
for a in (L[8]+.5,L[10]+.3,L[16]+.6): put(fx,synth('thud',.4),a+.1,peak=-14)
put(fx,synth('sub',1.6),L[15]+1.1,peak=-8);put(fx,synth('thud',.5),L[15]+1.5,peak=-9)
hop=480;e=np.sqrt(np.array([(voice[i:i+hop]**2).mean() for i in range(0,N,hop)]));act=(e>db(-42)).astype(float);g=np.zeros_like(act);s=0.
for i,v in enumerate(act): s+=(v-s)*(.35 if v>s else .04);g[i]=s
g=np.interp(np.arange(N),np.arange(len(g))*hop,g)[:,None]
voice*=db(-19)/np.sqrt((voice[np.abs(voice).max(1)>.02]**2).mean());bed*=db(-8)**g;fx*=db(-3)**g
mix=voice+bed+fx;mix=mix/max(1,np.abs(mix).max()/.98)
with wave.open(str(F/'mix.wav'),'wb') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes())
def ff(*a): return subprocess.run(['ffmpeg','-hide_banner','-y',*a],capture_output=True,text=True,check=True).stderr
def lufs(p):
    s=ff('-i',str(p),'-af','ebur128=peak=true','-f','null','-');s=s[s.rindex('Summary'):]
    return float(re.search(r'I:\s+(-?[\d.]+)',s)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',s)[1])
I,_=lufs(F/'mix.wav');out=F/'mvl.mp4'
ff('-i',str(F/'video.mp4'),'-i',str(F/'mix.wav'),'-map','0:v','-map','1:a','-c:v','copy','-af',f'volume={-16-I}dB,alimiter=limit=0.79:attack=3:release=60:level=false,aresample=48000','-c:a','aac','-b:a','192k','-t',str(DUR),'-movflags','+faststart',str(out))
I2,TP=lufs(out)
det=ff('-i',str(out),'-vf','blackdetect=d=0.2:pix_th=0.08,freezedetect=n=-55dB:d=0.7','-af','silencedetect=n=-45dB:d=0.8','-f','null','-')
from faster_whisper import WhisperModel
hyp=' '.join(s.text for s in WhisperModel('small.en',device='cpu',compute_type='int8').transcribe(str(out),language='en',beam_size=5)[0])
json.dump(dict(duration=DUR,lufs=I2,true_peak_dbtp=TP,black=re.findall(r'black_start:[\d.]+ black_end:[\d.]+',det),freeze=re.findall(r'freeze_(?:start|end): [\d.]+',det),
  silence=re.findall(r'silence_(?:start|end): -?[\d.]+',det),asr=hyp,audio_listening='UNVERIFIED'),open(F/'measured.json','w'),indent=1)
print(open(F/'measured.json').read())
ff('-i',str(out),'-vf','fps=1,scale=216:384,tile=8x6:padding=4:color=white','-frames:v','1','-q:v','3',str(F/'contact.jpg'))
(F/'mix.wav').unlink();(F/'video.mp4').unlink()
