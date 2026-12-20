import re, sys, pathlib
here = pathlib.Path(__file__).parent
C = here / "concepts"
INK, PAPER, RED, GOLD, CHAR = "#15161A", "#EDE9E0", "#C8322B", "#B89B5E", "#15161A"
CON = [("a", "A", "Lit Column", "A disc of light with a courthouse column cut out of it; one half of the shaft is in shadow. Law, lit."),
       ("b", "B", "Marked Line", "A page of text with one line struck in red that runs off the edge. The investigation, in one mark."),
       ("c", "C", "Two Quotes", "A round quote and a square quote. Testimony from the spotlight and from the court.")]
def svg(name, variant):
    s = (C / name).read_text(encoding="utf-8")
    s = re.sub(r"<title>.*?</title>", "", s)
    if variant == "light": return s
    if variant == "dark": return s.replace(INK, PAPER)
    if variant == "mono_ink": return s.replace(RED, INK)
    if variant == "mono_paper": return s.replace(INK, PAPER).replace(RED, PAPER)
    if variant == "ink_on_gold": return s.replace(RED, INK)
def cell(title, inner, bg, fg="#8A8D94", w=300, h=200):
    return f'<div class="cell" style="background:{bg};width:{w}px;height:{h}px"><div class="in">{inner}</div><span style="color:{fg}">{title}</span></div>'
rows = []
for k, L, name, idea in CON:
    sym, lock = f"{k}-symbol.svg", f"{k}-lockup.svg"
    ladder = "".join(f'<div class="px" style="width:{p}px;height:{p}px">{svg(sym,"dark")}</div>' for p in (16, 32, 64, 128))
    ladder_l = "".join(f'<div class="px" style="width:{p}px;height:{p}px">{svg(sym,"light")}</div>' for p in (16, 32, 64, 128))
    avatar = f'<div class="avatar">{svg(sym,"dark")}</div>'
    wm = f'<div class="frame wm"><div class="ph"></div><div class="wmk">{svg(sym,"dark")}</div></div>'
    thumb = (f'<div class="frame th"><div class="ph2"></div><div class="badge">{svg(sym,"dark")}</div>'
             f'<div class="tt">NOT DOOM.</div></div>')
    rows.append(f'''<section><h2>{L} - {name}</h2><p>{idea}</p><div class="grid">
{cell("dark", f'<div class="lk">{svg(lock,"dark")}</div>', CHAR)}
{cell("light", f'<div class="lk">{svg(lock,"light")}</div>', PAPER)}
{cell("monochrome ink", f'<div class="lk">{svg(lock,"mono_ink")}</div>', PAPER)}
{cell("monochrome reversed", f'<div class="lk">{svg(lock,"mono_paper")}</div>', CHAR)}
{cell("avatar (circle crop)", avatar, "#0E0F12")}
{cell("pixel ladder 16/32/64/128, dark", f'<div class="lad">{ladder}</div>', CHAR)}
{cell("pixel ladder 16/32/64/128, light", f'<div class="lad">{ladder_l}</div>', PAPER)}
{cell("video watermark (placeholder frame)", wm, "#0E0F12", w=300, h=300)}
{cell("thumbnail placement (placeholder frame)", thumb, "#0E0F12", w=420, h=300)}
</div></section>''')
html = f'''<!doctype html><meta charset="utf-8"><style>
body{{margin:0;background:#0E0F12;color:#EDE9E0;font:15px/1.4 "DejaVu Sans",Arial,sans-serif;padding:28px;width:1700px}}
h1{{font-size:30px;margin:0 0 4px}} h2{{font-size:22px;margin:30px 0 2px;color:#B89B5E}} p{{margin:0 0 12px;color:#bdb8aa;max-width:900px}}
.grid{{display:flex;flex-wrap:wrap;gap:14px}} .cell{{position:relative;border:1px solid #2b2d33;display:flex;align-items:center;justify-content:center}}
.cell>span{{position:absolute;left:8px;bottom:6px;font-size:11px}} .in{{display:flex;align-items:center;justify-content:center}}
.lk{{width:270px}} .lk svg{{width:100%;height:auto;display:block}}
.lad{{display:flex;gap:14px;align-items:flex-end}} .px svg,.avatar svg,.wmk svg,.badge svg{{width:100%;height:100%;display:block}}
.avatar{{width:150px;height:150px;border-radius:50%;background:#15161A;padding:22px;box-sizing:border-box;border:1px solid #2b2d33}}
.frame{{position:relative;overflow:hidden}} .wm{{width:150px;height:267px;margin-top:-10px}} .th{{width:370px;height:208px}}
.ph{{position:absolute;inset:0;background:linear-gradient(160deg,#4a4d55,#25272d 60%,#3a2a2a)}}
.ph2{{position:absolute;inset:0;background:linear-gradient(120deg,#3a3d45,#1c1d22 55%,#5a2a26)}}
.wmk{{position:absolute;right:8px;top:10px;width:30px;height:30px;opacity:.78}} .badge{{position:absolute;left:12px;bottom:12px;width:54px;height:54px}}
.tt{{position:absolute;right:14px;top:16px;font:900 38px "DejaVu Sans Condensed","Liberation Sans Narrow",Arial,sans-serif;color:#EDE9E0;background:#C8322B;padding:2px 10px}}
.note{{color:#8A8D94;font-size:12px;margin-top:26px;max-width:1100px}}
</style><h1>Court &amp; Spotlight: three logo concepts</h1>
<p>Original constructions for human selection. Placeholder frames are flat gradients, not photographs. Wordmark is live text for exploration; it becomes outlined paths only after a concept is approved.</p>
{"".join(rows)}
<p class="note">Palette: charcoal #15161A, paper #EDE9E0, signal red #C8322B, gold #B89B5E (config/nrp-palettes.json). No brand kit is built until one concept is approved.</p>'''
(here / "board.html").write_text(html, encoding="utf-8")
print("board.html written", len(html))
