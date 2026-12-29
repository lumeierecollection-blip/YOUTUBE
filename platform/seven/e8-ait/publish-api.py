"""Add a folder of sealed files to seven-data through the git data API: no clone of the very large branch, and a race only costs a re-parented commit.
usage: publish-api.py SRC DEST MESSAGE   (GITHUB_TOKEN, GITHUB_REPOSITORY)"""
import base64, json, os, pathlib, sys, time, urllib.request, urllib.error
R = f"https://api.github.com/repos/{os.environ['GITHUB_REPOSITORY']}/git/"
def call(m, p, d=None):
    q = urllib.request.Request(R + p, method=m, data=json.dumps(d).encode() if d else None,
        headers={"Authorization": "Bearer " + os.environ["GITHUB_TOKEN"], "Accept": "application/vnd.github+json"})
    for k in range(4):
        try:
            return json.loads(urllib.request.urlopen(q, timeout=300).read())
        except urllib.error.HTTPError as e:
            if e.code < 500 or k == 3:
                raise
            print("server error, retry", e.code); time.sleep(5 * (k + 1))
src, dest, msg = sys.argv[1:4]
assert dest.startswith("eight/ait/")
P = 18_000_000   # the API refuses large blobs: files are stored in parts (name.p00, name.p01 ...), joined again on download
tree = []
for f in sorted(pathlib.Path(src).glob("*.enc")):
    data = f.read_bytes(); parts = [data[i:i + P] for i in range(0, len(data), P)]
    for i, d in enumerate(parts):
        n = f.name if len(parts) == 1 else f"{f.name}.p{i:02d}"
        tree.append({"path": f"{dest}/{n}", "mode": "100644", "type": "blob", "sha": call("POST", "blobs", {"encoding": "base64", "content": base64.b64encode(d).decode()})["sha"]})
assert tree, "nothing sealed"
for i in range(12):
    head = call("GET", "ref/heads/seven-data")["object"]["sha"]
    t = call("POST", "trees", {"base_tree": call("GET", f"commits/{head}")["tree"]["sha"], "tree": tree})["sha"]
    c = call("POST", "commits", {"message": msg, "tree": t, "parents": [head]})["sha"]
    try:
        call("PATCH", "refs/heads/seven-data", {"sha": c, "force": False}); print("published", dest); break
    except urllib.error.HTTPError as e:
        print("race, retry", i, e.code); time.sleep(2 + i)
else:
    sys.exit("publish failed")
