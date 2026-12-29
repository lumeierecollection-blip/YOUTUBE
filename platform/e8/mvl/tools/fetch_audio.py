"""Music (Kevin MacLeod, incompetech, CC BY 4.0) and CC0/CC BY sound effects found through Openverse. Records every source."""
import json,sys,os,urllib.request,urllib.parse,time
out=sys.argv[1]; os.makedirs(out,exist_ok=True); UA={"User-Agent":"Mozilla/5.0 (compatible; e8-asset-fetch/1.0)"}
def get(u,t=90): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=t).read()
rec=[]
for n in ["Static Motion","Decoherence","Dark Times","Ossuary 6 - Air","Lightless Dawn","Long Note Three","Gathering Darkness","Darkest Child","Echoes of Time v2","Crypto","Private Reflection","Rising Tide"]:
    u="https://incompetech.com/music/royalty-free/mp3-royaltyfree/"+urllib.parse.quote(n)+".mp3"
    try:
        b=get(u); f="music-"+n.replace(" ","_")+".mp3"; open(f"{out}/{f}","wb").write(b); rec.append(dict(file=f,title=n,creator="Kevin MacLeod",licence="CC BY 4.0",url=u,page="https://incompetech.com/music/royalty-free/"))
    except Exception as e: rec.append(dict(title=n,url=u,error=str(e)))
Q={"chalk":"chalk writing blackboard","surge":"electric power surge","boom":"cinematic low boom","blast":"explosion deep","zap":"electric spark arc","riser":"tension riser","tape":"tape rewind","glass":"glass shatter","knock":"door knock wood","drone":"power down","gavel":"gavel","whoosh":"deep whoosh slow","heart":"heartbeat single","click":"projector slide click"}
for k,q in Q.items():
    try:
        r=json.loads(get("https://api.openverse.org/v1/audio/?"+urllib.parse.urlencode(dict(q=q,license="cc0,by",source="freesound",page_size=12))))["results"]
    except Exception as e: rec.append(dict(kind=k,error=str(e))); time.sleep(5); continue
    n=0
    for x in r:
        d=(x.get("duration") or 0)/1000
        if not 0.15<d<14: continue
        try: b=get(x["url"])
        except Exception as e: continue
        f=f"sfx-{k}-{n}.mp3"; open(f"{out}/{f}","wb").write(b)
        rec.append(dict(file=f,kind=k,title=x["title"],creator=x["creator"],licence=x["license"]+" "+str(x.get("license_version")),licence_url=x.get("license_url"),page=x["foreign_landing_url"],url=x["url"],duration=d)); n+=1
        if n==4: break
    time.sleep(3)
json.dump(rec,open(f"{out}/audio-sources.json","w"),indent=1)
for r in rec: print(r.get("file"),r.get("title"),r.get("licence"),r.get("duration"),r.get("error"))
