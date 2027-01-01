"""Dopamine Loop finishing. usage:
 finish.py shots VOICEDIR OUT   pick the take (fewest word errors), cut shots on its words -> OUT/{voice.wav,words.json,shots.json,captions.ass,spec.txt}
 finish.py mix OUT              voice + synthesised bed + heartbeat/riser cues -> OUT/mix.wav (all sound is made here, no third-party audio)"""
import sys,os,json,re,difflib,shutil,subprocess,wave
FPS=24; D=os.path.dirname(os.path.abspath(__file__))
norm=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
TEXT=open(f"{D}/narration.txt",encoding="utf-8").read().split()
def align(words):
    a=[norm(t) for t in TEXT]; b=[norm(w["t"]) for w in words]
    sm=difflib.SequenceMatcher(None,a,b,autojunk=False); T=[None]*len(a); hit=0
    for tag,i1,i2,j1,j2 in sm.get_opcodes():
        if j2==j1: continue
        for k,i in enumerate(range(i1,i2)):
            j=j1+min(j2-j1-1,int(k*(j2-j1)/max(1,i2-i1))); T[i]=[words[j]["s"],words[j]["e"]]
        if tag=="equal": hit+=i2-i1
    for i in range(len(a)):
        if T[i] is None: p=T[i-1][1] if i else 0; T[i]=[p,p+.2]
    return T,len(a)-hit
def shots(vd,out):
    os.makedirs(out,exist_ok=True)
    R={k:v for k,v in json.load(open(f"{vd}/voices.json")).items() if "words" in v}
    scored=sorted((align(v["words"])[1]+(0 if 33<=v["dur"]<=47 else 100),k) for k,v in R.items())
    if not scored or scored[0][0]>=100: raise SystemExit(f"no take fits 33-47 s: { {k:v['dur'] for k,v in R.items()} }")
    err,key=scored[0]; v=R[key]; T,_=align(v["words"])
    shutil.copy(f"{vd}/{key}.wav",f"{out}/voice.wav")
    n=[norm(t) for t in TEXT]; pos=0
    def at(*seq):
        nonlocal pos
        for i in range(pos,len(n)):
            if n[i:i+len(seq)]==[norm(x) for x in seq]: pos=i+1; return i
        raise SystemExit(f"anchor {seq} not in narration")
    anchors={"s2":at("It","might"),"s3":at("One","study"),"s4":at("The","more"),"s5":at("So","can"),"s6":at("and","crawled"),"s7":at("Others","got"),"s8":at("Seven","minutes"),"s9":at("It's","a"),"s10":at("So","why")}
    S={"s1":0}; 
    for k,i in anchors.items(): S[k]=max(0,round((T[i][0]-.12)*FPS))
    S["end"]=round((T[-1][1]+1.3)*FPS)+1
    json.dump(S,open(f"{out}/shots.json","w")); open(f"{out}/spec.txt","w").write(f"0-{S['end']-2}")
    json.dump({"take":key,"duration":v["dur"],"word_errors":err,"heard":v["heard"],"words":[{"t":t,"s":a,"e":b} for t,(a,b) in zip(TEXT,T)]},open(f"{out}/words.json","w"),indent=1)
    ts=lambda x:"%d:%02d:%05.2f"%(x//3600,(x%3600)//60,x%60)
    head="""[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,DejaVu Sans,64,&H00FFFFFF,&H00FFFFFF,&H00101010,&H64000000,1,0,0,0,100,100,0,0,1,5,2,2,90,90,430,1
Style: Top,DejaVu Sans,40,&H00E6F0FF,&H00FFFFFF,&H00101010,&H64000000,1,0,0,0,100,100,1,0,1,4,1,8,90,90,190,1
Style: Big,DejaVu Sans,110,&H0047B4FF,&H00FFFFFF,&H00101010,&H64000000,1,0,0,0,100,100,0,0,1,6,2,8,80,80,270,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    ev=[]; g=[]
    for i,t in enumerate(TEXT):
        g.append(i)
        if len(g)==4 or re.search(r"[.?!:]$",t) or i==len(TEXT)-1 or len(" ".join(TEXT[j] for j in g))>20:
            end=min(T[g[-1]][1]+.25,T[i+1][0]) if i+1<len(TEXT) else T[i][1]+.8
            ev.append((T[g[0]][0],end,"Cap",r"{\fad(60,40)}"+" ".join(TEXT[j] for j in g))); g=[]
    f=lambda k:S[k]/FPS
    ev+=[(f("s3"),f("s4"),"Big",r"{\fad(150,150)}123 couples"),(f("s3"),f("s4"),"Top",r"{\fad(200,200)}TSAPELAS, ARON & ORBUCH  ·  2009"),
         (f("s4")+.4,f("s5"),"Big",r"{\fad(150,150)}year 7 → year 16"),(f("s4"),f("s5"),"Top","MORE BOREDOM, LESS SATISFACTION LATER"),
         (f("s5"),f("s7"),"Top",r"{\fad(200,200)}ARON ET AL.  ·  2000  ·  LAB EXPERIMENT"),
         (f("s7"),f("s8"),"Top",r"{\fad(150,150)}THE COMPARISON COUPLES"),
         (f("s8")+.2,f("s9"),"Big",r"{\fad(150,150)}7 minutes"),(f("s8"),f("s9"),"Top","RATED RELATIONSHIP QUALITY ROSE MORE"),
         (f("s9"),f("s10"),"Top",r"{\fad(200,200)}ONE SHORT LAB TEST  ·  NOT A CURE")]
    open(f"{out}/captions.ass","w",encoding="utf-8").write(head+"".join(f"Dialogue: 0,{ts(a)},{ts(b)},{s},,0,0,0,,{x}\n" for a,b,s,x in ev))
    print(key,"errors",err,"dur",v["dur"],S)
def mix(out):
    import numpy as np
    SR=48000; S=json.load(open(f"{out}/shots.json")); total=(S["end"]-1)/FPS; N=int(total*SR); t=np.arange(N)/SR
    r=subprocess.run(["ffmpeg","-v","error","-i",f"{out}/voice.wav","-af","loudnorm=I=-18:TP=-3:LRA=9","-f","f32le","-ac","1","-ar",str(SR),"-"],capture_output=True,check=True).stdout
    vo=np.zeros(N); a=np.frombuffer(r,np.float32)[:N]; vo[:len(a)]=a
    bed=np.zeros(N)
    for f0,amp,rate in((73.42,1,.07),(110.0,.55,.05),(146.83,.3,.09),(174.61,.18,.11)):   # D minor pad
        bed+=amp*(np.sin(2*np.pi*f0*t)+np.sin(2*np.pi*f0*1.003*t))*(.75+.25*np.sin(2*np.pi*rate*t+f0))
    bed*=np.minimum(1,t/1.5)*np.minimum(1,(total-t)/1.2)
    rms=lambda x:float(np.sqrt(np.mean(x[np.abs(x)>1e-4]**2))) if np.any(np.abs(x)>1e-4) else 1.
    bed*=rms(vo)*10**(-19/20)/rms(bed)
    fx=np.zeros(N)
    def put(x,at,g):
        i=int(at*SR); n=min(len(x),N-i)
        if n>0: fx[i:i+n]+=g*x[:n]
    tt=np.arange(int(.22*SR))/SR; thump=np.sin(2*np.pi*(52*tt-60*tt*tt))*np.exp(-tt/.055)*np.minimum(1,tt/.004)
    for a0,b0,bpm,g in((S["s1"],S["s2"],62,.8),(S["s6"],S["s7"],112,1.),(S["s8"],S["s9"],96,.9),(S["s10"],S["end"],70,.8)):
        x=a0/FPS
        while x<b0/FPS-.3: put(thump,x,.30*g); put(thump,x+.24,.18*g); x+=60/bpm
    rng=np.random.default_rng(7); n=int(.9*SR); nz=np.convolve(rng.normal(0,1,n),np.ones(24)/24,"same"); riser=nz*np.linspace(0,1,n)**2.5*np.minimum(1,(n-np.arange(n))/(.05*SR))
    for k in("s3","s5","s8"): put(riser,S[k]/FPS-.9,.16)
    ct=np.arange(int(.03*SR))/SR; tick=np.sin(2*np.pi*2100*ct)*np.exp(-ct/.004)          # the years going by
    x=S["s4"]/FPS; gap=.5
    while x<S["s5"]/FPS-.2: put(tick,x,.10); x+=gap; gap=max(.16,gap*.92)
    m_=int(.45*SR); rip=np.diff(rng.normal(0,1,m_+1))*(rng.random(m_)<.35)*np.sin(np.pi*np.arange(m_)/m_)      # velcro
    put(rip,S["s5"]/FPS+.35,.09); put(rip,S["s5"]/FPS+1.25,.07)
    for i,x in enumerate(np.arange(S["s6"]/FPS+.2,S["s7"]/FPS-.2,.59)): put(thump[::2],x,.16)   # hands and knees on the mat
    dur_=max(.5,(S["s8"]-S["s7"])/FPS); n=int(dur_*SR); u=np.arange(n)/SR; roll=np.convolve(rng.normal(0,1,n),np.ones(400)/400,"same")*(.6+.4*np.sin(2*np.pi*7*u))*np.minimum(1,u/.15)*np.minimum(1,(dur_-u)/.15)
    put(roll,S["s7"]/FPS,.9)
    m=np.clip(vo+bed+fx,-.89,.89)
    for name,x in(("mix",m),("music",bed),("sfx",fx),("voice_stem",vo)):
        w=wave.open(f"{out}/{name}.wav","wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x,-1,1)*32767).astype(np.int16).tobytes()); w.close()
{"shots":lambda:shots(sys.argv[2],sys.argv[3]),"mix":lambda:mix(sys.argv[2])}[sys.argv[1]]()
