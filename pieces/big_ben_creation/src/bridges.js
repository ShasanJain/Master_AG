// =====================================================================
// pieces/big_ben_creation/src/bridges.js
// Camera choreography: Tracking carriage, vertical hoist crane, hammer shake
// =====================================================================

const BRIDGES = [];

const ERA_BG = [
  '#1c1917', // Shot 1: Victorian street / Whitechapel foundry
  '#0f172a', // Shot 2: Deep Elizabeth Tower masonry belfry
  '#180e0e', // Shot 3: High-tension fracture / cracked bell close-up
  '#0b132b'  // Shot 4: Westminster twilight & radiating chimes
];

function pieceCam(era, t) {
  const shot = TIMELINE.shots[era] || TIMELINE.shots[0];
  const t0 = shot.t0;
  const t1 = shot.t1;
  const d = Math.max(0.1, t1 - t0);
  const u = clamp((t - t0) / d, 0, 1);

  let z = 1.0;
  let px = 540;
  let py = 960;
  let activeShake = null;

  if (era === 0) {
    // Shot 1: Horizontal carriage tracking pan across London
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = lerp(460, 620, ease);
    py = 920;
    z = lerp(1.02, 1.12, ease);
  } else if (era === 1) {
    // Shot 2: Vertical crane ascent up Elizabeth Tower (200 feet hoist)
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = 540;
    py = lerp(1100, 720, ease);
    z = lerp(1.00, 1.08, ease);
  } else if (era === 2) {
    // Shot 3: Intense macro punch-in on bell + hammer strike shake
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = 540;
    py = lerp(920, 860, ease);
    z = lerp(1.05, 1.25, ease);

    // Violent screen impact when 660lb hammer strikes at t = 12.2s
    if (t >= 12.2 && t <= 12.8) {
      const su = (t - 12.2) / 0.6;
      const decay = Math.exp(-su * 7);
      const mag = Math.sin(su * 32) * 16 * decay;
      activeShake = { dx: mag, dy: -mag * 0.8, dz: 1 };
    }
  } else if (era === 3) {
    // Shot 4: Wide majestic push-in on clock face & chime waves
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = 540;
    py = lerp(960, 930, ease);
    z = lerp(1.00, 1.06, ease);
  }

  const baseCam = camOf({ z, p: [px, py], to: [540, 960] });
  const dCam = drift(t, 2.5, 0.8);

  return camAdd(baseCam, activeShake ? camAdd(dCam, activeShake) : dCam);
}
