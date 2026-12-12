import json

with open('.tmp/ref_m3gav/transcript.json', encoding='utf-8') as f:
    d = json.load(f)

lines = []
for s in d['segments']:
    if s['start'] < 30.5:
        t0 = round(s['start'], 2)
        t1 = round(min(s['end'], 30.5), 2)
        text = s['text'].strip()
        words = []
        # Approximate word timings across segment duration
        w_list = text.split()
        dur = t1 - t0
        w_dur = dur / max(1, len(w_list))
        for i, w in enumerate(w_list):
            words.append({
                "w": w,
                "t0": round(t0 + i * w_dur, 2),
                "t1": round(t0 + (i + 1) * w_dur, 2)
            })
        lines.append({
            "id": f"l{len(lines) + 1}",
            "text": text,
            "t0": t0,
            "t1": t1,
            "words": words
        })

voice_data = {
    "duration": 30.5,
    "lines": lines
}

with open('pieces/liberty_bell/voice.json', 'w', encoding='utf-8') as f:
    json.dump(voice_data, f, indent=2)

print(f"Generated {len(lines)} voice lines for liberty_bell. Duration: 30.5s")
for l in lines:
    print(f"[{l['t0']} - {l['t1']}] {l['text']}")
