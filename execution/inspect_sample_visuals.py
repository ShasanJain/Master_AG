import os
import cv2
import numpy as np
from PIL import Image

def inspect_visual_details():
    frames_dir = "references/2d_sample/frames"
    # Check frame 001, 005, 010, 020, 035, 045, 055
    sample_indices = [1, 5, 10, 20, 35, 42, 55]
    results = []
    
    for idx in sample_indices:
        fname = f"frame_{idx:03d}.jpg"
        p = os.path.join(frames_dir, fname)
        if not os.path.exists(p):
            continue
        im = Image.open(p)
        arr = np.array(im) # 640x360x3
        
        # Subtitle region: typically bottom 20-30% of screen (y: 400 to 580)
        sub_roi = arr[420:560, :]
        # Check bright text pixels in sub_roi
        # Find dominant colors in full frame
        pixels = arr.reshape(-1, 3)
        # sample 1000 pixels
        sample_px = pixels[np.random.choice(pixels.shape[0], 2000, replace=False)]
        
        # Find unique color clusters (kmeans or simple histogram)
        criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 10, 1.0)
        _, labels, centers = cv2.kmeans(sample_px.astype(np.float32), 5, None, criteria, 10, cv2.KMEANS_RANDOM_CENTERS)
        hex_colors = ['#{:02x}{:02x}{:02x}'.format(int(c[0]), int(c[1]), int(c[2])) for c in centers]
        
        # Detect edges to see if there is line art / outlines
        gray = cv2.cvtColor(arr, cv2.COLOR_RGB2GRAY)
        edges = cv2.Canny(gray, 50, 150)
        edge_density = float(np.mean(edges > 0))
        
        results.append({
            "frame": fname,
            "colors": hex_colors,
            "edge_density": round(edge_density, 4)
        })

    for r in results:
        print(r)

if __name__ == "__main__":
    inspect_visual_details()
