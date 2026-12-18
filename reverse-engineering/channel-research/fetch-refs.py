#!/usr/bin/env python3
"""Pull real transcripts + metadata of reference-channel videos with yt-dlp and measure script grammar.
Usage: fetch-refs.py <outdir> <group> <id> [<id> ...]   (ids from docs/channel-studies/reference-topics-2026-12-14.json)
Writes <outdir>/<group>/<id>.info.json, <id>.en.json3 and <group>.metrics.json. Captions are YouTube auto/manual captions as published; no media is downloaded."""
import json, os, re, subprocess, sys, statistics as st
out, group, ids = sys.argv[1], sys.argv[2], sys.argv[3:]
gd = os.path.join(out, group); os.makedirs(gd, exist_ok=True)
CONN = r"\b(because|so|then|but|which|after|before|until|when|while|as a result|since|therefore|instead|however|that's why|this is why|and then)\b"
def words_of(j):
    ev = [e for e in j.get("events", []) if e.get("segs")]
    toks = []
    for e in ev:
        for s in e["segs"]:
            t = s.get("utf8", "").strip()
            if t and t != "\n": toks.append((e["tStartMs"] / 1000 + s.get("tOffsetMs", 0) / 1000, t))
    return toks
rows = []
for vid in ids:
    base = os.path.join(gd, vid)
    if not os.path.exists(base + ".en.json3"):
        subprocess.run([sys.executable, "-m", "yt_dlp", "--skip-download", "--write-auto-subs", "--write-subs", "--sub-langs", "en-orig,en", "--sleep-requests", "1", "--sub-format", "json3",
                        "--write-info-json", "-o", base + ".%(ext)s", "--no-warnings", "-q", f"https://www.youtube.com/watch?v={vid}"], capture_output=True)
    cand = sorted(f for f in os.listdir(gd) if f.startswith(vid + ".en") and f.endswith(".json3"))
    if cand and cand[0] != vid + ".en.json3": os.replace(os.path.join(gd, cand[0]), base + ".en.json3")
    if not os.path.exists(base + ".info.json"):
        r = subprocess.run([sys.executable, "-m", "yt_dlp", "--skip-download", "--no-warnings", "-q", "--dump-json", f"https://www.youtube.com/watch?v={vid}"], capture_output=True, text=True)
        if r.stdout.strip(): open(base + ".info.json", "w", encoding="utf-8").write(r.stdout.splitlines()[0])
    if not os.path.exists(base + ".en.json3") or not os.path.exists(base + ".info.json"):
        rows.append({"id": vid, "error": "no captions or info"}); continue
    info = json.load(open(base + ".info.json", encoding="utf-8"))
    toks = words_of(json.load(open(base + ".en.json3", encoding="utf-8")))
    text = " ".join(t for _, t in toks)
    if not toks: rows.append({"id": vid, "error": "empty captions"}); continue
    sents = [s for s in re.split(r"(?<=[.!?])\s+", text) if len(s.split()) > 2]
    span = max(toks[-1][0] - toks[0][0], 1)
    nums = re.findall(r"\b\d[\d,\.]*\b|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|hundred|thousand|million|billion)\b", text, re.I)
    rows.append({"id": vid, "title": info.get("title"), "views": info.get("view_count"), "dur": info.get("duration"),
        "words": len(toks), "first_word_s": round(toks[0][0], 2), "wps": round(len(toks) / span, 2),
        "sent_n": len(sents), "sent_len_mean": round(st.mean(len(s.split()) for s in sents), 1) if sents else None,
        "connectives_per_100w": round(100 * len(re.findall(CONN, text, re.I)) / len(toks), 1), "numbers": len(nums),
        "you_per_100w": round(100 * len(re.findall(r"\b(you|your)\b", text, re.I)) / len(toks), 1),
        "opening": " ".join(t for _, t in toks[:25]), "closing": " ".join(t for _, t in toks[-20:])})
json.dump(rows, open(os.path.join(out, group + ".metrics.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
ok = [r for r in rows if "error" not in r]
print(group, "ok", len(ok), "of", len(rows))
for k in ("views", "dur", "words", "wps", "sent_len_mean", "connectives_per_100w", "numbers", "you_per_100w", "first_word_s"):
    v = [r[k] for r in ok if r.get(k) is not None]
    if v: print(f"  {k}: median {st.median(v)}  range {min(v)}-{max(v)}")
