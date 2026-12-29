import json, os, subprocess, sys, textwrap, time

# Usage: python3 scripts/new-shorts/render_short.py <script.json> <outdir>
script_path=sys.argv[1]
outdir=sys.argv[2]
os.makedirs(outdir, exist_ok=True)
s=json.load(open(script_path))
prod=s['production_id']
slug=s['slug']
title=s.get('title',slug)
sentences=[x['text'] for x in s['sentences']]
caption_lines=s.get('caption_lines', sentences)
voice=os.environ.get('TTS_VOICE','en-US-AriaNeural')
rate=os.environ.get('TTS_RATE','+0%')
parts=[]
for i,txt in enumerate(sentences):
    p=os.path.join(outdir,f'v{i:02d}.mp3')
    ok=False
    for attempt in range(4):
        try:
            cmd=['edge-tts','--voice',voice,'--rate',rate,'--text',txt,'--write-media',p]
            print('TTS',i,'attempt',attempt+1)
            subprocess.check_call(cmd)
            if os.path.exists(p) and os.path.getsize(p)>1000:
                ok=True; break
        except Exception as e:
            print('edge-tts failed',e)
        try:
            from gtts import gTTS
            gTTS(txt, lang='en').save(p)
            if os.path.exists(p) and os.path.getsize(p)>1000:
                ok=True; break
        except Exception as e:
            print('gtts failed',e)
        time.sleep(2+attempt*2)
    if not ok:
        raise SystemExit(f'TTS failed for sentence {i}')
    parts.append(p)
listf=os.path.join(outdir,'list.txt')
with open(listf,'w') as f:
    for p in parts: f.write("file '"+os.path.abspath(p).replace("'","'\''")+"'\n")
voice_mp3=os.path.join(outdir,'voice.mp3')
subprocess.check_call(['ffmpeg','-y','-f','concat','-safe','0','-i',listf,'-c','copy',voice_mp3])
probe=subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',voice_mp3]).decode().strip()
dur=float(probe)
print('duration',dur)
W,H=1080,1920

# Colours come from config/channels.json for configured channels; neutral fallback
# for delivery-only slots that have no channels.json row yet.
def channel_colors():
    cfg=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))),'config','channels.json')
    try:
        doc=json.load(open(cfg))
        for ch in doc.get('channels',[]):
            if ch.get('channel_name')==s.get('channel'):
                c=ch.get('colors',{})
                return c.get('accent','#D4A574'), c.get('bg','#0F0A05')
    except Exception as e:
        print('channels.json palette unavailable:',e)
    return '#D4A574','#0F0A05'

accent,bgcolor=channel_colors()

bg=os.path.join(outdir,'bg.png')
subprocess.check_call(['ffmpeg','-y','-f','lavfi','-i',f'color=c={bgcolor}:s={W}x{H}:d=1','-frames:v','1',bg])
durs=[]
for p in parts:
    d=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=noprint_wrappers=1:nokey=1',p]).decode().strip())
    durs.append(max(0.2,d))

# escape for ffmpeg drawtext text=... : escape backslash, colon, single quote, percent
def ffesc(s):
    return s.replace('\\','\\\\').replace(":", "\\:").replace("'", "\\\'").replace('%','\\%')

slides=[]
for i,(line,d) in enumerate(zip(sentences,durs)):
    img=os.path.join(outdir,f'slide{i:02d}.png')
    wrapped='\n'.join(textwrap.wrap(line, width=22))[:400]
    txtfile=os.path.join(outdir,f't{i:02d}.txt')
    with open(txtfile,'w') as tf: tf.write(wrapped)
    cap_raw=(caption_lines[min(i,len(caption_lines)-1)] if caption_lines else line)
    cap_wrapped='\n'.join(textwrap.wrap(cap_raw, width=24))[:200]
    capfile=os.path.join(outdir,f'c{i:02d}.txt')
    with open(capfile,'w') as cf: cf.write(cap_wrapped)
    title_txt=ffesc(s.get('channel','')[:40])
    vf=(f"drawbox=x=60:y=760:w=960:h=520:color=white@0.06:t=fill,"+
        f"drawtext=text='{title_txt}':fontcolor={accent}:fontsize=40:x=(w-text_w)/2:y=260,"+
        f"drawtext=textfile='{capfile}':fontcolor=white:fontsize=44:line_spacing=12:x=(w-text_w)/2:y=360,"+
        f"drawtext=textfile='{txtfile}':fontcolor=white:fontsize=64:line_spacing=18:x=(w-text_w)/2:y=(h-text_h)/2+120")
    cmd=['ffmpeg','-y','-i',bg,'-vf',vf,'-frames:v','1',img]
    subprocess.check_call(cmd)
    slides.append((img,d))
seglist=os.path.join(outdir,'segs.txt')
with open(seglist,'w') as f:
    for i,(img,d) in enumerate(slides):
        seg=os.path.join(outdir,f'seg{i:02d}.mp4')
        subprocess.check_call(['ffmpeg','-y','-loop','1','-i',img,'-t',str(d),'-c:v','libx264','-pix_fmt','yuv420p','-r','30','-vf',f'scale={W}:{H},format=yuv420p',seg])
        f.write("file '"+os.path.abspath(seg).replace("'","'\''")+"'\n")
video_silent=os.path.join(outdir,'video_silent.mp4')
subprocess.check_call(['ffmpeg','-y','-f','concat','-safe','0','-i',seglist,'-c','copy',video_silent])
out_mp4=os.path.join(outdir,f"{prod}-{slug}.mp4")
subprocess.check_call(['ffmpeg','-y','-i',video_silent,'-i',voice_mp3,'-map','0:v','-map','1:a','-c:v','copy','-c:a','aac','-b:a','192k','-shortest',out_mp4])
meta={'production_id':prod,'slug':slug,'title':title,'duration_s':dur,'voice':voice,'output':out_mp4,'sentences':len(sentences)}
open(os.path.join(outdir,'render-meta.json'),'w').write(json.dumps(meta,indent=2))
print('OK',out_mp4)
