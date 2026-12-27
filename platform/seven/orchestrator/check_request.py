#!/usr/bin/env python3
"""Validate one seven-channel make request before anything renders.

Usage: check_request.py <request.json> <report.json> [github_output_file]
Checks: JSON schema (request.schema.json), request_id/folder/fields agree, format matches slot kind, a long-form slot falls on
the channel's weekly day (calendar.json), the route is the channel's registered route, every referenced file exists inside the
request folder, test requests carry the "[TEST private]" title prefix. Exit 0 = pass, 1 = fail (report says why).
"""
import json, pathlib, sys, datetime
import jsonschema

HERE = pathlib.Path(__file__).resolve().parent
SEVEN = HERE.parent
TEST_PREFIX = "[TEST private]"


def main():
    req_path = pathlib.Path(sys.argv[1]).resolve()
    report_path = pathlib.Path(sys.argv[2])
    gh_out = sys.argv[3] if len(sys.argv) > 3 else None
    errors, warnings = [], []
    reg = json.loads((HERE / "channels.json").read_text(encoding="utf-8"))
    cal = json.loads((SEVEN / "calendar.json").read_text(encoding="utf-8"))
    try:
        req = json.loads(req_path.read_text(encoding="utf-8"))
    except Exception as e:  # noqa: BLE001
        req = {}
        errors.append(f"request.json is not valid JSON: {e}")
    if req:
        schema = json.loads((HERE / "request.schema.json").read_text(encoding="utf-8"))
        for err in sorted(jsonschema.Draft202012Validator(schema).iter_errors(req), key=lambda e: list(e.path)):
            errors.append(f"schema: {'/'.join(map(str, err.path)) or '(root)'}: {err.message}")

    ch_key = req.get("channel")
    ch = reg["channels"].get(ch_key or "", {})
    slot = req.get("slot") or {}
    fmt = req.get("format")
    route_key = ch.get("route")
    route = reg["routes"].get(route_key or "", {})
    folder = req_path.parent
    if not errors:
        # request_id and folder: seven-requests/<date>/<channel>/<kind>/request.json
        rid = f"{slot['date']}-{ch_key}-{slot['kind']}"
        if req["request_id"] != rid:
            errors.append(f"request_id {req['request_id']} does not match fields ({rid})")
        parts = folder.parts[-3:]
        if list(parts) != [slot["date"], ch_key, slot["kind"]]:
            errors.append(f"request folder .../{'/'.join(parts)} must be seven-requests/{slot['date']}/{ch_key}/{slot['kind']}")
        try:
            datetime.date.fromisoformat(slot["date"])
        except ValueError:
            errors.append(f"slot.date {slot['date']} is not a real date")
        if fmt == "short" and slot["kind"] not in ("morning", "evening"):
            errors.append("format short needs slot kind morning or evening")
        if fmt == "long" and slot["kind"] != "long":
            errors.append("format long needs slot kind long")
        if fmt == "long" and not errors:
            day = datetime.date.fromisoformat(slot["date"]).strftime("%A").lower()
            if ch_key not in cal["longform"]["weekly"].get(day, []):
                errors.append(f"{ch_key} has no long-form slot on {day} {slot['date']} (calendar.json weekly map)")
        if req.get("route") and req["route"] != route_key:
            errors.append(f"route {req['route']} is not {ch_key}'s registered route {route_key}")
        specs = req["files"]["route_spec"]
        for role in route.get("required_specs", []):
            if role not in specs:
                errors.append(f"route {route_key} needs route_spec.{role}")
        for role in specs:
            if role not in route.get("required_specs", []) + route.get("optional_specs", []):
                warnings.append(f"route_spec.{role} is not used by route {route_key}")
        refs = [req["files"]["script"]] + list(specs.values()) + ([req["files"]["evidence"]] if req["files"].get("evidence") else [])
        for ref in refs:
            p = (folder / ref).resolve()
            if folder not in p.parents:
                errors.append(f"file {ref} is outside the request folder")
            elif not p.is_file():
                errors.append(f"file {ref} is missing")
        title = req["upload"]["title"]
        if req.get("test") and not title.startswith(TEST_PREFIX):
            errors.append(f"test request: upload.title must start with '{TEST_PREFIX}'")
        if not req.get("test") and title.startswith("[TEST"):
            errors.append("upload.title starts with [TEST but the request is not marked test: true")
        if "<" in title or ">" in title:
            warnings.append("upload.title contains < or >, which YouTube rejects; they will be stripped")
        if not req["files"].get("evidence"):
            warnings.append("no evidence.md referenced (SCRIPT-STANDARD.md expects every claim mapped to a source)")

    up = ch.get("upload", {})
    rep = {
        "stage": "request", "pass": not errors, "errors": errors, "warnings": warnings,
        "request_id": req.get("request_id"), "channel": ch_key, "channel_display": ch.get("display"), "format": fmt, "slot": slot,
        "topic_id": req.get("topic_id"), "topic": req.get("topic"), "test": bool(req.get("test")),
        "route": route_key, "route_ready": bool(route.get("ready")),
        "upload_enabled": bool(up.get("enabled")), "upload_skip_reason": None if up.get("enabled") else up.get("reason"),
    }
    report_path.parent.mkdir(parents=True, exist_ok=True)
    report_path.write_text(json.dumps(rep, indent=1), encoding="utf-8")
    print(json.dumps({k: rep[k] for k in ("stage", "pass", "errors", "warnings", "request_id", "route", "route_ready")}, indent=1))
    if gh_out:
        with open(gh_out, "a", encoding="utf-8") as f:
            for k in ("request_id", "channel", "format", "route"):
                f.write(f"{k}={rep[k] or ''}\n")
            f.write(f"date={slot.get('date', '')}\nkind={slot.get('kind', '')}\n")
            f.write(f"test={'true' if rep['test'] else 'false'}\nupload_enabled={'true' if rep['upload_enabled'] else 'false'}\n")
            f.write(f"secret_prefix={up.get('secret_prefix', '')}\nexpect_channel={up.get('expect_channel', '')}\n")
            f.write(f"category={(req.get('upload') or {}).get('category') or up.get('category', '27')}\n")
            f.write(f"custom_thumbnail={'true' if up.get('custom_thumbnail') else 'false'}\n")
            f.write(f"visual_clean_blocking={'true' if ch.get('visual_clean_blocking') else 'false'}\n")
            f.write(f"data_root={'test/' if rep['test'] else ''}\n")
    sys.exit(0 if not errors else 1)


if __name__ == "__main__":
    main()
