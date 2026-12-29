"""Runner only: free Commons photo candidates (licence re-read) for the Rival Lines Short; sealed contact material."""
import sys, json, re, pathlib, urllib.parse, time
sys.path.insert(0, "platform/seven/hf-library/tools")
from prep import get, FREE
out = pathlib.Path("work/out"); (out/"photos").mkdir(parents=True, exist_ok=True)
A="https://commons.wikimedia.org/w/api.php?"; rows=[]; seen=set()
def call(p):
    for i in range(7):
        js=json.loads(get(A+urllib.parse.urlencode(p)))
        if "error" not in js: return js
        print("busy", js["error"].get("code")); time.sleep(15*(i+1))
    return {}
def take(tag, js):
    for p in (js.get("query",{}).get("pages",{}) or {}).values():
        if p["title"] in seen or not re.search(r"\.(jpe?g|png|webm|ogv)$",p["title"],re.I) or "imageinfo" not in p: continue
        seen.add(p["title"]); ii=p["imageinfo"][0]; md=ii.get("extmetadata",{}); v=lambda k: re.sub(r"<[^>]+>","",(md.get(k) or {}).get("value","")).strip()
        if not FREE.match(v("LicenseShortName")): continue
        rows.append({"tag":tag,"title":p["title"],"w":ii["width"],"h":ii["height"],"lic":v("LicenseShortName"),"by":v("Artist")[:80],"date":v("DateTimeOriginal")[:30],"desc":v("ImageDescription")[:200],"thumb":(ii.get("thumburl") or "").split("?")[0],"url":ii["url"]})
I={"prop":"imageinfo","iiprop":"url|size|extmetadata","iiurlwidth":500,"format":"json"}
for tag,c in [("kane","Category:Harry Kane in 2018"),("kane","Category:Harry Kane"),("kane","Category:Harry Kane with the England national football team"),("semi","Category:Croatia v England, 2018 FIFA World Cup"),("semi","Category:2018 FIFA World Cup Semi-finals"),
              ("giroud","Category:Olivier Giroud in 2018"),("giroud","Category:Olivier Giroud with the France national football team"),("giroud","Category:Olivier Giroud"),
              ("final","Category:2018 FIFA World Cup Final"),("final","Category:France v Croatia (2018 FIFA World Cup)"),("arg","Category:France v Argentina (2018 FIFA World Cup)"),("bel","Category:France v Belgium (2018 FIFA World Cup)")]:
    js=call({"action":"query","generator":"categorymembers","gcmtitle":c,"gcmtype":"file","gcmlimit":60,**I}); n=len(rows); take(tag,js); print(c,len(rows)-n)
for tag,q in [("kane","Harry Kane England World Cup"),("kane","Harry Kane 2018"),("trophy","France World Cup trophy 2018 final Tasnim"),("mbappe","Mbappé Argentina 2018 World Cup"),("arg","Argentina vs France 2018 World Cup")]:
    js=call({"action":"query","generator":"search","gsrsearch":q,"gsrnamespace":6,"gsrlimit":40,**I}); n=len(rows); take(tag,js); print(q,len(rows)-n)
for i,r in enumerate(rows[:200]):
    if r["thumb"]:
        try: (out/"photos"/f"{i:03d}.jpg").write_bytes(get(r["thumb"],3))
        except Exception as e: r["err"]=str(e)
        time.sleep(.4)
json.dump(rows,open(out/"photos.json","w"),ensure_ascii=False,indent=0)
