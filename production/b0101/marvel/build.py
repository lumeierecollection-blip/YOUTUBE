"""Timing and captions from the chosen voice take. build.py BUILT   (BUILT already holds clips/ from prep_clips.py)"""
import sys,json,re,pathlib
D=pathlib.Path(__file__).parent;O=pathlib.Path(sys.argv[1])
V=json.load(open(D/'voice.json'));W=V['words'];lines=(D/'narration.txt').read_text().strip().split('\n')
assert len(W)==sum(len(l.split()) for l in lines),(len(W),'word count differs from narration')
off=max(0,W[0]['start']-.05)
KEY={'thor','doom','face','spoiler','odinforce','winning','mask','tony','stark','iron','died','hesitated','killed','captain','america','punishment','steve','rogers','heart','reality','loki','dead','x-men','prayed'}
L=[];chunks=[];i=0
for l in lines:
    ws=[]
    for t in l.split():
        w=W[i];i+=1;ws.append(dict(d=t,s=round(w['start']-off,3),k=re.sub('[^a-z]','',t.lower()) in KEY))
    L.append(ws[0]['s']);cur=[]
    for w in ws:
        if cur and (len(cur)==4 or len(' '.join(x['d'] for x in cur+[w]))>20): chunks.append(cur);cur=[]
        cur.append(w)
    chunks.append(cur)
end=round(W[-1]['end']-off,3);dur=round(end+.45,2)
C=[dict(start=0 if n==0 else c[0]['s']-.04,end=chunks[n+1][0]['s']-.04 if n+1<len(chunks) else dur,words=c) for n,c in enumerate(chunks)]
json.dump(dict(lines=L,end=end,dur=dur,offset=round(off,3),chunks=C,clips=json.load(open(O/'clips'/'meta.json'))),open(O/'config.json','w'))
print('duration',dur,L); assert 35<=dur<=46,('duration outside 35-45 s',dur)
