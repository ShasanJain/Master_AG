import os
from PIL import Image

OUT_DIR = '.tmp/ref_vzsr/frames'

for idx in [0, 2, 5, 8, 12, 16, 20, 25, 30]:
    fpath = os.path.join(OUT_DIR, f"frame_{idx:02d}.jpg")
    if os.path.exists(fpath):
        im = Image.open(fpath)
        # Get dominant colors
        colors = im.getcolors(maxcolors=200000)
        sorted_colors = sorted(colors, key=lambda x: x[0], reverse=True)[:5]
        print(f"Frame {idx:02d} size={im.size}:")
        for count, col in sorted_colors:
            if isinstance(col, tuple) and len(col) >= 3:
                hex_col = f"#{col[0]:02x}{col[1]:02x}{col[2]:02x}"
                print(f"  Count {count}: {hex_col} RGB{col[:3]}")
