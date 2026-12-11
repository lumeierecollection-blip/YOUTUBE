#!/usr/bin/env python3
"""Automated QA: integrity and consistency checks of the produced evidence. This is NOT an accuracy benchmark - there is no annotated truth for a fresh reference.
usage: qa.py <results_dir> <outfile> [review_smoke.json]"""
import csv, json, pathlib, sys
R, outf = pathlib.Path(sys.argv[1]), pathlib.Path(sys.argv[2]); checks = []
def chk(name, ok, detail="", level="fail"):
    checks.append({"check": name, "result": "pass" if ok else level, "detail": "" if ok else detail})
def jl(p):
    try: return json.load(open(R / p))
    except Exception: return None
acq = jl("acquisition/acquisition.json"); chk("acquisition ok and verified", bool(acq and acq["status"] == "ok" and acq.get("sha256")), str(acq and acq.get("failure")))
ff = jl("visual/ffprobe.json"); dur = float(ff["format"]["duration"]) if ff else None
if acq and ff and acq.get("sha256"): chk("duration in ffprobe equals acquisition record", abs(dur - acq["validation"]["info"]["duration_s"]) < 0.5)
psd = [float(r[3]) for r in list(csv.reader(open(R / "visual/pyscenedetect-content.csv")))[2:]] if (R / "visual/pyscenedetect-content.csv").exists() else None
td = jl("visual/teardown/manifest.json")
if psd and dur: chk("PySceneDetect cut times inside video and increasing", all(0 <= a < b <= dur + 0.1 for a, b in zip(psd, psd[1:])) and psd[-1] <= dur)
if td and dur:
    sc = td["scenes"]; chk("teardown scenes tile the video", abs(sc[0]["start"]) < 0.05 and abs(sc[-1]["end"] - dur) < 0.5 and all(abs(a["end"] - b["start"]) < 0.2 for a, b in zip(sc, sc[1:])))
    missing = [k for b in td["beats"] for k in b["keyframes"] if not (R / "visual/teardown" / k).exists()]; chk("every teardown keyframe file exists", not missing, f"{len(missing)} missing")
    chk("contact sheets exist", any((R / "visual/teardown/sheets").glob("*.jpg")))
if psd and td:
    a, b = len(psd), td["pacing"]["scene_count"]; chk("shot detectors agree within 2x on shot count", max(a, b) <= 2 * max(1, min(a, b)), f"PySceneDetect {a} vs teardown {b} - disagreement means the layout needs eyes on frames", level="warn")
tr = jl("transcribe/transcript.json")
if tr and dur:
    w = tr["words"]; chk("word timestamps monotone and within duration", all(x["start"] <= x["end"] <= dur + 0.5 for x in w) and all(a["start"] <= b["start"] for a, b in zip(w, w[1:])))
    chk("transcript has words (if audio has speech)", len(w) > 0, "0 words: either no speech or transcription failed", level="warn")
au = jl("audio/audio.json")
if au and dur: chk("audio analysed full duration", abs(au["duration_s"] - dur) < 1.0)
al = jl("align/alignment.json"); 
if al: chk("alignment lists no missing inputs", not al["missing_inputs"], str(al["missing_inputs"]), level="warn")
ri = jl("ocr/reav-index/index.json")
if ri: chk("OCR index has sampled frames", len(ri.get("frames", [])) > 0)
rs = jl("review/review_smoke.json")
if rs: chk("reviewer opens, video element loads, no console errors", rs["video_elements"] >= 1 and rs["video_ready_state"] >= 1 and not rs["console_errors"], json.dumps(rs)[:300])
else: chk("reviewer smoke test ran", False, "no review_smoke.json")
rep = jl("report/report.json")
if rep: chk("every stage ok or unavailable (none failed)", all(s["status"] in ("ok", "unavailable") for s in rep["stages"]), ",".join(f"{s['stage']}={s['status']}" for s in rep["stages"] if s["status"] not in ("ok", "unavailable")))
if rep: chk("no required stage is not_run", all(s["status"] != "not_run" for s in rep["stages"]), ",".join(s["stage"] for s in rep["stages"] if s["status"] == "not_run"))
res = {"checks": checks, "passed": sum(c["result"] == "pass" for c in checks), "warnings": sum(c["result"] == "warn" for c in checks), "failed": sum(c["result"] == "fail" for c in checks)}
json.dump(res, open(outf, "w"), indent=1); [print(f"{c['result']:5} {c['check']} {c['detail'][:100]}") for c in checks]; print(res["passed"], "passed", res["warnings"], "warn", res["failed"], "failed")
sys.exit(1 if res["failed"] else 0)
