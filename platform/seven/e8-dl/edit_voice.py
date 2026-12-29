"""Tighten long pauses in the chosen read (no time-stretching) and remap the word times. usage: IN.wav voices.json KEY OUT.wav OUT.json"""
import sys,json,subprocess,re,numpy as np,wave
src,vj,key,out,oj=sys.argv[1:6]; W=json.load(open(vj))[key]["words"]
e=subprocess.run(["ffmpeg","-hide_banner","-i",src,"-af","silencedetect=n=-42dB:d=0.12","-f","null","-"],capture_output=True,text=True).stderr
S=list(zip([float(x) for x in re.findall(r"silence_start: ([\d.]+)",e)],[float(x) for x in re.findall(r"silence_end: ([\d.]+)",e)]))
w=wave.open(src); sr=w.getframerate(); a=np.frombuffer(w.readframes(w.getnframes()),np.int16).astype(np.float32)
KEEP=lambda d: d if d<.3 else .3+(d-.3)*.42
cuts=[]; parts=[]; pos=0
for s,t in S:
    d=t-s; k=KEEP(d); print(f"{s:.2f}-{t:.2f} {d:.2f}->{k:.2f}")
    if d-k<.02 or t>len(a)/sr-.05: continue
    m=s+k*.55; parts.append(a[int(pos*sr):int(m*sr)]); pos=m+(d-k); cuts.append((m,d-k))
parts.append(a[int(pos*sr):]); f=int(.006*sr); o=parts[0]
for p in parts[1:]:
    r=np.linspace(0,1,f); o=np.concatenate([o[:-f],o[-f:]*(1-r)+p[:f]*r,p[f:]])
ow=wave.open(out,"wb"); ow.setnchannels(1); ow.setsampwidth(2); ow.setframerate(sr); ow.writeframes(o.astype(np.int16).tobytes())
def mp(t): return t-sum(min(d,max(0,t-m)) for m,d in cuts)
json.dump({"dur":len(o)/sr,"words":[{"t":x["t"],"s":round(mp(x["s"]),3),"e":round(mp(x["e"]),3)} for x in W]},open(oj,"w"),indent=1)
print("dur",len(a)/sr,"->",len(o)/sr); print(' '.join(f"{x['t']}@{mp(x['s']):.2f}" for x in W))
