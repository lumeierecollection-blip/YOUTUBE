import json,sys,subprocess
from faster_whisper import WhisperModel
out={}
for name,prompt in(('medium.en',None),('small.en',None)):
    m=WhisperModel(name,device='cpu',compute_type='int8'); s,_=m.transcribe(sys.argv[1],word_timestamps=True,language='en',beam_size=5,initial_prompt=prompt)
    out[name]=[(w.word.strip(),round(w.start,2),round(w.end,2)) for x in s for w in x.words]; print(name,' '.join(f"{a}@{b}" for a,b,c in out[name]))
json.dump(out,open(sys.argv[2],'w'))
