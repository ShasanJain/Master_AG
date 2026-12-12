// =====================================================================
// pieces/big_ben_creation/src/score.js
// Procedural Westminster Chimes, Bell Strike & Crack SFX, Clockwork Drone
// =====================================================================

function scoreFrame(t, dt) {
  let music = 0;
  let sfx = 0;

  // 1. Victorian Cathedral Drone (E-major root: E1 = 41.2 Hz, B1 = 61.7 Hz, E2 = 82.4 Hz)
  const d1 = Math.sin(t * 41.2 * Math.PI * 2) * 0.16;
  const d2 = Math.sin(t * 61.7 * Math.PI * 2) * 0.12;
  const d3 = Math.sin(t * 82.4 * Math.PI * 2) * 0.10;
  const sub = Math.sin(t * 20.6 * Math.PI * 2) * 0.18;
  const fade = Math.min(1.0, t * 1.0) * Math.min(1.0, (20.0 - t) * 1.5);
  music += (d1 + d2 + d3 + sub) * fade;

  // 2. Clockwork Escapement Tick (16th notes: double beat tick-tock)
  const sixteenth = Math.floor(t / 0.125);
  const sPhase = (t % 0.125) / 0.125;
  const tickEnv = Math.exp(-sPhase * 28);
  const tickPitch = (sixteenth % 2 === 0) ? 1400 : 1050;
  const tick = Math.sin(t * tickPitch * Math.PI * 2) * tickEnv * 0.035 * fade;
  music += tick;

  // 3. Westminster Chime Motif in Finale (16.0s - 20.0s): E4 (329.6), G#4 (415.3), F#4 (369.9), B3 (246.9)
  if (t >= 16.0) {
    const chimeT = t - 16.0;
    const chimeStep = Math.floor(chimeT / 0.6);
    const chimeNotes = [329.63, 415.30, 369.99, 246.94, 164.81]; // Ends on deep Big Ben E3 strike
    if (chimeStep < chimeNotes.length) {
      const cPhase = (chimeT % 0.6) / 0.6;
      const cEnv = Math.exp(-cPhase * 6);
      const noteHz = chimeNotes[chimeStep];
      // Slightly cracked metallic overtones (microtonal detune 1.012)
      const gong = (Math.sin(t * noteHz * Math.PI * 2) * 0.6 +
                    Math.sin(t * noteHz * 1.012 * Math.PI * 2) * 0.3 +
                    Math.sin(t * noteHz * 2.76 * Math.PI * 2) * 0.1) * cEnv * 0.28;
      music += gong;
    }
  }

  // 4. SFX: Hard Cuts & 660lb Hammer Crack Hit
  for (const cutT of [0.0, 6.50, 10.50, 15.00]) {
    if (t >= cutT && t <= cutT + 0.5) {
      const u = (t - cutT) / 0.5;
      const env = Math.exp(-u * 8);
      const bass = Math.sin(u * 55 * Math.PI * 2) * env * 0.24;
      const chimeSnap = Math.sin(u * 1800 * Math.PI * 2) * env * 0.08;
      sfx += (bass + chimeSnap);
    }
  }

  // Massive Hammer Impact & Fracture Snap at t = 12.2s
  if (t >= 12.2 && t <= 13.0) {
    const u = (t - 12.2) / 0.8;
    const env = Math.exp(-u * 6);
    // Deep heavy hammer anvil thud
    const impact = Math.sin(u * 40 * Math.PI * 2) * env * 0.45;
    // Dissonant metallic clang
    const clang = (Math.sin(u * 330 * Math.PI * 2) + Math.sin(u * 342 * Math.PI * 2)) * env * 0.25;
    // Sharp metal fracture crack noise
    const crack = Math.sin(u * 2800 * Math.PI * 2) * Math.exp(-u * 20) * 0.20;
    sfx += (impact + clang + crack);
  }

  music = Math.max(-0.95, Math.min(0.95, music * 0.65));
  sfx = Math.max(-0.95, Math.min(0.95, sfx * 0.65));

  return { music, sfx };
}
