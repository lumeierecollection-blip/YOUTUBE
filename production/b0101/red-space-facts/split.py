"""Split the one read into the cold open (hook.json) and the film body (words.json, shifted to start at zero).
python split.py take.json hook.txt words.json hook.json"""
import json, sys
take, hooktxt, wout, hout = sys.argv[1:5]
J = json.load(open(take)); W = J["words"]; N = len(open(hooktxt).read().split())
h = round((W[N]["start"] - W[0]["start"]) * 30); D = h / 30
shift = lambda w, d: {**w, "start": w["start"] - d, "end": w["end"] - d}
json.dump({**J, "words": [shift(w, D) for w in W[N:]]}, open(wout, "w"))
json.dump({"h": h, "D": D, "words": [shift(w, 0.2) for w in W[:N]]}, open(hout, "w"))
print("hook frames", h, "seconds", D)
