#!/usr/bin/env python3
"""Record every take in script.json using the unified Master-AG TTS engine (Kokoro/Gemini/Edge)
or an explicit external/OS command.

Each take is read and assembled into audio/takes/<take>.wav (48 kHz mono PCM_24) with clean
inter-line pauses so split_takes.py can locate line boundaries accurately.

  python3 tts_say.py --project my-film                       # auto -> kokoro neural
  python3 tts_say.py --project my-film --engine gemini       # free AI Studio expressive TTS
  python3 tts_say.py --project my-film --engine system       # OS scratch (say / espeak-ng / sapi5)
  python3 tts_say.py --project my-film --cmd 'piper -m en_US-lessac-medium.onnx -f {out} < {txt}'
"""
import argparse
import html as _html
import json
import os
import pathlib
import shutil
import subprocess
import sys


REPO_ROOT = pathlib.Path(__file__).resolve().parents[4]
EXEC_DIR = REPO_ROOT / "execution"
if str(EXEC_DIR) not in sys.path:
    sys.path.insert(0, str(EXEC_DIR))


def run(cmd, shell=False):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace", shell=shell)
    if r.returncode != 0:
        sys.exit(f"FAILED: {cmd if shell else ' '.join(map(str, cmd))}\n{r.stderr[-1500:]}")
    return r.stdout


def to_wav(src, dst):
    run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s24le", str(dst)])


def concat_with_pauses(parts, pause_ms, out_wav, tmp_dir):
    if len(parts) == 1:
        to_wav(parts[0], out_wav)
        return
    sil = tmp_dir / f"sil_{pause_ms}ms.wav"
    run(["ffmpeg", "-y", "-v", "error", "-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", f"{pause_ms / 1000.0:.3f}", "-c:a", "pcm_s24le", str(sil)])
    lst = tmp_dir / f"{out_wav.stem}_concat.txt"
    entries = []
    for idx, p in enumerate(parts):
        entries.append(f"file '{pathlib.Path(p).resolve().as_posix()}'")
        if idx < len(parts) - 1 and pause_ms > 0:
            entries.append(f"file '{sil.resolve().as_posix()}'")
    lst.write_text("\n".join(entries) + "\n", encoding="utf-8")
    run(["ffmpeg", "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-ar", "48000", "-ac", "1", "-c:a", "pcm_s24le", str(out_wav)])


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--project", required=True)
    ap.add_argument("--engine", choices=["auto", "kokoro", "gemini", "edge", "kittentts", "system"], default="auto")
    ap.add_argument("--voice", default=None, help="voice name (Kokoro e.g. am_michael, Gemini Kore, Edge en-US-AndrewNeural)")
    ap.add_argument("--rate", type=int, default=165, help="words per minute (documentary pace is 150-170)")
    ap.add_argument("--pause", type=int, default=650, help="pause between lines, ms (split_takes.py cuts there)")
    ap.add_argument("--cmd", default=None, help="any external TTS command with {txt} and {out} placeholders")
    ap.add_argument("--only", default="", help="comma-separated take names to (re)record")
    a = ap.parse_args()

    proj = pathlib.Path(a.project)
    script = json.loads((proj / "script.json").read_text(encoding="utf-8"))
    tdir = proj / "audio" / "takes"
    tdir.mkdir(parents=True, exist_ok=True)
    only = {x.strip() for x in a.only.split(",") if x.strip()}

    use_unified = not a.cmd and a.engine != "system"
    synthesize_text = None
    if use_unified:
        try:
            from tts_engine import synthesize_text as _synth  # type: ignore

            synthesize_text = _synth
        except Exception:
            use_unified = False

    os_engine = (
        "cmd" if a.cmd else
        "say" if shutil.which("say") else
        "espeak-ng" if shutil.which("espeak-ng") else
        "sapi5" if os.name == "nt" and (shutil.which("powershell") or shutil.which("pwsh")) else
        None
    )
    if not use_unified and os_engine is None:
        sys.exit("no TTS backend available: unified tts_engine failed and no system voice found.")

    ps_bin = shutil.which("powershell") or shutil.which("pwsh")
    tmp = tdir / "_tmp"
    tmp.mkdir(parents=True, exist_ok=True)
    speed = max(0.75, min(1.35, a.rate / 165.0))
    try:
        for take in script["takes"]:
            name = take["take"]
            if only and name not in only:
                continue
            lines = [l["spoken"].strip() for l in take["lines"]]
            out = tdir / f"{name}.wav"
            if use_unified and synthesize_text is not None:
                parts = []
                for idx, line_txt in enumerate(lines):
                    part_wav = tmp / f"{name}_p{idx:02d}.wav"
                    synthesize_text(line_txt, part_wav, engine=a.engine, voice=a.voice, speed=speed)
                    parts.append(part_wav)
                concat_with_pauses(parts, a.pause, out, tmp)
            elif os_engine == "say":
                text = f" [[slnc {a.pause}]] ".join(lines)
                raw = tmp / f"{name}.aiff"
                cmd = ["say", "-r", str(a.rate), "-o", str(raw)] + (["-v", a.voice] if a.voice else []) + [text]
                run(cmd)
                to_wav(raw, out)
            elif os_engine == "espeak-ng":
                ssml = "<speak>" + f"<break time='{a.pause}ms'/>".join(lines) + "</speak>"
                raw = tmp / f"{name}.wav"
                cmd = ["espeak-ng", "-m", "-s", str(a.rate), "-w", str(raw)] + (["-v", a.voice] if a.voice else []) + [ssml]
                run(cmd)
                to_wav(raw, out)
            elif os_engine == "sapi5":
                rate_adj = max(-10, min(10, round((a.rate - 165) / 15)))
                escaped = [_html.escape(ln) for ln in lines]
                xml_body = f" <silence msec='{a.pause}'/> ".join(escaped)
                ssml_file = (tmp / f"{name}.xml").resolve()
                ssml_file.write_text(f"<SAPI>{xml_body}</SAPI>", encoding="utf-8")
                raw = (tmp / f"{name}_sapi.wav").resolve()
                ps_cmd = (
                    "$ErrorActionPreference='Stop'; "
                    "$v = New-Object -ComObject SAPI.SpVoice; "
                    f"$v.Rate = {rate_adj}; "
                    + (f"$v.Voice = ($v.GetVoices() | Where-Object {{ $_.GetDescription() -like '*{a.voice}*' }} | Select-Object -First 1); " if a.voice else "")
                    + "$fs = New-Object -ComObject SAPI.SpFileStream; "
                    + f"$fs.Open('{raw}', 3); "
                    + "$v.AudioOutputStream = $fs; "
                    + f"[void]$v.Speak((Get-Content -Raw -Encoding UTF8 '{ssml_file}'), 8); "
                    + "$fs.Close()"
                )
                run([ps_bin, "-NoProfile", "-Command", ps_cmd])
                to_wav(raw, out)
            else:
                txt = tmp / f"{name}.txt"
                txt.write_text("\n\n".join(lines) + "\n", encoding="utf-8")
                raw = tmp / f"{name}_raw.wav"
                run(a.cmd.format(txt=str(txt), out=str(raw)), shell=True)
                to_wav(raw, out)
            dur = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(out)]))
            print(f"{name:<20} {len(lines)} lines  {dur:5.1f}s  -> {out}")
    finally:
        shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
