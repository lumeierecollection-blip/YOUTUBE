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
KEYS = [k for k in (os.environ.get(n, "").strip() for n in ("GEMINI_API_KEY", "GEMINI_API_KEY_1", "GEMINI_API_KEY_2", "GEMINI_API_KEY_3")) if k]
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

def call(model, url, res, key):
    part = {"fileData": {"fileUri": url}}
    gc = {"responseMimeType": "application/json", "temperature": 0.2, "maxOutputTokens": 65536}
    if RES.get(res): gc["mediaResolution"] = RES[res]
    body = {"contents": [{"role": "user", "parts": [part, {"text": (HERE / "prompt.md").read_text(encoding="utf-8")}]}], "generationConfig": gc}
    return http("POST", f"{API}/models/{model}:generateContent", key, body)

def parse(text):
    t = text.strip()
    t = re.sub(r"^```(?:json)?\s*|\s*```$", "", t)
    return json.loads(t)

def run_one(v, models, force, out):
    vid = v["video_id"]; rp = out / "report" / f"{vid}.json"; rawp = out / "raw" / f"{vid}.json"
    if rp.exists() and not force and json.loads(rp.read_text()).get("status") == "OK":
        print(f"[skip] {vid} already analysed"); return "SKIPPED"
    url = f"https://www.youtube.com/watch?v={vid}"; res = v.get("media_resolution", "default"); attempts = []
    rec = {"video_id": vid, "url": url, "channel_key": v.get("channel_key"), "reference_channel": v.get("reference_channel"),
           "media_resolution": res, "analysis_date": datetime.date.today().isoformat(), "label": "AI VIDEO+AUDIO ANALYSIS (Gemini); not human viewing or listening",
           "attempts": attempts, "status": "FAILED"}
    for model in models:
        for ki, key in enumerate(KEYS):
            for retry in range(4):
                t0 = time.time(); st, j, hdr = call(model, url, res, key); dt = round(time.time() - t0, 1)
                msg = (j.get("error") or {}).get("message", "")[:300] if st != 200 else ""
                attempts.append({"model": model, "key_index": ki, "http": st, "seconds": dt, "error": msg})
                print(f"[{vid}] {model} key#{ki} try{retry} -> {st} in {dt}s {msg[:120]}", flush=True)
                if st == 200: break
                if st in (500, 502, 503, 504) or (st == 429 and retry < 2):
                    time.sleep(20 * (retry + 1) if st != 429 else 65); continue
                break
            if st == 200: break
            if st == 429: continue          # next key
            break                            # 400/403/404: another key will not help
        if st == 200: break
    rawp.parent.mkdir(parents=True, exist_ok=True); rp.parent.mkdir(parents=True, exist_ok=True)
    if st != 200:
        rec["status"] = "BLOCKED" if st in (400, 403, 404, 429) else "FAILED"; rec["error"] = j
        rawp.write_text(json.dumps(rec, indent=1)); rp.write_text(json.dumps(rec, indent=1)); return rec["status"]
    rec["model"] = model; rec["usage"] = j.get("usageMetadata"); rec["finish_reason"] = (j.get("candidates") or [{}])[0].get("finishReason")
    text = "".join(p.get("text", "") for p in (j.get("candidates") or [{}])[0].get("content", {}).get("parts", []))
    rawp.write_text(json.dumps({**rec, "response_text": text}, indent=1))
    try: rec["analysis"] = parse(text); rec["status"] = "OK"
    except Exception as e: rec["status"] = "PARSE_FAILED"; rec["parse_error"] = str(e)[:300]; rec["response_text_head"] = text[:1500]
    rp.write_text(json.dumps(rec, indent=1)); return rec["status"]

def main():
    req = json.load(open(sys.argv[1])); out = pathlib.Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
    if not KEYS: print("no GEMINI_API_KEY in the environment"); sys.exit(2)
    st, models = list_models()
    names = [m["name"].split("/")[-1] for m in models]
    (out / "models.json").write_text(json.dumps({"http": st, "models": [{"name": m["name"], "inputTokenLimit": m.get("inputTokenLimit"), "outputTokenLimit": m.get("outputTokenLimit")} for m in models]}, indent=1))
    print("generateContent models:", ", ".join(names))
    order = [m for m in req.get("models", []) if m in names] or [n for n in names if re.search(r"gemini-.*(flash|pro)", n) and not re.search(r"tts|image|embed|live|audio|lite|robotics|computer|learn", n)][:3]
    print("model order:", order)
    results = {}
    for i, v in enumerate(req["videos"]):
        results[v["video_id"]] = run_one(v, order, req.get("force", False), out)
        if i < len(req["videos"]) - 1: time.sleep(int(req.get("pause_seconds", 20)))
    print(json.dumps(results, indent=1))
    sys.exit(0 if all(r in ("OK", "SKIPPED", "BLOCKED") for r in results.values()) else 1)

if __name__ == "__main__": main()
