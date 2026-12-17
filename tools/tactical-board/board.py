"""Render tactical boards from StatsBomb open data (events + 360 freeze frames) with mplsoccer (MIT).

Usage: python board.py SPEC.json EVENTS.json THREE_SIXTY.json OUT_DIR

Every drawn mark comes from an event or a 360 freeze-frame record. Nothing is interpolated or invented.
Writes one PNG per beat, narration.json (text per beat, resolved from event fields) and script-map.json
(beat -> script text -> StatsBomb event ids/indexes), which ties each diagram to its script passage.
"""
import json, re, sys, os
import numpy as np
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from mplsoccer import VerticalPitch

BG = "#0e1216"; LINE = "#7f8a93"; INK = "#f1f1ec"; DIM = "#9aa4ab"; GOLD = "#e8c547"
TEAM_COL = {"focus": "#4aa3ff", "other": "#e8594a"}


def load(p):
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def clock(e):
    return f"{e['minute']}:{e['second']:02d}"


def resolve(text, by_idx):
    def sub(m):
        idx, field = int(m.group(1)), m.group(2)
        e = by_idx[idx]
        if field == "player": return e["player"]["name"].split()[-1] if e["player"]["name"].count(" ") else e["player"]["name"]
        if field == "recipient": return e["pass"]["recipient"]["name"].split()[-1]
        if field == "clock": return clock(e)
        if field == "min": return str(e["minute"] + 1)
        if field == "ord":
            n = e["minute"] + 1
            return f"{n}{'th' if 10 <= n % 100 <= 20 else {1: 'st', 2: 'nd', 3: 'rd'}.get(n % 10, 'th')}"
        if field == "xg": return f"{e['shot']['statsbomb_xg']:.2f}"
        if field == "x": return f"{e['location'][0]:.1f}"
        if field == "endx": return f"{e['pass']['end_location'][0]:.1f}"
        raise KeyError(field)
    return re.sub(r"\{(\d+)\.(\w+)\}", sub, text)


def last(n):
    parts = n.split()
    return parts[-1]


EVT_LABEL = {"Ball Receipt*": "Receives the ball", "Pass": "Pass", "Shot": "Shot", "Carry": "Carry", "Pressure": "Pressure"}


def draw_beat(beat, spec, by_idx, t360, out, pre=False):
    fig = plt.figure(figsize=(10.8, 19.2), dpi=100, facecolor=BG)
    pitch = VerticalPitch(pitch_type="statsbomb", half=True, pitch_color=BG, line_color=LINE,
                          linewidth=2, goal_type="box", pad_bottom=2, pad_top=2, pad_left=2, pad_right=2)
    ax = fig.add_axes([0.03, 0.27, 0.94, 0.46]); pitch.draw(ax=ax); ax.set_anchor("C")
    focus = spec["focus_team"]
    main_idx = beat["event"]; me = by_idx[main_idx]
    # earlier events in the chain, faint
    for i in beat.get("trail", []):
        e = by_idx[i]
        if e["type"]["name"] == "Pass":
            s, t = e["location"], e["pass"]["end_location"]
            pitch.arrows(s[0], s[1], t[0], t[1], ax=ax, color=TEAM_COL["focus"], alpha=0.55, width=3.5, headwidth=4, headlength=4, zorder=2)
    who_name = me.get("player", {}).get("name", "")
    fz = t360.get(me["id"])
    if fz:
        va = np.array(fz["visible_area"]).reshape(-1, 2)
        pitch.polygon([va], ax=ax, color="#ffffff", alpha=0.05, zorder=1)
        for p in fz["freeze_frame"]:
            x, y = p["location"]
            col = TEAM_COL["focus"] if p["teammate"] == (me["team"]["name"] == focus) else TEAM_COL["other"]
            if p["teammate"] and me["team"]["name"] != focus: col = TEAM_COL["other"]
            if p.get("actor"):
                pitch.scatter(x, y, ax=ax, s=900, c=col, edgecolors="white", linewidths=4, zorder=5)
                if who_name:
                    pitch.annotate(last(who_name), (x, y), xytext=(x - 3.2, y), ax=ax, color=INK, fontsize=22, fontweight="bold", ha="center", va="center", zorder=7)
            elif p.get("keeper"):
                pitch.scatter(x, y, ax=ax, s=520, c=col, marker="s", edgecolors=INK, linewidths=2, zorder=4)
            else:
                pitch.scatter(x, y, ax=ax, s=520, c=col, edgecolors=BG, linewidths=1.5, zorder=3, alpha=0.95)
    xs = [me["location"][0]] + [by_idx[i]["location"][0] for i in beat.get("trail", [])]
    if fz: xs += [q["location"][0] for q in fz["freeze_frame"]]
    ys = [me["location"][1]] + [by_idx[i]["location"][1] for i in beat.get("trail", [])]
    if fz: ys += [q["location"][1] for q in fz["freeze_frame"]]
    ax.set_ylim(max(60.0, min(xs) - 7), 121.5)
    lo, hi = max(0.0, min(ys) - 8), min(80.0, max(ys) + 8)
    if hi - lo < 44: mid = (hi + lo) / 2; lo, hi = max(0.0, mid - 22), min(80.0, mid + 22)
    if hi - lo > 60:
        ay = me['location'][1]; lo, hi = max(0.0, ay - 30), min(80.0, ay + 30)
        if hi - lo < 60: lo, hi = (0.0, 60.0) if lo == 0.0 else (20.0, 80.0)
    x0, x1 = ax.get_xlim()
    ax.set_xlim((hi, lo) if x0 > x1 else (lo, hi))
    # current event mark (the 'pre' frame leaves it out so the arrow appears mid-beat)
    if pre:
        pass
    elif me["type"]["name"] == "Pass":
        s, t = me["location"], me["pass"]["end_location"]
        pitch.arrows(s[0], s[1], t[0], t[1], ax=ax, color=GOLD, width=5, headwidth=6, headlength=6, zorder=6)
    elif me["type"]["name"] == "Shot":
        s = me["location"]; t = me["shot"]["end_location"]
        pitch.arrows(s[0], s[1], t[0], t[1], ax=ax, color=GOLD, width=5, headwidth=6, headlength=6, zorder=6)
    who = me.get("player", {}).get("name", "")
    fig.text(0.5, 0.945, spec["title"], ha="center", va="center", color=INK, fontsize=34, fontweight="bold")
    fig.text(0.5, 0.905, spec["subtitle"], ha="center", va="center", color=DIM, fontsize=24)
    fig.text(0.5, 0.855, f"{beat['label']}", ha="center", va="center", color=GOLD, fontsize=30, fontweight="bold")
    fig.text(0.5, 0.82, f"{me['period']}H {clock(me)}  ·  {EVT_LABEL.get(me['type']['name'], me['type']['name'])}  ·  {last(who) if who else ''}", ha="center", va="center", color=INK, fontsize=24)
    fig.text(0.12, 0.225, "●", ha="left", va="center", color=TEAM_COL["focus"], fontsize=26)
    fig.text(0.16, 0.225, focus, ha="left", va="center", color=INK, fontsize=24)
    fig.text(0.38, 0.225, "●", ha="left", va="center", color=TEAM_COL["other"], fontsize=26)
    fig.text(0.42, 0.225, "Opponent", ha="left", va="center", color=INK, fontsize=24)
    fig.text(0.65, 0.225, "■", ha="left", va="center", color=TEAM_COL["other"], fontsize=24)
    fig.text(0.69, 0.225, "Goalkeeper", ha="left", va="center", color=INK, fontsize=24)
    fig.text(0.12, 0.185, "○", ha="left", va="center", color="white", fontsize=26)
    fig.text(0.16, 0.185, "On the ball", ha="left", va="center", color=INK, fontsize=24)
    fig.text(0.38, 0.185, "Gold arrow: this action", ha="left", va="center", color=GOLD, fontsize=24)
    fig.text(0.5, 0.115, "StatsBomb event and 360 data. Only players in camera view are shown.",
             ha="center", va="center", color=DIM, fontsize=19)
    fig.text(0.5, 0.093, "Data: StatsBomb open data", ha="center", va="center", color=DIM, fontsize=19)
    fig.savefig(out, facecolor=BG)
    plt.close(fig)


def main():
    spec_p, ev_p, t_p, out = sys.argv[1:5]
    spec = load(spec_p); ev = load(ev_p); t360 = {x["event_uuid"]: x for x in load(t_p)}
    by_idx = {e["index"]: e for e in ev}
    os.makedirs(out, exist_ok=True)
    narr, smap = [], []
    for b in spec["beats"]:
        png = os.path.join(out, f"{b['id']}.png")
        draw_beat(b, spec, by_idx, t360, png)
        draw_beat(b, spec, by_idx, t360, os.path.join(out, f"{b['id']}_pre.png"), pre=True)
        text = resolve(b["text"], by_idx)
        ids = [b["event"]] + b.get("trail", [])
        narr.append({"id": b["id"], "text": text})
        smap.append({"beat": b["id"], "script": text, "image": os.path.basename(png),
                     "event_indexes": ids, "event_uuids": [by_idx[i]["id"] for i in ids],
                     "has_360_frame": by_idx[b["event"]]["id"] in t360})
    json.dump({"beats": narr}, open(os.path.join(out, "narration.json"), "w"), indent=1, ensure_ascii=False)
    json.dump({"match_id": spec["match_id"], "map": smap}, open(os.path.join(out, "script-map.json"), "w"), indent=1, ensure_ascii=False)
    print("beats", len(narr))


if __name__ == "__main__":
    main()
