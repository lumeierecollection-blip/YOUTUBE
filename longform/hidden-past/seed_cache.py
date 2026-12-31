#!/usr/bin/env python3
"""seed_cache.py VOICE_DIR SCRIPT.json CACHE_DIR: hand the narration already synthesised for this film to the shared
pipeline's paragraph cache (key = sha256([voice, style, text])), so no paragraph is requested from Gemini twice."""
import hashlib, json, pathlib, shutil, sys
vd, script, out = pathlib.Path(sys.argv[1]), json.load(open(sys.argv[2], encoding="utf-8")), pathlib.Path(sys.argv[3])
out.mkdir(parents=True, exist_ok=True); index = json.loads((vd / "index.json").read_text()); n = 0
for p in script["paragraphs"]:
    old = vd / index[p["id"]]
    assert (old.parent / (old.name + ".txt")).read_text(encoding="utf-8") == p["text"], f"text changed since synthesis: {p['id']}"
    k = hashlib.sha256(json.dumps([script["voice"], script["style"], p["text"]], ensure_ascii=False).encode()).hexdigest()[:20]
    j = json.loads(pathlib.Path(f"{old}.json").read_text())
    shutil.copy(f"{old}.mp3", out / f"{k}.mp3")
    total = len(j["words"])
    (out / f"{k}.json").write_text(json.dumps({"model": j["source"].split()[1], "text": p["text"], "words": [{"text": w["text"], "start": w["start"], "end": w["end"]} for w in j["words"]], "matched": total, "total": total}))
    n += 1
print("seeded", n, "paragraphs")
