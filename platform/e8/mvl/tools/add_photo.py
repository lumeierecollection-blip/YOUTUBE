"""Cut out the free-licence portrait of Joe Russo and add it to clips/meta.json as the 'russo' clip.
Photo: "Joe Russo by Gage Skidmore.jpg", Wikimedia Commons, CC BY-SA 3.0 (credit required)."""
import sys,json,os,io,time,urllib.request
from PIL import Image,ImageFilter
from rembg import remove,new_session
O=sys.argv[1]; U="https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7c/Joe_Russo_by_Gage_Skidmore.jpg/960px-Joe_Russo_by_Gage_Skidmore.jpg"
for i in range(6):
    try: b=urllib.request.urlopen(urllib.request.Request(U,headers={"User-Agent":"e8-asset-fetch/1.0 (video pipeline)"}),timeout=60).read(); break
    except Exception as e: print(e); time.sleep(20*(i+1))
else: raise SystemExit("portrait not fetched")
im=Image.open(io.BytesIO(b)).convert("RGB"); w,h=im.size; im=im.crop((0,0,w,int(h*.70)))   # above the table clutter
a=remove(im,session=new_session("isnet-general-use"),only_mask=True).filter(ImageFilter.GaussianBlur(1.2)); im.putalpha(a)
os.makedirs(f"{O}/russo",exist_ok=True); im.save(f"{O}/russo/001.webp",quality=92); im.convert("RGB").save(f"{O}/russo/001.jpg",quality=92)
m=json.load(open(f"{O}/meta.json")); m["russo"]={"n":1,"asp":im.width/im.height,"matte":True}; json.dump(m,open(f"{O}/meta.json","w"),indent=1)
