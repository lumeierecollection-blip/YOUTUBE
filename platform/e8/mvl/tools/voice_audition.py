import json,sys,os,subprocess
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import tts_engines as T
from faster_whisper import WhisperModel
M=WhisperModel('small.en',device='cpu',compute_type='int8')
def hear(w):
    s,_=M.transcribe(w,beam_size=5,language='en',word_timestamps=True)
    return [dict(text=x.word,start=x.start,end=x.end) for g in s for x in g.words]
S=json.load(open(sys.argv[1])); out=sys.argv[2]; os.makedirs(out,exist_ok=True)
text=" ".join(S["lines"]); rep={}
for v in S["voices"]:
    for take in range(S.get("takes",1)):
        w=f"{out}/{v}-{take}.wav"
        try:
            info=T.gemini(v,"",text,w,style_format="plain")
            toks=hear(w); d=T.dur(w)
            json.dump({"info":info,"dur":d,"words":toks},open(w[:-4]+".json","w"),indent=1)
            rep[f"{v}-{take}"]={"dur":d,"heard":"".join(t["text"] for t in toks)}
        except Exception as e: rep[f"{v}-{take}"]={"error":str(e)[:300]}
        print(v,take,rep[f"{v}-{take}"],flush=True)
json.dump(rep,open(f"{out}/report.json","w"),indent=1)
