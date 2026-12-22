#!/usr/bin/env python3
"""Build one Court & Spotlight Short end to end: narration, media, render, music bed, thumbnail and checks.

  1. Narration: tools/narrate.py (Kokoro am_fenrir, directed chunks from topics/<slug>/script.json, faster-whisper word times).
  2. Media: topics/<slug>/media.json. Commons files are resolved through the Commons API and their licence is read again
     (CC BY / CC BY-SA / CC0 / public domain only); press and studio pictures are downloaded from the page's own image
     address with the page recorded. Clips are cut with ffmpeg and muted. Every file's sha256 goes into assets.json.
  3. Render: the topic's own Remotion composition (remotion/src/topics/*.tsx) with the voice track.
  4. Music: a quiet bed from config/longform-audio-library.json, licence re-read from Openverse, ducked under the voice;
     the picture stream is copied, never re-encoded.
  5. Thumbnail (topic spec in seo.json, same fonts as the video) and QA: loudness, music level, transcript against the
     script, black frames, duration, picture unchanged, a contact sheet.
Usage: build.py SLUG OUT_DIR"""
import hashlib, json, os, re, shutil, subprocess, sys, time, urllib.parse, urllib.request

SLUG, OUT = sys.argv[1], os.path.abspath(sys.argv[2])
HERE = os.path.dirname(os.path.abspath(__file__))
FIVE = os.path.dirname(HERE)
REPO = os.path.abspath(os.path.join(FIVE, "../../.."))
TOP = os.path.join(FIVE, "topics", SLUG)
RM = os.path.join(FIVE, "remotion")
PUB = os.path.join(RM, "public", SLUG)
UA = {"User-Agent": "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; fact-checked Shorts)"}
LIC_OK = re.compile(r"^(CC BY(-SA)? ?[0-9.]*|CC0|Public domain|PD)", re.I)
os.makedirs(OUT, exist_ok=True); os.makedirs(PUB, exist_ok=True)
script = json.load(open(os.path.join(TOP, "script.json")))
media = json.load(open(os.path.join(TOP, "media.json")))
seo = json.load(open(os.path.join(TOP, "seo.json")))
qa = {"slug": SLUG, "checks": {}}


def log(*a): print("[build]", *a, flush=True)


def sh(*a, **kw):
    p = subprocess.run([str(x) for x in a], capture_output=True, text=True, **kw)
    if p.returncode != 0: raise SystemExit(f"{a[0]} failed: {p.stderr[-1500:]}")
    return p


def get(url, binary=True, tries=4):
    for i in range(tries):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90) as r:
                b = r.read(); return b if binary else json.loads(b)
        except Exception as e:
            log("retry", url[:90], e); time.sleep(5 * (i + 1))
    return None


def dur(f): return float(sh("ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f).stdout)
sha = lambda f: hashlib.sha256(open(f, "rb").read()).hexdigest()
strip = lambda h: re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", h or "")).strip()

# 1. narration --------------------------------------------------------------------------------------------------
sentences = [{"scene": s["scene"], "text": " ".join(c[0] for c in s["chunks"])} for s in script["sentences"]]
text = " ".join(s["text"] for s in sentences)
open(os.path.join(OUT, "script.txt"), "w").write(text)
json.dump(sentences, open(os.path.join(OUT, "sentences.json"), "w"), indent=1)
direction = {k: script[k] for k in ("voice", "lang", "lead_in", "lexicon")}
direction["scenes"] = {s["scene"]: s["chunks"] for s in script["sentences"]}
json.dump(direction, open(os.path.join(OUT, "direction.json"), "w"), indent=1, ensure_ascii=False)
voice = os.path.join(OUT, "voice.mp3")
sh(sys.executable, os.path.join(HERE, "narrate.py"), "--voice", "default", "--file", os.path.join(OUT, "script.txt"), "--mp3", voice,
   "--srt", os.path.join(OUT, "voice.srt"), "--words", os.path.join(OUT, "words.json"), "--sentences", os.path.join(OUT, "sentences.json"),
   "--direction", os.path.join(OUT, "direction.json"))
words = json.load(open(os.path.join(OUT, "words.json")))
VD = dur(voice)
log("narration", round(VD, 2), "s;", words["source"])
shutil.copy(voice, os.path.join(PUB, "voice.mp3"))

# 2. media ------------------------------------------------------------------------------------------------------
assets, pmedia = {}, {}
def commons_info(title, width):
    q = urllib.parse.urlencode({"action": "query", "format": "json", "titles": title, "prop": "imageinfo", "iiprop": "url|size|mime|extmetadata", "iiurlwidth": width})
    j = get("https://commons.wikimedia.org/w/api.php?" + q, binary=False) or {}
    pg = next(iter((j.get("query", {}).get("pages", {}) or {"x": {}}).values()))
    return (pg.get("imageinfo") or [None])[0]


for key, m in media["items"].items():
    row = {k: m.get(k) for k in ("subject", "credit", "rights", "page")}
    raw = os.path.join(OUT, "dl-" + key)
    url = None
    if m.get("commons"):
        for title in ([m["commons"]] if isinstance(m["commons"], str) else m["commons"]):
            ii = commons_info(title, m.get("width", 1600))
            if not ii: log("not on Commons:", title); continue
            md = ii.get("extmetadata", {}); lic = strip(md.get("LicenseShortName", {}).get("value"))
            if not LIC_OK.match(lic or ""): log(f"{key}: licence not cleared ({lic!r}) for {title}"); continue
            row.update(file=title, file_page=ii.get("descriptionurl"), licence=lic, artist=strip(md.get("Artist", {}).get("value"))[:160])
            url = ii.get("url") if m.get("clip") else (ii.get("thumburl") or ii.get("url")); break
    else:
        url = m["url"]
    if not url and m.get("fallback"):
        f = m["fallback"]; ii = commons_info(f, m.get("width", 1600))
        if ii:
            md = ii.get("extmetadata", {}); lic = strip(md.get("LicenseShortName", {}).get("value"))
            if LIC_OK.match(lic or ""):
                url = ii.get("thumburl") or ii.get("url"); row.update(file=f, file_page=ii.get("descriptionurl"), licence=lic, used_fallback=True, credit_override=m.get("fallback_credit"))
    if not url:
        if m.get("optional"): log("optional media missing", key); continue
        raise SystemExit(f"{key}: no usable source")
    row["url"] = url
    if m.get("clip"):
        c = m["clip"]; dst = os.path.join(PUB, key + ".mp4")
        vf = "scale=1280:-2" + (f",crop={m['crop']}" if m.get("crop") else "")
        p_ = subprocess.run(["ffmpeg", "-y", "-v", "error", "-user_agent", UA["User-Agent"], "-ss", str(c["ss"]), "-i", url, "-t", str(c["t"]), "-an", "-vf", vf, "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", dst], capture_output=True, text=True)
        if p_.returncode != 0 or not os.path.exists(dst):
            if m.get("optional"): log("optional clip failed", key, p_.stderr[-300:]); continue
            raise SystemExit(f"{key}: clip failed {p_.stderr[-500:]}")
        sh("ffmpeg", "-y", "-v", "error", "-sseof", "-0.1", "-i", dst, "-frames:v", "1", "-q:v", "2", os.path.join(PUB, key + "-last.jpg"))
        pmedia[key] = {"src": key + ".mp4", "kind": "video", "dur": round(dur(dst), 2), "credit": m["credit"], "subject": m["subject"]}
    else:
        b = get(url)
        if (not b or len(b) < 2000) and m.get("fallback") and not row.get("used_fallback"):
            ii = commons_info(m["fallback"], m.get("width", 1600)); b = get(ii.get("thumburl") or ii.get("url")) if ii else None
            row.update(used_fallback=True, file=m["fallback"], licence=strip((ii or {}).get("extmetadata", {}).get("LicenseShortName", {}).get("value")))
            if m.get("fallback_credit"): m["credit"] = m["fallback_credit"]
        if not b or len(b) < 2000:
            if m.get("optional"): log("optional media missing", key); continue
            raise SystemExit(f"{key}: download failed {url}")
        if row.get("credit_override"): m["credit"] = row["credit_override"]
        open(raw, "wb").write(b)
        dst = os.path.join(PUB, key + (".png" if m.get("png") else ".jpg"))
        from PIL import Image
        im = Image.open(raw)
        im = im.convert("RGBA") if m.get("png") else im.convert("RGB")
        if m.get("crop"):
            w_, h_, x_, y_ = [int(v) for v in m["crop"].split(":")]; im = im.crop((x_, y_, x_ + w_, y_ + h_))
        im.save(dst) if m.get("png") else im.save(dst, quality=93)
        pmedia[key] = {"src": os.path.basename(dst), "kind": "img", "w": im.width, "h": im.height, "credit": m["credit"], "subject": m["subject"]}
        os.remove(raw)
    row["credit"] = m["credit"]; row["sha256"] = sha(dst); row["saved"] = os.path.basename(dst); assets[key] = row
json.dump(assets, open(os.path.join(OUT, "assets.json"), "w"), indent=1)
log("media", len(pmedia), "items")

# 3. render -----------------------------------------------------------------------------------------------------
D = round(words["words"][-1]["end"] + script.get("tail", 1.5), 2)
props = {"slug": SLUG, "duration": D, "voice": "voice.mp3", "words": words["words"], "sentences": words["sentences"], "media": pmedia}
pj = os.path.join(OUT, "props.json"); json.dump(props, open(pj, "w"))
picture = os.path.join(OUT, "picture.mp4")
cmd = ["npx", "remotion", "render", "src/index.ts", script["composition"], picture, f"--props={pj}", "--concurrency=2", "--crf=18", "--log=error"]
if os.environ.get("CHROME_PATH"): cmd.append(f"--browser-executable={os.environ['CHROME_PATH']}")
t0 = time.time(); sh(*cmd, cwd=RM); log("render", round(time.time() - t0), "s")
if script.get("overlap_check"):  # words must never lie on a photograph: measured on the drawn elements, every 5th frame
    t0 = time.time(); log(sh("node", "overlap.mjs", script["composition"], pj, os.path.join(OUT, "overlap.json"), cwd=RM).stdout.strip()[-200:], round(time.time() - t0), "s")
    sh("ffmpeg", "-y", "-v", "error", "-i", picture, "-vf", "fps=3,scale=216:-2,tile=10x4", "-q:v", "3", os.path.join(OUT, "dense-%02d.jpg"))

# 4. music bed --------------------------------------------------------------------------------------------------
LIB = json.load(open(os.path.join(REPO, "config/longform-audio-library.json")))
music = None; qa["music_candidates"] = []
for slot in script["music_slots"]:
    a = next(x for x in LIB["assets"] if x["slot"] == slot)
    ov = get(f"https://api.openverse.org/v1/audio/{a['openverse_id']}/", binary=False) if a.get("openverse_id") else None
    lic = (ov or {}).get("license"); ver = (ov or {}).get("license_version")
    row = dict(slot=slot, title=a["title"][:90], creator=a["creator"], library_licence=a["license"], openverse_licence=f"{lic} {ver}" if ov else None, page=a.get("source_page"))
    qa["music_candidates"].append(row)
    if ov and lic not in ("by", "cc0", "pdm"): row["refused"] = "licence not CC BY / CC0 / PD"; continue
    if not ov and not re.match(r"(cc )?(by|cc0)", a["license"].lower()): row["refused"] = "licence unverified"; continue
    if not a.get("download_url"): row["refused"] = "no download address"; continue
    b = get(a["download_url"])
    if not b or len(b) < 50000: row["refused"] = "download failed"; continue
    mf = os.path.join(OUT, "music-src"); open(mf, "wb").write(b)
    music = dict(slot=slot, title=a["title"][:120], creator=a["creator"], licence=("CC BY " + (ver or "3.0")) if (lic or "by") == "by" else lic,
                 page=a.get("source_page"), openverse_id=a.get("openverse_id"), licence_checked_at_openverse=bool(ov), file=mf)
    break
if not music: raise SystemExit("no rights-cleared music track could be fetched")
PD = dur(picture)
bed = os.path.join(OUT, "music-bed.wav")
sh("ffmpeg", "-y", "-v", "error", "-stream_loop", "-1", "-i", music["file"], "-t", f"{PD:.3f}", "-af",
   f"aresample=44100,aformat=channel_layouts=stereo,highpass=f=60,lowpass=f=11000,loudnorm=I=-30:TP=-6:LRA=7,afade=t=in:st=0:d=0.8,afade=t=out:st={max(0.1, PD - 1.8):.3f}:d=1.8", bed)
# sounds of things that happen in the picture, each tied to a spoken word: script["sfx"] = [{slot, cue, dt, ss, t, gain}]
sfx = None
if script.get("sfx"):
    norm = lambda x: re.sub(r"[^a-z0-9' -]", "", x.lower().replace("\u2019", "'"))
    W = [(norm(w["text"]), w["start"]) for w in words["words"]]
    files, qa["sfx"], ins, fl = {}, [], [], []
    for n, e in enumerate(script["sfx"]):
        a = next(x for x in LIB["assets"] if x["slot"] == e["slot"])
        if not a["license"].lower().startswith("cc0"): raise SystemExit(f"{e['slot']}: only CC0 sounds are used here, this is {a['license']}")
        if e["slot"] not in files:
            b = get(a["download_url"])
            if not b or len(b) < 20000: raise SystemExit(f"{e['slot']}: download failed")
            files[e["slot"]] = os.path.join(OUT, e["slot"] + ".src"); open(files[e["slot"]], "wb").write(b)
        c = norm(e["cue"]).split(); hit = [W[i][1] for i in range(len(W)) if [w for w, _ in W[i:i + len(c)]] == c]
        if not hit: raise SystemExit(f"sfx cue not spoken: {e['cue']}")
        at_ = max(0, hit[0] + e.get("dt", 0))
        ins += ["-ss", str(e["ss"]), "-t", str(e["t"]), "-i", files[e["slot"]]]
        fl.append(f"[{n}:a]aresample=44100,aformat=channel_layouts=stereo,highpass=f=120,volume={e['gain']}dB,afade=t=in:d=0.03,afade=t=out:st={e['t'] * 0.55:.3f}:d={e['t'] * 0.45:.3f},adelay={int(at_ * 1000)}:all=1[s{n}]")
        qa["sfx"].append(dict(slot=e["slot"], title=a["title"], creator=a["creator"], licence=a["license"], page=a["source_page"], at=round(at_, 2), what=e.get("what")))
    sfx = os.path.join(OUT, "sfx.wav")
    sh("ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", ";".join(fl) + ";" + "".join(f"[s{n}]" for n in range(len(fl))) + f"amix=inputs={len(fl)}:normalize=0,apad,atrim=0:{PD:.3f}[o]", "-map", "[o]", sfx)
    for f in files.values(): os.remove(f)
episode = os.path.join(OUT, "episode.mp4")
fc = ("[0:a]aresample=44100,aformat=channel_layouts=stereo,asplit=2[main][key];"
      "[1:a][key]sidechaincompress=threshold=0.02:ratio=5:attack=15:release=350:makeup=1[ducked];"
      + ("[main][ducked][2:a]amix=inputs=3" if sfx else "[main][ducked]amix=inputs=2") + ":normalize=0,loudnorm=I=-16:TP=-1.5:LRA=9[a]")
sh("ffmpeg", "-y", "-v", "error", "-i", picture, "-i", bed, *(["-i", sfx] if sfx else []), "-filter_complex", fc, "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "44100", "-movflags", "+faststart", episode)

# 5. checks -----------------------------------------------------------------------------------------------------
vh = lambda f: sh("ffmpeg", "-v", "error", "-i", f, "-map", "0:v", "-f", "md5", "-").stdout.strip()
C = qa["checks"]
C["picture_identical_to_render"] = vh(picture) == vh(episode)
pr = json.loads(sh("ffprobe", "-v", "error", "-show_streams", "-of", "json", episode).stdout)["streams"]
v = next(s for s in pr if s["codec_type"] == "video")
C["resolution"] = f"{v['width']}x{v['height']}"; C["duration_s"] = round(dur(episode), 2); C["narration_s"] = round(VD, 2)
ln = sh("ffmpeg", "-i", episode, "-af", "loudnorm=print_format=json", "-f", "null", "-").stderr
j = json.loads(ln[ln.rindex("{"):ln.rindex("}") + 1]); C["loudness_lufs"] = float(j["input_i"]); C["true_peak_dbtp"] = float(j["input_tp"])


def level(f, t0, t1):
    o = subprocess.run(["ffmpeg", "-v", "info", "-ss", f"{t0:.2f}", "-t", f"{max(0.05, t1 - t0):.2f}", "-i", f, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    m = re.search(r"mean_volume: (-?[0-9.]+)", o); return float(m.group(1)) if m else None


duck = os.path.join(OUT, "ducked.wav")
sh("ffmpeg", "-y", "-v", "error", "-i", picture, "-i", bed, "-filter_complex", "[0:a]aresample=44100,aformat=channel_layouts=stereo[k];[1:a][k]sidechaincompress=threshold=0.02:ratio=5:attack=15:release=350:makeup=1[d]", "-map", "[d]", duck)
s1 = words["sentences"][1]
C["music_below_voice_db"] = round(level(picture, s1["start"], s1["end"]) - level(duck, s1["start"], s1["end"]), 1)
bd = subprocess.run(["ffmpeg", "-v", "info", "-i", picture, "-vf", "blackdetect=d=0.3:pix_th=0.06", "-an", "-f", "null", "-"], capture_output=True, text=True).stderr
C["black_stretches"] = re.findall(r"black_start:([0-9.]+) black_end:([0-9.]+)", bd)
from faster_whisper import WhisperModel
segs, _ = WhisperModel("small.en", device="cpu", compute_type="int8").transcribe(episode, language="en", vad_filter=True, beam_size=5)
C["final_transcript"] = " ".join(s.text.strip() for s in segs)
num = {"1983", "1986", "2020", "2022", "2024", "2025", "2026", "2027", "2014", "10", "80", "50", "30", "170", "15", "1", "5", "7th"}
sw = set(re.sub(r"[^a-z ]", " ", text.lower()).split())
heard = re.sub(r"[^a-z0-9 ]", " ", C["final_transcript"].lower()).split()
C["words_not_in_script"] = [w for w in heard if w not in sw and w not in num and w not in set(script.get("asr_aliases", []))]
C["other_voice_or_extra_words"] = len(C["words_not_in_script"]) > 4
C["music"] = {k: music[k] for k in ("slot", "title", "creator", "licence", "page", "openverse_id", "licence_checked_at_openverse")}
# contact sheet: one frame per sentence middle plus a strip every 1.5 s
from PIL import Image, ImageDraw
frames = []
ts = [round((s["start"] + s["end"]) / 2, 2) for s in words["sentences"]] + [round(x * 1.5, 2) for x in range(int(PD / 1.5) + 1)]
for i, t in enumerate(ts):
    f = os.path.join(OUT, f"f{i:03d}.jpg")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", str(min(t, PD - 0.05)), "-i", picture, "-frames:v", "1", "-vf", "scale=270:480", f])
    if os.path.exists(f): frames.append((t, f))
cols = 8; sheet = Image.new("RGB", (cols * 270, ((len(frames) + cols - 1) // cols) * 500), "white"); d = ImageDraw.Draw(sheet)
for i, (t, f) in enumerate(frames):
    x, y = (i % cols) * 270, (i // cols) * 500; sheet.paste(Image.open(f), (x, y)); d.text((x + 4, y + 482), f"{t:.2f}s", fill="black"); os.remove(f)
sheet.save(os.path.join(OUT, "contact-sheet.jpg"), quality=80)

# thumbnail
sh(sys.executable, os.path.join(HERE, "thumb.py"), SLUG, os.path.join(OUT, "thumbnail.jpg"))
for f in (music["file"], duck, bed, *([sfx] if sfx else [])): os.remove(f)
if script.get("overlap_check"):
    ov_ = json.load(open(os.path.join(OUT, "overlap.json")))
    C["overlap"] = {k: ov_[k] for k in ("every_nth_frame", "frames_expected", "frames_checked", "frames_with_words_on_a_photo", "frames_with_cut_words")}
    C["no_words_on_photos"] = ov_["frames_checked"] >= 0.95 * ov_["frames_expected"] and ov_["frames_with_words_on_a_photo"] == 0
C["passed"] = bool(C.get("no_words_on_photos", True) and C["picture_identical_to_render"] and C["resolution"] == "1080x1920" and -17.5 < C["loudness_lufs"] < -14.5 and C["music_below_voice_db"] >= 12
                   and not C["other_voice_or_extra_words"] and not C["black_stretches"])
qa["seo"] = seo; qa["assets"] = assets
json.dump(qa, open(os.path.join(OUT, "qa-report.json"), "w"), indent=1)
print(json.dumps(C, indent=1))
if not C["passed"]: raise SystemExit("QA failed: see qa-report.json")
