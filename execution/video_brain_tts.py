"""Voiceover and word-level timing generator backed by execution/tts_engine.py."""
from __future__ import annotations

import argparse
import os
import pathlib
import sys
from typing import Optional

EXEC_DIR = pathlib.Path(__file__).resolve().parent
if str(EXEC_DIR) not in sys.path:
    sys.path.insert(0, str(EXEC_DIR))

from tts_engine import SUPPORTED_ENGINES, synthesize_and_align


def generate_tts_and_timing(
    text: str,
    output_dir: str,
    engine: str = "auto",
    voice: Optional[str] = None,
    speed: float = 1.0,
    whisper_model: str = "small.en",
    style: Optional[str] = None,
) -> str:
    """Synthesize speech and generate word-level timings.srt + timings.json."""
    normalized_engine = engine
    if engine in ("piper", "bark"):
        print(f"[Brain TTS] Legacy engine '{engine}' redirected to unified 'kokoro' neural engine.")
        normalized_engine = "kokoro"

    resolved_voice = None if (normalized_engine == "auto" and voice == "Jasper") else voice
    result = synthesize_and_align(
        text=text,
        output_dir=output_dir,
        engine=normalized_engine,
        voice=resolved_voice,
        speed=speed,
        style=style,
        whisper_model=whisper_model,
        device="auto",
        filename="narration.wav",
        fallback=True,
    )
    print(
        f"[Brain TTS] Done engine={result['engine']} voice={result['voice']} "
        f"whisper={result['whisper_model']} ({result['device_used']}) in {result['elapsed_s']}s"
    )
    return result["json_path"]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate TTS and faster-whisper word-level timings.")
    parser.add_argument("--text", type=str, default=None, help="Text to synthesize and time.")
    parser.add_argument("--file", type=str, default=None, help="File containing the text.")
    parser.add_argument(
        "--engine",
        type=str,
        choices=[*SUPPORTED_ENGINES, "piper", "bark"],
        default="auto",
        help="TTS engine to use (default: auto -> kokoro).",
    )
    parser.add_argument("--voice", type=str, default=None, help="Voice name for selected engine.")
    parser.add_argument("--speed", type=float, default=1.0, help="Speech speed multiplier.")
    parser.add_argument("--style", type=str, default=None, help="Optional Gemini expressive direction.")
    parser.add_argument("--whisper-model", type=str, default="small.en", help="faster-whisper model.")
    parser.add_argument("--outdir", type=str, default="./scratch", help="Output directory for audio and json.")

    args = parser.parse_args()

    if args.file and os.path.exists(args.file):
        input_text = pathlib.Path(args.file).read_text(encoding="utf-8")
    elif args.text:
        input_text = args.text
    else:
        print("Error: Must provide --text or --file")
        sys.exit(1)

    os.makedirs(args.outdir, exist_ok=True)
    generate_tts_and_timing(
        input_text,
        args.outdir,
        engine=args.engine,
        voice=args.voice,
        speed=args.speed,
        whisper_model=args.whisper_model,
        style=args.style,
    )
