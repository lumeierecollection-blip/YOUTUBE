"""Pick the narration take with the fewest recognition differences and time the SCRIPT's words with it.
usage: words.py VOICEDIR script.json OUT   -> OUT/voice.wav, OUT/words.json"""
import sys,json,re,difflib,shutil,os
vd,sj,out=sys.argv[1:4]; os.makedirs(out,exist_ok=True); S=json.load(open(sj))
norm=lambda s:re.sub(r"[^a-z0-9]","",s.lower()); script=[l.split() for l in S["lines"]]; flat=[t for l in script for t in l]
def align(W):
    a=[norm(t) for t in flat]; b=[norm(w["text"]) for w in W]; T=[None]*len(a); hit=0
    for tag,i1,i2,j1,j2 in difflib.SequenceMatcher(None,a,b,autojunk=False).get_opcodes():
        if i2==i1: continue
        if tag=="equal": hit+=i2-i1; T[i1:i2]=[[W[j]["start"],W[j]["end"]] for j in range(j1,j2)]; continue
        t0=W[j1]["start"] if j2>j1 else (T[i1-1][1] if i1 else 0); t1=W[j2-1]["end"] if j2>j1 else t0+.2*(i2-i1); step=(t1-t0)/(i2-i1)
        T[i1:i2]=[[t0+k*step,t0+(k+1)*step] for k in range(i2-i1)]
    return T,len(a)-hit
takes=[]
for f in sorted(os.listdir(vd)):
    if f.endswith(".json") and f!="report.json":
        d=json.load(open(f"{vd}/{f}")); T,e=align(d["words"]); takes.append((e+(0 if 24<=d["dur"]<=34 else 100),f[:-5],d["dur"],T))
takes.sort(key=lambda t:t[:2])
if not takes or takes[0][0]>=100: raise SystemExit(f"no take fits 24-34 s: {[(t[1],t[2]) for t in takes]}")
e,name,dur,T=takes[0]; shutil.copy(f"{vd}/{name}.wav",f"{out}/voice.wav"); i=0; lines=[]
for l in script:
    ws=[{"t":t,"s":round(T[i+k][0],3),"e":round(T[i+k][1],3)} for k,t in enumerate(l)]; i+=len(l); lines.append({"start":ws[0]["s"],"end":ws[-1]["e"],"words":ws})
json.dump({"lines":lines,"total":round(T[-1][1]+1.3,3),"take":name,"differences":e,"voice_seconds":dur},open(f"{out}/words.json","w"),indent=1); print("take",name,"differences",e,"seconds",dur)
