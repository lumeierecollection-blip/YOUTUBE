#!/usr/bin/env python3
"""Run one named tool on the synthetic fixtures and write result-<tool>.json.
Usage: run.py TOOL FIXTURE_DIR OUT_DIR. Every number is measured here; truth is in truth.json.
"""
import json, subprocess, sys, time, pathlib, traceback, re

tool, fx, out = sys.argv[1], pathlib.Path(sys.argv[2]).resolve(), pathlib.Path(sys.argv[3]).resolve()
out.mkdir(parents=True, exist_ok=True)
truth = json.load(open(fx / "truth.json"))
REF, REN, WAV = str(fx / "ref.mp4"), str(fx / "render.mp4"), str(fx / "ref_audio.wav")
SCRIPT = truth["ref"]["script"]
HARD = truth["ref"]["hard_cuts_s"]


def sh(cmd):
    p = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    return p.returncode, (p.stdout or "") + (p.stderr or "")


def score_cuts(found, truth_cuts=HARD, tol=0.25):
    hit = [t for t in truth_cuts if any(abs(t - f) <= tol for f in found)]
    good = [f for f in found if any(abs(t - f) <= tol for t in truth_cuts)]
    return {"found": [round(x, 2) for x in found], "truth": truth_cuts,
            "recall": round(len(hit) / len(truth_cuts), 2),
            "precision": round(len(good) / len(found), 2) if found else None}


def wer(ref, hyp):
    n = lambda s: re.sub(r"[^a-z ]", "", s.lower()).split()
    r, h = n(ref), n(hyp)
    d = [[0] * (len(h) + 1) for _ in range(len(r) + 1)]
    for i in range(len(r) + 1):
        d[i][0] = i
    for j in range(len(h) + 1):
        d[0][j] = j
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (r[i - 1] != h[j - 1]))
    return round(d[-1][-1] / len(r), 3)


def t_pyscenedetect():
    import scenedetect
    from scenedetect import detect, ContentDetector, AdaptiveDetector
    res = {"version": scenedetect.__version__}
    for name, det in (("content", ContentDetector()), ("adaptive", AdaptiveDetector())):
        sc = detect(REF, det)
        res[name] = score_cuts([s[0].get_seconds() for s in sc][1:])
    return res


def t_opencv():
    import cv2
    cap = cv2.VideoCapture(REF)
    n = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    fps = cap.get(cv2.CAP_PROP_FPS)
    prev, diffs = None, []
    while True:
        ok, f = cap.read()
        if not ok:
            break
        h = cv2.calcHist([cv2.cvtColor(f, cv2.COLOR_BGR2HSV)], [0, 1], None, [16, 16], [0, 180, 0, 256])
        cv2.normalize(h, h)
        if prev is not None:
            diffs.append(cv2.compareHist(prev, h, cv2.HISTCMP_BHATTACHARYYA))
        prev = h
    cuts = [(i + 1) / fps for i, d in enumerate(diffs) if d > 0.5]
    return {"version": cv2.__version__, "frames": n, "fps": fps, "histogram_cut_check": score_cuts(cuts)}


def t_sharingan():
    rc, o = sh("git clone -q --depth 1 https://github.com/nikolasfaria/video-sharingan sh && python -m pip install -q -r sh/requirements.txt")
    if rc:
        return {"setup_rc": rc, "tail": o[-400:]}
    res = {}
    for nm, v in (("ref", REF), ("render", REN)):
        rc, o = sh(f"cd sh && python scripts/sharingan.py analyze {v} -o {out}/sh_{nm} --no-audio")
        res[nm + "_rc"] = rc
        res[nm + "_tail"] = o[-400:]
    a = out / "sh_ref" / "analysis.json"
    if a.exists():
        j = json.load(open(a))
        res["analysis_keys"] = list(j)[:25]
        res["analysis_excerpt"] = {k: (v if len(json.dumps(v, default=str)) < 300 else "...") for k, v in j.items()}
    rc, o = sh(f"cd sh && python scripts/sharingan.py compare {out}/sh_ref/analysis.json {out}/sh_render/analysis.json")
    res["compare_rc"] = rc
    res["compare_tail"] = o[-1200:]
    return res


def t_videoteardown():
    rc, o = sh("git clone -q --depth 1 https://github.com/RomanSlack/video-teardown vt")
    rc, o = sh(f"cd vt && python teardown.py {REF} -o {out}/vt_out")
    res = {"rc": rc, "tail": o[-500:]}
    m = out / "vt_out" / "manifest.json"
    if m.exists():
        j = json.load(open(m))
        res["manifest_keys"] = list(j)[:25]
        res["manifest_excerpt"] = {k: (v if len(json.dumps(v, default=str)) < 300 else "...") for k, v in j.items()}
    return res


def t_editast():
    res = {}
    for nm, v in (("ref", REF), ("render", REN)):
        rc, o = sh(f"editast analyze {v} -o {out}/ea_{nm}")
        res[nm + "_rc"] = rc
        res[nm + "_tail"] = o[-400:]
    fs = {nm: sorted((out / f"ea_{nm}").rglob("*.edit.json")) for nm in ("ref", "render")}
    res["files"] = {k: [str(x) for x in v] for k, v in fs.items()}
    if fs["ref"] and fs["render"]:
        rc, o = sh(f"editast compare {fs['ref'][0]} {fs['render'][0]}")
        res["compare_rc"] = rc
        res["compare_tail"] = o[-800:]
        j = json.load(open(fs["ref"][0]))
        res["ast_top_keys"] = list(j)[:20]
        shots = j.get("shots") or j.get("timeline", {}).get("shots") or []
        starts = [s.get("start", s.get("t0", 0)) for s in shots if isinstance(s, dict)]
        res["shot_starts"] = starts[:20]
    return res


def t_faster_whisper():
    from faster_whisper import WhisperModel
    t0 = time.time()
    m = WhisperModel("tiny.en", device="cpu", compute_type="int8")
    segs, info = m.transcribe(WAV, word_timestamps=True)
    segs = list(segs)
    txt = " ".join(s.text for s in segs)
    words = [w for s in segs for w in s.words]
    return {"text": txt.strip(), "wer": wer(SCRIPT, txt), "n_words_timed": len(words),
            "first_word": [words[0].word, round(words[0].start, 2)] if words else None, "secs": round(time.time() - t0, 1)}


def t_whisper():
    import whisper
    m = whisper.load_model("tiny.en", device="cpu")
    r = m.transcribe(WAV, word_timestamps=True, fp16=False)
    return {"text": r["text"].strip(), "wer": wer(SCRIPT, r["text"]),
            "n_words_timed": sum(len(s.get("words", [])) for s in r["segments"])}


def t_whisperx():
    import whisperx
    m = whisperx.load_model("tiny.en", "cpu", compute_type="int8")
    a = whisperx.load_audio(WAV)
    r = m.transcribe(a, batch_size=4)
    txt = " ".join(s["text"] for s in r["segments"])
    am, meta = whisperx.load_align_model(language_code="en", device="cpu")
    al = whisperx.align(r["segments"], am, meta, a, "cpu", return_char_alignments=False)
    nw = sum(len(s.get("words", [])) for s in al["segments"])
    return {"text": txt.strip(), "wer": wer(SCRIPT, txt), "n_words_aligned": nw}


def t_essentia():
    import essentia
    import essentia.standard as es
    a = es.MonoLoader(filename=WAV, sampleRate=44100)()
    bpm, beats, conf, _, _ = es.RhythmExtractor2013(method="multifeature")(a)
    return {"version": essentia.__version__, "bpm": round(float(bpm), 1), "truth_bpm": 120, "n_beats": len(beats)}


def t_ast():
    import soundfile as sf
    from transformers import pipeline
    p = pipeline("audio-classification", model="MIT/ast-finetuned-audioset-10-10-0.4593", device=-1)
    x, sr = sf.read(WAV)
    return {"top5": [(r["label"], round(r["score"], 3)) for r in p({"raw": x, "sampling_rate": sr}, top_k=5)]}


def t_clap():
    import soundfile as sf, torch, librosa
    from transformers import ClapModel, ClapProcessor
    mid = "laion/clap-htsat-unfused"
    m = ClapModel.from_pretrained(mid)
    pr = ClapProcessor.from_pretrained(mid)
    x, sr = sf.read(WAV)
    x = librosa.resample(x, orig_sr=sr, target_sr=48000)
    labs = ["a person speaking", "a metronome clicking", "orchestral music", "a dog barking", "silence"]
    inp = pr(text=labs, audios=x, sampling_rate=48000, return_tensors="pt", padding=True)
    with torch.no_grad():
        lg = m(**inp).logits_per_audio.softmax(-1)[0]
    return {"zero_shot": {l: round(float(p), 3) for l, p in zip(labs, lg)}}


def t_panns():
    import librosa, numpy as np
    from panns_inference import AudioTagging, labels
    x, _ = librosa.load(WAV, sr=32000, mono=True)
    at = AudioTagging(checkpoint_path=None, device="cpu")
    clip, emb = at.inference(x[None, :])
    top = np.argsort(clip[0])[::-1][:5]
    return {"top5": [(labels[i], round(float(clip[0][i]), 3)) for i in top], "embedding_dim": int(emb.shape[-1])}


def t_yamnet():
    import csv, librosa, numpy as np
    import tensorflow_hub as hub
    m = hub.load("https://tfhub.dev/google/yamnet/1")
    x, _ = librosa.load(WAV, sr=16000, mono=True)
    sc, emb, spec = m(x.astype("float32"))
    names = [r[2] for r in csv.reader(open(m.class_map_path().numpy().decode()))][1:]
    mean = sc.numpy().mean(0)
    top = np.argsort(mean)[::-1][:5]
    return {"top5": [(names[i], round(float(mean[i]), 3)) for i in top], "frames": int(sc.shape[0])}


FN = {"pyscenedetect": t_pyscenedetect, "opencv": t_opencv, "video-sharingan": t_sharingan,
      "video-teardown-romanslack": t_videoteardown, "editast": t_editast, "faster-whisper": t_faster_whisper,
      "openai-whisper": t_whisper, "whisperx": t_whisperx, "essentia": t_essentia, "ast": t_ast,
      "clap": t_clap, "panns": t_panns, "yamnet": t_yamnet}

t0 = time.time()
try:
    r = {"tool": tool, "ok": True, "result": FN[tool]()}
except Exception as e:
    r = {"tool": tool, "ok": False, "error": repr(e)[:600], "trace": traceback.format_exc()[-1200:]}
r["secs"] = round(time.time() - t0, 1)
(out / f"result-{tool}.json").write_text(json.dumps(r, indent=1, default=str))
print(json.dumps(r, indent=1, default=str)[:3500])
