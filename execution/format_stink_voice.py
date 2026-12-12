import json

try:
    with open('pieces/great_stink_1858/voice/words.json', 'r', encoding='utf-8') as f:
        raw_words = json.load(f)
except Exception:
    with open('pieces/great_stink_1858/voice/words.json', 'r', encoding='utf-16') as f:
        raw_words = json.load(f)

# Lines with natural punctuation clauses
lines = [
    {
        "start": 0.0,
        "end": 3.92,
        "text": "In the scorching summer of 1858, London had a deadly problem:"
    },
    {
        "start": 4.26,
        "end": 6.04,
        "text": "The River Thames was cooking in sewage."
    },
    {
        "start": 7.0,
        "end": 10.82,
        "text": "The stench panicked Parliament into passing a sewer bill in just 18 days."
    },
    {
        "start": 11.62,
        "end": 14.8,
        "text": "Engineer Joseph Bazalgette built 1,100 miles of brick tunnels—"
    },
    {
        "start": 14.8,
        "end": 16.5,
        "text": "And saved the city."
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

with open('pieces/great_stink_1858/voice.json', 'w', encoding='utf-8') as f:
    json.dump(voice_data, f, indent=2)

print("Wrote pieces/great_stink_1858/voice.json")
