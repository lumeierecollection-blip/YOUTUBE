#!/usr/bin/env python3
"""AI Tested long-form 1. One source for sources.json, evidence.json, episode.json and assets.json."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
ACC = "2027-01-02"
O, A, N = "https://openai.com/index/", "https://www.anthropic.com/news/", "https://nvidianews.nvidia.com/news/"
FIN = N + "nvidia-partners-with-apollo-blackrock-blackstone-brookfield-goldman-sachs-and-kkr-to-establish-ai-compute-infrastructure-financing-platforms-to-mobilize-over-500-billion-of-third-party-capital"
# id: (url, title, publisher, tier, basis)   basis: "page" = full text read, "search" = search excerpt only
SRC = {
 "nv-loi": (O+"openai-nvidia-systems-partnership/", "OpenAI and NVIDIA announce strategic partnership", "OpenAI", "A", "page"),
 "amd": (O+"openai-amd-strategic-partnership/", "AMD and OpenAI announce strategic partnership", "OpenAI", "A", "page"),
 "msft": (O+"next-chapter-of-microsoft-openai-partnership/", "The next chapter of the Microsoft-OpenAI partnership", "OpenAI", "A", "page"),
 "amzn": (O+"amazon-partnership/", "OpenAI and Amazon announce strategic partnership", "OpenAI", "A", "page"),
 "round": (O+"scaling-ai-for-everyone/", "Scaling AI for everyone", "OpenAI", "A", "page"),
 "r122": (O+"accelerating-the-next-phase-ai/", "OpenAI raises $122 billion", "OpenAI", "A", "page"),
 "anth": (A+"microsoft-nvidia-anthropic-announce-strategic-partnerships", "Microsoft, NVIDIA, and Anthropic announce strategic partnerships", "Anthropic", "A", "page"),
 "aws": (A+"anthropic-amazon-compute", "Anthropic and Amazon expand collaboration", "Anthropic", "A", "page"),
 "seriesh": (A+"series-h", "Anthropic raises $65B in Series H funding", "Anthropic", "A", "page"),
 "q3": (N+"nvidia-announces-financial-results-for-third-quarter-fiscal-2027", "NVIDIA results, third quarter fiscal 2027", "NVIDIA", "A", "page"),
 "fin": (FIN, "NVIDIA partners to establish AI compute financing platforms", "NVIDIA", "A", "page"),
 "huang-feb": ("https://fortune.com/2026/02/02/jensen-huang-nvidia-ceo-on-openai-investment-never-a-commitment/", "Huang: OpenAI investment was never a commitment", "Fortune", "B", "search"),
 "huang-mar": ("https://www.bloomberg.com/news/articles/2026-03-04/nvidia-s-jensen-huang-rules-out-100-billion-openai-investment", "Huang rules out $100 billion OpenAI investment", "Bloomberg", "B", "search"),
 "memo": ("https://finance.yahoo.com/news/nvidia-says-it-isnt-using-circular-financing-schemes-2-famous-short-sellers-disagree-100021210.html", "Nvidia says it isn't using circular financing; short sellers disagree", "Yahoo Finance", "B", "search"),
}
# claim id: (claim, sources)
CL = {
 "loi": ("On 22 September 2025 Nvidia and OpenAI announced a letter of intent: at least 10 gigawatts of Nvidia systems, and Nvidia intending to invest up to $100 billion in OpenAI as they are deployed.", ["nv-loi"]),
 "never": ("In February 2026 Jensen Huang, then Nvidia's chief executive, said the $100 billion was never a commitment; in March he said investing that much was probably not in the cards.", ["huang-feb","huang-mar"]),
 "thirty": ("On 27 February 2026 OpenAI announced $110 billion of new investment at a $730 billion pre-money valuation, including $30 billion from Nvidia, $50 billion from Amazon and $30 billion from SoftBank.", ["round"]),
 "amd": ("On 6 October 2025 AMD and OpenAI announced a 6 gigawatt agreement; AMD issued OpenAI a warrant for up to 160 million AMD shares, vesting with deployment milestones.", ["amd"]),
 "msft": ("On 28 October 2025 Microsoft's OpenAI stake was valued at about $135 billion, roughly 27 percent, and OpenAI had contracted to buy an incremental $250 billion of Azure services.", ["msft"]),
 "amzn": ("Amazon agreed to invest $50 billion in OpenAI, $15 billion first and $35 billion later on conditions, while OpenAI expanded its $38 billion AWS agreement by $100 billion over eight years.", ["amzn"]),
 "r122": ("On 31 March 2026 OpenAI said it had closed a round with $122 billion in committed capital at an $852 billion post-money valuation, and was generating $2 billion of revenue a month.", ["r122"]),
 "anth": ("On 18 November 2025 Anthropic committed to buy $30 billion of Azure capacity; Nvidia and Microsoft committed to invest up to $10 billion and $5 billion in Anthropic.", ["anth"]),
 "aws": ("On 20 April 2026 Anthropic committed more than $100 billion over ten years to AWS; Amazon invested $5 billion, with up to $20 billion more, on top of $8 billion earlier.", ["aws"]),
 "seriesh": ("On 28 May 2026 Anthropic announced a $65 billion round at a $965 billion valuation, including $15 billion of previously committed hyperscaler investment, and said run-rate revenue had crossed $47 billion.", ["seriesh"]),
 "eq": ("Nvidia's marketable and non-marketable equity securities were $35.1 billion on 25 January 2026 and $109.7 billion on 25 October 2026.", ["q3"]),
 "buy": ("In the first nine months of fiscal 2027 Nvidia purchased $58.1 billion of equity securities, against $5.0 billion a year earlier.", ["q3"]),
 "gain": ("In those nine months Nvidia recorded $25.5 billion of gains on equity securities, net income of $183.3 billion and revenue of $293.7 billion.", ["q3"]),
 "memo": ("Critics including short seller Jim Chanos have compared Nvidia's customer investments to Lucent's vendor financing; in November 2025 Nvidia told analysts that unlike Lucent it does not rely on vendor financing arrangements to grow revenue.", ["memo"]),
 "fin": ("On 10 August 2026 Nvidia announced memorandums of understanding with six financial firms for platforms intended to mobilise more than $500 billion of third-party capital.", ["fin"]),
}
json.dump([{"id":k,"url":v[0],"title":v[1],"publisher":v[2],"tier":v[3],"basis":v[4],"accessed":ACC,"supports":[c for c,x in CL.items() if k in x[1]]} for k,v in SRC.items()], open(f"{H}/sources.json","w"), indent=1)
json.dump([{"claim_id":k,"claim":v[0],"source_ids":v[1],"quote":"","status":"established"} for k,v in CL.items()], open(f"{H}/evidence.json","w"), indent=1)

CAP = json.load(open(f"{H}/research/captures.json"))
scenes = []
def sc(i, ch, comp, text, claims=(), obj="", props=None, assets=(), trans="cut", cues=None, sfx=()):
    srcs = sorted({s for c in claims for s in CL[c][1]})
    s = {"id": i, "chapter": ch, "component": comp, "narration": " ".join(text.split()), "claims": list(claims), "sources": srcs,
         "visual_objective": obj, "props": props or {}, "assets": list(assets), "transition": {"type": trans}, "cues": cues or {}}
    if sfx: s["sfx"] = [{"asset": a, "at": t, "gain_db": -16} for a, t in sfx]
    scenes.append(s)

def capture(i, ch, aid, text, claims, obj, cue, date, label):
    sc(i, ch, "Capture", text, claims, obj, {"rects": CAP[aid]["rects"], "size": CAP[aid]["size"], "date": date, "label": label, "url": CAP[aid]["url"].split("//")[1].split("/")[0].removeprefix("www.")},
       [aid], "fade", {"mark": cue}, [("sfx-click", 0.02)])

# the loop: who invests in whom (inv), who buys from whom (buy), who hands shares to whom (share)
E = {
 "nv-oa":  ["Nvidia","OpenAI","inv","$30B (was “up to $100B”)"], "oa-nv": ["OpenAI","Nvidia","buy","10 GW of systems"],
 "amd-oa": ["AMD","OpenAI","share","warrant: 160M shares"], "oa-amd": ["OpenAI","AMD","buy","6 GW of GPUs"],
 "ms-oa":  ["Microsoft","OpenAI","inv","~27% stake"], "oa-ms": ["OpenAI","Microsoft","buy","+$250B Azure"],
 "az-oa":  ["Amazon","OpenAI","inv","$50B"], "oa-az": ["OpenAI","Amazon","buy","$38B + $100B"],
 "nv-an":  ["Nvidia","Anthropic","inv","up to $10B"], "an-nv": ["Anthropic","Nvidia","buy","up to 1 GW"],
 "ms-an":  ["Microsoft","Anthropic","inv","up to $5B"], "an-ms": ["Anthropic","Microsoft","buy","$30B Azure"],
 "az-an":  ["Amazon","Anthropic","inv","$5B + up to $20B"], "an-az": ["Anthropic","Amazon","buy","over $100B"],
}
shown = []
def flow(i, ch, text, claims, obj, new, cues, title, focus=None):
    old = [E[k] for k in shown]
    shown.extend(new)
    sc(i, ch, "Flow", text, claims, obj, {"title": title, "old": old, "new": [E[k] + [f"e{n}"] for n, k in enumerate(new)], "focus": focus}, [], "fade",
       {f"e{n}": c for n, c in enumerate(cues)}, [("sfx-click", 0.3)] if new else [])
def chapter(i, n, title, sub, line):
    sc(i, title, "Chapter", line, [], "Chapter card.", {"n": n, "title": title, "sub": sub}, [], "dip", sfx=[("sfx-low", 0.0)])

# ---- cold open
sc("s01","Cold open","Big","""In September 2025, one company said it intended to invest up to one hundred billion dollars in one of its own biggest customers.""",["loi"],
 "The number alone, then what it was for.",{"value":"$100B","caption":"from a chip maker, into a company that buys its chips","tag":"22 September 2025","after":""},cues={"after":"customers"})
sc("s02","Cold open","Big","""Five months later, that company's chief executive said it had never been a commitment.""",["never"],
 "The same number, struck through.",{"value":"$100B","caption":"“never a commitment”","tag":"February 2026","after":"","strike":True},trans="cut",cues={"strike":"never been"},sfx=[("sfx-low",0.55)])
sc("s03","Cold open","Title","""The money behind artificial intelligence often travels in a loop. A supplier invests in a customer. The customer buys from the supplier. This is a map of that loop, drawn only from what the companies themselves have published, and what it does and does not prove.""",[],
 "Title over the finished loop, faint.",{"title":"Who Is Paying Whom?","sub":"The money loop behind the AI boom"},trans="dip")
sc("s04","The idea","Steps","""Here is the idea in its simplest form. Imagine a company that makes ovens. A bakery cannot afford one, so the oven maker invests in the bakery. The bakery uses the money to buy ovens. The oven maker books a sale, and also owns part of a customer. If people want the bread, everyone is fine. If they do not, the oven maker loses twice: the investment, and the future orders.""",[],
 "A plain three-step loop, labelled as an illustration.",{"kicker":"AN ILLUSTRATION, NOT A REAL COMPANY","steps":["Oven maker invests in the bakery","Bakery buys ovens with the money","Oven maker books a sale"],"risk":"No demand for bread: lose the investment and the orders"},trans="fade",
 cues={"s0":"invests in the bakery","s1":"uses the money","s2":"books a sale","risk":"lose"})

# ---- chips
chapter("s05","1","Chips","September 2025 to March 2026","Start with the chips.")
sc("s06","Chips","Quote","""On the twenty second of September, 2025, Nvidia and OpenAI announced a letter of intent. OpenAI would deploy at least ten gigawatts of Nvidia systems. And, in their words, Nvidia intends to invest up to one hundred billion dollars in OpenAI progressively as each gigawatt is deployed. Read the verbs. Intends. Up to. Progressively.""",["loi"],
 "The sentence, with the three hedges marked one by one.",{"quote":"NVIDIA intends to invest up to $100 billion in OpenAI progressively as each gigawatt is deployed.","who":"Joint announcement, published by OpenAI","date":"22 September 2025","marks":["intends","up to","progressively"]},trans="fade",
 cues={"m0":"Intends","m1":"Up to","m2":"Progressively"})
flow("s07","Chips","""On a map, that is two arrows. Money pointing one way, orders pointing back.""",["loi"],"First two arrows.",["nv-oa","oa-nv"],["Money pointing","orders pointing"],"Nvidia and OpenAI")
sc("s08","Chips","Compare","""The hundred billion did not happen. In February 2026 Jensen Huang, then Nvidia's chief executive, said it was never a commitment. In March he said an investment that size was probably not in the cards. What did happen: on the twenty seventh of February, OpenAI announced a funding round that included thirty billion dollars from Nvidia.""",["never","thirty"],
 "Pledge against what was announced.",{"title":"Nvidia into OpenAI","left":{"label":"Letter of intent, Sept 2025","value":100,"text":"up to $100B"},"right":{"label":"Funding round, Feb 2026","value":30,"text":"$30B"},"note":"Then chief executive Jensen Huang, March 2026: $100B “probably not in the cards”"},trans="fade",
 cues={"right":"What did happen","note":"probably not"})
sc("s09","Chips","Quote","""Two weeks after the Nvidia announcement came a loop that runs the other way. On the sixth of October, OpenAI agreed to deploy six gigawatts of chips from AMD, Nvidia's rival. And AMD issued OpenAI a warrant: the right to acquire up to one hundred and sixty million AMD shares, unlocked in stages as the purchases grow. Here the supplier is not buying into the customer. The supplier is offering the customer part of itself.""",["amd"],
 "The warrant sentence.",{"quote":"AMD has issued OpenAI a warrant for up to 160 million shares of AMD common stock, structured to vest as specific milestones are achieved.","who":"AMD and OpenAI announcement, published by OpenAI","date":"6 October 2025","marks":["warrant","up to 160 million shares","milestones"]},trans="push-left",
 cues={"m0":"issued OpenAI a warrant","m1":"up to one hundred","m2":"unlocked in stages"})
flow("s10","Chips","""So AMD gets an order book, and OpenAI gets a possible stake in its supplier.""",["amd"],"Add AMD, shares flowing toward the customer.",["oa-amd","amd-oa"],["order book","possible stake"],"The loop can run backwards")

# ---- cloud
chapter("s11","2","Cloud","Where the computing is rented","Now the cloud companies, which rent out the computers.")
sc("s12","Cloud","Quote","""Microsoft is the oldest of these loops. When OpenAI restructured in October 2025, Microsoft's stake was valued at about one hundred and thirty five billion dollars, roughly twenty seven percent of the company. In the same announcement, OpenAI contracted to buy an additional two hundred and fifty billion dollars of Microsoft's Azure services.""",["msft"],
 "Stake and purchase in one announcement.",{"quote":"OpenAI has contracted to purchase an incremental $250B of Azure services.","who":"OpenAI on its partnership with Microsoft","date":"28 October 2025","marks":["contracted","$250B of Azure"],"side":"Microsoft stake: about $135B, roughly 27%"},trans="fade",
 cues={"side":"was valued","m0":"contracted to buy","m1":"two hundred and fifty"})
flow("s13","Cloud","""An investor, and one of the largest suppliers, in one company.""",["msft"],"Add Microsoft.",["ms-oa","oa-ms"],["An investor","suppliers"],"Microsoft and OpenAI")
sc("s14","Cloud","Quote","""Then Amazon. Alongside that February round, Amazon agreed to invest fifty billion dollars in OpenAI, starting with fifteen, with thirty five more to follow when certain conditions are met. And OpenAI expanded an existing thirty eight billion dollar agreement with Amazon Web Services by another one hundred billion dollars over eight years.""",["amzn"],
 "Conditions visible.",{"quote":"starting with an initial $15 billion investment and followed by another $35 billion in the coming months when certain conditions are met.","who":"OpenAI and Amazon announcement","date":"27 February 2026","marks":["$15 billion","$35 billion","conditions are met"],"side":"AWS agreement: $38B, expanded by $100B over 8 years"},trans="fade",
 cues={"m0":"fifteen","m1":"thirty five","m2":"conditions","side":"expanded"})
flow("s15","Cloud","""Fifty billion in. A much larger bill pointing back.""",["amzn"],"Add Amazon.",["az-oa","oa-az"],["Fifty billion","pointing back"],"Amazon and OpenAI")

# ---- anthropic
chapter("s16","3","The other lab","Anthropic","OpenAI is not alone.")
capture("s17","The other lab","d-anth","""Anthropic, the maker of Claude, announced its own version in November 2025. It committed to buy thirty billion dollars of Azure capacity. In the same announcement, Nvidia and Microsoft committed to invest up to ten billion and up to five billion dollars in Anthropic.""",["anth"],
 "Anthropic's own page, sentence highlighted.","thirty billion","18 November 2025","Anthropic announcement")
flow("s18","The other lab","""Two suppliers invest. The customer commits to buy.""",["anth"],"Anthropic joins the map.",["nv-an","ms-an","an-ms","an-nv"],["Two suppliers","Two suppliers","commits","commits"],"The same shape")
capture("s19","The other lab","d-aws","""In April 2026 it went further with Amazon. Anthropic committed more than one hundred billion dollars over ten years to Amazon's technologies. Amazon put in five billion dollars that day, with up to twenty billion more later, on top of eight billion it had already invested.""",["aws"],
 "The ten year commitment, highlighted.","one hundred billion","20 April 2026","Anthropic announcement")
flow("s20","The other lab","""Put it on the map, and both leading labs sit inside the same circle of suppliers.""",["aws"],"The complete map.",["az-an","an-az"],["Put it","same circle"],"The whole map")
flow("s21","The other lab","""Notice the three colours. Green is money invested. Amber is money committed to buy. Blue is shares offered to a customer. The same few names appear on both ends of the arrows.""",[],"Hold and read the map by colour.",[],[],"Green: invested. Amber: committed to buy. Blue: shares")

# ---- scale
chapter("s22","4","Scale","What is coming in, what is promised","How big is this, next to the money these labs actually earn?")
sc("s23","Scale","Bars","""Take only two of OpenAI's commitments: the extra Azure services, and the expanded Amazon agreement. Together that is three hundred and eighty eight billion dollars, spread over years. In March 2026 OpenAI said it was generating two billion dollars of revenue a month, which is about twenty four billion dollars a year.""",["msft","amzn","r122"],
 "Two commitments against one year of revenue, with the time difference stated.",{"title":"OpenAI: two commitments and one year of revenue","unit":"$B","bars":[["Azure, incremental",250,"amber"],["AWS, $38B + $100B",138,"amber"],["Revenue at $2B a month",24,"green"]],"note":"Commitments run over several years. Revenue is the company's March 2026 monthly figure, times 12."},trans="fade",
 cues={"b0":"extra Azure","b1":"expanded Amazon","b2":"two billion dollars of revenue"})
sc("s24","Scale","Bars","""Anthropic said in May 2026 that its revenue was running at more than forty seven billion dollars a year. Its commitments to Amazon and Microsoft named here come to more than one hundred and thirty billion, again spread over years, and they are not its only ones.""",["seriesh","aws","anth"],
 "The same comparison for Anthropic.",{"title":"Anthropic: two commitments and its revenue rate","unit":"$B","bars":[["AWS, over ten years",100,"amber"],["Azure",30,"amber"],["Run-rate revenue, May 2026",47,"green"]],"note":"More than $100B and more than $47B are the company's own figures."},trans="fade",
 cues={"b2":"running at","b0":"commitments","b1":"Microsoft named"})
sc("s25","Scale","Bars","""That gap is filled by investors. OpenAI reported one hundred and twenty two billion dollars of committed capital at a valuation of eight hundred and fifty two billion. Anthropic reported a sixty five billion dollar round at nine hundred and sixty five billion, including fifteen billion that the big cloud companies had already promised. So some of the money raised is the suppliers' own.""",["r122","seriesh"],
 "Rounds, with the part that came from suppliers marked.",{"title":"Two funding rounds","unit":"$B","bars":[["OpenAI, March 2026",122,"green"],["Anthropic, May 2026",65,"green"],["of which hyperscalers, promised earlier",15,"blue"]],"note":"Valuations: OpenAI $852B, Anthropic $965B (post-money, company announcements)."},trans="fade",
 cues={"b0":"OpenAI reported","b1":"Anthropic reported","b2":"already promised"})

# ---- nvidia's books
chapter("s26","5","On the books","Nvidia's own accounts","The clearest evidence is not in any announcement. It is in Nvidia's accounts.")
sc("s27","On the books","Bars","""At the end of January 2026, Nvidia held about thirty five billion dollars of shares and stakes in other companies, listed and unlisted. Nine months later, at the end of October, the figure was nearly one hundred and ten billion.""",["eq"],
 "Nine months of growth.",{"title":"Nvidia's equity securities","unit":"$B","bars":[["25 January 2026",35.1,"dim"],["25 October 2026",109.7,"green"]],"note":"Marketable plus non-marketable equity securities. Not all of these are customers."},trans="fade",
 cues={"b0":"thirty five","b1":"one hundred and ten"},sfx=[("sfx-low",0.6)])
sc("s28","On the books","Bars","""In those nine months it bought fifty eight billion dollars of such stakes. In the same period a year earlier, it bought five billion.""",["buy"],
 "Purchases, year on year.",{"title":"Nvidia's purchases of equity securities, first nine months","unit":"$B","bars":[["A year earlier",5,"dim"],["2026",58.1,"green"]],"note":"From the cash flow statement in Nvidia's third quarter results."},trans="push-left",cues={"b1":"fifty eight","b0":"five billion"})
sc("s29","On the books","Bars","""Those holdings also pay off on paper. Over the nine months Nvidia recorded twenty five billion dollars of gains on them. Its net profit for the period was one hundred and eighty three billion, on revenue of two hundred and ninety four billion. So the business of selling chips is still far larger than the gains on its investments. But the gains are no longer small.""",["gain"],
 "Keep proportion honest.",{"title":"Nvidia, nine months to 25 October 2026","unit":"$B","bars":[["Revenue",293.7,"dim"],["Net income",183.3,"amber"],["Gains on equity securities",25.5,"green"]],"note":"Gains are largely changes in value, not cash from selling."},trans="fade",
 cues={"b2":"gains","b1":"net profit","b0":"revenue"})

# ---- bubble
chapter("s30","6","Bubble or not","The argument","So is this a problem? That depends on who you ask.")
sc("s31","Bubble or not","Versus","""Critics point to Lucent, a telecom equipment maker of the dot com era that lent its customers the money to buy from it. The short seller Jim Chanos is among those who have drawn the comparison. Nvidia answered in November 2025, telling analysts that unlike Lucent, it does not rely on vendor financing to grow its revenue.""",["memo"],
 "Both positions, side by side, equal weight.",{"left":{"h":"The critics","lines":["Lucent lent customers money to buy from it","Jim Chanos: the comparison fits"]},"right":{"h":"Nvidia's answer","lines":["“unlike Lucent, NVIDIA does not rely on vendor financing arrangements to grow revenue”","Memo to analysts, November 2025"]}},trans="fade",
 cues={"left":"Critics","right":"Nvidia answered"})
capture("s32","Bubble or not","d-fin","""Then in August 2026 Nvidia announced a plan with six financial firms, Apollo, BlackRock, Blackstone, Brookfield, Goldman Sachs and KKR, to bring in more than five hundred billion dollars of outside money to finance computing. Outside money, judged by outside lenders, would loosen the loop. But what was announced were memorandums of understanding, not finished deals.""",["fin"],
 "Nvidia's release.","announced a plan","10 August 2026","NVIDIA press release")
sc("s33","Bubble or not","Steps","""Here is what the published record supports. These deals are real, and large. Some are commitments, some are only intentions, and some are conditional. A loop by itself is not fraud, and it does not show that demand is fake. What it does do is tie the sellers' fortunes to the buyers'. If the buyers' revenue grows fast enough to pay the bills, the loop looks like foresight. If it does not, the same names lose on both ends.""",[],
 "What is shown and what is not.",{"kicker":"WHAT THE RECORD SUPPORTS","steps":["The deals are real and large","Some are firm, some intended, some conditional","A loop is not proof of fake demand","It does tie sellers to buyers"],"risk":"It works if the buyers' revenue grows fast enough"},trans="fade",
 cues={"s0":"real, and large","s1":"Some are commitments","s2":"by itself","s3":"tie the sellers","risk":"fast enough"})
sc("s34","What to watch","Steps","""So watch three things. First, how much of an announced figure actually gets paid. The hundred billion became thirty. Second, revenue against commitments, because only revenue from outside the loop can close the gap. And third, who else is lending. The more money that comes from outside, the less the circle depends on itself.""",["never","thirty"],
 "Three checks the viewer can run.",{"kicker":"THREE THINGS TO WATCH","steps":["Announced against actually paid","Revenue against commitments","How much money comes from outside the loop"],"risk":""},trans="push-left",
 cues={"s0":"First","s1":"Second","s2":"third"})
sc("s35","What to watch","Close","""Which of these arrows would you most want to see the numbers behind?""",[],"The map, then the disclosure.",
 {"question":"Which arrow would you check first?","old":[E[k] for k in shown],"disclosure":"This film was researched and written with an AI made by Anthropic, one of the companies in it. Sources are listed in the description."},trans="fade")

M = "../../../platform/longform/v2/audio"
assets = [{"id": k, "type": "photo", "local": f"local/doc/{k}.png", "file": f"doc/{k}.png", "page_url": v["url"], "licence": "Screenshot of a public announcement, quoted for commentary",
           "author": v["url"].split("//")[1].split("/")[0], "credit": f"Screenshot: {v['url'].split('//')[1].split('/')[0]}, captured {ACC}"} for k, v in CAP.items()]
for i, fn, page, au, lic, title in [
    ("bed-a", "music/MUSIC_MYSTERY", "https://www.jamendo.com/track/2126284", "Daniel Bautista", "CC BY 3.0", '"The Mystery Of Haunted Avenue"'),
    ("bed-b", "music/MUSIC_DOC_PASSING", "https://commons.wikimedia.org/wiki/File:Kevin_MacLeod_-_On_the_Passing_of_Time.ogg", "Kevin MacLeod", "CC BY 3.0", '"On the Passing of Time"'),
    ("sfx-click", "sfx/SFX_MOUSE_CLICK", "", "", "", ""), ("sfx-low", "sfx/SFX_IMPACT", "https://freesound.org/people/AudioPapkin/sounds/430978", "AudioPapkin", "CC0 1.0", "impact")]:
    if i == "sfx-click":
        lib = json.load(open(os.path.join(H, "../../../config/longform-audio-library.json")))
        def find(x):
            if isinstance(x, dict):
                if x.get("slot") == "SFX_MOUSE_CLICK": return x
                x = list(x.values())
            if isinstance(x, list):
                for y in x:
                    r = find(y)
                    if r: return r
        e = find(lib); page, au, lic, title = e["source_page"], e["creator"], "CC " + e["license"].upper(), e["title"]
    assets.append({"id": i, "type": "audio", "local": f"{M}/{fn}.mp3", "file": f"audio/{fn.split('/')[1]}.mp3", "page_url": page, "licence": lic, "author": au, "credit": f"{title} by {au}, {lic}"})
for i, fn, fam in [("f-400","space-grotesk-latin-400-normal","Space Grotesk"),("f-500","space-grotesk-latin-500-normal","Space Grotesk"),("f-700","space-grotesk-latin-700-normal","Space Grotesk"),("f-mono","jetbrains-mono-latin-500-normal","JetBrains Mono")]:
    assets.append({"id": i, "type": "font", "local": f"local/fonts/{fn}.woff2", "file": f"fonts/{fn}.woff2", "page_url": "https://fontsource.org", "licence": "SIL OFL 1.1", "author": fam, "credit": fam})
json.dump(assets, open(f"{H}/assets.json", "w"), indent=1, ensure_ascii=False)

ep = {"channel": "ai-tested", "title": "Who Is Paying Whom? The Money Loop Behind the AI Boom",
 "description": "Chip makers and cloud companies are investing in the AI labs that buy from them. The deals, in the companies' own words, and what they do and do not prove.",
 "voice": {"engine": "kokoro", "voice": "am_michael", "speed": 0.97},
 "theme": {"bg": "#07090B", "panel": "#11161B", "ink": "#E8EEF2", "dim": "#7E8B96", "green": "#3DDC84", "amber": "#FFB020", "blue": "#4DA3FF", "red": "#FF5A52", "line": "#25303A",
           "fonts": [{"family": "AT", "asset": "f-400", "weight": "400"}, {"family": "AT", "asset": "f-500", "weight": "500"}, {"family": "AT", "asset": "f-700", "weight": "700"}, {"family": "ATMono", "asset": "f-mono", "weight": "500"}]},
 "music": {"cues": [{"asset": "bed-a", "from_scene": "s01", "gain_db": -24}, {"asset": "bed-b", "from_scene": "s11", "gain_db": -24}, {"asset": "bed-a", "from_scene": "s30", "gain_db": -24}]},
 "scenes": scenes}
json.dump(ep, open(f"{H}/episode.json", "w"), indent=1, ensure_ascii=False)
print(len(scenes), "scenes", sum(len(s["narration"].split()) for s in scenes), "words", len(CL), "claims")
