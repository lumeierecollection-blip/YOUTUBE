#!/usr/bin/env python3
"""Audio QC on the rendered mix (issue #59). Free tools only (faster-whisper, CPU).

- ASR of the final mix and of the voice stem alone; word error rate of each against the script (numbers spoken as words on both
  sides); the mix must not lose words the voice alone keeps (music or SFX obscuring speech).
- From levels.json: master -17..-20 LUFS, TP <= -1, music at least `target` LU under the voice inside the speech windows.
- From audio-plan.json: SFX count and spacing (restraint rule).
Writes OUT/asr.json, OUT/audio-qc.json and OUT/LISTENING-NOTE.md (measured facts; UNVERIFIED until the owner listens).
Usage: audio_qc.py MIX_DIR SCRIPT_JSON OUT_DIR      exit 1 if a gate fails
"""
import json, pathlib, re, sys


def words_of(text):
    from num2words import num2words
    t = text.lower().replace("%", " percent").replace("&", " and ")
    t = re.sub(r"\$(\d[\d,.]*)\s*(billion|million|thousand)?", lambda m: f"{m.group(1)} {m.group(2) or ''} dollars", t)
    def num(m):
        s = m.group(0).replace(",", "")
        try:
            v = float(s)
            if 1900 <= v <= 2099 and float(v).is_integer():
                return num2words(int(v), to="year")
            return num2words(int(v)) if v.is_integer() else num2words(v)
        except Exception:  # noqa: BLE001
            return s
    t = re.sub(r"\d[\d,]*(\.\d+)?", num, t)
    t = t.replace("-", " ").replace("a hundred", "one hundred")
    ws = re.findall(r"[a-z']+", t)
    return [w.replace("'", "") for w in ws if w not in ("and",)]


def wer(ref, hyp):
    d = list(range(len(hyp) + 1))
    for i in range(1, len(ref) + 1):
        prev, d[0] = d[0], i
        for j in range(1, len(hyp) + 1):
            cur = min(d[j] + 1, d[j - 1] + 1, prev + (ref[i - 1] != hyp[j - 1])); prev, d[j] = d[j], cur
    return d[len(hyp)] / max(1, len(ref))


def main(mix_dir, script, out):
    mix_dir, out = pathlib.Path(mix_dir), pathlib.Path(out); out.mkdir(parents=True, exist_ok=True)
    S = json.loads(pathlib.Path(script).read_text()); ref_text = " ".join(b["text"] for b in S["beats"])
    from faster_whisper import WhisperModel
    m = WhisperModel("small.en", device="cpu", compute_type="int8")
    res = {}
    for k in ("mix", "voice"):
        import subprocess, numpy as np  # decode with ffmpeg (the PyAV on the runner rejects faster-whisper's open() arguments)
        raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", str(mix_dir / f"{k}.mp3"), "-f", "f32le", "-ac", "1", "-ar", "16000", "-"])
        segs, _ = m.transcribe(np.frombuffer(raw, dtype=np.float32), beam_size=5, language="en", vad_filter=False)
        txt = " ".join(s.text.strip() for s in segs)
        res[k] = {"text": txt, "wer_vs_script": round(wer(words_of(ref_text), words_of(txt)), 4)}
    res["script"] = ref_text; res["model"] = "faster-whisper small.en (int8, CPU)"
    (out / "asr.json").write_text(json.dumps(res, indent=1))
    L = json.loads((mix_dir / "levels.json").read_text())
    fm, ds = L["final_mix"], L["during_speech"]; cues = L.get("cues", [])
    gaps = [round(b["at"] - a["at"], 2) for a, b in zip(cues, cues[1:])]
    G = {
        "master_loudness": {"value": fm["lufs"], "pass": fm["lufs"] is not None and -20 <= fm["lufs"] <= -17},
        "true_peak": {"value": fm["true_peak_dbtp"], "pass": fm["true_peak_dbtp"] is not None and fm["true_peak_dbtp"] <= -1.0},
        "music_under_voice_during_speech": {"value": ds["music_under_voice_lu"], "pass": ds["music_under_voice_lu"] is None or ds["music_under_voice_lu"] >= L["targets"]["music_under_voice_during_speech_lu_min"] - 0.05,
                                            "rule": f">= {L['targets']['music_under_voice_during_speech_lu_min']} LU"},
        "asr_mix_matches_script": {"value": res["mix"]["wer_vs_script"], "pass": res["mix"]["wer_vs_script"] <= 0.08, "rule": "WER <= 0.08 after number normalisation"},
        "mix_obscures_no_words": {"value": round(res["mix"]["wer_vs_script"] - res["voice"]["wer_vs_script"], 4), "pass": res["mix"]["wer_vs_script"] - res["voice"]["wer_vs_script"] <= 0.02,
                                  "rule": "mix WER no more than 0.02 above the voice stem's"},
        "sfx_restraint": {"value": {"count": len(cues), "min_gap_s": min(gaps) if gaps else None}, "pass": (not gaps or min(gaps) >= 1.5), "rule": ">= 1.5 s between SFX"},
    }
    ok = all(g["pass"] for g in G.values())
    (out / "audio-qc.json").write_text(json.dumps({"pass": ok, "gates": G}, indent=1))
    secs = "\n".join(f"- {s['from']:.2f}-{s['to']:.2f} s: {s.get('emotion')} ({s.get('role') or ''}), track {s['track']}, gain {s['gain_db']} dB" for s in L["sections"])
    cl = "\n".join(f"- {c['at']:.2f} s {c['kind']} on {c.get('event')} {c.get('target') or ''} ({c['scene']})" for c in cues)
    (out / "LISTENING-NOTE.md").write_text(f"""# Listening note: UNVERIFIED until the owner listens
Nobody has listened to this mix. Everything below is measured on the rendered audio.

Master {fm['lufs']} LUFS, true peak {fm['true_peak_dbtp']} dBTP, LRA {fm['lra']} LU (limiter used: {fm.get('limiter_used')}).
During speech: voice {ds['voice_lufs']} LUFS, music {ds['music_lufs']} LUFS, gap {ds['music_under_voice_lu']} LU.
Music outside speech: {L['outside_speech']['music_lufs']} LUFS. Ducking gain reduction during speech: mean {L['ducking']['gain_reduction_db_during_speech']['mean']} dB.
ASR (faster-whisper small.en): mix WER {res['mix']['wer_vs_script']}, voice-only WER {res['voice']['wer_vs_script']}.
Mix transcript: "{res['mix']['text']}"

Music sections (topic-led):
{secs}

SFX cues (each tied to a visible event):
{cl}

What to listen for: is the bed audible but never competing with the voice; does each SFX land on its picture event; does the music
drop out where designed; is anything distracting. Music is CC0 from Openverse (licences in levels.json), a stand-in until the owner
approves YouTube Audio Library tracks (issue #54).
""")
    print(json.dumps({"pass": ok, **{k: (g["value"], g["pass"]) for k, g in G.items()}}, indent=1))
    sys.exit(0 if ok else 1)


if __name__ == "__main__":
    main(*sys.argv[1:4])
