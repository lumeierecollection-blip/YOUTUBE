"""Reference visual vocabulary from the Moon per-video analysis tables (docs/moon-study/analysis/*.md, rows written from frames actually viewed).
Normalises the Type column into kinds (clip, footage, graphic, chart/map, screenshot, photo, type, icon, black), counts them, counts transitions, and prints
three example rows per kind (time, on screen, transition, what the narrator says at that moment). Writes data/clone/alignment/REFERENCE-VISUAL-TYPES.md.
Counts cover only the rows the analyses recorded (dense near the opening and ending, sparse elsewhere), so they describe the sampled moments, not runtime."""
import glob, re, os, collections
KINDS = [('clip', r'film clip|borrowed|interview|news|tv|archive|clip'), ('footage', r'footage|b-roll|video'), ('chart/map', r'chart|graph|map|diagram|timeline|counter|data'),
         ('screenshot', r'screenshot|screen recording|web|article|document|tweet|post'), ('photo', r'photo|artwork|painting|illustration|portrait|poster|cutout'),
         ('graphic', r'motion graphic|render|animation|3d|graphic|collage'), ('type', r'kinetic|title|text|quote|type'), ('icon', r'icon|logo|emoji'), ('black', r'black|blank')]
def kind(t):
    t = t.lower()
    for k, p in KINDS:
        if re.search(p, t):
            return k
    return 'other'
rows = []
for f in sorted(glob.glob('docs/moon-study/analysis/*.md')):
    if 'CROSS' in f:
        continue
    for ln in open(f, encoding='utf8'):
        c = [x.strip() for x in ln.strip().strip('|').split('|')]
        if len(c) >= 5 and re.match(r'\d+:\d+', c[0]):
            rows.append({'video': os.path.basename(f)[:-3], 'time': c[0], 'on': c[1], 'type': c[2], 'trans': c[3], 'said': c[4], 'kind': kind(c[2])})
cnt = collections.Counter(r['kind'] for r in rows)
tr = collections.Counter(re.sub(r'\(.*', '', r['trans']).strip().lower()[:40] or 'none stated' for r in rows)
L = ['# Reference visual vocabulary (from the Moon analysis tables)', '', f'{len(rows)} recorded moments across 10 videos. Type kinds by count: ' + ', '.join(f'{k} {v}' for k, v in cnt.most_common()) + '.', '',
     'Most common transitions: ' + ', '.join(f'{k} ({v})' for k, v in tr.most_common(8)) + '.', '', 'Sampled moments only (dense near openings and endings), not runtime shares. The kind is a keyword grouping of the written Type column.', '']
for k, _ in cnt.most_common():
    L += [f'## {k} ({cnt[k]})', '']
    seen = set()
    for r in rows:
        if r['kind'] == k and r['video'] not in seen and len(seen) < 3:
            seen.add(r['video'])
            L.append(f"- {r['video']} {r['time']}: {r['on'][:170]} | {r['trans'][:50]} | narrator: {r['said'][:140]}")
    L.append('')
os.makedirs('data/clone/alignment', exist_ok=True)
open('data/clone/alignment/REFERENCE-VISUAL-TYPES.md', 'w', encoding='utf8').write('\n'.join(L))
print(dict(cnt))
