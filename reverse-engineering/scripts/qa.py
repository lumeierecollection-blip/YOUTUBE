#!/usr/bin/env python3
"""Per-item QA + verdict. Checks integrity/consistency of the evidence (NOT accuracy). Verdict = worst honest status; BLOCKED/PARTIAL/NOT_APPLICABLE are never turned into PASS.
usage: qa.py <itemdir> <outfile> ; exit 1 only when verdict is FAIL"""
import csv, json, pathlib, sys
R, outf = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); checks = []
def chk(name, ok, detail="", level="FAIL"): checks.append({"check": name, "result": "PASS" if ok else level, "detail": "" if ok else detail})
def jl(p):
    try: return json.load(open(R / p))
    except Exception: return None
acq = jl("acquisition.json"); rep = jl("report/report.json") or jl("report.json"); stages = (rep or {}).get("stages", [])
if not acq: verdict = "FAIL"; chk("acquisition record exists", False, "none")
elif acq["status"] == "BLOCKED":
    chk("blocked item recorded every stage as BLOCKED/NOT_APPLICABLE (none run on unverified media)", all(s["status"] in ("BLOCKED", "NOT_APPLICABLE") for s in stages), "a stage ran or is missing without media")
    verdict = "BLOCKED"
elif acq["status"] == "FAIL": chk("acquisition", False, acq.get("reason", ""));
if acq and acq["status"] == "PASS":
    chk("acquisition verified (sha256 + full decode)", bool(acq.get("sha256")))
    ff = jl("ffprobe.json"); dur = float(ff["format"]["duration"]) if ff else None
    if ff: chk("ffprobe duration equals acquisition record", abs(dur - acq["validation"]["info"]["duration_s"]) < 0.5)
    psd = [float(r[3]) for r in list(csv.reader(open(R / "pyscenedetect-content.csv")))[2:]] if (R / "pyscenedetect-content.csv").exists() else None
    td = jl("teardown/manifest.json")
    roi_s = [float(r[3]) for r in list(csv.reader(open(R / "pyscenedetect-roi.csv")))[2:]] if (R / "pyscenedetect-roi.csv").exists() else None
    if psd and dur: chk("PySceneDetect cut times increasing and inside video", all(0 <= a < b <= dur + 0.1 for a, b in zip(psd, psd[1:])))
    if td and dur:
        sc = td["scenes"]; chk("teardown scenes tile the video", abs(sc[0]["start"]) < 0.05 and abs(sc[-1]["end"] - dur) < 0.5 and all(abs(a["end"] - b["start"]) < 0.2 for a, b in zip(sc, sc[1:])))
        miss = [k for b in td["beats"] for k in b["keyframes"] if not (R / "teardown" / k).exists()]; chk("teardown keyframe files exist", not miss, f"{len(miss)} missing")
    if psd and td:
        a, b = (len(roi_s) if roi_s else len(psd)), td["pacing"]["scene_count"]; src = "ROI PySceneDetect" if roi_s else "PySceneDetect"
        chk("shot detectors agree within 2x", max(a, b) <= 2 * max(1, min(a, b)), f"{src} {a} vs teardown {b}: layout likely needs eyes on frames", level="PARTIAL")
    if roi_s and dur: chk("ROI PySceneDetect cut times increasing and inside video", all(0 <= a < b <= dur + 0.1 for a, b in zip(roi_s, roi_s[1:])))
    tr = jl("transcript.json")
    if tr and dur:
        w = tr["words"]; chk("word timestamps monotone and inside duration", all(x["start"] <= x["end"] <= dur + 0.5 for x in w) and all(a["start"] <= b["start"] for a, b in zip(w, w[1:])))
    au = jl("audio.json")
    if au and dur: chk("audio analysed full duration", abs(au["duration_s"] - dur) < 1.0)
    rs = jl("review/review_smoke.json")
    if rs: chk("reviewer opens in Chrome, video loads, no console errors", rs["video_elements"] >= 1 and rs["video_ready_state"] >= 1 and not rs["console_errors"], json.dumps(rs)[:300])
    else: chk("reviewer smoke test ran", False, "no review_smoke.json")
    worst = [s["status"] for s in stages]
    verdict = "FAIL" if ("FAIL" in worst or "NOT_RUN" in worst or any(c["result"] == "FAIL" for c in checks)) else "PARTIAL" if ("PARTIAL" in worst or "BLOCKED" in worst or any(c["result"] == "PARTIAL" for c in checks)) else "PASS"
elif acq and acq["status"] == "FAIL": verdict = "FAIL"
res = {"verdict": verdict, "checks": checks, "stage_statuses": {s["stage"]: s["status"] for s in stages}}
json.dump(res, open(outf, "w"), indent=1)
for c in checks: print(f"{c['result']:8} {c['check']} {c['detail'][:100]}")
print("VERDICT", verdict); sys.exit(1 if verdict == "FAIL" else 0)
