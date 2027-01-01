#!/usr/bin/env python3
"""Layout audit of a documentary plan, run after the assets exist and before any chunk is rendered.

    python audit.py JOB.json TIMING.json OUT_DIR

Draws the film every STEP seconds in the real renderer and asks the stage where each label and highlighted passage landed.
It fails the job for a label that is only ever cut by the frame edge, under the captions or too small to read; a highlighted
passage that is never large enough to read or never inside the frame. OUT_DIR gets audit.json and a still per fault."""
import json
import pathlib
import sys

STEP, LASTS = 0.5, 1.0                 # seconds between samples; how long a fault must stay to count
LABEL_MIN, PASSAGE_MIN, EDGE = 24, 26, 8   # on-screen line height in pixels at 1080 wide; tolerated overhang


def faults_at(state):
    """What is wrong with each label in one sampled frame: {(scene, label): reason or None}. Labels out of shot are absent."""
    W, H, cap = state["width"], state["height"], state["captionY"]
    out = {}
    for it in state["items"]:
        if it["kind"] != "label":
            continue
        x0, y0, x1, y1 = it["box"]
        if x1 < 0 or x0 > W or y1 < 0 or y0 > H:
            continue                   # wholly out of shot: the camera has not reached it
        why = None
        if x0 < -EDGE or x1 > W + EDGE or y0 < -EDGE or y1 > H + EDGE:
            why = "cut by the frame edge"
        elif y1 > cap - 70 and y0 < cap + 40:
            why = "under the captions"
        elif it["line"] < LABEL_MIN:
            why = f"{it['line']:.0f}px text, unreadable"
        out[(it["scene"], it["label"])] = why
    return out


def judge(states):
    """states: [(t, state)]. A moving camera may carry a label past an edge, so the rule is about what the viewer got:
    every label and highlighted passage that comes on screen must be cleanly readable for LASTS seconds in its scene."""
    seen, clean, why, passages = {}, {}, {}, {}
    for _, state in states:
        for key, reason in faults_at(state).items():
            seen[key] = seen.get(key, 0) + STEP
            clean.setdefault(key, 0)
            if reason:
                why[key] = reason
            else:
                clean[key] += STEP
        for it in state["items"]:
            if it["kind"] != "passage":
                continue
            x0, y0, x1, y1 = it["box"]
            inside = x0 >= -EDGE and x1 <= state["width"] + EDGE and y0 >= 0 and y1 <= state["height"]
            key = (it["scene"], it["label"])
            passages[key] = passages.get(key, 0) + (STEP if inside and it["line"] >= PASSAGE_MIN else 0)
    bad = [f"scene {k[0]} label {k[1]!r}: {why[k]}; readable for {clean[k]:.1f}s of {seen[k]:.1f}s" for k in why if clean[k] < LASTS and seen[k] >= LASTS]
    bad += [f"scene {k[0]} passage {k[1]}: readable for {s:.1f}s (needs {LASTS}s at {PASSAGE_MIN}px lines, inside the frame)" for k, s in passages.items() if s < LASTS]
    return bad


def main(jobf, timingf, outdir):
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[1] / "tools"))
    import common as C
    import render as R
    from playwright.sync_api import sync_playwright
    job = C.load_job(jobf)
    timing = json.loads(pathlib.Path(timingf).read_text(encoding="utf-8"))
    out = pathlib.Path(outdir)
    out.mkdir(parents=True, exist_ok=True)
    port = R.serve()
    page_rel = C.path(job, job["engine"]["page"]).resolve().relative_to(C.REPO).as_posix()
    states, shots = [], {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-angle=swiftshader", "--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist"])
        pg = b.new_page(viewport={"width": job["width"], "height": job["height"]})
        errors = []
        pg.on("pageerror", lambda e: errors.append(str(e)))
        pg.add_init_script(f"window.LF_DATA={json.dumps(R.lf_data(job, timing))};")
        pg.goto(f"http://127.0.0.1:{port}/{page_rel}", wait_until="load")
        pg.wait_for_function("window.LF_PAGE", timeout=120000)
        pg.evaluate("window.LF_PAGE.ready")
        total = C.total_frames(job, timing)
        for f in range(0, total, max(1, int(STEP * job["fps"]))):
            pg.evaluate("f => window.LF_PAGE.seek(f)", f)
            state = pg.evaluate("window.__AUDIT()")
            t = f / job["fps"]
            states.append((t, state))
            if any(faults_at(state).values()) and state["scene"] not in shots:
                shots[state["scene"]] = t
                pg.screenshot(path=str(out / f"scene-{state['scene']:02d}.jpg"), type="jpeg", quality=80)
            if errors:
                raise SystemExit(f"page error: {errors[0]}")
        b.close()
    bad = judge(states)
    (out / "audit.json").write_text(json.dumps({"faults": bad, "samples": len(states)}, indent=1), encoding="utf-8")
    for x in bad:
        print("layout FAIL:", x)
    print("layout:", "FAIL" if bad else "PASS")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:4]))
