"""Variety gate: every new video must look different from the last ones.

Each project writes plan/fingerprint.json (see references/rules-do-and-dont.md, section 7):
  {"location": "night market", "archetype": "street-T", "mood": "night", "palette": ["teal", "orange", "cream"],
   "opening": "low wide crane-down", "camHeight": "low", "heroProp": "paper lantern", "cast": ["kid", "elder"]}

Run from the project folder (reels/cartoon-3d/<slug>/):
  python <engine>/tools/variety.py            check against the last 5 videos (exit 2 = too similar)
  python <engine>/tools/variety.py --commit   check, then record this video in ../_variety_log.json

Rules: a new video may share at most 3 of the 8 fields with any of the last 5 videos, and never the same
location + opening, or the same archetype + camHeight + mood.
Antigravity Edition by github.com/naufal-devs
"""
import json
import os
import sys

FIELDS = ["location", "archetype", "mood", "palette", "opening", "camHeight", "heroProp", "cast"]


def norm(v):
    if isinstance(v, list):
        return tuple(sorted(str(x).strip().lower() for x in v))
    return str(v).strip().lower()


def main():
    fp_path = os.path.join("plan", "fingerprint.json")
    if not os.path.exists(fp_path):
        sys.exit("plan/fingerprint.json is missing: write the 8 fields first (rules-do-and-dont.md, section 7).")
    fp = json.load(open(fp_path, encoding="utf-8"))
    missing = [f for f in FIELDS if f not in fp or fp[f] in ("", [], None)]
    if missing:
        sys.exit("fingerprint.json is missing: " + ", ".join(missing))
    log_path = os.path.join("..", "_variety_log.json")
    log = json.load(open(log_path, encoding="utf-8")) if os.path.exists(log_path) else []
    slug = os.path.basename(os.getcwd())
    recent = [e for e in log if e.get("slug") != slug][-5:]
    problems = []
    for e in recent:
        same = [f for f in FIELDS if norm(e.get(f, "")) == norm(fp[f])]
        if len(same) > 3:
            problems.append(f"{e['slug']}: shares {len(same)} fields ({', '.join(same)})")
        if norm(e.get("location")) == norm(fp["location"]) and norm(e.get("opening")) == norm(fp["opening"]):
            problems.append(f"{e['slug']}: same location AND same opening shot")
        if all(norm(e.get(f)) == norm(fp[f]) for f in ("archetype", "camHeight", "mood")):
            problems.append(f"{e['slug']}: same layout archetype, camera height and mood")
    if problems:
        print("TOO SIMILAR to a recent video, change at least the listed fields:")
        for p in problems:
            print("  - " + p)
        sys.exit(2)
    print(f"variety OK (compared with {len(recent)} recent video(s))")
    if "--commit" in sys.argv:
        log = [e for e in log if e.get("slug") != slug] + [{"slug": slug, **fp}]
        json.dump(log, open(log_path, "w", encoding="utf-8"), indent=1, ensure_ascii=False)
        print(f"recorded in {os.path.abspath(log_path)}")


if __name__ == "__main__":
    main()
