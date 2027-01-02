# Audio Production & TTS Workflow Directive

## Purpose
Prevent TTS, vocal cleanup, spatial DSP, procedural SFX, and loudness mastering code from staying fragmented inside individual media skills.

## Canonical Execution Engines
1. **TTS & Word Alignment:** `execution/tts_engine.py` (wrapped cleanly by `execution/video_brain_tts.py`).
   - Primary offline voice: `kokoro` (`~/.cache/kokoro/kokoro-v1.0.onnx` + `voices-v1.0.bin`, 54 voices).
   - Free-tier expressive cloud voice: `gemini` (`GEMINI_API_KEY`, `gemini-2.5-flash-preview-tts`).
   - Fallback engines: `edge` (`edge-tts`), `kittentts`.
   - Word timing alignment: `faster-whisper` (`small.en` default, `medium.en` opt-in) decoded via `ffmpeg` 16 kHz PCM (bypassing broken `PyAV` `metadata_errors`), with GPU CUDA (`int8_float16`) -> CPU (`int8`) auto-fallback.
2. **Studio Restoration, Mixing & Mastering:** `execution/audio_engine.py`.
   - `restore`: FFmpeg `highpass=80` + `afftdn` + warmth/presence EQ + `deesser` + `acompressor` + optional `noisereduce` + `mixlib` convolution reverb + `pedalboard` compressor/limiter.
   - `mix`: Stereo 48 kHz voice + SFX + music slow leveller + `2.4 kHz` vocal-pocket EQ + `sidechaincompress` ducking + 2-pass linear `loudnorm` + `sound.py verify`.
   - `sfx` / `master` / `verify`: Bridges directly to `skills/media-and-video/sound-studio/scripts/sound_kit.py` & `sound.py`.

## Storage Policy (`C:` NVMe vs `D:` SATA)
- **Active code, `.cache/kokoro`, active Whisper models, and runtime renders:** Keep on `C:` NVMe SSD for lowest latency; pass `--no-cache-dir` to `pip` installs.
- **Sample SFX libraries (`SOUND_SAMPLE_DIR`):** Stored on `D:\audio-assets` (`941 GB` SATA HDD) via `.env`.

## Skill Integration Rules
- `animate` (`tools/tts.mjs`, `tools/voice_words.py`) routes through `execution/tts_engine.py`.
- `cinematic-film` (`scripts/tts_say.py`) defaults to `--engine auto` (`execution/tts_engine.py`) instead of robotic Windows `sapi5`.
- New audio workflows must import/invoke `execution/tts_engine.py` and `execution/audio_engine.py` rather than reimplementing TTS or FFmpeg filters.
