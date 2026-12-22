import json
import os
import platform
import subprocess
import time


def hardware():
    cpu = [x.split(":", 1)[1].strip() for x in open("/proc/cpuinfo") if x.startswith("model name")]
    mem = int(next(x for x in open("/proc/meminfo") if x.startswith("MemTotal")).split()[1]) / 1024 / 1024
    gpu = subprocess.run("lspci | grep -iE 'vga|3d|display' || true", shell=True, capture_output=True, text=True).stdout.strip()
    return {"cpu": cpu[0] if cpu else "?", "threads": len(cpu), "memory_gib": round(mem, 1), "graphics": gpu or "none listed",
            "os": platform.platform(), "run": os.environ.get("GITHUB_RUN_ID"), "utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}


def save(path, data):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    with open(path, "w", encoding="utf8") as h:
        json.dump({"hardware": hardware(), **data}, h, indent=1, ensure_ascii=False)
