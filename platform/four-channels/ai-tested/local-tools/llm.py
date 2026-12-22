"""llm.py SERVER_BINARY MODEL_PATH LABEL OUT_DIR [limit] : asks every question once, streams the answer, records speed and memory."""
import json
import os
import subprocess
import sys
import time
import urllib.request

from common import save
from tasks import T

binary, model, label, out = sys.argv[1:5]
limit = int(sys.argv[5]) if len(sys.argv) > 5 else len(T)
BUDGET = float(os.environ.get("BUDGET_S", 4.5 * 3600))
URL = "http://127.0.0.1:8099"
os.makedirs(out, exist_ok=True)
log = open(f"{out}/server-{label}.log", "w")
t0 = time.time()
srv = subprocess.Popen([binary, "-m", model, "-c", "8192", "-np", "1", "-t", str(os.cpu_count()), "--port", "8099", "--jinja"], stdout=log, stderr=log)


def ready():
    try:
        return json.load(urllib.request.urlopen(URL + "/health", timeout=5)).get("status") == "ok"
    except Exception:
        return False


def peak():
    try:
        return round(int(next(x for x in open(f"/proc/{srv.pid}/status") if x.startswith("VmHWM")).split()[1]) / 1024 / 1024, 2)
    except Exception:
        return None


def ask(prompt):
    body = {"messages": [{"role": "user", "content": prompt}], "temperature": 0, "seed": 1, "max_tokens": 4000, "stream": True, "timings_per_token": True}
    a, first, text, think, tim, end = time.time(), None, "", "", {}, None
    req = urllib.request.Request(URL + "/v1/chat/completions", json.dumps(body).encode(), {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=900) as r:
        for line in r:
            if not line.startswith(b"data: ") or b"[DONE]" in line:
                continue
            d = json.loads(line[6:])
            tim = d.get("timings") or tim
            for c in d.get("choices", []):
                end = c.get("finish_reason") or end
                x, y = c["delta"].get("content") or "", c["delta"].get("reasoning_content") or ""
                if (x or y) and first is None:
                    first = time.time() - a
                text += x
                think += y
            if time.time() - a > 1200:
                end = "stopped after 20 minutes"
                break
    rate = tim.get("predicted_per_second")
    return {"answer": text, "reasoning_characters": len(think), "first_token_s": first and round(first, 1), "seconds": round(time.time() - a, 1),
            "tokens": tim.get("predicted_n"), "tokens_per_second": rate and round(rate, 1), "finish": end}


folder = os.path.dirname(model)
res = {"label": label, "file": os.path.basename(model),
       "file_gb": round(sum(os.path.getsize(os.path.join(folder, f)) for f in os.listdir(folder) if f.endswith(".gguf")) / 1e9, 2)}
while not ready() and srv.poll() is None and time.time() - t0 < 1500:
    time.sleep(2)
res["load_seconds"] = round(time.time() - t0, 1)
res["loaded"] = ready()
rows = []
if res["loaded"]:
    for t in T[:: max(1, len(T) // limit)][:limit]:
        if time.time() - t0 > BUDGET:
            res["stopped"] = "time budget used"
            break
        try:
            r = ask(t["prompt"])
            r["correct"] = bool(t["check"](r["answer"]))
        except Exception as e:
            r = {"error": repr(e), "correct": False}
        rows.append({"id": t["id"], "group": t["group"], **r})
        print(label, t["id"], r.get("correct"), r.get("seconds"), r.get("tokens_per_second"), flush=True)
        res.update(peak_memory_gib=peak(), asked=len(rows), correct=sum(x["correct"] for x in rows), rows=rows)
        save(f"{out}/{label}.json", res)
        if srv.poll() is not None:
            res["stopped"] = f"server exited with code {srv.returncode}"
            break
res.update(asked=len(rows), correct=sum(x["correct"] for x in rows), rows=rows, server_exit=srv.poll())
save(f"{out}/{label}.json", res)
srv.terminate()
