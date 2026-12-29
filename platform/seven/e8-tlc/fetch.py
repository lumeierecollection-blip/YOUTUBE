"""Download the chosen assets at high resolution on the runner. fetch.py fetch.json OUT"""
import json,sys,pathlib,subprocess,urllib.parse,hashlib
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
J=json.load(open(sys.argv[1]));O=pathlib.Path(sys.argv[2]);(O/'img').mkdir(parents=True);(O/'aud').mkdir();T=pathlib.Path('tmp');T.mkdir(exist_ok=True)
def dl(u,p):
    r=subprocess.run(['curl','-sSfL','--retry','4','--retry-delay','12','--retry-all-errors','-A','documentary-asset-fetch/1.0','-m','400','-o',str(p),u]); return r.returncode==0 and p.stat().st_size>2000
prov=[]
for x in J['images']:
    u=x['url'].split('?')[0]; c=[u]
    if 'tile.loc.gov/storage-services/service/pnp' in u:
        b=u.replace('/service/pnp','/master/pnp').rsplit('/',1); n=b[1].split('.')[0].rstrip('rv'); n=n[:-1] if n.endswith('p') else n
        c=[f'{b[0]}/{n}{s}.tif' for s in('u','a','')]+[u.replace('r.jpg','v.jpg'),u]
    for k in c:
        p=T/x['name']
        if dl(k,p):
            try:
                im=Image.open(p); im.load(); im=(im.point(lambda v:v/256).convert('L') if im.mode.startswith('I;16') or im.mode=='I' else im).convert('RGB'); o=im.size; im.thumbnail((5200,5200),Image.LANCZOS); im.save(O/'img'/(x['name']+'.jpg'),quality=91); print(x['name'],k,o,im.size); prov.append(x|dict(file_url=k,original_size=o,sha256=hashlib.sha256(p.read_bytes()).hexdigest())); break
            except Exception as e: print('bad',k,e)
    else: print('MISSING',x['name'])
for a in J['audio']:
    p=O/'aud'/(a['name']+'.mp3'); ok=dl(a['url'],p); print(a['name'],ok); a['ok']=ok; prov.append(a)
for m in J['music']:
    u='https://incompetech.com/music/royalty-free/mp3-royaltyfree/'+urllib.parse.quote(m)+'.mp3'; p=O/'aud'/('music_'+m.replace(' ','_')+'.mp3'); ok=dl(u,p); print(m,ok); prov.append(dict(name=p.name,title=m,creator='Kevin MacLeod (incompetech.com)',license='CC BY 4.0',url=u,ok=ok))
f=T/'film.mpeg'; print('film',dl('https://archive.org/download/TripDown1905/TripDown1905.mpeg',f)); g=T/'film.webm'; print('webm',dl('https://upload.wikimedia.org/wikipedia/commons/6/68/A_Trip_Down_Market_Street_%28High_Res%29.webm',g))
for n,src,a,d in(('w292',g,292,26),('w190',g,190,30)):
    if src.exists(): subprocess.run(['ffmpeg','-v','error','-y','-ss',str(a),'-t',str(d),'-i',str(src),'-an','-c:v','libx264','-crf','13','-preset','slow','-pix_fmt','yuv420p',str(O/(n+'.mp4'))])
if f.exists(): subprocess.run(['ffmpeg','-v','error','-y','-i',str(f),'-vf','fps=1/4,scale=240:-1,drawtext=text=%{pts}:fontsize=22:fontcolor=yellow:x=4:y=4,tile=10x22','-frames:v','1',str(O/'ia-sheet.jpg')]); subprocess.run(['ffmpeg','-v','error','-y','-ss','300','-t','130','-i',str(f),'-an','-c:v','libx264','-crf','14','-pix_fmt','yuv420p',str(O/'ia300.mp4')])
json.dump(prov,open(O/'provenance-raw.json','w'),indent=1)
