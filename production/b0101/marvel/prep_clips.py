"""Cut the official Disney trailer shots to vertical crops at 30 fps and matte the figures (rembg, isnet-general-use)."""
import json,subprocess,os,sys,glob
C=json.load(open(sys.argv[1])); V=sys.argv[2]; O=sys.argv[3]
only=sys.argv[4:] or list(C)
for k in only:
    c=C[k]; d=f"{O}/{k}"; os.makedirs(d,exist_ok=True); [os.remove(f) for f in glob.glob(d+"/*")]
    ch=c.get("h",804); w=int(ch*c["asp"])//2*2; w=min(w,1920); x=int(max(0,min(1920-w,1920*c["cx"]-w/2)))
    H=1608 if c["asp"]<1 else 1206
    vf=f"crop=1920:804:0:138,crop={w}:{ch}:{x}:0,scale=-2:{H}:flags=lanczos,unsharp=5:5:0.7:5:5:0"+("," + c["grade"] if c.get("grade") else "")+",fps=30"
    subprocess.run(["ffmpeg","-v","error","-y","-ss",str(c["a"]),"-to",str(c["b"]),"-i",f"{V}/{c['v']}.mp4","-vf",vf,"-q:v","3",d+"/%03d.jpg"],check=True)
    n=len(glob.glob(d+"/*.jpg")); print(k,n,w,x,flush=True); c["n"]=n
    if c.get("matte"):
        from rembg import remove,new_session
        from PIL import Image,ImageFilter
        s=globals().setdefault("S",{}); m=c.get("model","isnet-general-use")
        if m not in s: s[m]=new_session(m)
        for f in sorted(glob.glob(d+"/*.jpg")):
            im=Image.open(f); a=remove(im,session=s[m],only_mask=True).filter(ImageFilter.GaussianBlur(1.2)); im.putalpha(a); im.save(f[:-3]+"webp",quality=90)
json.dump(C,open(O+"/meta.json","w"),indent=1)
