"""hosted.py OUT_DIR : the same questions to hosted models we hold API keys for. A refused key or quota is recorded as such."""
import json
import os
import sys
import time
import urllib.error
import urllib.request

from common import save
from tasks import T

out = sys.argv[1]


def post(u, body, head):
    for n in range(6):
        try:
            req = urllib.request.Request(u, json.dumps(body).encode(), {"Content-Type": "application/json", "User-Agent": "tests/1.0", **head})
            return json.load(urllib.request.urlopen(req, timeout=180))
        except urllib.error.HTTPError as e:
            msg = e.read().decode("utf8", "replace")[:300]
            if e.code not in (429, 500, 502, 503) or n == 5:
                raise RuntimeError(f"HTTP {e.code} {msg}")
            time.sleep(20 * (n + 1))


def gemini(model):
    def f(p):
        d = post(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                 {"contents": [{"parts": [{"text": p}]}], "generationConfig": {"temperature": 0}}, {"x-goog-api-key": os.environ["GEMINI_API_KEY"]})
        return "".join(x.get("text", "") for x in d["candidates"][0].get("content", {}).get("parts", [])), d.get("modelVersion")
    return f


def openai_like(url, env, model):
    def f(p):
        d = post(url, {"model": model, "messages": [{"role": "user", "content": p}], "temperature": 0, "max_tokens": 4000}, {"Authorization": "Bearer " + os.environ[env]})
        return d["choices"][0]["message"]["content"] or "", d.get("model")
    return f


SET = {"gemini-flash-latest": gemini("gemini-flash-latest"),
       "gemini-flash-lite-latest": gemini("gemini-flash-lite-latest"),
       "mistral-large-latest": openai_like("https://api.mistral.ai/v1/chat/completions", "MISTRAL_API_KEY", "mistral-large-latest"),
       "groq-gpt-oss-120b": openai_like("https://api.groq.com/openai/v1/chat/completions", "GROQ_API_KEY", "openai/gpt-oss-120b")}
for name, fn in SET.items():
    rows, ver, fails = [], None, 0
    for t in T:
        a = time.time()
        try:
            ans, ver = fn(t["prompt"])
            rows.append({"id": t["id"], "group": t["group"], "answer": ans, "correct": bool(t["check"](ans)), "seconds": round(time.time() - a, 1)})
            fails = 0
        except Exception as e:
            rows.append({"id": t["id"], "group": t["group"], "error": str(e)[:300]})
            fails += 1
            print(name, t["id"], str(e)[:200], flush=True)
            if fails == 2:
                break
        time.sleep(5)
    ok = [r for r in rows if "answer" in r]
    print(name, ver, sum(r["correct"] for r in ok), "/", len(ok), flush=True)
    save(f"{out}/{name}.json", {"label": name, "reported_version": ver, "asked": len(ok), "correct": sum(r["correct"] for r in ok),
                                "complete": len(ok) == len(T), "rows": rows})
