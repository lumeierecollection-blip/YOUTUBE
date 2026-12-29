"""Free-licence portraits of Joe Russo from Wikimedia Commons, with licence metadata."""
import json,sys,os,urllib.request,urllib.parse
out=sys.argv[1]; os.makedirs(out,exist_ok=True); UA={"User-Agent":"e8-asset-fetch/1.0 (educational video pipeline)"}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
A="https://commons.wikimedia.org/w/api.php?"; rec=[]; seen=set()
J=dict(prop="imageinfo",iiprop="url|extmetadata|size",iiurlwidth=1400,format="json",action="query")
qs=[dict(generator="categorymembers",gcmtitle="Category:"+c,gcmtype="file",gcmlimit=30) for c in ("Joe Russo","Anthony and Joe Russo","Russo brothers","Anthony Russo","Joe Russo (director)")]
qs+=[dict(generator="images",titles=t,gimlimit=20) for t in ()]
try:
    w=json.loads(get("https://en.wikipedia.org/w/api.php?"+urllib.parse.urlencode(dict(action="query",titles="Joe Russo|Russo brothers|Anthony and Joe Russo",redirects=1,prop="images",imlimit=30,format="json"))))
    for pg in w["query"]["pages"].values():
        for im in pg.get("images",[]):
            if im["title"].lower().endswith((".jpg",".jpeg",".png")): qs.append(dict(titles=im["title"]))
    print("wiki images",[q.get("titles") for q in qs if "titles" in q])
except Exception as e: print("wiki",e)
qs+=[dict(generator="search",gsrnamespace=6,gsrsearch='intitle:"Joe Russo"',gsrlimit=20),dict(generator="search",gsrnamespace=6,gsrsearch='"Russo" "Avengers" Skidmore',gsrlimit=15)]
for q in qs:
    try: r=json.loads(get(A+urllib.parse.urlencode({**J,**q})))
    except Exception as e: print(q,e); continue
    for p in r.get("query",{}).get("pages",{}).values():
        if p["title"] in seen or not p["title"].lower().endswith((".jpg",".jpeg",".png")): continue
        seen.add(p["title"]); i=(p.get("imageinfo") or [None])[0]
        if not i: continue
        m=i["extmetadata"]; f=f"r{len(rec):02d}.jpg"
        try: open(f"{out}/{f}","wb").write(get(i.get("thumburl") or i["url"]))
        except Exception as e: print(e); continue
        rec.append(dict(file=f,title=p["title"],page=i["descriptionurl"],licence=m.get("LicenseShortName",{}).get("value"),artist=m.get("Artist",{}).get("value"),date=m.get("DateTimeOriginal",{}).get("value"),desc=m.get("ImageDescription",{}).get("value","")[:200])); print(rec[-1])
json.dump(rec,open(out+"/russo.json","w"),indent=1)
