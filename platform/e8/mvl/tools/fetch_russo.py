"""Free-licence portraits of Joe Russo from Wikimedia Commons, with licence metadata."""
import json,sys,os,urllib.request,urllib.parse
out=sys.argv[1]; os.makedirs(out,exist_ok=True); UA={"User-Agent":"e8-asset-fetch/1.0 (educational video pipeline)"}
def get(u): return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=60).read()
A="https://commons.wikimedia.org/w/api.php?"; rec=[]; seen=set()
for q in ["Joe Russo Gage Skidmore","Anthony Joe Russo Comic-Con","Joe Russo director 2024","Russo brothers San Diego Comic-Con"]:
    r=json.loads(get(A+urllib.parse.urlencode(dict(action="query",generator="search",gsrnamespace=6,gsrsearch=q,gsrlimit=12,prop="imageinfo",iiprop="url|extmetadata|size",iiurlwidth=1400,format="json"))))
    for p in r.get("query",{}).get("pages",{}).values():
        if p["title"] in seen or not p["title"].lower().endswith((".jpg",".jpeg",".png")): continue
        seen.add(p["title"]); i=p["imageinfo"][0]; m=i["extmetadata"]; f=f"r{len(rec):02d}.jpg"
        try: open(f"{out}/{f}","wb").write(get(i.get("thumburl") or i["url"]))
        except Exception as e: print(e); continue
        rec.append(dict(file=f,title=p["title"],page=i["descriptionurl"],licence=m.get("LicenseShortName",{}).get("value"),artist=m.get("Artist",{}).get("value"),date=m.get("DateTimeOriginal",{}).get("value"),desc=m.get("ImageDescription",{}).get("value","")[:200])); print(rec[-1])
json.dump(rec,open(out+"/russo.json","w"),indent=1)
