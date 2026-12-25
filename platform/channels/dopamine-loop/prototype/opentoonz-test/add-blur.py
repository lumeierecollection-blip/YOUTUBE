# Adds one blur effect (OpenToonz's STD_blurFx) between the first column and the output of a saved OpenToonz scene (issue #20),
# and sets the camera to 1080x1920 vertical. Usage: add-blur.py in.tnz out.tnz [amount]
import re, sys
src, dst = sys.argv[1], sys.argv[2]; amount = sys.argv[3] if len(sys.argv) > 3 else "12"
s = open(src).read()
col = re.search(r"<Toonz_columnFx id='(\d+)'>", s).group(1)
ids = [int(x) for x in re.findall(r"id='(\d+)'", s)]; bid = max(ids) + 1
blur = f"""<internal>
        <fxnode>
        <STD_blurFx id='{bid}'>
          <params>
            <value>
              <default>
                {amount}
              </default>
              </value>
            <useSSE>
              1
            </useSSE>
            </params>
          <ports>
            <Source>
              <Toonz_columnFx id='{col}'/>
            </Source>
            </ports>
          <numberId>
            1
          </numberId>
          <name>
            Blur1
          </name>
          <fxId>
            "Blur1"
          </fxId>
          <opened>
            0
          </opened>
        </STD_blurFx>
        </fxnode>
        </internal>
      <terminal>"""
s = s.replace("<terminal>", blur, 1)
s = re.sub(r"(<terminal>\s*<fxnode>\s*)<Toonz_columnFx id='\d+'/>", lambda m: m.group(1) + f"<STD_blurFx id='{bid}'/>", s, count=1)
s = s.replace("16 9 \n", "9 16 \n").replace("1920 1080 \n", "1080 1920 \n")
open(dst, "w").write(s); print(f"blur fx id {bid} on column fx {col}, amount {amount}")
