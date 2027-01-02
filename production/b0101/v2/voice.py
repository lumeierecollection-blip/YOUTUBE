"""voice.py films/<id> : read films/<id>/script.json with Gemini Charon (the repo's tts_gemini.py, which also aligns word times).
Up to three reads, keeps the shortest whose words line up. Writes voice.mp3 and words.json beside the script."""
import json, shutil, subprocess, sys, time
D = sys.argv[1]; S = json.load(open(f"{D}/script.json"))
text = " ".join(b["text"] for b in S["beats"]); open("/tmp/narration.txt", "w", encoding="utf-8").write(text)
best = None
for k in (1, 2, 3):
    r = subprocess.run([sys.executable, "src/utils/tts_gemini.py", "--voice", "Charon", "--file", "/tmp/narration.txt", "--mp3", f"/tmp/take{k}.mp3", "--srt", f"/tmp/take{k}.srt", "--words", f"/tmp/take{k}.json"])
    if r.returncode == 0:
        J = json.load(open(f"/tmp/take{k}.json")); W = J["words"] if isinstance(J, dict) else J
        if len(W) == len(text.split()) and (best is None or W[-1]["end"] < best[0]): best = (W[-1]["end"], k, W)
        if best and best[0] <= 50: break
    time.sleep(25)
if not best or best[0] > 70: raise SystemExit(f"no usable Charon read: {best and best[:2]}")
end, k, W = best; shutil.copy(f"/tmp/take{k}.mp3", f"{D}/voice.mp3")
words, beats, i = [], [], 0
for n, b in enumerate(S["beats"]):
    toks = b["text"].split(); got = W[i:i + len(toks)]; i += len(toks)
    words += [{"text": t, "start": w["start"], "end": w["end"], "beat": n} for t, w in zip(toks, got)]
    beats.append({"id": b["id"], "start": got[0]["start"], "end": got[-1]["end"]})
json.dump({"words": words, "beats": beats, "total": round(end + .6, 3)}, open(f"{D}/words.json", "w"), ensure_ascii=False)
print("take", k, "seconds", end)
