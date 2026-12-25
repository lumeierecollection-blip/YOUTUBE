"""Check, from the rendered video itself, that each sound effect arrives with its animation (issue #29).
usage: python sync-report.py <video.mp4> <sfx-stem.wav> <sfx-plan.json> <sounds-dir> <out-dir>
Audio: each planned sound is found in the effects-only stem by cross-correlation with its source file, giving where it really
starts (to the sample) and so where its anchor (onset or peak) really falls. Video: in the event's screen box, frame-to-frame change
gives when the motion starts and ends. A sound passes when its anchor is within 1 frame of plan, the matching visual moment is within
2 frames, nothing plays before its graphic starts moving (onset-aligned sounds), a 'with_motion' sound has faded by the time the
movement ends (+0.3 s), and the box actually moves (no sound on a static scene).
Writes sync-report.json, sync-report.md and sync-evidence.png (motion curve vs effect envelope around each anchor)."""
import json, os, subprocess, sys
import numpy as np

video, stem, plan_p, sounds_dir, out = sys.argv[1:6]
os.makedirs(out, exist_ok=True)
plan = json.load(open(plan_p)); fps = plan["fps"]; SR = 48000; S = 4  # video analysed at 1/4 size


def dec_audio(p):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


stem_a = dec_audio(stem)
w, h = 1080 // S, 1920 // S
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", video, "-vf", f"fps={fps},scale={w}:{h},format=gray", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
V = np.frombuffer(raw, dtype=np.uint8).reshape(-1, h, w).astype(np.int16)
diff = np.concatenate([np.zeros((1, h, w), np.int16), np.abs(np.diff(V, axis=0))])


def motion(box):
    x, y, bw, bh = [int(round(v / S)) for v in box]
    return diff[:, max(0, y):y + bh, max(0, x):x + bw].mean(axis=(1, 2))


def locate(s):
    src = dec_audio(os.path.join(sounds_dir, s["file"]))
    played = max(0.03, min(0.3, s["fade_at_s"] - s["start_s"]))
    a0 = int(s["trim_s"] * SR); ref = src[a0:a0 + int(played * SR)] * (10 ** (s["gain_db"] / 20))
    lo = max(0, int((s["start_s"] - 0.1) * SR)); seg = stem_a[lo:lo + int(0.2 * SR) + len(ref)]
    if len(seg) < len(ref) or not np.any(ref):
        return None, 0.0
    n = 1 << int(np.ceil(np.log2(len(seg) + len(ref))))
    c = np.fft.irfft(np.fft.rfft(seg, n) * np.conj(np.fft.rfft(ref, n)), n)[: len(seg) - len(ref) + 1]
    k = int(np.argmax(c))
    norm = np.sqrt(np.sum(seg[k:k + len(ref)] ** 2) * np.sum(ref ** 2)) + 1e-12
    return (lo + k) / SR, float(c[k] / norm)


def visual_offset(m, event, win, f0):
    """Frames between the planned first visible frame of the animation and the first frame the box actually changes.
    Preferred: a clean rise (a frame with almost no change, then a clear change) near the planned frame. If the box was quiet
    before, the first frame over a small threshold. For an ease-in-out move in a busy box, the frame of fastest change.
    Returns (offset or None, note)."""
    t_vis = m["t"] + m.get("appear_frac", 0) * m["dur"]
    expect = int(np.floor(t_vis * fps + 1e-9)) + 1
    k0 = expect - f0
    if m["ease"] == "easeInOut" and m["anchor"] == "fastest" and not m.get("appear_frac"):
        # a move whose sound locks to its fastest frame: measure that frame directly (robust when other things leave the box first)
        a, z = max(0, k0), min(len(win), k0 + int(round(m["dur"] * fps)) + 1)
        if z > a and win[a:z].max() >= 3.0:
            k = a + int(np.argmax(win[a:z]))
            return float(f0 + k - int(np.ceil((m["t"] + m["dur"] / 2) * fps - 1e-9))), "measured at the fastest frame"
    rises = [k for k in range(max(1, k0 - 4), min(len(win), k0 + 5)) if win[k] >= 3.0 and win[k - 1] <= 1.0]
    if rises:
        k = min(rises, key=lambda k: abs(k - k0))
        return float(f0 + k - expect), ""
    base = win[max(0, k0 - 6):max(1, k0)]
    if len(base) and float(np.median(base)) <= 0.5:
        for k in range(max(0, k0 - 4), len(win)):
            if win[k] >= 1.0:
                return float(f0 + k - expect), ""
    return None, "not measurable: other elements move through this box at the same time"


rows = []
for s in plan["sounds"]:
    real_start, corr = locate(s)
    real_anchor = None if real_start is None else real_start + s["file_anchor_s"] - s["trim_s"]
    m = s["motion"]; mc = motion(m["box"])
    f0 = max(1, int(np.floor((m["t"] - 0.4) * fps))); f1 = min(len(mc) - 1, int(np.ceil((m["end"] + 0.4) * fps)))
    win = mc[f0:f1 + 1]
    peak = float(win.max()) if len(win) else 0.0
    vo, vcorr = visual_offset(m, s["event"], win, f0)
    plan_f = s["anchor_s"] * fps
    a_f = None if real_anchor is None else real_anchor * fps
    r = {"event": s["event"], "n": s["n"], "role": s["role"], "sound": s["sound"], "align": s["align"], "planned_frame": round(plan_f, 2),
         "audio_anchor_frame": None if a_f is None else round(a_f, 2), "audio_vs_plan_frames": None if a_f is None else round(a_f - plan_f, 2), "match_corr": round(corr, 3),
         "picture_vs_plan_frames": None if vo is None else round(vo, 2), "picture_note": vcorr, "motion_strength": round(peak, 2),
         "visual_anchor_frame": None if vo is None else round(plan_f + vo, 2),
         "audio_vs_visual_frames": None if (a_f is None or vo is None) else round(a_f - (plan_f + vo), 2)}
    fails = []
    if r["audio_vs_plan_frames"] is None or abs(r["audio_vs_plan_frames"]) > 1: fails.append("audio not within 1 frame of plan")
    if peak < 1.0: fails.append("no motion in the event's box (sound on a static scene?)")
    elif vo is not None and (r["audio_vs_visual_frames"] is None or abs(r["audio_vs_visual_frames"]) > 2): fails.append("audio more than 2 frames from the picture")
    if s["align"] == "onset" and vo is not None and a_f is not None and a_f < m["t"] * fps + vo - 1.5 and s["motion"]["anchor"] == "start": fails.append("sound before its graphic appears")
    if s.get("role") in ("move", "enter", "reveal", "draw") and vo is not None and s["fade_at_s"] > m["end"] + vo / fps + 0.3: fails.append("sound continues after the movement ends")
    r["pass"] = not fails; r["fails"] = fails; r["shape_note"] = vcorr
    rows.append(r)

ok = all(r["pass"] for r in rows)
unmeasured = [r["event"] + (f" #{r['n'] + 1}" if r["n"] else "") for r in rows if r["picture_vs_plan_frames"] is None]
silent = [d for d in plan["decisions"] if d["decision"] in ("silent", "dropped", "merged")]
rep = {"video": os.path.basename(video), "fps": fps, "pass": ok, "picture_not_measurable": unmeasured, "sounds": rows, "deliberate_silences": silent,
       "max_abs_audio_vs_plan_frames": max((abs(r["audio_vs_plan_frames"]) for r in rows if r["audio_vs_plan_frames"] is not None), default=None),
       "max_abs_audio_vs_visual_frames": max((abs(r["audio_vs_visual_frames"]) for r in rows if r["audio_vs_visual_frames"] is not None), default=None)}
json.dump(rep, open(os.path.join(out, "sync-report.json"), "w"), indent=1)
L = ["# Sync report", "", f"Video `{rep['video']}` at {fps} fps. Overall: **{'PASS' if ok else 'FAIL'}**. "
     f"Largest audio-vs-plan offset {rep['max_abs_audio_vs_plan_frames']} frames; largest audio-vs-picture offset {rep['max_abs_audio_vs_visual_frames']} frames (1 frame = {1000 / fps:.0f} ms)." + (f" Picture timing not measurable for {', '.join(unmeasured)} (other elements move through the same area); their audio is still checked against plan." if unmeasured else ""), "",
     "| Event | Sound role | Planned frame | Audio vs plan | Picture vs plan | Audio vs picture (frames) | Result |", "|---|---|---|---|---|---|---|"]
for r in rows:
    L.append(f"| {r['event']}{' #' + str(r['n'] + 1) if r['n'] else ''} | {r['role']} ({r['align']}) | {r['planned_frame']} | {r['audio_vs_plan_frames']} | {r['picture_vs_plan_frames']} | {r['audio_vs_visual_frames']} | {('pass' if r['pass'] else 'FAIL: ' + '; '.join(r['fails'])) + (' (' + r['shape_note'] + ')' if r['shape_note'] else '')} |")
L += ["", "## Deliberate silences", ""] + [f"- {d['id']}: {d['decision']}{' into ' + d['into'] if d.get('into') else ''}, {d.get('reason', '')}" for d in silent]
open(os.path.join(out, "sync-report.md"), "w").write("\n".join(L) + "\n")
try:
    import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
    n = len(rows); cols = 3; rws = (n + cols - 1) // cols
    fig, axes = plt.subplots(rws, cols, figsize=(cols * 4.2, rws * 1.9), squeeze=False)
    hop = SR // fps; env = np.sqrt(np.add.reduceat(stem_a ** 2, np.arange(0, len(stem_a), hop)) / hop)
    for ax, r, s in zip(axes.flat, rows, plan["sounds"]):
        c = int(round(r["planned_frame"])); a, b = max(0, c - 15), c + 16
        mc = motion(s["motion"]["box"])
        xs = np.arange(a, min(b, len(mc)))
        ax.plot(xs, mc[xs] / (mc[xs].max() + 1e-9), color="#1f77b4", lw=1.4, label="motion in box")
        xe = np.arange(a, min(b, len(env)))
        ax.plot(xe, env[xe] / (env[xe].max() + 1e-9), color="#ff7f0e", lw=1.4, label="effects stem")
        ax.axvline(r["planned_frame"], color="k", ls="--", lw=0.8)
        if r["audio_anchor_frame"]: ax.axvline(r["audio_anchor_frame"], color="#ff7f0e", lw=0.8)
        ax.set_title(f"{r['event']}{' #' + str(r['n'] + 1) if r['n'] else ''} ({r['role']}): {'pass' if r['pass'] else 'FAIL'}", fontsize=8)
        ax.tick_params(labelsize=6); ax.set_yticks([])
    for ax in list(axes.flat)[n:]: ax.axis("off")
    axes.flat[0].legend(fontsize=6, loc="upper left")
    fig.suptitle("Motion in each event's box (blue) vs the effects stem (orange); dashed = planned anchor frame", fontsize=9)
    fig.tight_layout(); fig.savefig(os.path.join(out, "sync-evidence.png"), dpi=110)
except Exception as e:
    print("evidence plot skipped:", e)
print("\n".join(L))
sys.exit(0 if ok else 1)
