"""script.json + words.json (recognised narration) -> data.json: per-line start times, named cues and caption phrases in the script's spelling."""
import json, sys, re, difflib
script, words, dur, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), float(sys.argv[3]), sys.argv[4]
toks = [dict(t=w, l=l["id"]) for l in script["lines"] for w in l["text"].split()]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
a = [norm(t["t"]) for t in toks]; b = [norm(w["w"]) for w in words]
m = {}
for x in difflib.SequenceMatcher(None, a, b, autojunk=False).get_matching_blocks():
    for i in range(x.size): m[x.a + i] = x.b + i
i = 0
while i < len(toks):
    if i in m: toks[i]["s"], toks[i]["e"] = words[m[i]]["s"], words[m[i]]["e"]; i += 1; continue
    j = i
    while j < len(toks) and j not in m: j += 1
    lo = m[i-1] + 1 if i else 0; hi = m[j] if j < len(toks) else len(words)
    s = words[lo]["s"] if lo < hi else (toks[i-1]["e"] if i else 0); e = words[hi-1]["e"] if lo < hi else (words[hi]["s"] if hi < len(words) else dur)
    n = sum(len(toks[q]["t"]) for q in range(i, j)); c = s
    for q in range(i, j): toks[q]["s"] = c; c += (e - s) * len(toks[q]["t"]) / n; toks[q]["e"] = c
    i = j
def at(l, w): return round([t for t in toks if t["l"] == l and norm(t["t"]).startswith(w)][0]["s"], 3)
cue = {l["id"]: round([t for t in toks if t["l"] == l["id"]][0]["s"], 3) for l in script["lines"]}
cue.update(until=at("s1", "until"), island=at("s2", "philippine"), never=at("s3", "never"), trick=at("s5", "trick"), thirty=at("s6", "thirty"), stayed=at("s7", "stayed"),
           two=at("s8", "two"), alone=at("s8", "alone"), refused=at("s9", "refused"), commander=at("s10", "commander"), books=at("s11", "selling"), order=at("s12", "order"))
caps, cur = [], []
for i, t in enumerate(toks):
    cur.append(t); L = sum(len(x["t"]) + 1 for x in cur); end = re.search(r"[.,:?!]$", t["t"]); nl = i + 1 == len(toks) or toks[i+1]["l"] != t["l"]
    if end or nl or L >= 17: caps.append(cur); cur = []
C = []
for i, g in enumerate(caps):
    nx = caps[i+1][0]["s"] if i + 1 < len(caps) else dur
    C.append(dict(s=round(g[0]["s"], 3), e=round(min(nx - .04, g[-1]["e"] + .45), 3), w=[dict(t=x["t"].strip(".,:").upper(), s=round(x["s"], 3), n=round(g[k+1]["s"] if k + 1 < len(g) else 99, 3)) for k, x in enumerate(g)]))
json.dump(dict(dur=dur, cue=cue, caps=C), open(out, "w"), indent=1); print(json.dumps(cue))
