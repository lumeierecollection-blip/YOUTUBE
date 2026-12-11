#!/usr/bin/env python3
"""Run one pipeline stage and record status + wall time + peak memory. usage: stage.py <name> <outdir> -- <cmd...>
Status file: <outdir>/status/<name>.json  (status: ok|failed). A stage that does not run is never recorded as ok."""
import json, pathlib, resource, subprocess, sys, time
name, out = sys.argv[1], pathlib.Path(sys.argv[2]); cmd = sys.argv[sys.argv.index("--") + 1:]
(out / "status").mkdir(parents=True, exist_ok=True); (out / "logs").mkdir(exist_ok=True)
t = time.time(); log = open(out / "logs" / f"{name}.log", "w")
r = subprocess.run(cmd, stdout=log, stderr=subprocess.STDOUT); dt = time.time() - t
rss = resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss  # KiB on Linux, includes only this stage's children (one stage per process)
tail = open(out / "logs" / f"{name}.log").read()[-500:]
json.dump({"stage": name, "status": "ok" if r.returncode == 0 else "failed", "rc": r.returncode, "seconds": round(dt, 1), "peak_rss_mb": round(rss / 1024, 1),
           "cmd": " ".join(cmd)[:200], "log_tail": "" if r.returncode == 0 else tail}, open(out / "status" / f"{name}.json", "w"), indent=1)
print(f"[{name}] rc={r.returncode} {dt:.1f}s peak {rss/1024:.0f} MB"); sys.exit(0)  # stage failure is recorded, not fatal: the report job decides
