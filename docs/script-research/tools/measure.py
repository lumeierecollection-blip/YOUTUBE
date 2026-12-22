"""Measure the full-length captions of the fixed references (docs/longform/REFERENCES.md).

usage: python measure.py <folder with <id>.info.json and <id>.<lang>.json3> <out.json>

Files come from yt-dlp (--write-info-json --write-subs --write-auto-subs --sub-format json3). They are not committed:
only the measurements are. Words per minute counts everything spoken in the video, including clips. The replay figures
are YouTube's public "most replayed" index (0 to 1, relative to the same video). They are not retention or swipe data.
"""
import json, os, re, statistics as st, sys

IDS = {
    "hidden-past": ["WiRLNEl-4bk", "U_UoAZrOTNU", "FA-oEtccS_k", "R60ZGwd3n9E", "3IVbe0xrRt8"],
    "ai-tested": ["1Aqhg0FVm-w", "h5zkzon0gM4", "cUeZMUGCxrw", "tDWtcyeNNew", "EfyQOAJjx1A"],
    "court-and-spotlight": ["mxCZUz2F24E", "1aAGV7G5zbo", "jZpq6BCud7s", "-p_TBe0Re_s", "OJ8fsE_GOlg"],
    "rival-lines": ["N8PZt_9_adI", "KC2Vgjw282s", "Nx8h403Sj_s", "oZaPKaIVIA0", "Dki5tjN0rDE"],
}
TURN = re.compile(r"\b(but|however|yet|except|instead|although|though|unfortunately|pero|sin embargo)\b", re.I)


def mmss(s):
    return f"{int(s) // 60}:{int(s) % 60:02d}"


def words(path):
    """[(seconds, word)] from a json3 caption file; annotations such as [music] are left out."""
    out = []
    for e in json.load(open(path, encoding="utf8")).get("events", []):
        t0 = e.get("tStartMs", 0)
        for s in e.get("segs", []) or []:
            t = (t0 + s.get("tOffsetMs", 0)) / 1000
            for w in re.sub(r"\[[^\]]*\]|>>", " ", s.get("utf8", "")).split():
                out.append((t, w))
    return out


def measure(d, vid):
    info = json.load(open(os.path.join(d, vid + ".info.json"), encoding="utf8"))
    r = {"title": info.get("title"), "channel": info.get("channel"), "url": f"https://www.youtube.com/watch?v={vid}",
         "duration_s": info.get("duration"), "views": info.get("view_count"), "likes": info.get("like_count"),
         "published": info.get("upload_date"), "chapters": [[mmss(c["start_time"]), c["title"]] for c in info.get("chapters") or []]}
    heat = [(h["start_time"], h["value"]) for h in info.get("heatmap") or []]
    if heat:
        skip = heat[2:]
        peaks = [(t, v) for i, (t, v) in enumerate(skip) if v >= 0.3 and v == max(x[1] for x in skip[max(0, i - 2):i + 3])]
        r["replay_peaks"] = [[mmss(t), round(v, 2)] for t, v in sorted(peaks, key=lambda x: -x[1])[:6]]
    manual = sorted((info.get("subtitles") or {}).keys())
    path = next((p for l in (["en"] if manual else []) + ["en-orig", "en", "es-orig", "es"]
                 if os.path.exists(p := os.path.join(d, f"{vid}.{l}.json3"))), None)
    if not path:
        r["transcript"] = "not obtained"
        return r
    w = words(path); dur = info["duration"]
    r["transcript"] = ("publisher captions " if manual and path.endswith(".en.json3") else "YouTube auto captions ") + path.split(".")[-2]
    r["transcript_ends"] = mmss(w[-1][0])
    r["words"] = len(w)
    r["wpm"] = round(len(w) / dur * 60)
    r["wpm_first_60s"] = sum(t < 60 for t, _ in w)
    r["wpm_thirds"] = [round(sum(dur * k / 3 <= t < dur * (k + 1) / 3 for t, _ in w) / (dur / 3) * 60) for k in range(3)]
    text = " ".join(x for _, x in w)
    r["numbers_per_1000_words"] = round(sum(bool(re.search(r"\d", x)) for _, x in w) / len(w) * 1000, 1)
    r["turn_words_per_10_min"] = round(len(TURN.findall(text)) / dur * 600, 1)
    sent = [s for s in re.split(r"(?<=[.?!])\s+", text) if s]
    if len(sent) > len(w) / 60:  # captions without punctuation give no sentence figures
        n = [len(s.split()) for s in sent]
        r["sentence_words_median"] = st.median(n)
        r["sentences_of_6_words_or_fewer_pct"] = round(sum(x <= 6 for x in n) / len(n) * 100)
        r["questions"] = [mmss(t) for t, x in w if x.endswith("?")]
    return r


if __name__ == "__main__":
    src, dst = sys.argv[1:3]
    out = {c: {v: measure(src, v) for v in ids if os.path.exists(os.path.join(src, v + ".info.json"))} for c, ids in IDS.items()}
    json.dump(out, open(dst, "w", encoding="utf8", newline="\n"), indent=1, ensure_ascii=False)
    for c in out:
        for v, r in out[c].items():
            print(c, v, mmss(r["duration_s"]), r["views"], r["transcript"], r.get("wpm"), r.get("wpm_first_60s"), r.get("wpm_thirds"),
                  "med", r.get("sentence_words_median"), "short%", r.get("sentences_of_6_words_or_fewer_pct"), "q", len(r.get("questions", [])),
                  "num", r.get("numbers_per_1000_words"), "turn", r.get("turn_words_per_10_min"), r.get("replay_peaks"))
