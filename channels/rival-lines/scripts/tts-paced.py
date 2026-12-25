"""Paced narration for Rival Lines: one TTS call per sentence, rate and pitch by the sentence's role, pauses by what follows.
usage: python tts-paced.py <episode_dir> <pacing.json> <fit|natural> [profile.json]
Reads <episode_dir>/script.json (the approved text, never changed here), writes <episode_dir>/audio/narration.mp3 and
audio/timing.json in the same format as tts-beats.py (beats with t0/t1 and word times relative to the beat), plus a
'sentences' list (role, rate, pause after) for the pacing report. Graphics and captions are cued from those word times, so they
follow the new timing with no other change.

Why per sentence: the pilot ran tts-beats.py at +35% with the same 0.12 s gap after every beat, so every sentence had the same
speed and the joins ignored meaning. Here a list of figures reads briskly, a sentence with several numbers slows down, a
conclusion is slower and a little lower, and the silence after each sentence depends on whether the next one continues the idea,
starts a new beat or delivers the point. Fails if a sentence returns no word boundaries."""
import asyncio, json, os, re, shutil, subprocess, sys, tempfile
import edge_tts

ep, pacing_path, variant = sys.argv[1], sys.argv[2], sys.argv[3]
here = os.path.dirname(os.path.abspath(__file__))
profile = json.load(open(sys.argv[4] if len(sys.argv) > 4 else os.path.join(here, "..", "audio", "pacing-profile.json")))
pacing = json.load(open(pacing_path))
script = json.load(open(os.path.join(ep, "script.json"), encoding="utf8"))
voice = os.environ.get("TTS_VOICE", profile["voice"])
P = profile["pauses_s"]; scale = P["natural_scale"] if variant == "natural" else 1.0
out_dir = os.path.join(ep, "audio"); os.makedirs(out_dir, exist_ok=True)


def sentences(text):
    parts = re.findall(r"[^.?!]+[.?!]+|[^.?!]+$", text.strip())
    return [p.strip() for p in parts if p.strip()]


async def synth(text, mp3, rate, pitch):
    last = None
    for attempt in range(4):
        try:
            words = []
            com = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
            with open(mp3, "wb") as f:
                async for ch in com.stream():
                    if ch["type"] == "audio":
                        f.write(ch["data"])
                    elif ch["type"] == "WordBoundary":
                        words.append((ch["offset"] / 1e7, (ch["offset"] + ch["duration"]) / 1e7, ch["text"]))
            if words:
                return words
            last = "no word boundaries"
        except Exception as e:
            last = repr(e)
        await asyncio.sleep(2 + attempt * 2)
    sys.exit(f"tts failed for: {text[:60]!r}: {last}")


def run(*a):
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", *a], check=True)


async def main():
    tmp = tempfile.mkdtemp()
    beats = [b for b in script["beats"] if b.get("text")]
    plan = []
    for b in beats:
        ss = sentences(b["text"])
        roles = pacing["beats"].get(b["id"], [])
        for j, s in enumerate(ss):
            r = roles[j] if j < len(roles) else {"role": "question" if s.endswith("?") else "statement"}
            plan.append({"beat": b["id"], "j": j, "text": s, **r})
    parts, timing, sent_out, clock = [], {}, [], 0.0
    for k, s in enumerate(plan):
        role = profile["roles"][s["role"]]
        rate, pitch = role[variant], role.get("pitch", "+0Hz")
        mp3 = os.path.join(tmp, f"s{k}.mp3")
        ws = await synth(s["text"], mp3, rate, pitch)
        lead = max(0.0, ws[0][0] - profile["trim_s"]["lead"])
        length = ws[-1][1] + profile["trim_s"]["tail"] - lead
        wav = os.path.join(tmp, f"s{k}.wav")
        run("-ss", f"{lead:.3f}", "-t", f"{length:.3f}", "-i", mp3, "-af", "afade=t=out:st=%.3f:d=0.03" % max(0, length - 0.03), "-ar", "24000", "-ac", "1", wav)
        parts.append(wav)
        bt = timing.setdefault(s["beat"], {"id": s["beat"], "t0": round(clock, 3), "words": []})
        for a, z, w in ws:
            bt["words"].append({"t0": round(clock + a - lead - bt["t0"], 3), "t1": round(clock + z - lead - bt["t0"], 3), "w": w})
        bt["t1"] = round(clock + length, 3)
        t0s = clock
        clock += length
        pause = 0.0
        if k < len(plan) - 1:
            nx = plan[k + 1]
            if nx.get("pause_before"):
                pause = P[nx["pause_before"]]
            elif nx["beat"] != s["beat"]:
                pause = P[pacing.get("beat_pause_before", {}).get(nx["beat"], "after_question" if s["text"].endswith("?") else "new_beat")]
            elif s["role"] == "list" and nx["role"] == "list":
                pause = P["in_list"]
            elif nx["role"] == "conclusion" and s["role"] != "conclusion":
                pause = P["before_conclusion"]
            elif s["text"].endswith("?"):
                pause = P["after_question"]
            else:
                pause = P["same_beat"]
            pause = round(pause * scale, 3)
            sil = os.path.join(tmp, f"g{k}.wav")
            run("-f", "lavfi", "-i", "anullsrc=r=24000:cl=mono", "-t", f"{pause:.3f}", sil)
            parts.append(sil)
            clock += pause
        sent_out.append({"beat": s["beat"], "text": s["text"], "role": s["role"], "rate": rate, "pitch": pitch, "t0": round(t0s, 3), "t1": round(t0s + length, 3), "pause_after": pause, "words": len(ws)})
    lst = os.path.join(tmp, "list.txt")
    with open(lst, "w") as f:
        for p in parts:
            f.write("file '" + p.replace(os.sep, "/") + "'\n")
    run("-f", "concat", "-safe", "0", "-i", lst, "-ar", "44100", "-b:a", "160k", os.path.join(out_dir, "narration.mp3"))
    order = [b["id"] for b in beats]
    json.dump({"voice": voice, "engine": "tts-paced", "variant": variant, "duration": round(clock, 3), "beats": [timing[i] for i in order], "sentences": sent_out},
              open(os.path.join(out_dir, "timing.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
    shutil.rmtree(tmp, ignore_errors=True)
    print(f"narration ({variant}) {clock:.2f}s, {len(sent_out)} sentences, voice {voice}")


asyncio.run(main())
