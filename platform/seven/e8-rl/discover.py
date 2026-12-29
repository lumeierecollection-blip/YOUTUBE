"""Discovery (runner only): every logged Giroud / Kane event at World Cup 2018 (Wyscout, CC BY 4.0) + free Commons photos."""
import sys, json, zipfile, io, re, pathlib, collections, urllib.parse
sys.path.insert(0, "platform/seven/hf-library/tools")
from prep import get, dec, FIG, FREE
out = pathlib.Path("work/out"); (out/"photos").mkdir(parents=True, exist_ok=True)
files = {}
for art in json.loads(get(FIG)):
    for f in json.loads(get(f"https://api.figshare.com/v2/articles/{art['id']}"))["files"]: files[f["name"]] = f["download_url"]
def zj(z, hint):
    z = zipfile.ZipFile(io.BytesIO(get(files[z]))); return json.loads(z.read(next(n for n in z.namelist() if hint in n)))
matches, events = zj("matches.zip","World_Cup"), zj("events.zip","World_Cup")
players = {p["wyId"]: p for p in json.loads(get(files["players.json"]))}
teams = {t["wyId"]: dec(t["name"]) for t in json.loads(get(files["teams.json"]))}
nm = {k: dec(p["shortName"]) for k,p in players.items()}
lab = {m["wyId"]: dec(m["label"]) for m in matches}
want = [k for k,n in nm.items() if n in ("O. Giroud","H. Kane")]
res = {"ids": {nm[k]:k for k in want}}
for k in want:
    ev = [e for e in events if e["playerId"]==k]; T=lambda e,t: any(x["id"]==t for x in e["tags"])
    R = {"matches": collections.Counter(lab[e["matchId"]] for e in ev), "by_event": collections.Counter(f"{e['eventName']}/{e['subEventName']}" for e in ev)}
    R["shots"] = [{"id":e["id"],"match":lab[e["matchId"]],"p":e["matchPeriod"],"s":round(e["eventSec"],1),"ev":e["eventName"],"sub":e["subEventName"],"pos":e["positions"],"tags":[t["id"] for t in e["tags"]]} for e in ev if e["eventName"]=="Shot" or e["subEventName"] in("Penalty","Free kick shot")]
    a=[e for e in ev if e["subEventName"]=="Air duel"]; R["air"]={"n":len(a),"won":sum(T(e,703) for e in a),"lost":sum(T(e,701) for e in a),"neutral":sum(T(e,702) for e in a)}
    R["assists"]=[{"id":e["id"],"match":lab[e["matchId"]],"p":e["matchPeriod"],"s":e["eventSec"],"pos":e["positions"],"sub":e["subEventName"],"tags":[t["id"] for t in e["tags"]]} for e in ev if T(e,301) or T(e,302)]
    R["all"]=[[e["id"],lab[e["matchId"]],e["matchPeriod"],round(e["eventSec"],1),e["eventName"],e["subEventName"],[[p["x"],p["y"]] for p in e["positions"]],[t["id"] for t in e["tags"]]] for e in ev]
    mins=[]
    for m in matches:
        for td in m["teamsData"].values():
            fo=td["formation"]; subs=fo["substitutions"] if isinstance(fo["substitutions"],list) else []
            st=any(p["playerId"]==k for p in fo["lineup"]); i=[s["minute"] for s in subs if s["playerIn"]==k]; o=[s["minute"] for s in subs if s["playerOut"]==k]
            if st or i: mins.append([dec(m["label"]),"start" if st else f"in {i}",f"out {o}" if o else "full",m["duration"]])
    R["minutes"]=mins; res[nm[k]]=R
# air-duel ranking and France goals with the 10 events before
air=collections.Counter(); 
for e in events:
    if e["subEventName"]=="Air duel" and any(t["id"]==703 for t in e["tags"]): air[nm.get(e["playerId"],"?")]+=1
res["air_won_rank"]=air.most_common(15)
res["shots_rank"]=[(p,n) for p,n in collections.Counter(nm.get(e["playerId"],"?") for e in events if e["eventName"]=="Shot").most_common(15)]
fr=next(k for k,n in teams.items() if n=="France"); g=[]
evs=sorted(events,key=lambda e:(e["matchId"],e["matchPeriod"],e["eventSec"]))
for i,e in enumerate(evs):
    if e["teamId"]==fr and any(t["id"]==101 for t in e["tags"]) and e["eventName"] in("Shot","Free Kick"):
        g.append({"match":lab[e["matchId"]],"build":[[x["id"],teams.get(x["teamId"]),nm.get(x["playerId"]),x["matchPeriod"],round(x["eventSec"],1),x["eventName"],x["subEventName"],[[p["x"],p["y"]] for p in x["positions"]],[t["id"] for t in x["tags"]]] for x in evs[max(0,i-14):i+1]]})
res["france_goals"]=g
json.dump(res,open(out/"data.json","w"),ensure_ascii=False,indent=0)
A="https://commons.wikimedia.org/w/api.php?"; rows=[]; seen=set()
for tag,qs in {"giroud":["Olivier Giroud 2018","Giroud France World Cup 2018","Giroud Croatia final 2018"],"kane":["Harry Kane 2018 World Cup","Harry Kane England 2018","Harry Kane Croatia 2018"],
               "trophy":["France World Cup 2018 trophy celebration","France champions du monde 2018 Luzhniki"],"mbappe":["Mbappé France Croatia 2018"],"griezmann":["Griezmann France 2018 World Cup"]}.items():
    for q in qs:
        js=json.loads(get(A+urllib.parse.urlencode({"action":"query","generator":"search","gsrsearch":q,"gsrnamespace":6,"gsrlimit":30,"prop":"imageinfo","iiprop":"url|size|extmetadata","iiurlwidth":500,"format":"json"})))
        for p in (js.get("query",{}).get("pages",{}) or {}).values():
            if p["title"] in seen or not re.search(r"\.(jpe?g|png|webm|ogv)$",p["title"],re.I): continue
            seen.add(p["title"]); ii=p["imageinfo"][0]; md=ii.get("extmetadata",{}); v=lambda k: re.sub(r"<[^>]+>","",(md.get(k) or {}).get("value","")).strip()
            if not FREE.match(v("LicenseShortName")): continue
            rows.append({"tag":tag,"title":p["title"],"w":ii["width"],"h":ii["height"],"lic":v("LicenseShortName"),"by":v("Artist")[:80],"date":v("DateTimeOriginal")[:30],"desc":v("ImageDescription")[:140],"thumb":(ii.get("thumburl") or "").split("?")[0],"url":ii["url"]})
import time
for i,r in enumerate(rows):
    if i<110 and r["thumb"]:
        try: (out/"photos"/f"{i:03d}.jpg").write_bytes(get(r["thumb"],3))
        except Exception as e: r["err"]=str(e)
        time.sleep(.5)
json.dump(rows,open(out/"photos.json","w"),ensure_ascii=False,indent=0)
