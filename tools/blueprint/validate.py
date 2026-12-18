#!/usr/bin/env python3
"""Validate blueprint files against schemas/blueprint/*.schema.json.
Usage: validate.py FILE [FILE...]   (schema chosen from the file name: script-map.json -> script-map.schema.json)
Exit 1 if any file is invalid.
"""
import json, pathlib, sys
from jsonschema import Draft202012Validator
from referencing import Registry, Resource

SD = pathlib.Path(__file__).resolve().parents[2] / "schemas" / "blueprint"


def registry():
    reg = Registry()
    for p in SD.glob("*.schema.json"):
        r = Resource.from_contents(json.load(open(p, encoding="utf-8")))
        reg = reg.with_resource(p.name, r)
    return reg


def main():
    reg, bad = registry(), 0
    for f in sys.argv[1:]:
        p = pathlib.Path(f)
        schema = SD / (p.stem.split("__")[-1] + ".schema.json")
        if not schema.exists():
            print(f"SKIP {f}: no schema {schema.name}")
            continue
        v = Draft202012Validator(json.load(open(schema, encoding="utf-8")), registry=reg)
        errs = sorted(v.iter_errors(json.load(open(p, encoding="utf-8"))), key=lambda e: list(e.path))
        if errs:
            bad += 1
            print(f"FAIL {f}")
            for e in errs[:10]:
                print("  ", "/".join(map(str, e.path)), e.message[:160])
        else:
            print(f"OK   {f}")
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
