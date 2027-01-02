#!/usr/bin/env python3
"""One explicit voice per channel (episode.json "voice"), one file per scene, word timings kept.
Engines: edge (edge-tts) or kokoro. There is NO fallback: if the chosen voice fails, the run fails."""
import asyncio, hashlib, json, os, subprocess, sys, time

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
key = sys.argv[1]
d = os.path.join(ROOT, key)
out = os.path.join(d, ".cache", "voice")
os.makedirs(out, exist_ok=True)
ep = json.load(open(os.path.join(d, "episode.json")))
V = ep["voice"]


def dur(p):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))


async def edge(text, path):
    import edge_tts
    words = []
    c = edge_tts.Communicate(text, V["voice"], rate=V.get("rate", "+0%"), pitch=V.get("pitch", "+0Hz"), boundary="WordBoundary")
    with open(path, "wb") as f:
        async for ch in c.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                words.append({"w": ch["text"], "s": ch["offset"] / 1e7, "e": (ch["offset"] + ch["duration"]) / 1e7})
    return words


_kp = None


def kokoro(text, path):
    global _kp
    import numpy as np, soundfile as sf
    from kokoro import KPipeline
    if _kp is None:
        _kp = KPipeline(lang_code="b" if V["voice"][0] == "b" else "a", repo_id="hexgrad/Kokoro-82M")
    parts, words, t = [], [], 0.0
    for r in _kp(text, voice=V["voice"], speed=float(V.get("speed", 1.0))):
        a = r.audio.numpy()
        for tk in (r.tokens or []):
            if tk.start_ts is not None and any(c.isalnum() for c in tk.text):
                words.append({"w": tk.text, "s": t + tk.start_ts, "e": t + (tk.end_ts or tk.start_ts + 0.2)})
        parts.append(a)
        t += len(a) / 24000
    sf.write(path, np.concatenate(parts), 24000)
    return words


timing = {}
for sc in ep["scenes"]:
    text = sc.get("narration", "").strip()
    if not text:
        continue
    h = hashlib.sha1(json.dumps([V, text]).encode()).hexdigest()[:12]
    wav, meta = os.path.join(out, f"{sc['id']}-{h}.wav"), os.path.join(out, f"{sc['id']}-{h}.json")
    if not os.path.exists(meta):
        err = None
        for attempt in range(4):
            try:
                if V["engine"] == "edge":
                    mp3 = wav[:-4] + ".mp3"
                    words = asyncio.run(edge(text, mp3))
                    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp3, "-ar", "48000", "-ac", "1", wav], check=True)
                elif V["engine"] == "kokoro":
                    words = kokoro(text, wav)
                else:
                    sys.exit("voice.engine must be edge or kokoro")
                assert dur(wav) > 0.5 and words, "empty audio or no word timings"
                json.dump({"words": words, "seconds": dur(wav)}, open(meta, "w"))
                err = None
                break
            except Exception as e:  # noqa: BLE001
                err = e
                print(f"{sc['id']} attempt {attempt + 1}: {e}", flush=True)
                time.sleep(5 * (attempt + 1))
        if err:
            sys.exit(f"voice failed for {sc['id']}: {err} (no fallback voice by design)")
    timing[sc["id"]] = {**json.load(open(meta)), "wav": os.path.relpath(wav, d)}
json.dump(timing, open(os.path.join(d, ".cache", "timing.json"), "w"))
print(f"{len(timing)} scenes, {sum(t['seconds'] for t in timing.values()) / 60:.2f} min of narration")
