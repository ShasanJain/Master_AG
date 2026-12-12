import json

def group_words():
    try:
        with open("pieces/beehive_fence/voice/script.json", "r", encoding="utf-8") as f:
            words = json.load(f)
    except Exception:
        with open("pieces/beehive_fence/voice/script.json", "r", encoding="utf-16") as f:
            words = json.load(f)
        
    slices = []
    i = 0
    n = len(words)
    
    while i < n:
        w0 = words[i]
        # Punctuation check on w0
        has_break = any(w0['w'].endswith(p) for p in [',', '.', '!', '?', ';', ':'])
        
        if has_break or i == n - 1:
            slices.append({
                "text": w0['w'],
                "t0": w0['t0'],
                "t1": w0['t1']
            })
            i += 1
        else:
            w1 = words[i+1]
            has_break_w1 = any(w1['w'].endswith(p) for p in [',', '.', '!', '?', ';', ':'])
            # Decide if we can take 2 words
            if len(w0['w']) + len(w1['w']) <= 14 or has_break_w1:
                slices.append({
                    "text": f"{w0['w']} {w1['w']}",
                    "t0": w0['t0'],
                    "t1": w1['t1']
                })
                i += 2
            else:
                slices.append({
                    "text": w0['w'],
                    "t0": w0['t0'],
                    "t1": w0['t1']
                })
                i += 1
                
    # Extend t1 slightly to bridge small gaps between words (up to 0.1s)
    for j in range(len(slices) - 1):
        gap = slices[j+1]['t0'] - slices[j]['t1']
        if 0 < gap < 0.2:
            slices[j]['t1'] = slices[j+1]['t0']
            
    print(f"Generated {len(slices)} caption slices from {n} words.")
    with open("pieces/beehive_fence/captions.json", "w") as f:
        json.dump(slices, f, indent=2)

if __name__ == "__main__":
    group_words()
