"""Self-test: builds synthetic clips with ffmpeg and checks the gate verdicts."""
import json, os, subprocess, sys, tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
GATES = os.path.join(HERE, "technical_gates.py")


def make(path, seconds, black_at=None, gain_db=-18.0):
    vf = "format=yuv420p"
    if black_at is not None:
        vf = f"drawbox=x=0:y=0:w=iw:h=ih:color=black:t=fill:enable='between(t,{black_at},{black_at + 1})',format=yuv420p"
    cmd = ["ffmpeg", "-y", "-loglevel", "error",
           "-f", "lavfi", "-i", f"testsrc2=size=1080x1920:rate=30:duration={seconds}",
           "-f", "lavfi", "-i", f"anoisesrc=color=pink:duration={seconds}:amplitude=0.3",
           "-vf", vf, "-af", f"loudnorm=I={gain_db}:TP=-4.0:LRA=7",
           "-c:v", "libx264", "-c:a", "aac", "-shortest", path]
    subprocess.run(cmd, check=True)


def verdict(path, fmt):
    r = subprocess.run([sys.executable, GATES, path, "--format", fmt], capture_output=True, text=True)
    return r.returncode, json.loads(r.stdout)


with tempfile.TemporaryDirectory() as d:
    good = os.path.join(d, "good.mp4"); make(good, 30)
    rc, rep = verdict(good, "shorts")
    assert rc == 0, rep["critical_failures"]
    long_short = os.path.join(d, "long.mp4"); make(long_short, 40)
    rc, rep = verdict(long_short, "shorts")
    assert rc == 1 and "duration" in rep["critical_failures"]
    blk = os.path.join(d, "black.mp4"); make(blk, 30, black_at=10)
    rc, rep = verdict(blk, "shorts")
    assert rc == 1 and "black_frames" in rep["critical_failures"]
    quiet = os.path.join(d, "quiet.mp4"); make(quiet, 30, gain_db=-30.0)
    rc, rep = verdict(quiet, "shorts")
    assert rc == 1 and "loudness" in rep["critical_failures"]
    loud = os.path.join(d, "loud.mp4"); make(loud, 30, gain_db=-12.0)
    rc, rep = verdict(loud, "shorts")
    assert rc == 1 and "loudness" in rep["critical_failures"]
    assert rep["audio_subjective"] == "UNVERIFIED"
print("technical_gates self-test: 5/5 passed")
