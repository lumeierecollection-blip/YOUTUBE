# Writes the OpenToonz scene (.tnz) for the prototype from the exposure sheet that cels.mjs made (issue #26).
# The scene format is OpenToonz 1.8's own (template.tnz was saved by OpenToonz on the runner); this fills in levels, columns, cells,
# peg bars and effects. Columns, bottom to top: background (sharp), background (soft, blurred for close shots), the symbolism layer
# (slightly blurred), the person, light, grain. Camera 1080x1920.
# Usage: write-scene.py <xsheet.json> <levels-dir> <template.tnz> <out.tnz>
import json, re, sys
xs, levels_dir, tpl, out = sys.argv[1:5]
X = json.load(open(xs)); N = X["frames"]
# layer order, blurred shots and per-layer blur come from the film (xsheet "order", "soft", "blur"); older sheets fall back to the comparison film
ORDER = X.get("order", ["bg", "back", "char", "light", "grain"])
SOFT = set(X.get("soft", ["window-reflection", "phone-down"])); BLUR = X.get("blur", {"back": 2})
soft_rows = set(); [soft_rows.update(range(s["start"], s["end"])) for s in X["shots"] if s["id"] in SOFT]
cols = []
for l in ORDER:
    if l == "bg": cols += [("bgSharp", "bg", lambda r: r not in soft_rows, None), ("bgSoft", "bg", lambda r: r in soft_rows, 3)]
    else: cols.append((l, l, lambda r: True, BLUR.get(l)))
nid = [0]
def new(): nid[0] += 1; return nid[0]
level_ids = {l: new() for l in ORDER}
levels = "".join(f"""      <level id='{i}'>
        {l}
        <info dpix="120.000000" dpiy="120.000000"/>
        <path>
          "{levels_dir}/{l}/{l}..png"
        </path>
      </level>
""" for l, i in level_ids.items())
cast = "".join(f"        <level id='{i}'/>\n" for i in level_ids.values())
def runs(seq):  # (start, count, fid) runs of identical drawings, None = empty
    out = []; r = 0
    while r < len(seq):
        v = seq[r]; k = r
        while k < len(seq) and seq[k] == v: k += 1
        if v is not None: out.append((r, k - r, v))
        r = k
    return out
columns, pegs, internal, terminal = "", "", "", ""
for ci, (name, lev, use, blur) in enumerate(cols, start=1):
    seq = [X["layers"][lev][r] if use(r) else None for r in range(N)]
    cells = "".join(f"          <cell>\n            {a} {n} <level id='{level_ids[lev]}'/>{v:04d} 0 \n          </cell>\n" for a, n, v in runs(seq))
    cid, fid = new(), new()
    columns += f"""      <levelColumn id='{cid}'>
        <status>
          0 
        </status>
        <cells>
{cells}          </cells>
        <fx>
          <Toonz_columnFx id='{fid}'>
            <params>
              </params>
            <ports>
              </ports>
            <numberId>
              {ci - 1} 
            </numberId>
            <name>
              {name} 
            </name>
            <fxId>
              "" 
            </fxId>
            <opened>
              0 
            </opened>
          </Toonz_columnFx>
        </fx>
      </levelColumn>
"""
    pegs += f"""      <pegbar id="Col{ci}">
        <parent handle="B" id="Table" parentHandle="B">
          </parent>
        <isOpened>
          0 
        </isOpened>
        <center>
          0 0 0 0 
        </center>
        <status>
          0 
        </status>
        <nodePos>
          1.234e+09 5.678e+09 
        </nodePos>
        </pegbar>
"""
    top = f"<Toonz_columnFx id='{fid}'/>"
    if blur:
        bid = new()
        internal += f"""        <fxnode>
        <STD_blurFx id='{bid}'>
          <params>
            <value>
              <default>
                {blur}
              </default>
              </value>
            </params>
          <ports>
            <Source>
              <Toonz_columnFx id='{fid}'/>
            </Source>
            </ports>
          <numberId>
            {ci}
          </numberId>
          <name>
            Blur{ci}
          </name>
          <fxId>
            "Blur{ci}"
          </fxId>
          <opened>
            0
          </opened>
        </STD_blurFx>
        </fxnode>
"""
        top = f"<STD_blurFx id='{bid}'/>"
    terminal += f"        <fxnode>\n          {top}\n        </fxnode>\n"
s = open(tpl).read()
s = re.sub(r'<tnz framecount="\d+"', f'<tnz framecount="{N}"', s)
s = s.replace("16 9 \n", "9 16 \n").replace("1920 1080 \n", "1080 1920 \n")
s = re.sub(r"<levelSet>.*?</levelSet>", f"""<levelSet>
    <levels>
{levels}    </levels>
    <folder name="Cast" type="default">
      <levels>
{cast}      </levels>
      </folder>
    <folder name="Audio">
      </folder>
    </levelSet>""", s, flags=re.S)
s = re.sub(r"<columns>.*?</columns>", f"<columns>\n{columns}    </columns>", s, flags=re.S)
s = re.sub(r'<pegbar id="Col1">.*?</pegbar>\s*', pegs, s, flags=re.S)
xfx, ofx = new(), new()
s = re.sub(r"<fxnodes>.*?</fxnodes>", f"""<fxnodes>
      <internal>
{internal}      </internal>
      <terminal>
{terminal}      </terminal>
      <xsheet>
        <Toonz_xsheetFx id='{xfx}'>
          <params>
            </params>
          <ports>
            </ports>
          <numberId>
            0 
          </numberId>
          <name>
            Xsheet 
          </name>
          <fxId>
            "" 
          </fxId>
          <opened>
            0 
          </opened>
        </Toonz_xsheetFx>
      </xsheet>
      <output>
        <Toonz_outputFx id='{ofx}'>
          <params>
            </params>
          <ports>
            <source>
              <Toonz_xsheetFx id='{xfx}'/>
            </source>
            </ports>
          <numberId>
            0 
          </numberId>
          <name>
            Output 
          </name>
          <fxId>
            "" 
          </fxId>
          <opened>
            0 
          </opened>
        </Toonz_outputFx>
      </output>
      <grid_dimension>
        1 
      </grid_dimension>
      </fxnodes>""", s, flags=re.S)
open(out, "w").write(s)
print(f"scene: {N} frames, {len(cols)} columns, levels {level_ids}")
