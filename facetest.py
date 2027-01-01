# HOOks' own face detector settings, run on the rendered frames
import glob, collections, cv2
casc = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
hits = collections.defaultdict(list)
for f in sorted(glob.glob("facetest/*.jpg")):
    shot, h, top, x = f.split("/")[-1][:-4].split("_")
    g = cv2.resize(cv2.cvtColor(cv2.imread(f), cv2.COLOR_BGR2GRAY), (320, 240))
    found = casc.detectMultiScale(g, scaleFactor=1.1, minNeighbors=4, minSize=(30, 30))
    boxes = [(int((a + c / 2) * 1080 / 320), int((b + d / 2) * 8), int(c * 1080 / 320)) for a, b, c, d in found]
    hits[(shot, h, top)].append((x, boxes))
for k, v in hits.items():
    if any(b for _, b in v):
        print("HIT", k, v)
print("done")
