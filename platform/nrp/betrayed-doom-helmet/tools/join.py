#!/usr/bin/env python3
"""Join the rendered shards and finish the documentary.
  1. Picture: shards joined without re-encoding.
  2. Sound: narration, real soundbites at their exact gaps, a few placed effects (audio.json cues), and a music bed made
     into a seamless loop (equal-power crossfades at the chosen loop points), kept low and ducked under every voice.
  3. Checks: duration, format, loudness and peak, music level under the voice, transcript against the script, black or
     frozen stretches, a contact sheet; a 480p review copy; the thumbnail (Remotion still 'Thumb').
Writes OUT/episode.mp4, OUT/thumbnail.jpg, OUT/qa-report.json, OUT/review-480p.mp4, OUT/contact-*.jpg."""
import json, os, re, subprocess, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import build as B  # noqa: E402

SR = 48000


def load(f):
    p = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True)
    return np.frombuffer(p.stdout, dtype=np.float32).reshape(-1, 2).copy()


def save(a, f):
    p = subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ac", "2", "-ar", str(SR), "-i", "-", f], input=a.astype(np.float32).tobytes(), capture_output=True)
    if p.returncode: raise SystemExit(p.stderr.decode()[-500:])


def lufs(f):
    o = subprocess.run(["ffmpeg", "-i", f, "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    j = json.loads(o[o.rindex("{"):o.rindex("}") + 1]); return float(j["input_i"]), float(j["input_tp"])


def gain_to(a, f_tmp, target):
    save(a, f_tmp); cur, _ = lufs(f_tmp)
    return a * (10 ** ((target - cur) / 20)) if cur > -70 else a


def loop_bed(src, total, m):
    """Seamless bed: play from 0, and each time the loop end is reached, crossfade back to the loop start."""
    a = load(src)
    ls, le, xf = int(m.get("loop_start", 0) * SR), int(m.get("loop_end", len(a) / SR) * SR), int(m.get("crossfade", 2.0) * SR)
    le = min(le, len(a)); n = int(total * SR)
    out = np.zeros((n + xf, 2), dtype=np.float32)
    w = np.linspace(0, np.pi / 2, xf)[:, None]; fin, fout = np.sin(w), np.cos(w)
    pos = 0; seg = a[:le]
    out[:len(seg)] = seg; pos = len(seg)
    body = a[ls:le]
    while pos < n:
        s = pos - xf
        out[s:s + xf] = out[s:s + xf] * fout + body[:xf] * fin
        rest = body[xf:]; k_ = min(len(rest), len(out) - pos); out[pos:pos + k_] = rest[:k_]; pos += len(rest)
    out = out[:n]
    f = int(m.get("fade_in", 2.5) * SR); out[:f] *= np.linspace(0, 1, f)[:, None]
    f = int(m.get("fade_out", 4.0) * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]
    return out


def write_rights_log(OUT, P):
    """Source and rights log for every picture, clip, soundbite, effect and the music, plus the research sources."""
    prov = json.load(open(os.path.join(P, "provenance.json")))
    src = B.J("sources.json")
    L = ["# Why Doctor Doom Kept Kang's Broken Helmet: source and rights log", "",
         "Every picture, clip and sound in the film, where it came from, who owns it and why it is used. "
         "Copyrighted news and studio material is used in short excerpts under commentary and news reporting. "
         "That is a fair-use argument, not a licence: it does not prevent a Content ID claim.", "", "## Pictures and footage", "",
         "| Key | Subject | Owner | Rights | Credit | Source page | Why used |", "|---|---|---|---|---|---|---|"]
    cell = lambda x: str(x or "").replace("|", "/").replace("\n", " ")
    for r in prov["visual"]:
        L.append("| " + " | ".join(cell(r.get(k)) for k in ("key", "subject", "owner", "rights", "credit", "page", "use")) + " |")
    L += ["", "## Sound", "", "| Item | Title or words | Source | Licence or rights | Credit |", "|---|---|---|---|---|"]
    for r in prov["audio"]:
        row = [r.get("key") or r.get("kind"), r.get("title") or (f"\"{r['words']}\"" if r.get("words") else ""), r.get("page"),
               r.get("licence") or "copyrighted broadcast audio, short excerpt under commentary", r.get("credit") or r.get("creator")]
        L.append("| " + " | ".join(cell(x) for x in row) + " |")
    L += ["", "## Research sources", ""]
    for k in sorted(x for x in src if x.startswith("S")):
        s = src[k]; L.append(f"- {k}: {s.get('outlet')}, \"{s.get('title')}\"{', ' + s['date'] if s.get('date') else ''}. {s.get('url')}")
    open(os.path.join(OUT, "rights-log.md"), "w").write("\n".join(L) + "\n")


def main(OUT):
    P = B.restore_prep(OUT)  # the thumbnail render needs the prepared pictures in remotion/public
    props = json.load(open(os.path.join(P, "props.json")))
    T = json.load(open(os.path.join(P, "timing.json")))
    aud = B.J("audio.json"); qa = {"checks": {}}; C = qa["checks"]
    D = props["duration"]; n = int(D * SR)
    # 1. picture
    segs = sorted(f for f in os.listdir(OUT) if re.match(r"seg-\d+\.mp4$", f))
    open(os.path.join(OUT, "segs.txt"), "w").write("".join(f"file '{os.path.join(OUT, s)}'\n" for s in segs))
    picture = os.path.join(OUT, "picture.mp4")
    B.sh("ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", os.path.join(OUT, "segs.txt"), "-c", "copy", picture)
    C["shards"] = len(segs); C["picture_s"] = round(B.dur(picture), 3)
    # 2. sound
    tmp = os.path.join(OUT, "tmp.wav")
    voice = load(os.path.join(P, "voice.mp3"))[:n]
    voice = np.pad(voice, ((0, max(0, n - len(voice))), (0, 0)))
    voices = voice.copy()
    for b in T["bites"]:
        f = os.path.join(P, "audio", f"bite-{b['id']}.wav"); a = load(f)
        a = gain_to(a, tmp, aud["bites"][b["id"]].get("lufs", -19))
        s = int(b["start"] * SR); e = min(n, s + len(a)); voices[s:e] += a[: e - s]
    cue = B.make_cue(T)
    fx = np.zeros((n, 2), dtype=np.float32); placed = []
    for c in aud.get("cues", []):
        a = load(os.path.join(P, "audio", f"sfx-{c['sfx']}.wav"))
        a = gain_to(a, tmp, c.get("lufs", -30))
        s = int(cue(c["at"]) * SR); e = min(n, s + len(a)); fx[s:e] += a[: e - s]; placed.append({"sfx": c["sfx"], "at_s": round(s / SR, 3)})
    bed = loop_bed(os.path.join(P, "audio", "music-src.mp3"), D, aud["music"])
    bed = gain_to(bed, tmp, aud["music"].get("lufs", -27))
    save(voices, os.path.join(OUT, "stem-voices.wav")); save(fx, os.path.join(OUT, "stem-fx.wav")); save(bed, os.path.join(OUT, "stem-music.wav"))
    duck = aud["music"].get("duck", {"threshold": 0.015, "ratio": 6, "attack": 40, "release": 600})
    spans = [(x["start"], x["end"]) for x in T["sentences"]] + [(b["start"], b["end"]) for b in T["bites"]]

    def margins():
        """Voice level minus ducked-music level (mean RMS, dB) under every sentence and soundbite."""
        B.sh("ffmpeg", "-y", "-v", "error", "-i", os.path.join(OUT, "stem-voices.wav"), "-i", os.path.join(OUT, "stem-music.wav"), "-filter_complex",
             f"[0:a]asplit=2[x][k];[x]anullsink;[1:a][k]sidechaincompress=threshold={duck['threshold']}:ratio={duck['ratio']}:attack={duck['attack']}:release={duck['release']}:makeup=1[d]",
             "-map", "[d]", os.path.join(OUT, "ducked.wav"))
        d = load(os.path.join(OUT, "ducked.wav"))
        rms = lambda a: 20 * np.log10(np.sqrt(np.mean(np.square(a, dtype=np.float64))) + 1e-9)
        out = []
        for t0, t1 in spans:
            i, j = int(t0 * SR), int(t1 * SR)
            if j - i > SR // 10 and j <= len(d): out.append(round(float(rms(voices[i:j]) - rms(d[i:j])), 1))
        return out

    diffs = margins()
    trim = max(0.0, 21.0 - min(diffs))
    if trim:
        bed = bed * (10 ** (-trim / 20)); save(bed, os.path.join(OUT, "stem-music.wav")); diffs = margins()
    C["music_trim_db"] = round(trim, 1)
    C["music_below_voice_db_min"] = min(diffs); C["music_below_voice_db_median"] = float(np.median(diffs))
    fc = (f"[0:a]asplit=2[v][key];[2:a][key]sidechaincompress=threshold={duck['threshold']}:ratio={duck['ratio']}:attack={duck['attack']}:release={duck['release']}:makeup=1[m];"
          "[v][1:a][m]amix=inputs=3:normalize=0,alimiter=limit=0.89:level=false,loudnorm=I=-16:TP=-2.0:LRA=11[a]")
    mixf = os.path.join(OUT, "mix.wav")
    B.sh("ffmpeg", "-y", "-v", "error", "-i", os.path.join(OUT, "stem-voices.wav"), "-i", os.path.join(OUT, "stem-fx.wav"), "-i", os.path.join(OUT, "stem-music.wav"),
         "-filter_complex", fc, "-map", "[a]", "-ar", str(SR), mixf)
    ep = os.path.join(OUT, "episode.mp4")
    B.sh("ffmpeg", "-y", "-v", "error", "-i", picture, "-i", mixf, "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", ep)
    # 3. checks
    pr = json.loads(B.sh("ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", ep).stdout)
    v = next(s for s in pr["streams"] if s["codec_type"] == "video")
    C["resolution"] = f"{v['width']}x{v['height']}"; C["fps"] = v["r_frame_rate"]; C["duration_s"] = round(float(pr["format"]["duration"]), 2)
    C["size_mb"] = round(int(pr["format"]["size"]) / 1e6, 1)
    C["loudness_lufs"], C["true_peak_dbtp"] = lufs(ep)
    o = subprocess.run(["ffmpeg", "-v", "info", "-i", picture, "-vf", "blackdetect=d=0.25:pix_th=0.05,scale=160:90:flags=area,freezedetect=n=0.002:d=2", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
    C["black_stretches"] = re.findall(r"black_start:([0-9.]+) black_end:([0-9.]+)", o)
    C["frozen_stretches"] = re.findall(r"freeze_start: ([0-9.]+)", o)
    from faster_whisper import WhisperModel
    segs_, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(ep, language="en", vad_filter=True, beam_size=5)
    tr = [dict(start=round(s.start, 2), end=round(s.end, 2), text=s.text.strip()) for s in segs_]
    qa["transcript"] = tr
    script_words = set(norm for s in T["sentences"] for norm in re.sub(r"[^a-z0-9 ]", " ", s["text"].lower()).split())
    for b in aud.get("bites", {}).values(): script_words |= set(re.sub(r"[^a-z0-9 ]", " ", (b.get("words") or "").lower()).split())
    heard = re.sub(r"[^a-z0-9 ]", " ", " ".join(x["text"] for x in tr).lower()).split()
    # the recogniser abbreviates titles, spells "Downey" its own way and writes spoken ordinals as figures; none is extra speech
    same = {"dr": "doctor", "jr": "junior", "downie": "downey"}
    extra = [w for w in heard if same.get(w, w) not in script_words and not re.fullmatch(r"[0-9]+(st|nd|rd|th)?", w)]
    C["words_not_in_script"] = extra[:80]; C["extra_word_count"] = len(extra)
    C["asr_issues"] = T.get("asr_issues", []); C["asr_spelling_variants"] = T.get("asr_spelling_variants", [])
    qa["placed_effects"] = placed; qa["bites"] = T["bites"]; qa["gaps"] = T["gaps"]
    # review copy, contact sheets, thumbnail
    B.sh("ffmpeg", "-y", "-v", "error", "-i", ep, "-vf", "scale=854:480", "-c:v", "libx264", "-preset", "veryfast", "-crf", "28", "-c:a", "aac", "-b:a", "96k", os.path.join(OUT, "review-480p.mp4"))
    from PIL import Image, ImageDraw
    cuts = [x["start"] for x in props["shots"] if x["kind"] == "title" or (x["kind"] == "chapter" and x["id"] != "ch1")]
    bounds = [0.0] + sorted(cuts) + [D]
    for part, (a0, a1) in enumerate(zip(bounds, bounds[1:])):
        tt = [round(float(t), 1) for t in np.arange(a0 + 0.5, a1, 3.0)]
        cols, tw, th = 5, 384, 216
        sheet = Image.new("RGB", (cols * tw, ((len(tt) + cols - 1) // cols) * (th + 20)), "white"); d = ImageDraw.Draw(sheet)
        for i, t in enumerate(tt):
            f = os.path.join(OUT, "cf.jpg")
            if os.path.exists(f): os.remove(f)
            subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(t), "-i", ep, "-frames:v", "1", "-vf", f"scale={tw}:{th}", f])
            if os.path.exists(f):
                x, y = (i % cols) * tw, (i // cols) * (th + 20); sheet.paste(Image.open(f), (x, y)); d.text((x + 4, y + th + 3), f"{int(t) // 60}:{int(t) % 60:02d}", fill="black")
        sheet.save(os.path.join(OUT, f"contact-ch{part}.jpg"), quality=82)
    B.remotion("still", "src/index.ts", "Thumb", os.path.join(OUT, "thumbnail.jpg"), f"--props={os.path.join(P, 'props.json')}", "--image-format=jpeg", "--jpeg-quality=92")
    C["thumbnail_kb"] = round(os.path.getsize(os.path.join(OUT, "thumbnail.jpg")) / 1024)
    fails = [name for name, ok in (
        ("resolution", C["resolution"] == "1920x1080"), ("loudness", -17.0 <= C["loudness_lufs"] <= -15.0),
        ("true_peak", C["true_peak_dbtp"] <= -1.5), ("music_level", C["music_below_voice_db_min"] >= 20),
        ("black", not C["black_stretches"]), ("frozen", not C["frozen_stretches"]), ("asr", not C["asr_issues"]),
        ("extra_words", C["extra_word_count"] <= 25), ("thumbnail", C["thumbnail_kb"] < 2000)) if not ok]
    C["failed_checks"] = fails; C["passed"] = not fails
    # earshot listening pass (MIT): a written transcript of what the finished film sounds like, a picture of it, and
    # measured levels. It helps a person find problems; it does not replace a person listening.
    for name, args in (("earshot-timeline.txt", ["timeline", ep]), ("earshot-measure.txt", ["measure", ep]),
                       ("earshot-sheet.log", ["sheet", mixf, "-o", os.path.join(OUT, "earshot-sheet.png"), "--video", ep])):
        r = subprocess.run([sys.executable, "-m", "earshot", *args], capture_output=True, text=True, timeout=1800)
        open(os.path.join(OUT, name), "w").write(r.stdout + ("\n--- stderr ---\n" + r.stderr[-4000:] if r.returncode else ""))
        C["earshot_" + args[0]] = "ok" if r.returncode == 0 else f"failed ({r.returncode})"
    write_rights_log(OUT, P)
    for f in ("tmp.wav", "ducked.wav", "mix.wav", "stem-voices.wav", "stem-fx.wav", "stem-music.wav", "cf.jpg", "segs.txt"):
        if os.path.exists(os.path.join(OUT, f)): os.remove(os.path.join(OUT, f))
    B.sh("sha256sum", ep); qa["episode_sha256"] = B.sha(ep)
    json.dump(qa, open(os.path.join(OUT, "qa-report.json"), "w"), indent=1)
    print(json.dumps(C, indent=1))
