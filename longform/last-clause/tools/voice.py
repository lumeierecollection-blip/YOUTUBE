"""Narration: one Gemini TTS request per script section, cached by hash, aligned with faster-whisper.
usage: voice.py OUT_DIR CACHE_DIR   (runs on GitHub Actions). No fallback voice: a section that fails is recorded and the run stops
after trying the others, so finished sections stay cached for the next run."""
import hashlib, json, os, re, subprocess, sys, time, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "src" / "utils"))
import tts_gemini as G  # noqa: E402

HERE = pathlib.Path(__file__).resolve().parents[1]
out, cache = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True); cache.mkdir(parents=True, exist_ok=True)
S = json.loads((HERE / "script.json").read_text())
V = S["voice"]
LEAD, GAP, TAIL = 0.6, 0.9, 3.0
SR = 48000


def pcm(path):
    return subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"],
                          capture_output=True, check=True).stdout


done, failed = [], []
for sec in S["sections"]:
    text = " ".join(s["t"] for s in sec["sentences"])
    key = hashlib.sha256(f"{V['name']}|{V['style']}|{text}".encode()).hexdigest()[:20]
    mp3, meta = cache / f"{key}.mp3", cache / f"{key}.json"
    if not (mp3.exists() and meta.exists()):
        try:
            if not mp3.exists():
                for attempt in range(3):
                    try:
                        mime, data, model = G.synth(text, V["name"], V["style"]); break
                    except RuntimeError:
                        if attempt == 2:
                            raise
                        time.sleep(65)  # free-tier per-minute limit, shared by six channels
                G.to_mp3(mime, data, str(mp3))
                (cache / f"{key}.model").write_text(model)
                time.sleep(20)
            words, matched, total = G.align(str(mp3), text)
            cut = G.lead_cut(words[0]["start"])
            if cut:
                t = str(mp3) + ".c.mp3"
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{cut:.3f}", "-i", str(mp3), "-b:a", "192k", t], check=True)
                os.replace(t, mp3); words, matched, total = G.align(str(mp3), text)
            meta.write_text(json.dumps({"words": words, "matched": matched, "total": total,
                                        "model": (cache / f"{key}.model").read_text()}))
        except Exception as e:  # recorded, not hidden
            print("FAILED", sec["id"], e, flush=True); failed.append(sec["id"]); continue
    done.append((sec, mp3, json.loads(meta.read_text())))
    m = done[-1][2]
    print(sec["id"], "aligned", m["matched"], "/", m["total"], m["model"], flush=True)

if failed:
    sys.exit(f"narration incomplete, failed sections: {failed} (cached sections are kept)")

audio = bytearray(b"\0\0" * int(LEAD * SR))
timing = {"voice": V["name"], "sections": {}, "sentences": {}}
for sec, mp3, m in done:
    t0 = len(audio) / 2 / SR
    seg = pcm(mp3); audio += seg
    words = [{"w": w["text"], "s": round(w["start"] + t0, 3), "e": round(w["end"] + t0, 3)} for w in m["words"]]
    i = 0
    for n, s in enumerate(sec["sentences"], 1):
        k = len([t for t in re.findall(r"\S+", s["t"]) if G.norm(t)])
        ws = words[i:i + k]; i += k
        timing["sentences"][f"{sec['id']}.{n}"] = {"s": ws[0]["s"], "e": ws[-1]["e"], "words": ws}
    timing["sections"][sec["id"]] = {"s": round(t0, 3), "e": round(len(audio) / 2 / SR, 3), "model": m["model"],
                                     "aligned": f"{m['matched']}/{m['total']}"}
    audio += b"\0\0" * int(GAP * SR)
audio += b"\0\0" * int((TAIL - GAP) * SR)
timing["total"] = round(len(audio) / 2 / SR, 3)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "s16le", "-ac", "1", "-ar", str(SR), "-i", "-", str(out / "voice.wav")],
               input=bytes(audio), check=True)
(out / "timing.json").write_text(json.dumps(timing, indent=1))
print("total", timing["total"])
