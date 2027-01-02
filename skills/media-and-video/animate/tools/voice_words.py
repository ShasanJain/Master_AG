#!/usr/bin/env python3
"""Word timings for a voice-over, read from the audio itself via unified execution/tts_engine.py
(faster-whisper with FFmpeg 16 kHz decode + CUDA->CPU fallback) or standalone fallback.
   usage: python tools/voice_words.py <voice.wav> [--model small.en]
   prints JSON: [{"w": "word", "t0": 1.23, "t1": 1.51}, ...]"""
import json
import pathlib
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parents[4]
EXEC_DIR = REPO_ROOT / "execution"


def transcribe_unified(wav, model_name):
    if str(EXEC_DIR) not in sys.path:
        sys.path.insert(0, str(EXEC_DIR))
    from tts_engine import align_words  # type: ignore

    return align_words(wav, model_name=model_name, device="auto")["words"]


def transcribe_faster(wav, model_name):
    from faster_whisper import WhisperModel
    m = WhisperModel(model_name, device='cpu', compute_type='int8')
    segs, _ = m.transcribe(wav, word_timestamps=True, vad_filter=False, beam_size=5, language='en')
    out = []
    for s in segs:
        for w in s.words or []:
            out.append({'w': w.word.strip(), 't0': round(float(w.start), 3), 't1': round(float(w.end), 3)})
    return out


def transcribe_standard(wav, model_name):
    import whisper
    target = 'tiny.en' if 'tiny' in model_name or 'small' in model_name else 'base.en'
    m = whisper.load_model(target)
    res = m.transcribe(wav, word_timestamps=True, fp16=False)
    out = []
    for s in res.get('segments', []):
        for w in s.get('words', []):
            out.append({'w': w['word'].strip(), 't0': round(float(w['start']), 3), 't1': round(float(w['end']), 3)})
    return out


def main():
    args = sys.argv[1:]
    model = 'small.en'
    if '--model' in args:
        i = args.index('--model')
        model = args[i + 1]
        del args[i:i + 2]
    if not args:
        sys.exit(1)

    wav = args[0]
    out = None

    try:
        out = transcribe_unified(wav, model)
    except Exception:
        try:
            out = transcribe_faster(wav, model)
        except ImportError:
            try:
                out = transcribe_standard(wav, model)
            except ImportError:
                sys.exit(1)

    if out is not None:
        print(json.dumps(out))
    else:
        sys.exit(1)


if __name__ == '__main__':
    main()
