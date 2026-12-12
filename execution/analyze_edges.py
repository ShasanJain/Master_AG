import os
import cv2
import numpy as np

CROP_DIR = 'C:/Users/swaya/.gemini/antigravity/brain/96a085da-8372-472f-a55c-caccdc0f5ee0/abrahamic_crops'

for fname in os.listdir(CROP_DIR):
    if not fname.endswith('.jpg'): continue
    path = os.path.join(CROP_DIR, fname)
    img = cv2.imread(path)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    edges = cv2.Canny(gray, 50, 150)
    edge_density = np.sum(edges > 0) / edges.size
    print(f"{fname}: mean_brightness={np.mean(gray):.1f}, edge_density={edge_density:.4f}")
