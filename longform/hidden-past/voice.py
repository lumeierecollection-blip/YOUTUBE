#!/usr/bin/env python3
"""One Gemini TTS request per paragraph, cached by hash of (voice, style, text). Unchanged paragraphs are never re-synthesised."""
import hashlib, json, os, subprocess, sys, time
script = json.load(open(sys.argv[1], encoding="utf-8")); out = sys.argv[2]; os.makedirs(out, exist_ok=True)
index, failed = {}, []
for p in script["paragraphs"]:
    h = hashlib.sha256(f"{script['voice']}|{script['style']}|{p['text']}".encode()).hexdigest()[:12]
    base = f"{out}/{p['id']}-{h}"; index[p["id"]] = f"{p['id']}-{h}"
    if os.path.exists(base + ".json"):
        print("cached", p["id"]); continue
    open(base + ".txt", "w", encoding="utf-8").write(p["text"])
    cmd = [sys.executable, "src/utils/tts_gemini.py", "--voice", script["voice"], "--style", script["style"], "--file", base + ".txt", "--mp3", base + ".mp3", "--srt", base + ".srt", "--words", base + ".json"]
    for attempt in range(3):
        if subprocess.run(cmd).returncode == 0: break
        time.sleep(40 * (attempt + 1))
    else:
        failed.append(p["id"]); continue
    time.sleep(8)
json.dump(index, open(f"{out}/index.json", "w"), indent=1)
if failed: sys.exit("TTS failed (quota or alignment) for: " + " ".join(failed))
