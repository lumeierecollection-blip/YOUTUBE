"""voice-words.json -> engine/captions.json: film time (voice trimmed 0.15 s), sentence starts corrected from measured silence ends, 2-4 word cues."""
import json,re,pathlib
D=pathlib.Path(__file__).parent;W=json.load(open(D/'voice-words.json'))['words'];OFF=-.15
fix={36:12.38,37:12.8,38:13.2,39:13.42,40:13.52,41:13.7,43:14.08,0:.24,6:2.66,15:5.12,19:6.30,23:7.88,28:9.67,34:11.55,44:15.12,48:16.30,51:17.44,55:18.56,58:19.88,64:21.57,65:22.07,66:23.04}
cues=["Nobody in *this *film","is *jaywalking.","The *car *industry","hasn't *sold you","that *crime *yet.","It's *1906.","Streets belong","to *everyone.","Then *cars","start *killing people.","*Three *in *four","are on *foot.","In *Cincinnati,","*42,000 sign","to *cap *cars","at *25.","The *car *lobby *wins,","then gets *smarter.","Don't *fix the car.","*Rename the *victim.","A *“jay”","is a *country *fool.","So...","*jaywalker.","By *1925,","it's *law","in *Los *Angeles.","Feels like","*common *sense.","It was a *campaign."]
n={'1906.':3,'1925,':2,'42,000':2,'“jay”':1}
for i,w in enumerate(W): w['start']=fix.get(i,w['start'])
for i in fix:
    if W[i]['end']<=W[i]['start']: W[i]['end']=W[i]['start']+.12
for w in W: w['text']=w['text'].replace("'",''); w['start']=round(w['start']+OFF,3); w['end']=round(w['end']+OFF,3)
i=0;ch=[]
for c in cues:
    ws=[];s=W[i]['start']
    for t in c.split():
        k=t.startswith('*');d=t.lstrip('*');ws.append(dict(d=d,k=k,s=W[i]['start']));i+=n.get(d,1)
    ch.append(dict(start=round(s-.03,3),end=W[i-1]['end'],words=ws))
assert i==len(W),(i,len(W))
for a,b in zip(ch,ch[1:]): a['end']=b['start'] if b['start']-a['end']<.55 else a['end']+.25
ch[-1]['end']+=.2
json.dump(dict(words=W,chunks=ch),open(D/'engine/captions.json','w'),indent=1)
for c in ch: print(c['start'],c['end'],' '.join(w['d'] for w in c['words']))
