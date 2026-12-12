  // SCORE BODY — The Elephant Beehive Fence (59.75s, 120 BPM)
  const T = TIMELINE, q = T.cues;
  to = 'm';

  // Warm organic savannah bed (trim earlier acts slightly so Act 5 gift stands loudest)
  pad(0.0, 15.5,   ['D3', 'F#3', 'A3'],  0.012, { type: 'sine', cut: 1100, att: 0.8, rel: 0.5 });
  pad(15.5, 32.0,  ['G2', 'B2', 'D3'],   0.012, { type: 'sine', cut: 1000, att: 0.6, rel: 0.5 });
  pad(32.0, 45.25, ['E2', 'G2', 'B2'],   0.013, { type: 'triangle', cut: 850, att: 0.4, rel: 0.6 });
  pad(45.25, 59.75,['D3', 'F#3', 'A3', 'D4'], 0.068, { type: 'triangle', cut: 1800, att: 0.8, rel: 0.8 });

  // Light acoustic accents on beat transitions (lift gift finale warmth cleanly above peak)
  pluck(q.fence, nz('D4'), 0.045, -0.1, 0.5, 2000, 0.25);
  pluck(q.retreat, nz('G4'), 0.075, 0.2, 0.6, 2400, 0.3);
  pluck(q.honey, nz('A4'), 0.16, 0.0, 1.0, 3200, 0.45);
  [46.0, 48.0, 50.5, 52.5, 55.0, 57.5].forEach((t, i) => {
    const chord = ['D4', 'F#4', 'A4', 'D5', 'A4', 'F#4'];
    pluck(t, nz(chord[i % chord.length]), 0.14, (i % 2 === 0 ? -0.15 : 0.15), 0.9, 3000, 0.4);
  });

  to = 's';
  // Foley SFX Accents
  // 1. Wire twang on impact (Shot 10: 34.5s)
  blip(q.impact, 350, 180, 0.06, 0.08);
  blip(q.impact + 0.1, 420, 210, 0.045, 0.06);

  // 2. Swarm buzzing burst (Shot 11: 36.75s)
  noiseHit(q.swarm, 0.35, 'bandpass', 1800, 3.5, 0.04, 0.0, 0.25, 2400);

  // 3. Elephant low-frequency rumble & distress (Shot 12: 39.5s)
  blip(q.sting, 85, 55, 0.45, 0.15);
  blip(q.sting + 0.4, 75, 50, 0.38, 0.12);
