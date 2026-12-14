#!/usr/bin/env python3
"""Analyse public YouTube videos with the Gemini API's official YouTube-URL input (no download, no cookies, no proxy).

usage: analyze_video.py <request.json> <out_dir>
request.json: {"videos":[{"video_id","channel_key","reference_channel","media_resolution"?}], "models":[...], "force":false}
Per video it writes <out_dir>/raw/<id>.json (the exact API response plus our run record) and <out_dir>/report/<id>.json
(the parsed analysis + run metadata). A video already analysed with status OK is skipped unless force is true.
Key: env GEMINI_API_KEY (+ GEMINI_API_KEY_1..3 as fallbacks on quota errors). Never printed or stored.
"""
import json, os, sys, time, datetime, urllib.request, urllib.error, pathlib, re

API = "https://generativelanguage.googleapis.com/v1beta"
HERE = pathlib.Path(__file__).resolve().parent
KEYS = [k for k in (os.environ.get(n, "").strip() for n in ("GEMINI_API_KEY", "GEMINI_API_KEY_1", "GEMINI_API_KEY_2", "GEMINI_API_KEY_3", "GEMINI_API_KEY_4")) if k]
RES = {"low": "MEDIA_RESOLUTION_LOW", "medium": "MEDIA_RESOLUTION_MEDIUM", "default": None}

def http(method, url, key, body=None, timeout=900):
    req = urllib.request.Request(url, data=None if body is None else json.dumps(body).encode(), method=method,
                                 headers={"x-goog-api-key": key, "content-type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r: return r.status, json.loads(r.read() or b"{}"), dict(r.headers)
    except urllib.error.HTTPError as e:
        raw = e.read().decode("utf-8", "replace")
        try: return e.code, json.loads(raw), dict(e.headers)
        except Exception: return e.code, {"raw": raw[:2000]}, dict(e.headers)

def list_models():
    st, j, _ = http("GET", f"{API}/models?pageSize=200", KEYS[0], timeout=60)
    if st != 200: return st, []
    return st, [m for m in j.get("models", []) if "generateContent" in m.get("supportedGenerationMethods", [])]

def call(model, url, res, key, seg=None):
    part = {"fileData": {"fileUri": url}}
    note = ""
    if seg:
        part["videoMetadata"] = {"startOffset": f"{seg[0]}s", "endOffset": f"{seg[1]}s"}
        note = (f"\n\nSEGMENT NOTICE: this request attaches ONLY the part of the video from {seg[0]}s to {seg[1]}s. "
                f"Use the ORIGINAL video's clock for every timestamp (so they fall between {seg[0]} and {seg[1]}). "
                + ("This is the first segment: fill 'opening'. " if seg[0] == 0 else "This is not the first segment: set 'opening' to null. ")
                + ("This is the last segment: fill 'ending'. " if seg[2] else "This is not the last segment: set 'ending' to null. ")
                + "List a visual_timeline entry for every distinct shot or graphic change you can perceive in this segment, not only the big ones.")
    gc = {"responseMimeType": "application/json", "temperature": 0.2, "maxOutputTokens": 65536}
    if RES.get(res): gc["mediaResolution"] = RES[res]
    body = {"contents": [{"role": "user", "parts": [part, {"text": (HERE / "prompt.md").read_text(encoding="utf-8") + note}]}], "generationConfig": gc}
    return http("POST", f"{API}/models/{model}:generateContent", key, body)

MAX_ANALYSE = 600  # free-tier daily quota ran out after about 3 long references in run 49150308687 (163 HTTP 429); first 10 min + last 150 s per reference

def watch_page_duration(vid):
    """Reads lengthSeconds from the public watch page (metadata only, no media). None if YouTube does not serve it."""
    try:
        req = urllib.request.Request(f"https://www.youtube.com/watch?v={vid}", headers={"User-Agent": "Mozilla/5.0", "Accept-Language": "en"})
        with urllib.request.urlopen(req, timeout=30) as r: m = re.search(r'"lengthSeconds":"(\d+)"', r.read().decode("utf-8", "replace"))
        return int(m.group(1)) if m else None
    except Exception: return None

def parse(text):
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", text.strip())
    return json.loads(t)

def ask(models, url, res, seg, attempts, tag):
    """One request with model/key fallback and retry. Returns (status, response_json, model)."""
    st, j, model = 0, {}, None
    for model in models:
        for ki, key in enumerate(KEYS):
            for retry in range(4):
                t0 = time.time(); st, j, hdr = call(model, url, res, key, seg); dt = round(time.time() - t0, 1)
                msg = (j.get("error") or {}).get("message", "")[:300] if st != 200 else ""
                attempts.append({"seg": seg and seg[:2], "model": model, "key_index": ki, "http": st, "seconds": dt, "error": msg})
                print(f"[{tag}] {model} key#{ki} try{retry} -> {st} in {dt}s {msg[:110]}", flush=True)
                if st == 200: return st, j, model
                if st in (500, 502, 503, 504) or (st == 429 and retry < 2):
                    time.sleep(20 * (retry + 1) if st != 429 else 65); continue
                break
            if st != 429: break          # 400/403/404: another key will not help
    return st, j, model

def merge(parts):
    """parts: list of (seg, analysis). Keeps every segment's own block under segments[]; flat timelines are concatenations."""
    out = {"video": parts[0][1].get("video"), "opening": parts[0][1].get("opening"), "ending": parts[-1][1].get("ending"),
           "visual_timeline": [], "audio_timeline": [], "story_structure": [], "specific_examples": [], "limitations": [], "production_by_segment": [], "confidence_by_segment": []}
    for seg, a in parts:
        for k in ("visual_timeline", "audio_timeline", "story_structure", "specific_examples"): out[k] += a.get(k) or []
        out["limitations"] += a.get("limitations") or []
        out["production_by_segment"].append({"segment": seg[:2], "production": a.get("production")}); out["confidence_by_segment"].append({"segment": seg[:2], "confidence": a.get("confidence")})
    out["limitations"] = sorted(set(map(str, out["limitations"])))
    return out

def run_one(v, models, force, out, seg_len):
    vid = v["video_id"]; rp = out / "report" / f"{vid}.json"; rawp = out / "raw" / f"{vid}.json"
    if rp.exists() and not force and json.loads(rp.read_text()).get("status") == "OK":
        print(f"[skip] {vid} already analysed"); return "SKIPPED"
    url = f"https://www.youtube.com/watch?v={vid}"; res = v.get("media_resolution", "default"); attempts = []
    dur = v.get("known_duration_seconds") or watch_page_duration(vid)
    segs = [None]
    # Long videos: analyse the first `cap` seconds plus the last 150 s (so the ending and CTA are still seen).
    # The gap in between is NOT analysed and is recorded in the report as `not_analysed`.
    cap = int(v.get("max_analyse_seconds", MAX_ANALYSE))
    windows = [(0, int(dur) + 1)] if dur else []
    if dur and cap and dur > cap + 300: windows = [(0, cap), (int(dur) - 150, int(dur) + 1)]
    if seg_len and dur and dur > seg_len * 1.3:
        segs = []
        for wi, (a, b) in enumerate(windows):
            n = -(-(b - a) // seg_len)
            segs += [(a + i * seg_len, min(b, a + (i + 1) * seg_len), wi == len(windows) - 1 and i == n - 1) for i in range(n)]
    rec = {"video_id": vid, "url": url, "channel_key": v.get("channel_key"), "reference_channel": v.get("reference_channel"), "role": v.get("role", "reference"), "media_resolution": res,
           "duration_seconds": dur, "analysed_windows": windows, "not_analysed": [windows[0][1], windows[1][0]] if len(windows) > 1 else None,
           "segment_seconds": seg_len if segs[0] else None, "analysis_date": datetime.date.today().isoformat(),
           "label": "AI VIDEO+AUDIO ANALYSIS (Gemini); not human viewing or listening", "attempts": attempts, "status": "FAILED"}
    rawp.parent.mkdir(parents=True, exist_ok=True); rp.parent.mkdir(parents=True, exist_ok=True)
    parts, raws, usage, model = [], [], [], None
    def do_seg(seg, depth=0):
        """Returns (ok, [(seg, analysis)], model). A reply that is not valid JSON (e.g. cut off mid-list) is retried on the two halves of the segment."""
        nonlocal model
        st, j, model = ask(models, url, res, seg, attempts, vid + (f"@{seg[0]}" if seg else ""))
        if st != 200:
            rec["status"] = "BLOCKED" if st in (400, 403, 404, 429) else "FAILED"; rec["error"] = j; rec["failed_segment"] = seg and seg[:2]; return False, []
        text = "".join(p.get("text", "") for p in (j.get("candidates") or [{}])[0].get("content", {}).get("parts", []))
        usage.append(j.get("usageMetadata")); raws.append({"seg": seg and seg[:2], "model": model, "finish_reason": (j.get("candidates") or [{}])[0].get("finishReason"), "response_text": text})
        try: return True, [(seg or (0, int(dur or 0), True), parse(text))]
        except Exception as e:
            if seg and depth < 2 and seg[1] - seg[0] > 50:
                mid = (seg[0] + seg[1]) // 2; print(f"[{vid}] unparsable reply for {seg[:2]} ({str(e)[:60]}); retrying as halves", flush=True)
                ok1, p1 = do_seg((seg[0], mid, False), depth + 1)
                if not ok1: return False, []
                ok2, p2 = do_seg((mid, seg[1], seg[2]), depth + 1)
                return ok2, p1 + p2
            rec["status"] = "PARSE_FAILED"; rec["parse_error"] = str(e)[:300]; rec["response_text_head"] = text[-1500:]; return False, []
    for seg in segs:
        ok, got = do_seg(seg)
        if not ok:
            rawp.write_text(json.dumps({**rec, "raw_segments": raws}, indent=1)); rp.write_text(json.dumps(rec, indent=1)); return rec["status"]
        parts += got
        if seg and seg is not segs[-1]: time.sleep(int(v.get("segment_pause_seconds", 8)))
    rec["model"] = model; rec["usage_by_request"] = usage
    rec["usage_total_tokens"] = sum((u or {}).get("totalTokenCount", 0) for u in usage)
    rec["usage_video_tokens"] = sum(d.get("tokenCount", 0) for u in usage for d in (u or {}).get("promptTokensDetails", []) if d.get("modality") == "VIDEO")
    rec["analysis"] = merge(sorted(parts, key=lambda x: x[0][0])) if segs[0] else parts[0][1]; rec["status"] = "OK"
    rawp.write_text(json.dumps({**rec, "raw_segments": raws}, indent=1)); rp.write_text(json.dumps(rec, indent=1)); return "OK"

def main():
    req = json.load(open(sys.argv[1])); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    if not KEYS: print("no GEMINI_API_KEY in the environment"); sys.exit(2)
    st, models = list_models()
    names = [m["name"].split("/")[-1] for m in models]
    (out / "models.json").write_text(json.dumps({"http": st, "models": [{"name": m["name"], "inputTokenLimit": m.get("inputTokenLimit"), "outputTokenLimit": m.get("outputTokenLimit")} for m in models]}, indent=1))
    print("generateContent models:", ", ".join(names))
    order = [m for m in req.get("models", []) if m in names] or [n for n in names if re.search(r"gemini-.*(flash|pro)", n) and not re.search(r"tts|image|embed|live|audio|lite|robotics|computer|learn", n)][:3]
    print("model order:", order)
    results = {}; t_start = time.time(); budget = int(os.environ.get("TIME_BUDGET_SECONDS", "5400"))
    for i, v in enumerate(req["videos"]):
        if time.time() - t_start > budget:
            results[v["video_id"]] = "DEFERRED"; continue   # picked up by the next run (done videos are skipped)
        results[v["video_id"]] = run_one(v, order, req.get("force", False), out, int(req.get("segment_seconds", 0)))
        if i < len(req["videos"]) - 1: time.sleep(int(req.get("pause_seconds", 20)))
    print(json.dumps(results, indent=1))
    sys.exit(0 if all(r in ("OK", "SKIPPED", "BLOCKED", "DEFERRED") for r in results.values()) else 1)

if __name__ == "__main__": main()
