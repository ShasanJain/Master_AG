"""Deterministic FFmpeg + faster-whisper dual-video split-screen stacker (Shorts / TikTok)."""

from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
import tempfile
from typing import Any, Dict, List, Optional, Tuple


def _even(value: int) -> int:
    return int(value) - (int(value) % 2)


def probe_media(video_path: str) -> Dict[str, Any]:
    """Return duration (seconds) and stream flags via ffprobe."""
    if not os.path.isfile(video_path):
        raise FileNotFoundError(f"Video file not found: {video_path}")
    cmd = [
        "ffprobe",
        "-v", "quiet",
        "-print_format", "json",
        "-show_format",
        "-show_streams",
        video_path,
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False, timeout=30)
    if proc.returncode != 0:
        raise RuntimeError(f"ffprobe failed on {video_path}: {proc.stderr.strip()}")
    data = json.loads(proc.stdout or "{}")
    streams = data.get("streams") or []
    fmt = data.get("format") or {}
    v_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    if v_stream is None:
        raise ValueError(f"No video stream found in {video_path}")
    has_audio = any(s.get("codec_type") == "audio" for s in streams)
    dur_raw = fmt.get("duration") or v_stream.get("duration")
    duration = float(dur_raw) if dur_raw is not None else 0.0
    return {
        "duration": duration,
        "has_audio": has_audio,
        "width": int(v_stream.get("width") or 0),
        "height": int(v_stream.get("height") or 0),
    }


def compute_pane_geometry(
    width: int,
    height: int,
    horizontal: bool = False,
    offset: int = 0,
    min_pane_px: int = 64,
) -> Tuple[Tuple[int, int], Tuple[int, int]]:
    """Compute even (w, h) dimensions for pane A (top/left) and pane B (bottom/right)."""
    out_w = _even(width)
    out_h = _even(height)
    if out_w < min_pane_px * 2 or out_h < min_pane_px * 2:
        raise ValueError(f"Output dimensions {out_w}x{out_h} too small (min {min_pane_px * 2}).")

    if horizontal:
        pane_a_w = _even((out_w // 2) + int(offset))
        pane_b_w = _even(out_w - pane_a_w)
        if pane_a_w < min_pane_px or pane_b_w < min_pane_px:
            raise ValueError(f"Offset {offset} yields invalid pane widths ({pane_a_w}, {pane_b_w}).")
        return (pane_a_w, out_h), (pane_b_w, out_h)

    pane_a_h = _even((out_h // 2) + int(offset))
    pane_b_h = _even(out_h - pane_a_h)
    if pane_a_h < min_pane_px or pane_b_h < min_pane_px:
        raise ValueError(f"Offset {offset} yields invalid pane heights ({pane_a_h}, {pane_b_h}).")
    return (out_w, pane_a_h), (out_w, pane_b_h)


def escape_ffmpeg_subtitles_path(srt_path: str) -> str:
    """Escape a filesystem path cleanly for FFmpeg libass subtitles filter on Windows/POSIX."""
    abs_p = os.path.abspath(srt_path).replace("\\", "/")
    abs_p = abs_p.replace(":", "\\:").replace("'", "\\'")
    return abs_p


def _fmt_srt_time(seconds: float) -> str:
    ms_total = max(0, int(round(seconds * 1000)))
    hh, rem = divmod(ms_total, 3_600_000)
    mm, rem = divmod(rem, 60_000)
    ss, ms = divmod(rem, 1000)
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"


def group_words_to_srt(words: List[Dict[str, Any]], max_words: int = 5) -> str:
    """Format word-level timestamps [{word, start, end}, ...] into readable <= max_words SRT blocks."""
    max_words = max(1, int(max_words))
    clean_words = [w for w in words if str(w.get("word", "")).strip()]
    blocks: List[str] = []
    idx = 1
    for i in range(0, len(clean_words), max_words):
        chunk = clean_words[i:i + max_words]
        start_s = float(chunk[0]["start"])
        end_s = max(start_s + 0.1, float(chunk[-1]["end"]))
        text = " ".join(str(w["word"]).strip() for w in chunk)
        blocks.append(f"{idx}\n{_fmt_srt_time(start_s)} --> {_fmt_srt_time(end_s)}\n{text}\n")
        idx += 1
    return "\n".join(blocks)


def generate_srt_from_video(
    primary_video: str,
    out_srt_path: str,
    model_size: str = "base",
    max_words: int = 5,
) -> str:
    """Extract audio from primary_video and transcribe word-timed SRT via faster-whisper."""
    from faster_whisper import WhisperModel

    tmp_wav = out_srt_path + ".tmp.wav"
    try:
        subprocess.run(
            ["ffmpeg", "-y", "-i", primary_video, "-vn", "-ar", "16000", "-ac", "1", tmp_wav],
            capture_output=True, text=True, check=True, timeout=120,
        )
        model = WhisperModel(model_size, device="cpu", compute_type="int8")
        segments, _ = model.transcribe(tmp_wav, word_timestamps=True)
        words: List[Dict[str, Any]] = []
        for seg in segments:
            if getattr(seg, "words", None):
                for w in seg.words:
                    words.append({"word": w.word, "start": w.start, "end": w.end})
            elif getattr(seg, "text", "").strip():
                words.append({"word": seg.text.strip(), "start": seg.start, "end": seg.end})
        srt_text = group_words_to_srt(words, max_words=max_words)
        os.makedirs(os.path.dirname(os.path.abspath(out_srt_path)), exist_ok=True)
        with open(out_srt_path, "w", encoding="utf-8") as f:
            f.write(srt_text)
        return out_srt_path
    finally:
        if os.path.exists(tmp_wav):
            try:
                os.remove(tmp_wav)
            except OSError:
                pass


def build_ffmpeg_command(
    primary_video: str,
    secondary_video: str,
    output_path: str,
    primary_meta: Dict[str, Any],
    width: int = 1080,
    height: int = 1920,
    horizontal: bool = False,
    offset: int = 0,
    swap: bool = False,
    fps: int = 30,
    video_bitrate: str = "2M",
    audio_bitrate: str = "192k",
    preset: str = "medium",
    subtitle_path: Optional[str] = None,
    font_size: int = 16,
) -> List[str]:
    """Assemble argument-safe FFmpeg command for dual-video cover-cropped split stacking."""
    pane_a_dim, pane_b_dim = compute_pane_geometry(width, height, horizontal=horizontal, offset=offset)
    # Input 0 = primary, Input 1 = secondary looped to cover primary duration
    if swap:
        # Secondary occupies pane A (top/left), Primary occupies pane B (bottom/right)
        pane_sec, pane_pri = pane_a_dim, pane_b_dim
        stack_order = "[sec][pri]"
    else:
        pane_pri, pane_sec = pane_a_dim, pane_b_dim
        stack_order = "[pri][sec]"

    stack_filter = "hstack=inputs=2" if horizontal else "vstack=inputs=2"
    fc_parts = [
        f"[0:v]fps={fps},scale={pane_pri[0]}:{pane_pri[1]}:force_original_aspect_ratio=increase,"
        f"crop={pane_pri[0]}:{pane_pri[1]},setsar=1[pri]",
        f"[1:v]fps={fps},scale={pane_sec[0]}:{pane_sec[1]}:force_original_aspect_ratio=increase,"
        f"crop={pane_sec[0]}:{pane_sec[1]},setsar=1[sec]",
    ]
    if subtitle_path:
        esc_srt = escape_ffmpeg_subtitles_path(subtitle_path)
        fc_parts.append(f"{stack_order}{stack_filter}[stacked]")
        fc_parts.append(
            f"[stacked]subtitles='{esc_srt}':force_style='FontSize={int(font_size)},Alignment=2,MarginV=120'[outv]"
        )
    else:
        fc_parts.append(f"{stack_order}{stack_filter}[outv]")

    cmd = [
        "ffmpeg", "-y",
        "-i", primary_video,
        "-stream_loop", "-1", "-i", secondary_video,
        "-filter_complex", ";".join(fc_parts),
        "-map", "[outv]",
    ]
    if primary_meta.get("has_audio"):
        cmd.extend(["-map", "0:a?", "-c:a", "aac", "-b:a", audio_bitrate])
    else:
        cmd.append("-an")

    if primary_meta.get("duration", 0) > 0:
        cmd.extend(["-t", f"{primary_meta['duration']:.3f}"])

    cmd.extend([
        "-c:v", "libx264",
        "-b:v", video_bitrate,
        "-preset", preset,
        "-pix_fmt", "yuv420p",
        "-movflags", "+faststart",
        output_path,
    ])
    return cmd


def stack_videos(
    primary_video: str,
    secondary_video: str,
    output_path: str,
    horizontal: bool = False,
    offset: int = 0,
    swap: bool = False,
    width: int = 1080,
    height: int = 1920,
    fps: int = 30,
    video_bitrate: str = "2M",
    audio_bitrate: str = "192k",
    preset: str = "medium",
    subtitle_path: Optional[str] = None,
    auto_subtitles: bool = False,
    whisper_model: str = "base",
    max_words: int = 5,
    font_size: int = 16,
) -> Dict[str, Any]:
    """Run probe, optional Whisper SRT generation, FFmpeg dual-stack render, and output probe."""
    if not shutil.which("ffmpeg") or not shutil.which("ffprobe"):
        raise RuntimeError("ffmpeg and ffprobe must both be available on PATH.")

    primary_meta = probe_media(primary_video)
    probe_media(secondary_video)  # Validate secondary clip early
    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)

    active_srt = subtitle_path
    generated_srt = False
    if not active_srt and auto_subtitles:
        if not primary_meta.get("has_audio"):
            raise ValueError("Cannot auto-generate subtitles: primary_video has no audio stream.")
        base_no_ext, _ = os.path.splitext(os.path.abspath(output_path))
        active_srt = base_no_ext + ".srt"
        generate_srt_from_video(primary_video, active_srt, model_size=whisper_model, max_words=max_words)
        generated_srt = True

    cmd = build_ffmpeg_command(
        primary_video=primary_video,
        secondary_video=secondary_video,
        output_path=output_path,
        primary_meta=primary_meta,
        width=width,
        height=height,
        horizontal=horizontal,
        offset=offset,
        swap=swap,
        fps=fps,
        video_bitrate=video_bitrate,
        audio_bitrate=audio_bitrate,
        preset=preset,
        subtitle_path=active_srt,
        font_size=font_size,
    )
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False, timeout=600)
    if proc.returncode != 0:
        raise RuntimeError(f"FFmpeg dual-stack failed ({proc.returncode}): {proc.stderr[-600:]}")

    out_meta = probe_media(output_path)
    return {
        "status": "ok",
        "output": os.path.abspath(output_path),
        "dimensions": f"{out_meta['width']}x{out_meta['height']}",
        "duration_s": round(out_meta["duration"], 3),
        "has_audio": out_meta["has_audio"],
        "layout": "horizontal" if horizontal else "vertical",
        "swapped": swap,
        "offset_px": offset,
        "subtitle_path": os.path.abspath(active_srt) if active_srt else None,
        "subtitles_generated": generated_srt,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Stack two videos vertically or horizontally for Shorts/TikTok.")
    parser.add_argument("primary_video", help="Primary MP4 (supplies audio and subtitle source)")
    parser.add_argument("secondary_video", help="Secondary MP4 (auto-looped/trimmed to match primary duration)")
    parser.add_argument("-o-out", "--output", default=os.path.join(".tmp", "dual_stack_out.mp4"), help="Output MP4 path")
    parser.add_argument("-l", "--subtitle_path", dest="subtitle_path", default=None, help="Existing .srt subtitle file")
    parser.add_argument("-k", "--horizontal", action="store_true", help="Stack horizontally side-by-side")
    parser.add_argument("-a", "--automatic_subtitles", dest="auto_subtitles", action="store_true", help="Auto-generate SRT via faster-whisper")
    parser.add_argument("-o", "--offset", type=int, default=0, help="Split offset in pixels (evenized)")
    parser.add_argument("-s", "--swap", action="store_true", help="Place secondary video on top/left")
    parser.add_argument("--video_bitrate", default="2M")
    parser.add_argument("--audio_bitrate", default="192k")
    parser.add_argument("--preset", default="medium")
    parser.add_argument("-f", "--font_size", type=int, default=16)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--whisper_model", default="base")
    parser.add_argument("--max_words", type=int, default=5)
    parser.add_argument("--set_dimensions", nargs=2, type=int, default=[1080, 1920], metavar=("WIDTH", "HEIGHT"))
    args = parser.parse_args()

    res = stack_videos(
        primary_video=args.primary_video,
        secondary_video=args.secondary_video,
        output_path=args.output,
        horizontal=args.horizontal,
        offset=args.offset,
        swap=args.swap,
        width=args.set_dimensions[0],
        height=args.set_dimensions[1],
        fps=args.fps,
        video_bitrate=args.video_bitrate,
        audio_bitrate=args.audio_bitrate,
        preset=args.preset,
        subtitle_path=args.subtitle_path,
        auto_subtitles=args.auto_subtitles,
        whisper_model=args.whisper_model,
        max_words=args.max_words,
        font_size=args.font_size,
    )
    print(json.dumps(res, indent=2))
    return 0


if __name__ == "__main__":
    sys.exit(main())
