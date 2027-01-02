"""Voice, one low bed, a few effects tied to picture cues (all from the approved build's licensed audio), mux and measured QA.
mix.py ASSETS BUILT FILM_DIR"""
import sys,json,re,pathlib,subprocess,wave,hashlib
import numpy as np
D=pathlib.Path(__file__).parent;A=pathlib.Path(sys.argv[1])/'aud';C=json.load(open(pathlib.Path(sys.argv[2])/'config.json'));F=pathlib.Path(sys.argv[3])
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
m=load(A/'music_Dark_Fog.mp3');j=np.argmax(np.abs(m).max(1)>.08*np.abs(m).max());put(bed,fade(m[j:j+N],.3,.5),0,rms=-31)
put(fx,sfx('projector',2.6,2),0,rms=-36)
put(fx,sfx('thump'),.02,peak=-12)
put(fx,sfx('swoosh',.8),L[1]-.15,peak=-19)
put(fx,sfx('crowdsteps',2.0,1),L[1]+.4,rms=-34)
put(fx,sfx('thump'),L[1]+1.0,peak=-11)
put(fx,sfx('paperflutter',1.2,.3),L[2],rms=-33)
for a in (L[3],L[7]): put(fx,sfx('marker',.6),a+.5,peak=-19)
put(fx,sfx('swish',.5),L[4]-.05,peak=-16)
put(fx,sfx('stamp',.8),L[5]+.1,peak=-11)
put(fx,sfx('stamp',.8),L[6]+.2,peak=-14)
put(fx,sfx('swoosh',.8),L[8],peak=-20)
put(fx,sfx('stamp',.8),L[9]+.3,peak=-9)
for a in (L[10],L[12],L[12]+.8): put(fx,sfx('swish',.5),a-.05,peak=-16)
put(fx,fade(load(A/'projector.mp3',ss=2,t=.9),.5,.02),DUR-.9,rms=-37)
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
I,_=lufs(F/'mix.wav');out=F/'tlc.mp4'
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
