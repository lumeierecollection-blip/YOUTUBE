#!/usr/bin/env python3
"""Diagnostic (issue 39): which way of giving Gemini TTS a style makes it speak ONLY the script?
Same voice, model and three lines in each format; speech recognition counts the words spoken. Picks nothing.
usage: gemini-formats.py <script.json> <voice-lock.json> <outdir>"""
import json, os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "heart"))
import tts_engines as T  # noqa: E402

S, L, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), sys.argv[3]
os.makedirs(out, exist_ok=True)
text = " ".join(s["text"] for s in S["sentences"] if s["id"] in ("s1", "s4", "s8")).replace("lub-dub", "lub dub")
res = []
for fmt in ("director", "system", "plain"):
    r = {"format": fmt}
    try:
        raw = os.path.join(out, f"{fmt}.wav"); r.update(T.gemini(L["voice"], L.get("style", ""), text, raw, L.get("model", T.GEMINI_MODEL), fmt))
        heard = T.whisper_words(raw)
        r.update(words_in_script=len(T.words(text)), words_heard=sum(len(T.words(w["text"])) for w in heard),
                 heard=" ".join(w["text"].strip() for w in heard), seconds=round(T.dur(raw), 2))
        T.loudnorm(raw, raw + ".n.wav")
        T.sh("ffmpeg", "-y", "-v", "error", "-i", raw + ".n.wav", "-c:a", "libmp3lame", "-b:a", "160k", os.path.join(out, f"rasalgethi-{fmt}.mp3"))
    except Exception as e:  # noqa: BLE001
        r["error"] = f"{type(e).__name__}: {e}"[-400:]
    print(json.dumps(r), flush=True); res.append(r)
json.dump(res, open(os.path.join(out, "formats.json"), "w"), indent=1)
