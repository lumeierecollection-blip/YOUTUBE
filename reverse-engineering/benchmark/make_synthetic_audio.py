#!/usr/bin/env python3
"""Synthetic audio benchmark with KNOWN events (constructed ground truth): 120 BPM kick track + 3 noise-burst 'impacts'.
Tests beat/tempo/onset timing only. It says nothing about real music, sound effects, or speech."""
import json, numpy as np, wave, sys
sr = 22050; dur = 20.0; t = np.arange(int(sr*dur))/sr; y = np.zeros_like(t)
kicks = [round(0.5*i, 3) for i in range(int(dur/0.5))]            # 120 BPM -> one kick every 0.5 s
for k in kicks:
    i = int(k*sr); n = int(0.12*sr); tt = np.arange(n)/sr
    y[i:i+n] += 0.8*np.sin(2*np.pi*(120-400*tt)*tt)*np.exp(-tt*30)[:n]
impacts = [4.25, 11.75, 16.25]                                        # off-grid noise bursts (not on a beat)
rng = np.random.default_rng(0)
for s in impacts:
    i = int(s*sr); n = int(0.3*sr); y[i:i+n] += 0.9*rng.standard_normal(n)*np.exp(-np.arange(n)/sr*18)
y = np.clip(y, -1, 1); w = wave.open(sys.argv[1], 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr)
w.writeframes((y*32767).astype('<i2').tobytes()); w.close()
json.dump({"audio": sys.argv[1], "bpm": 120, "beat_times_s": kicks, "impact_times_s": impacts, "kind": "constructed ground truth"},
          open(sys.argv[1].replace('.wav', '.truth.json'), 'w'), indent=1)
