"""Choose the read whose transcript is closest to the script (ties: shortest). usage: pick.py DIR"""
import json, re, sys, difflib, shutil
d = sys.argv[1]; L = json.load(open(d + "/voice-log.json")); k = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()
best = max((r for r in L["reads"] if "error" not in r), key=lambda r: (round(difflib.SequenceMatcher(None, k(L["text"]), k(r["heard"]), autojunk=False).ratio(), 2), -r["dur"]))
print("picked", json.dumps(best)); shutil.copy(f"{d}/{best['read']}.wav", d + "/final.wav"); shutil.copy(f"{d}/{best['read']}.words.json", d + "/final.words.json")
