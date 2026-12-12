import numpy as np
import scipy.io.wavfile as wavfile
import scipy.signal as signal
import os

sr = 48000
duration = 42.0
n_samples = int(sr * duration)
t = np.linspace(0, duration, n_samples, endpoint=False)

left = np.zeros(n_samples)
right = np.zeros(n_samples)

# BPM = 96, beat = 60/96 = 0.625s
beat_len = 60.0 / 96.0

def add_tone(freq, t0, dur, amp, pan=0.0, harmonic_profile=[1.0, 0.5, 0.25, 0.1], decay=3.0):
    i0 = int(t0 * sr)
    n = int(dur * sr)
    if i0 >= n_samples:
        return
    n = min(n, n_samples - i0)
    tt = np.linspace(0, dur, n, endpoint=False)
    env = np.exp(-decay * tt)
    attack = np.minimum(tt / 0.02, 1.0)
    sig = np.zeros(n)
    for h_idx, h_amp in enumerate(harmonic_profile):
        f = freq * (h_idx + 1)
        sig += h_amp * np.sin(2 * np.pi * f * tt)
    sig = sig * env * attack * amp
    l_gain = np.sqrt(0.5 * (1.0 - pan))
    r_gain = np.sqrt(0.5 * (1.0 + pan))
    left[i0:i0+n] += sig * l_gain
    right[i0:i0+n] += sig * r_gain

def add_drone(freq, t0, t1, amp, pan=0.0, vib_rate=4.5, vib_depth=0.015):
    i0 = int(t0 * sr)
    n = int((t1 - t0) * sr)
    if i0 >= n_samples:
        return
    n = min(n, n_samples - i0)
    tt = np.linspace(0, t1 - t0, n, endpoint=False)
    fade_in = np.minimum(tt / 1.5, 1.0)
    fade_out = np.minimum((tt[-1] - tt) / 1.5, 1.0)
    env = fade_in * fade_out
    vib = 1.0 + vib_depth * np.sin(2 * np.pi * vib_rate * tt)
    phase = 2 * np.pi * freq * np.cumsum(vib) / sr
    sig = (np.sin(phase) + 0.45 * np.sin(2 * phase) + 0.2 * np.sin(3 * phase)) * env * amp
    l_gain = np.sqrt(0.5 * (1.0 - pan))
    r_gain = np.sqrt(0.5 * (1.0 + pan))
    left[i0:i0+n] += sig * l_gain
    right[i0:i0+n] += sig * r_gain

def add_drum(t0, amp, pan=0.0):
    i0 = int(t0 * sr)
    dur = 0.45
    n = int(dur * sr)
    if i0 >= n_samples:
        return
    n = min(n, n_samples - i0)
    tt = np.linspace(0, dur, n, endpoint=False)
    f_env = 65.0 * np.exp(-12.0 * tt) + 38.0
    phase = 2 * np.pi * np.cumsum(f_env) / sr
    body = np.sin(phase) * np.exp(-6.5 * tt)
    click = np.random.normal(0, 0.2, n) * np.exp(-40.0 * tt)
    sig = (body + click) * amp
    l_gain = np.sqrt(0.5 * (1.0 - pan))
    r_gain = np.sqrt(0.5 * (1.0 + pan))
    left[i0:i0+n] += sig * l_gain
    right[i0:i0+n] += sig * r_gain

# 1. Base Cello / Double Bass Drones (A-minor Phrygian: A, Bb, C, D, E, F, G)
# A2 = 110Hz, E3 = 164.8Hz, A1 = 55Hz
add_drone(55.0, 0.0, 11.2, 0.16, pan=-0.2)
add_drone(110.0, 0.0, 11.2, 0.20, pan=0.2)
add_drone(164.81, 2.0, 11.2, 0.12, pan=-0.3)

# Act 2 (11.2s - 22.2s): Golden Feast (D-minor / A-minor swell)
# D2 = 73.4Hz, A2 = 110Hz, F3 = 174.6Hz
add_drone(73.42, 11.2, 22.2, 0.18, pan=-0.1)
add_drone(110.0, 11.2, 22.2, 0.20, pan=0.1)
add_drone(174.61, 13.0, 22.2, 0.14, pan=0.3)

# Act 3 (22.2s - 30.8s): The Sword (Suspense high harmonics, cold E-minor)
# E2 = 82.4Hz, B2 = 123.5Hz, G3 = 196.0Hz
add_drone(82.41, 22.2, 30.8, 0.14, pan=-0.2)
add_drone(123.47, 22.2, 30.8, 0.15, pan=0.2)

# Act 4 (30.8s - 42.0s): Low dread contrabass
add_drone(55.0, 30.8, 41.5, 0.18, pan=0.0)
add_drone(110.0, 34.5, 41.5, 0.14, pan=-0.2)

# 2. Frame Drums (Tympanon) on the beat
for beat_idx in range(int(duration / beat_len)):
    bt = beat_idx * beat_len
    if bt < 11.2:
        if beat_idx % 2 == 0:
            add_drum(bt, 0.22, pan=-0.1)
    elif bt < 22.0:
        if beat_idx % 2 == 0:
            add_drum(bt, 0.26, pan=-0.1)
        else:
            add_drum(bt, 0.14, pan=0.15)
    elif bt < 30.5:
        # Sparsely pulsing in Act 3
        if beat_idx % 4 == 0:
            add_drum(bt, 0.18, pan=0.0)
    elif bt >= 31.0 and bt < 35.0:
        # Rapid panic double pulse
        add_drum(bt, 0.28, pan=0.0)
        add_drum(bt + beat_len * 0.5, 0.20, pan=-0.1)

# 3. Kithara / Lyre Melodic Plucks
kithara_notes = {
    'A3': 220.0, 'Bb3': 233.08, 'C4': 261.63, 'D4': 293.66,
    'E4': 329.63, 'F4': 349.23, 'G4': 392.0, 'A4': 440.0,
    'Bb4': 466.16, 'C5': 523.25, 'D5': 587.33, 'E5': 659.25,
    'F5': 698.46, 'G5': 783.99, 'A5': 880.0
}

# Act 1 court motif
act1_melody = [
    (0.8, 'A4', 0.22, -0.2), (1.4, 'C5', 0.18, 0.1), (2.2, 'E5', 0.20, -0.1),
    (3.5, 'D5', 0.20, 0.2), (4.2, 'C5', 0.18, -0.1), (5.0, 'A4', 0.24, 0.0),
    (6.5, 'G4', 0.16, -0.2), (7.4, 'A4', 0.22, 0.1), (8.2, 'Bb4', 0.18, -0.1),
    (9.0, 'C5', 0.20, 0.2), (9.8, 'D5', 0.22, -0.1), (10.5, 'E5', 0.24, 0.0)
]
for t0, note, amp, pan in act1_melody:
    add_tone(kithara_notes[note], t0, 1.2, amp, pan=pan, harmonic_profile=[1.0, 0.7, 0.4, 0.2], decay=2.5)

# Act 2 banquet feast flourish
act2_melody = [
    (11.6, 'D4', 0.22, -0.2), (12.2, 'F4', 0.20, 0.1), (12.8, 'A4', 0.24, 0.2),
    (13.6, 'D5', 0.26, -0.1), (14.4, 'C5', 0.20, 0.1), (15.2, 'Bb4', 0.22, -0.2),
    (16.0, 'A4', 0.24, 0.0), (17.0, 'D5', 0.25, 0.2), (17.8, 'E5', 0.26, -0.1),
    (18.6, 'F5', 0.28, 0.1), (19.4, 'E5', 0.22, -0.2), (20.2, 'D5', 0.24, 0.0),
    (21.0, 'A4', 0.22, -0.1)
]
for t0, note, amp, pan in act2_melody:
    add_tone(kithara_notes[note], t0, 1.0, amp, pan=pan, harmonic_profile=[1.0, 0.8, 0.5, 0.25], decay=2.8)

# Act 3 cold metallic chime & crotales (Sword reveal)
chime_times = [22.4, 24.0, 25.8, 27.6, 29.2]
for ct in chime_times:
    add_tone(1318.51, ct, 2.5, 0.12, pan=0.3, harmonic_profile=[1.0, 0.4, 0.8, 0.1], decay=1.2) # E6
    add_tone(1975.53, ct + 0.1, 2.0, 0.08, pan=-0.3, harmonic_profile=[1.0, 0.3, 0.6], decay=1.5) # B6

# Act 4: Metal Chalice Impact at 31.8s
i_clatter = int(31.8 * sr)
clatter_n = int(1.2 * sr)
tt_c = np.linspace(0, 1.2, clatter_n, endpoint=False)
metal_ring = (np.sin(2 * np.pi * 1850 * tt_c) + 0.6 * np.sin(2 * np.pi * 2420 * tt_c) + 0.4 * np.sin(2 * np.pi * 3150 * tt_c)) * np.exp(-4.5 * tt_c) * 0.35
noise_clatter = np.random.normal(0, 0.25, clatter_n) * np.exp(-14.0 * tt_c)
left[i_clatter:i_clatter+clatter_n] += (metal_ring + noise_clatter) * 0.8
right[i_clatter:i_clatter+clatter_n] += (metal_ring + noise_clatter) * 0.7

# Master Reverb & Normalize
b, a = signal.butter(2, 4000.0 / (sr / 2), btype='low')
left = signal.filtfilt(b, a, left)
right = signal.filtfilt(b, a, right)

# Peak normalize to -1.5 dBFS (~0.84)
max_val = max(np.max(np.abs(left)), np.max(np.abs(right)), 1e-6)
scale = 0.84 / max_val
left = left * scale
right = right * scale

out_stereo = np.vstack((left, right)).T
out_i16 = (out_stereo * 32767).astype(np.int16)

os.makedirs('pieces/damocles/audio', exist_ok=True)
wavfile.write('pieces/damocles/audio/track.wav', sr, out_i16)
print("Successfully wrote pieces/damocles/audio/track.wav (42.0s 48kHz stereo)")
