#!/usr/bin/env python3
"""Run one stage and record a status. Vocabulary (never collapsed into PASS):
  PASS (exit 0) | PARTIAL (exit 10) | BLOCKED (exit 11) | NOT_APPLICABLE (exit 12) | FAIL (any other exit / crash)
Also writes wall time and peak memory. Import: run_stage(name, outdir, cmd) ; CLI: stage.py <name> <outdir> -- <cmd...>  (CLI always exits 0 so one stage cannot stop the rest)."""
import json, pathlib, resource, subprocess, sys, time
CODES = {0: "PASS", 10: "PARTIAL", 11: "BLOCKED", 12: "NOT_APPLICABLE"}
def write_status(out, name, status, reason="", **kw):
    out = pathlib.Path(out); (out / "status").mkdir(parents=True, exist_ok=True)
    json.dump({"stage": name, "status": status, "reason": reason, **kw}, open(out / "status" / f"{name}.json", "w"), indent=1)
def run_stage(name, out, cmd, env=None):
    out = pathlib.Path(out); (out / "logs").mkdir(parents=True, exist_ok=True); t = time.time(); logp = out / "logs" / f"{name}.log"
    with open(logp, "w") as log:
        try: r = subprocess.run(cmd, stdout=log, stderr=subprocess.STDOUT, env=env); rc = r.returncode
        except Exception as e: log.write(f"could not start: {e}\n"); rc = 127
    dt = time.time() - t; rss = resource.getrusage(resource.RUSAGE_CHILDREN).ru_maxrss / 1024   # cumulative max over children so far (upper bound per stage)
    tail = logp.read_text(errors="replace")[-700:]; st = CODES.get(rc, "FAIL")
    write_status(out, name, st, "" if st == "PASS" else tail.strip().splitlines()[-1][:300] if tail.strip() else f"exit {rc}", rc=rc, seconds=round(dt, 1), peak_rss_mb_upper_bound=round(rss, 1), log_tail="" if st == "PASS" else tail)
    print(f"[{name}] {st} rc={rc} {dt:.1f}s", flush=True); return st
if __name__ == "__main__":
    name, out = sys.argv[1], sys.argv[2]; run_stage(name, out, sys.argv[sys.argv.index("--") + 1:]); sys.exit(0)
