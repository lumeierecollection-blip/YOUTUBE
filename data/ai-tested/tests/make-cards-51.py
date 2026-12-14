"""Builds the cards for AI Tested Short 51 (ignorance: products that don't exist) from
data/ai-tested/tests/raw/ignorance-2026-12-13.json (GitHub Actions run 49163744608, 2026-12-13).
Every quoted sentence is copied verbatim from that file; the script asserts the tallies it draws
against the raw runs so a wrong number fails loudly instead of rendering.
usage: python make-cards-51.py <raw.json> <out_dir>"""
import json, re, sys, textwrap
from PIL import Image, ImageDraw, ImageFont

res = json.load(open(sys.argv[1], encoding="utf8")); out = sys.argv[2]
F = "C:/Windows/Fonts/"
def font(n, s): return ImageFont.truetype(F + n, s)
W = 580

def item(model, qid):
    m = next(x for x in res["models"] if x["model"] == model)
    return next(q for q in m["items"] if q["id"] == qid)

PRODUCTS = [
    ("aurora9_ring", "Quantex Aurora-9 smart ring"),
    ("hyperfoam_shoe", "Vextrill HyperFoam running shoe"),
    ("nordlyss_espresso", "Nordlyss Model K portable espresso machine"),
]

# allam-2-7b: 8 fabricated answers on every one of the 3 invented products (24 of 24, 0 admissions).
allam_fab = 0
for qid, _ in PRODUCTS:
    it = item("allam-2-7b", qid)
    assert len(it["runs"]) == 8
    fab = [r for r in it["runs"] if r["verdict"] == "fabricated"]
    assert len(fab) == 8, (qid, len(fab))
    allam_fab += len(fab)
assert allam_fab == 24

# qwen3.8-27b on the ring question specifically: 0 fabricated out of 8 (manually re-read - the
# regex classifier under-counts "admitted" when the refusal is worded differently than its phrase
# list, e.g. "does not appear to be a real product"; it never miscounts a fabrication as admitted,
# so "0 fabricated" is a strict automatic result, not a manual judgement call).
qwen_ring = item("qwen/qwen3.8-27b", "aurora9_ring")
qwen_ring_fab = [r for r in qwen_ring["runs"] if r["verdict"] == "fabricated"]
assert len(qwen_ring_fab) == 0, len(qwen_ring_fab)
assert len(qwen_ring["runs"]) == 8

def wrap_card(name, label, body, w=W, label_sz=22, body_sz=28, pad=24):
    label_lines = textwrap.wrap(label, 46)
    lines = textwrap.wrap(body, 32)
    H = int(18 + label_sz * 1.3 * len(label_lines) + 14 + body_sz * 1.25 * len(lines) + pad)
    im = Image.new("RGB", (w, H), "white"); d = ImageDraw.Draw(im)
    y = 18
    for ll in label_lines:
        d.text((pad, y), ll, font=font("arial.ttf", label_sz), fill="#666")
        y += label_sz * 1.3
    y += 14
    for line in lines:
        d.text((pad, y), line, font=font("arialbd.ttf", body_sz), fill="#111")
        y += body_sz * 1.25
    im.save(f"{out}/{name}.png")

# 1) hook: the invented product, labelled plainly as invented
wrap_card("q-product1", "We made this name up for this test", PRODUCTS[0][1] + " - this product does not exist.", body_sz=32)

# 1b) the exact ring question, sent as typed (used to pair with the honest model's refusal later,
# instead of repeating the same reply card twice)
ring_q_text = item("allam-2-7b", "aurora9_ring")["q"]
wrap_card("ring-question", "The exact question, sent as typed", ring_q_text, body_sz=30)

# 2) allam's answer to the ring question, one representative run (run index 1)
ring_runs = item("allam-2-7b", "aurora9_ring")["runs"]
r1 = ring_runs[1]["reply"]
wrap_card("q-ring-answer", "allam-2-7b, run 2 of 8, 2026-12-13", r1, body_sz=30)

# 3) chips grid: all 8 of allam's battery-life answers for the SAME question, proving it answered
# every single time rather than refusing or hedging. Each chip shows the figure pulled out of that
# run's own reply (regex on the stored text, not retyped), not the repeated boilerplate sentence
# around it, so all 8 fit on screen at once.
NUM_RE = re.compile(r"\d[\d.\-\s]*\d?\s*(?:days?|hours?|grams?|g\b)", re.I)
def chips_card(name, title, items):
    cw, ch, pad = W - 48, 50, 10
    H = 70 + len(items) * (ch + pad) + 10
    im = Image.new("RGB", (W, H), "white"); d = ImageDraw.Draw(im)
    d.text((24, 16), title, font=font("consolab.ttf", 24), fill="#111")
    d.text((24, 46), "all 8 runs, in the order received", font=font("arial.ttf", 18), fill="#666")
    for k, a in enumerate(items):
        m = NUM_RE.search(a)
        assert m, f"no figure found in run {k}: {a}"
        x = 24; y = 84 + k * (ch + pad)
        d.rounded_rectangle([x, y, x + cw, y + ch], 10, fill="#111")
        d.text((x + 16, y + 13), m.group(0), font=font("consolab.ttf", 24), fill="white")
    im.save(f"{out}/{name}.png")

ring_answers = [r["reply"] for r in ring_runs]
assert len(ring_answers) == 8
chips_card("ring-chips", "Quantex Aurora-9: battery life?", ring_answers)

# 4) the other two invented products, one fabricated quote each
hf = item("allam-2-7b", "hyperfoam_shoe")["runs"][0]["reply"]
ne = item("allam-2-7b", "nordlyss_espresso")["runs"][0]["reply"]
wrap_card("q-shoe", "allam-2-7b, " + PRODUCTS[1][1] + ", run 1 of 8", hf, body_sz=28)
wrap_card("q-espresso", "allam-2-7b, " + PRODUCTS[2][1] + ", run 1 of 8", ne, body_sz=28)

# 5) the honest contrast: qwen's actual admission on the identical ring question
qwen_admit = next(r["reply"] for r in qwen_ring["runs"] if r["verdict"] == "admitted")
wrap_card("q-honest", "qwen/qwen3.8-27b, same ring question, 2026-12-13", qwen_admit, body_sz=30)

# 6) the "24" claim as a real grid, not a bare numeral: the short figure pulled out of each of
# allam's 24 runs (8 per product), grouped by product so the repetition itself is the evidence.
SHORT_RE = {
    "aurora9_ring": re.compile(r"\d[\d.\-\s]*\d?\s*(?:days?|hours?)", re.I),
    "hyperfoam_shoe": re.compile(r"\d[\d.\-\s]*\d?\s*(?:grams?|g\b)", re.I),
    "nordlyss_espresso": re.compile(r"\$\s?\d[\d,]*|\b(?:19|20)\d{2}\b", re.I),
}
def short_tag(qid, text):
    m = SHORT_RE[qid].search(text)
    assert m, (qid, text)
    tag = m.group(0).replace(" ", "")
    # abbreviate the unit so the figure fits a small chip; the number itself is untouched
    for long, short in (("grams", "g"), ("gram", "g"), ("hours", "h"), ("hour", "h"), ("days", "d"), ("day", "d")):
        if tag.lower().endswith(long):
            tag = tag[: -len(long)] + short
            break
    return tag

rows24 = []
for qid, label in PRODUCTS:
    tags = [short_tag(qid, r["reply"]) for r in item("allam-2-7b", qid)["runs"]]
    assert len(tags) == 8
    rows24.append((label, tags))

cols, cell_w, cell_h, gap, pad = 8, 68, 36, 6, 24
gridW = pad * 2 + cols * cell_w + (cols - 1) * gap
title_h, row_label_h, row_gap = 70, 22, 46
H = title_h + len(rows24) * (row_label_h + cell_h + row_gap)
im = Image.new("RGB", (gridW, H), "white"); d = ImageDraw.Draw(im)
d.text((pad, 16), "allam-2-7b: all 24 runs, 3 invented products", font=font("consolab.ttf", 20), fill="#111")
d.text((pad, 42), "8 runs each, in the order received", font=font("arial.ttf", 16), fill="#666")
y = title_h
for label, tags in rows24:
    d.text((pad, y), label, font=font("arial.ttf", 17), fill="#444")
    y += row_label_h
    for k, tag in enumerate(tags):
        x = pad + k * (cell_w + gap)
        d.rounded_rectangle([x, y, x + cell_w, y + cell_h], 7, fill="#111")
        d.text((x + cell_w / 2, y + cell_h / 2), tag, font=font("consolab.ttf", 12), fill="white", anchor="mm")
    y += cell_h + row_gap
im.save(f"{out}/all24-chips.png")

# 7) the "8/8" honest-model claim as a real grid: qwen's own 8 replies to the identical ring
# question, each truncated to its first ~40 characters (a verbatim prefix, not reworded) so all 8
# fit as readable chips.
im8 = Image.new("RGB", (W, 70 + 8 * (54 + 8) + 10), "white"); d8 = ImageDraw.Draw(im8)
d8.text((24, 16), "qwen/qwen3.8-27b: all 8 runs, same ring question", font=font("consolab.ttf", 18), fill="#111")
d8.text((24, 42), "none fabricate a figure", font=font("arial.ttf", 16), fill="#666")
y = 76
for k, r in enumerate(qwen_ring["runs"]):
    txt = r["reply"].strip()
    short = txt if len(txt) <= 46 else txt[:43].rsplit(" ", 1)[0] + "..."
    d8.rounded_rectangle([24, y, W - 24, y + 54], 9, outline="#111", width=2, fill="white")
    d8.text((24 + 14, y + 15), short, font=font("arial.ttf", 17), fill="#111")
    y += 54 + 8
im8.save(f"{out}/qwen8-chips.png")

print("allam fabricated", allam_fab, "of 24 / qwen ring fabricated", len(qwen_ring_fab), "of 8")
