# HP-S1 evidence file

Subject: the Northwest Angle (Minnesota). Fallback subject HP-S2 (Point Roberts) is not needed: the evidence below is adequate. All pages retrieved on 2026-12-17.

Rule used: every spoken sentence in `script.json` maps to one or more facts below. A fact is either a primary text (treaty), a computed figure from a public-domain dataset (Natural Earth, run by `tools/hp-assemble/prep_geo.py`), or a secondary source. Secondary sources are marked and are the weakest links. Nothing is stated that is not in this file.

## Facts

| ID | Fact | Source | Type |
|---|---|---|---|
| F1 | The 1783 Treaty of Paris, Art. 2, ran the boundary through Lake of the Woods "to the most northwestern point thereof, and from thence on a due west course to the river Mississippi". | Treaty of Paris 1783, Art. 2, Yale Avalon Project, https://avalon.law.yale.edu/18th_century/paris.asp (retrieved 2026-12-17) | primary |
| F2 | The Convention of 1818, Art. II, ran the line from the northwest point of Lake of the Woods "due north or south" to the 49th parallel, then due west along that parallel. | Convention of 1818, Art. II, Yale Avalon Project, https://avalon.law.yale.edu/19th_century/conv1818.asp (retrieved 2026-12-17) | primary |
| F3 | The negotiators worked from John Mitchell's 1755 map, which showed an egg-shaped Lake of the Woods with an obvious northwesternmost point and did not show the source of the Mississippi. | Minnesota Historical Society, MNopedia "Northwest Angle", https://www.mnhs.org/mnopedia/search/index/place/northwest-angle ; Wikipedia "Northwest Angle", https://en.wikipedia.org/wiki/Northwest_Angle (retrieved 2026-12-17) | secondary (two) |
| F4 | The northwest point of the lake was fixed at the head of Angle Inlet (Tiarks, 1825); the 1842 Webster-Ashburton Treaty agreed its coordinates. | MNopedia (same page); Wikipedia (same page) | secondary |
| F5 | The Angle has 124.78 square miles of land and 476.12 square miles of water, and had 149 residents in the 2020 census. | Wikipedia "Northwest Angle" (retrieved 2026-12-17). The underlying figure is a US Census Bureau one; the Census API needs a key and was not available, so the primary was not read. | secondary |
| F6 | By road the Angle is reached from Minnesota State Highway 313 to the border, then Manitoba roads, then back into the US. Other routes are by boat across the lake or by float plane. | Wikipedia "Northwest Angle"; Explore Minnesota, https://www.exploreminnesota.com/regions/north-lakes/northwest-angle (retrieved 2026-12-17) | secondary (two) |
| F7 | The Angle is "the northernmost part of the contiguous United States". | Explore Minnesota (same page) | secondary (tourism board) |
| F8 | In Natural Earth 1:10m, the Mississippi's northernmost vertex is at 47.50 degrees N. The US/Canada boundary in the same data runs due south at 95.16 degrees W from 49.37 degrees N (the lake's northwest corner) to the 49th parallel, then west. So a line due west from the lake's northwest point passes about 1.9 degrees of latitude north of the Mississippi's northernmost point. | Natural Earth `ne_10m_rivers_lake_centerlines`, `ne_10m_admin_0_countries`, public domain, https://www.naturalearthdata.com/ ; computed in `tools/hp-assemble/prep_geo.py` (data downloaded on the runner, not committed) | computed |

## Sentence to fact map (revision 2)

| Beat | Sentence | Facts |
|---|---|---|
| b1 | There is a piece of Minnesota you can only drive to through Canada. | F6 |
| b1 | A bad map is why. | F3, F1, F2 (the map is the cause named by F3; the borders are F1 and F2) |
| b2 | The peace treaty ran the border to Lake of the Woods' northwest point, then due west to the Mississippi. | F1 (the 1783 date is on screen only) |
| b3 | Negotiators trusted a map that drew the lake as an oval. | F3 |
| b3 | The real Mississippi never reaches that far north. | F8 |
| b3 | So the line pointed at nothing. | F8 (computed: the due-west line passes about 1.9 degrees north of the river's northern end) |
| b4 | So in 1818, the line moved: from the lake's northwest point due south to the 49th parallel, then west. | F2 |
| b5 | That left the Angle in the US, with only 149 residents. | F2, F5 (149 residents in 2020; the area of about 125 square miles, 124.78 in F5, is on screen only) |
| b6 | It is the northernmost point of the contiguous United States. | F7 |
| b6 | By road, you must cross Manitoba. | F6 |
| b7 | Subscribe for more hidden geography. | none (call to action, no claim) |

The years 1783 and 1755, the year 2020 and the area of about 125 square miles appear on screen only (pills); the spoken numbers are 1818, 49th and 149. Backdrop imagery (NASA Landsat WELD via GIBS) is decorative context: no claim in the script depends on it. Its source and credit are in `provenance.json` and `basemap-record.json`.

## Neutrality and limits

- No territorial dispute is described: the border is settled by treaty; the script states the treaty text and does not take a side.
- "A 1755 map error created it" is a simplification. The sources name the map as why the 1783 line did not work; the Angle itself is the 1818 result. The script keeps both steps (b3 then b4).
- The population and area figures are secondary. If the reviewer wants a primary, the Census Bureau 2020 figures need an API key that this session does not have.
- The road route drawn in the video is schematic: no road dataset was used. The label says so.
- The oval in beat b3 is an illustration of F3, not a trace of the Mitchell map. The label says so.
