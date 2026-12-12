import json

with open('pieces/beehive_fence/voice.json', 'r', encoding='utf-8') as f:
    v = json.load(f)

captions = []
for line in v['lines']:
    words = line['words']
    i = 0
    while i < len(words):
        w1 = words[i]
        if i + 1 < len(words) and (len(w1['w']) + len(words[i+1]['w']) <= 12) and not w1['w'].endswith((',', '.', '?', '!', ':')):
            w2 = words[i+1]
            captions.append({
                'text': f"{w1['w']} {w2['w']}",
                't0': round(w1['t0'], 2),
                't1': round(w2['t1'], 2)
            })
            i += 2
        else:
            captions.append({
                'text': w1['w'],
                't0': round(w1['t0'], 2),
                't1': round(w1['t1'], 2)
            })
            i += 1

print(f"Generated {len(captions)} caption chunks")
for c in captions[:8]:
    print(f"  [{c['t0']} - {c['t1']}] {c['text']}")

with open('pieces/beehive_fence/captions.json', 'w', encoding='utf-8') as f:
    json.dump(captions, f, indent=2)
