"""Takes of the narration on the free Gemini entitlement (plus edge-tts), each transcribed with word timings and judged by a free Gemini text model."""
import sys, os, json, base64, urllib.request, pathlib, re
sys.path.insert(0, os.path.dirname(__file__))
import tts_engines as T
from faster_whisper import WhisperModel
out = pathlib.Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
S = json.load(open(os.path.join(os.path.dirname(__file__), "..", "script.json")))
text = " ".join(l["text"] for l in S["lines"])
STYLE = ("British documentary narrator with a natural southern English accent. Curious, dry, conversational, brisk pace. "
         "Vary the pitch. Slight pause before the word 'salt', lean on 'heavily', let the turn on 'But in 1885' land, and finish quietly.")
W = WhisperModel("small.en", device="cpu", compute_type="int8")
def judge(mp3):
    q = "Listen to this narration. Reply with JSON only: {\"accent\":\"...\",\"british_0_10\":n,\"natural_0_10\":n,\"varied_pitch_0_10\":n,\"defects\":[\"...\"]}"
    b = {"contents": [{"parts": [{"inlineData": {"mimeType": "audio/mpeg", "data": base64.b64encode(open(mp3, "rb").read()).decode()}}, {"text": q}]}], "generationConfig": {"responseMimeType": "application/json"}}
    for m in ["gemini-3.5-flash-lite", "gemini-flash-latest", "gemini-3-flash-preview", "gemini-2.5-flash"]:
        for k in T.gemini_keys():
            try:
                r = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{m}:generateContent", json.dumps(b).encode(), {"x-goog-api-key": k, "Content-Type": "application/json"})
                return {"model": m, **json.loads(json.loads(urllib.request.urlopen(r, timeout=120).read())["candidates"][0]["content"]["parts"][0]["text"])}
            except Exception as e: err = str(e)[:120]
    return {"error": err}
rep = {}
def finish(name, wav, how):
    t = str(out / f"{name}.wav"); T.trim(wav, t)
    import numpy as np, subprocess
    pcm = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", t, "-f", "f32le", "-ar", "16000", "-ac", "1", "-"], capture_output=True).stdout, np.float32)
    seg, _ = W.transcribe(pcm, word_timestamps=True, beam_size=5)
    ws = [dict(w=w.word.strip(), s=round(w.start, 3), e=round(w.end, 3)) for s in seg for w in s.words]
    mp3 = str(out / f"{name}.mp3"); T.sh("ffmpeg", "-y", "-v", "error", "-i", t, "-b:a", "128k", mp3)
    rep[name] = dict(how=how, dur=T.dur(t), n=len(ws), text=" ".join(w["w"] for w in ws), judge=judge(mp3), words=ws)
    print(name, rep[name]["dur"], rep[name]["n"], rep[name]["text"], rep[name]["judge"], flush=True)
TAG = "[British accent, curious documentary narrator, brisk] "
for v, f in [("Charon", "plain"), ("Rasalgethi", "plain"), ("Charon", "tag"), ("Algieba", "tag"), ("Rasalgethi", "tag")]:
    n = f"{v}-{f}"; raw = str(out / f"{n}.raw.wav")
    try: finish(n, raw, T.gemini(v, "", (TAG if f == "tag" else "") + text, raw, style_format="plain"))
    except Exception as e: rep[n] = dict(error=str(e)[:300]); print(n, "ERR", e, flush=True)
for v, r in [("en-GB-RyanNeural", "+15%"), ("en-GB-ThomasNeural", "+14%")]:
    try:
        p = str(out / f"{v}.raw.mp3"); T.edge(v, text, p, r); finish(v, p, dict(engine="edge-tts", rate=r))
    except Exception as e: rep[v] = dict(error=str(e)[:300])
for x in out.glob("*.raw.*"): x.unlink()
(out / "takes.json").write_text(json.dumps(rep, indent=1))
