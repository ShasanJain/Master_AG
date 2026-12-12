// =====================================================================
// pieces/great_stink_1858/src/score.js
// Procedural Victorian Industrial score, clockwork tick, and stamp impact
// =====================================================================

function scoreFrame(t, dt) {
  let music = 0;
  let sfx = 0;

  // 1. Deep Victorian Industrial Drone (D-minor: D1 = 36.7 Hz, A1 = 55.0 Hz, D2 = 73.4 Hz)
  const d1 = Math.sin(t * 36.7 * Math.PI * 2) * 0.16;
  const d2 = Math.sin(t * 55.0 * Math.PI * 2) * 0.12;
  const d3 = Math.sin(t * 73.4 * Math.PI * 2) * 0.10;
  const sub = Math.sin(t * 27.5 * Math.PI * 2) * 0.15;
  const fade = Math.min(1.0, t * 1.0) * Math.min(1.0, (20.0 - t) * 1.5);
  music += (d1 + d2 + d3 + sub) * fade;

  // 2. Urgent Clockwork Ticking on 16th notes (ticking countdown in Parliament)
  const sixteenth = Math.floor(t / 0.125);
  const sPhase = (t % 0.125) / 0.125;
  const tickEnv = Math.exp(-sPhase * 24);
  const tickPitch = (sixteenth % 2 === 0) ? 1200 : 950;
  const tick = Math.sin(t * tickPitch * Math.PI * 2) * tickEnv * 0.04 * fade;
  music += tick;

  // 3. Victorian Chamber Harpsichord Arpeggio on 8th notes (D-minor: D, F, A, C)
  const eighth = Math.floor(t / 0.25);
  const notes = t < 16.0
    ? [293.66, 349.23, 440.0, 523.25, 440.0, 349.23] // D-minor tension
    : [293.66, 369.99, 440.0, 587.33, 440.0, 369.99]; // D-major triumph
  const activePitch = notes[eighth % notes.length];
  const eighthPhase = (t % 0.25) / 0.25;
  const pluckEnv = Math.exp(-eighthPhase * 10);
  const pluck = Math.sin(t * activePitch * Math.PI * 2) * pluckEnv * 0.035 * fade;
  music += pluck;

  // 4. SFX: Cut Accents & Stamp Slam
  // Cut hits at [0.0, 6.50, 11.00, 16.00]
  for (const cutT of [0.0, 6.50, 11.00, 16.00]) {
    if (t >= cutT && t <= cutT + 0.5) {
      const u = (t - cutT) / 0.5;
      const env = Math.exp(-u * 8);
      const bass = Math.sin(u * 55 * Math.PI * 2) * env * 0.22;
      const snap = Math.sin(u * 1600 * Math.PI * 2) * env * 0.07;
      sfx += (bass + snap);
    }
  }

  // Stamp impact at t = 9.8s
  if (t >= 9.8 && t <= 10.4) {
    const u = (t - 9.8) / 0.6;
    const env = Math.exp(-u * 10);
    const slam = Math.sin(u * 45 * Math.PI * 2) * env * 0.35;
    const clack = Math.sin(u * 800 * Math.PI * 2) * env * 0.15;
    sfx += (slam + clack);
  }

  music = Math.max(-0.95, Math.min(0.95, music * 0.65));
  sfx = Math.max(-0.95, Math.min(0.95, sfx * 0.65));

  return { music, sfx };
}
