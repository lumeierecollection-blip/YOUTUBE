"""Sound mix, mux and measured QA on the runner. mix.py ASSETS FILM_DIR
One licensed cinematic bed under the voice, one impact (the car lobby wins), everything else small and tied to a picture cue."""
import sys,json,re,pathlib,subprocess,wave,hashlib
import numpy as np
D=pathlib.Path(__file__).parent;A=pathlib.Path(sys.argv[1])/'aud';F=pathlib.Path(sys.argv[2]);SR=48000;DUR=28.0;N=int(SR*DUR)
W=json.load(open(D/'engine'/'captions.json'))['words']
def at(k): return [w['start'] for w in W if re.sub('[^a-z-]','',w['text'].lower())==k][0]
def load(p,ss=0,t=None):
    c=['ffmpeg','-v','error','-ss',str(ss)]+(['-t',str(t)] if t else [])+['-i',str(p),'-ac','2','-ar',str(SR),'-f','f32le','-']
    return np.frombuffer(subprocess.check_output(c),np.float32).reshape(-1,2).copy()
def db(x): return 10**(x/20)
def fade(x,i=.01,o=.05):
    n=len(x);a=min(int(i*SR),n);b=min(int(o*SR),n)
    if a:x[:a]*=np.linspace(0,1,a)[:,None]
    if b:x[-b:]*=np.linspace(1,0,b)[:,None]
    return x
def put(bus,x,t,peak=None,rms=None):
    if peak is not None: x=x*(db(peak)/max(np.abs(x).max(),1e-6))
    if rms is not None: x=x*(db(rms)/max(np.sqrt((x**2).mean()),1e-6))
    i=int(t*SR)
    if i<0: x=x[-i:];i=0
    x=x[:max(0,N-i)];bus[i:i+len(x)]+=x
def trim(x,th=.03):
    m=np.abs(x).max(1);j=np.argmax(m>th*m.max());return x[max(0,j-200):]
def sfx(n,ss=0,t=1.0,i=.005,o=.08): return fade(trim(load(A/(n+'.mp3'),ss))[:int(t*SR)],i,o)
rng=np.random.default_rng(1906)
def st(m): return np.stack([m,m],1).astype(np.float32)
def thump(f0=110,f1=42,d=.45,noise=.25):
    t=np.arange(int(d*SR))/SR;f=f1+(f0-f1)*np.exp(-t*28);x=np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*9)
    x+=noise*rng.standard_normal(len(t))*np.exp(-t*90);return fade(st(x),.001,.05)
def tick(f=2600,d=.03):
    t=np.arange(int(d*SR))/SR;return st(np.sin(2*np.pi*f*t)*np.exp(-t*220)+.4*rng.standard_normal(len(t))*np.exp(-t*400))
def whoosh(d=.55,up=True):
    n=int(d*SR);x=rng.standard_normal(n);y=np.zeros(n);s=0.
    for i in range(n):
        k=i/n;a=.01+.16*((k if up else 1-k)**2);s+=a*(x[i]-s);y[i]=s
    return st(y*np.sin(np.pi*np.arange(n)/n)**2)
voice=np.zeros((N,2),np.float32);put(voice,load(D/'voice.mp3',ss=.15),0)
bed=np.zeros((N,2),np.float32);fx=np.zeros((N,2),np.float32)
m=load(A/'music_Lightless_Dawn.mp3',ss=0,t=DUR+40);m=trim(m,.08)[:N];put(bed,fade(m,.25,.9),0,rms=-30)
put(fx,fade(load(A/'projector.mp3',ss=2,t=4.2),.05,1.0),0,rms=-37)
put(fx,fade(load(A/'projector.mp3',ss=2,t=1.0),.6,.02),DUR-1.0,rms=-38)
put(fx,sfx('marker',t=.5),at('jaywalking')+.12,peak=-20)
put(fx,whoosh(.9),at('sold')-.6,peak=-21)
put(fx,thump(90,45),at('its')+.35,peak=-14)
put(fx,sfx('ahooga',t=1.1,o=.3),at('then')+.2,peak=-17)
put(fx,fade(load(A/'oldmotor.mp3',ss=1,t=3.0),1.6,.15),at('then')+.2,rms=-30)
for i,d in enumerate((.05,.25,.45)): put(fx,thump(150-20*i,48),at('three')+d,peak=-15)
put(fx,thump(120,40,.6,.5),at('foot')+.55,peak=-9)
put(fx,whoosh(.6),at('cincinnati')-.45,peak=-18)
a,b=at('cincinnati')+.25,at('twenty-five')+.1
put(fx,fade(load(A/'paperflutter.mp3',ss=.3,t=b-a+.6),.3,.6),a,rms=-34)
k=0.
while k<1:
    t=a+(b-a)*k;put(fx,tick(2200+900*k),t,peak=-24);k+=.085-.05*np.sin(np.pi*k)
put(fx,thump(70,40,.5),at('twenty-five')+.15,peak=-13)
w=at('wins')-.02
put(fx,whoosh(.7),w-.7,peak=-13)
put(fx,sfx('metal',t=1.6,o=.6),w,peak=-6);put(fx,thump(120,34,1.1,.6),w,peak=-5)      # the one impact
put(fx,sfx('paperflux',t=1.4,o=.5),w+.15,peak=-20)
put(fx,whoosh(.5,False),at('dont')-.15,peak=-20)
put(fx,sfx('swish',t=.5),at('jay')-.1,peak=-15)
put(fx,sfx('stamp',t=.8,o=.2),at('jaywalker')-.06,peak=-14)
put(fx,whoosh(.55),at('by')-.45,peak=-17)
for i in range(7): put(fx,thump(220,110,.12,.9),at('by')+.05+i*.11,peak=-17)
put(fx,sfx('swoosh',t=.8),at('law')-.12,peak=-19)
for d in(-.35,-.05): put(fx,thump(100,50,.4),at('feels')+d,peak=-13)
put(fx,whoosh(1.0),at('campaign')-.2,peak=-19)
# voice-keyed ducking of the bed (and a little of the effects)
hop=480;e=np.sqrt(np.array([(voice[i:i+hop]**2).mean() for i in range(0,N,hop)]));act=(e>db(-42)).astype(float)
g=np.zeros_like(act);s=0.
for i,v in enumerate(act): s+=(v-s)*(.35 if v>s else .04);g[i]=s
g=np.interp(np.arange(N),np.arange(len(g))*hop,g)[:,None]
vrms=np.sqrt((voice[np.abs(voice).max(1)>.02]**2).mean());voice*=db(-19)/vrms
bed*=db(-8)**g;fx*=db(-3)**g
mix=voice+bed+fx
def wav(p,x):
    with wave.open(str(p),'wb') as f: f.setnchannels(2);f.setsampwidth(3);f.setframerate(SR);f.writeframes((np.clip(x,-1,1)*8388607).astype('<i4').reshape(-1,1).view(np.uint8).reshape(-1,4)[:,:3].tobytes())
peak=np.abs(mix).max();mix=mix/max(1,peak/.98);wav(F/'mix.wav',mix);wav(F/'stem-voice.wav',voice);wav(F/'stem-bed-sfx.wav',(bed+fx))
def ff(*a): return subprocess.run(['ffmpeg','-hide_banner','-y',*a],capture_output=True,text=True,check=True).stderr
def lufs(p):
    s=ff('-i',str(p),'-af','ebur128=peak=true','-f','null','-');s=s[s.rindex('Summary'):]
    return float(re.search(r'I:\s+(-?[\d.]+)',s)[1]),float(re.search(r'Peak:\s+(-?[\d.]+)',s)[1])
I,_=lufs(F/'mix.wav')
out=F/'tlc-jaywalking.mp4'
ff('-i',str(F/'video.mp4'),'-i',str(F/'mix.wav'),'-map','0:v','-map','1:a','-c:v','copy','-af',f'volume={-18-I}dB,alimiter=limit=0.79:attack=3:release=60:level=false,aresample=48000','-c:a','aac','-b:a','192k','-t',str(DUR),'-movflags','+faststart',str(out))
I2,TP=lufs(out)
det=ff('-i',str(out),'-vf','blackdetect=d=0.2:pix_th=0.08,freezedetect=n=-55dB:d=0.5','-af','silencedetect=n=-45dB:d=0.6','-f','null','-')
probe=json.loads(subprocess.check_output(['ffprobe','-v','error','-print_format','json','-show_streams','-show_format',str(out)]))
from faster_whisper import WhisperModel
asr=WhisperModel('small.en',device='cpu',compute_type='int8')
def hear(p): return ' '.join(s.text for s in asr.transcribe(str(p),language='en',beam_size=5)[0])
hyp=hear(out);voice_only=hear(F/'stem-voice.wav')
def norm(s): return re.sub('[^a-z0-9 ]',' ',s.lower().replace('-',' ').replace("'",'')).split()
r=norm((D/'narration.txt').read_text());h=norm(hyp);dp=list(range(len(h)+1))
for i,x in enumerate(r,1):
    prev=dp[0];dp[0]=i
    for j,y in enumerate(h,1): prev,dp[j]=dp[j],min(dp[j]+1,dp[j-1]+1,prev+(x!=y))
v=probe['streams'][0]
q=dict(file=out.name,sha256=hashlib.sha256(out.read_bytes()).hexdigest(),duration=float(probe['format']['duration']),width=v['width'],height=v['height'],fps=v['r_frame_rate'],vcodec=v['codec_name'],acodec=probe['streams'][1]['codec_name'],
  lufs=I2,true_peak_dbtp=TP,black=re.findall(r'black_start:[\d.]+ black_end:[\d.]+',det),freeze=re.findall(r'freeze_(?:start|end): [\d.]+',det),silence=re.findall(r'silence_(?:start|end): -?[\d.]+',det),
  asr_text=hyp,asr_voice_stem=voice_only,asr_word_error_rate_raw=round(dp[-1]/len(r),3),audio_listening='UNVERIFIED')
json.dump(q,open(F/'measured.json','w'),indent=1);print(json.dumps(q,indent=1))
ff('-i',str(out),'-vf','fps=2,scale=270:480,drawtext=text=%{pts}:fontsize=22:fontcolor=yellow:x=6:y=6:box=1:boxcolor=black,tile=8x7','-frames:v','1','-q:v','3',str(F/'contact.jpg'))
(F/'keys').mkdir(exist_ok=True)
for t in (0,1.7,3.3,4.6,5.6,7.0,8.8,10.0,10.8,12.6,14.2,15.3,17.0,18.3,19.3,20.6,22.2,23.3,24.6,26.0,27.0,27.95):
    ff('-ss',str(t),'-i',str(out),'-frames:v','1','-q:v','3',str(F/'keys'/f'{t:05.2f}.jpg'))
(F/'mix.wav').unlink()
