import json

try:
    with open('pieces/big_ben_creation/voice/words.json', 'r', encoding='utf-8') as f:
        raw_words = json.load(f)
except Exception:
    with open('pieces/big_ben_creation/voice/words.json', 'r', encoding='utf-16') as f:
        raw_words = json.load(f)

lines = [
    {
        "start": 0.0,
        "end": 6.48,
        "text": "In 1858, London cast Big Ben: a 13-ton bronze giant pulled by 16 white horses."
    },
    {
        "start": 7.24,
        "end": 9.1,
        "text": "Hoisted 200 feet into the belfry of Elizabeth Tower..."
    },
    {
        "start": 9.32,
        "end": 11.02,
        "text": "It cracked after just two months."
    },
    {
        "start": 11.76,
        "end": 14.7,
        "text": "Instead of scrapping it, they rotated the bell 90 degrees..."
    },
    {
        "start": 15.04,
        "end": 17.2,
        "text": "Giving Big Ben its iconic, slightly cracked chime."
    }
]

words = []
for w in raw_words:
    words.append({
        "word": w["w"],
        "start": w["t0"],
        "end": w["t1"]
    })

voice_data = {
    "duration": 20.0,
    "lines": lines,
    "words": words
}

with open('pieces/big_ben_creation/voice.json', 'w', encoding='utf-8') as f:
    json.dump(voice_data, f, indent=2)

print("Wrote pieces/big_ben_creation/voice.json")
