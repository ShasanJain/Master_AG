import asyncio
import os
import json
import edge_tts
import subprocess

VOICE = 'en-US-ChristopherNeural'
OUT_DIR = os.path.abspath('pieces/titanic_bulkheads/voice')
os.makedirs(OUT_DIR, exist_ok=True)

LINES = [
    {
        'id': 'shot1',
        'text': 'Everyone thinks a 300-foot continuous tear sliced open the hull of the Titanic...',
        'file': 'shot1.mp3',
        'target_start': 0.25
    },
    {
        'id': 'shot2',
        'text': '...but forensic sonar scans proved the real opening was just twelve square feet.',
        'file': 'shot2.mp3',
        'target_start': 4.75
    },
    {
        'id': 'shot3',
        'text': 'In freezing waters, brittle wrought iron rivets sheared and popped along the seams.',
        'file': 'shot3.mp3',
        'target_start': 8.50
    },
    {
        'id': 'shot4',
        'text': 'Even then, the ship was designed to float with four flooded compartments.',
        'file': 'shot4.mp3',
        'target_start': 12.75
    },
    {
        'id': 'shot5',
        'text': 'The fatal flaw? Five compartments flooded, dragging the heavy bow downward...',
        'file': 'shot5.mp3',
        'target_start': 17.75
    },
    {
        'id': 'shot6',
        'text': '...and the watertight bulkheads stopped short at E Deck with open tops.',
        'file': 'shot6.mp3',
        'target_start': 22.25
    },
    {
        'id': 'shot7',
        'text': 'Like an ice cube tray, water spilled over the ceiling into every dry room.',
        'file': 'shot7.mp3',
        'target_start': 26.75
    }
]

async def synthesize():
    for item in LINES:
        path = os.path.join(OUT_DIR, item['file'])
        communicate = edge_tts.Communicate(item['text'], VOICE, rate='+4%')
        await communicate.save(path)
        print(f"Synthesized: {item['file']}")

if __name__ == '__main__':
    asyncio.run(synthesize())
