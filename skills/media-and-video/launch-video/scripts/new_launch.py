#!/usr/bin/env python3
"""Cross-platform scaffold for a HyperFrames launch film project.

Usage:
  python skills/media-and-video/launch-video/scripts/new_launch.py <project-dir> <name> [clean|omni|cosmic|glow] [10|20|30]
"""

from __future__ import annotations

import argparse
import json
import shutil
from pathlib import Path

TEMPLATES = {"clean", "omni", "cosmic", "glow"}


def main() -> None:
    ap = argparse.ArgumentParser(description="Scaffold a launch-video HyperFrames project.")
    ap.add_argument("project_dir", help="Target directory for the launch project")
    ap.add_argument("name", help="Brand / project display name")
    ap.add_argument("theme", nargs="?", default="clean", choices=sorted(TEMPLATES))
    ap.add_argument("seconds", nargs="?", type=int, default=20)
    args = ap.parse_args()

    skill_root = Path(__file__).resolve().parent.parent
    template_dir = skill_root / "template"
    dest = Path(args.project_dir).resolve()

    if (dest / "index.html").exists():
        raise SystemExit(f"refusing: {dest} already has index.html")

    shutil.copytree(template_dir, dest, dirs_exist_ok=True)
    subs = {
        "__NAME__": args.name,
        "__THEME__": f"t-{args.theme}",
        "__THEMESHORT__": args.theme,
        "__DUR__": str(args.seconds),
    }
    for rel in ("index.html", "assets/film.js", "cues.json", "package.json"):
        fp = dest / rel
        if fp.exists():
            text = fp.read_text(encoding="utf-8")
            for k, v in subs.items():
                text = text.replace(k, v)
            fp.write_text(text, encoding="utf-8")

    (dest / "meta.json").write_text(
        json.dumps({"id": args.name, "name": args.name}, indent=2) + "\n",
        encoding="utf-8",
    )
    beats = round(args.seconds / (60.0 / 126.0))
    print(f"scaffolded {dest} (theme t-{args.theme}, {args.seconds}s = {beats} beats @126 BPM)")


if __name__ == "__main__":
    main()
