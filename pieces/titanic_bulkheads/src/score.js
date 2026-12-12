// =====================================================================
// pieces/titanic_bulkheads/src/score.js
// Procedural atmospheric maritime score, sonar pulses, and rivet shear foley
// =====================================================================

function scoreFrame(t, dt) {
  let music = 0;
  let sfx = 0;

  // 1. Deep North Atlantic Abyssal Drone (D-minor root 36.7 Hz / D1)
  const d1 = Math.sin(t * 36.7 * Math.PI * 2) * 0.16;
  const d2 = Math.sin(t * 73.4 * Math.PI * 2) * 0.08;
  const dSub = Math.sin(t * 18.35 * Math.PI * 2) * 0.22;
  const drone = (d1 + d2 + dSub) * Math.min(1.0, t * 0.8);
  music += drone;

  // 2. Chilling Cold Minor Chimes (D4 / F4 / A4 arpeggiated on 8th notes @ 120 BPM)
  const eighth = Math.floor(t / 0.25);
  const chordNotes = [293.66, 349.23, 440.0, 523.25]; // D4, F4, A4, C5
  const activePitch = chordNotes[eighth % chordNotes.length];
  const eighthPhase = (t % 0.25) / 0.25;
  const chimeEnv = Math.exp(-eighthPhase * 14);
  const chime = Math.sin(t * activePitch * Math.PI * 2) * chimeEnv * 0.04;
  music += chime;

  // 3. Sonar Radar Ping (1200 Hz ping every 2.0s measure)
  const measurePhase = (t % 2.0) / 2.0;
  if (measurePhase < 0.15) {
    const pingEnv = Math.exp(-measurePhase * 25);
    const ping = Math.sin(t * 1200 * Math.PI * 2) * pingEnv * 0.06;
    music += ping;
  }

  // 4. SFX: Rivet Shear Pop & Water Inrush (at t = 10.5s)
  if (t >= 10.5 && t <= 11.5) {
    const sPhase = t - 10.5;
    const snapEnv = Math.exp(-sPhase * 18);
    const snap = (Math.random() * 2 - 1) * snapEnv * 0.35;
    const pop = Math.sin(sPhase * 180 * Math.PI * 2) * snapEnv * 0.40;
    sfx += (snap + pop);
  }

  // 5. SFX: Hydrostatic Water Surge (t >= 18.0s)
  if (t >= 18.0) {
    const floodPhase = (t - 18.0);
    const waterNoise = (Math.sin(t * 45) * Math.cos(t * 120) * 0.05);
    const rushRumble = Math.sin(t * 55) * 0.06;
    sfx += (waterNoise + rushRumble) * Math.min(1.0, floodPhase * 0.25);
  }

  // Final Master Mix with Ducking
  const mix = (music * 0.60 + sfx * 0.50);
  return clamp(mix, -1.0, 1.0);
}
