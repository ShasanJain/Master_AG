// =====================================================================
// pieces/titanic_bulkheads/src/bridges.js
// Camera paths, continuous push-ins, macro dives & trauma shakes
// =====================================================================

const ERA_BG = [
  '#090d16', // Shot 1: North Atlantic Night Hull
  '#0d1117', // Shot 2: Macro 12 sq ft Hull Seam
  '#0a0e17', // Shot 3: Forensic Rivet Shear & Slag
  '#0f172a', // Shot 4: White Ceramic 16-Compartment Cutaway
  '#090d16', // Shot 5: 5 Compartments Flooding & Trim
  '#0f172a', // Shot 6: E Deck Bulkhead Height Inspection
  '#090d16'  // Shot 7: Cascading Ice Cube Tray Spillover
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
    // Shot 1: 3D Hull profile push-in
    px = 540;
    py = lerp(960, 990, u);
    z = lerp(1.0, 1.15, u);
  } else if (era === 1) {
    // Shot 2: Macro plate seam continuous push & drift
    px = lerp(500, 580, u);
    py = lerp(940, 980, u);
    z = lerp(1.02, 1.25, u);
  } else if (era === 2) {
    // Shot 3: Forensic Rivet Shear - slight impact tremor
    px = 540;
    py = lerp(940, 960, u);
    z = lerp(1.05, 1.20, u);
    activeShake = shake(t, 10.5, 0.35, 14, 6);
  } else if (era === 3) {
    // Shot 4: CAD Longitudinal profile reveal
    px = lerp(480, 560, u);
    py = 960;
    z = lerp(1.0, 1.12, u);
  } else if (era === 4) {
    // Shot 5: Bow dipping down (-12 deg trim)
    px = lerp(540, 480, u);
    py = lerp(960, 1000, u);
    z = lerp(1.05, 1.18, u);
  } else if (era === 5) {
    // Shot 6: E-deck bulkhead top inspection
    px = lerp(520, 560, u);
    py = lerp(920, 960, u);
    z = lerp(1.08, 1.22, u);
  } else if (era === 6) {
    // Shot 7: Cascading spillover simulation
    px = 540;
    py = lerp(960, 980, u);
    z = lerp(1.10, 1.24, u);
  }

  const baseCam = camOf({ z, p: [px, py], to: [540, 960] });
  return activeShake ? camAdd(baseCam, activeShake) : baseCam;
}

const BRIDGES = [];
