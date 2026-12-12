  // Procedural score for Liberty Bell Metallurgical Documentary (120 BPM, 30.50s)
  // Ambient historical cinematic pads
  pad(0.00,  12.00, ['D2', 'A2', 'D3'], 0.038, { type: 'sawtooth', cut: 550, att: 1.0, rel: 1.0 });
  pad(12.00, 22.75, ['G2', 'D3', 'F3'], 0.042, { type: 'sawtooth', cut: 680, att: 0.8, rel: 1.0 });
  pad(22.75, 30.50, ['A2', 'E3', 'A3', 'C4'], 0.046, { type: 'sawtooth', cut: 820, att: 0.6, rel: 1.2 });

  // Resonant Bronze Bell Chimes on Shot Cuts (C4, G4, C5 fundamental harmonics)
  chime(0.10,  [nz('D4'), nz('A4'), nz('D5')], 0.22, 0.0);
  chime(4.50,  [nz('D4'), nz('F#4'), nz('A4')], 0.24, 0.0);
  chime(7.75,  [nz('G4'), nz('B4'), nz('D5')], 0.20, 0.0);
  chime(12.00, [nz('A3'), nz('E4'), nz('A4')], 0.25, 0.0);

  // Sub impact & stamp hit on "IT'S A REPAIR"
  sub(12.00, 0.6);
  foleyStamp(15.50, { vel: 0.85 });

  // Foundry molten heat & acoustic dissonance hits
  chime(22.75, [nz('F4'), nz('A4'), nz('C5')], 0.26, 0.0);
  chime(26.50, [nz('D4'), nz('G4'), nz('C5')], 0.28, 0.0);
  foleyPing(28.50, { f: 1100, vel: 0.65 });
