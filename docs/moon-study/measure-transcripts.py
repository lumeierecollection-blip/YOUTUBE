"""Pace and sentence-length measurements for the ten Moon reference transcripts.

Input: docs/moon-study/transcripts/*.txt (YouTube auto-captions, cleaned, machine text).
Method, in short:
  - Each caption line is "[HH:MM:SS] text". Words = whitespace-separated tokens.
  - Speech span = last caption timestamp minus first caption timestamp. WPM = words / span in minutes.
    Captions carry whole-second timestamps, so any window is accurate to about +-2 s.
    The span includes pauses, music-only gaps and sponsor reads; it is not a measured speaking rate.
  - Sentence length is measured ONLY where the captions contain punctuation (at least 150 sentence
    marks). Five of ten files have it; the other five are one unpunctuated run of words, so sentence
    length is not measured for them.
  - Sentences are split on . ? ! followed by a space and a capital letter or end of text.
Run: python docs/moon-study/measure-transcripts.py
"""
import re, glob, os, statistics, json

HERE = os.path.dirname(os.path.abspath(__file__))
LINE = re.compile(r'^\[(\d\d):(\d\d):(\d\d)\]\s*(.*)$')

def load(path):
    rows = []
    for ln in open(path, encoding='utf-8'):
        m = LINE.match(ln.rstrip('\n'))
        if m:
            t = int(m[1]) * 3600 + int(m[2]) * 60 + int(m[3])
            rows.append((t, m[4]))
    return rows

def words(s):
    return re.findall(r"\S+", s)

def window_wpm(rows, a, b):
    w = sum(len(words(x)) for t, x in rows if a <= t < b)
    return w, w / ((b - a) / 60)

out = []
for p in sorted(glob.glob(os.path.join(HERE, 'transcripts', '*.txt'))):
    slug = os.path.basename(p)[:-4]
    rows = load(p)
    first, last = rows[0][0], rows[-1][0]
    text = ' '.join(x for _, x in rows)
    nw = len(words(text))
    span_min = (last - first) / 60
    marks = len(re.findall(r'[.?!]', text))
    r = dict(slug=slug, first_caption_s=first, last_caption_s=last, words=nw,
             span_min=round(span_min, 2), wpm_overall=round(nw / span_min))
    # first 30 s and per-third pace
    w30, wpm30 = window_wpm(rows, 0, 30)
    r['words_first30s'] = w30
    r['wpm_first30s'] = round(wpm30)
    L = last + 1
    thirds = [window_wpm(rows, int(L * i / 3), int(L * (i + 1) / 3))[1] for i in range(3)]
    r['wpm_thirds'] = [round(x) for x in thirds]
    # numeric density: tokens containing a digit, or million/billion/trillion/percent
    NUM = re.compile(r'\d|^(million|billion|trillion|percent|thousand)s?[,.]?$', re.I)
    def numdens(rs):
        ws = [w for _, x in rs for w in words(x)]
        return (round(1000 * sum(1 for w in ws if NUM.search(w)) / len(ws), 1) if ws else 0)
    r['numeric_per_1000_overall'] = numdens(rows)
    r['numeric_per_1000_first60s'] = numdens([(t, x) for t, x in rows if t < 60])
    # per-minute WPM spread (minutes with at least 1 caption)
    perm = {}
    for t, x in rows:
        perm[t // 60] = perm.get(t // 60, 0) + len(words(x))
    vals = [perm.get(m, 0) for m in range(first // 60, last // 60)]  # drop final partial minute
    if vals:
        r['wpm_minute_min'] = min(vals)
        r['wpm_minute_max'] = max(vals)
    if marks >= 150:
        sents = [s.strip() for s in re.split(r'(?<=[.?!])\s+(?=[A-Z"\'])', text) if s.strip()]
        lens = [len(words(s)) for s in sents]
        lens_sorted = sorted(lens)
        r['sentences'] = len(sents)
        r['sent_mean'] = round(statistics.mean(lens), 1)
        r['sent_median'] = statistics.median(lens)
        r['sent_p90'] = lens_sorted[int(0.9 * len(lens_sorted)) - 1]
        r['share_le6'] = round(100 * sum(1 for n in lens if n <= 6) / len(lens))
        r['share_ge25'] = round(100 * sum(1 for n in lens if n >= 25) / len(lens))
        qs = [s for s in sents if s.endswith('?')]
        r['questions'] = len(qs)
        r['questions_per_10min'] = round(len(qs) / span_min * 10, 1)
        # sentences ending in ? within the first 60 s
        first60 = ' '.join(x for t, x in rows if t < 60)
        r['questions_first60s'] = first60.count('?')
    else:
        r['sentences'] = None
    out.append(r)

print(json.dumps(out, indent=1))
