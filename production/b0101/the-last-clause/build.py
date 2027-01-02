"""Plates, silhouettes, brain pictures, film-screen frames, captions and timing on the runner.
build.py ASSETS CANDIDATES OUT   (ASSETS: artifact tlc-assets of the approved 30 Dec build; CANDIDATES: fetch.py output)"""
import sys,json,re,pathlib
from PIL import Image,ImageSequence
from rembg import remove,new_session
D=pathlib.Path(__file__).parent;A,Cn,O=map(pathlib.Path,sys.argv[1:4]);(O/'film').mkdir(parents=True,exist_ok=True)
Image.MAX_IMAGE_PIXELS=None
# plate: the MIT Media Lab (Wikimedia Commons, CC BY-SA 3.0)
Image.open(D/'img'/'plate.jpg').convert('RGB').resize((1280,853),Image.LANCZOS).crop((0,0,1280,764)).save(O/'plate.jpg',quality=93)
# anonymous silhouettes (only their shape is ever shown)
human=new_session('u2net_human_seg');men=[]
for name,src,box in (('m1','market1906a',[598,580,672,732]),('m2','market1906a',[124,574,198,721]),('m3','cop1911',[545,282,772,668])):
    im=Image.open(A/'img'/(src+'.jpg')).convert('RGB');s=max(im.size)/1200;c=im.crop(tuple(round(v*s) for v in box))
    k=900/max(c.size);c=c.resize((round(c.width*k),round(c.height*k)),Image.LANCZOS)
    c=remove(c,session=human,post_process_mask=True).convert('RGBA');c=c.crop(c.getchannel('A').getbbox());c.save(O/(name+'.png'));men.append(name)
# film screen: a drawn essay being typed (bars only, no readable text: illustration)
import random;from PIL import ImageDraw
rng=random.Random(7);rows=[(70+(40 if i%5==0 else 0),rng.randint(420,640)) for i in range(13)];tot=sum(w for _,w in rows);N=60
for f in range(N):
    im=Image.new('RGB',(720,522),(16,16,18));d=ImageDraw.Draw(im);left=tot*(f+1)/N
    for i,(x,w) in enumerate(rows):
        k=min(w,left);left-=k
        if k>0: d.rounded_rectangle([x,40+i*35,x+min(k,650-x),40+i*35+14],7,fill=(225,225,225))
    im.save(O/'film'/f'{f+1:04d}.jpg',quality=90)
# timing and captions from the chosen voice take
V=json.load(open(D/'voice.json'));W=V['words'];lines=(D/'narration.txt').read_text().strip().split('\n')
assert len(W)==sum(len(l.split()) for l in lines),(len(W),'word count differs from narration')
off=max(0,W[0]['start']-.05)
KEY={'chatgpt','quoting','quote','fifteen','eighteen','two','trouble','least','rotting','cant','unreviewed','yourself','essay','brain'}
L=[];chunks=[];i=0
for l in lines:
    ws=[]
    for t in l.split():
        w=W[i];i+=1;ws.append(dict(d=t,s=round(w['start']-off,3),e=round(w['end']-off,3),k=re.sub('[^a-z-]','',t.lower()) in KEY))
    L.append(ws[0]['s']);cur=[]
    for w in ws:
        if cur and (len(cur)==4 or len(' '.join(x['d'] for x in cur+[w]))>20): chunks.append(cur);cur=[]
        cur.append(w)
    chunks.append(cur)
end=round(W[-1]['end']-off,3);dur=round(end+.45,2)
C=[dict(start=0 if n==0 else c[0]['s']-.04,end=chunks[n+1][0]['s']-.04 if n+1<len(chunks) else dur-.1,words=c) for n,c in enumerate(chunks)]
cfg=dict(lines=L,end=end,dur=dur,offset=round(off,3),chunks=C,men=men,film=dict(count=N),
  tex=dict(plate='plate.jpg',**{m:m+'.png' for m in men}),
  state=dict(cam=dict(W=1280,H=764,px=760,py=560,f=760,h=1.6,ox=0,oz=6),box=dict(L=-20,R=19,near=-12,far=17,top=40,roof=False)))
json.dump(cfg,open(O/'config.json','w'))
print('duration',dur,'lines',L)
assert 35<=dur<=46,('duration outside 35-45 s',dur)
