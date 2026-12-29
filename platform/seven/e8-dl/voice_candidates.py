"""Three free Gemini TTS reads (plain text, no style note), word timings by faster-whisper small.en. usage: OUT"""
import sys,os,json,subprocess
import numpy as np
def pcm(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ar','16000','-ac','1','-'],capture_output=True,check=True).stdout,np.float32)
sys.path.insert(0,"platform/seven/gm-library/voice")
import tts_engines as T
from faster_whisper import WhisperModel
out=sys.argv[1]; os.makedirs(out,exist_ok=True); text=open("platform/seven/e8-dl/narration.txt").read().strip()
m=WhisperModel("small.en",device="cpu",compute_type="int8"); res={}
for v in os.environ.get("VOICES","Sulafat Vindemiatrix Enceladus Achernar").split():
  for k in range(int(os.environ.get("READS","2"))):
    n=f"{v}-{k}"
    try: meta=T.gemini(v,"",text,f"{out}/{n}.raw.wav")
    except Exception as e: res[n]={"error":str(e)[:300]}; print(n,e); continue
    T.trim(f"{out}/{n}.raw.wav",f"{out}/{n}.wav"); os.unlink(f"{out}/{n}.raw.wav")
    seg,_=m.transcribe(pcm(f"{out}/{n}.wav"),beam_size=5,language="en",word_timestamps=True); w=[{"t":x.word.strip(),"s":round(x.start,3),"e":round(x.end,3)} for s in seg for x in s.words]
    res[n]={"meta":meta,"dur":T.dur(f"{out}/{n}.wav"),"heard":" ".join(x["t"] for x in w),"words":w}; print(n,res[n]["dur"],res[n]["heard"])
json.dump(res,open(f"{out}/voices.json","w"),indent=1)
