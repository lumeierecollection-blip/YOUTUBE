"""For each line of data/clone/ours-runs.txt ("<name> <run-id> <artifact>"): download the artifact, measure the episode, transcribe with whisper, align."""
import subprocess, glob, sys
import numpy as np
from faster_whisper import WhisperModel
model = None
for ln in open('data/clone/ours-runs.txt'):
    p = ln.split()
    if len(p) != 3:
        continue
    name, run, art = p
    if subprocess.run(['gh', 'run', 'download', run, '-n', art, '-D', f'dl/{name}']).returncode:
        print('download failed', name)
        continue
    mp4 = (glob.glob(f'dl/{name}/**/episode.mp4', recursive=True) or [None])[0]
    if not mp4:
        continue
    subprocess.run([sys.executable, 'scripts/clone/measure-motion.py', mp4, name], check=True)
    subprocess.run([sys.executable, 'scripts/clone/measure-audio.py', mp4, f'ours-{name}'] + glob.glob(f'platform/longform/v2/episodes/*{name.split("-",1)[-1]}.mjs')[:1])
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mp4, '-ac', '1', '-ar', '16000', f'{name}.wav'], check=True)
    model = model or WhisperModel('base.en', device='cpu', compute_type='int8')
    pcm = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', mp4, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout, np.int16).astype(np.float32) / 32768
    segs, _ = model.transcribe(pcm, language='en', vad_filter=False, beam_size=1)
    open(f'{name}.txt', 'w', encoding='utf8').write('\n'.join(f"[00:{int(s.start // 60):02d}:{s.start % 60:05.2f}] {s.text.strip()}" for s in segs))
    subprocess.run([sys.executable, 'scripts/clone/align.py', f'ours-{name}', f'{name}.txt', f'{name}.cuts.txt', f'{name}.motion.json'], check=True)
