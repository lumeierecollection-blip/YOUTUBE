"""Asset search on the runner: Wikimedia Commons + Library of Congress + Openverse audio. Writes metadata, 640px previews, contact sheets."""
import json,sys,urllib.parse,urllib.request,pathlib,time,re,io
from PIL import Image,ImageDraw
O=pathlib.Path(sys.argv[1]);(O/'th').mkdir(parents=True,exist_ok=True)
UA={'User-Agent':'documentary-asset-probe/1.0 (github actions)'}
def get(u,t=40):
    for k in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
        except Exception as e: err=e; time.sleep((25 if "429" in str(e) else 3)*(k+1) if k<4 else 0)
    print('FAIL',u[:160],err); return None
Q=json.load(open(sys.argv[2]))
rows=[]
def commons(q,n,kind='bitmap'):
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',generator='search',gsrsearch=f'filetype:{kind} {q}',gsrnamespace=6,gsrlimit=n,prop='imageinfo',iiprop='url|size|extmetadata|mime',iiurlwidth=640))
    b=get(u); 
    if not b: return []
    P=sorted(json.loads(b).get('query',{}).get('pages',{}).values(),key=lambda p:p.get('index',0)); r=[]
    for p in P:
        i=p['imageinfo'][0]; m=i.get('extmetadata',{}); g=lambda k:re.sub('<[^>]+>','',str(m.get(k,{}).get('value','')))[:200]
        r.append(dict(src='commons',q=q,title=p['title'],url=i['url'],thumb=i.get('thumburl'),w=i['width'],h=i['height'],lic=g('LicenseShortName'),artist=g('Artist'),date=g('DateTimeOriginal'),desc=g('ImageDescription'),page=i['descriptionurl']))
    return r
def loc(q,n):
    b=get('https://www.loc.gov/photos/?'+urllib.parse.urlencode(dict(q=q,fo='json',c=n,at='results')))
    if not b: return []
    try: R=json.loads(b).get('results',[])
    except Exception as e: print('loc',e); return []
    r=[]
    for x in R:
        im=[z for z in x.get('image_url',[]) if z.startswith('http')]
        if im: r.append(dict(src='loc',q=q,title=x.get('title'),url=im[-1].split('#')[0],thumb=im[min(len(im)-1,2)].split('#')[0],lic='see rights',date=x.get('date'),page=x.get('id'),desc=str(x.get('description'))[:200]))
    return r
for q in Q.get('commons',[]): rows+=commons(q,Q.get("n",10)); time.sleep(4)
for q in Q.get('video',[]): rows+=commons(q,8,"video"); time.sleep(4)
for q in Q.get('loc',[]): rows+=loc(q,Q.get('n',10)); time.sleep(1)
aud=[]
for q in Q.get('audio',[]):
    b=get('https://api.openverse.org/v1/audio/?'+urllib.parse.urlencode(dict(q=q,license='cc0',page_size=8)))
    if b:
        for x in json.loads(b).get('results',[]): aud.append({k:x.get(k) for k in('id','title','creator','license','license_url','foreign_landing_url','url','duration')}|{'q':q})
    time.sleep(1)
json.dump(aud,open(O/'audio.json','w'),indent=1)
if Q.get('incompetech'):
    b=get('https://incompetech.com/music/royalty-free/pieces.json')
    if b: (O/'pieces.json').write_bytes(b)
seen=set();rows=[r for r in rows if not(r['url'] in seen or seen.add(r['url']))]
cells=[]
for i,r in enumerate(rows):
    r['i']=i
    if not r.get('thumb'): continue
    b=get(r['thumb']); time.sleep(.15)
    if not b: continue
    try: im=Image.open(io.BytesIO(b)).convert('RGB')
    except Exception as e: print(e); continue
    im.save(O/'th'/f'{i}.jpg',quality=80); im.thumbnail((300,270)); c=Image.new('RGB',(310,300),'#222'); c.paste(im,(5,5)); ImageDraw.Draw(c).text((6,282),f"{i} {str(r['title'])[-44:]}",fill='white'); cells.append(c)
json.dump(rows,open(O/'rows.json','w'),indent=1)
for s in range(0,len(cells),30):
    S=Image.new('RGB',(310*6,300*5))
    for k,c in enumerate(cells[s:s+30]): S.paste(c,(310*(k%6),300*(k//6)))
    S.save(O/f'sheet{s//30}.jpg',quality=82)
print(len(rows),len(cells),len(aud))
import subprocess
for name,u in Q.get('films',{}).items():
    if u.startswith('File:'):
        b=get('https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',format='json',titles=u,prop='imageinfo',iiprop='url|size|extmetadata')))
        i=list(json.loads(b)['query']['pages'].values())[0]['imageinfo'][0]; print(name,i['url'],i['width'],i['height'],i['size']); u=i['url']
    elif u.startswith('ia:'):
        b=get('https://archive.org/metadata/'+u[3:]); j=json.loads(b); json.dump(j,open(O/f'{name}-ia.json','w'))
        f=[x for x in j['files'] if x['name'].lower().endswith(('.mp4','.mpeg','.mpg','.webm','.ogv'))]; print(name,[(x['name'],x.get('size'),x.get('width'),x.get('height')) for x in f])
        f.sort(key=lambda x:(-int(x.get('height') or 0),-int(x['size']))); u='https://archive.org/download/'+u[3:]+'/'+urllib.parse.quote(f[0]['name'])
    d=pathlib.Path('dl');d.mkdir(exist_ok=True)
    r=subprocess.run(['curl','-sSL','-A',UA['User-Agent'],'-m','600','-o',str(d/name),u]); print(name,r.returncode,(d/name).stat().st_size if (d/name).exists() else 0)
    subprocess.run(['ffprobe','-v','error','-show_entries','stream=width,height,r_frame_rate,duration:format=duration','-of','csv',str(d/name)])
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(d/name),'-vf','fps=1/4,scale=240:-1,drawtext=text=%{pts}:fontsize=22:fontcolor=yellow:x=4:y=4,tile=10x18','-frames:v','1',str(O/f'{name}-sheet.jpg')])

