// =====================================================================
// pieces/abraham_explainer/src/score.js
// Procedural atmospheric antiquity score, modal drone, and harmonic chimes
// =====================================================================

function scoreFrame(t, dt) {
  let music = 0;
  let sfx = 0;

  // 1. Deep Antiquity Modal Drone (A-minor root: A1 = 55 Hz, E2 = 82.4 Hz, A2 = 110 Hz)
  const d1 = Math.sin(t * 55.0 * Math.PI * 2) * 0.15;
  const d2 = Math.sin(t * 82.4 * Math.PI * 2) * 0.10;
  const d3 = Math.sin(t * 110.0 * Math.PI * 2) * 0.08;
  const sub = Math.sin(t * 27.5 * Math.PI * 2) * 0.18;
  const fade = Math.min(1.0, t * 1.0) * Math.min(1.0, (20.0 - t) * 1.5);
  music += (d1 + d2 + d3 + sub) * fade;

  // 2. Desert Wind Harmonic Filter Sweep
  const windSweep = Math.sin(t * 0.35) * 0.5 + 0.5;
  const windFreq = 220 + windSweep * 180;
  const wind = Math.sin(t * windFreq * Math.PI * 2) * Math.cos(t * 70) * 0.04 * fade;
  music += wind;

  // 3. Modal Oud / Sitar Harp Chimes on 8th notes (A-Dorian: A, B, C, D, E, F#, G)
  const eighth = Math.floor(t / 0.25);
  const notes = [220.0, 246.94, 261.63, 293.66, 329.63, 369.99, 392.0, 440.0];
  const activePitch = notes[eighth % notes.length];
  const eighthPhase = (t % 0.25) / 0.25;
  const chimeEnv = Math.exp(-eighthPhase * 12);
  const chime = Math.sin(t * activePitch * Math.PI * 2) * chimeEnv * 0.035 * fade;
  music += chime;

  // 4. SFX: Beat Accents on shot cuts (t = 0.0, 6.0, 10.5, 16.0)
  for (const cutT of [0.0, 6.0, 10.5, 16.0]) {
    if (t >= cutT && t <= cutT + 0.6) {
      const u = (t - cutT) / 0.6;
      const env = Math.exp(-u * 8);
      const bassHit = Math.sin(u * 65 * Math.PI * 2) * env * 0.25;
      const shing = Math.sin(u * 1400 * Math.PI * 2) * env * 0.08;
      sfx += (bassHit + shing);
    }
  }

  // Master Gain Clamping
  music = Math.max(-0.95, Math.min(0.95, music * 0.65));
  sfx = Math.max(-0.95, Math.min(0.95, sfx * 0.65));

  return { music, sfx };
}
