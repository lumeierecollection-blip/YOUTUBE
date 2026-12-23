#!/usr/bin/env python3
"""Competitor long-form window scan: every public upload a channel's catalogued reference channels published inside a date window,
with public stats from the OFFICIAL YouTube Data API v3 (the same YOUTUBE_API_KEY secret youtube_meta.py uses). Metadata only: no video,
audio, cookies, accounts, proxies or scraping. Nothing is invented: a value the API does not return is written as null and listed in the
missing-data report.

usage: competitor_window.py <channel_key> <start YYYY-MM-DD> <end YYYY-MM-DD> <outdir>

Where the reference channels come from (no hand-typed list):
  reverse-engineering/reference-videos.json -> the catalogued reference video of each reference channel for <channel_key>;
  videos.list on that video gives the channel id (1 unit); docs/longform/research/competitors.json is only a cross-check.

Classification (rules, printed in the report):
  long-form  = duration > 180 s. YouTube Shorts can be up to 3 minutes (since 15 Oct 2024), so anything <= 180 s is excluded from the
               primary comparison as "possible Short" rather than guessed at. No /shorts/ URL probing.
  livestream = snippet.liveBroadcastContent is live/upcoming (excluded), or liveStreamingDetails present AND (title says live/stream OR
               duration > 4 h) (excluded). Other videos with liveStreamingDetails are premieres or past streams the API cannot tell apart:
               kept in the primary table and flagged "premiere_or_stream".

Scores (all per reference channel, never across channels):
  baseline_median   = median lifetime views of that channel's 30 most recent long-form uploads published BEFORE the window start
                      (all >= 30 days old, so mostly mature). Counted from what the API returned; fewer than 30 is reported.
  outlier_x         = views / baseline_median. Conservative for young uploads: a 3-day-old video has had less time, so a high
                      outlier_x on a young video is understated, never inflated.
  views_per_day     = views / age in days (fractional, collection time minus publish time, minimum 0.5 d).
  vpd_ratio         = views_per_day / median views_per_day of the same baseline set. Biased in FAVOUR of young uploads (views are
                      front-loaded); reported, but recommendations lean on outlier_x and within-window rank.
  window_rank       = rank by views_per_day among that channel's own long-form uploads in the window.
Quota: about 1 unit per call (channels.list, playlistItems.list, videos.list); no search.list (100 units) is used.
"""
import datetime as dt, json, os, pathlib, re, statistics, sys, urllib.error, urllib.parse, urllib.request

ROOT = pathlib.Path(__file__).resolve().parents[2]
KEY = os.environ.get("YOUTUBE_API_KEY", "")
API = "https://www.googleapis.com/youtube/v3/"
UA = {"User-Agent": "re-pipeline-competitor-window/1.0"}
UNITS = {"n": 0}


def api(endpoint, **params):
    params["key"] = KEY
    UNITS["n"] += 1
    req = urllib.request.Request(API + endpoint + "?" + urllib.parse.urlencode(params), headers=UA)
    return json.loads(urllib.request.urlopen(req, timeout=30).read())


def iso_dur(v):
    m = re.match(r"^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$", v or "")
    if not m:
        return None
    d, h, mi, s = (int(x or 0) for x in m.groups())
    return d * 86400 + h * 3600 + mi * 60 + s


def norm(s):
    return re.sub(r"[^a-z0-9]", "", (s or "").lower())


def as_int(x):
    return int(x) if x is not None and str(x).isdigit() else None


# ---------------- topic / title rules (title + tags only; never claimed as watching the video) ----------------
TOPICS = [  # title only, whole words; first match wins (most specific first). Tags are NOT used: channels stuff them with misspelt brand names.
    ("black holes & neutron stars", r"\b(black holes?|neutron stars?|magnetars?|pulsars?|event horizon|quasars?|singularit\w*)\b"),
    ("interstellar objects, comets & asteroids", r"\b(interstellar|3i/atlas|atlas|oumuamua|comets?|asteroids?|meteors?|meteorites?)\b"),
    ("alien life & exoplanets", r"\b(aliens?|extraterrestrial|exoplanets?|habitable|life on|life beyond|biosignatures?|seti|fermi|technosignatures?|ufos?|uap)\b"),
    ("stars, supernovae & the sun", r"\b(sun|solar|stars?|supernovae?|hypernovae?|red giants?|white dwarfs?|betelgeuse|novae?)\b"),
    ("solar system planets & moons", r"\b(mercury|venus|mars|jupiter'?s?|saturn'?s?|uranus|neptune|pluto|planet nine|moons?|europa|titan|enceladus|ganymede|solar system)\b"),
    ("galaxies & cosmic structure", r"\b(galax\w*|milky way|andromeda|voids?|great attractor|clusters?|super ?structures?)\b"),
    ("end / fate of the universe", r"\b(end of (the )?universe|heat death|big rip|big crunch|fate of the universe|vacuum decay)\b"),
    ("cosmology & the early universe", r"\b(big bang|early universe|cosmic|cosmolog\w*|dark matter|dark energy|multiverse|expan\w+|observable universe|hubble tension|universe'?s?|empty space|vacuum)\b"),
    ("rockets, missions & telescopes", r"\b(nasa|esa|spacex|starship|falcon \d+|rockets?|missions?|probes?|voyager|webb|jwst|telescopes?|rovers?|artemis|apollo|astronauts?|space stations?|iss|launch\w*|satellites?|space weapons?|space program)\b"),
]
SPACE = r"\b(space|universe|cosmos|cosmic|astronom\w*|astrophysic\w*|planets?|stars?|galax\w*|nasa|esa|spacex|rockets?|telescopes?|orbit\w*|moons?|sun|solar|black holes?|nebula\w*|supernovae?|comets?|asteroids?|interstellar|alien|exoplanets?|mars|venus|jupiter|saturn|neptune|uranus|europa)\b"
NEWS = r"\b(2025|2026|2027)\b|just (found|discovered|detected|announced|confirmed|happened)|\bnew(ly)?\b|discover(ed|y)|detected|confirm(ed|s)|announc|breaking|finally|first ever|update|latest|revealed|what we know|so far|cancel\w*|retir\w*|verdict|right now|this week|images? (from|show)|nasa (says|finds|confirms)|webb (finds|found|sees|saw)"
HYPO = r"what (if|would|happens|will happen)|\bif (you|we|the|earth|a|an)\b|could (we|you|it|life|humans)|would (you|we|it)|imagine|how long (would|could|until)|survive|simulat"


def classify(title, tags):
    t = (title or "").lower()
    topic = next((name for name, rx in TOPICS if re.search(rx, t)), "unclassified (title names no space subject)")
    subject = "hypothetical" if re.search(HYPO, t) else "news-driven" if re.search(NEWS, t) else "evergreen"
    feats = []
    if re.search(r"^what if|what (would|happens)", t): feats.append("what-if question")
    elif t.strip().endswith("?"): feats.append("question")
    if re.search(r"^(how|why)\b", t): feats.append("how/why")
    if re.search(r"\d", t): feats.append("number")
    if re.search(r"\b(biggest|largest|smallest|most|strangest|scariest|weirdest|terrifying|insane|craziest|fastest|oldest|deadliest)\b", t): feats.append("superlative/intensity")
    if re.search(r"\b(no one|nobody|never|secret|hidden|mystery|truth|really|actually|finally|impossible|shouldn.t|strange|weird|unexpected)\b", t): feats.append("curiosity-gap word")
    if re.search(r"\b[A-Z]{3,}\b", title or "") and not re.search(r"\b(NASA|ESA|JWST|ISS|SETI|USA|UFO|DNA)\b", title or ""): feats.append("ALL-CAPS word")
    if ":" in (title or "") or " - " in (title or "") or "|" in (title or ""): feats.append("two-part (colon/dash)")
    if re.search(r"\b(you|your)\b", t): feats.append("second person")
    return topic, subject, feats or ["plain statement"]


def main():
    ck, start, end, out = sys.argv[1], sys.argv[2], sys.argv[3], pathlib.Path(sys.argv[4])
    out.mkdir(parents=True, exist_ok=True)
    now = dt.datetime.now(dt.timezone.utc)
    t0 = dt.datetime.fromisoformat(start).replace(tzinfo=dt.timezone.utc)
    t1 = dt.datetime.fromisoformat(end).replace(tzinfo=dt.timezone.utc) + dt.timedelta(days=1)  # end date inclusive
    limits, missing = [], []
    refs = [r for r in json.load(open(ROOT / "reverse-engineering/reference-videos.json"))["videos"] if r.get("channel_key") == ck]
    comp = {}
    try:
        for c in json.load(open(ROOT / "docs/longform/research/competitors.json"))["channels"]:
            comp[norm(c["channel"])[:10]] = c
    except Exception as e:
        limits.append(f"competitors.json not readable for the cross-check: {e}")
    status = {"channel_key": ck, "window": [start, end], "collected_at": now.isoformat(timespec="seconds"), "api_key_present": bool(KEY)}
    if not KEY:
        status["result"] = "BLOCKED"; status["reason"] = "no YOUTUBE_API_KEY secret in this run: no stats can be collected, nothing is estimated"
        json.dump(status, open(out / "status.json", "w"), indent=1); print(status); return 0
    if not refs:
        status["result"] = "FAIL"; status["reason"] = f"no catalogued reference videos for channel_key {ck}"
        json.dump(status, open(out / "status.json", "w"), indent=1); print(status); return 1

    channels, rows, excluded = [], [], []
    for ref in refs:
        ch = {"reference_channel": ref["reference_channel"], "catalogued_reference_video": ref["video_id"], "status": "FAIL", "notes": []}
        channels.append(ch)
        try:
            it = api("videos", part="snippet", id=ref["video_id"]).get("items", [])
            if not it:
                ch["status"] = "BLOCKED"; ch["notes"].append("catalogued reference video not returned by the API (private/removed)"); continue
            cid = it[0]["snippet"]["channelId"]
            c = api("channels", part="snippet,statistics,contentDetails", id=cid)["items"][0]
            st = c.get("statistics", {})
            ch.update(channel_id=cid, api_title=c["snippet"]["title"], handle=c["snippet"].get("customUrl"),
                      subscribers=None if st.get("hiddenSubscriberCount") else as_int(st.get("subscriberCount")),
                      channel_video_count=as_int(st.get("videoCount")))
            if ch["subscribers"] is None: missing.append(f"{ch['reference_channel']}: subscriber count hidden")
            x = comp.get(norm(ref["reference_channel"])[:10])
            ch["competitors_json_cid_match"] = (x["cid"] == cid) if x else None
            if x and x["cid"] != cid: ch["notes"].append(f"competitors.json lists a different id ({x['cid']}); the API-resolved id from the catalogued video is used")
            if norm(c["snippet"]["title"])[:8] != norm(ref["reference_channel"])[:8]:
                ch["notes"].append(f"API title '{c['snippet']['title']}' differs from the catalogue name")
            pl = c["contentDetails"]["relatedPlaylists"]["uploads"]
            # walk the uploads playlist (newest first) until we have the window plus 30 pre-window long-form uploads (cap 8 pages)
            ids, tok, pages, pre_long_seen = [], "", 0, 0
            while pages < 8:
                p = api("playlistItems", part="contentDetails", playlistId=pl, maxResults=50, **({"pageToken": tok} if tok else {}))
                pages += 1
                batch = [i["contentDetails"]["videoId"] for i in p.get("items", [])]
                ids += batch
                vids = api("videos", part="snippet,statistics,contentDetails,liveStreamingDetails", id=",".join(batch)).get("items", []) if batch else []
                for v in vids:
                    v["_dur"] = iso_dur(v.get("contentDetails", {}).get("duration"))
                    v["_pub"] = dt.datetime.fromisoformat(v["snippet"]["publishedAt"].replace("Z", "+00:00"))
                    ch.setdefault("_videos", []).append(v)
                    if v["_pub"] < t0 and (v["_dur"] or 0) > 180 and v["snippet"].get("liveBroadcastContent", "none") == "none": pre_long_seen += 1
                tok = p.get("nextPageToken", "")
                if not tok or pre_long_seen >= 30: break
            ch["playlist_pages_read"] = pages
            vs = ch.pop("_videos", [])
            if len(ids) != len(vs): ch["notes"].append(f"playlist listed {len(ids)} ids, videos.list returned {len(vs)} (private/removed skipped)")

            def is_live(v):
                lbc = v["snippet"].get("liveBroadcastContent", "none")
                if lbc in ("live", "upcoming"): return "live/upcoming broadcast"
                if v.get("liveStreamingDetails") and (re.search(r"\blive\b|stream", v["snippet"]["title"].lower()) or (v["_dur"] or 0) > 4 * 3600):
                    return "past livestream (title says live/stream or > 4 h)"
                return None

            base = sorted([v for v in vs if v["_pub"] < t0 and (v["_dur"] or 0) > 180 and not is_live(v)], key=lambda v: v["_pub"], reverse=True)[:30]
            bviews = [as_int(v.get("statistics", {}).get("viewCount")) for v in base]
            bviews = [b for b in bviews if b is not None]
            bvpd = [as_int(v["statistics"]["viewCount"]) / max(0.5, (now - v["_pub"]).total_seconds() / 86400) for v in base if as_int(v.get("statistics", {}).get("viewCount")) is not None]
            ch["baseline_n"] = len(bviews)
            ch["baseline_median_views"] = round(statistics.median(bviews)) if bviews else None
            ch["baseline_median_vpd"] = round(statistics.median(bvpd), 1) if bvpd else None
            ch["baseline_oldest"] = base[-1]["_pub"].date().isoformat() if base else None
            ch["baseline_newest"] = base[0]["_pub"].date().isoformat() if base else None
            if len(bviews) < 30: limits.append(f"{ch['reference_channel']}: baseline has {len(bviews)} pre-window long-form uploads, not 30 (read {pages} playlist pages)")
            win = [v for v in vs if t0 <= v["_pub"] < t1]
            oldest_listed = min((v["_pub"] for v in vs), default=None)
            if oldest_listed and oldest_listed >= t0: limits.append(f"{ch['reference_channel']}: playlist pages read do not reach the window start; window may be incomplete")
            for v in win:
                sn, st2 = v["snippet"], v.get("statistics", {})
                age = max(0.5, (now - v["_pub"]).total_seconds() / 86400)
                views = as_int(st2.get("viewCount"))
                rec = {"video_id": v["id"], "title": sn["title"], "url": f"https://www.youtube.com/watch?v={v['id']}", "reference_channel": ch["reference_channel"],
                       "channel_id": cid, "published_at": sn["publishedAt"], "upload_date": sn["publishedAt"][:10], "duration_s": v["_dur"],
                       "duration": (f"{v['_dur']//3600}:{v['_dur']%3600//60:02d}:{v['_dur']%60:02d}" if v["_dur"] is not None else None),
                       "views": views, "likes": as_int(st2.get("likeCount")), "comments": as_int(st2.get("commentCount")),
                       "age_days": round(age, 2), "views_per_day": round(views / age, 1) if views is not None else None,
                       "views_per_subscriber": round(views / ch["subscribers"], 4) if views is not None and ch.get("subscribers") else None,
                       "baseline_median_views": ch["baseline_median_views"],
                       "outlier_x": round(views / ch["baseline_median_views"], 2) if views is not None and ch["baseline_median_views"] else None,
                       "vpd_ratio": round(views / age / ch["baseline_median_vpd"], 2) if views is not None and ch["baseline_median_vpd"] else None,
                       "premiere_or_stream": bool(v.get("liveStreamingDetails")), "tags": sn.get("tags"), "default_audio_language": sn.get("defaultAudioLanguage"),
                       "thumbnail_url": (sn.get("thumbnails", {}).get("maxres") or sn.get("thumbnails", {}).get("high") or {}).get("url")}
                for k in ("views", "likes", "comments"):
                    if rec[k] is None: missing.append(f"{rec['video_id']} ({ch['reference_channel']}): {k} not returned (hidden or disabled)")
                rec["topic_category"], rec["subject_type"], rec["title_structure"] = classify(sn["title"], sn.get("tags"))
                rec["description_start"] = (sn.get("description") or "")[:500]
                rec["on_niche_space"] = bool(re.search(SPACE, (sn["title"] + " " + rec["description_start"]).lower()))
                rec["too_young"] = age < 3
                why = "possible Short (<= 180 s)" if (v["_dur"] or 0) <= 180 else is_live(v)
                if why: rec["excluded_reason"] = why; excluded.append(rec)
                else: rows.append(rec)
            ch["window_uploads_total"] = len(win)
            ch["window_long_form"] = sum(1 for r in rows if r["channel_id"] == cid)
            ch["status"] = "PASS"
        except urllib.error.HTTPError as e:
            body = e.read()[:300].decode("utf-8", "replace")
            ch["status"] = "BLOCKED" if e.code == 403 else "FAIL"; ch["notes"].append(f"Data API HTTP {e.code}: {body}")
        except Exception as e:
            ch["notes"].append(f"error: {str(e)[:200]}")

    # within-channel window rank by views/day
    for ch in channels:
        mine = sorted([r for r in rows if r["channel_id"] == ch.get("channel_id")], key=lambda r: -(r["views_per_day"] or 0))
        for i, r in enumerate(mine, 1): r["window_rank_in_channel"] = f"{i}/{len(mine)}"
        vpds = [r["views_per_day"] for r in mine if r["views_per_day"] is not None]
        ch["window_median_vpd"] = round(statistics.median(vpds), 1) if vpds else None
        ox = [r["outlier_x"] for r in mine if r["outlier_x"] is not None]
        ch["window_median_outlier_x"] = round(statistics.median(ox), 2) if ox else None
        ch["window_above_baseline"] = sum(1 for x in ox if x >= 1)
    rows.sort(key=lambda r: (-(r["outlier_x"] or 0), -(r["views_per_day"] or 0)))
    for i, r in enumerate(rows, 1): r["rank_outlier_x"] = i
    for i, r in enumerate(sorted(rows, key=lambda r: -(r["views_per_day"] or 0)), 1): r["rank_views_per_day"] = i
    for i, r in enumerate(sorted(rows, key=lambda r: -(r["views"] or 0)), 1): r["rank_raw_views"] = i

    # topics: aggregate by category
    # topic, subject and title statistics use only on-niche (space) uploads at least 3 days old: a younger upload has no settled number yet,
    # and a reference channel's off-topic video (Kurzgesagt covers all science) says nothing about space topics. Both stay in the ranked table.
    scored = [r for r in rows if r["on_niche_space"] and not r["too_young"]]
    top10 = [{"rank": i, "subject": r["title"], "channel": r["reference_channel"], "topic_category": r["topic_category"], "subject_type": r["subject_type"], "outlier_x": r["outlier_x"],
              "views": r["views"], "views_per_day": r["views_per_day"], "age_days": r["age_days"], "url": r["url"]} for i, r in enumerate(scored[:10], 1)]
    cats = {}
    for r in scored: cats.setdefault(r["topic_category"], []).append(r)
    topics = []
    for name, L in cats.items():
        ox = [r["outlier_x"] for r in L if r["outlier_x"] is not None]
        vr = [r["vpd_ratio"] for r in L if r["vpd_ratio"] is not None]
        topics.append({"topic_category": name, "videos": len(L), "channels": sorted({r["reference_channel"] for r in L}),
                       "median_outlier_x": round(statistics.median(ox), 2) if ox else None, "max_outlier_x": max(ox) if ox else None,
                       "share_above_channel_baseline": round(sum(1 for x in ox if x >= 1) / len(ox), 2) if ox else None,
                       "median_vpd_ratio": round(statistics.median(vr), 2) if vr else None,
                       "examples": [{"title": r["title"], "channel": r["reference_channel"], "outlier_x": r["outlier_x"], "views": r["views"], "age_days": r["age_days"]} for r in sorted(L, key=lambda r: -(r["outlier_x"] or 0))[:3]]})
    topics.sort(key=lambda t: (-(t["median_outlier_x"] or 0), -t["videos"]))
    subj = {}
    for r in scored: subj.setdefault(r["subject_type"], []).append(r["outlier_x"])
    subj = {k: {"videos": len(v), "median_outlier_x": round(statistics.median([x for x in v if x is not None]), 2) if any(x is not None for x in v) else None} for k, v in subj.items()}
    feats = {}
    for r in scored:
        for f in r["title_structure"]: feats.setdefault(f, []).append(r["outlier_x"])
    feats = {k: {"videos": len(v), "median_outlier_x": round(statistics.median([x for x in v if x is not None]), 2) if any(x is not None for x in v) else None} for k, v in sorted(feats.items(), key=lambda kv: -len(kv[1]))}
    status.update(result="PASS" if all(c["status"] == "PASS" for c in channels) else "PARTIAL", api_units_used=UNITS["n"], channels=len(channels),
                  long_form_in_window=len(rows), scored_on_niche_3d_plus=len(scored), excluded_in_window=len(excluded))
    data = {"status": status, "rules": __doc__, "channels": channels, "videos": rows, "excluded": excluded, "top10": top10, "topics": topics,
            "subject_types": subj, "title_features": feats, "limitations": limits, "missing_data": missing}
    json.dump(data, open(out / "competitor-window.json", "w"), indent=1, default=str)
    cols = ["rank_outlier_x", "rank_views_per_day", "rank_raw_views", "reference_channel", "upload_date", "duration", "views", "likes", "comments", "age_days", "views_per_day",
            "views_per_subscriber", "baseline_median_views", "outlier_x", "vpd_ratio", "window_rank_in_channel", "topic_category", "subject_type", "premiere_or_stream", "title", "url"]
    import csv
    with open(out / "competitor-window.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow(cols + ["title_structure"])
        for r in rows: w.writerow([r.get(c) for c in cols] + ["; ".join(r["title_structure"])])
    fmt = lambda n: "n/a" if n is None else f"{n:,}" if isinstance(n, int) else f"{n:,.2f}" if isinstance(n, float) else str(n)
    md = [f"# Competitor long-form window: {ck}, {start} to {end}", "", f"Collected {status['collected_at']} from the YouTube Data API v3 (metadata only). API units used: {UNITS['n']}. Result: **{status['result']}**.", "",
          "## Channels", "", "| reference channel | channel id | subscribers | window uploads (all) | long-form in window | baseline n | baseline median views | baseline window | window median outlier_x | at/above baseline | status |", "|---|---|---|---|---|---|---|---|---|---|---|"]
    for c in channels:
        md.append(f"| {c['reference_channel']} | {c.get('channel_id','')} | {fmt(c.get('subscribers'))} | {c.get('window_uploads_total','n/a')} | {c.get('window_long_form','n/a')} | {c.get('baseline_n','n/a')} | {fmt(c.get('baseline_median_views'))} | {c.get('baseline_oldest')}..{c.get('baseline_newest')} | {fmt(c.get('window_median_outlier_x'))} | {c.get('window_above_baseline','n/a')} | {c['status']} {'; '.join(c['notes'])[:120]} |")
    md += ["", "## Long-form videos ranked by outlier_x (views / channel's pre-window median)", "", "| # | channel | uploaded | length | views | likes | comments | age d | views/day | views/sub | outlier_x | vpd_ratio | rank in channel | topic | subject | title |", "|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|"]
    for r in rows:
        md.append(f"| {r['rank_outlier_x']} | {r['reference_channel']} | {r['upload_date']} | {r['duration']} | {fmt(r['views'])} | {fmt(r['likes'])} | {fmt(r['comments'])} | {r['age_days']} | {fmt(r['views_per_day'])} | {fmt(r['views_per_subscriber'])} | {fmt(r['outlier_x'])} | {fmt(r['vpd_ratio'])} | {r.get('window_rank_in_channel')} | {r['topic_category']} | {r['subject_type']}{' (premiere/stream)' if r['premiere_or_stream'] else ''}{' **OFF-NICHE**' if not r['on_niche_space'] else ''}{' **<3 d old**' if r['too_young'] else ''} | [{r['title']}]({r['url']}) |")
    md += ["", f"## Top 10 on-niche uploads (space subject, >= 3 days old; {len(scored)} qualify)", ""] + [f"{t['rank']}. {t['subject']} ({t['channel']}, {t['topic_category']}, {t['subject_type']}): outlier_x {fmt(t['outlier_x'])}, {fmt(t['views'])} views in {t['age_days']} d" for t in top10]
    md += ["", "## Topic categories (title rules; on-niche, >= 3 days old)", "", "| topic | videos | channels | median outlier_x | max | share at/above baseline | median vpd_ratio |", "|---|---|---|---|---|---|---|"]
    for t in topics: md.append(f"| {t['topic_category']} | {t['videos']} | {', '.join(t['channels'])} | {fmt(t['median_outlier_x'])} | {fmt(t['max_outlier_x'])} | {fmt(t['share_above_channel_baseline'])} | {fmt(t['median_vpd_ratio'])} |")
    md += ["", "## Subject type", ""] + [f"- {k}: {v['videos']} videos, median outlier_x {fmt(v['median_outlier_x'])}" for k, v in subj.items()]
    md += ["", "## Title features", ""] + [f"- {k}: {v['videos']} videos, median outlier_x {fmt(v['median_outlier_x'])}" for k, v in feats.items()]
    md += ["", "## Excluded from the primary comparison", ""] + [f"- {r['reference_channel']} {r['upload_date']} {r['duration']} {fmt(r['views'])} views: {r['title']} ({r['excluded_reason']}) {r['url']}" for r in excluded]
    md += ["", "## Limitations", ""] + [f"- {x}" for x in limits] + ["- Topic, subject type and title structure are rules on the title (and tags as fallback); nobody watched these videos.",
           "- outlier_x understates young uploads; vpd_ratio overstates them. Neither predicts a video's final views.",
           "- Subscriber counts are rounded by YouTube (3 significant figures).", "- Premieres and past streams cannot be told apart through the API; see the premiere_or_stream flag."]
    md += ["", "## Missing data", ""] + ([f"- {x}" for x in missing] or ["- none: every field requested was returned"])
    (out / "competitor-window.md").write_text("\n".join(md) + "\n")
    json.dump(status, open(out / "status.json", "w"), indent=1)
    print("\n".join(md[:12])); print(json.dumps(status))
    return 1 if status["result"] == "FAIL" else 0


if __name__ == "__main__":
    sys.exit(main())
