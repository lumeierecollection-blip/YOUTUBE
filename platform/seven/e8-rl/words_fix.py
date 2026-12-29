"""Caption words = the script's own words (with punctuation), timed from Kokoro's tokens by letter position."""
import json, sys, re
W = json.load(open(sys.argv[1])); S = json.load(open(sys.argv[2])); L = lambda s: re.sub(r"[^a-z0-9éà]", "", s.lower()); out = []
for i, b in enumerate(S["beats"]):
    tk = [w for w in W["words"] if w["beat"] == i]; spans = []; c = 0
    for w in tk: n = len(L(w["text"])); spans.append((c, c + n, w)); c += n
    tot = c; ws = b["text"].split(); lt = sum(len(L(x)) for x in ws); assert tot == lt, (b["text"], [w["text"] for w in tk]); c = 0
    for x in ws:
        n = len(L(x)); hit = [s for s in spans if s[0] < c + n and s[1] > c]; out.append({"text": x, "start": hit[0][2]["start"], "end": hit[-1][2]["end"], "beat": i}); c += n
W["words"] = out; json.dump(W, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
