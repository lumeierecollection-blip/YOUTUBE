"""Same result as platform/seven/publish-data.sh (sealed files into seven-data), through the contents API, without fetching the whole data branch."""
import sys, os, json, base64, time, urllib.request, urllib.error, pathlib, random
src, dest, msg = sys.argv[1:4]
PART = 12_000_000
for f in list(pathlib.Path(src).iterdir()):
    if f.name.endswith(".tar.enc") and f.stat().st_size > PART:      # large tars go up in parts: cat <name>.tar.enc.p* > <name>.tar.enc
        d = f.read_bytes(); [(f.parent / f"{f.name[:-4]}.p{i // PART:02d}.enc").write_bytes(d[i:i + PART]) for i in range(0, len(d), PART)]; f.unlink()
for f in sorted(pathlib.Path(src).iterdir()):
    assert f.name.endswith(".enc"), f"refusing an unsealed file: {f.name}"
    body = json.dumps(dict(message=msg, branch="seven-data", content=base64.b64encode(f.read_bytes()).decode())).encode()
    for i in range(12):
        try:
            r = urllib.request.Request(f"https://api.github.com/repos/{os.environ['GITHUB_REPOSITORY']}/contents/{dest}/{f.name}", body, {"Authorization": "Bearer " + os.environ["GITHUB_TOKEN"], "Accept": "application/vnd.github+json"}, method="PUT")
            urllib.request.urlopen(r, timeout=300); print("pushed", f.name, f.stat().st_size); break
        except urllib.error.HTTPError as e: print(f.name, e.code, e.read()[:200], flush=True); time.sleep(3 + 4 * i + random.random() * 4)
    else: sys.exit("publish failed")
