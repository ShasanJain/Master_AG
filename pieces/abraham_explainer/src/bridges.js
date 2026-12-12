// =====================================================================
// pieces/abraham_explainer/src/bridges.js
// Camera choreography: Punch-in zoom, map migration pan, lineage descent
// =====================================================================

const BRIDGES = [];

const ERA_BG = [
  '#160d20', // Shot 1: Obsidian Plum / Patriarch
  '#140d1e', // Shot 2: Ancient Map / Mesopotamia
  '#180e22', // Shot 3: Lineage Branching Tree
  '#160d20'  // Shot 4: Three Faiths Comparative Triad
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
    // Shot 1: Continuous push-in focused on Abraham
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = 540;
    py = lerp(960, 920, ease);
    z = lerp(1.00, 1.20, ease);
  } else if (era === 1) {
    // Shot 2: Horizontal tracking pan across Mesopotamia journey
    const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    px = lerp(480, 600, ease);
    py = 920;
    z = lerp(1.02, 1.09, ease);
  } else if (era === 2) {
    // Shot 3: Vertical descent pan down the branching tree
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = 540;
    py = lerp(720, 890, ease);
    z = lerp(1.00, 1.08, ease);
  } else if (era === 3) {
    // Shot 4: Smooth push-in zoom centered on comparison triad
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    px = 540;
    py = 830;
    z = lerp(1.00, 1.05, ease);
  }

  // camOf puts world point [px, py] onto screen point
  const to = era === 3 ? [540, 830] : [540, 960];
  const baseCam = camOf({ z, p: [px, py], to });
  const dCam = drift(t, 2.5, 0.8);

  return camAdd(baseCam, activeShake ? camAdd(dCam, activeShake) : dCam);
}
