/**
 * Dopamine Loop hook remakes (Dec 2026). Each story is one of the seven public Shorts on @dopamineloop1, rewritten so the first sentence is the
 * most surprising thing the study found instead of a "why do you...?" question. Every research sentence cites claims whose excerpt is copied
 * from the PubMed abstract; render-story.mjs fetches each abstract on the run and refuses to render if any excerpt or on-screen quote is not in it.
 * Sentences marked allow_no_claim are editorial (validation or our own reading of the finding) and say so in `editorial`; they state no finding.
 * Written by hand from the fetched abstracts and NOT reviewed by the script engine's independent critic. Never diagnoses the viewer.
 */
const pubmed = (pmid) => `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=${pmid}&retmode=text&rettype=abstract`;
const mk = (src) => (claim_id, claim, excerpt, editorial_status, context) => ({ claim_id, claim, source_id: src.source_id, source_url: src.url, published: src.published, excerpt, confidence: "medium", context, contradictory_evidence: [], editorial_status });
const help = "If you are struggling, please talk to someone you trust or a qualified professional.";

// ---------- 1. quiet room (was "Why do you feel panic in a quiet room?", 1.7K views, the channel's best) ----------
const WILSON = { source_id: "wilson2014", pmid: "24994650", url: pubmed("24994650"), published: "2014-07-04", doi: "10.1126/science.1250830", title: "Just think: the challenges of the disengaged mind", journal: "Science", licence: "abstract only, facts only" };
const w = mk(WILSON);
const quietRoom = {
  key: "quiet-room", original: { title: "Why do you feel panic in a quiet room?", url: "https://www.youtube.com/shorts/giCxit4PuPg", views: "1.7K" },
  sources: [WILSON],
  claims: [
    w("W1", "Across 11 studies, participants typically did not enjoy spending 6 to 15 minutes alone in a room with nothing to do but think.", "In 11 studies, we found that participants typically did not enjoy spending 6 to 15 minutes in a room by themselves with nothing to do but think", "established_fact", "Lab sessions of 6 to 15 minutes; about enjoyment, not panic or anxiety."),
    w("W2", "They enjoyed doing mundane external activities much more.", "they enjoyed doing mundane external activities much more", "established_fact", "'Mundane' is rendered as 'ordinary' in the script."),
    w("W3", "Many preferred to give themselves electric shocks instead of being left alone with their thoughts.", "many preferred to administer electric shocks to themselves instead of being left alone with their thoughts", "established_fact", "'Many', not most or all."),
    w("W4", "Most people seem to prefer doing something rather than nothing, even something negative.", "Most people seem to prefer to be doing something rather than nothing, even if that something is negative.", "interpretation", "The authors' summary; 'seem' kept."),
  ],
  sentences: [
    { text: "In one study, many people chose electric shocks over sitting alone with their thoughts.", scene: 0, claim_ids: ["W3"] },
    { text: "The task was six to fifteen minutes in a room, with nothing to do but think.", scene: 1, claim_ids: ["W1"] },
    { text: "Most didn't enjoy it, and liked ordinary tasks much more.", scene: 2, claim_ids: ["W1", "W2"] },
    { text: "The researchers say most people seem to prefer doing something to nothing, even something negative.", scene: 3, claim_ids: ["W4"] },
    { text: "So if a quiet room feels loud, you're far from alone.", scene: 4, claim_ids: [], allow_no_claim: true, editorial: "validation, not a research claim" },
  ],
  scenes: [
    { kind: "hook", objective: "A figure sits at a small table with a glowing red shock button and slowly reaches toward it", treatment: "cover word SHOCK on a black band", background: "dark soft-lit room", p: { word: "Shock", kicker: "or 15 quiet minutes?", prop: "button", mood: "wide" } },
    { kind: "alone-clock", objective: "The figure sits alone; a wall clock sweeps and the scribble inside the head grows", treatment: "clock and thought tangle", background: "dark soft-lit room", p: { big: "6–15 MIN", tag: "NOTHING TO DO BUT THINK" } },
    { kind: "choice", objective: "Two cards, JUST THINK and ORDINARY TASK; the figure walks to the task", treatment: "choice cards", background: "dark soft-lit room", p: { a: "Just think", aSub: "ALONE, NOTHING ELSE", b: "Ordinary task", bSub: "ENJOYED MUCH MORE", pick: 1 } },
    { kind: "study", objective: "The study card with the authors' summary highlighted", treatment: "paper document card", background: "dark soft-lit room", p: { journal: "Science · 4 Jul 2014 · PMID 24994650", title: "Just think: the challenges of the disengaged mind", quote: "Most people seem to prefer to be doing something rather than nothing, even if that something is negative.", hl: ["even if that something is negative"], cite: "Wilson TD, Reinhard DA, Westgate EC, Gilbert DT et al. · Science 345(6192):75-7" } },
    { kind: "settle", objective: "The room warms and the figure settles, the tangle loosening", treatment: "warm close", background: "dark room warming", p: { line: "You're far from alone." } },
  ],
  metadata: {
    title: "People Chose Electric Shocks Over 15 Minutes Alone With Their Thoughts",
    description: "In a set of 11 studies published in Science in 2014, most people did not enjoy spending 6 to 15 minutes alone in a room with nothing to do but think, they enjoyed ordinary activities much more, and many chose to give themselves electric shocks rather than be left alone with their thoughts. The study measured enjoyment, not panic or anxiety, and this video does not diagnose anyone.\n\n#Shorts #Psychology #Overthinking #Mind #DopamineLoop\n\nSource: Wilson, Reinhard, Westgate, Gilbert et al., Science, 2014, doi:10.1126/science.1250830 (PubMed 24994650).\n\n" + help,
    tags: ["alone with your thoughts", "quiet room", "psychology", "overthinking", "electric shock study", "boredom", "mind"],
  },
};

// ---------- 2. alternate versions (was "why do you imagine alternate versions of yourself", 967 views) ----------
const MEDVEC = { source_id: "medvec1995", pmid: "7473022", url: pubmed("7473022"), published: "1995-10-01", doi: "10.1037//0022-3514.69.4.603", title: "When less is more: counterfactual thinking and satisfaction among Olympic medalists", journal: "J Pers Soc Psychol", licence: "abstract only, facts only" };
const m = mk(MEDVEC);
const versions = {
  key: "alternate-versions", original: { title: "why do you imagine alternate versions of yourself", url: "https://www.youtube.com/shorts/zrVnxqqTurg", views: "967" },
  sources: [MEDVEC],
  claims: [
    m("M1", "People's emotional responses to events are influenced by their thoughts about what might have been.", "people's emotional responses to events are influenced by their thoughts about \"what might have been.\"", "established_fact", "Prior research the authors summarise."),
    m("M2", "At the 1992 Summer Olympics, bronze medalists tended to be happier than silver medalists.", "an analysis of the emotional reactions of bronze and silver medalists at the 1992 Summer Olympics--both at the conclusion of their events and on the medal stand--indicates that bronze medalists tend to be happier than silver medalists", "correlation", "'Tend to', not always."),
    m("M3", "The most compelling alternative for silver is winning gold; for bronze it is finishing without a medal.", "the most compelling counterfactual alternative for the silver medalist is winning the gold, whereas for the bronze medalist it is finishing without a medal", "interpretation", "The authors' explanation."),
  ],
  sentences: [
    { text: "At the 1992 Olympics, bronze medalists tended to look happier than silver medalists.", scene: 0, claim_ids: ["M2"] },
    { text: "For silver, the version that kept playing was the gold they almost won.", scene: 1, claim_ids: ["M3"] },
    { text: "For bronze, it was the version where they went home with nothing.", scene: 2, claim_ids: ["M3"] },
    { text: "Researchers call these what might have been thoughts, and they shape how a result feels.", scene: 3, claim_ids: ["M1"] },
    { text: "The other version of you that you keep picturing can change how your real life feels.", scene: 4, claim_ids: [], allow_no_claim: true, editorial: "our reading of the finding applied to the viewer; not a research claim" },
  ],
  scenes: [
    { kind: "hook", objective: "A figure stands by a podium with a silver medal glowing", treatment: "cover word SILVER", background: "dark soft-lit room", p: { word: "Silver", kicker: "felt worse than bronze", prop: "podium", mood: "sad", thought: 0.5 } },
    { kind: "podium", objective: "Three-step podium; the silver figure droops and pictures the gold", treatment: "podium with thought bubble of gold", background: "dark soft-lit room", p: { focus: "silver", tag: "SILVER PICTURES THE GOLD" } },
    { kind: "podium", objective: "The bronze figure lifts its arms, picturing going home with nothing", treatment: "podium with empty-medal thought bubble", background: "dark soft-lit room", p: { focus: "bronze", tag: "BRONZE PICTURES NO MEDAL" } },
    { kind: "study", objective: "The study card with 'what might have been' highlighted", treatment: "paper document card", background: "dark soft-lit room", p: { journal: "J Pers Soc Psychol · Oct 1995 · PMID 7473022", title: "When less is more: counterfactual thinking and satisfaction among Olympic medalists", quote: "Research on counterfactual thinking has shown that people's emotional responses to events are influenced by their thoughts about \"what might have been.\"", hl: ["\"what might have been.\""], cite: "Medvec VH, Madey SF, Gilovich T · 69(4):603-10" } },
    { kind: "versions", objective: "The figure stands between two faint versions of itself, one golden, one empty; the room warms", treatment: "ghost versions", background: "dark room warming", p: { left: "WHICH VERSION ARE YOU PICTURING?" } },
  ],
  metadata: {
    title: "Why Bronze Medalists Look Happier Than Silver Medalists",
    description: "A 1995 study of the 1992 Summer Olympics found that bronze medalists tended to look happier than silver medalists. The authors' explanation: silver medalists compare themselves with the gold they just missed, while bronze medalists compare themselves with finishing without a medal. Psychologists call these 'what might have been' thoughts.\n\n#Shorts #Psychology #Mindset #Happiness #DopamineLoop\n\nSource: Medvec, Madey & Gilovich, Journal of Personality and Social Psychology, 1995, doi:10.1037/0022-3514.69.4.603 (PubMed 7473022).",
    tags: ["counterfactual thinking", "olympics", "bronze vs silver", "psychology", "happiness", "comparison", "what might have been"],
  },
};

// ---------- 3. uncertainty and attraction (was "why are you attracted to toxic people", 1.3K views) ----------
const WHIT = { source_id: "whitchurch2011", pmid: "21169522", url: pubmed("21169522"), published: "2011-02-01", doi: "10.1177/0956797610393745", title: "\"He loves me, he loves me not . . . \": uncertainty can increase romantic attraction", journal: "Psychol Sci", licence: "abstract only, facts only" };
const t = mk(WHIT);
const unsure = {
  key: "uncertain-attraction", original: { title: "why are you attracted to toxic people", url: "https://www.youtube.com/shorts/h3J_3fhQ_Qc", views: "1.3K" },
  sources: [WHIT],
  claims: [
    t("T1", "College women viewed the Facebook profiles of male students who had previously seen their profiles.", "College women viewed the Facebook profiles of four male students who had previously seen their profiles.", "established_fact", "Study design."),
    t("T2", "Participants were more attracted to men who liked them a lot than to men who liked them an average amount.", "Participants were more attracted to men who liked them a lot than to men who liked them an average amount.", "established_fact", "Reciprocity result."),
    t("T3", "Participants in the uncertain condition were most attracted to the men, even more than those told the men liked them a lot.", "Participants in the uncertain condition were most attracted to the men-even more attracted than were participants who were told that the men liked them a lot.", "established_fact", "Uncertain = told the men liked them either a lot or an average amount."),
    t("T4", "Uncertain participants thought about the men the most, and this increased their attraction.", "Uncertain participants reported thinking about the men the most, and this increased their attraction toward the men.", "correlation", "Self-reported thinking."),
    t("T5", "Uncertainty can increase romantic attraction.", "uncertainty can increase romantic attraction", "established_fact", "The paper's title claim; 'can', not always. Says nothing about toxic relationships."),
  ],
  sentences: [
    { text: "Not knowing whether someone likes you can make you like them more.", scene: 0, claim_ids: ["T5", "T3"] },
    { text: "In one study, college women viewed the profiles of men who had already seen theirs.", scene: 1, claim_ids: ["T1"] },
    { text: "Men who liked them a lot beat men who liked them an average amount.", scene: 2, claim_ids: ["T2"] },
    { text: "But the women who weren't told which it was were the most attracted of all.", scene: 2, claim_ids: ["T3"] },
    { text: "They thought about those men the most, and that thinking pulled them in.", scene: 3, claim_ids: ["T4"] },
  ],
  scenes: [
    { kind: "hook", objective: "A figure watches a glowing heart, wide-eyed", treatment: "cover word UNSURE", background: "dark soft-lit room", p: { word: "Unsure", kicker: "is what pulls you in", prop: "heart", mood: "wide", thought: 0.6 } },
    { kind: "study", objective: "The study card with the design highlighted", treatment: "paper document card", background: "dark soft-lit room", p: { journal: "Psychological Science · Feb 2011 · PMID 21169522", title: "\"He loves me, he loves me not . . . \": uncertainty can increase romantic attraction", quote: "College women viewed the Facebook profiles of four male students who had previously seen their profiles.", hl: ["previously seen their profiles"], cite: "Whitchurch ER, Wilson TD, Gilbert DT · 22(2):172-5" } },
    { kind: "ranking", objective: "Three cards slide into the order of attraction the study reports, uncertain on top", treatment: "ranking cards, no scores", background: "dark soft-lit room", p: { head: "MOST ATTRACTED TO, IN ORDER", items: ["Might like you a lot. Or not.", "Likes you a lot", "Likes you an average amount"], foot: "ORDER FROM THE STUDY · NO SCORES SHOWN", step: 0.3 } },
    { kind: "unsure", objective: "The figure watches another who might or might not wave; a question mark pulses and the scribble grows", treatment: "question mark", background: "dark soft-lit room", p: { tag: "THE QUESTION KEEPS YOU THINKING" } },
  ],
  metadata: {
    title: "Not Knowing If They Like You Can Make You Like Them More",
    description: "In a 2011 study, college women saw the profiles of men who had seen theirs. Men who liked them a lot beat men who liked them an average amount, but women who weren't told which it was were the most attracted of all. They reported thinking about those men the most, and that thinking raised their attraction. One study of profile ratings; it says nothing about any one relationship.\n\n#Shorts #Psychology #Relationships #Dating #DopamineLoop\n\nSource: Whitchurch, Wilson & Gilbert, Psychological Science, 2011, doi:10.1177/0956797610393745 (PubMed 21169522).",
    tags: ["uncertainty attraction", "mixed signals", "relationships", "psychology", "dating", "situationship", "why you like them"],
  },
};

// ---------- 4. surprise and the fade (was "why do you lose feelings fast?", 1.5K views) ----------
const SCHULTZ = { source_id: "schultz1997", pmid: "9054347", url: pubmed("9054347"), published: "1997-03-14", doi: "10.1126/science.275.5306.1593", title: "A neural substrate of prediction and reward", journal: "Science", licence: "abstract only, facts only" };
const s = mk(SCHULTZ);
const fade = {
  key: "feelings-fade", original: { title: "why do you lose feelings fast?", url: "https://www.youtube.com/shorts/9EJR1ardTkc", views: "1.5K" },
  sources: [SCHULTZ],
  claims: [
    s("S1", "Behavioral experiments suggest learning is driven by changes in expectations about future rewards and punishments.", "Behavioral experiments suggest that learning is driven by changes in the expectations about future salient events such as rewards and punishments.", "hypothesis", "'Suggest' kept."),
    s("S2", "Dopamine neurons in the primate brain have a fluctuating output that apparently signals changes or errors in predictions of future rewarding events.", "identifying dopaminergic neurons in the primate whose fluctuating output apparently signals changes or errors in the predictions of future salient and rewarding events", "interpretation", "Primate neurons; 'apparently' kept. The study is not about romance; linking it to fading feelings is our reading, marked editorial in the script."),
  ],
  sentences: [
    { text: "The rush at the start of something new may be your brain reacting to what it can't predict yet.", scene: 0, claim_ids: ["S2"] },
    { text: "Scientists found dopamine cells whose signal seems to track errors in predicting rewards.", scene: 1, claim_ids: ["S2"] },
    { text: "And experiments suggest we learn from changes in what we expect.", scene: 2, claim_ids: ["S1"] },
    { text: "So once someone becomes predictable, there may be less surprise left for that signal.", scene: 2, claim_ids: [], allow_no_claim: true, editorial: "our reading of the finding, not a research claim; hedged with 'may'" },
    { text: "A fading rush doesn't automatically mean the feeling was never real.", scene: 3, claim_ids: [], allow_no_claim: true, editorial: "validation, not a research claim" },
  ],
  scenes: [
    { kind: "hook", objective: "A happy figure beside a big pulsing heart", treatment: "cover word SURPRISE", background: "dark soft-lit room", p: { word: "Surprise", kicker: "not love, at first", prop: "heart", mood: "happy", thought: 0.3, tint: 0.2 } },
    { kind: "study", objective: "The study card with the prediction-error phrase highlighted", treatment: "paper document card", background: "dark soft-lit room", p: { journal: "Science · 14 Mar 1997 · PMID 9054347", title: "A neural substrate of prediction and reward", quote: "…dopaminergic neurons in the primate whose fluctuating output apparently signals changes or errors in the predictions of future salient and rewarding events.", hl: ["signals changes or errors in the predictions"], cite: "Schultz W, Dayan P, Montague PR · 275(5306):1593-9" } },
    { kind: "signal", objective: "A schematic: the same good thing repeated, the surprise bar shrinking each time", treatment: "schematic bars, labelled not data", background: "dark soft-lit room", p: { head: "THE SAME GOOD THING, AGAIN AND AGAIN", foot: "SCHEMATIC OF THE IDEA · NOT DATA" } },
    { kind: "settle", objective: "The figure settles, heart steady, room warm", treatment: "warm close", background: "dark room warming", p: { line: "Predictable isn't the same as over." } },
  ],
  metadata: {
    title: "Why the Rush Fades: Your Brain Tracks Surprise",
    description: "A 1997 Science review describes dopamine neurons in the primate brain whose signal apparently tracks changes or errors in the prediction of rewards, and experiments suggesting that learning is driven by changes in what we expect. Linking this to fading feelings in a relationship is our own reading, not something the study tested.\n\n#Shorts #Psychology #Dopamine #Relationships #DopamineLoop\n\nSource: Schultz, Dayan & Montague, Science, 1997, doi:10.1126/science.275.5306.1593 (PubMed 9054347).",
    tags: ["dopamine", "prediction error", "losing feelings", "psychology", "neuroscience", "relationships", "talking stage"],
  },
};

// ---------- 5. rumination (was "why do you stay in sadness?", 1.5K views) ----------
const NH91 = { source_id: "nolenhoeksema1991", pmid: "1757671", url: pubmed("1757671"), published: "1991-11-01", doi: "10.1037//0021-843x.100.4.569", title: "Responses to depression and their effects on the duration of depressive episodes", journal: "J Abnorm Psychol", licence: "abstract only, facts only" };
const NH08 = { source_id: "nolenhoeksema2008", pmid: "26158958", url: pubmed("26158958"), published: "2008-09-01", doi: "10.1111/j.1745-6924.2008.00088.x", title: "Rethinking Rumination", journal: "Perspect Psychol Sci", licence: "abstract only, facts only" };
const n1 = mk(NH91), n2 = mk(NH08);
const replay = {
  key: "replay-sadness", original: { title: "why do you stay in sadness?", url: "https://www.youtube.com/shorts/o6qlc1SsIoY", views: "1.5K" },
  sources: [NH91, NH08],
  claims: [
    n1("N1", "Ruminative responses prolong depression by letting the mood bias thinking and interfere with problem-solving.", "Ruminative responses prolong depression because they allow the depressed mood to negatively bias thinking and interfere with instrumental behavior and problem-solving.", "hypothesis", "The response styles theory, proposed in this paper and supported by the lab and field studies it cites."),
    n1("N2", "Rumination means focusing on symptoms and their possible causes and consequences.", "focusing on their symptoms and the possible causes and consequences of their symptoms", "established_fact", "Definition."),
    n2("N3", "Well-supported evidence shows rumination exacerbates depression and impairs problem solving.", "evidence that rumination exacerbates depression, enhances negative thinking, impairs problem solving", "established_fact", "From a 2008 review."),
    n2("N4", "Dozens of experimental studies show positive distractions relieve depressed mood.", "dozens of experimental studies show positive distractions relieve depressed mood", "established_fact", "Experiments; correlational studies were less consistent, which the description notes."),
  ],
  sentences: [
    { text: "Replaying why you feel low may be the thing that keeps you there.", scene: 0, claim_ids: ["N1"] },
    { text: "Psychologists call it rumination: going over your feelings, their causes and what they might mean.", scene: 1, claim_ids: ["N2"] },
    { text: "A major review says it can deepen depression and get in the way of solving problems.", scene: 2, claim_ids: ["N3"] },
    { text: "And dozens of experiments show positive distractions can lift a low mood.", scene: 3, claim_ids: ["N4"] },
    { text: "Stepping away from the thought isn't ignoring it, it's giving yourself room.", scene: 4, claim_ids: [], allow_no_claim: true, editorial: "validation, not a research claim" },
  ],
  scenes: [
    { kind: "hook", objective: "A sad figure alone, the scribble inside the head thick", treatment: "cover word REPLAY", background: "dark soft-lit room", p: { word: "Replay", kicker: "why sadness stays", mood: "sad", thought: 1, heart: "broken" } },
    { kind: "loop-thought", objective: "A red looping arrow circles the head; the thought will not let go", treatment: "rumination loop", background: "dark soft-lit room", p: { tag: "RUMINATION" } },
    { kind: "study", objective: "The review card with its findings highlighted", treatment: "paper document card", background: "dark soft-lit room", p: { journal: "Perspect Psychol Sci · Sep 2008 · PMID 26158958", title: "Rethinking Rumination", quote: "…evidence that rumination exacerbates depression, enhances negative thinking, impairs problem solving, interferes with instrumental behavior, and erodes social support.", hl: ["exacerbates depression", "impairs problem solving"], cite: "Nolen-Hoeksema S, Wisco BE, Lyubomirsky S · 3(5):400-24", size: 40 } },
    { kind: "loop-thought", objective: "The loop loosens and the figure steps toward a warm light", treatment: "loop releasing", background: "dark room warming", p: { release: true, tag: "POSITIVE DISTRACTION" } },
    { kind: "settle", objective: "The figure settles in a warm room", treatment: "warm close", background: "dark room warming", p: { line: "Room, not avoidance." } },
  ],
  metadata: {
    title: "Replaying Why You Feel Low Can Keep You There",
    description: "Psychologists call it rumination: going over your feelings, their possible causes and what they mean. Susan Nolen-Hoeksema proposed in 1991 that ruminative responses prolong depression, and a 2008 review found well-supported evidence that rumination deepens depression and impairs problem solving, while dozens of experiments show positive distractions relieve a low mood (correlational studies were less consistent). This video does not diagnose anyone.\n\n#Shorts #Psychology #Rumination #MentalHealth #DopamineLoop\n\nSources: Nolen-Hoeksema, Journal of Abnormal Psychology, 1991 (PubMed 1757671); Nolen-Hoeksema, Wisco & Lyubomirsky, Perspectives on Psychological Science, 2008 (PubMed 26158958).\n\n" + help,
    tags: ["rumination", "overthinking", "sadness", "psychology", "low mood", "mental health", "distraction"],
  },
};

// ---------- 6. screens at night (was "How much does blue light affect you?", 386 views) ----------
const CHANG = { source_id: "chang2015", pmid: "25535358", url: pubmed("25535358"), published: "2015-01-27", doi: "10.1073/pnas.1418490112", title: "Evening use of light-emitting eReaders negatively affects sleep, circadian timing, and next-morning alertness", journal: "PNAS", licence: "abstract only, facts only" };
const c = mk(CHANG);
const glow = {
  key: "screen-night", original: { title: "How much does blue light affect you?", url: "https://www.youtube.com/shorts/Ax1UkKfHCrQ", views: "386" },
  sources: [CHANG],
  claims: [
    c("C1", "In a survey of 1,508 American adults, 90% used electronics within an hour of bedtime at least a few nights a week.", "A representative survey of 1,508 American adults recently revealed that 90% of Americans used some type of electronics at least a few nights per week within 1 h before bedtime.", "established_fact", "A survey cited in the paper's introduction."),
    c("C2", "The study compared reading a light-emitting e-book with reading a printed book in the hours before bedtime.", "Here we compare the biological effects of reading an electronic book on a light-emitting device (LE-eBook) with reading a printed book in the hours before bedtime.", "established_fact", "Study design."),
    c("C3", "E-book readers took longer to fall asleep, had less melatonin, later circadian timing and less next-morning alertness than with a printed book.", "Participants reading an LE-eBook took longer to fall asleep and had reduced evening sleepiness, reduced melatonin secretion, later timing of their circadian clock, and reduced next-morning alertness than when reading a printed book.", "established_fact", "Compared with the printed book."),
  ],
  sentences: [
    { text: "Reading on a glowing screen before bed pushed people's body clocks later than a paper book did.", scene: 0, claim_ids: ["C3"] },
    { text: "In one survey, ninety percent of American adults used electronics in the hour before bed, at least a few nights a week.", scene: 1, claim_ids: ["C1"] },
    { text: "Researchers compared a light-emitting e-book with a printed one before bedtime.", scene: 2, claim_ids: ["C2"] },
    { text: "With the screen, people took longer to fall asleep and made less melatonin.", scene: 3, claim_ids: ["C3"] },
    { text: "And the next morning, they were less alert.", scene: 4, claim_ids: ["C3"] },
  ],
  scenes: [
    { kind: "hook", objective: "A figure sits in the dark lit by a phone", treatment: "cover word GLOW", background: "dark soft-lit room", p: { word: "Glow", kicker: "moves your body clock", prop: "phone", mood: "wide", thought: 0.4 } },
    { kind: "night", objective: "The figure in bed with a glowing screen under the moon; 90% shown large", treatment: "night bed scene", background: "dark bedroom", p: { big: "90%", tag: "USED ELECTRONICS IN THE HOUR BEFORE BED · SURVEY OF 1,508 US ADULTS" } },
    { kind: "study", objective: "The study card with the comparison highlighted", treatment: "paper document card", background: "dark soft-lit room", p: { journal: "PNAS · 27 Jan 2015 · PMID 25535358", title: "Evening use of light-emitting eReaders negatively affects sleep, circadian timing, and next-morning alertness", quote: "Here we compare the biological effects of reading an electronic book on a light-emitting device (LE-eBook) with reading a printed book in the hours before bedtime.", hl: ["light-emitting device", "printed book"], cite: "Chang AM, Aeschbach D, Duffy JF, Czeisler CA · 112(4):1232-7", size: 38 } },
    { kind: "night", objective: "Back in bed with the screen; the figure is still wide awake", treatment: "night bed scene", background: "dark bedroom", p: { tag: "LONGER TO FALL ASLEEP · LESS MELATONIN" } },
    { kind: "morning", objective: "Morning: the figure slumps over a mug, eyes half shut", treatment: "morning table", background: "warmer room", p: { tag: "LESS ALERT THE NEXT MORNING" } },
  ],
  metadata: {
    title: "A Glowing Screen at Night Pushed People's Body Clocks Later",
    description: "In a 2015 PNAS study, people who read a light-emitting e-book in the hours before bed took longer to fall asleep, made less melatonin, had a later body clock and were less alert the next morning than when they read a printed book. The paper also cites a survey in which 90% of American adults used electronics within an hour of bedtime at least a few nights a week.\n\n#Shorts #Psychology #Sleep #PhoneAddiction #DopamineLoop\n\nSource: Chang, Aeschbach, Duffy & Czeisler, PNAS, 2015, doi:10.1073/pnas.1418490112 (PubMed 25535358).",
    tags: ["blue light", "screens before bed", "sleep", "melatonin", "circadian rhythm", "phone addiction", "psychology"],
  },
};

// ---------- 7. venting (was "why do we explode in anger?", 303 views) ----------
const BUSHMAN = { source_id: "bushman1999", pmid: "10101875", url: pubmed("10101875"), published: "1999-03-01", doi: "10.1037//0022-3514.76.3.367", title: "Catharsis, aggression, and persuasive influence: self-fulfilling or self-defeating prophecies?", journal: "J Pers Soc Psychol", licence: "abstract only, facts only" };
const b = mk(BUSHMAN);
const vent = {
  key: "venting", original: { title: "why do we explode in anger?", url: "https://www.youtube.com/shorts/2gftY3FP_90", views: "303" },
  sources: [BUSHMAN],
  claims: [
    b("B1", "Participants who read a procatharsis message, claiming aggressive action is a good way to relax and reduce anger, expressed a greater desire to hit a punching bag.", "participants who read a procatharsis message (claiming that aggressive action is a good way to relax and reduce anger) subsequently expressed a greater desire to hit a punching bag than did participants who read an anticatharsis message", "established_fact", "Study 1."),
    b("B2", "In Study 2 participants read the same messages and then actually hit a punching bag.", "In Study 2, participants read the same messages and then actually did hit a punching bag.", "established_fact", "Study 2 design."),
    b("B3", "People who read the procatharsis message and then hit the punching bag were subsequently more aggressive.", "people who read the procatharsis message and then hit the punching bag were subsequently more aggressive than were people who read the anticatharsis message", "established_fact", "Compared with people who read the anticatharsis message; laboratory aggression."),
  ],
  sentences: [
    { text: "In one study, believing that venting helps made people more aggressive, not less.", scene: 0, claim_ids: ["B3"] },
    { text: "Some read a message saying hitting things is a good way to relax and reduce anger.", scene: 1, claim_ids: ["B1"] },
    { text: "They wanted to hit a punching bag more than people who read the opposite.", scene: 2, claim_ids: ["B1"] },
    { text: "Then they really hit one, and afterwards they were the more aggressive group.", scene: 2, claim_ids: ["B2", "B3"] },
    { text: "So the urge to let it out isn't always what lets it go.", scene: 3, claim_ids: [], allow_no_claim: true, editorial: "our reading of the finding, not a research claim" },
  ],
  scenes: [
    { kind: "hook", objective: "A wide-eyed figure squares up to a swinging punching bag", treatment: "cover word VENT", background: "dark soft-lit room", p: { word: "Vent", kicker: "and it gets worse", prop: "bag", mood: "wide", thought: 0.7 } },
    { kind: "study", objective: "The study card with the procatharsis message highlighted", treatment: "paper document card", background: "dark soft-lit room", p: { journal: "J Pers Soc Psychol · Mar 1999 · PMID 10101875", title: "Catharsis, aggression, and persuasive influence: self-fulfilling or self-defeating prophecies?", quote: "…a procatharsis message (claiming that aggressive action is a good way to relax and reduce anger)…", hl: ["aggressive action is a good way to relax and reduce anger"], cite: "Bushman BJ, Baumeister RF, Stack AD · 76(3):367-76" } },
    { kind: "punch", objective: "The figure hits the bag; with each hit the glow and scribble get redder", treatment: "punching bag, rising heat", background: "dark soft-lit room", p: { tag: "MORE AGGRESSIVE AFTERWARDS" } },
    { kind: "settle", objective: "The figure lowers its arms; the room cools to warm and calm", treatment: "warm close", background: "dark room warming", p: { line: "Letting it out isn't always letting it go." } },
  ],
  metadata: {
    title: "Hitting a Punching Bag Made Angry People More Aggressive",
    description: "In a 1999 study, people who read that aggressive action is a good way to relax and reduce anger wanted to hit a punching bag more. When they then actually hit one, they were more aggressive afterwards than people who had read the opposite message. One set of lab studies; it does not diagnose or advise anyone.\n\n#Shorts #Psychology #Anger #AngerManagement #DopamineLoop\n\nSource: Bushman, Baumeister & Stack, Journal of Personality and Social Psychology, 1999, doi:10.1037/0022-3514.76.3.367 (PubMed 10101875).",
    tags: ["venting anger", "catharsis", "anger", "punching bag", "psychology", "aggression", "anger management"],
  },
};

export const STORIES = Object.fromEntries([quietRoom, versions, unsure, fade, replay, glow, vent].map((x) => [x.key, x]));
