# tries hook layouts through HOOks' own face detector settings before spending a full render on them
import io, json, time, urllib.parse, urllib.request
import cv2, numpy as np
from PIL import Image, ImageEnhance
from rembg import remove, new_session

UA = {"user-agent": "generic-media-fetcher/1.0"}
assets = json.load(open("channels.json", encoding="utf-8"))["rl"]["assets"]

def get(u):
    for i in range(5):
        try:
            return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=90).read()
        except Exception as e:
            print("retry", e)
            time.sleep(20 * (i + 1))
    raise SystemExit("fetch failed")

def photo(key):
    q = urllib.parse.urlencode(dict(action="query", format="json", titles="File:" + assets[key]["commons"], prop="imageinfo", iiprop="url", iiurlwidth=1920))
    i = next(iter(json.loads(get("https://commons.wikimedia.org/w/api.php?" + q))["query"]["pages"].values()))["imageinfo"][0]
    time.sleep(3)
    return Image.open(io.BytesIO(get(i.get("thumburl") or i["url"]))).convert("RGB")

session = new_session("birefnet-portrait")

def cut(im):
    im = remove(im, session=session)
    return im.crop(im.getchannel("A").point(lambda a: 255 if a > 20 else 0).getbbox())

def env(key, dim):
    bg = photo(key)
    k = max(1920 / bg.height, 1080 / bg.width)
    bg = bg.resize((int(bg.width * k), int(bg.height * k)))
    x = (bg.width - 1080) // 2
    return ImageEnhance.Brightness(bg.crop((x, 0, x + 1080, 1920))).enhance(dim)

bgs = {"stadium": env("stadium", 0.65), "inside": env("inside", 0.55), "party": env("party", 0.5), "dark": Image.new("RGB", (1080, 1920), (14, 12, 16))}
casc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
for key in ("face", "messi"):
    c = cut(photo(key))
    for h in (900, 1000, 1100, 1200, 1300, 1400, 1600, 2000, 2100, 2200):
        r = c.resize((int(c.width * h / c.height), h))
        for top in (280, 340, 400, 500, 620, 700):
            for name, b in bgs.items():
                hits = []
                for x in (440, 480, 500, 520, 540, 560, 580, 600, 640):
                    f = b.copy()
                    f.paste(r, (x - r.width // 2, top), r)
                    g = cv2.resize(cv2.cvtColor(np.array(f), cv2.COLOR_RGB2GRAY), (320, 240))
                    found = casc.detectMultiScale(g, scaleFactor=1.1, minNeighbors=4, minSize=(30, 30))
                    # only count a box that sits on the upper part of the cut-out, where the head is
                    hits.append(int(any(abs((bx + bw / 2) * 1080 / 320 - x) < 220 and top - 60 < (by + bh / 2) * 8 < top + h * 0.45 for bx, by, bw, bh in found)))
                if sum(hits) >= 3:
                    print("HIT", key, "h", h, "top", top, name, "n", sum(hits), hits)
print("done")
