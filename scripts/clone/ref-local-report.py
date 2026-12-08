"""Build docs/moon-study/SOUND-AND-MOTION-REPORT.md from output/ref-local/*.json (made by ref-local-analyze.py) and copy the learning stills
to docs/moon-study/learning-stills/<name>/. Numbers only plus a few small stills; no video or audio is copied."""
import glob, json, os, shutil, statistics
R = [json.load(open(f)) for f in sorted(glob.glob('output/ref-local/*.json'))]
os.makedirs('docs/moon-study/learning-stills', exist_ok=True)
L = ['# Moon reference: sound and motion measurements', '',
     'Measured locally on the ten downloaded Moon videos by `scripts/clone/ref-local-analyze.py`, one video at a time, streamed through ffmpeg. The videos and audio are not in this repository.',
     'Voice, music and SFX are NOT separated: everything below is about the mixed track. Event labels (impact, click, whoosh_like) come from the spectrum, not from listening, and nobody has heard these videos for this report.',
     'Motion is read at 4 frames per second, so moves shorter than 0.25 s are not resolved. A "cut" step is a frame difference above 22 of 255; "change" is a dissolve, animation or content change with no clear camera move.',
     'READ THIS FIRST: the "events/min" figure is about 51 to 57 in every video whatever its style, and events land on scene cuts at about the rate chance predicts (see the chance column). That means the detector is mostly firing on speech syllables and music beats, not on sound effects. Do NOT read events/min as an SFX count and do NOT conclude the reference has no SFX either; this method cannot say. What the table does support: loudness (-10 to -17 LUFS), a narrow loudness range (2.8 to 4.4 LU, so a steady mix with little dynamic variation), almost no silence (0 to 3 gaps over 0.35 s per video), and few 6 dB swells.',
     'Peak figures above 0 dBFS are sample peaks after decode, not a measured clip count.',
     'Slow drift of 1 pixel per step on a 192 pixel wide frame counts as a pan, so the pan share includes very slow Ken Burns-style drift as well as real pans.', '',
     '## Sound, per video', '',
     '| video | min | LUFS | range LU | peak dBFS | silences | level p5 / p50 / p95 dB | events/min | impact | click | whoosh_like | other | events on a cut (chance) | swells 6 dB | dips 6 dB |', '|' + '---|' * 15]
for r in R:
    s = r['sound']; p = s['level_db_per_s_percentiles']; b = s['events_by_label']
    L.append(f"| {r['name']} | {s['duration_s'] / 60:.1f} | {s['integrated_lufs']} | {s['loudness_range_lu']} | {s['true_peak_dbfs']} | {len(s['silences'])} | {p['5']} / {p['50']} / {p['95']} | {s['events_per_min']} | {b['impact']} | {b['click']} | {b['whoosh_like']} | {b['other']} | {s.get('events_on_cut_share')} ({s.get('events_on_cut_chance')}) | {len(s['swells_6db'])} | {len(s['dips_6db'])} |")
L += ['', '## Motion, share of runtime', '', '| video | static | pan | zoom_in | zoom_out | change | cut | cut steps/min |', '|' + '---|' * 8]
for r in R:
    m = r['motion']; s = m['motion_share_of_runtime']
    L.append(f"| {r['name']} | {s['static']} | {s['pan']} | {s['zoom_in']} | {s['zoom_out']} | {s['change']} | {s['cut']} | {m['cut_steps_per_min']} |")
def pool(k):
    return round(statistics.mean(r['motion']['motion_share_of_runtime'][k] for r in R), 3)
L += ['', 'Mean across the ten videos: ' + ', '.join(f'{k} {pool(k)}' for k in ('static', 'pan', 'zoom_in', 'zoom_out', 'change', 'cut')) + '.',
      'Mean sound events per minute: ' + str(round(statistics.mean(r['sound']['events_per_min'] for r in R), 1)) + '. Mean loudness: ' + str(round(statistics.mean(r['sound']['integrated_lufs'] for r in R), 1)) + ' LUFS.', '',
      '## First 90 seconds of each video: motion runs', '', 'Each run is start s, length s, label. This is the opening, where the reference is densest.', '']
for r in R:
    runs = r['motion']['runs_first_90s']
    L.append(f"- {r['name']}: " + '; '.join(f'{a:g}s {b:g}s {c}' for a, b, c in runs[:40]) + (' ...' if len(runs) > 40 else ''))
L += ['', '## Sound events in the first 60 seconds', '']
for r in R:
    ev = [e for e in r['sound']['events'] if e['t'] < 60]
    L.append(f"- {r['name']} ({len(ev)}): " + ', '.join(f"{e['t']:g}s {e['label']}" for e in ev[:40]))
L += ['', '## Learning stills', '', 'Frames at the strongest sound events and the longest zoom, pan, change and static runs, in `docs/moon-study/learning-stills/<video>/` (640 px wide, file name = time and why it was picked). Third-party frames kept as analysis evidence, as with the earlier stills. A 16-frame contact sheet of the 1984 and TikTok stills was viewed: it shows news-site screenshots with yellow highlighter on the quoted line, film clips, painted and archival imagery, a numbered title card over stars, a red-tinted world map, a stock globe, a split video-call, hearing-room footage and an end-credits card. Black frames also appear among the picks (fades or the first frame), so a pick at a sound event is not proof of a meaningful visual.', '']
for r in R:
    src = f"output/ref-local/{r['id']}"
    if os.path.isdir(src) and r['name']:
        dst = f"docs/moon-study/learning-stills/{r['name']}"
        os.makedirs(dst, exist_ok=True)
        for f in glob.glob(src + '/*.jpg'):
            shutil.copy(f, dst)
open('docs/moon-study/SOUND-AND-MOTION-REPORT.md', 'w', encoding='utf8').write('\n'.join(L) + '\n')
print(len(R), 'videos reported')
