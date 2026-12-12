// =====================================================================
// pieces/liberty_bell/src/bridges.js
// Camera paths, continuous push-ins, macro transitions & trauma shakes
// =====================================================================

const ERA_BG = [
  '#0f172a', // Shot 1: Museum Glass Pavilion
  '#090d16', // Shot 2: 3D Gallery Orbit
  '#93c5fd', // Shot 3: Independence Hall Winter
  '#141416', // Shot 4: Macro Repair Slot
  '#090d16', // Shot 5: CAD Cutaway
  '#1c1917', // Shot 6: Colonial Foundry
  '#0a0e17'  // Shot 7: Metallurgy & Acoustic Split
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
    // Shot 1: Museum pavilion - continuous push-in onto bronze bell
    px = 540;
    py = lerp(960, 990, u);
    z = lerp(1.0, 1.15, u);
  } else if (era === 1) {
    // Shot 2: 3D Orbit - slow focus drift on swinging clapper and yoke
    px = lerp(520, 560, u);
    py = 980;
    z = lerp(1.02, 1.12, u);
  } else if (era === 2) {
    // Shot 3: Independence Hall - elevational tilt from spire down to glass cube
    px = 540;
    py = lerp(720, 940, u);
    z = lerp(1.0, 1.14, u);
  } else if (era === 3) {
    // Shot 4: Macro gap transition - intense macro dive into the slotted gap + stamp trauma
    px = lerp(540, 520, u);
    py = lerp(900, 820, u);
    z = lerp(1.05, 1.28, u);
    activeShake = shake(t, 15.5, 0.35, 18, 7);
  } else if (era === 4) {
    // Shot 5: CAD Cutaway - vertical inspection from soundbow to crown thickness
    px = 540;
    py = lerp(1000, 900, u);
    z = lerp(1.02, 1.15, u);
  } else if (era === 5) {
    // Shot 6: Colonial foundry - push-in onto glowing molten bronze stream
    px = lerp(510, 550, u);
    py = lerp(940, 880, u);
    z = lerp(1.0, 1.18, u);
  } else if (era === 6) {
    // Shot 7: Metallurgy split - subtle focal pull on dual acoustic waveforms
    px = 540;
    py = lerp(880, 940, u);
    z = lerp(1.0, 1.12, u);
  }

  const baseCam = camOf({ z, p: [px, py], to: [540, 960] });
  const subtleDrift = drift(t, 3.5, 0.85);
  return camAdd(baseCam, subtleDrift, activeShake);
}

const BRIDGES = [];
