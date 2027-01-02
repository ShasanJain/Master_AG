---
name: audio-master
description: Unified Master-AG audio production router connecting Kokoro ONNX, Gemini Expressive TTS, Edge TTS, faster-whisper word alignment, FFmpeg broadcast vocal restoration, Pedalboard mastering, launch-video spatial DSP, and sound-studio procedural SFX & LUFS verification.
---

# Master Audio & TTS Hub

Unified 3-layer audio orchestrator bridging all TTS engines, vocal restoration, procedural SFX, convolution reverb, music ducking, and broadcast LUFS mastering across the entire workspace without leaving DSP trapped inside single-video skills.

## Routing Architecture

1. **Voice & Word Alignment (`execution/tts_engine.py`, `execution/video_brain_tts.py`)**: Uses local offline `kokoro-onnx` (54 neural voices, default), free-tier Gemini Expressive TTS (`GEMINI_API_KEY` via `google.genai`), multi-voice `edge-tts`, and `faster-whisper` (`small.en` / `medium.en`) with automatic CUDA-to-CPU fallback.
2. **Vocal Restoration & Spatial Mixing (`execution/audio_engine.py`)**: Runs FFmpeg `highpass=80`, `afftdn` denoise, warmth/presence EQ, `deesser`, `acompressor`, optional `noisereduce`, convolution reverb from `launch-video` (`mixlib`), and `pedalboard` (`0.9.26`) limiting before 2-pass linear `loudnorm` ducking (`-16 LUFS`).
3. **Procedural SFX & Broadcast Verification (`skills/media-and-video/sound-studio/`)**: Synthesizes 13 `sound_kit` SFX primitives, manages CC0 packs in `D:\audio-assets` (`SOUND_SAMPLE_DIR`), and enforces EBU R128 compliance via `sound.py verify`.
4. **Connected Video Pipelines (`animate`, `cinematic-film`, `launch-video`, `openmontage`)**: Skill-level TTS and audio steps route directly through `execution/tts_engine.py` and `execution/audio_engine.py` so every video pipeline benefits automatically.
5. **Compute & Storage Split (`C:` NVMe vs `D:` SATA)**: Keep Python runtime, `kokoro-onnx`, active `faster-whisper` weights, and working scratch audio on `C:` NVMe, and route bulk CC0 sample packs and rendered archives to `D:\audio-assets`.

## Standard Production Commands

- Full hybrid CPU+GPU pipeline (`tts -> restore -> parallel SFX/bed + GPU Whisper -> verified mix`): `python execution/audio_engine.py produce --text "..." --outdir .tmp/prod --engine auto --room alley`
- Synthesize + word-align narration: `python execution/tts_engine.py --text "..." --engine auto --whisper-model small.en --outdir .tmp/vo`
- Restore voice + add spatial room: `python execution/audio_engine.py restore --input voice.wav --output voice_clean.wav --room alley`
- Mix voice + SFX + ducked music: `python execution/audio_engine.py mix --voice voice_clean.wav --sfx sfx.wav --music bed.wav --output final_mix.wav --verify program`
- Inspect capabilities & VST plugins: `python skills/media-and-video/sound-studio/scripts/sound.py doctor`
