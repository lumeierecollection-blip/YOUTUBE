import json, re, statistics as st, sys
CONN = r"\b(because|so|then|but|which|after|before|until|when|while|as a result|since|therefore|instead|however|that's why|this is why|and then)\b"
NUM = r"\b\d[\d,\.]*\b|\b(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twenty|thirty|seventy|hundred|thousand|million|billion|eight|six)\b"
d = json.load(open(sys.argv[1], encoding="utf-8")); out = {}
for k, ss in d.items():
    t = " ".join(ss); w = len(t.split())
    out[k] = {"sentences": len(ss), "words": w, "sent_len_mean": round(w / len(ss), 1), "est_dur_s@2.4wps": round(w / 2.4),
              "connectives_per_100w": round(100 * len(re.findall(CONN, t, re.I)) / w, 1), "numbers": len(re.findall(NUM, t, re.I)),
              "you_per_100w": round(100 * len(re.findall(r"\b(you|your)\b", t, re.I)) / w, 1)}
    print(k, out[k])
json.dump(out, open(sys.argv[2], "w", encoding="utf-8"), indent=1)
