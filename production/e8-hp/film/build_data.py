"""words.json (speech recognition of the finished narration) + script.json -> data.json: cue times by word position, and caption phrases with the script's own spelling."""
import json, sys, re
script, words, dur, out = json.load(open(sys.argv[1])), json.load(open(sys.argv[2])), float(sys.argv[3]), sys.argv[4]
toks = [dict(t=w, l=l["id"]) for l in script["lines"] for w in l["text"].replace("...", "").split()]
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
# align script tokens to recognised words by order (needleman-style greedy with small look-ahead); unmatched tokens are interpolated
import difflib
NUM = {"elevenhundredmile": "1100mile", "fourteen": "14000"}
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
    s = words[lo]["s"] if lo < hi else toks[i-1]["e"]; e = words[hi-1]["e"] if lo < hi else (words[hi]["s"] if hi < len(words) else dur)
    n = sum(len(toks[q]["t"]) for q in range(i, j)); c = s
    for q in range(i, j): toks[q]["s"] = c; c += (e - s) * len(toks[q]["t"]) / n; toks[q]["e"] = c
    print("interpolated", [toks[q]["t"] for q in range(i, j)], "from", [w["w"] for w in words[lo:hi]]); i = j
def at(l, w, k=0): return round([t for t in toks if t["l"] == l and norm(t["t"]) == w][k]["s"], 3)
cue = dict(eleven=at("s1", "elevenhundredmile"), hedge1=at("s1", "hedge"), across=at("s1", "across"), india=at("s1", "india"), tostop=at("s2", "to"), salt=at("s2", "salt"), this1=at("s3", "this"), cheaper=at("s3", "cheaper"), this2=at("s3", "this", 1), heavily=at("s3", "heavily"),
  planted=at("s4", "planted"), up=at("s4", "up"), twelve=at("s4", "twelve"), feet=at("s4", "feet"), guarded=at("s4", "guarded"), men=at("s4", "men"), oneman=at("s5", "one"), allan=at("s5", "allan"), but=at("s6", "but"), helped=at("s6", "helped"), found=at("s6", "found"),
  which=at("s7", "which"), independence=at("s7", "independence"), and2=at("s7", "and"), ended=at("s7", "ended"), salttax=at("s7", "salt"), hedge2=at("s8", "and"), vanished=at("s8", "vanished"))
caps, cur = [], []
for i, t in enumerate(toks):
    cur.append(t); L = sum(len(x["t"]) + 1 for x in cur); end = re.search(r"[.,:?!]$", t["t"]); nl = i + 1 == len(toks) or toks[i+1]["l"] != t["l"]
    if end or nl or L >= 17: caps.append(cur); cur = []
C = []
for i, g in enumerate(caps):
    nx = caps[i+1][0]["s"] if i + 1 < len(caps) else dur
    C.append(dict(s=round(g[0]["s"], 3), e=round(min(nx - .04, g[-1]["e"] + .45), 3), w=[dict(t=x["t"].strip(".,:").replace("eleven-hundred-mile", "1,100-mile").upper(), s=round(x["s"], 3), n=round((g[k+1]["s"] if k + 1 < len(g) else 99), 3)) for k, x in enumerate(g)]))
json.dump(dict(dur=dur, cue=cue, caps=C), open(out, "w"), indent=1); print(json.dumps(cue))
