#!/usr/bin/env python3
"""Claim gate. claims.json names, for every script line that states a fact, phrases that must be present in the text of
the source page(s) the line cites in sources.json. Any phrase that is missing, or any factual line without a claim,
fails the build.  usage: claims.py [REPORT.json] [--dump DIR]"""
import html, json, os, re, sys, time, urllib.request

DOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36"
BOT = "NewReferenceProduction/1.0 (https://github.com/lumeierecollection-blip/YOUTUBE; documentary fact check)"
J = lambda n: json.load(open(os.path.join(DOC, n), encoding="utf-8"))


def clean(s):
    s = re.sub(r"(?is)<(script|style|noscript)\b.*?</\1>", " ", s)
    s = re.sub(r"(?is)<sup\b[^>]*class=\"[^\"]*reference[^\"]*\".*?</sup>", "", s)
    s = re.sub(r"(?s)</?(a|i|b|em|strong|span|cite|abbr|u)\b[^>]*>", "", s)  # inline tags join, they do not split words
    s = re.sub(r"<[^>]+>", " ", s)
    return norm(html.unescape(s))


def norm(s):
    s = s.replace("’", "'").replace("‘", "'").replace("“", '"').replace("”", '"').replace("–", "-").replace("—", "-").replace("\xa0", " ")
    return re.sub(r"\s+", " ", s).strip().lower()


def fetch(url):
    err, wiki = None, re.match(r"https://en\.wikipedia\.org/wiki/(.+)$", url)
    ua, ask = UA, url
    if wiki:  # Wikimedia asks automated readers to use the API and say who they are
        ua = BOT
        ask = "https://en.wikipedia.org/w/api.php?action=parse&format=json&formatversion=2&prop=text&redirects=1&page=" + wiki.group(1)
    for i in range(4):
        try:
            req = urllib.request.Request(ask, headers={"User-Agent": ua, "Accept": "text/html,application/xhtml+xml,application/json", "Accept-Language": "en-US,en;q=0.9"})
            with urllib.request.urlopen(req, timeout=90) as r:
                body = r.read().decode("utf-8", "replace")
                return (json.loads(body)["parse"]["text"] if wiki else body), None
        except Exception as e:
            err = str(e); time.sleep(3 * (i + 1))
    return None, err


def main(argv):
    dump = argv[argv.index("--dump") + 1] if "--dump" in argv else None
    out = argv[0] if argv and argv[0] != "--dump" else None
    sources, claims, script = J("sources.json"), J("claims.json"), J("script.json")
    pages, errors = {}, {}
    used = sorted({s for c in claims["claims"] for s, _ in c["musts"]})
    for sid in used:
        raw, err = fetch(sources[sid]["url"])
        if raw is None: errors[sid] = err
        pages[sid] = clean(raw or "")
        if dump:
            os.makedirs(dump, exist_ok=True)
            open(os.path.join(dump, sid + ".txt"), "w", encoding="utf-8").write(pages[sid])
    have = {c["id"] for c in claims["claims"]}
    uncovered = [x["id"] for ch in script["chapters"] for x in ch["sentences"]
                 if x.get("tag") in ("confirmed", "statement", "reported") and x["id"] not in have]
    cited = {x["id"]: set(x.get("sources", x.get("src", [])) or []) for ch in script["chapters"] for x in ch["sentences"]}
    rows, bad = [], []
    for c in claims["claims"]:
        for sid, phrase in c["musts"]:
            ok = norm(phrase) in pages[sid]
            rows.append({"line": c["id"], "source": sid, "url": sources[sid]["url"], "phrase": phrase, "found": ok})
            if not ok: bad.append(f"{c['id']} {sid}: not found: {phrase}" + (f" (fetch failed: {errors[sid]})" if sid in errors else ""))
            if cited.get(c["id"]) and sid not in cited[c["id"]]: bad.append(f"{c['id']}: claim uses {sid}, which the line does not cite")
    bad += [f"{i}: factual line with no claim" for i in uncovered]
    rep = {"checked": len(rows), "found": sum(r["found"] for r in rows), "lines": len(have), "failures": bad, "rows": rows}
    if out: json.dump(rep, open(out, "w", encoding="utf-8"), indent=1)
    print(f"claims: {rep['found']}/{rep['checked']} phrases found across {rep['lines']} lines")
    for b in bad: print("FAIL", b)
    if bad: raise SystemExit(1)


if __name__ == "__main__":
    main(sys.argv[1:])
