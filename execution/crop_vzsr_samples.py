import os
from PIL import Image

OUT_DIR = '.tmp/ref_vzsr/frames'
CROP_DIR = 'C:/Users/swaya/.gemini/antigravity/brain/96a085da-8372-472f-a55c-caccdc0f5ee0/abrahamic_crops'
os.makedirs(CROP_DIR, exist_ok=True)

for idx in [0, 2, 5, 8, 12, 16, 20]:
    fpath = os.path.join(OUT_DIR, f"frame_{idx:02d}.jpg")
    if os.path.exists(fpath):
        im = Image.open(fpath)
        # Crop center 1080x1080
        center_crop = im.crop((0, 420, 1080, 1500))
        center_crop.save(os.path.join(CROP_DIR, f"crop_{idx:02d}.jpg"), quality=90)
        print(f"Saved crop_{idx:02d}.jpg")
