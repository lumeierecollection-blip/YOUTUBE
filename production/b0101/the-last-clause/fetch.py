"""Candidate pictures from Wikimedia Commons, on the runner. fetch.py OUT  (meta.json keeps licence and page per file)."""
import sys,json,time,pathlib,urllib.request,urllib.parse,io
from PIL import Image,ImageDraw
O=pathlib.Path(sys.argv[1]);(O/'img').mkdir(parents=True,exist_ok=True)
UA={'User-Agent':'b0101-research/1.0 (GitHub Actions; public repository)'}
Q={'scanner':'MRI scanner','scanner2':'magnetic resonance imaging machine Siemens 3T','coronal':'coronal T1 MRI brain','mrianim':'brain MRI animation coronal gif',
 'caudate':'Caudate nucleus animation gif','putamen':'Putamen animation gif','dlpfc':'Dorsolateral prefrontal cortex','berlin':'Berlin Strasse 1930 Bundesarchiv street',
 'mpib':'Max-Planck-Institut fuer Bildungsforschung Berlin','crowd':'people walking full length street 1910s Bain','man':'man walking full length 1920s street photograph'}
def get(url):
    for k in range(5):
        try: return urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=60).read()
        except Exception as e: print('retry',k,str(e)[:80]); time.sleep(20*(k+1))
    return None
meta=[]
for key,q in Q.items():
    u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(dict(action='query',generator='search',gsrsearch=q,gsrnamespace=6,gsrlimit=6,prop='imageinfo',iiprop='url|size|mime|extmetadata',iiurlwidth=1280,format='json'))
    r=get(u)
    if not r: continue
    for n,p in enumerate(sorted(json.loads(r).get('query',{}).get('pages',{}).values(),key=lambda p:p['index'])):
        i=p['imageinfo'][0];em=i.get('extmetadata',{})
        if i['mime'] not in('image/jpeg','image/png','image/gif'): continue
        gif=i['mime']=='image/gif'
        src=i['url'] if gif and i['size']<20e6 else i.get('thumburl',i['url'])
        b=get(src);time.sleep(2)
        if not b: continue
        name=f'{key}{n}.'+('gif' if gif else 'png' if i['mime']=='image/png' else 'jpg')
        (O/'img'/name).write_bytes(b)
        meta.append(dict(file=name,title=p['title'],page=i.get('descriptionurl'),licence=em.get('LicenseShortName',{}).get('value'),artist=em.get('Artist',{}).get('value','')[:200],w=i['width'],h=i['height']))
        print(name,p['title'],flush=True)
json.dump(meta,open(O/'meta.json','w'),indent=1)
S=Image.new('RGB',(1800,300*((len(meta)+5)//6)),'white');d=ImageDraw.Draw(S)
for k,m in enumerate(meta):
    try:
        im=Image.open(O/'img'/m['file']);
        if getattr(im,'n_frames',1)>1: im.seek(im.n_frames//3)
        im=im.convert('RGBA');bg=Image.new('RGBA',im.size,'#808080');bg.alpha_composite(im);bg.thumbnail((296,270));x,y=k%6*300,k//6*300;S.paste(bg.convert('RGB'),(x+2,y+2));d.text((x+4,y+278),f"{m['file']} {m['licence']}",fill='black')
    except Exception as e: print(m['file'],e)
S.save(O/'sheet.jpg',quality=85)
