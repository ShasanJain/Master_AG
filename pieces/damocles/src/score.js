  // =====================================================================
  //  SCORE — The Sword of Damocles (96 BPM, A-Minor / Phrygian)
  // =====================================================================
  to = 'm';

  // Act 1: The Royal Court (0.0s – 11.25s) — Somber ancient Greek drone + kithara plucks
  pad(0.0, 11.25, ['A2', 'E3', 'A3', 'C4'], 0.045, { type: 'sawtooth', cut: 650, att: 0.8, rel: 1.2, send: 0.35 });
  [0.8, 2.4, 4.0, 5.6, 7.2, 8.8, 10.4].forEach((t, i) => {
    const notes = ['A3', 'C4', 'E4', 'G4', 'E4', 'D4', 'C4'];
    pluck(t, nz(notes[i % notes.length]), 0.12, (i % 2 === 0 ? -0.15 : 0.15), 0.8, 2200, 0.3);
  });

  // Act 2: The Golden Feast (11.25s – 22.1875s) — Richer harmonic swell, festive Dorian mode
  pad(11.25, 22.1875, ['D3', 'F3', 'A3', 'D4'], 0.055, { type: 'triangle', cut: 950, att: 0.6, rel: 0.8, send: 0.4 });
  for (let t = 11.6; t < 21.8; t += 1.2) {
    pluck(t, nz('D4'), 0.10, 0.1, 0.5, 3000, 0.25);
    pluck(t + 0.3, nz('F4'), 0.08, -0.1, 0.5, 3200, 0.25);
    pluck(t + 0.6, nz('A4'), 0.12, 0.0, 0.7, 3400, 0.3);
  }

  // Act 3: The Single Horsehair (22.1875s – 30.9375s) — Sudden hollow suspense, metallic glockenspiel
  pad(22.1875, 30.9375, ['E2', 'B2', 'E3'], 0.038, { type: 'sine', cut: 450, att: 0.4, rel: 1.0, send: 0.5 });
  chime(22.8, [nz('E5'), nz('B5'), nz('E6')], 0.14);
  chime(26.5, [nz('Ds5'), nz('B5'), nz('Ds6')], 0.12);

  // Act 4: The Paralyzing Truth (30.9375s – 42.0s) — Tense low contrabass, heavy silence
  drone(30.9375, 41.5, nz('A1'), 0.06);
  pad(34.8, 41.5, ['A2', 'C3', 'Eb3', 'Fs3'], 0.048, { type: 'sawtooth', cut: 550, att: 0.8, rel: 1.5 });

  // Sound Effects (to = 's')
  to = 's';
  sweep(10.8, 11.25, 0.015, 350, 1800, 0); // Act 1 -> Act 2 transition swish
  sweep(21.8, 22.1875, 0.018, 1800, 450, 0); // Act 2 -> Act 3 tension drop

  // Golden Chalice clattering impact at 32.2s
  noiseHit(32.2, 0.35, 'bandpass', 1200, 4.0, 0.18, 0.1);
  sub(32.2, 0.22);
  blip(32.25, 2400, 800, 0.25, 0.12);
  blip(32.45, 1800, 600, 0.18, 0.08);

  // Transition into final verdict
  riser(34.2, 34.9, 0.02);
