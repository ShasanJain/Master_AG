// =====================================================================
// pieces/great_stink_1858/src/bridges.js
// Camera choreography: Push-in zooms, stamp impact shake, subterranean descent
// =====================================================================

const BRIDGES = [];

const ERA_BG = [
  '#2a2c1a', // Shot 1: Sickly sulfur olive / Thames
  '#1e1622', // Shot 2: Westminster parliamentary chamber
  '#221610', // Shot 3: Subterranean brick sewer bed
  '#0f172a'  // Shot 4: Clean cerulean / transformed London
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
    // Shot 1: Continuous push-in into scorching Thames
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = 540;
    py = lerp(960, 920, ease);
    z = lerp(1.00, 1.18, ease);
  } else if (era === 1) {
    // Shot 2: Push-in to Parliament bill + stamp impact shake
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = 540;
    py = lerp(940, 890, ease);
    z = lerp(1.02, 1.14, ease);

    // Screen shake at stamp impact (t = 9.8s to 10.3s)
    if (t >= 9.8 && t <= 10.3) {
      const shakeU = (t - 9.8) / 0.5;
      const decay = Math.exp(-shakeU * 8);
      const shakeMag = Math.sin(shakeU * 35) * 14 * decay;
      activeShake = { dx: shakeMag, dy: -shakeMag * 0.7, dz: 1 };
    }
  } else if (era === 2) {
    // Shot 3: Subterranean vertical descent pan from surface into brick sewer
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = 540;
    py = lerp(680, 1060, ease);
    z = lerp(1.00, 1.08, ease);
  } else if (era === 3) {
    // Shot 4: Smooth push-in on clean city transformation
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = 540;
    py = lerp(960, 930, ease);
    z = lerp(1.00, 1.06, ease);
  }

  const baseCam = camOf({ z, p: [px, py], to: [540, 960] });
  const dCam = drift(t, 2.5, 0.8);

  return camAdd(baseCam, activeShake ? camAdd(dCam, activeShake) : dCam);
}
