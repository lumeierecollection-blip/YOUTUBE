#!/usr/bin/env python3
"""Single source for sources.json, evidence.json and episode.json. Edit here, then run."""
import json, os
H = os.path.dirname(os.path.abspath(__file__))
ACC = "2027-01-02"
U = "https://encyclopedia.ushmm.org/content/en/article/"
W = "https://en.wikipedia.org/wiki/"
# basis: "page" = full text fetched and read; "search" = seen only as a search-result excerpt.
SRC = {
 "u-rise": (U+"the-nazi-rise-to-power", "Adolf Hitler and the Nazi Rise to Power, 1918-1933", "USHMM", "A", "search"),
 "u-power": (U+"hitler-comes-to-power", "Hitler Comes to Power", "USHMM", "A", "search"),
 "u-appoint": ("https://encyclopedia.ushmm.org/content/en/timeline-event/holocaust/1933-1938/hitler-appointed-chancellor", "Adolf Hitler is Appointed Chancellor", "USHMM", "A", "search"),
 "u-party": (U+"the-nazi-party-1", "The Nazi Party", "USHMM", "A", "search"),
 "u-platform": (U+"nazi-party-platform", "Nazi Party Platform", "USHMM", "A", "search"),
 "u-parties": (U+"law-against-the-founding-of-new-parties", "Law against the Founding of New Parties", "USHMM", "A", "search"),
 "u-dachau": (U+"dachau", "Dachau", "USHMM", "A", "search"),
 "u-1934": (U+"1934-key-dates", "1934: Key Dates", "USHMM", "A", "search"),
 "u-roehm": (U+"roehm-purge", "Roehm Purge", "USHMM", "A", "search"),
 "bt-enable": ("https://www.bundestag.de/resource/blob/189778/enabling_act.pdf", "Historical exhibition: the Enabling Act", "German Bundestag", "A", "search"),
 "w-putsch": (W+"Beer_Hall_Putsch_trial", "Beer Hall Putsch trial", "Wikipedia", "C", "search"),
 "t-putsch": ("https://www.theholocaustexplained.org/the-nazi-rise-to-power/the-early-years-of-the-nazi-party/the-beer-hall-putsch/", "The Munich Putsch", "The Holocaust Explained", "B", "search"),
 "w-v": (W+"World_War_I_reparations", "World War I reparations", "Wikipedia", "C", "search"),
 "w-e28": (W+"July_1932_German_federal_election", "July 1932 German federal election", "Wikipedia", "C", "search"),
 "w-e32n": (W+"November_1932_German_federal_election", "November 1932 German federal election", "Wikipedia", "C", "search"),
 "w-e33": (W+"March_1933_German_federal_election", "March 1933 German federal election", "Wikipedia", "C", "search"),
 "te-elect": ("https://www.theholocaustexplained.org/the-nazi-rise-to-power/the-nazi-rise-to-power/elections/", "Electoral success", "The Holocaust Explained", "B", "search"),
 "w-pres": (W+"1932_German_presidential_election", "1932 German presidential election", "Wikipedia", "C", "search"),
 "ox-unemp": ("https://ora.ox.ac.uk/objects/uuid:2630c4a8-575b-4869-a30e-771e832ac650/files/ma4266b6529f5ed607a232a0edfbaefc9", "Unemployment in Interwar Germany: An Analysis of the Labor Market, 1927-1936", "Oxford University Research Archive", "A", "search"),
 "w-art48": (W+"Article_48_of_the_Weimar_Constitution", "Article 48 of the Weimar Constitution", "Wikipedia", "C", "search"),
 "w-pruss": (W+"1932_Prussian_coup_d'%C3%A9tat", "1932 Prussian coup d'etat", "Wikipedia", "C", "search"),
 "w-potempa": (W+"Potempa_murder_of_1932", "Potempa murder of 1932", "Wikipedia", "C", "search"),
 "w-cabinet": (W+"Hitler_cabinet", "Hitler cabinet", "Wikipedia", "C", "page"),
 "w-decree": (W+"Reichstag_Fire_Decree", "Reichstag Fire Decree", "Wikipedia", "C", "page"),
 "ah-time": ("https://alphahistory.com/weimarrepublic/weimar-republic-timeline-1929-33/", "Weimar Republic timeline 1929-33", "Alpha History", "B", "search"),
 "hmd": ("https://hmd.org.uk/resource/2-may-1933-dissolution-of-german-trade-unions/", "2 May 1933: dissolution of German trade unions", "Holocaust Memorial Day Trust", "B", "search"),
 "turner": (W+"Hitler's_Thirty_Days_to_Power", "Hitler's Thirty Days to Power (H. A. Turner)", "Wikipedia", "C", "search"),
 "kolb": ("https://webdoc.sub.gwdg.de/ebook/serien/p/ghi-dc/op18.pdf", "Was Hitler's Seizure of Power Inevitable? (Eberhard Kolb)", "German Historical Institute", "A", "search"),
 "king": ("https://gking.harvard.edu/publication/ordinary-economic-voting-behavior-in-the-extraordinary-election-of-adolf-hitler/", "Ordinary Economic Voting Behavior in the Extraordinary Election of Adolf Hitler", "King et al., Journal of Economic History 68", "A", "search"),
}
SRC["ww1-myth"] = ("https://encyclopedia.1914-1918-online.net/?p=1089055", "Stab-in-the-back myth", "1914-1918-Online", "A", "search")
# claim id: (claim, sources, status)
CL = {
 "myth": ("The Weimar Republic emerged from the November 1918 revolution; the claim that the army was stabbed in the back at home is rejected by historians and was used against the republic.", ["ww1-myth"], "established"),
 "appoint": ("Hindenburg appointed Hitler chancellor on 30 January 1933; Hitler neither won an election to the office nor seized it in a coup.", ["u-appoint","u-power"], "established"),
 "v-rep": ("The reparations total was set at 132 billion gold marks in 1921, not in the 1919 treaty; the sum Germany was actually required to pay was 50 billion.", ["w-v"], "established"),
 "25pt": ("Hitler presented the 25-point party programme in Munich on 24 February 1920; it called for excluding Jews from citizenship.", ["u-platform","u-party"], "established"),
 "putsch": ("On 8-9 November 1923 Hitler and Ludendorff attempted a coup in Munich; it failed and the party was banned.", ["t-putsch"], "established"),
 "trial": ("Convicted of high treason in April 1924, Hitler was sentenced to five years and served about nine months at Landsberg, where he began Mein Kampf.", ["w-putsch","t-putsch","u-party"], "established"),
 "v28": ("May 1928 Reichstag election: Nazi share 2.6 percent, 12 seats.", ["te-elect"], "established"),
 "unemp": ("Unemployment rose from under 1.3 million in mid-1929 to over 6 million by early 1932; it was about 6 million again at the start of 1933.", ["ox-unemp"], "estimate"),
 "v30": ("September 1930 election: 18.3 percent, 107 seats.", ["te-elect"], "established"),
 "art48": ("President Hindenburg used Article 48 emergency decrees 109 times from 1930 to 1932.", ["w-art48"], "estimate"),
 "sittings": ("The Reichstag met 94 times in 1930 and 13 times in 1932.", ["w-art48"], "estimate"),
 "pres": ("April 1932 presidential run-off: Hindenburg 53 percent, Hitler 36.8 percent, Thaelmann about 10 percent.", ["w-pres"], "established"),
 "saban": ("The SA was banned in April 1932; the ban was lifted in June under Papen.", ["w-potempa"], "established"),
 "prussia": ("On 20 July 1932 Papen's government removed the elected Prussian government by emergency decree.", ["w-pruss"], "established"),
 "v32j": ("July 1932 election: 37.3 percent, 230 seats, the largest party but short of a majority.", ["w-e28","te-elect"], "established"),
 "potempa": ("In August 1932 SA men killed Konrad Pietrzuch, a Communist miner, at Potempa; Hitler publicly backed the killers, whose death sentences were commuted.", ["w-potempa"], "established"),
 "v32n": ("November 1932 election: the Nazi share fell about four points and the party lost 34 seats, to 196.", ["w-e32n"], "established"),
 "schl": ("Schleicher became chancellor on 3 December 1932 and resigned on 28 January 1933.", ["ah-time"], "established"),
 "deal": ("Papen, helped by Oskar von Hindenburg, persuaded the President to appoint Hitler.", ["w-cabinet"], "established"),
 "three": ("At first only three cabinet members were Nazis: Hitler, Goering and Frick. Conservatives expected to control him.", ["w-cabinet","u-party"], "established"),
 "turner": ("Henry Ashby Turner argues the appointment was contingent, decided by a few individuals in the final weeks, and not inevitable.", ["turner"], "disputed"),
 "structural": ("Historians dispute how far long-term weaknesses made the outcome likely; Eberhard Kolb argues it was by no means inevitable and that military emergency rule was a possible alternative.", ["kolb","turner"], "disputed"),
 "voters": ("King and co-authors find the depression split those it hurt; the unemployed turned mainly to the Communists, while working poor such as artisans, shopkeepers and small farmers leaned disproportionately to the Nazis.", ["king"], "disputed"),
 "feb4": ("A 4 February 1933 decree let authorities ban meetings and publications during the campaign.", ["w-decree"], "established"),
 "fire": ("The Reichstag burned on 27 February 1933; Marinus van der Lubbe set the fire, and the government falsely presented it as a Communist plot.", ["w-decree"], "established"),
 "decree": ("The 28 February 1933 decree suspended personal liberty, expression, press, assembly and privacy of post and telephone, and stayed in force until 1945.", ["w-decree"], "established"),
 "v33": ("March 1933 election: 43.9 percent, 288 of 647 seats.", ["w-e33"], "established"),
 "enable": ("On 23 March 1933 the Enabling Act passed 444 to 94; only the Social Democrats voted against; Communist deputies had been arrested or shut out.", ["bt-enable"], "established"),
 "dachau": ("The SS opened Dachau on 22 March 1933 to imprison political opponents.", ["u-dachau"], "established"),
 "unions": ("On 2 May 1933 the SA and SS occupied the free trade union offices and arrested leaders.", ["hmd"], "established"),
 "oneparty": ("A law of 14 July 1933 made the Nazi Party the only legal party.", ["u-parties"], "established"),
 "purge": ("From 30 June to 2 July 1934 Hitler had SA leaders and others killed; at least 85 deaths are confirmed.", ["u-roehm","u-1934"], "established"),
 "oath": ("Hindenburg died on 2 August 1934; the offices of president and chancellor were merged and soldiers swore a personal oath to Hitler.", ["u-1934"], "established"),
 "shoah": ("The Nazis and their collaborators murdered six million Jews by 1945, and also persecuted and murdered Roma, Soviet prisoners of war, Poles and others.", ["u-dachau","u-rise"], "established"),
}
S = []
# United States Holocaust Memorial Museum articles, full text read; each is attached only to claims it states.
USH = "https://encyclopedia.ushmm.org/content/en/article/"
def _ush(sid, slug, title, *starts):
    SRC[sid] = (USH + slug, title, "United States Holocaust Memorial Museum", "A", "page")
    for k, v in CL.items():
        if v[0].startswith(starts) and sid not in v[1]:
            v[1].append(sid)
_ush("h-power", "hitler-comes-to-power", "Hitler Comes to Power", "Hindenburg appointed", "Papen, helped", "July 1932 election", "November 1932 election", "On 20 July 1932", "The SA was banned")
_ush("h-fire", "reichstag-fire-decree", "Reichstag Fire Decree", "The Reichstag burned", "The 28 February")
_ush("h-act", "the-enabling-act", "The Enabling Act", "On 23 March 1933")
_ush("h-dachau", "dachau", "Dachau", "The SS opened Dachau")
_ush("h-purge", "roehm-purge", "Roehm Purge", "From 30 June")
_ush("h-platform", "nazi-party-platform", "Nazi Party Platform", "Hitler presented the 25-point")
_ush("h-putsch", "beer-hall-putsch-munich-putsch", "Beer Hall Putsch", "On 8-9 November")
_ush("h-numbers", "documenting-numbers-of-victims-of-the-holocaust-and-nazi-persecution", "Documenting Numbers of Victims", "The Nazis and their collaborators")

def sc(id, ch, comp, narration, claims, obj, props=None, assets=None, trans="cut", cues=None, cam=None):
    d = {"id": id, "chapter": ch, "component": comp, "narration": " ".join(narration.split()), "claims": claims, "visual_objective": obj,
         "props": props or {}, "assets": assets or [], "cues": cues or {}, "transition": {"type": trans},
         "sources": sorted({s for c in claims for s in CL[c][1]})}
    if cam: d["camera"] = cam
    S.append(d)
def move(purpose, *k):
    return {"purpose": purpose, "keyframes": [q if isinstance(q, dict) else dict(zip(("at","x","y","zoom"), q)) if not isinstance(q[0], str) else dict(zip(("cue","x","y","zoom"), q)) for q in k]}
PUSH = lambda why, z0=1.0, z1=1.12, x=960, y=540, x1=None, y1=None: move(why, (0, x, y, z0), (1, x1 or x, y1 or y, z1))

# ---------------------------------------------------------------- COLD OPEN
sc("s01","Cold open","Photo","""On the thirtieth of January, 1933, an old soldier who was now President of Germany appointed a new head of government.
He did not much like the man. He had refused him before.""",["appoint"],"Open on the two men, before either is named.",
 {"date":"30 January 1933","note":"Photographed at Potsdam, 21 March 1933"},["potsdam"],cam=PUSH("draw the eye from the ceremony to the two faces",1.0,1.18,960,540,1000,480))
sc("s02","Cold open","Statement","""Adolf Hitler did not storm the chancellery. He had not won a majority. He was handed the office, legally, by men who believed they could control him.
Within eighteen months he was a dictator.""",["appoint","oath"],"State the thesis as three plain facts.",
 {"lines":["No coup.","No majority.","Appointed."],"after":"Eighteen months later: dictator."},[],"dip",
 {"l1":"did not storm","l2":"not won a majority","l3":"handed the office","after":"Within eighteen months"})
sc("s03","Cold open","Title","""How does a democracy hand itself over? Not through one cause. Through conditions, and then through decisions, each made by someone who could have chosen otherwise.
This is the story of both.""",[],"Title card and central question.",{"title":"How Hitler Rose to Power","sub":"The conditions, the decisions and the institutions"},["potsdam"],"fade")

# ---------------------------------------------------------------- 1 DEFEAT
sc("s04","1. Defeat","Chapter","""Begin with defeat.""",[],"Chapter card.",{"n":"I","title":"Defeat","years":"1918 to 1923"},[],"dip")
sc("s05","1. Defeat","Statement","""In November 1918 the German Empire collapsed and a republic was proclaimed. Its founders inherited a lost war. Many Germans had been told that their army was winning,
and some came to believe a poisonous story: that soldiers had not been beaten at the front but betrayed at home. It was false. It was politically useful.""",["myth"],
 "The myth named and rejected in type.",{"kicker":"NOVEMBER 1918: THE EMPIRE COLLAPSES","pre":["A republic is proclaimed.","It inherits a lost war."],"lines":["“Betrayed","at home.”"],"after":"The stab-in-the-back story was false."},[],"fade",
 {"p1":"republic was proclaimed","p2":"inherited a lost war","l1":"poisonous story","l2":"betrayed at home","after":"It was false"})
sc("s06","1. Defeat","Desk","""The peace signed at Versailles in 1919 took territory, limited the army and made Germany liable for reparations. The treaty did not even name a total.
That came in 1921: 132 billion gold marks on paper, of which Germany was actually required to pay 50 billion. The headline number was the one people remembered.""",["v-rep"],
 "William Orpen's painting of the signing beside the two figures.",{"heading":"Reparations, London Schedule 1921","rows":[["Headline total","132 bn gold marks"],["Actually to be paid","50 bn gold marks"]],"source":"Wikipedia, World War I reparations"},["versailles"],"push-left",
 {"fig":"That came in"},move("travel from the signing to the sums it led to",(0,960,540,1.05),{"cue":"That came in","offset":-0.4,"x":960,"y":540,"zoom":1.07},{"cue":"That came in","offset":1.4,"x":1640,"y":500,"zoom":1.14},(1,1670,500,1.15)))
sc("s07","1. Defeat","Photo","""In Munich, a small nationalist party found a speaker. Adolf Hitler, born in Austria, had served in the German army in the war. In February 1920 he set out the party's programme in twenty five points.
It demanded that the treaty be torn up, and that Jews be excluded from citizenship. That hatred was not a later addition. It was there from the beginning.""",["25pt"],
 "Show the young agitator, with the programme's core named.",{"date":"August 1927","note":"Nazi party congress, Nuremberg","side":"Antisemitism was written into the 1920 programme"},["hitler_early"],"fade",cam=PUSH("close in as the programme is described",1.0,1.14))
sc("s08","1. Defeat","Photo","""Then came 1923. Money lost its value so quickly that savings built over a lifetime became worthless. In November, in the middle of that chaos,
Hitler and General Erich Ludendorff tried to seize power by force in Munich. The police opened fire. The coup failed, and the party was banned.""",["putsch"],
 "Inflation then the coup.",{"date":"1923","note":"Queue outside a Berlin food shop during the inflation"},["inflation"],"wipe",cam=move("scan across the crowd and stop",(0,760,540,1.22),(1,1180,540,1.22)))
sc("s09","1. Defeat","Desk","""It could have ended there. Instead the court gave him a platform. Convicted of high treason, Hitler received five years and served about nine months.
In prison he began a book, Mein Kampf. And he drew a lesson: the next attempt on the state would go through the ballot box, and hollow it out from inside.""",["trial"],
 "Putsch participants at Landsberg beside the sentence.",{"heading":"Munich, April 1924","rows":[["Charge","High treason"],["Sentence","5 years"],["Served","about 9 months"]],"source":"Wikipedia, Beer Hall Putsch trial; The Holocaust Explained"},["landsberg"],
 cues={"fig":"received five years"},cam=move("from the defendants to the sentence they received",(0,960,540,1.08),{"cue":"received five years","offset":-0.4,"x":960,"y":540,"zoom":1.07},{"cue":"received five years","offset":1.4,"x":1450,"y":540,"zoom":0.9},(1,1450,540,0.9)))

# ---------------------------------------------------------------- 2 CRISIS
sc("s10","2. Crisis","Chapter","""For several years, it looked as if the moment had passed.""",[],"Chapter card.",{"n":"II","title":"Crisis","years":"1924 to 1932"},[],"dip")
sc("s11","2. Crisis","Votes","""In the election of May 1928 the Nazis won 2.6 percent of the vote and 12 seats. A fringe.""",["v28"],
 "The party's weakness, as a bar.",{"upto":1},[],cues={"b0":"won"})
sc("s12","2. Crisis","Jobs","""Then the world economy broke. In mid 1929 fewer than 1.3 million Germans were registered as unemployed. By early 1932 the figure was over 6 million.
Behind each number was a household: rent unpaid, benefits cut, sons with no first job.""",["unemp"],
 "Two sourced counts, drawn to the same scale.",{"source":"Oxford University Research Archive, Unemployment in Interwar Germany"},[],"fade",{"a":"In mid","b":"By early"})
sc("s13","2. Crisis","Votes","""In September 1930 the Nazi vote leapt to 18.3 percent, and 12 seats became 107. The Communists grew too. The parties of the middle shrank.""",["v28","v30"],
 "The leap, against the same axis.",{"upto":2},[],cues={"b1":"leapt"})
sc("s14","2. Crisis","Photo","""Who voted for him? The old answer, a panicked lower middle class, is too simple. Research on the election returns finds that hardship pushed people in different directions.
The unemployed turned mainly to the Communists. Many of the struggling self employed, shopkeepers, artisans, small farmers, leaned to the Nazis. Historians still argue over the weight of each group.""",["voters"],
 "Election street, then the split finding.",{"date":"August 1930","note":"A Centre Party propaganda truck in the Berlin election campaign","side":"Who voted Nazi is still debated (King et al.)"},["campaign"],cam=PUSH("move into the street where votes were sought",1.0,1.15,960,540,1080,560))
sc("s15","2. Crisis","Ledger","""Meanwhile the republic was already changing shape. The constitution had an emergency clause, Article 48, that let the President rule by decree.
From 1930, with no stable majority in parliament, chancellors leaned on it again and again. One count gives 109 emergency decrees in three years.
The Reichstag sat 94 times in 1930 and 13 times in 1932. Before Hitler governed a single day, Germans had grown used to government without parliament.""",["art48","sittings"],
 "Decrees up, sittings down.",{"left":{"k":"Reichstag sittings","a":["1930",94],"b":["1932",13]},"right":{"k":"Article 48 decrees, 1930 to 1932","v":109},"source":"Wikipedia, Article 48 (secondary count)"},[],"push-left",
 {"a":"From 1930","b":"and 13","r":"One count"})
sc("s16","2. Crisis","Photo","""Chancellor Heinrich Brüning cut spending in the depth of the slump and governed by decree. He lasted until late May 1932, when the President dropped him.""",["art48"],
 "The decree chancellor.",{"date":"13 October 1931","note":"Chancellor Brüning's government at the opening of the Reichstag"},["bruning"],cam=PUSH("steady push on the chancellor"))

# ---------------------------------------------------------------- 3 STREETS
sc("s17","3. The machine","Chapter","""The Nazis built something their rivals struggled to match.""",[],"Chapter card.",{"n":"III","title":"The machine","years":"1932"},[],"dip")
sc("s18","3. The machine","Photo","""Under Joseph Goebbels, propaganda became a permanent campaign: posters, films, mass rallies, a leader presented as the one man above class and party.
In the presidential election of 1932 Hitler flew from city to city against Hindenburg himself. He lost the run off, with 36.8 percent to Hindenburg's 53. But millions had now seen him as a possible head of state.""",["pres"],
 "Propaganda campaign, labelled as propaganda.",{"date":"1932","note":"Goebbels addressing a rally, Berlin Lustgarten","big":"36.8% vs 53%","tag":"PROPAGANDA"},["rally"],"fade",cam=PUSH("pull back from the leader to the managed crowd",1.22,1.0))
sc("s19","3. The machine","Photo","""Propaganda had a partner: violence. The party's paramilitary, the SA, fought political opponents in the streets. The government banned it in April 1932.
In June, a new chancellor, Franz von Papen, lifted the ban, hoping to win Nazi tolerance.""",["saban"],
 "The paramilitaries.",{"date":"April 1932","note":"An SA column marching in Braunschweig","tag":"PARTY PARAMILITARY"},["sa"],cam=move("track along the column",(0,700,540,1.25),(1,1250,540,1.25)))
sc("s20","3. The machine","Desk","""In July, Papen used an emergency decree to remove the elected government of Prussia, by far the largest German state. A defender of democracy had been pushed aside by decree, and there was no effective resistance.""",["prussia"],
 "Papen beside the decree.",{"heading":"20 July 1932","rows":[["Removed","Elected government of Prussia"],["Method","Emergency decree, Article 48"],["Installed","Papen as Reich Commissioner"]],"source":"Wikipedia, 1932 Prussian coup d'état"},["papen"],"push-left",
 {"fig":"to remove"},move("from the chancellor to what he did",(0,960,540,1.05),{"cue":"to remove","offset":-0.4,"x":960,"y":540,"zoom":1.07},{"cue":"to remove","offset":1.4,"x":1640,"y":500,"zoom":1.14},(1,1670,500,1.15)))
sc("s21","3. The machine","Votes","""Eleven days later the Nazis took 37.3 percent and 230 seats. They were now by far the largest party. It was the best result they would win in a free national election. It was still not a majority.""",["v32j"],
 "The peak of the free vote.",{"upto":3,"line":True},[],cues={"b2":"took"})
sc("s22","3. The machine","Desk","""In August, SA men broke into a house in the village of Potempa and killed Konrad Pietrzuch, a Communist miner. A court sentenced them to death. Hitler publicly took the side of the killers.
The sentences were later commuted. Anyone who wanted to know what his movement meant by justice had been told.""",["potempa"],
 "The crime and the response.",{"heading":"Potempa, August 1932","rows":[["Victim","Konrad Pietrzuch, miner"],["Killers","SA men, sentenced to death"],["Hitler","Publicly backed them"],["Outcome","Sentences commuted"]],"source":"Wikipedia, Potempa murder of 1932"},["sa"],
 cues={"fig":"killed"},cam=move("from the uniformed men to the named victim",(0,960,540,1.1),{"cue":"killed","offset":-0.4,"x":960,"y":540,"zoom":1.07},{"cue":"killed","offset":1.4,"x":1640,"y":500,"zoom":1.14},(1,1670,500,1.15)))

# ---------------------------------------------------------------- 4 THE DEAL
sc("s23","4. The deal","Chapter","""Then the tide turned.""",[],"Chapter card.",{"n":"IV","title":"The deal","years":"November 1932 to January 1933"},[],"dip")
sc("s24","4. The deal","Votes","""In November 1932 the Nazi vote fell by about four points. The party lost 34 seats. It was short of money and short of patience, and some believed its wave had broken.""",["v32n"],
 "The fall, which makes what follows harder to excuse.",{"upto":4,"line":True},[],cues={"b3":"fell"})
sc("s25","4. The deal","Photo","""Hitler wanted the chancellorship or nothing. Hindenburg resisted. In December he gave the job to General Kurt von Schleicher, who could not assemble support and lasted eight weeks.""",["schl","appoint"],
 "Schleicher, briefly.",{"date":"December 1932","note":"Chancellor Kurt von Schleicher"},["schleicher"],cam=PUSH("slow push on a man whose time is short",1.0,1.14))
sc("s26","4. The deal","Network","""Now the man Schleicher had helped to displace saw a way back. Franz von Papen negotiated with Hitler in private. Helped by the President's son, Oskar,
he persuaded the old man that a Nazi chancellor could be boxed in by conservative ministers.""",["deal","three"],
 "Who persuaded whom.",{"nodes":{"hind":["Paul von Hindenburg","President (pictured March 1933)","potsdam","88% 30%"],"papen":["Franz von Papen","Former chancellor","papen"],"oskar":["Oskar von Hindenburg","The President's son",None],"hitler":["Adolf Hitler","Party leader (studio pose, 1927)","hitler_1932"]}},["potsdam","papen","hitler_1932"],"fade",
 {"papen":0.02,"hitler":"with Hitler","oskar":"Helped by","hind":"persuaded the old man"},
 move("move from the intermediaries to the man with the signature",(0,960,640,1.0),("persuaded the old man",960,540,1.0),(1,960,520,1.04)))
sc("s27","4. The deal","Cabinet","""Look at the arithmetic that reassured them. In the new cabinet only three members were Nazis: Hitler himself, Hermann Göring and Wilhelm Frick. Papen was Vice Chancellor.
The nationalist leader Alfred Hugenberg took the economic ministries. The conservatives believed they had hired a crowd and kept the controls.""",["three","deal"],
 "Twelve seats, three coloured.",{"seats":[["Hitler","Chancellor",1],["Papen","Vice Chancellor",0],["Göring","Without portfolio",1],["Frick","Interior",1],["Neurath","Foreign",0],["Hugenberg","Economy and agriculture",0],["Schwerin von Krosigk","Finance",0],["Gürtner","Justice",0],["Eltz-Rübenach","Post and transport",0],["Blomberg","Defence",0],["Seldte","Labour",0],["Gereke","Employment commissioner",0]],"source":"Wikipedia, Hitler cabinet"},[],"push-up",
 {"nazi":"only three","papen":"Papen was Vice","hugenberg":"Alfred Hugenberg"})
sc("s28","4. The deal","Debate","""Was this inevitable? Historians disagree about how much weight to put on deep causes. Some stress a weak democratic culture, the slump and the army's hostility to the republic.
Others, such as Henry Ashby Turner, argue that in January 1933 the outcome turned on a handful of people, and that it could have gone differently.
Both can be true. Conditions made it possible. People made it happen.""",["turner","structural"],
 "Two readings side by side, then the synthesis.",{"left":{"h":"Deep conditions","items":["Weak democratic roots","Economic collapse","Elites hostile to the republic"]},"right":{"h":"Contingent choices","items":["A few men around the President","Turner: Hitler could have been stopped","Kolb: military emergency rule was an alternative"]},"foot":"Conditions made it possible. People made it happen."},[],"fade",
 {"left":"Some stress","right":"Others","foot":"Both can be true"})

# ---------------------------------------------------------------- 5 DICTATORSHIP
sc("s29","5. Dictatorship","Chapter","""Dictatorship came quickly.""",[],"Chapter card.",{"n":"V","title":"Dictatorship","years":"1933 to 1934"},[],"dip")
sc("s29b","5. Dictatorship","Photo","""The conservatives expected to manage him for years. They were overtaken in weeks.""",["three"],
 "The new cabinet at the table.",{"date":"30 January 1933","note":"Hitler with members of his first cabinet"},["cabinet"],cam=PUSH("push toward the seated man the others thought they had contained",1.0,1.16,960,540,960,600))
sc("s30","5. Dictatorship","Photo","""On the night of his appointment, supporters marched by torchlight through Berlin. The images were meant to look like a nation rising. Four days later a decree allowed the authorities to ban meetings and newspapers in the middle of an election campaign.""",["appoint","feb4"],
 "The torch march, labelled as staged celebration.",{"date":"30 January 1933","note":"Torchlight procession in Berlin (archive caption)","tag":"ORGANISED BY THE MOVEMENT"},["torch"],cam=PUSH("ride into the light of the march",1.0,1.16))
sc("s31","5. Dictatorship","Photo","""On the twenty seventh of February, the Reichstag building burned. A young Dutch militant, Marinus van der Lubbe, had set it alight. What matters is what the government did with it.
It blamed the Communists and called the fire the start of an uprising.""",["fire"],
 "The burning building.",{"date":"February 1933","note":"The Reichstag after the fire set by Marinus van der Lubbe"},["fire"],"fade",cam=move("rise from the crowd to the dome",(0,960,700,1.3),(1,960,420,1.3)))
sc("s32","5. Dictatorship","Decree","""The next day the President signed a decree for the protection of people and state. It suspended personal liberty. Free expression. A free press. Freedom of assembly and association.
The privacy of letters and telephone calls. It was presented as temporary. It stayed in force until 1945. This single page is where the police state begins in law.""",["decree"],
 "The suspended rights struck out one by one.",{"title":"Decree of the Reich President for the Protection of People and State","date":"28 February 1933","rights":["Personal liberty","Freedom of expression","Freedom of the press","Freedom of assembly","Freedom of association","Privacy of post and telephone"]},[],"wipe",
 {"r0":"personal liberty","r1":"Free expression","r2":"free press","r3":"Freedom of assembly","r4":"association","r5":"privacy of letters","end":"stayed in force"},
 move("move down the page as each right falls",(0,960,500,1.0),("privacy of letters",960,520,1.05),(1,960,540,1.0)))
sc("s33","5. Dictatorship","Votes","""Even then, with opponents arrested and their press silenced, the election of the fifth of March did not give Hitler a majority. The Nazis took 43.9 percent.""",["v33","decree"],
 "Still not a majority.",{"upto":5,"line":True},[],cues={"b4":"took"})
sc("s34","5. Dictatorship","Photo","""So he asked parliament to surrender. The Enabling Act let the government make laws without it. The Communist deputies had been arrested or shut out. SA and SS men lined the chamber.
Otto Wels, leader of the Social Democrats, stood up and said no. The vote was 444 to 94. Only his party voted against.""",["enable"],
 "Wels, the refusal.",{"date":"March 1932","note":"Otto Wels a year earlier, at a pro-republic rally","big":"444 – 94","side":"23 March 1933: the Enabling Act vote"},["wels"],"fade",{"big":"The vote was"},cam=PUSH("stay on the man who said no",1.0,1.15))
sc("s35","5. Dictatorship","Timeline","""Then the rest fell, step by step. The SS had already opened a camp at Dachau for political prisoners. In May, the free trade unions were seized and their leaders arrested.
By July a law made the Nazi Party the only legal party in Germany.""",["dachau","unions","oneparty"],
 "The chronology assembles.",{"events":[["30 Jan 1933","Hitler appointed chancellor","e0"],["28 Feb 1933","Civil liberties suspended","e0"],["22 Mar 1933","Dachau camp opens","e1"],["23 Mar 1933","Enabling Act passed","e1"],["2 May 1933","Trade unions seized","e2"],["14 Jul 1933","One-party state","e3"]]},[],"push-left",
 {"e0":0,"e1":"Dachau","e2":"In May","e3":"By July"},move("track forward through 1933",(0,700,540,1.0),(1,3000,540,1.0)))
sc("s36","5. Dictatorship","Statement","""One rival power remained: the leaders of his own SA, who worried the army. At the end of June 1934 Hitler had them killed, along with conservative critics. At least 85 deaths are confirmed. A law then declared the killings legal.""",["purge"],
 "The purge, in type.",{"lines":["30 June","to 2 July 1934"],"after":"At least 85 killed. Then declared legal."},[],"dip",{"l1":"At the end","l2":"had them killed","after":"At least"})
sc("s37","5. Dictatorship","Photo","""On the second of August, Hindenburg died. The offices of president and chancellor were merged. Soldiers swore an oath, not to the constitution, and not to the country's laws, but to Adolf Hitler in person.""",["oath"],
 "The oath.",{"date":"August 1934","note":"Reichswehr soldiers swearing the oath to Hitler"},["oath"],"fade",cam=PUSH("pull back to the ranks",1.25,1.0))

# ---------------------------------------------------------------- CONSEQUENCE
sc("s38","What it led to","Still","""What followed was persecution, war across Europe, and genocide. By 1945 the Nazis and their collaborators had murdered six million Jewish men, women and children.
They murdered Roma, Soviet prisoners of war, Poles, disabled people and many others.""",["shoah"],
 "Black. Type only. No music swell.",{"lines":["6,000,000","Jewish men, women and children murdered"],"also":"Also murdered: Roma, Soviet prisoners of war, Poles, disabled people and many others."},[],"dip",{"also":"They murdered Roma"})
sc("s39","What it led to","Ledger2","""So how did it happen? A lost war and a story about betrayal. Economic ruin. Parties that could not govern together. Emergency rule that became normal.
Violence that courts and ministers tolerated. Conservatives who thought they were the clever ones. And at the decisive moments, a signature, a vote, a silence.""",[],
 "The whole mechanism, assembled from the film.",{"items":[["Defeat","and a myth of betrayal","a"],["Slump","and mass unemployment","b"],["Deadlock","no working majority","c"],["Decree rule","made normal","d"],["Violence","tolerated","e"],["Elites","who thought they could steer him","f"]]},[],"fade",
 {"a":"lost war","b":"Economic ruin","c":"Parties that","d":"Emergency rule","e":"Violence that","f":"Conservatives who"})
sc("s40","What it led to","Close","""No single one of these was enough. Each was a place where it might have gone another way. Democracies are rarely overthrown by one blow. They are handed over, a decision at a time, by people who are sure they can take them back.
Which of those decisions do you think mattered most?""",[],"End on the question.",{"q":"Which decision mattered most?"},["potsdam"],"fade",cam=PUSH("return to the opening photograph and withdraw",1.18,1.0))

ep = {"channel":"hidden-past","title":"How Hitler Rose to Power: The Decisions That Let a Democracy Fall",
 "description":"How Adolf Hitler came to power: defeat, depression, emergency rule, violence and the conservative politicians who thought they could control him. A documentary history.",
 "voice":{"engine":"kokoro","voice":"bm_george","speed":0.94},
 "theme":{"bg":"#14110E","paper":"#E9DFC8","ink":"#1D1813","cream":"#F2EADA","dim":"#A79C86","red":"#9E2B25","blue":"#3D5A73",
          "fonts":[{"family":"HPSerif","asset":"font-serif","weight":"500"},{"family":"HPSerif","asset":"font-serif-b","weight":"700"},{"family":"HPSans","asset":"font-sans","weight":"400"}]},
 "music":{"cues":[{"asset":"bed-a","from_scene":"s01","gain_db":-19},{"asset":"bed-b","from_scene":"s17","gain_db":-19},{"asset":"bed-c","from_scene":"s29","gain_db":-20},{"asset":"bed-d","from_scene":"s38","gain_db":-22}]},
 "scenes": S}
for s in S:
    if s["component"] == "Chapter": s["tail"] = 1.0; s["sfx"] = [{"asset": "sfx-boom", "at": 0.05, "gain_db": -14}]
    if s["component"] in ("Desk", "Decree", "Cabinet", "Ledger"): s["sfx"] = [{"asset": "sfx-paper", "at": 0.02, "gain_db": -18}]
    if s["id"] == "s38": s["lead"], s["tail"] = 1.0, 2.0
    if s["id"] == "s40": s["tail"] = 5.0
json.dump([{"id":k,"url":v[0],"title":v[1],"publisher":v[2],"tier":v[3],"basis":v[4],"accessed":ACC,"supports":[c for c,x in CL.items() if k in x[1]]} for k,v in SRC.items()], open(f"{H}/sources.json","w"), indent=1)
json.dump([{"claim_id":k,"claim":v[0],"source_ids":v[1],"quote":"","status":v[2]} for k,v in CL.items()], open(f"{H}/evidence.json","w"), indent=1)
json.dump(ep, open(f"{H}/episode.json","w"), indent=1, ensure_ascii=False)
print(len(S), "scenes", sum(len(s["narration"].split()) for s in S), "words", len(CL), "claims")
