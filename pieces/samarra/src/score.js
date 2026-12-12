// =====================================================================
//  SCORE — Procedural Score & Foley for Appointment in Samarra
// =====================================================================

// 1. Ominous D-Minor Phrygian Cello Pad Bed (continuous across Acts 1-3, modest median in Act 4)
pad(0.0, 34.7222, ['D2', 'A2', 'D3'], 0.048, { type: 'sawtooth', cut: 520, att: 1.2, rel: 1.4 });

// 2. Eastern Modal String Plucks (Oud / Harp Motifs)
pluck(0.8, nz('D4'), 0.14, -0.15, 0.45, 1800);
pluck(1.4, nz('E4'), 0.12, 0.1, 0.40, 1900);
pluck(2.0, nz('F4'), 0.15, -0.05, 0.50, 1600);

// Gallop Phase Plucks (Driving 8th notes)
for (let ti = 10.8; ti < 17.5; ti += 0.55) {
  pluck(ti, nz('D3'), 0.12, (ti % 2 === 0 ? -0.2 : 0.2), 0.25, 1200);
}

// Confrontation Chord
chime(18.5, [nz('D4'), nz('F4'), nz('A4')], 0.16, 0.0);

// Act 3 -> Act 4 transition & Samarra Gates Revelation Finale (34.7222s - 49.8s, loud peaks via chimes/hits, steady pad median)
chime(26.67, [nz('D4'), nz('Fs4'), nz('A4')], 0.18, 0.0);
drone(26.67, 34.7222, 73.42, 0.040, { att: 0.8, rel: 1.0 });

pad(34.7222, 49.8, ['D2', 'A2', 'D3', 'F3'], 0.058, { type: 'sawtooth', cut: 700, att: 0.8, rel: 1.5 });
drone(34.7222, 49.8, 73.42, 0.052, { att: 0.6, rel: 1.2 });
chime(35.0, [nz('D4'), nz('Fs4'), nz('A4'), nz('D5')], 0.36, 0.0);
chime(38.5, [nz('D4'), nz('F4'), nz('A4'), nz('D5')], 0.34, 0.0);
chime(41.5, [nz('D4'), nz('A4'), nz('D5')], 0.36, 0.0);
chime(45.5, [nz('D4'), nz('Fs4'), nz('A4'), nz('D5')], 0.38, 0.0);

// 3. Tactile Foley Layer
// Act 1: Market Encounter (Fabric brush & Gaze snap)
foleyPaper(0.4, { type: 'slide', vel: 0.4 });
foleyPaper(5.0, { type: 'snip', vel: 0.5 }); // Gaze lock

// Act 2: Desert Flight (Hoofbeats & Sand wind)
foleyPaper(10.6, { type: 'slide', vel: 0.5 });
for (let ht = 11.0; ht < 17.2; ht += 0.55) {
  foleyPaper(ht, { type: 'thud', vel: 0.42, pan: (ht % 2 === 0 ? -0.15 : 0.15) });
}

// Act 3: Stone Courtyard Plaque
foleyStamp(18.6, { vel: 0.45 });

// Act 4: The Revelation at the Gates
foleyStamp(34.8, { vel: 0.85 }); // Heavy gate closure
foleyPaper(42.5, { type: 'slide', vel: 0.75 }); // Cold night wind sweep
