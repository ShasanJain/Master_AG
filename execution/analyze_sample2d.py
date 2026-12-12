import os
import json
import numpy as np
from PIL import Image

def analyze_frames(frames_dir):
    frames = sorted([f for f in os.listdir(frames_dir) if f.endswith('.jpg')])
    if not frames:
        print("No frames found")
        return
    
    diffs = []
    prev_im = None
    color_samples = []

    print(f"Total sampled frames: {len(frames)}")
    for i, fname in enumerate(frames):
        p = os.path.join(frames_dir, fname)
        im = Image.open(p).convert('RGB')
        arr = np.array(im, dtype=np.float32)
        
        # Color sampling
        w, h = im.size
        # sample center, top, bottom
        center_color = arr[int(h*0.5), int(w*0.5)].tolist()
        bg_color = arr[int(h*0.1), int(w*0.5)].tolist()
        color_samples.append({
            "second": i,
            "center": [int(c) for c in center_color],
            "top": [int(c) for c in bg_color]
        })
        
        if prev_im is not None:
            diff = float(np.mean(np.abs(arr - prev_arr)))
            diffs.append((i, diff))
        prev_im = im
        prev_arr = arr

    # Detect major cuts (large diffs)
    threshold = 25.0
    cuts = [sec for sec, diff in diffs if diff > threshold]
    print(f"Detected cuts at seconds (diff > {threshold}): {cuts}")
    
    # Save diffs
    with open("references/2d_sample/frame_analysis.json", "w") as f:
        json.dump({"cuts": cuts, "diffs": diffs, "color_samples": color_samples[:20]}, f, indent=2)
    print("Frame analysis complete.")

if __name__ == "__main__":
    analyze_frames("references/2d_sample/frames")
