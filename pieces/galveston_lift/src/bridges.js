// Bridges and camera definitions for Galveston Grade Raising
const ERA_BG = [
  '#0a1024', '#e29056', '#d67c42', '#3a4a58', '#f8fafc',
  '#0d1322', '#3e2c1e', '#f1f5f9', '#475569', '#38bdf8',
  '#64748b', '#93582e', '#1e293b', '#0f172a', '#1e1b4b'
];

function pieceCam(era, t) {
  // Find current shot bounds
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
    // Shot 1: Storm surge boardwalk - slow push into shocked sailor + initial impact trauma
    px = lerp(480, 400, u);
    py = lerp(960, 1020, u);
    z = lerp(1.0, 1.15, u);
    activeShake = shake(t, 0.0, 0.6, 16, 5);
  } else if (era === 1) {
    // Shot 2: Galveston survivors walking - smooth tracking pan left-to-right
    px = lerp(460, 580, u);
    py = 1040;
    z = lerp(1.02, 1.12, u);
  } else if (era === 2) {
    // Shot 3: Nobody tried - dramatic push-in directly onto determined Chef face
    px = 540;
    py = lerp(1020, 930, u);
    z = lerp(1.0, 1.22, u);
  } else if (era === 3) {
    // Shot 4: Seawall 17 FT - monumental vertical tilt from base foundation up to crest
    px = lerp(500, 420, u);
    py = lerp(1060, 780, u);
    z = lerp(1.0, 1.16, u);
  } else if (era === 4) {
    // Shot 5: Wall not the plan - focus on manager + stamp impact shockwave
    px = 540;
    py = 880;
    z = lerp(1.0, 1.14, u);
    activeShake = shake(t, 8.85, 0.35, 20, 8);
  } else if (era === 5) {
    // Shot 6: Crews crawled under - creeping low tracking shot along cobblestones
    px = lerp(460, 560, u);
    py = 1040;
    z = lerp(1.02, 1.12, u);
  } else if (era === 6) {
    // Shot 7: Screw jacks installed - focus on jacks with jack torque click
    px = lerp(460, 520, u);
    py = 920;
    z = lerp(1.05, 1.18, u);
    activeShake = shake(t, 12.3, 0.25, 8, 7);
  } else if (era === 7) {
    // Shot 8: Quarter inch turning - macro push-in onto spiral steel threads
    px = lerp(490, 530, u);
    py = lerp(750, 690, u);
    z = lerp(1.05, 1.25, u);
  } else if (era === 8) {
    // Shot 9: School on catwalks - diagonal aerial tracking sweep across rooftops
    px = lerp(420, 620, u);
    py = lerp(860, 760, u);
    z = lerp(1.0, 1.14, u);
  } else if (era === 9) {
    // Shot 10: Laundry 15 FT - soaring vertical tilt upward into open sky and clothesline
    px = 540;
    py = lerp(990, 680, u);
    z = lerp(1.0, 1.18, u);
  } else if (era === 10) {
    // Shot 11: Sand rail bed - low-angle perspective tracking along rails
    px = lerp(500, 580, u);
    py = lerp(1020, 960, u);
    z = lerp(1.02, 1.15, u);
  } else if (era === 11) {
    // Shot 12: Dredges pump slurry - tracking horizontal pan following slurry stream
    px = lerp(440, 680, u);
    py = 960;
    z = lerp(1.0, 1.14, u);
    activeShake = shake(t, 22.3, 0.35, 12, 6);
  } else if (era === 12) {
    // Shot 13: Refused mansions - slow menacing push-in on scowling king
    px = 540;
    py = lerp(1020, 940, u);
    z = lerp(1.0, 1.20, u);
  } else if (era === 13) {
    // Shot 14: Sand buried first floor - slow downward tilt revealing buried door
    px = lerp(480, 520, u);
    py = lerp(700, 840, u);
    z = lerp(1.02, 1.15, u);
    activeShake = shake(t, 26.3, 0.3, 10, 6);
  } else if (era === 14) {
    // Shot 15: Lifted out of reach - grand finish gentle push into smiling hero
    px = 540;
    py = lerp(820, 960, u);
    z = lerp(1.0, 1.16, u);
  }

  const baseCam = camOf({ z, p: [px, py], to: [540, 960] });
  const subtleDrift = drift(t, 3.8, 0.85);
  return camAdd(baseCam, subtleDrift, activeShake);
}

const BRIDGES = [];
