#!/usr/bin/env python3
"""Cross-platform build & master ship pipeline for HyperFrames launch films.

Usage:
  python skills/media-and-video/launch-video/scripts/ship.py <project-dir> [--bed bright|dark|warm|pulse|airy] [--music bed.mp3] [--out file.mp4]
"""

from __future__ import annotations

import argparse
import os
import shutil
import subprocess
import sys
from pathlib import Path


def main() -> None:
    ap = argparse.ArgumentParser(description="Check, render 60fps silent video, mix SFX + bed (-14 LUFS), and mux MP4.")
    ap.add_argument("project_dir", help="Project folder containing index.html and cues.json")
    ap.add_argument("bed_pos", nargs="?", default=None, help="Optional positional bed preset (bright|dark|warm|pulse|airy)")
    ap.add_argument("out_pos", nargs="?", default=None, help="Optional positional output .mp4 path")
    ap.add_argument("--bed", default="bright", help="Bed preset name (used with macOS Apple Loops if present)")
    ap.add_argument("--music", default=None, help="Cross-platform music bed audio file (.mp3/.wav from sound-studio or acestep)")
    ap.add_argument("--out", default=None, help="Final muxed MP4 path")
    args = ap.parse_args()

    skill_root = Path(__file__).resolve().parent.parent
    proj = Path(args.project_dir).resolve()
    bed_name = args.bed_pos or args.bed
    out_path = Path(args.out or args.out_pos or (proj / "renders" / f"{proj.name}.mp4")).resolve()
    out_path.parent.mkdir(parents=True, exist_ok=True)

    npx_bin = shutil.which("npx.cmd" if os.name == "nt" else "npx") or shutil.which("npx")
    if not npx_bin:
        raise SystemExit("npx is required to run hyperframes@0.8.152")

    env = dict(os.environ)
    env.setdefault("PRODUCER_BROWSER_GPU_MODE", "hardware")

    subprocess.run([npx_bin, "--yes", "hyperframes@0.8.152", "check", "."], cwd=str(proj), env=env, check=True)
    subprocess.run(
        [npx_bin, "--yes", "hyperframes@0.8.152", "render", ".", "--skill=general-video", "-f", "60", "-q", "looks", "-o", "./renders/silent.mp4", "--quiet"],
        cwd=str(proj),
        env=env,
        check=True,
    )

    mix_cmd = [sys.executable, str(skill_root / "scripts" / "sound" / "mix.py"), str(proj), "--bed", bed_name, "--out", str(out_path)]
    if args.music:
        mix_cmd.extend(["--music", str(Path(args.music).resolve())])
    subprocess.run(mix_cmd, check=True)


if __name__ == "__main__":
    main()
