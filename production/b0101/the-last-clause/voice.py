"""Narration takes from Gemini TTS (free entitlement in repo secrets), with word alignment. voice.py OUT VOICE [VOICE...]"""
import sys,os,json,subprocess,pathlib
sys.path.insert(0,'src/utils'); import tts_gemini as T
D=pathlib.Path(__file__).parent; O=pathlib.Path(sys.argv[1]);O.mkdir(parents=True,exist_ok=True)
text=(D/'narration.txt').read_text().strip(); style=(D/'style.txt').read_text().strip()
os.environ.setdefault('TTS_PAUSE_TRIM','0.3'); ok=0
for v in sys.argv[2:]:
    try:
        name=v.replace(':','-'); vv=v.split(':')[0]
        mime,d,model=T.synth(text,vv,style); mp3=str(O/f'{name}.mp3'); T.to_mp3(mime,d,mp3)
        w,m,n=T.align(mp3,text); json.dump(dict(voice=vv,model=model,matched=m,of=n,words=w),open(O/f'{name}.json','w'),indent=1)
        print(name,model,m,n,w[0]['start'],w[-1]['end']); ok+=1
    except Exception as e: print('FAILED',v,e)
sys.exit(0 if ok else 1)
