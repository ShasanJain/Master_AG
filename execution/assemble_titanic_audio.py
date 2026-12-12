import os
import subprocess
import json
import wave
import whisper

OUT_DIR = os.path.abspath('pieces/titanic_bulkheads/voice')
PIECE_DIR = os.path.abspath('pieces/titanic_bulkheads')

# Exact target start seconds on 120 BPM grid
CLIPS = [
    ('shot1.mp3', 0.25),
    ('shot2.mp3', 4.75),
    ('shot3.mp3', 8.50),
    ('shot4.mp3', 12.75),
    ('shot5.mp3', 17.75),
    ('shot6.mp3', 22.25),
    ('shot7.mp3', 26.75)
]

def main():
    wav_clips = []
    for f, t_start in CLIPS:
        mp3_path = os.path.join(OUT_DIR, f)
        wav_path = os.path.join(OUT_DIR, f.replace('.mp3', '.wav'))
        # Convert to 48kHz mono 16-bit PCM wav
        cmd = ['ffmpeg', '-y', '-i', mp3_path, '-ar', '48000', '-ac', '1', wav_path]
        subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
        wav_clips.append((wav_path, t_start))

    total_samples = 30 * 48000
    master_samples = bytearray(total_samples * 2) # 16-bit mono

    for wav_path, t_start in wav_clips:
        start_sample = int(t_start * 48000)
        with wave.open(wav_path, 'rb') as wf:
            data = wf.readframes(wf.getnframes())
            end_sample = min(total_samples, start_sample + len(data) // 2)
            for i in range(start_sample, end_sample):
                src_idx = (i - start_sample) * 2
                dst_idx = i * 2
                val = int.from_bytes(data[src_idx:src_idx+2], byteorder='little', signed=True)
                master_samples[dst_idx:dst_idx+2] = val.to_bytes(2, byteorder='little', signed=True)

    master_wav = os.path.join(OUT_DIR, 'voice.wav')
    with wave.open(master_wav, 'wb') as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(48000)
        wf.writeframes(master_samples)
    print(f"Master voice written: {master_wav} (30.00s)")

    # Run Whisper tiny.en to get exact word timings
    print("Running Whisper word alignment...")
    model = whisper.load_model('tiny.en')
    result = model.transcribe(master_wav, word_timestamps=True)

    words_out = []
    for seg in result['segments']:
        for w in seg.get('words', []):
            words_out.append({
                'word': w['word'].strip(),
                'start': round(w['start'], 3),
                'end': round(w['end'], 3)
            })

    voice_json = os.path.join(PIECE_DIR, 'voice.json')
    with open(voice_json, 'w') as f:
        json.dump(words_out, f, indent=2)
    print(f"Wrote {len(words_out)} word timings to {voice_json}")

if __name__ == '__main__':
    main()
