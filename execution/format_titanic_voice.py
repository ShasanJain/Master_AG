import json

LINES = [
    {
        "id": "l1",
        "text": "Everyone thinks a 300-foot continuous tear sliced open the hull of the Titanic...",
        "t0": 0.25,
        "t1": 4.25
    },
    {
        "id": "l2",
        "text": "...but forensic sonar scans proved the real opening was just twelve square feet.",
        "t0": 4.75,
        "t1": 8.00
    },
    {
        "id": "l3",
        "text": "In freezing waters, brittle wrought iron rivets sheared and popped along the seams.",
        "t0": 8.50,
        "t1": 12.25
    },
    {
        "id": "l4",
        "text": "Even then, the ship was designed to float with four flooded compartments.",
        "t0": 12.75,
        "t1": 17.00
    },
    {
        "id": "l5",
        "text": "The fatal flaw? Five compartments flooded, dragging the heavy bow downward...",
        "t0": 17.75,
        "t1": 21.75
    },
    {
        "id": "l6",
        "text": "...and the watertight bulkheads stopped short at E Deck with open tops.",
        "t0": 22.25,
        "t1": 26.25
    },
    {
        "id": "l7",
        "text": "Like an ice cube tray, water spilled over the ceiling into every dry room.",
        "t0": 26.75,
        "t1": 29.75
    }
]

lines_out = []
for item in LINES:
    t0 = item["t0"]
    t1 = item["t1"]
    words_list = item["text"].split()
    dur = t1 - t0
    w_dur = dur / max(1, len(words_list))
    words = []
    for i, w in enumerate(words_list):
        words.append({
            "w": w,
            "t0": round(t0 + i * w_dur, 2),
            "t1": round(t0 + (i + 1) * w_dur, 2)
        })
    lines_out.append({
        "id": item["id"],
        "text": item["text"],
        "t0": t0,
        "t1": t1,
        "words": words
    })

voice_data = {
    "duration": 30.0,
    "lines": lines_out
}

with open("pieces/titanic_bulkheads/voice.json", "w", encoding="utf-8") as f:
    json.dump(voice_data, f, indent=2)

print(f"Formatted voice.json with {len(lines_out)} lines.")
