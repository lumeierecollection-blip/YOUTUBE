#!/usr/bin/env python3
"""Original score for a Dopamine Loop long-form film (issue #64), composed in code and rendered with FluidSynth + FluidR3_GM (MIT licence,
Debian/Ubuntu package fluid-soundfont-gm). No third-party recording is used, so there is nothing to license beyond the soundfont.
Usage: lf-music.py plan.json timings.json OUT.mid
Each chapter takes a mood from plan["music"][chapter id] (default "piano"): piano | pad | pulse | irregular | strings | close.
Melancholic D minor, 60 bpm (1 beat = 1 s), chords change every 4 s from each chapter's start, quiet velocities. Deterministic."""
import json, sys, struct, random

PROG = {   # (bass, voicing) per bar; D minor family
  "a": [(38, [50, 53, 57]), (34, [50, 53, 58]), (41, [53, 57, 60]), (36, [52, 55, 60])],          # Dm  Bb  F  C
  "b": [(38, [50, 53, 57]), (43, [50, 55, 58]), (34, [50, 53, 58]), (33, [49, 52, 57])],          # Dm  Gm  Bb  A
  "c": [(34, [50, 53, 58]), (41, [53, 57, 60]), (36, [52, 55, 60]), (38, [50, 53, 57])],          # Bb  F  C  Dm
  "end": [(34, [50, 53, 58]), (36, [52, 55, 60]), (41, [53, 57, 60]), (41, [53, 57, 60])],        # Bb  C  F  F (rest on the relative major)
}
SCALE = [62, 64, 65, 67, 69, 70, 72, 74]
PIANO, STRINGS, PAD, CELLO = 0, 1, 2, 3          # channels
PROGRAMS = {PIANO: 0, STRINGS: 49, PAD: 89, CELLO: 42}   # GM: grand piano, slow strings, warm pad, cello

def vlq(n):
    b = [n & 0x7F]; n >>= 7
    while n: b.insert(0, (n & 0x7F) | 0x80); n >>= 7
    return bytes(b)

def write_midi(path, events, tpq=480):
    events.sort(key=lambda e: (e[0], 0 if e[1][0] & 0xF0 == 0x80 else 1))
    trk, last = bytearray(), 0
    trk += vlq(0) + bytes([0xFF, 0x51, 0x03]) + (1000000).to_bytes(3, "big")      # 60 bpm
    for ch, prog in PROGRAMS.items(): trk += vlq(0) + bytes([0xC0 | ch, prog])
    for ch, v in [(PIANO, 100), (STRINGS, 80), (PAD, 62), (CELLO, 70)]: trk += vlq(0) + bytes([0xB0 | ch, 7, v])
    for ch in PROGRAMS: trk += vlq(0) + bytes([0xB0 | ch, 91, 70])                  # reverb send
    for t, msg in events:
        tick = int(round(t * tpq)); trk += vlq(max(0, tick - last)) + bytes(msg); last = max(last, tick)
    trk += vlq(0) + bytes([0xFF, 0x2F, 0x00])
    open(path, "wb").write(b"MThd" + struct.pack(">IHHH", 6, 0, 1, tpq) + b"MTrk" + struct.pack(">I", len(trk)) + trk)

def main(plan_path, tim_path, out):
    plan, tim = json.load(open(plan_path)), json.load(open(tim_path))
    moods = plan.get("music", {}); ev = []
    def note(ch, t, n, d, v):
        if d <= .05: return
        ev.append((t, [0x90 | ch, n, max(1, min(127, int(v)))])); ev.append((t + d, [0x80 | ch, n, 0]))
    def cc(ch, t, c, v): ev.append((t, [0xB0 | ch, c, max(0, min(127, int(v)))]))
    chapters = tim["chapters"]; dur = tim["dur"]
    for k, c in enumerate(chapters):
        mood = moods.get(c["id"], "piano"); t0 = c["start"]; t1 = dur if k == len(chapters) - 1 else c["end"]
        prog = PROG["end"] if mood == "close" else PROG["b" if k % 3 == 1 else "c" if k % 3 == 2 else "a"]
        r = random.Random(k * 7919 + 13); bar = 0; t = t0
        while t < t1 - .5:
            bass, chord = prog[bar % 4]; L = min(4.0, t1 - t); last_bar = t + 4.0 >= t1 - .5
            hold = L + (1.5 if last_bar else .15)
            if mood in ("pad", "strings", "pulse", "irregular", "close") or bar % 2 == 1:
                note(PAD, t, chord[0], hold, 34); note(PAD, t, chord[2], hold, 30)
            if mood in ("strings", "close", "pulse") or (mood == "piano" and bar >= 2):
                for n in chord: note(STRINGS, t, n + 12, hold, 30 + 6 * (bar % 2))
                cc(STRINGS, t, 11, 70); cc(STRINGS, t + L * .5, 11, 92); cc(STRINGS, t + L - .2, 11, 74)
            if mood in ("strings", "close"): note(CELLO, t, bass + 12, hold, 40)
            if mood in ("piano", "close", "strings", "pad"):
                note(PIANO, t, bass + 12, min(L, 3.8), 46)
                pat = [(1.0, chord[1] + 12), (2.0, chord[2] + 12), (3.0, chord[0] + 24)] if mood != "pad" else [(2.0, chord[2] + 12)]
                for off, n in pat:
                    if off < L and r.random() < .8: note(PIANO, t + off, n, 1.6, 34 + r.random() * 8)
                if mood in ("piano", "close") and bar % 2 == 0 and r.random() < .7:      # a sparse falling phrase
                    s = r.randrange(3, len(SCALE)); tt = t + 2.5
                    for j in range(3):
                        if tt < t + L - .3: note(PIANO, tt, SCALE[max(0, s - j)], 1.2, 38 - j * 3); tt += .5 + .25 * (j % 2)
            if mood == "pulse":                       # steady soft low pulse: the anticipation bed
                for j in range(int(L * 2)): note(PIANO, t + j * .5, bass + (12 if j % 4 else 0), .4, 30 + (8 if j % 4 == 0 else 0))
            if mood == "irregular":                   # the same pulse with unpredictable gaps (intermittency), seeded
                for j in range(int(L * 2)):
                    if r.random() < .55: note(PIANO, t + j * .5, bass + 12, .4, 30 + r.random() * 10)
            t += 4.0; bar += 1
    write_midi(out, ev)
    print("wrote", out, len(ev) // 2, "notes over", round(dur, 1), "s")

if __name__ == "__main__": main(*sys.argv[1:4])
