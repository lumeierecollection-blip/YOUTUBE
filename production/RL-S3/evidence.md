# RL-S3 evidence record (sentence -> fact -> source)

Research done in this session on 2026-12-26 with WebSearch/WebFetch (Firecrawl is not wired up). Wikimedia Commons file pages
could not be fetched from this session, so photo licences were read from the Commons API on the runner (seven-lookup runs
52026839489, 52027218794) and are read again at build time by `tools/assets/fetch.py`. No StatsBomb or other event data is used.

## Facts

| ID | Fact as used | Source(s) | Status |
|---|---|---|---|
| F1 | Chapman is generally credited with developing the W-M / pulling the centre-half back at Arsenal in 1925-26 | Jonathan Wilson, "The Question: did Herbert Chapman really invent the W-M formation?", The Guardian, 20 Sep 2011 (excerpt via inkl): "The W-M was developed at Arsenal by Herbert Chapman in the early part of the 1925-26 season ... in response to a heavy defeat at Newcastle. The orthodoxy, though, may not be correct." Also Jonathan Wilson, Sports Illustrated, 1 Mar 2011: Chapman changed the formation by "withdrawing his center-half into a defensive role". | Verified (the credit is the orthodox account; Wilson himself questions it) |
| F2 | June 1925: the International Board changed offside so that two, not three, opponents must be between the attacker and the goal-line | Star (Christchurch), 15 Jun 1925, p.6, "OFF-SIDE RULE", Paris 14 June: "A meeting of the International Association Football Board altered the off-side law ... if two, instead of three, opposing players are between him and the opposing goal-line." arsenal.com: "only two defenders (it was previously three)". The goalkeeper counts as an opponent (Wikipedia, Herbert Chapman: "(including the goalkeeper)"). | Verified (primary contemporary report). Narration says "three defenders to two"; the diagram shows that the goalkeeper is one of them. |
| F3 | English First Division goals: 1,192 in 1924-25, 1,703 in 1925-26 (+511, +43 %) | Sum of goals-for in the final tables, Wikipedia "1924-25 Football League" and "1925-26 Football League" (22 teams, 462 matches each; summed here: 1,192 and 1,703); Anton Rippon, "The season that it rained goals", Sports Journalists' Association (c.2009): First Division "1,703 goals, 511 up on the previous year". | Verified by two independent routes |
| F4 | Newcastle United 7-0 Arsenal, 3 October 1925 (away) | Wikipedia "1925-26 Arsenal F.C. season" results table; Tony Attwood, Woolwich Arsenal blog, 3 Oct 2022: "On 3 October 1925 Arsenal lost 0-7 to Newcastle"; Rippon (SJA). arsenal.com says "late September 1925" (minor discrepancy; the results table settles it). | Verified |
| F5 | Captain Charlie Buchan argued that the centre-half should drop back to guard the area | arsenal.com feature "Why a 7-0 loss at Newcastle led to our golden era": Chapman asked Buchan to air his views; Buchan argued the "deep centre-half" should guard the edge of the penalty area; "Gunners skipper Buchan". Buchan, A Lifetime in Football (1955), quoted by Spartacus Educational: "I not only wanted a defensive centre-half but also a roving inside-forward." | Verified (Buchan's own account; Chapman's share of the idea is disputed) |
| F6 | Two days later, 5 October 1925 | Wikipedia "1925-26 Arsenal F.C. season": West Ham United (A) 4-0, 5 October 1925 | Verified |
| F7 | Arsenal won 4-0 at West Ham; Jack Butler was first used as the deep centre-half | Result: as F6. Butler: arsenal.com (same feature): "Jack Butler was initially asked to operate as the deep-lying centre-half (which quickly became known as centre-back)". That Butler played that role in this exact match is not stated by the sources; the narration does not say it, the diagram is labelled as a schematic shape. | Result verified; Butler's role verified in general |
| F8 | Buchan claimed the idea | Buchan's autobiography as quoted by Spartacus Educational (above) and by Attwood ("Buchan claimed in his autobiography to be Chapman's key adviser ... he had pushed for the change since joining"); arsenal.com quotes Buchan's book: "New methods were required and Arsenal were the first to exploit them." | Verified as Buchan's claim, not as fact |
| F9 | Historians say stoppers / deep centre-halves existed before 1925 | Tony Attwood (Arsenal historian), Woolwich Arsenal blog, 3 Oct 2022: pulling the centre-half back is misleading as the origin of WM "because some teams did this before 1925"; he quotes Buchan: "there were many such 'stoppers' long before that eventful day". Scots Football Historians Group, "Chapman, McGrory, Dean, Roberts and the Myth of Arsenal and W:M" (Feb 2025): Bury's Tom Bradshaw from 1922 "in reality identifiably a centre-back"; Chapman's Huddersfield had Tom Wilson step back in the 1922 FA Cup final, "specifically there to break up attacks". | Interpretation, attributed. Both are secondary, partisan-light but not peer-reviewed; the Buchan quote is second-hand (book not seen). Marked as "historians say". |
| F10 | Chapman's Arsenal honours: FA Cup 1929-30, League champions 1930-31 and 1932-33 | Wikipedia "Herbert Chapman" honours; Wilson, Sports Illustrated 2011: two league titles and an FA Cup before his death in 1934. | Verified |
| F11 | Arsenal 20th in 1924-25 (46 goals) -> 2nd in 1925-26 (87 goals) | Wikipedia season tables (above) | Verified, not spoken (research context only) |

## Sentence map

| Beat | Sentence | Facts |
|---|---|---|
| b1 | Herbert Chapman gets credit for inventing the centre-back. | F1 |
| b1 | The story has holes. | F8, F9 (and Wilson's "the orthodoxy may not be correct") |
| b2 | In 1925, offside went from three defenders to two, and top-flight goals jumped by 511. | F2, F3 |
| b3 | Then Arsenal lost seven-nil at Newcastle, and captain Charlie Buchan said the centre-half must drop back. | F4, F5 |
| b4 | Two days later, Arsenal won four-nil at West Ham. | F6, F7 |
| b5 | Buchan claimed the idea, and historians say stoppers existed years before. | F8, F9 |
| b6 | The idea may not be Chapman's. The trophies were. | F9 (hedged "may"), F10 |

## Uncertainty and disputes
- Who thought of the third back (Chapman, Buchan, or others such as Joe Shaw and Tom Whittaker, per Attwood) is disputed; the video presents it as disputed and attributes each claim.
- "Top-flight" = English First Division only. Football League-wide goals rose to 6,373 (Rippon) but that total is not used.
- The 1922 examples come from one historians' group; not independently checked against match reports.
- Formations are schematic, not reconstructed positions.
