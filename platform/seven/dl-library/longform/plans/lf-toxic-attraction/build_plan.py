#!/usr/bin/env python3
"""Builds plan.json for the Dopamine Loop long-form pilot (issue #64). The plan is data for lf-engine.mjs; this script only keeps the JSON
readable (helpers for eased windows, camera keyframes and repeated layouts). Run: python3 build_plan.py  ->  plan.json
Cues are narration words INSIDE the shot's chapter ("word", "word#n" = n-th occurrence, "+/-offset"), "@start", "@len", or seconds from the
shot start. Camera: stage = the approved portrait scene filmed at scale s around portrait point (cx, cy), placed at screen (sx, sy).
Keyframes are [[cue, value, ease], ...]; moves are eased (io) and are timed to land BEFORE on-screen text is read (camera settles)."""
import json, pathlib

def win(cue, dur, ease="io", rng=None, fall=None):
    d = {"win": [cue, dur], "ease": ease}
    if rng: d["range"] = rng
    if fall: d["fall"] = fall
    return d
def on(cue, dur=.45, fall=None):        # fade/wipe in at a cue (optionally out again)
    return win(cue, dur, "out", None, fall)
def kf(*pts): return [list(p) for p in pts]
SRC_Y = 1012

def src(text, tier=None, tier2=None, show=None):
    L = {"layer": "source", "text": text, "fixed": True, "show": show or on("@start+0.4", .6)}
    if tier: L["tier"] = tier
    if tier2: L["tier2"] = tier2
    return L
def chapter(num, title, show=None, x=140, y=440, size=66, maxW=820):
    return {"layer": "chapter", "num": num, "title": title, "x": x, "y": y, "size": size, "maxW": maxW, "show": show or win("@start+0.3", .9, "out", None, ["@end-0.7", .6])}
def card(x, y, w, title, rows, tier=None, tier2=None, show=None):
    L = {"layer": "card", "x": x, "y": y, "w": w, "title": title, "rows": rows, "show": show or on("@start+0.2", .6)}
    if tier: L["tier"] = tier
    if tier2: L["tier2"] = tier2
    return L
def row(text, show, color="cream", size=30, font="sans", gap=0, wipe=True):
    return {"text": text, "show": show, "color": color, "size": size, "font": font, "gap": gap, "wipe": wipe}
def text(t, x, y, show, size=44, font="serif", color="cream", align="center", maxW=None):
    L = {"layer": "text", "text": t, "x": x, "y": y, "size": size, "font": font, "color": color, "align": align, "rev": show}
    if maxW: L["maxW"] = maxW
    return L

LEFT = 560     # stage centre on screen when an evidence panel sits on the right
RIGHT = 1360   # stage centre when the chapter title sits on the left

chapters = []
def ch(id, file, title, shots, pre=.7, post=1.0):
    chapters.append({"id": id, "file": file, "title": title, "pre": pre, "post": post, "shots": shots})

# ---------------------------------------------------------------- c01 cold open: the phone, the wait, the pull
ch("c01", "chapters/c01.txt", "Cold open", pre=1.0, shots=[
  {"scene": "closeup", "params": {"object": "phone", "phone": {"header": "M.", "tilt": .02,
      "messages": [{"text": "are we okay?", "side": "out", "show": on("sent-0.35", .4)},
                   {"text": "sorry, busy day. you know I love you", "side": "in", "show": on("relief-0.5", .5)}],
      "typing": win("finally-0.2", .3, "out", None, ["relief-0.6", .2]),
      "note": {"text": "Read 23:48", "show": on("read", .3)}}},
   "cam": {"s": kf(["@start", .70], ["relief", .86, "io"], ["silence-0.4", .9]), "cx": 540, "cy": kf(["@start", 920], ["relief", 860]), "sx": 960},
   "ui": []},
  {"scene": "spotlight", "start": "silence-0.25", "trans": {"type": "fade", "dur": .8},
   "params": {"down": 1, "crowd": False, "light": win("@start", 2.5, "io", [1, .55]), "push": 1},
   "cam": {"s": kf(["@start", 1.0], ["@end", .82]), "cx": 540, "cy": kf(["@start", 1000], ["@end", 1080]), "sx": 960}, "ui": []},
  {"scene": "pair", "start": "someone-0.2", "trans": {"type": "fade", "dur": .7},
   "params": {"gap": kf(["@start", 640], ["calm", 640], ["uncertain-0.4", 460, "io"]), "turn": win("calm-0.1", .01), "look": [1, 0],
              "tether": win("uncertain-0.1", 1.0, "out"), "focus": 0},
   "cam": {"s": kf(["@start", .78], ["uncertain", .92]), "cx": 540, "cy": 1150, "sx": kf(["@start", 960], ["uncertain", 960])}, "ui": []},
])
# ---------------------------------------------------------------- c02 the question and what this video will not do
ch("c02", "chapters/c02.txt", "The question", shots=[
  {"scene": "spotlight", "params": {"down": 0, "crowd": False, "push": 1}, "trans": {"type": "dip", "dur": .8},
   "cam": {"s": .8, "cx": 540, "cy": 1080, "sx": kf(["@start", 1380]), "sy": 540},
   "ui": [{"layer": "text", "text": "WHY ARE YOU ATTRACTED", "x": 140, "y": 420, "size": 70, "font": "serif", "align": "left", "rev": win("@start+0.4", .9, "out"), "track": 2},
          {"layer": "text", "text": "TO TOXIC PEOPLE?", "x": 140, "y": 510, "size": 70, "font": "serif", "align": "left", "rev": win("@start+0.9", .9, "out"), "track": 2},
          text("why anxiety can feel like attraction", 142, 590, on("anxiety-0.2", .8), size=36, font="sans", color="amber", align="left")]},
  {"scene": "spotlight", "start": "This", "params": {"down": 0, "crowd": False, "push": 1},
   "cam": {"s": kf(["@start", .8], ["@start+1.2", .86]), "cx": 540, "cy": 1080, "sx": kf(["@start", 1380], ["@start+1.2", LEFT]), "sy": 540},
   "ui": [card(1040, 230, 760, "What this video won't do", [
            row("call anyone a narcissist, toxic or avoidant", on("narcissist-0.3", .6), gap=10),
            row("tell you your attachment style", on("tell-0.1", .6)),
            row("diagnose you", on("diagnose-0.1", .5)),
            row("tell you to stay or leave", on("diagnose+0.6", .5), color="#B9B3A6")], show=on("labelling-0.2", .6))]},
  {"scene": "spotlight", "start": "What#1", "params": {"down": 0, "crowd": False, "push": 1},
   "cam": {"s": .86, "cx": 540, "cy": 1080, "sx": LEFT, "sy": 540},
   "ui": [card(1040, 200, 760, "What research has measured", [
            row("1  how the brain learns to expect rewards", on("expect-0.3", .6), gap=10),
            row("2  what uncertainty does to attention", on("uncertainty-0.3", .6)),
            row("3  how old patterns carry forward", on("patterns-0.3", .6)),
            row("4  where the evidence runs out", on("evidence-0.3", .6), color="blue")], show=on("@start+0.1", .5))]},
])
# ---------------------------------------------------------------- c03 CENTREPIECE: anticipation is not the reward (prediction error)
RPE = {"layer": "rpe", "x": 200, "y": 100, "w": 1520, "h": 850, "title": "One dopamine neuron, many trials (monkeys)",
       "note": "Schematic redrawn from the pattern reported by Schultz, Dayan & Montague (1997). Each row: spikes over repeated trials, then the average. Shape only, not data.",
       "show": on("@start+0.2", .6),
       "rows": [
         {"kind": "unexpected", "title": "Before learning: juice arrives unannounced", "sub": "the light means nothing yet", "show": on("first-0.3", .5), "draw": win("first", 3.2, "lin"),
          "notes": [{"at": 1.95, "text": "burst: better than expected", "color": "blue", "show": on("surprise-0.2", .6), "dy": 14, "align": "right", "dx": -10}]},
         {"kind": "learned", "title": "After learning: the light predicts the juice", "sub": "same juice, now expected", "show": on("learned#1-0.2", .5), "draw": win("moved", 2.4, "lin"),
          "notes": [{"at": .22, "text": "burst moves to the light", "color": "amber", "show": on("came-0.1", .6), "dy": 14},
                    {"at": 1.95, "text": "as expected: no change", "color": "#B9B3A6", "show": on("barely-0.1", .6), "dy": 14, "align": "right", "dx": -10}]},
         {"kind": "omitted", "title": "Light, then no juice", "sub": "the prediction fails", "show": on("didn't-0.4", .5), "draw": win("didn't", 2.6, "lin"),
          "notes": [{"at": 1.95, "text": "dip: worse than expected", "color": "#D98A7A", "show": on("dropped", .6), "dy": 14, "align": "right", "dx": -10}]}]}
ch("c03", "chapters/c03.txt", "Anticipation is not the reward", shots=[
  {"scene": "spotlight", "params": {"down": 1, "crowd": False, "light": .7, "push": 1}, "trans": {"type": "dip", "dur": .8},
   "cam": {"s": .8, "cx": 540, "cy": 1080, "sx": RIGHT},
   "ui": [chapter("1", "Anticipation is not the reward")]},
  {"scene": "none", "start": "Wolfram-0.3", "trans": {"type": "fade", "dur": .7},
   "uicam": {"s": kf(["@start", 1.0], ["first-0.4", 1.0], ["first+0.4", 1.22], ["learned#1-0.8", 1.22], ["learned#1+0.1", 1.0], ["didn't-0.9", 1.0], ["didn't", 1.2], ["1997-0.8", 1.2], ["1997", 1.0]),
             "fx": kf(["@start", 960], ["first-0.4", 960], ["first+0.4", 960], ["learned#1-0.8", 960], ["learned#1+0.1", 960], ["didn't-0.9", 960], ["didn't", 960]),
             "fy": kf(["@start", 540], ["first-0.4", 540], ["first+0.4", 300], ["learned#1-0.8", 300], ["learned#1+0.1", 540], ["didn't-0.9", 540], ["didn't", 760], ["1997-0.8", 760], ["1997", 540])},
   "ui": [RPE,
          src("Schultz, Dayan & Montague (1997), Science 275:1593 \u00b7 recordings in monkeys", "animal", "established", show=on("@start+0.6", .6)),
          {"layer": "dim", "a": win("1997+0.6", .8, "io", [0, .8]), "fixed": True},
          text("prediction error  =  what happened  \u2212  what was expected", 960, 520, on("difference-0.3", .9), size=50, font="serif", color="cream"),
          text("not a pleasure signal", 960, 600, on("Not#1-0.1", .6), size=34, font="sans", color="amber")]},
])
# ---------------------------------------------------------------- c04 wanting is not liking
ch("c04", "chapters/c04.txt", "Wanting and liking", shots=[
  {"scene": "pair", "params": {"gap": 560, "look": [1, 0], "tether": win("@start+0.6", 1.2, "out"), "turn": 0},
   "cam": {"s": kf(["@start", .82], ["Kent-0.5", .9]), "cx": 540, "cy": 1150, "sx": kf(["@start", 960], ["Kent-0.5", LEFT])},
   "ui": [{"layer": "wantlike", "x": 1060, "y": 170, "w": 760, "h": 720, "title": "Two different things",
           "dopamine": kf(["@start", 0], ["lowering-0.2", 0], ["lowering+0.6", -1], ["Raising-0.3", -1], ["Raising+0.6", 1], ["So-0.6", 1], ["So", 0]),
           "note": "schematic of animal findings, mostly rats", "show": on("Kent-0.3", .6)},
          src("Berridge, Robinson & Aldridge (2009), Current Opinion in Pharmacology \u00b7 review of mostly animal work", "animal", "review", show=on("Kent+0.4", .6))]},
  {"scene": "closeup", "start": "So-0.2", "trans": {"type": "fade", "dur": .7},
   "params": {"object": "phone", "phone": {"header": "M.", "typing": 1, "messages": [{"text": "are we okay?", "side": "out", "show": 1}]}},
   "cam": {"s": kf(["@start", .78], ["@end", .9]), "cx": 540, "cy": 900, "sx": kf(["@start", 960], ["@start+1.2", 700])},
   "ui": [text("wanting", 1330, 470, on("pull-0.1", .6), size=64, font="serif", color="amber", align="left"),
          text("\u2260", 1330, 560, on("measure-0.2", .5), size=60, font="serif", color="cream", align="left"),
          text("liking", 1330, 660, on("good-0.1", .6), size=64, font="serif", color="cream", align="left")]},
])
# ---------------------------------------------------------------- c05 uncertainty (Fiorillo et al. 2003; contested)
ch("c05", "chapters/c05.txt", "The pull of maybe", shots=[
  {"scene": "pair", "params": {"gap": 700, "turn": 1, "look": [1, 0], "focus": 1}, "trans": {"type": "dip", "dur": .8},
   "cam": {"s": .8, "cx": 540, "cy": 1150, "sx": RIGHT},
   "ui": [chapter("2", "The pull of maybe")]},
  {"scene": "none", "start": "In-0.3", "trans": {"type": "fade", "dur": .7},
   "uicam": {"s": kf(["@start", 1.0], ["fifty-0.9", 1.0], ["fifty", 1.16], ["contested-0.8", 1.16], ["contested", 1.0]),
             "fx": kf(["@start", 960], ["fifty-0.9", 960], ["fifty", 1000]), "fy": kf(["@start", 540], ["fifty-0.9", 540], ["fifty", 520], ["contested-0.8", 520], ["contested", 540])},
   "ui": [{"layer": "prob", "x": 260, "y": 90, "w": 1400, "h": 870, "title": "Five signals, five odds of juice (two monkeys)", "draw": win("Never-0.3", 4.6, "lin"),
           "highlight": on("fifty-0.3", .6), "hiText": "slow rise during the wait: strongest at 50/50", "contested": on("contested-0.1", .7),
           "contestedText": "Niv, Duff & Dayan (2005): the rise could be an artefact of averaging trials. Fiorillo, Tobler & Schultz (2005) disputed this.",
           "note": "Schematic redrawn from the pattern reported by Fiorillo, Tobler & Schultz (2003): 2-second wait. Shape only, not data.", "show": on("@start+0.2", .6)},
          src("Fiorillo, Tobler & Schultz (2003), Science 299:1898 \u00b7 two monkeys", "animal", "single", show=on("@start+0.6", .6))]},
])
# ---------------------------------------------------------------- c06 in people: one small study (Whitchurch, Wilson & Gilbert 2011)
ch("c06", "chapters/c06.txt", "In people", shots=[
  {"scene": "closeup", "params": {"object": "phone", "phone": {"header": "PROFILES", "tiles": {"n": 4, "show": win("viewed-0.3", 1.6, "out"), "caption": "they saw your profile"}}},
   "cam": {"s": kf(["@start", .72], ["@end", .84]), "cx": 540, "cy": 900, "sx": kf(["@start", 960], ["Some-0.6", LEFT + 60])},
   "ui": [card(1060, 250, 740, "2011 \u00b7 Psychological Science", [
            row("Whitchurch, Wilson & Gilbert", 1, color="#B9B3A6", size=26),
            row("told: they liked you most", on("lot-0.2", .5), gap=14),
            row("told: maybe most, maybe average", on("might-0.2", .5), color="amber"),
            row("one small study: 47 women, profiles only", on("small-0.2", .6), color="blue", gap=14)], tier="single", show=on("Some-0.4", .6))]},
  {"scene": "spotlight", "start": "uncertain-0.3", "trans": {"type": "fade", "dur": .7}, "params": {"down": 0, "crowd": False, "push": 1, "look": 1},
   "cam": {"s": kf(["@start", .84], ["@end", .95]), "cx": 540, "cy": 1050, "sx": LEFT},
   "ui": [{"layer": "portrait", "x": 1020, "y": 200, "s": .9, "show": on("@start+0.2", .6),
           "L": {"layer": "loop", "y": 250, "h": 620, "nodes": [{"text": "maybe", "show": on("@start+0.4", .5), "color": "amber"}, {"text": "think", "show": on("thinking-0.2", .5)},
                 {"text": "attracted", "show": on("thinking+0.6", .5), "color": "amber"}], "draw": win("thinking", 1.6, "io"), "spin": win("thinking+1", 6, "lin"),
                 "center": {"text": "their explanation", "show": on("suggested", .6), "size": 30}}},
          src("Whitchurch, Wilson & Gilbert (2011), Psychological Science \u00b7 47 female undergraduates", "single", "hypothesis", show=on("@start+0.4", .6))]},
])
# ---------------------------------------------------------------- c07 intermittent reinforcement; traumatic bonding (Dutton & Painter 1993)
ch("c07", "chapters/c07.txt", "Rewards that come and go", shots=[
  {"scene": "none", "trans": {"type": "dip", "dur": .8},
   "ui": [chapter("3", "Rewards that come and go", x=200, y=420, maxW=1400, show=win("@start+0.3", .9, "out", None, ["When-1.0", .6])),
          {"layer": "schedule", "x": 220, "y": 170, "w": 1480, "h": 720, "title": "When does the reward come?", "draw": win("When", 3.5, "lin"),
           "rows": [{"title": "every time", "hits": list(range(16)), "show": on("When-0.2", .4)},
                    {"title": "every fourth time", "hits": [3, 7, 11, 15], "show": on("When+0.4", .4)},
                    {"title": "unpredictably (variable ratio)", "hits": [1, 2, 7, 12, 13], "show": on("changing-0.2", .5), "color": "amber"}],
           "legend": "variable ratio: \u201cthe most resistant to extinction\u201d (OpenStax Psychology 2e, 6.3)", "legendShow": on("extinction-0.3", .6),
           "show": on("When-0.4", .6)},
          src("OpenStax, Psychology 2e (2020), 6.3 Operant conditioning \u00b7 textbook", "established", show=on("When+0.5", .6))]},
  {"scene": "pair", "start": "Now-0.2", "trans": {"type": "fade", "dur": .8},
   "params": {"gap": kf(["@start", 560], ["Affection-0.3", 560], ["Affection+0.3", 300], ["coldness-0.3", 300], ["coldness+0.5", 640], ["Researchers-0.5", 640]),
              "turn": [["@start", 0], ["coldness-0.1", 0], ["coldness", 1, "lin"]], "look": [1, 0], "tether": win("checking-0.2", .9, "out")},
   "cam": {"s": kf(["@start", .82], ["coldness", .9], ["Researchers-0.4", .9], ["Researchers+0.6", .86]), "cx": 540, "cy": 1150, "sx": kf(["@start", 960], ["Researchers-0.4", 960], ["Researchers+0.6", LEFT])},
   "ui": [card(1060, 300, 740, "A hypothesis about relationships", [
            row("built on solid learning science", on("solid-0.3", .6), color="blue"),
            row("not tested directly by these lab studies", on("solid+0.8", .6), color="#B9B3A6")], tier="hypothesis", show=on("Researchers-0.1", .6))]},
  {"scene": "spotlight", "start": "There-0.2", "trans": {"type": "fade", "dur": .7}, "params": {"down": 1, "crowd": False, "light": .8, "push": 1},
   "cam": {"s": kf(["@start", .86], ["@end", .94]), "cx": 540, "cy": 1060, "sx": LEFT},
   "ui": [card(1040, 190, 780, "1993 \u00b7 Violence and Victims", [
            row("Dutton & Painter", 1, color="#B9B3A6", size=26),
            row("75 women who had recently left abusive relationships", on("seventy-0.2", .6), gap=14),
            row("attachment often persisted after leaving", on("Many-0.2", .6)),
            row("strongest predictors: intermittent abuse, shifts in power", on("strongest-0.2", .6), color="amber"),
            row("interviews, looking back: can't prove cause", on("interview-0.2", .6), color="blue", gap=14),
            row("online \u201ctrauma bond\u201d \u2260 what they measured", on("looser-0.6", .6), color="#B9B3A6")], tier="single", show=on("1993-0.3", .6)),
          src("Dutton & Painter (1993), Violence and Victims 8(2):105-120 \u00b7 interviews, 75 women", "single", show=on("1993+0.4", .6))]},
])
# ---------------------------------------------------------------- c08 attachment and familiarity
ch("c08", "chapters/c08.txt", "Old patterns", shots=[
  {"scene": "spotlight", "params": {"down": 1, "crowd": False, "push": 1, "height": 900, "light": .75}, "trans": {"type": "dip", "dur": .8},
   "cam": {"s": .8, "cx": 540, "cy": 1150, "sx": RIGHT},
   "ui": [chapter("4", "Old patterns")]},
  {"scene": "pair", "start": "In#1-0.3", "trans": {"type": "fade", "dur": .7}, "params": {"gap": 480, "look": [1, -1], "tether": 0},
   "cam": {"s": .86, "cx": 540, "cy": 1150, "sx": LEFT},
   "ui": [{"layer": "dims", "x": 1040, "y": 140, "w": 780, "h": 800, "boxes": kf(["@start", 0], ["boxes-0.6", 1], ["Everyone-0.3", 1], ["Everyone+0.6", 0]),
           "field": win("Everyone-0.2", 1.2, "out"), "drift": win("decrease-0.4", 1.4, "io"), "note": "schematic, not data", "show": on("@start+0.2", .6)},
          src("Fraley & Shaver (2000), Review of General Psychology 4(2):132-154 \u00b7 review", "review", show=on("@start+0.6", .6))]},
  {"scene": "pair", "start": "So-0.2", "trans": {"type": "fade", "dur": .7},
   "params": {"gap": kf(["@start", 860], ["unpredictable-0.6", 860], ["unpredictable+0.8", 420]), "look": [1, -1], "tether": win("recognisable-0.2", 1, "out")},
   "cam": {"s": kf(["@start", .84], ["recognisable", .94]), "cx": 540, "cy": 1150, "sx": 960},
   "ui": [src("the familiarity link is an interpretation, not a measured fact", "interpretation", show=on("interpretation-0.4", .6))]},
  {"scene": "pair", "start": "There-0.2", "trans": {"type": "fade", "dur": .7}, "params": {"gap": 420, "look": [1, -1], "down": [1, 0], "tether": .6},
   "cam": {"s": .86, "cx": 540, "cy": 1150, "sx": LEFT},
   "ui": [card(1050, 260, 760, "1992 \u00b7 Psychological Science", [
            row("Swann, Hixon & De La Ronde", 1, color="#B9B3A6", size=26),
            row("people with negative views of themselves", on("negative-0.3", .6), gap=14),
            row("were more committed to spouses who thought poorly of them", on("committed-0.3", .6), color="amber"),
            row("one study of married couples", on("Being-0.4", .6), color="blue", gap=14)], tier="single", show=on("1992-0.3", .6))]},
])
# ---------------------------------------------------------------- c09 the body: arousal and attraction
ch("c09", "chapters/c09.txt", "The body", shots=[
  {"scene": "spotlight", "params": {"down": 0, "crowd": False, "push": 1}, "trans": {"type": "dip", "dur": .8},
   "cam": {"s": .8, "cx": 540, "cy": 1080, "sx": kf(["@start", RIGHT], ["Anxiety-0.6", RIGHT], ["Anxiety+0.6", LEFT])},
   "ui": [chapter("5", "The body", show=win("@start+0.3", .9, "out", None, ["Anxiety-0.7", .5])),
          {"layer": "pulse", "x": 1020, "y": 250, "w": 800, "h": 420, "title": "Heart rate", "bpm": kf(["@start", 64], ["Anxiety", 64], ["heartbeat+0.5", 104]),
           "tags": [{"text": "arousal", "show": on("arousal", .5), "color": "amber"}, {"text": "meaning from context", "show": on("context-0.2", .5), "color": "blue"}],
           "note": "schematic", "show": on("Anxiety+0.3", .6)}]},
  {"scene": "spotlight", "start": "A#1-0.2", "trans": {"type": "fade", "dur": .6}, "params": {"down": 0, "crowd": False, "push": 1},
   "cam": {"s": .86, "cx": 540, "cy": 1080, "sx": LEFT},
   "ui": [card(1040, 230, 780, "1998 \u00b7 a pooled analysis (JPSP)", [
            row("Foster, Witcher, Campbell & Green", 1, color="#B9B3A6", size=26),
            row("pooled experiments that raised arousal", on("pooled-0.2", .6), gap=14),
            row("arousal tended to increase attraction", on("tended-0.2", .6), color="amber"),
            row("stronger when the source was ambiguous", on("stronger-0.2", .6), color="blue")], tier="review", show=on("1998-0.3", .6)),
          src("Foster et al. (1998), JPSP 74(1):86-101 \u00b7 meta-analysis, review and experiment", "review", show=on("1998+0.4", .6))]},
  {"scene": "closeup", "start": "In#1-0.2", "trans": {"type": "fade", "dur": .7},
   "params": {"object": "phone", "phone": {"header": "M.", "typing": kf(["@start", 0], ["racing-0.3", 1, "lin"]), "messages": [{"text": "are we okay?", "side": "out", "show": 1}]}},
   "cam": {"s": kf(["@start", .8], ["@end", .98]), "cx": 540, "cy": kf(["@start", 900], ["@end", 860]), "sx": 960},
   "ui": [{"layer": "pulse", "x": 1300, "y": 790, "w": 520, "h": 200, "bpm": 104, "show": on("racing-0.3", .6)}]},
])
# ---------------------------------------------------------------- c10 rejection (Fisher et al. 2010)
ch("c10", "chapters/c10.txt", "Rejection", shots=[
  {"scene": "closeup", "trans": {"type": "dip", "dur": .8},
   "params": {"object": "phone", "phone": {"header": "PHOTOS", "photo": {"show": win("@start+0.5", 1.2, "out"), "long": True}}},
   "cam": {"s": kf(["@start", .74], ["@end", .84]), "cx": 540, "cy": 900, "sx": kf(["@start", RIGHT], ["In-0.5", RIGHT], ["In+0.6", LEFT + 40])},
   "ui": [chapter("6", "Rejection", show=win("@start+0.3", .9, "out", None, ["In-0.7", .5])),
          card(1050, 170, 770, "2010 \u00b7 Journal of Neurophysiology", [
            row("Fisher, Brown, Aron, Strong & Mashek", 1, color="#B9B3A6", size=26),
            row("15 people, recently rejected, still in love", on("fifteen-0.2", .6), gap=14),
            row("fMRI while seeing a photo of the person", on("Seeing-0.2", .6)),
            row("more active: ventral tegmental area, ventral striatum, orbitofrontal and prefrontal cortex, cingulate", on("ventral-0.4", .7), color="amber", size=27),
            row("activity in regions, not chemicals \u00b7 small sample", on("scans-0.2", .6), color="blue", gap=14)], tier="single", show=on("In+0.2", .6)),
          src("Fisher et al. (2010), Journal of Neurophysiology 104:51-60 \u00b7 fMRI, 10 women and 5 men", "single", show=on("In+0.8", .6))]},
  {"scene": "spotlight", "start": "careful-0.4", "trans": {"type": "fade", "dur": .7}, "params": {"down": 1, "crowd": False, "push": 1, "light": .8},
   "cam": {"s": .84, "cx": 540, "cy": 1080, "sx": LEFT},
   "ui": [{"layer": "portrait", "x": 1030, "y": 190, "s": .88, "show": on("@start+0.2", .6),
           "L": {"layer": "overlap", "y": 250, "h": 640, "a": {"text": "rejection", "color": "cream"}, "b": {"text": "wanting", "color": "amber"},
                 "merge": win("Rejection-0.2", 1.4, "io"), "common": {"text": "shared regions", "show": on("involved-0.2", .6)}}},
          text("not: love is a drug", 1430, 930, on("drug-0.4", .6), size=40, font="serif", color="blue")]},
])
# ---------------------------------------------------------------- c11 what research can't tell us
ch("c11", "chapters/c11.txt", "What research can't tell us", shots=[
  {"scene": "spotlight", "params": {"down": 0, "crowd": False, "push": 1, "light": .7}, "trans": {"type": "dip", "dur": .8},
   "cam": {"s": .8, "cx": 540, "cy": 1080, "sx": kf(["@start", RIGHT], ["can't-0.4", RIGHT], ["can't+0.8", LEFT])},
   "ui": [chapter("7", "What research can't tell us", show=win("@start+0.3", .9, "out", None, ["can't-0.6", .5])),
          card(1030, 170, 800, "The limits", [
            row("why any one person stays", on("stays-0.3", .5)),
            row("most evidence: animals, labs, small samples, looking back", on("animals-0.3", .6)),
            row("prediction error: monkeys and juice, not texts", on("strong-0.3", .6), color="blue", gap=14),
            row("uncertainty: single studies", on("single-0.3", .5), color="blue"),
            row("relationship patterns: mostly correlations", on("correlations-0.4", .5), color="blue")], tier="limits", show=on("can't+0.4", .6))]},
  {"scene": "pair", "start": "And#2-0.2", "trans": {"type": "fade", "dur": .7}, "params": {"gap": 520, "look": [1, -1], "tether": 0},
   "cam": {"s": kf(["@start", .82], ["@end", .9]), "cx": 540, "cy": 1150, "sx": 960},
   "ui": [text("unpredictable \u2260 harmful", 960, 160, on("Unpredictable-0.2", .6), size=48, font="serif", color="cream"),
          text("calm \u2260 right", 960, 230, on("calm-0.2", .6), size=48, font="serif", color="cream")]},
])
# ---------------------------------------------------------------- c12 close
ch("c12", "chapters/c12.txt", "What it offers", post=2.4, shots=[
  {"scene": "spotlight", "params": {"down": 0, "crowd": False, "push": 1}, "trans": {"type": "dip", "dur": .8},
   "cam": {"s": kf(["@start", .78], ["None-0.4", .9]), "cx": 540, "cy": 1080, "sx": LEFT},
   "ui": [text("a brain that learns from surprises", 1060, 330, on("brain-0.2", .6), size=40, font="serif", color="blue", align="left"),
          text("attention that locks onto uncertainty", 1060, 420, on("Attention-0.2", .6), size=40, font="serif", color="amber", align="left"),
          text("a body that can mistake anxiety for chemistry", 1060, 510, on("body-0.2", .6), size=40, font="serif", color="cream", align="left", maxW=760),
          text("old expectations that feel familiar", 1060, 650, on("old-0.2", .6), size=40, font="serif", color="cream", align="left")]},
  {"scene": "endcard", "start": "None-0.3", "trans": {"type": "fade", "dur": 1.0}, "params": {"down": True},
   "cam": {"s": kf(["@start", .86], ["@end", .72]), "cx": 540, "cy": 1320, "sx": 960},
   "ui": [text("DOPAMINE LOOP", 960, 960, on("understood-0.2", 1.0), size=34, font="sansBold", color="#B9B3A6"),
          text("Sources and study details in the description", 960, 1010, on("understood+0.4", 1.0), size=22, font="sans", color="#B9B3A6")]},
])

plan = {
  "production_id": "DL-LF1", "name": "dl-lf-toxic-attraction", "issue": 64,
  "voice": {"engine": "edge-tts", "voice": "en-US-EmmaNeural", "rate": "-8%"},
  "pre": .7, "post": 1.0, "tail": 1.6, "fadeIn": .6, "fadeOut": 1.4,
  "cast": {"partner": {"shirt": "#6B3A3A"}},
  "chapters": chapters,
  "music": {"c01": "piano", "c02": "pad", "c03": "pulse", "c04": "pad", "c05": "irregular", "c06": "piano", "c07": "irregular", "c08": "strings",
            "c09": "pulse", "c10": "strings", "c11": "pad", "c12": "close"},
  "mix": {"music_lufs": -29, "duck": {"threshold": 0.04, "ratio": 4, "attack": 150, "release": 900}},
  "thumbnail": {"t": 2.0, "shot": {"scene": "closeup", "ch": "c01",
      "params": {"object": "phone", "phone": {"header": "M.", "typing": 1, "messages": [{"text": "are we okay?", "side": "out", "show": 1}], "note": {"text": "Read 23:48", "show": 1}}},
      "cam": {"s": 1.05, "cx": 540, "cy": 880, "sx": 1330}, "ui": []},
    "items": [{"text": "WHY", "x": 70, "y": 300, "size": 150, "font": "serif", "color": "cream"},
              {"text": "THEM?", "x": 70, "y": 450, "size": 150, "font": "serif", "color": "amber"}]},
}
pathlib.Path(__file__).with_name("plan.json").write_text(json.dumps(plan, indent=1, ensure_ascii=False))
print("wrote plan.json:", sum(len(c["shots"]) for c in chapters), "shots in", len(chapters), "chapters")
