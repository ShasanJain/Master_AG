"""Unified Master-AG TTS & Faster-Whisper Word Alignment Engine.

Supports local neural synthesis (Kokoro ONNX, KittenTTS), free-tier Gemini
Expressive TTS (GEMINI_API_KEY via google-genai), and Edge TTS fallback,
normalizing all outputs to 48 kHz mono audio and extracting word-level
timings via faster-whisper (CUDA auto with CPU int8 fallback).
"""
from __future__ import annotations

import argparse
import asyncio
import datetime
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import time
import wave
from typing import Any, Dict, List, Optional, Tuple

BASE_DIR = pathlib.Path(__file__).resolve().parent.parent
os.environ.setdefault("HF_HUB_DISABLE_SYMLINKS_WARNING", "1")
try:
    from dotenv import load_dotenv

    load_dotenv(BASE_DIR / ".env", override=True)
except Exception:
    pass

SUPPORTED_ENGINES = ("auto", "kokoro", "gemini", "edge", "kittentts")
DEFAULT_KOKORO_VOICE = "am_michael"
DEFAULT_EDGE_VOICE = "en-US-AndrewNeural"
DEFAULT_GEMINI_VOICE = "Kore"
DEFAULT_KITTEN_VOICE = "Jasper"
GEMINI_PREBUILT_VOICES = {
    "Zephyr", "Puck", "Charon", "Kore", "Fenrir", "Leda", "Orus", "Aoede",
    "Callirrhoe", "Autonoe", "Enceladus", "Iapetus", "Umbriel", "Algieba",
    "Despina", "Erinome", "Algenib", "Rasalgethi", "Laomedeia", "Achernar",
    "Alnilam", "Schedar", "Gacrux", "Pulcherrima", "Achird", "Zubenelgenubi",
    "Vindemiatrix", "Sadachbia", "Sadaltager", "Sulafat",
}

_KOKORO_INSTANCE: Any = None
_WHISPER_CACHE: Dict[Tuple[str, str, str], Any] = {}


def _kokoro_paths() -> Tuple[pathlib.Path, pathlib.Path]:
    cache_dir = pathlib.Path(
        os.environ.get("KOKORO_CACHE_DIR") or (pathlib.Path.home() / ".cache" / "kokoro")
    )
    return cache_dir / "kokoro-v1.0.onnx", cache_dir / "voices-v1.0.bin"


def _get_kokoro():
    global _KOKORO_INSTANCE
    if _KOKORO_INSTANCE is not None:
        return _KOKORO_INSTANCE
    model_path, voices_path = _kokoro_paths()
    if not model_path.exists() or not voices_path.exists():
        raise FileNotFoundError(
            f"Kokoro model files missing in {model_path.parent}. "
            "Expected kokoro-v1.0.onnx and voices-v1.0.bin."
        )
    from kokoro_onnx import Kokoro

    _KOKORO_INSTANCE = Kokoro(str(model_path), str(voices_path))
    return _KOKORO_INSTANCE


def _to_48k_audio(src: pathlib.Path, dst: pathlib.Path, target_sr: int = 48000, channels: int = 1) -> None:
    dst.parent.mkdir(parents=True, exist_ok=True)
    cmd = ["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", str(target_sr), "-ac", str(channels)]
    if dst.suffix.lower() == ".wav":
        cmd += ["-c:a", "pcm_s24le"]
    elif dst.suffix.lower() == ".mp3":
        cmd += ["-c:a", "libmp3lame", "-b:a", "192k"]
    cmd.append(str(dst))
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg audio conversion failed: {res.stderr.strip()}")


def _pick_edge_voice(voice: Optional[str]) -> str:
    if voice and "-" in voice and voice.count("-") >= 2:
        return voice
    return DEFAULT_EDGE_VOICE


def _pick_gemini_voice(voice: Optional[str]) -> str:
    if voice:
        cap = voice.strip()
        if cap in GEMINI_PREBUILT_VOICES:
            return cap
        if cap.title() in GEMINI_PREBUILT_VOICES:
            return cap.title()
    return DEFAULT_GEMINI_VOICE


def _synth_kokoro(
    text: str,
    raw_wav: pathlib.Path,
    voice: Optional[str] = None,
    speed: float = 1.0,
    lang: str = "en-us",
) -> str:
    import soundfile as sf

    kokoro = _get_kokoro()
    voices = set(kokoro.get_voices())
    chosen = voice if voice and voice in voices else DEFAULT_KOKORO_VOICE
    effective_lang = "en-gb" if (lang == "en-us" and chosen.startswith(("bf_", "bm_"))) else lang
    samples, sr = kokoro.create(text, voice=chosen, speed=float(speed), lang=effective_lang)
    sf.write(str(raw_wav), samples, sr, subtype="PCM_24")
    return chosen


def _write_pcm_wav(pcm_bytes: bytes, out_wav: pathlib.Path, sample_rate: int = 24000) -> None:
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sample_rate)
        wf.writeframes(pcm_bytes)


def _synth_gemini(
    text: str,
    raw_out: pathlib.Path,
    voice: Optional[str] = None,
    style: Optional[str] = None,
    model: Optional[str] = None,
) -> Tuple[str, pathlib.Path]:
    api_key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not api_key:
        raise RuntimeError("GEMINI_API_KEY not configured in environment/.env.")

    from google import genai
    from google.genai import types

    chosen_voice = _pick_gemini_voice(voice)
    tts_model = model or os.environ.get("GEMINI_TTS_MODEL") or "gemini-2.5-flash-preview-tts"
    prompt = f"{style.strip()}\n\n{text}" if style else text

    client = genai.Client(api_key=api_key)
    resp = client.models.generate_content(
        model=tts_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_modalities=["AUDIO"],
            speech_config=types.SpeechConfig(
                voice_config=types.VoiceConfig(
                    prebuilt_voice_config=types.PrebuiltVoiceConfig(voice_name=chosen_voice)
                )
            ),
        ),
    )

    inline = None
    for cand in getattr(resp, "candidates", []) or []:
        content = getattr(cand, "content", None)
        for part in getattr(content, "parts", []) or []:
            id_obj = getattr(part, "inline_data", None)
            if id_obj and getattr(id_obj, "data", None):
                inline = id_obj
                break
        if inline:
            break

    if inline is None:
        raise RuntimeError("Gemini TTS returned no inline audio payload.")

    mime = (getattr(inline, "mime_type", "") or "").lower()
    data = inline.data
    if "l16" in mime or "pcm" in mime or mime == "":
        rate = 24000
        for tok in mime.split(";"):
            tok = tok.strip()
            if tok.startswith("rate="):
                try:
                    rate = int(tok.split("=", 1)[1])
                except ValueError:
                    pass
        wav_path = raw_out.with_suffix(".wav")
        _write_pcm_wav(data, wav_path, sample_rate=rate)
        return chosen_voice, wav_path

    ext = ".mp3" if "mpeg" in mime or "mp3" in mime else ".wav"
    out_file = raw_out.with_suffix(ext)
    out_file.write_bytes(data)
    return chosen_voice, out_file


def _format_edge_rate(speed: float) -> str:
    pct = int(round((float(speed) - 1.0) * 100))
    return f"{pct:+d}%"


async def _edge_save_async(text: str, voice: str, out_mp3: pathlib.Path, rate: str, pitch: str) -> None:
    import edge_tts

    comm = edge_tts.Communicate(text, voice, rate=rate, pitch=pitch)
    await comm.save(str(out_mp3))


def _synth_edge(
    text: str,
    raw_mp3: pathlib.Path,
    voice: Optional[str] = None,
    speed: float = 1.0,
    pitch: str = "+0Hz",
) -> str:
    chosen = _pick_edge_voice(voice)
    asyncio.run(_edge_save_async(text, chosen, raw_mp3, _format_edge_rate(speed), pitch))
    return chosen


def _synth_kittentts(
    text: str,
    raw_wav: pathlib.Path,
    voice: Optional[str] = None,
    speed: float = 1.0,
) -> str:
    import soundfile as sf
    from kittentts import KittenTTS

    chosen = voice or DEFAULT_KITTEN_VOICE
    model = KittenTTS("KittenML/kitten-tts-mini-0.8")
    audio = model.generate(text, voice=chosen, speed=float(speed))
    sf.write(str(raw_wav), audio, 24000)
    return chosen


def synthesize_text(
    text: str,
    out_path: str | pathlib.Path,
    engine: str = "auto",
    voice: Optional[str] = None,
    speed: float = 1.0,
    lang: str = "en-us",
    style: Optional[str] = None,
    pitch: str = "+0Hz",
    fallback: bool = True,
) -> Dict[str, Any]:
    """Synthesize speech into 48 kHz mono audio with ordered engine fallback."""
    if not text or not text.strip():
        raise ValueError("TTS input text is empty.")

    dst = pathlib.Path(out_path)
    order = ["kokoro", "edge", "kittentts"] if engine == "auto" else [engine]
    if fallback:
        for tail in ("kokoro", "edge"):
            if tail not in order:
                order.append(tail)

    errors: List[str] = []
    with tempfile.TemporaryDirectory(prefix="tts_raw_") as tmpdir:
        tmp = pathlib.Path(tmpdir)
        for eng in order:
            try:
                if eng == "kokoro":
                    raw = tmp / "kokoro.wav"
                    used_voice = _synth_kokoro(text, raw, voice=voice, speed=speed, lang=lang)
                elif eng == "gemini":
                    used_voice, raw = _synth_gemini(text, tmp / "gemini", voice=voice, style=style)
                elif eng == "edge":
                    raw = tmp / "edge.mp3"
                    used_voice = _synth_edge(text, raw, voice=voice, speed=speed, pitch=pitch)
                elif eng == "kittentts":
                    raw = tmp / "kitten.wav"
                    used_voice = _synth_kittentts(text, raw, voice=voice, speed=speed)
                else:
                    raise ValueError(f"Unsupported TTS engine: {eng}")

                _to_48k_audio(raw, dst)
                return {
                    "audio_path": str(dst.resolve()),
                    "engine": eng,
                    "voice": used_voice,
                    "fallback_errors": errors,
                }
            except Exception as exc:
                errors.append(f"{eng}: {exc}")
                if not fallback:
                    raise

    raise RuntimeError("All TTS engines failed: " + " | ".join(errors))


_CUDA_DLL_REGISTERED = False


def _register_cuda_dll_dirs() -> None:
    """Expose pip-installed nvidia CUDA runtime DLLs (cublas/cudnn/nvrtc) on Windows."""
    global _CUDA_DLL_REGISTERED
    if _CUDA_DLL_REGISTERED or os.name != "nt":
        _CUDA_DLL_REGISTERED = True
        return
    import site

    bins: List[str] = []
    for sp in site.getsitepackages():
        nv = pathlib.Path(sp) / "nvidia"
        if not nv.exists():
            continue
        for sub in ("cublas", "cudnn", "cuda_nvrtc"):
            b = nv / sub / "bin"
            if b.exists():
                b_str = str(b)
                if hasattr(os, "add_dll_directory"):
                    os.add_dll_directory(b_str)
                bins.append(b_str)
    if bins:
        os.environ["PATH"] = os.pathsep.join(bins) + os.pathsep + os.environ.get("PATH", "")
    _CUDA_DLL_REGISTERED = True


def _load_faster_whisper(model_name: str, device: str) -> Tuple[Any, str, str]:
    _register_cuda_dll_dirs()
    from faster_whisper import WhisperModel

    candidates: List[Tuple[str, str]]
    if device == "cuda":
        candidates = [("cuda", "int8_float16")]
    elif device == "cpu":
        candidates = [("cpu", "int8")]
    else:
        has_cuda = False
        try:
            import ctranslate2

            has_cuda = ctranslate2.get_cuda_device_count() > 0
        except Exception:
            has_cuda = False
        candidates = [("cuda", "int8_float16"), ("cpu", "int8")] if has_cuda else [("cpu", "int8")]

    last_err: Optional[Exception] = None
    for dev, ctype in candidates:
        key = (model_name, dev, ctype)
        if key in _WHISPER_CACHE:
            return _WHISPER_CACHE[key], dev, ctype
        try:
            model = WhisperModel(model_name, device=dev, compute_type=ctype)
            # Trigger lightweight backend probe so missing CUDA DLLs fall back now.
            if dev == "cuda":
                import ctranslate2

                ctranslate2.StorageView.from_array  # noqa: B018
            _WHISPER_CACHE[key] = model
            return model, dev, ctype
        except Exception as exc:
            last_err = exc

    raise RuntimeError(f"Unable to initialize faster-whisper ({model_name}): {last_err}")


def _decode_audio_16k_f32(audio_path: str | pathlib.Path):
    """Decode any audio file to 16 kHz mono float32 numpy array via FFmpeg (avoids PyAV issues)."""
    import numpy as np

    cmd = [
        "ffmpeg", "-v", "error", "-i", str(audio_path),
        "-ar", "16000", "-ac", "1", "-f", "f32le", "-",
    ]
    res = subprocess.run(cmd, capture_output=True, check=False)
    if res.returncode != 0:
        err = res.stderr.decode("utf-8", errors="replace").strip()
        raise RuntimeError(f"FFmpeg 16k decode failed: {err}")
    return np.frombuffer(res.stdout, dtype=np.float32).copy()


def align_words(
    audio_path: str | pathlib.Path,
    model_name: str = "small.en",
    device: str = "auto",
    language: str = "en",
) -> Dict[str, Any]:
    """Extract word-level timestamps using faster-whisper with CUDA->CPU fallback."""
    audio_f32 = _decode_audio_16k_f32(audio_path)

    def _run_transcribe(dev: str) -> Tuple[List[Dict[str, Any]], float, str, str]:
        model, used_dev, used_ctype = _load_faster_whisper(model_name, dev)
        segments, info = model.transcribe(
            audio_f32,
            word_timestamps=True,
            vad_filter=False,
            beam_size=5,
            language=language,
        )
        words: List[Dict[str, Any]] = []
        last_end = 0.0
        for seg in segments:
            last_end = max(last_end, float(seg.end))
            if seg.words:
                for w in seg.words:
                    token = w.word.strip()
                    if token:
                        words.append(
                            {
                                "word": token,
                                "start": round(float(w.start), 3),
                                "end": round(float(w.end), 3),
                            }
                        )
            else:
                txt = seg.text.strip()
                if txt:
                    words.append(
                        {
                            "word": txt,
                            "start": round(float(seg.start), 3),
                            "end": round(float(seg.end), 3),
                        }
                    )
        dur = float(getattr(info, "duration", 0.0) or last_end)
        return words, round(dur, 3), used_dev, used_ctype

    try:
        words, duration, used_dev, used_ctype = _run_transcribe(device)
    except Exception as exc:
        if device == "auto":
            print(f"[TTS Engine] CUDA transcribe fallback to CPU ({exc})")
            words, duration, used_dev, used_ctype = _run_transcribe("cpu")
        else:
            raise

    compact_words = [{"w": w["word"], "t0": w["start"], "t1": w["end"]} for w in words]
    return {
        "words": compact_words,
        "word_timings": words,
        "total_duration": duration,
        "whisper_model": model_name,
        "device_used": used_dev,
        "compute_type": used_ctype,
    }


def _build_srt(word_timings: List[Dict[str, Any]]) -> str:
    import srt

    subs = [
        srt.Subtitle(
            index=i + 1,
            start=datetime.timedelta(seconds=w["start"]),
            end=datetime.timedelta(seconds=w["end"]),
            content=w["word"],
        )
        for i, w in enumerate(word_timings)
    ]
    return srt.compose(subs)


def synthesize_and_align(
    text: str,
    output_dir: str | pathlib.Path,
    engine: str = "auto",
    voice: Optional[str] = None,
    speed: float = 1.0,
    lang: str = "en-us",
    style: Optional[str] = None,
    whisper_model: str = "small.en",
    device: str = "auto",
    filename: str = "narration.wav",
    fallback: bool = True,
) -> Dict[str, Any]:
    """Generate 48 kHz voiceover plus word-level SRT and JSON timings."""
    t0 = time.perf_counter()
    out_dir = pathlib.Path(output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    audio_dst = out_dir / filename
    synth_meta = synthesize_text(
        text=text,
        out_path=audio_dst,
        engine=engine,
        voice=voice,
        speed=speed,
        lang=lang,
        style=style,
        fallback=fallback,
    )
    align_meta = align_words(audio_dst, model_name=whisper_model, device=device)

    srt_path = out_dir / "timings.srt"
    json_path = out_dir / "timings.json"
    srt_path.write_text(_build_srt(align_meta["word_timings"]), encoding="utf-8")

    payload = {
        "audio_path": synth_meta["audio_path"],
        "srt_path": str(srt_path.resolve()),
        "engine": synth_meta["engine"],
        "voice": synth_meta["voice"],
        "fallback_errors": synth_meta["fallback_errors"],
        "whisper_model": align_meta["whisper_model"],
        "device_used": align_meta["device_used"],
        "compute_type": align_meta["compute_type"],
        "total_duration": align_meta["total_duration"],
        "word_timings": align_meta["word_timings"],
        "words": align_meta["words"],
        "elapsed_s": round(time.perf_counter() - t0, 2),
    }
    json_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    payload["json_path"] = str(json_path.resolve())
    return payload


def list_voices(engine: str) -> List[str]:
    if engine == "kokoro":
        return sorted(_get_kokoro().get_voices())
    if engine == "gemini":
        return sorted(GEMINI_PREBUILT_VOICES)
    if engine == "edge":
        return [DEFAULT_EDGE_VOICE, "en-US-AriaNeural", "en-US-GuyNeural", "en-GB-RyanNeural"]
    return [DEFAULT_KITTEN_VOICE]


def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--text", type=str, default=None)
    ap.add_argument("--file", type=str, default=None)
    ap.add_argument("--engine", choices=SUPPORTED_ENGINES, default="auto")
    ap.add_argument("--voice", type=str, default=None)
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--lang", type=str, default="en-us")
    ap.add_argument("--style", type=str, default=None)
    ap.add_argument("--whisper-model", type=str, default="small.en")
    ap.add_argument("--device", choices=["auto", "cuda", "cpu"], default="auto")
    ap.add_argument("--outdir", type=str, default="./scratch")
    ap.add_argument("--filename", type=str, default="narration.wav")
    ap.add_argument("--no-fallback", action="store_true")
    ap.add_argument("--no-align", action="store_true")
    ap.add_argument("--list-voices", action="store_true")
    args = ap.parse_args()

    if args.list_voices:
        eng = "kokoro" if args.engine == "auto" else args.engine
        print(json.dumps({eng: list_voices(eng)}, indent=2))
        return

    if args.file and os.path.exists(args.file):
        text = pathlib.Path(args.file).read_text(encoding="utf-8")
    elif args.text:
        text = args.text
    else:
        sys.exit("Error: provide --text, --file, or --list-voices.")

    if args.no_align:
        out_file = pathlib.Path(args.outdir) / args.filename
        res = synthesize_text(
            text=text,
            out_path=out_file,
            engine=args.engine,
            voice=args.voice,
            speed=args.speed,
            lang=args.lang,
            style=args.style,
            fallback=not args.no_fallback,
        )
    else:
        res = synthesize_and_align(
            text=text,
            output_dir=args.outdir,
            engine=args.engine,
            voice=args.voice,
            speed=args.speed,
            lang=args.lang,
            style=args.style,
            whisper_model=args.whisper_model,
            device=args.device,
            filename=args.filename,
            fallback=not args.no_fallback,
        )
    print(json.dumps({k: v for k, v in res.items() if k not in ("word_timings", "words")}, indent=2))


if __name__ == "__main__":
    main()
