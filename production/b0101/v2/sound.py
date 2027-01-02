"""Sound pass on a rendered film: the add-sound skill (github.com/Mxx0b10/claude-add-sound-skill) driven from films/<id>/sound.json.
Every cue is tied to a visible event, named as beat:word. Checked by measurement only; nobody has listened.
  sound.py tempo <filmdir> <words.json> <voice.mp3>   speeds the narration when sound.json has "tempo"
  sound.py mix <filmdir> <film.mp4> <outdir>          film.mp4 carries the voice only; it is replaced in place
"""
import json, os, re, subprocess, sys

SKILL = os.environ.get("ADD_SOUND", "/tmp/addsound") + "/scripts/run"
# the fetched sounds are committed here, so a render never depends on the library's rate limit
LIB = os.path.join(os.path.dirname(os.path.abspath(__file__)), "soundlib")
os.environ["SOUND_LIBRARY"] = LIB
# role: fetch role, peak target in dBFS (voice peaks near -2), alignment, longest file accepted (s)
KIND = {"impact": (-8, "onset", 4), "tick": (-17, "onset", 1.5), "pop": (-15, "onset", 1.5), "whoosh": (-15, "peak", 3),
        "riser": (-15, "end", 8), "typing": (-19, "start", 40), "texture": (-22, "start", 90), "pluck": (-15, "onset", 3)}


def cfg(d):
    return json.load(open(os.path.join(d, "sound.json")))


def tighten(wp, voice, gap):
    """shorten every pause longer than "gap" seconds to "gap" and move the word times with it"""
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", voice, "-af", "silencedetect=n=-35dB:d=%s" % (gap + 0.05), "-f", "null", "-"],
                       capture_output=True, text=True, check=True).stderr
    starts = [float(x) for x in re.findall(r"silence_start: (-?[\d.]+)", e)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", e)]
    cuts = [(a + gap / 2, b - gap / 2) for a, b in zip(starts, ends) if a > 0.1 and b - a > gap]
    if not cuts:
        return
    keep = "*".join("not(between(t,%.3f,%.3f))" % c for c in cuts)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voice, "-af", f"asetnsamples=240,aselect='{keep}',asetpts=N/SR/TB",
                    "-b:a", "192k", voice + ".g.mp3"], check=True)
    os.replace(voice + ".g.mp3", voice)
    move = lambda t: round(t - sum(max(0, min(t, b) - a) for a, b in cuts), 3)
    w = json.load(open(wp))
    for x in w["words"] + w["beats"]:
        x["start"] = move(x["start"]); x["end"] = move(x["end"])
    w["total"] = move(w["total"])
    json.dump(w, open(wp, "w"))
    print("pauses tightened", len(cuts), "cut", round(sum(b - a for a, b in cuts), 2), "s")


def realign(wp, voice):
    """take every word time from the narration as it will be heard, so captions and scene cues cannot drift"""
    import difflib
    from faster_whisper import WhisperModel
    norm = lambda s: re.sub("[^a-z0-9]", "", s.lower())
    segs, _ = WhisperModel("small.en", compute_type="int8").transcribe(voice, word_timestamps=True, condition_on_previous_text=False)
    heard = [(norm(x.word), x.start, x.end) for g in segs for x in g.words]
    w = json.load(open(wp))
    words = w["words"]
    old = [(x["start"], x["end"]) for x in words]
    hit = {}
    for i, j, n in difflib.SequenceMatcher(a=[norm(x["text"]) for x in words], b=[h[0] for h in heard], autojunk=False).get_matching_blocks():
        for k in range(n):
            hit[i + k] = heard[j + k][1:]
    print(f"timing: {len(hit)}/{len(words)} words heard")
    if len(hit) < 0.6 * len(words):
        sys.exit("too few words recognised to time the captions")
    # an unrecognised word keeps its place between its recognised neighbours
    anchors = [(-1, 0.0, 0.0)] + [(i, old[i][0], hit[i][0]) for i in sorted(hit)] + [(len(words), w["total"], w["total"])]
    for i, x in enumerate(words):
        if i in hit:
            x["start"], x["end"] = round(hit[i][0], 3), round(hit[i][1], 3)
        else:
            a = [p for p in anchors if p[0] < i][-1]; b = [p for p in anchors if p[0] > i][0]
            f = (old[i][0] - a[1]) / max(0.01, b[1] - a[1])
            x["start"] = round(a[2] + f * (b[2] - a[2]), 3)
            x["end"] = round(x["start"] + old[i][1] - old[i][0], 3)
    for k, b in enumerate(w["beats"]):
        mine = [x for x in words if x["beat"] == k]
        if mine:
            b["start"], b["end"] = mine[0]["start"], mine[-1]["end"]
    off = [abs(x["start"] - o[0]) for x, o in zip(words, old)]
    print(f"timing: words moved by up to {max(off):.2f}s, average {sum(off) / len(off):.2f}s")
    json.dump(w, open(wp, "w"))


def tempo(d, wp, voice):
    if cfg(d).get("gap"):
        tighten(wp, voice, cfg(d)["gap"])
    k = cfg(d).get("tempo")
    if not k:
        return realign(wp, voice)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voice, "-af", f"atempo={k}", voice + ".t.mp3"], check=True)
    os.replace(voice + ".t.mp3", voice)
    w = json.load(open(wp))
    for x in w["words"]:
        x["start"] = round(x["start"] / k, 3); x["end"] = round(x["end"] / k, 3)
    for b in w["beats"]:
        for f in ("start", "end"):
            if f in b:
                b[f] = round(b[f] / k, 3)
    w["total"] = round(w["total"] / k, 3)
    json.dump(w, open(wp, "w"))
    realign(wp, voice)


def run(*a):
    r = subprocess.run([SKILL, *a], capture_output=True, text=True)
    print(r.stdout, r.stderr, sep="\n")
    r.check_returncode()
    return r.stdout


def index():
    p = f"{LIB}/index.json"
    return json.load(open(p)) if os.path.exists(p) else {}


# a result is only taken when its title says it is the thing asked for
FITS = {"impact": "impact|hit|boom|kick|thud|drum", "tick": "tick|clock|click", "pop": "pop|shutter|button|click|book|zap|electric|table",
        "whoosh": "whoosh|swoosh|swish|wind|woosh", "riser": "ris|tension|swell|build", "typing": "key|typ",
        "texture": "paper|page|book|pencil|marker|writ|projector|film reel|crowd|stadium|applause|cheer"}
NOT = "chicken|chomp|noise|voice|fart|burp|scream|laugh|cartoon|8.?bit|animal|dog|cat "
# Owner's rule: music comes from the YouTube Audio Library and nowhere else. It has no download API, so the owner
# puts the tracks in v2/music/<film id>.mp3; a film without its track renders with narration and effects only.
MUSIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), "music")


def find(role, query, min_dur, max_dur):
    """search, fetch a few, keep the one whose sound starts soonest (music: the first long enough)"""
    key = f"{role}|{query}"
    memo_p = f"{LIB}/picks.json"
    memo = json.load(open(memo_p)) if os.path.exists(memo_p) else {}
    if key in memo and memo[key] in index() and os.path.exists(f"{LIB}/sounds/{index()[memo[key]]['file']}"):
        return memo[key]
    ids = []
    words = query.split()
    # the library needs every word to match, so shorten the wording until something comes back
    for n in range(len(words), 0, -1):
        for lic in ("cc0", "cc0,by,pdm" if role == "music" else "cc0,pdm"):
            out = run("search", "--query", " ".join(words[:n]), "--kind", "music" if role == "music" else "sfx",
                      "--license", lic, "--page", "1", "--max-dur", str(max_dur), "--min-dur", str(min_dur))
            ids = [m.group(1) for m in re.finditer(r"^([0-9a-f-]{36})\s+\S+\s+[\d.]+s\s.*$", out, re.M)
                   if re.search(FITS[role], m.group(0)[60:], re.I) and not re.search(NOT, m.group(0)[60:], re.I)]
            if ids:
                break
        if ids:
            break
    if not ids:
        sys.exit(f"no sound found for {role}: {query}")
    before = set(index())
    got = run("fetch", "--role", role, *ids[:3])
    idx = index()
    mine = [s for s in idx if s not in before] or [s for s, e in idx.items() if s in got]
    if not mine:
        sys.exit(f"nothing usable for {role}: {query}")
    pick = mine[0] if role in ("music", "texture", "typing", "riser") else min(mine, key=lambda s: idx[s]["analysis"]["onset_t"])
    memo[key] = pick
    json.dump(memo, open(memo_p, "w"))
    return pick


def peak_db(path):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.search(r"max_volume: (-?[\d.]+)", e).group(1))


def mean_db(path):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    return float(re.search(r"mean_volume: (-?[\d.]+)", e).group(1))


def stored(role, query):
    """at render time nothing is searched: the committed pick, else another library sound of the same kind, else nothing"""
    memo = json.load(open(f"{LIB}/picks.json"))
    if f"{role}|{query}" in memo:
        return memo[f"{role}|{query}"]
    # a crowd or a projector cannot be stood in for by a different sound
    same = [] if role == "texture" else [v for k, v in memo.items() if k.startswith(role + "|") and "recorder" not in k and "shutter" not in k]
    return same[0] if same else None


def mix(d, video, out):
    c, fid = cfg(d), os.path.basename(d.rstrip("/"))
    W = json.load(open(os.path.join(out, "words.json")))
    beats = [b["id"] for b in W["beats"]]
    norm = lambda s: re.sub("[^a-z0-9]", "", s.lower())

    def at(ref):
        m = re.match(r"([a-z0-9]+)(?::([A-Za-z0-9]+))?([+-][\d.]+)?$", ref)
        beat, word, off = m.group(1), m.group(2), float(m.group(3) or 0)
        bi = beats.index(beat)
        if not word:
            return max(0, W["beats"][bi]["start"] + off)
        for x in W["words"]:
            if x["beat"] == bi and norm(x["text"]).startswith(norm(word)):
                return max(0, x["start"] + off)
        sys.exit(f"cue word not spoken: {ref}")

    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", video]))
    ev = [{"sound": os.path.abspath(video), "bus": "dialog", "at": 0, "label": "narration"}]
    s = os.path.join(MUSIC, f"{fid}.mp3")
    if fid != "rl" and os.path.exists(s):
        gain = -36 - mean_db(s)
        # the music is cut to silence before the lines listed in "stops"
        cuts = sorted((at(r) - n, at(r)) for r, n in c.get("stops", []))
        start = 0.0
        for a, b in cuts + [(dur, dur)]:
            if a - start > 0.3:
                ev.append({"sound": s, "bus": "music", "at": round(start, 2), "src": round(start, 2), "length": round(a - start, 2),
                           "gain": round(gain, 1), "fade_in": 0.6 if start == 0 else 0.25, "fade_out": 0.08 if a < dur else 1.0, "label": "music"})
            start = b
    skipped = []
    for role, query, ref, *rest in c["cues"]:
        target, align, longest = KIND[role]
        o = rest[0] if rest else {}
        s = stored(role, query)
        if not s:
            print(f"left out (no such sound yet): {query} @ {ref}")
            skipped.append(f"{query} @ {ref}")
            continue
        src = f"{LIB}/sounds/{index()[s]['file']}"
        t = round(at(ref), 2)
        e = {"sound": s, "at": t, "align": align, "gain": round(target - peak_db(src) + o.get("db", 0), 1), "label": f"{query} @ {ref}"}
        if "src" in o:  # start this far into the file, past its lead-in
            e["src"] = o["src"]
        if "len" in o:
            e.update(length=min(o["len"], dur - t), fade_in=0.15 if role == "texture" else 0.02, fade_out=0.4)
        ev.append(e)
    cues = os.path.join(out, "cues.json")
    json.dump({"video": os.path.abspath(video), "duration": round(dur, 3), "music_gain_db": 0, "events": ev}, open(cues, "w"), indent=1)
    wav = os.path.join(out, "mix_raw.wav")
    report = run("mix", cues, wav)
    done = os.path.join(out, f"{fid}-sound.mp4")
    report += run("finish", "--video", video, "--mix", wav, "--cues", cues, "--out", done, "--lufs", "-14", "--tp", "-1")
    open(os.path.join(out, "sound-report.txt"), "w").write(report + "\nLEFT OUT: " + "; ".join(skipped) + "\n")
    os.replace(done, video)
    for f in os.listdir(out):
        if f.endswith(".wav"):
            os.remove(os.path.join(out, f))


def library():
    """fetch every sound the films ask for; stops cleanly at the rate limit so a second run can finish"""
    here = os.path.dirname(os.path.abspath(__file__))
    films = sorted(f for f in os.listdir(f"{here}/films") if os.path.exists(f"{here}/films/{f}/sound.json"))
    missing = []
    for f in films:
        c = cfg(f"{here}/films/{f}")
        want = [(r, q, (rest[0] if rest else {}).get("min", 0), KIND[r][2]) for r, q, _, *rest in c["cues"]]
        for w in want:
            try:
                find(*w)
            except (SystemExit, subprocess.CalledProcessError) as e:
                missing.append(f"{f}: {w[0]} {w[1]}: {e}")
    print("MISSING:", *missing, sep="\n")


if __name__ == "__main__":
    {"library": library, "tempo": tempo, "mix": mix}[sys.argv[1]](*sys.argv[2:])
