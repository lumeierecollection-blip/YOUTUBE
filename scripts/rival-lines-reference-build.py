"""Build the evidence-honest, reference-led Rival Lines penalties package.

Writes script.json, voiceover.mp3 and storyboard.json under data/rival-lines/penalties-reference-led/.
Only the three already-rights-verified CC footage assets from the original penalties job are used.
No named player is claimed: the generic clips are labelled as editorial illustrations.
"""
import json, os, re, subprocess, sys
from pathlib import Path
import edge_tts

ROOT = Path(r"C:\Users\user\YOUTUBE\.worktrees\rival-reference")
JOB = ROOT / "data" / "rival-lines" / "penalties-reference-led"
ASSETS = ROOT / "data" / "rival-lines" / "penalties-ruining-football" / "public" / "footage"
OUT = JOB / "public" / "voiceover.mp3"
JOB.mkdir(parents=True, exist_ok=True)
(JOB / "public").mkdir(parents=True, exist_ok=True)

SECTIONS = [
    ("hook", "Which is the better chance: a tap-in at the back post, or a penalty? The answer is not what it looks like. One is a scramble in front of goal. The other is a stationary ball, twelve yards out, with the keeper restricted by law. Across a season, that difference quietly reshapes how teams attack."),
    ("value", "Expected goals puts a number on it. A penalty is usually valued around zero point eight of a goal. A tap-in may look certain from the stands, yet many such chances are missed because the pass is rushed, the angle tightens, or a defender recovers. The spot kick removes most of those variables. The kicker picks the corner; the goalkeeper cannot move until the ball is struck."),
    ("evidence", "Look at the numbers from a recent Premier League season. High-value open-play shots were converted at roughly seventy-seven percent. Penalties of similar value were scored about ninety percent of the time. Same promise of a goal, different route to it. The penalty is not just another shot. It is a controlled, repeatable attempt."),
    ("mechanism", "Here is the mechanism. The ball is fixed. The distance is fixed. The goalkeeper has to wait. The attacker chooses the direction before the defender can react. On an open-play chance, the striker must control a moving ball, beat a recovering defender and place it past a keeper who can set himself. That is why a foul near the box can be more valuable than the attack it interrupted."),
    ("branching", "None of this means penalties are easy. They still carry pressure, and they still get missed. But the distribution is different. A good open-play chance branches into a dozen outcomes: a block, a deflection, a clever save. The penalty narrows that branch to one rehearsed action. When the reward is higher for the simpler action, behaviour follows."),
    ("threshold", "That is the problem. A team can build a move for twenty passes and create a half-chance. One late challenge in the area replaces all of that with a high-value shot. The attacker is not cheating. The defender is not always malicious. The rules have simply made the whistle more rewarding than the pass."),
    ("close", "So keep the drama of the spot kick, but raise the threshold. Reserve the biggest reward for clear denials of a scoring chance, and let more contested attacks continue. Penalties should decide big moments, not quietly decide every match. Keep the drama. Raise the threshold."),
]

SOURCE_URLS = [
    "https://www.theifab.com/laws/latest/the-penalty-kick/",
    "https://www.premierleague.com/news/3971315",
    "https://dataviz.theanalyst.com/ad-hoc/rd-prem-penalties-2024-03-14/",
    "https://www.youtube.com/watch?v=KRiP6lrk-gQ",
]

script = {
    "title": "One Chance, Two Values: Why Penalties Pay More",
    "topic": "How the value gap between open-play chances and penalties changes attacking behaviour",
    "channel_id": "ch-51",
    "hook": "Which is the better chance: a tap-in at the back post, or a penalty? The answer is not what it looks like.",
    "sections": [{"id": sid, "voiceover": text} for sid, text in SECTIONS],
    "ending": "Keep the drama of the penalty, but reserve the biggest reward for clear denials of a scoring chance.",
    "named_entities": [],
    "match_evidence": [],
    "major_claims": [
        {"claim": "A penalty is commonly valued near 0.79 expected goals.", "source_url": "https://www.premierleague.com/news/3971315"},
        {"claim": "High-value open-play shots and penalties have materially different conversion rates.", "source_url": "https://dataviz.theanalyst.com/ad-hoc/rd-prem-penalties-2024-03-14/"},
        {"claim": "Law 14 constrains goalkeeper movement before the ball is struck.", "source_url": "https://www.theifab.com/laws/latest/the-penalty-kick/"},
    ],
    "sources_used": SOURCE_URLS,
}
(JOB / "script.json").write_text(json.dumps(script, indent=2) + "\n", encoding="utf-8")

# TTS per section; concatenate with short silence. This gives measured scene durations.
VOICE = os.environ.get("RL_VOICE", "en-GB-RyanNeural")
RATE = os.environ.get("RL_RATE", "+5%")
parts, timings, clock = [], [], 0.0
for i, (sid, text) in enumerate(SECTIONS):
    mp3 = JOB / "public" / f"_part{i}.mp3"
    import asyncio
    asyncio.run(edge_tts.Communicate(text, VOICE, rate=RATE).save(str(mp3)))
    wav = JOB / "public" / f"_part{i}.wav"
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(mp3), "-ar", "48000", "-ac", "1", str(wav)], check=True)
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(wav)], capture_output=True, text=True, check=True).stdout.strip())
    parts.append(str(wav))
    timings.append({"id": sid, "start": round(clock, 3), "end": round(clock + dur, 3)})
    clock += dur
    if i < len(SECTIONS) - 1:
        sil = JOB / "public" / f"_gap{i}.wav"
        subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", "0.32", str(sil)], check=True)
        parts.append(str(sil))
        clock += 0.32
lst = JOB / "public" / "concat.txt"
lst.write_text("".join(f"file '{p.replace(chr(92), '/')}'\n" for p in parts), encoding="utf-8")
subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(lst), "-b:a", "160k", str(OUT)], check=True)
for p in parts:
    os.remove(p)
lst.unlink()
(JOB / "timing.json").write_text(json.dumps({"voiceover_duration": round(clock, 3), "sections": timings}, indent=2), encoding="utf-8")

original = json.loads((ROOT / "data" / "rival-lines" / "penalties-ruining-football" / "storyboard.json").read_text(encoding="utf-8"))
assets = original["assets"]

scene_specs = [
    ("s01-hook", "hook", "reference-adaptation", "split-hook", "football-action", "penalty-footage",
     {"kicker": "THE QUESTION", "title": "One chance. Two values.", "caption": "A tap-in, or a penalty? / ILLUSTRATIVE FOOTAGE",
      "split": {"a_label": "A / OPEN PLAY", "b_label": "B / PENALTY", "a_value": "0.61 xG", "b_value": "0.79 xG"},
      "split_a_frame": 180, "split_b_frame": 60}),
    ("s02-value", "value", "reference-adaptation", "xg-bars", "penalty-footage", None,
     {"kicker": "THE GAP", "title": "The restart pays more", "caption": "Expected goals makes the imbalance visible."}),
    ("s03-evidence", "evidence", "reference-adaptation", "split-comparison", "penalty-footage", None,
     {"kicker": "THE NUMBERS", "title": "77% against 90%", "caption": "Similar chance quality, different conversion."}),
    ("s04-mechanism", "mechanism", "tactical", None, "penalty-footage", None,
     {"kicker": "THE MECHANISM", "title": "Fixed ball. Fixed distance.", "caption": "One rehearsed action replaces a moving problem.",
      "tactical": {"style": "dark", "points": [
          {"x": 830, "y": 310, "number": "1"}, {"x": 640, "y": 250, "number": "2"},
          {"x": 500, "y": 310, "number": "3"}, {"x": 170, "y": 310, "number": "1", "team": "opponent"}]}}),
    ("s05-branching", "branching", "reference-adaptation", "freeze-counterfactual", "football-action", None,
     {"kicker": "THE BRANCH", "title": "One outcome or many", "caption": "Illustrative open-play action, not a named match."}),
    ("s06-threshold", "threshold", "reference-adaptation", "argument-card", "match-atmosphere", None,
     {"kicker": "THE INCENTIVE", "title": "Let the attack continue", "caption": "Atmosphere footage; not an incident replay."}),
    ("s07-close", "close", "reference-adaptation", "shootout", "penalty-footage", None,
     {"kicker": "THE VERDICT", "title": "Keep the drama. Raise the threshold.", "caption": "Sources: IFAB Law 14, Premier League, The Analyst."}),
]

scenes = []
for i, (sid, ref, vtype, treatment, asset_id, asset_b, cfg) in enumerate(scene_specs):
    t = timings[i]
    dur = t["end"] - t["start"]
    visual = {"type": vtype, "reference_start": f"{int(t['start'])//60:02d}:{int(t['start'])%60:02d}",
              "reference_end": f"{int(t['end'])//60:02d}:{int(t['end'])%60:02d}", "background": "#0B3D2E"}
    if treatment:
        visual["treatment"] = treatment
    if "tactical" in cfg:
        visual["tactical"] = cfg.pop("tactical")
    scene = {
        "id": sid, "narration_ref": ref, "duration_sec": round(dur, 2), "duration_frames": round(dur * 30),
        "visual": visual, "media": {"asset_id": asset_id, "trim_start_frames": cfg.pop("split_a_frame", 60)},
        "kicker": cfg.get("kicker", ""), "title": cfg.get("title", ""), "caption": cfg.get("caption", ""),
        "narration": dict(SECTIONS)[ref], "narration_start_sec": t["start"], "narration_end_sec": t["end"],
    }
    if asset_b:
        scene["media_b"] = {"asset_id": asset_b, "trim_start_frames": cfg.pop("split_b_frame", 30)}
    if "split" in cfg:
        scene["split"] = cfg.pop("split")
    for k in list(cfg):
        if k not in ("kicker", "title", "caption"):
            cfg.pop(k)
    scenes.append(scene)

storyboard = {
    "channel_id": "ch-51", "job_id": "penalties-reference-led", "topic_slug": "penalties-reference-led",
    "title": "One Chance, Two Values: Why Penalties Pay More", "fps": 30, "width": 1920, "height": 1080,
    "script_path": "data/rival-lines/penalties-reference-led/script.json",
    "voiceover": {"path": "data/rival-lines/penalties-reference-led/public/voiceover.mp3"},
    "assets": assets, "scenes": scenes,
    "editorial_note": "All match footage is rights-verified CC material used as labelled illustration; no named incident or player is claimed.",
}
(JOB / "storyboard.json").write_text(json.dumps(storyboard, indent=2) + "\n", encoding="utf-8")
print(f"built {len(scenes)} scenes, {clock:.1f}s voiceover -> {JOB}")
