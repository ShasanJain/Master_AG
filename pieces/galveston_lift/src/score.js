  // Procedural score for Galveston Grade Raising (120 BPM, 31.42s)
  // Background pad
  pad(0.0, 10.25, ['D2', 'A2', 'D3'], 0.035, { type: 'sawtooth', cut: 500, att: 1.0, rel: 1.0 });
  pad(10.25, 20.50, ['G2', 'D3', 'G3'], 0.040, { type: 'sawtooth', cut: 650, att: 0.8, rel: 1.0 });
  pad(20.50, 31.42, ['A2', 'E3', 'A3', 'C#4'], 0.045, { type: 'sawtooth', cut: 800, att: 0.6, rel: 1.2 });

  // Musical hits on major acts
  chime(0.1, [nz('D4'), nz('A4')], 0.15, 0.0);
  chime(6.0, [nz('F#4'), nz('D5')], 0.20, 0.0);
  chime(12.0, [nz('G4'), nz('B4')], 0.20, 0.0);
  chime(20.5, [nz('A4'), nz('E5')], 0.25, 0.0);
  chime(28.5, [nz('D5'), nz('F#5'), nz('A5')], 0.30, 0.0);
