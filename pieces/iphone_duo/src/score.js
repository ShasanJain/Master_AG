  // SCORE BODY — How the iPhone Duo is Made (47.5s, 120 BPM)
  const T = TIMELINE, q = T.cues;
  to = 'm';

  // Ambient Industrial Pad Progression (D-minor / Dorian across 4 acts)
  pad(0.0, 12.6,  ['D3', 'A3', 'F4'],  0.025, { type: 'triangle', cut: 1400, att: 0.6, rel: 0.4, send: 0.5 });
  pad(12.5, 23.1, ['G2', 'D3', 'Bb3'], 0.026, { type: 'triangle', cut: 1300, att: 0.4, rel: 0.4, send: 0.5 });
  pad(23.0, 34.75,['Bb2', 'F3', 'D4'], 0.026, { type: 'triangle', cut: 1500, att: 0.4, rel: 0.4, send: 0.5 });
  pad(34.75, 47.55,['A2', 'E3', 'Cs4', 'A4'], 0.068, { type: 'triangle', cut: 1900, att: 0.4, rel: 0.5, send: 0.6 });

  // Tech Plucks on Key Beat Accents
  pluck(0.2, nz('D4'), 0.10, -0.2, 0.8, 2400, 0.4);
  pluck(5.5, nz('A4'), 0.11,  0.2, 0.8, 2600, 0.4);
  pluck(12.8, nz('G4'), 0.11, -0.1, 0.8, 2400, 0.4);
  pluck(17.5, nz('D5'), 0.12, 0.2, 0.6, 3200, 0.5);
  pluck(23.4, nz('F4'), 0.10, -0.2, 0.8, 2800, 0.4);
  pluck(31.0, nz('C5'), 0.11, 0.1, 0.8, 3000, 0.4);
  pluck(35.2, nz('E4'), 0.22, -0.1, 0.9, 3000, 0.5);
  pluck(38.5, nz('A4'), 0.22, 0.15, 0.9, 3200, 0.5);
  pluck(41.5, nz('Cs5'), 0.24, -0.1, 0.9, 3400, 0.5);
  pluck(44.5, nz('A5'), 0.28, 0.0, 1.2, 3600, 0.6); // Metrology PASS chord

  to = 's';
  // Act 1: Billet Drop & CNC Spindle Pulses
  blip(q.billet, 420, 200, 0.08, 0.06);
  for (let i = 0; i < 14; i++) {
    blip(q.hog + i * 0.18, 1800 + (i % 4) * 300, 2400, 0.015, 0.025, (i % 2 ? 0.3 : -0.3));
  }
  sweep(q.spindle, q.spindle + 0.6, 0.01, 400, 3200, 0.1);

  // Act 2: Micro-Hinge Clicks & Fiber Laser Welds
  for (let i = 0; i < 8; i++) {
    blip(q.gears + i * 0.2, 2800 + (i % 2) * 400, 3200, 0.01, 0.02);
  }
  noiseHit(q.laser, 0.25, 'bandpass', 3400, 2.5, 0.02, 0.2, 0.15, 4000);
  noiseHit(q.laser + 0.4, 0.20, 'bandpass', 3800, 2.8, 0.02, -0.2, 0.15, 4200);

  // Act 3: Silicon Placement & Vacuum Roller Lamination
  blip(q.silicon, 800, 400, 0.04, 0.03);
  blip(q.silicon + 0.25, 850, 420, 0.04, 0.03);
  sweep(q.roller, q.roller + 1.6, 0.012, 250, 1800, 0.0);
  noiseHit(q.oled, 0.35, 'lowpass', 600, 1.0, 0.05, 0.0, 0.25, 1200);

  // Act 4: Power-on, Fold Articulation, and Metrology Confirmation
  chime(q.powerOn, [880, 1320], 0.08, 0.0);
  blip(q.fold90, 600, 300, 0.04, 0.05);
  blip(q.fold0, 500, 250, 0.04, 0.06);
  chime(q.pass, [1760, 2640, 3520], 0.12, 0.0); // Pass harmonic
