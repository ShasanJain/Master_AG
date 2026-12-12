import asyncio
import os
import ssl
import certifi
import edge_tts

VOICE = "en-GB-RyanNeural"
RATE = "+18%"
PITCH = "+0Hz"

LINES = [
    {"id": "l1", "text": "She hung beehives on a wire all the way around a farm in Africa."},
    {"id": "l2", "text": "And what happened next changed elephant conservation forever."},
    {"id": "l3", "text": "Every night, hungry elephants would walk out of the park and raid the crops."},
    {"id": "l4", "text": "Local farmers tried everything to stop them: firecrackers, bright lights, banging drums."},
    {"id": "l5", "text": "Nothing worked. The elephants just ignored them."},
    {"id": "l6", "text": "Until a scientist named Doctor Lucy King noticed something unusual."},
    {"id": "l7", "text": "She noticed that elephants would run away from the sound of angry bees."},
    {"id": "l8", "text": "So she built a simple fence using wooden posts and suspended beehives connected by a single wire."},
    {"id": "l9", "text": "When an elephant walks into the wire..."},
    {"id": "l10", "text": "The hives swing..."},
    {"id": "l11", "text": "Disturbing thousands of bees inside."},
    {"id": "l12", "text": "Elephants have super sensitive skin around their eyes and trunks, and they hate being stung."},
    {"id": "l13", "text": "The result? Elephants turned around and ran away eighty percent of the time."},
    {"id": "l14", "text": "The farmers' crops were completely protected."},
    {"id": "l15", "text": "And the best part: the farmers collected the honey and sold it for extra income."}
]

async def generate():
    ssl_ctx = ssl.create_default_context(cafile=certifi.where())
    out_dir = os.path.dirname(os.path.abspath(__file__))
    print(f"Generating 15 takes to {out_dir} with voice {VOICE} at rate {RATE}...")
    for item in LINES:
        out_file = os.path.join(out_dir, f"{item['id']}.mp3")
        communicate = edge_tts.Communicate(item["text"], VOICE, rate=RATE, pitch=PITCH)
        await communicate.save(out_file)

if __name__ == "__main__":
    asyncio.run(generate())
