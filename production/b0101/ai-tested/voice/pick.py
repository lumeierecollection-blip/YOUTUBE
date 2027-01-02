"""Choose the read whose transcript is closest to the script (ties: shortest). usage: pick.py DIR"""
import json, re, sys, difflib, shutil
d = sys.argv[1]; L = json.load(open(d + "/voice-log.json"))
def k(s):
    s = s.lower().replace("here what", "hear what").replace("-", " ").replace("there's", "there is")
    for a, b in (("twenty fourth", "24th"), ("twenty fifth", "25th"), ("four", "4"), ("24 ", "24th "), ("25.", "25th.")): s = s.replace(a, b)
    return re.sub(r"[^a-z0-9 ]", "", s).split()
best = max((r for r in L["reads"] if "error" not in r), key=lambda r: (difflib.SequenceMatcher(None, k(L["text"]), k(r["heard"]), autojunk=False).ratio(), -r["dur"]))
print("picked", json.dumps(best)); shutil.copy(f"{d}/{best['read']}.wav", d + "/final.wav"); shutil.copy(f"{d}/{best['read']}.words.json", d + "/final.words.json")
