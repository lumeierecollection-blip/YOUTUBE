"""Compile and check one film.

Usage: film.py FILM_DIR [--check]

A film is written once, in FILM_DIR/film.txt, with every sentence next to the shots that show it. This script turns it into the
files production reads, so the script, the sources and the storyboard cannot drift apart:
  script.json          narration for platform/nrp/doom-doc/tools/narrate.py (voice, speed, chunks, pauses, sources per sentence)
  narration-plan.json  silences for chapter cards and for real sound bites
  storyboard.json      one row per shot, with the words it starts on
  storyboard.md        the same, for people
  narration.md         the script as readable text, with its sources
With --check nothing is written: the script fails if a written file is out of date or a rule below is broken.

film.txt:
  % key value                        voice, lang, speed, wpm, title, or `say WORD PHONEMES`
  # id | number | Chapter title | seconds of card
  = sentence-id | tag | S01 S02
  Text. / short pause // longer pause {1.2} exact pause <0.88> speed of the chunk that follows
  ! bite-key | seconds              a real recorded voice plays after this sentence
  > kind | assets | picture | on screen | motion
  > @first words of the phrase > kind | assets | picture | on screen | motion
"""
import json
import re
import sys

KINDS = {
    "footage": "real moving pictures", "photo": "authentic photograph or still", "cutout": "real person or character cut from a photograph",
    "map": "satellite map with a moving camera", "terrain": "three-dimensional terrain", "document": "real page, article, letter or post",
    "diagram": "animated explanation built from shapes that carry meaning", "timeline": "animated timeline", "chart": "chart drawn from sourced numbers",
    "comic": "published comic panel or cover, credited", "screen": "recording of real software", "result": "real output of a test we ran",
    "card": "chapter card over a picture",
}
NEEDS_ASSET = {"footage", "photo", "cutout", "document", "comic", "screen", "result", "card"}
TAGS = {
    "fact": "documented record", "quote": "a named person's or document's own words", "reported": "news reporting, attributed in the sentence",
    "allegation": "an accusation, attributed, not presented as established", "disputed": "sources or historians disagree, and the sentence says so",
    "test": "measured in our own test", "analysis": "this channel's own reading, worded as such", "scene": "describes what is on screen or links two parts",
}
MUST_CITE = set(TAGS) - {"analysis", "scene"}


def words(t):
    return len(re.findall(r"[^\W_]+(?:['’-][^\W_]+)*", t))


def word_at(said, phrase):
    """Index of the phrase's first word, matched as render.py matches it: whole words only."""
    n = lambda w: re.sub(r"[^a-z0-9]", "", w.lower())
    t, w = [n(x) for x in said.split()], [n(x) for x in phrase.split() if n(x)]
    return next((i for i in range(len(t) - len(w) + 1) if t[i:i + len(w)] == w), None)


def chunks(text, speed):
    out, sp = [], speed
    for part in re.split(r"(<[\d.]+>|\{[\d.]+\}|//|/)", text):
        p = part.strip()
        if not p:
            continue
        if re.fullmatch(r"<[\d.]+>", p):
            sp = float(p[1:-1])
        elif p in ("/", "//") or re.fullmatch(r"\{[\d.]+\}", p):
            out[-1][2] = {"/": 0.22, "//": 0.5}.get(p) or float(p[1:-1])
        else:
            out.append([p, sp, 0.38])
            sp = speed
    return out


def parse(path):
    f = {"meta": {}, "say": {}, "chapters": []}
    s = None
    for n, line in enumerate(open(path, encoding="utf8"), 1):
        line = line.rstrip()
        if not line or line.startswith("%%"):
            continue
        head, rest = line[0], line[1:].strip()
        col = [c.strip() for c in rest.split("|")]
        if head == "%":
            k, v = rest.split(" ", 1)
            if k == "say":
                w, ph = v.split(" ", 1)
                f["say"][w] = ph.strip()
            else:
                f["meta"][k] = v.strip()
        elif head == "#":
            f["chapters"].append({"id": col[0], "number": col[1] or None, "title": col[2] or None, "gap": float(col[3]) if len(col) > 3 and col[3] else 0, "sentences": []})
        elif head == "=":
            s = {"id": col[0], "tag": col[1], "src": col[2].split() if len(col) > 2 else [], "text": "", "shots": [], "bite": None}
            f["chapters"][-1]["sentences"].append(s)
        elif head == "!":
            s["bite"] = {"id": col[0], "dur": float(col[1])}
        elif head == ">":
            at = None
            if rest.startswith("@"):
                at, rest = [x.strip() for x in rest[1:].split(">", 1)]
                col = [c.strip() for c in rest.split("|")]
            col += [""] * (5 - len(col))
            s["shots"].append({"at": at, "kind": col[0], "assets": col[1].split(), "picture": col[2], "on_screen": col[3], "motion": col[4]})
        else:
            assert s, f"line {n}: text before the first sentence"
            s["text"] += " " + line.strip()
    return f


def build(d):
    f = parse(f"{d}/film.txt")
    src = json.load(open(f"{d}/sources.json", encoding="utf8"))
    ast = json.load(open(f"{d}/assets.json", encoding="utf8"))
    m, speed, wpm = f["meta"], float(f["meta"]["speed"]), float(f["meta"]["wpm"])
    bad, warn, rows, seen, used_src, used_ast = [], [], [], set(), set(), set()
    clock = 0.6
    script = {"_note": "Written by platform/four-channels/film.py from film.txt; edit that file. Each sentence is spoken in chunks [text, speed, pause after in seconds]. Tags: " + "; ".join(f"{k} = {v}" for k, v in TAGS.items()) + ".",
              "title": m["title"], "voice": m["voice"], "lang": m["lang"], "lead_in": 0.6, "default_speed": speed, "lexicon": f["say"], "chapters": []}
    plan = {"_note": "Silences: 'gaps' before a sentence hold chapter cards; 'bites' after a sentence hold real recorded voices.", "gaps": {}, "bites": {}}
    text_md = [f"# {m['title']}", "", f"Narration script. Voice {m['voice']} at speed {speed}. Source numbers refer to `sources.json`; the word in brackets says what kind of claim each line carries.", ""]
    total_words = 0
    for ch in f["chapters"]:
        ss = []
        text_md += ["", f"## {ch['number'] + '. ' if ch['number'] else ''}{ch['title'] or 'Opening'}", ""]
        if ch["gap"]:
            plan["gaps"][ch["sentences"][0]["id"]] = ch["gap"]
        for i, s in enumerate(ch["sentences"]):
            sid = s["id"]
            if sid in seen:
                bad.append(f"{sid}: used twice")
            seen.add(sid)
            if s["tag"] not in TAGS:
                bad.append(f"{sid}: unknown tag {s['tag']}")
            if s["tag"] in MUST_CITE and not s["src"]:
                bad.append(f"{sid}: a {s['tag']} line without a source")
            for x in s["src"]:
                used_src.add(x)
                if x not in src:
                    bad.append(f"{sid}: source {x} is not in sources.json")
            cs = chunks(s["text"], speed)
            said = " ".join(c[0] for c in cs)
            if re.search(r"\d", said):
                bad.append(f"{sid}: digits in the narration; write numbers as words")
            if not s["shots"]:
                bad.append(f"{sid}: no shot")
            elif s["shots"][0]["at"]:
                bad.append(f"{sid}: its first shot does not start with the sentence")
            start = clock + (ch["gap"] if i == 0 else 0)
            t, places = start, []
            for c in cs:
                places.append((t, c[0]))
                t += words(c[0]) / wpm * 60 * speed / c[1] + c[2]
            if s["bite"]:
                plan["bites"][sid] = {"id": s["bite"]["id"], "after_chunk": len(cs) - 1, "dur": s["bite"]["dur"]}
                bite_at, t = t, t + s["bite"]["dur"]
            # a chapter card starts on the silence before the sentence, so the first word is still free for the next shot
            last_word = -1 if i == 0 and ch["gap"] and s["shots"] and s["shots"][0]["kind"] == "card" else 0
            for k, h in enumerate(s["shots"]):
                if h["at"] == "bite":
                    at = bite_at if s["bite"] else start
                elif h["at"]:
                    pos = said.lower().find(h["at"].lower())
                    w = word_at(said, h["at"])
                    if w is None:
                        bad.append(f"{sid}: shot anchor '{h['at']}' is not whole words of the sentence")
                    elif w <= last_word:
                        bad.append(f"{sid}: shot anchor '{h['at']}' does not come after the shot before it")
                    else:
                        last_word = w
                    at = start + ((bite_at if s["bite"] else t) - start) * max(pos, 0) / max(1, len(said))
                else:
                    at = clock if i == 0 else start
                if h["kind"] not in KINDS:
                    bad.append(f"{sid}: unknown shot kind {h['kind']}")
                if h["kind"] in NEEDS_ASSET and not h["assets"]:
                    bad.append(f"{sid}: a {h['kind']} shot must name its asset")
                if not h["picture"]:
                    bad.append(f"{sid}: a shot without a picture")
                for a in h["assets"]:
                    used_ast.add(a)
                    if a not in ast:
                        bad.append(f"{sid}: asset {a} is not in assets.json")
                rows.append({"shot": f"{sid}.{k + 1}", "chapter": ch["id"], "starts_on": sid + (f"@{h['at']}" if h["at"] else ""), "about_s": round(at, 1), **{x: h[x] for x in ("kind", "assets", "picture", "on_screen", "motion")}})
            clock = t
            total_words += words(said)
            ss.append({"id": sid, "tag": s["tag"], "src": s["src"], "chunks": cs})
            text_md.append(f"{said} `[{s['tag']}{' ' + ', '.join(s['src']) if s['src'] else ''}]`  ")
            if s["bite"]:
                text_md.append(f"*Real voice: {ast.get(s['bite']['id'], {}).get('what', s['bite']['id'])} ({s['bite']['dur']:.0f} s)*  ")
        script["chapters"].append({"id": ch["id"], "title": ch["title"], **({"number": ch["number"]} if ch["number"] else {}), "sentences": ss})
    for a, b in zip(rows, rows[1:] + [{"about_s": round(clock, 1)}]):
        a["for_s"] = round(b["about_s"] - a["about_s"], 1)
    limit = float(m.get("longest_shot", 9))
    for r in rows:
        if r["for_s"] > limit:
            warn.append(f"{r['shot']}: about {r['for_s']} s on one shot; needs a change inside it")
    for a, b in zip(rows, rows[1:]):
        if (a["kind"], a["assets"], a["picture"]) == (b["kind"], b["assets"], b["picture"]):
            bad.append(f"{b['shot']}: repeats the picture before it")
    warn += [f"source {x} is never cited" for x in sorted(set(k for k in src if k[0] != "_") - used_src)]
    warn += [f"asset {x} is never shown" for x in sorted(set(k for k in ast if k[0] != "_") - used_ast)]
    mix = {k: sum(r["kind"] == k for r in rows) for k in KINDS}
    secs = {k: round(sum(r["for_s"] for r in rows if r["kind"] == k)) for k in KINDS}
    report = {"title": m["title"], "words": total_words, "estimated_minutes": round(clock / 60, 1), "sentences": len(seen), "shots": len(rows),
              "average_shot_s": round(clock / len(rows), 1), "longest_shot_s": max(r["for_s"] for r in rows),
              "shots_by_kind": {k: v for k, v in mix.items() if v}, "seconds_by_kind": {k: v for k, v in secs.items() if v},
              "sources_cited": len(used_src), "assets_used": len(used_ast), "assets_not_yet_secured": sorted(a for a in used_ast if ast.get(a, {}).get("state") not in ("found", "ours")),
              "problems": bad, "notes": warn}
    md = [f"# Storyboard: {m['title']}", "", m.get("look", ""), "",
          f"{len(rows)} shots, about {report['estimated_minutes']} minutes, {report['average_shot_s']} s a shot on average. Times are estimates from word counts until the narration is recorded. Asset keys refer to `assets.json`, which holds the address, credit and rights of each one.", ""]
    ch_of = {c["id"]: c for c in f["chapters"]}
    said_of = {s["id"]: " ".join(c[0] for c in s["chunks"]) for c in script["chapters"] for s in c["sentences"]}
    last = last_s = None
    cell = lambda x: x.replace("|", "/")
    for r in rows:
        if r["chapter"] != last:
            c = ch_of[r["chapter"]]
            md += ["", f"## {c['number'] + '. ' if c['number'] else ''}{c['title'] or 'Opening'}", "", "| Time | Narration | Kind | Picture | On screen | Movement | Assets |", "|---|---|---|---|---|---|---|"]
            last = r["chapter"]
        sid, _, at = r["starts_on"].partition("@")
        said = said_of[sid] if sid != last_s else (f"… {at}" if at else "")
        last_s = sid
        md.append(f"| {int(r['about_s'] // 60)}:{int(r['about_s'] % 60):02d} | {cell(said)} | {r['kind']} | {cell(r['picture'])} | {cell(r['on_screen'])} | {cell(r['motion'])} | {' '.join('`' + a + '`' for a in r['assets'])} |")
    js = lambda x: json.dumps(x, ensure_ascii=False, indent=1) + "\n"
    return {"script.json": js(script), "narration-plan.json": js(plan), "storyboard.json": js({"title": m["title"], "report": report, "shots": rows}),
            "storyboard.md": "\n".join(md) + "\n", "narration.md": "\n".join(text_md) + "\n"}, report


if __name__ == "__main__":
    d = sys.argv[1].rstrip("/")
    files, report = build(d)
    if "--check" in sys.argv:
        for n, t in files.items():
            try:
                same = open(f"{d}/{n}", encoding="utf8").read() == t
            except FileNotFoundError:
                same = False
            if not same:
                report["problems"].append(f"{n} is out of date; run film.py {d}")
    else:
        for n, t in files.items():
            open(f"{d}/{n}", "w", encoding="utf8", newline="\n").write(t)
    print(json.dumps(report, ensure_ascii=False, indent=1))
    sys.exit(1 if report["problems"] else 0)
