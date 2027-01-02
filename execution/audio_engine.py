"""Master-AG Unified Studio Audio & DSP Hub.

Bridges skill DSP toolkits (sound-studio, launch-video mixlib, cinematic-film
2-pass sidechain ducking) with FFmpeg restoration chains, noisereduce, and
Pedalboard mastering. Also retains legacy `--input/--output/--volume` CLI support.
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import re
import subprocess
import sys
import tempfile
from typing import Any, Dict, List, Optional

BASE_DIR = pathlib.Path(__file__).resolve().parent.parent
SOUND_STUDIO_SCRIPTS = BASE_DIR / "skills" / "media-and-video" / "sound-studio" / "scripts"
LAUNCH_SOUND_DIR = BASE_DIR / "skills" / "media-and-video" / "launch-video" / "scripts" / "sound"

try:
    from dotenv import load_dotenv

    load_dotenv(BASE_DIR / ".env", override=True)
except Exception:
    pass


def get_sound_kit():
    """Import shared sound-studio Python API (`sound_kit`)."""
    p = str(SOUND_STUDIO_SCRIPTS)
    if p not in sys.path:
        sys.path.insert(0, p)
    import sound_kit  # type: ignore

    return sound_kit


def get_mixlib():
    """Import launch-video spatial/reverb/limiter helper (`mixlib`)."""
    p = str(LAUNCH_SOUND_DIR)
    if p not in sys.path:
        sys.path.insert(0, p)
    import mixlib  # type: ignore

    return mixlib


def _run(cmd: List[str], check: bool = True) -> subprocess.CompletedProcess[str]:
    res = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if check and res.returncode != 0:
        raise RuntimeError(f"Command failed ({' '.join(cmd)}): {res.stderr[-2000:]}")
    return res


def probe_duration(path: str | pathlib.Path) -> float:
    """Read exact audio duration in seconds via ffprobe."""
    res = _run(
        [
            "ffprobe",
            "-v",
            "error",
            "-show_entries",
            "format=duration",
            "-of",
            "csv=p=0",
            str(path),
        ]
    )
    return float(res.stdout.strip())


def _encode_args(dst: pathlib.Path, sr: int = 48000, channels: int = 2) -> List[str]:
    ext = dst.suffix.lower()
    args = ["-ar", str(sr), "-ac", str(channels)]
    if ext == ".wav":
        return args + ["-c:a", "pcm_s24le"]
    if ext == ".mp3":
        return args + ["-c:a", "libmp3lame", "-b:a", "192k"]
    if ext in (".m4a", ".aac"):
        return args + ["-c:a", "aac", "-b:a", "256k"]
    if ext == ".flac":
        return args + ["-c:a", "flac"]
    return args


def _apply_spectral_nr(src: pathlib.Path, dst: pathlib.Path, prop_decrease: float = 0.75) -> None:
    import noisereduce as nr
    import soundfile as sf

    audio, sr = sf.read(str(src), dtype="float32")
    if audio.ndim == 2:
        cleaned = nr.reduce_noise(y=audio.T, sr=sr, prop_decrease=prop_decrease).T
    else:
        cleaned = nr.reduce_noise(y=audio, sr=sr, prop_decrease=prop_decrease)
    sf.write(str(dst), cleaned, sr, subtype="PCM_24")


def _apply_pedalboard_polish(src: pathlib.Path, dst: pathlib.Path, ceiling_db: float = -1.0) -> None:
    import soundfile as sf
    from pedalboard import Compressor, Limiter, Pedalboard

    audio, sr = sf.read(str(src), dtype="float32")
    board = Pedalboard(
        [
            Compressor(threshold_db=-20.0, ratio=2.5, attack_ms=8.0, release_ms=120.0),
            Limiter(threshold_db=float(ceiling_db), release_ms=80.0),
        ]
    )
    if audio.ndim == 1:
        out = board(audio, sr)
    else:
        out = board(audio.T, sr).T
    sf.write(str(dst), out, sr, subtype="PCM_24")


def restore_voice(
    input_path: str | pathlib.Path,
    output_path: str | pathlib.Path,
    *,
    highpass_hz: int = 80,
    denoise: bool = True,
    spectral_nr: bool = False,
    deess: bool = True,
    warmth_db: float = 1.5,
    presence_db: float = 1.5,
    comp_thr_db: float = -18.0,
    comp_ratio: float = 3.0,
    room: Optional[str] = None,
    room_wet: float = 0.08,
    pedalboard_polish: bool = True,
    target_sr: int = 48000,
    channels: int = 1,
) -> Dict[str, Any]:
    """Run broadcast voice restoration (HPF, denoise, de-ess, EQ, comp, optional room & Pedalboard)."""
    src = pathlib.Path(input_path)
    dst = pathlib.Path(output_path)
    if not src.exists():
        raise FileNotFoundError(f"Input file not found: {src}")
    dst.parent.mkdir(parents=True, exist_ok=True)

    with tempfile.TemporaryDirectory(prefix="voice_fx_") as tmpdir:
        tmp = pathlib.Path(tmpdir)
        cur = tmp / "stage0.wav"
        _run(["ffmpeg", "-y", "-v", "error", "-i", str(src), "-ar", str(target_sr), "-ac", str(channels), "-c:a", "pcm_s24le", str(cur)])

        if spectral_nr:
            nr_wav = tmp / "stage1_nr.wav"
            _apply_spectral_nr(cur, nr_wav)
            cur = nr_wav

        filters: List[str] = [f"highpass=f={int(highpass_hz)}"]
        if denoise:
            filters.append("afftdn=nf=-25")
        if warmth_db:
            filters.append(f"equalizer=f=180:t=q:w=1.2:g={float(warmth_db):.2f}")
        if presence_db:
            filters.append(f"equalizer=f=3200:t=q:w=1.4:g={float(presence_db):.2f}")
        if deess:
            filters.append("deesser=i=0.35:m=0.5:f=0.5:s=o")
        thr_lin = 10 ** (float(comp_thr_db) / 20.0)
        filters.append(f"acompressor=threshold={thr_lin:.6f}:ratio={float(comp_ratio):.2f}:attack=8:release=110:makeup=1.5")

        fx_wav = tmp / "stage2_ff.wav"
        _run(["ffmpeg", "-y", "-v", "error", "-i", str(cur), "-af", ",".join(filters), "-c:a", "pcm_s24le", str(fx_wav)])
        cur = fx_wav

        if room:
            import soundfile as sf

            ml = get_mixlib()
            data, sr = sf.read(str(cur), dtype="float32")
            stereo_data = data[:, None].repeat(2, axis=1) if data.ndim == 1 else data
            wet_audio = ml.reverb(stereo_data, room, float(room_wet))[: len(stereo_data)]
            out_arr = wet_audio.mean(axis=1) if channels == 1 else wet_audio
            rev_wav = tmp / "stage3_rev.wav"
            sf.write(str(rev_wav), out_arr, sr, subtype="PCM_24")
            cur = rev_wav

        if pedalboard_polish:
            pb_wav = tmp / "stage4_pb.wav"
            _apply_pedalboard_polish(cur, pb_wav)
            cur = pb_wav

        _run(["ffmpeg", "-y", "-v", "error", "-i", str(cur), *_encode_args(dst, sr=target_sr, channels=channels), str(dst)])

    return {
        "success": True,
        "input_file": str(src.resolve()),
        "output_file": str(dst.resolve()),
        "duration_s": round(probe_duration(dst), 3),
        "sample_rate": target_sr,
        "channels": channels,
        "room": room,
    }


def mix_soundtrack(
    voice_path: str | pathlib.Path,
    output_path: str | pathlib.Path,
    *,
    sfx_path: Optional[str | pathlib.Path] = None,
    music_path: Optional[str | pathlib.Path] = None,
    music_db: float = -6.0,
    sfx_db: float = -5.0,
    lufs: float = -16.0,
    true_peak: float = -1.5,
    fade_in: float = 1.0,
    fade_out: float = 2.5,
    duck_threshold: float = 0.025,
    duck_ratio: float = 4.0,
    music_eq_dip: float = 3.5,
    music_level: Optional[float] = 0.07,
    stems_dir: Optional[str | pathlib.Path] = None,
    verify_preset: Optional[str] = None,
) -> Dict[str, Any]:
    """Mix voice + SFX + ducked music bed with 2.4 kHz vocal-pocket EQ and 2-pass loudnorm."""
    voice = pathlib.Path(voice_path)
    out = pathlib.Path(output_path)
    if not voice.exists():
        raise FileNotFoundError(f"Voice track not found: {voice}")
    out.parent.mkdir(parents=True, exist_ok=True)

    dur = probe_duration(voice)
    inputs: List[str] = ["-i", str(voice)]
    graph = "[0:a]aformat=sample_rates=48000:channel_layouts=stereo,asplit=2[v][vk];"
    mix_labels = ["[v]"]

    idx = 1
    has_sfx = bool(sfx_path and pathlib.Path(sfx_path).exists())
    if has_sfx:
        inputs += ["-i", str(sfx_path)]
        graph += f"[{idx}:a]atrim=0:{dur:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,volume={float(sfx_db)}dB[s];"
        mix_labels.append("[s]")
        idx += 1

    has_music = bool(music_path and pathlib.Path(music_path).exists())
    if has_music:
        inputs += ["-stream_loop", "-1", "-i", str(music_path)]
        lev = f"acompressor=threshold={float(music_level)}:ratio=3:attack=1500:release=3500:makeup=1," if music_level else ""
        if music_eq_dip:
            lev += f"equalizer=f=2400:t=q:w=1.1:g={-abs(float(music_eq_dip))},"
        fade_out_st = max(0.0, dur - float(fade_out))
        graph += (
            f"[{idx}:a]atrim=0:{dur:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=48000:channel_layouts=stereo,{lev}"
            f"afade=t=in:d={float(fade_in)},afade=t=out:st={fade_out_st:.3f}:d={float(fade_out)},volume={float(music_db)}dB[m];"
            f"[m][vk]sidechaincompress=threshold={float(duck_threshold)}:ratio={float(duck_ratio)}:attack=35:release=550:makeup=1:knee=4[md];"
        )
        mix_labels.append("[md]")
    else:
        graph += "[vk]anullsink;"

    premix = graph + "".join(mix_labels) + f"amix=inputs={len(mix_labels)}:duration=first:normalize=0,alimiter=limit=0.92:level=disabled"

    pass1 = _run(
        [
            "ffmpeg",
            "-v",
            "info",
            "-y",
            *inputs,
            "-filter_complex",
            premix + f",loudnorm=I={float(lufs)}:TP={float(true_peak)}:LRA=11:print_format=json",
            "-f",
            "null",
            "-",
        ]
    )
    match = re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", pass1.stderr, re.S)
    if not match:
        raise RuntimeError("Could not parse FFmpeg loudnorm Pass 1 stats.")
    m = json.loads(match.group(0))
    ln = (
        f"loudnorm=I={float(lufs)}:TP={float(true_peak)}:LRA=11:"
        f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:"
        f"measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true"
    )
    _run(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            *inputs,
            "-filter_complex",
            f"{premix},{ln}",
            *_encode_args(out, sr=48000, channels=2),
            str(out),
        ]
    )

    stem_files: Dict[str, str] = {}
    if stems_dir and has_music:
        sdir = pathlib.Path(stems_dir)
        sdir.mkdir(parents=True, exist_ok=True)
        duck_stem = sdir / f"{out.stem}_music_ducked.wav"
        sinks = "[v]anullsink;" + ("[s]anullsink;" if has_sfx else "")
        _run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", graph + sinks.rstrip(";"), "-map", "[md]", "-c:a", "pcm_s24le", str(duck_stem)])
        stem_files["music_ducked"] = str(duck_stem.resolve())

    result: Dict[str, Any] = {
        "success": True,
        "output_file": str(out.resolve()),
        "duration_s": round(dur, 3),
        "measured_input_lufs": m["input_i"],
        "target_lufs": lufs,
        "true_peak_ceiling": true_peak,
        "stems": stem_files,
    }
    if verify_preset:
        result["verify"] = verify_audio(out, preset=verify_preset)
    return result


def master_audio(
    input_path: str | pathlib.Path,
    output_path: str | pathlib.Path,
    preset: str = "program",
    lufs: Optional[float] = None,
    true_peak: Optional[float] = None,
) -> Dict[str, Any]:
    """Master audio using sound-studio CLI (`sound.py master`) with linear loudnorm + verify."""
    cmd = [sys.executable, str(SOUND_STUDIO_SCRIPTS / "sound.py"), "master", str(input_path), str(output_path), "--preset", preset]
    if lufs is not None:
        cmd += ["--lufs", str(lufs)]
    if true_peak is not None:
        cmd += ["--true-peak", str(true_peak)]
    res = _run(cmd)
    return {"success": True, "output_file": str(pathlib.Path(output_path).resolve()), "report": res.stdout.strip()}


def verify_audio(input_path: str | pathlib.Path, preset: str = "program") -> Dict[str, Any]:
    """Verify loudness, true peak, sample rate, bit depth, and mono compatibility via sound.py."""
    res = _run(
        [sys.executable, str(SOUND_STUDIO_SCRIPTS / "sound.py"), "verify", str(input_path), "--preset", preset],
        check=False,
    )
    return {
        "passed": res.returncode == 0,
        "preset": preset,
        "output": (res.stdout + "\n" + res.stderr).strip(),
    }


def render_sfx(kind: str, output_path: str | pathlib.Path, duration: float = 1.0, peak_db: float = -1.0) -> Dict[str, Any]:
    """Synthesize a procedural 48 kHz 24-bit WAV sound effect via sound-studio (`sound_kit`)."""
    import inspect

    sk = get_sound_kit()
    available = [
        "impact", "boom", "whoosh", "riser", "downlifter", "sub_drop",
        "thud", "click", "pop", "notification", "success", "error", "ambience",
    ]
    if kind not in available:
        raise ValueError(f"Unknown sfx kind '{kind}'. Available: {sorted(available)}")
    fn = getattr(sk, kind)
    sig = inspect.signature(fn)
    kwargs = {"seconds": duration} if "seconds" in sig.parameters else {}
    raw = fn(**kwargs)
    mastered = sk.master(raw, peak_db=peak_db)
    dst = pathlib.Path(output_path)
    dst.parent.mkdir(parents=True, exist_ok=True)
    sk.write(str(dst), mastered)
    return {"success": True, "kind": kind, "output_file": str(dst.resolve()), "duration_s": round(probe_duration(dst), 3)}


def hybrid_produce(
    text: str,
    outdir: str | pathlib.Path,
    *,
    engine: str = "auto",
    voice: Optional[str] = None,
    speed: float = 1.0,
    style: Optional[str] = None,
    whisper_model: str = "small.en",
    room: Optional[str] = None,
    room_wet: float = 0.06,
    sfx_kind: Optional[str] = "impact",
    music_path: Optional[str | pathlib.Path] = None,
    ambience_bed: bool = True,
    lufs: float = -16.0,
    preset: str = "program",
) -> Dict[str, Any]:
    """Run hybrid CPU+GPU audio production: TTS -> parallel (CPU SFX/bed + GPU Whisper) -> 2-pass LUFS mix."""
    import concurrent.futures
    import time

    t0 = time.perf_counter()
    exec_dir = str(BASE_DIR / "execution")
    if exec_dir not in sys.path:
        sys.path.insert(0, exec_dir)
    import tts_engine  # type: ignore

    out_dir = pathlib.Path(outdir)
    out_dir.mkdir(parents=True, exist_ok=True)
    raw_wav = out_dir / "voice_raw.wav"
    clean_wav = out_dir / "voice_clean.wav"
    final_wav = out_dir / "final_mix.wav"

    synth_meta = tts_engine.synthesize_text(
        text=text, out_path=raw_wav, engine=engine, voice=voice, speed=speed, style=style, fallback=True
    )
    restore_meta = restore_voice(raw_wav, clean_wav, room=room, room_wet=room_wet)
    dur = float(restore_meta["duration_s"])

    sfx_file: Optional[pathlib.Path] = out_dir / "sfx.wav" if sfx_kind else None
    bed_file: Optional[pathlib.Path] = pathlib.Path(music_path) if music_path else (out_dir / "bed.wav" if ambience_bed else None)

    def _cpu_sfx_and_bed() -> Dict[str, Any]:
        info: Dict[str, Any] = {}
        if sfx_kind and sfx_file is not None:
            info["sfx"] = render_sfx(sfx_kind, sfx_file)
        if not music_path and ambience_bed and bed_file is not None:
            info["bed"] = render_sfx("ambience", bed_file, duration=max(4.0, dur + 1.0))
        return info

    with concurrent.futures.ThreadPoolExecutor(max_workers=2) as pool:
        gpu_future = pool.submit(tts_engine.align_words, clean_wav, model_name=whisper_model, device="auto")
        cpu_future = pool.submit(_cpu_sfx_and_bed)
        align_meta = gpu_future.result()
        cpu_future.result()

    srt_path = out_dir / "timings.srt"
    json_path = out_dir / "timings.json"
    srt_path.write_text(tts_engine._build_srt(align_meta["word_timings"]), encoding="utf-8")
    json_path.write_text(json.dumps(align_meta, indent=2), encoding="utf-8")

    mix_meta = mix_soundtrack(
        clean_wav,
        final_wav,
        sfx_path=sfx_file,
        music_path=bed_file,
        lufs=lufs,
        stems_dir=out_dir / "stems",
        verify_preset=preset,
    )
    return {
        "success": bool(mix_meta.get("verify", {}).get("passed", True)),
        "elapsed_s": round(time.perf_counter() - t0, 2),
        "tts": synth_meta,
        "restore": restore_meta,
        "alignment": {
            "whisper_model": align_meta["whisper_model"],
            "device_used": align_meta["device_used"],
            "compute_type": align_meta["compute_type"],
            "words_count": len(align_meta["word_timings"]),
            "srt_path": str(srt_path.resolve()),
            "json_path": str(json_path.resolve()),
        },
        "mix": mix_meta,
    }


def process_audio(input_file: str, output_file: str, volume_change: float = 0.0) -> Dict[str, Any]:
    """Legacy compatible volume/format processor."""
    from pydub import AudioSegment

    if not os.path.exists(input_file):
        raise FileNotFoundError(f"Input file not found: {input_file}")
    audio = AudioSegment.from_file(input_file)
    if volume_change != 0:
        audio = audio + volume_change
    out_ext = pathlib.Path(output_file).suffix.lstrip(".").lower() or "wav"
    out_fmt = "mp3" if out_ext == "mp3" else "wav"
    pathlib.Path(output_file).parent.mkdir(parents=True, exist_ok=True)
    audio.export(output_file, format=out_fmt)
    return {
        "success": True,
        "input_file": input_file,
        "output_file": output_file,
        "volume_change": volume_change,
        "duration_ms": len(audio),
    }


def main() -> None:
    # Support legacy `--input / --output / --volume` flags directly when no subcommand is given.
    subcommands = {"restore", "mix", "master", "verify", "sfx", "produce", "volume"}
    if len(sys.argv) > 1 and sys.argv[1] not in subcommands and not sys.argv[1].startswith(("-h", "--help")):
        legacy = argparse.ArgumentParser(description="Legacy audio_engine CLI")
        legacy.add_argument("--input", required=True)
        legacy.add_argument("--output", required=True)
        legacy.add_argument("--volume", type=float, default=0.0)
        la = legacy.parse_args()
        print(json.dumps(process_audio(la.input, la.output, la.volume)))
        return

    ap = argparse.ArgumentParser(description=__doc__)
    sub = ap.add_subparsers(dest="cmd", required=True)

    p_rest = sub.add_parser("restore", help="Broadcast vocal restoration + optional room reverb + Pedalboard polish")
    p_rest.add_argument("--input", required=True)
    p_rest.add_argument("--output", required=True)
    p_rest.add_argument("--highpass", type=int, default=80)
    p_rest.add_argument("--no-denoise", action="store_true")
    p_rest.add_argument("--spectral-nr", action="store_true", help="Enable deeper noisereduce pass for noisy mics")
    p_rest.add_argument("--no-deess", action="store_true")
    p_rest.add_argument("--room", choices=["garage", "alley", "street", "hall"], default=None)
    p_rest.add_argument("--room-wet", type=float, default=0.08)
    p_rest.add_argument("--channels", type=int, choices=[1, 2], default=1)

    p_mix = sub.add_parser("mix", help="Duck & EQ-pocket multi-track mixer with 2-pass loudnorm")
    p_mix.add_argument("--voice", required=True)
    p_mix.add_argument("--sfx", default=None)
    p_mix.add_argument("--music", default=None)
    p_mix.add_argument("--output", required=True)
    p_mix.add_argument("--music-db", type=float, default=-6.0)
    p_mix.add_argument("--sfx-db", type=float, default=-5.0)
    p_mix.add_argument("--lufs", type=float, default=-16.0)
    p_mix.add_argument("--music-eq-dip", type=float, default=3.5)
    p_mix.add_argument("--stems", default=None)
    p_mix.add_argument("--verify", default=None, help="Verify output with sound-studio preset (e.g. program)")

    p_mst = sub.add_parser("master", help="Deliverable loudness mastering via sound-studio")
    p_mst.add_argument("--input", required=True)
    p_mst.add_argument("--output", required=True)
    p_mst.add_argument("--preset", default="program")
    p_mst.add_argument("--lufs", type=float, default=None)
    p_mst.add_argument("--true-peak", type=float, default=None)

    p_ver = sub.add_parser("verify", help="Measure loudness, peak, sample rate, bit depth, and mono safety")
    p_ver.add_argument("--input", required=True)
    p_ver.add_argument("--preset", default="program")

    p_sfx = sub.add_parser("sfx", help="Synthesize procedural SFX via sound_kit")
    p_sfx.add_argument("--kind", required=True)
    p_sfx.add_argument("--output", required=True)
    p_sfx.add_argument("--duration", type=float, default=1.0)
    p_sfx.add_argument("--peak-db", type=float, default=-1.0)

    p_prod = sub.add_parser("produce", help="Hybrid CPU+GPU full pipeline: TTS -> restore -> parallel SFX + GPU Whisper -> verified mix")
    p_prod.add_argument("--text", required=True)
    p_prod.add_argument("--outdir", required=True)
    p_prod.add_argument("--engine", default="auto")
    p_prod.add_argument("--voice", default=None)
    p_prod.add_argument("--speed", type=float, default=1.0)
    p_prod.add_argument("--style", default=None)
    p_prod.add_argument("--whisper-model", default="small.en")
    p_prod.add_argument("--room", choices=["garage", "alley", "street", "hall"], default=None)
    p_prod.add_argument("--sfx-kind", default="impact")
    p_prod.add_argument("--music", default=None)
    p_prod.add_argument("--no-ambience", action="store_true")
    p_prod.add_argument("--lufs", type=float, default=-16.0)
    p_prod.add_argument("--preset", default="program")

    p_vol = sub.add_parser("volume", help="Simple dB gain adjustment")
    p_vol.add_argument("--input", required=True)
    p_vol.add_argument("--output", required=True)
    p_vol.add_argument("--volume", type=float, default=0.0)

    args = ap.parse_args()
    if args.cmd == "restore":
        res = restore_voice(
            args.input,
            args.output,
            highpass_hz=args.highpass,
            denoise=not args.no_denoise,
            spectral_nr=args.spectral_nr,
            deess=not args.no_deess,
            room=args.room,
            room_wet=args.room_wet,
            channels=args.channels,
        )
    elif args.cmd == "mix":
        res = mix_soundtrack(
            args.voice,
            args.output,
            sfx_path=args.sfx,
            music_path=args.music,
            music_db=args.music_db,
            sfx_db=args.sfx_db,
            lufs=args.lufs,
            music_eq_dip=args.music_eq_dip,
            stems_dir=args.stems,
            verify_preset=args.verify,
        )
    elif args.cmd == "master":
        res = master_audio(args.input, args.output, preset=args.preset, lufs=args.lufs, true_peak=args.true_peak)
    elif args.cmd == "verify":
        res = verify_audio(args.input, preset=args.preset)
    elif args.cmd == "sfx":
        res = render_sfx(args.kind, args.output, duration=args.duration, peak_db=args.peak_db)
    elif args.cmd == "produce":
        res = hybrid_produce(
            args.text,
            args.outdir,
            engine=args.engine,
            voice=args.voice,
            speed=args.speed,
            style=args.style,
            whisper_model=args.whisper_model,
            room=args.room,
            sfx_kind=None if args.sfx_kind == "none" else args.sfx_kind,
            music_path=args.music,
            ambience_bed=not args.no_ambience,
            lufs=args.lufs,
            preset=args.preset,
        )
    else:
        res = process_audio(args.input, args.output, args.volume)

    print(json.dumps(res, indent=2))
    if args.cmd == "verify" and not res["passed"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
