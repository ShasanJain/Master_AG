import os
import subprocess
from PIL import Image

VIDEO_PATH = '.tmp/ref_vzsr/input.webm'
OUT_DIR = '.tmp/ref_vzsr/frames'
os.makedirs(OUT_DIR, exist_ok=True)

# Sample 35 frames across the first 60 seconds (every ~1.7s)
N_FRAMES = 35
DURATION = 60.0

timestamps = [round(i * (DURATION / (N_FRAMES - 1)), 2) for i in range(N_FRAMES)]

frame_files = []
for i, ts in enumerate(timestamps):
    out_file = os.path.join(OUT_DIR, f"frame_{i:02d}.jpg")
    cmd = [
        'ffmpeg', '-y', '-ss', str(ts), '-i', VIDEO_PATH,
        '-vframes', '1', '-q:v', '2', out_file
    ]
    subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, check=True)
    frame_files.append(out_file)

print(f"Extracted {len(frame_files)} frames.")

# Create 5 columns x 7 rows contact sheet
COLS = 5
ROWS = 7
W_THUMB = 216
H_THUMB = 384

sheet = Image.new('RGB', (COLS * W_THUMB, ROWS * H_THUMB), '#0b0f19')

for idx, fpath in enumerate(frame_files):
    if os.path.exists(fpath):
        img = Image.open(fpath)
        img = img.resize((W_THUMB, H_THUMB), Image.Resampling.LANCZOS)
        c = idx % COLS
        r = idx // COLS
        sheet.paste(img, (c * W_THUMB, r * H_THUMB))

ARTIFACT_PATH = 'C:/Users/swaya/.gemini/antigravity/brain/96a085da-8372-472f-a55c-caccdc0f5ee0/abrahamic_ref_sheet.jpg'
sheet.save(ARTIFACT_PATH, quality=90)
print(f"Contact sheet saved to {ARTIFACT_PATH}")
