// =====================================================================
// pieces/big_ben_creation/src/scenes.js
// 4 Scenes: Whitechapel Carriage, Tower Hoist, Hammer Crack, Chime Payoff
// =====================================================================

function drawSceneCaption(text, accent = '#f59e0b') {
  ctx.save();
  ctx.font = '600 24px ' + HAND;
  const tw = ctx.measureText(text).width;
  const padX = 28, padY = 12;
  const bx = 540 - tw / 2 - padX;
  const by = 1450 - 24 - padY;
  const bw = tw + padX * 2;
  const bh = 34 + padY * 2;

  ctx.fillStyle = 'rgba(11, 15, 25, 0.88)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 14);
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(text, 540, 1450);
  ctx.restore();
}

// Draw authentic bronze Great Bell geometry
function drawGreatBell(ctx, x, y, radius = 160, opts = {}) {
  ctx.save();
  ctx.translate(x, y);

  const t = opts.t || 0;
  const crackFrac = opts.crack || 0;

  // Suspension crown headstock at top
  ctx.fillStyle = '#475569';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-radius * 0.22, -radius * 1.25, radius * 0.44, radius * 0.35, 8);
  ctx.fill();
  ctx.stroke();

  // Iron suspension loop
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, -radius * 1.35, radius * 0.20, Math.PI, 0, false);
  ctx.stroke();

  // Bell Main Body (Curved shoulder, waist, flared sound bow)
  const bellGrad = ctx.createLinearGradient(-radius, 0, radius, 0);
  bellGrad.addColorStop(0, '#78350f');   // Shadowed bronze
  bellGrad.addColorStop(0.3, '#d97706'); // Warm burnished bronze
  bellGrad.addColorStop(0.6, '#f59e0b'); // Specular sheen
  bellGrad.addColorStop(0.9, '#92400e'); // Right edge shadow
  ctx.fillStyle = bellGrad;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;

  ctx.beginPath();
  ctx.moveTo(-radius * 0.45, -radius * 0.95); // Shoulder left
  ctx.quadraticCurveTo(-radius * 0.50, -radius * 0.2, -radius * 0.65, radius * 0.45); // Waist
  ctx.quadraticCurveTo(-radius * 0.85, radius * 0.85, -radius * 1.05, radius * 1.0); // Flared lip left
  ctx.lineTo(radius * 1.05, radius * 1.0); // Lip base
  ctx.quadraticCurveTo(radius * 0.85, radius * 0.85, radius * 0.65, radius * 0.45); // Waist right
  ctx.quadraticCurveTo(radius * 0.50, -radius * 0.2, radius * 0.45, -radius * 0.95); // Shoulder right
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Decorative raised molding bands around bell
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.45)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-radius * 0.52, -radius * 0.5); ctx.lineTo(radius * 0.52, -radius * 0.5);
  ctx.moveTo(-radius * 0.65, radius * 0.2); ctx.lineTo(radius * 0.65, radius * 0.2);
  ctx.moveTo(-radius * 0.95, radius * 0.9); ctx.lineTo(radius * 0.95, radius * 0.9);
  ctx.stroke();

  // Thickened Sound Bow Rim Lip
  ctx.fillStyle = '#b45309';
  ctx.beginPath();
  ctx.roundRect(-radius * 1.06, radius * 0.95, radius * 2.12, radius * 0.18, 10);
  ctx.fill();
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Internal Clapper protruding beneath
  ctx.fillStyle = '#1e293b';
  ctx.beginPath();
  ctx.arc(0, radius * 1.15, radius * 0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Hairline Fracture Crack (if crackFrac > 0)
  if (crackFrac > 0) {
    const clen = radius * 0.75 * Math.min(1.0, crackFrac);
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(radius * 0.45, radius * 0.95);
    ctx.lineTo(radius * 0.42, radius * 0.95 - clen * 0.3);
    ctx.lineTo(radius * 0.47, radius * 0.95 - clen * 0.6);
    ctx.lineTo(radius * 0.40, radius * 0.95 - clen);
    ctx.stroke();

    // Crack stress highlight edge
    ctx.strokeStyle = 'rgba(254, 202, 202, 0.8)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(radius * 0.47, radius * 0.95);
    ctx.lineTo(radius * 0.44, radius * 0.95 - clen * 0.3);
    ctx.lineTo(radius * 0.49, radius * 0.95 - clen * 0.6);
    ctx.lineTo(radius * 0.42, radius * 0.95 - clen);
    ctx.stroke();

    // Airy's anti-crack square relief notch
    if (opts.reliefNotch) {
      ctx.fillStyle = '#180e0e';
      ctx.fillRect(radius * 0.35, radius * 0.95 - clen - 12, 16, 16);
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.strokeRect(radius * 0.35, radius * 0.95 - clen - 12, 16, 16);
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------
// Shot 1: Whitechapel Carriage & 16 White Horses (0.00s - 6.50s)
// ---------------------------------------------------------------------
function scene01WhitechapelCarriage() {
  const t = TT;
  const u = clamp(t / 6.5, 0, 1);

  // Background: Victorian London twilight with 1200px overscan
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'antiquity',
    t,
    spotY: H * 0.45,
    spotColor: 'rgba(245, 158, 11, 0.16)',
    overscan: 1200
  });

  ctx.save();
  // Twilight Sky
  const sky = ctx.createLinearGradient(0, -1200, 0, 720);
  sky.addColorStop(0, '#1c1917');
  sky.addColorStop(0.7, '#44403c');
  sky.addColorStop(1.0, '#78716c');
  ctx.fillStyle = sky;
  ctx.fillRect(-1200, -1200, W + 2400, 1920);

  // Distant London Foundry chimneys
  ctx.fillStyle = '#292524';
  for (let c = 0; c < 8; c++) {
    const cx = -150 + c * 200;
    ctx.fillRect(cx, 480, 50, 240);
    // Smoke puffs
    drawDustPuff(ctx, cx + 25, 470, 0.6 + (c % 3) * 0.2);
  }

  // Cobblestone Street
  const streetY = 720;
  ctx.fillStyle = '#57534e';
  ctx.fillRect(-1200, streetY, W + 2400, H - streetY + 1200);
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-1200, streetY); ctx.lineTo(W + 1200, streetY); ctx.stroke();

  // Victorian Timber Heavy Wagon Carriage
  const wagonX = 540 + Math.sin(t * 2.0) * 8;
  const wagonY = 660;

  // Carriage Heavy Timber Bed
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(wagonX - 220, wagonY, 440, 48, 8);
  ctx.fill();
  ctx.stroke();

  // Iron Spoke Wheels
  function drawWagonWheel(wx, wy, wr) {
    ctx.fillStyle = '#292524';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Spokes
    ctx.strokeStyle = '#78716c';
    ctx.lineWidth = 3;
    for (let sp = 0; sp < 8; sp++) {
      const spA = (sp * Math.PI * 2) / 8 + t * 2.0;
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.lineTo(wx + Math.cos(spA) * wr, wy + Math.sin(spA) * wr);
      ctx.stroke();
    }
    // Hub
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(wx, wy, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  }
  drawWagonWheel(wagonX - 170, wagonY + 50, 48);
  drawWagonWheel(wagonX + 170, wagonY + 50, 48);

  // Big Ben 13.5-Ton Bell resting securely on Carriage
  drawGreatBell(ctx, wagonX, wagonY - 110, 140, { t });

  // Foundry Master George Mears inspecting on left
  drawVictorianFigure(ctx, 'engineer', wagonX - 290, streetY, 0.95, { t });

  // Cheering London crowd on right
  drawVictorianFigure(ctx, 'gentleman', wagonX + 280, streetY, 0.92, { t, expression: 'happy' });

  // White carriage horses pulling on right
  // Silhouette of horses team
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 3.5;
  for (let h = 0; h < 2; h++) {
    const hx = wagonX + 380 + h * 90;
    const hy = streetY - 20;
    // Torso
    ctx.beginPath(); ctx.roundRect(hx, hy - 70, 75, 45, 14); ctx.fill(); ctx.stroke();
    // Neck & Head
    ctx.beginPath();
    ctx.moveTo(hx + 60, hy - 60);
    ctx.lineTo(hx + 85, hy - 110);
    ctx.lineTo(hx + 105, hy - 95);
    ctx.lineTo(hx + 75, hy - 40);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Legs
    ctx.fillRect(hx + 10, hy - 25, 10, 45); ctx.strokeRect(hx + 10, hy - 25, 10, 45);
    ctx.fillRect(hx + 55, hy - 25, 10, 45); ctx.strokeRect(hx + 55, hy - 25, 10, 45);
  }

  // Harness cable linking wagon to horses
  ctx.strokeStyle = '#451a03';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(wagonX + 220, wagonY + 20);
  ctx.lineTo(wagonX + 380, streetY - 50);
  ctx.stroke();

  ctx.restore();

  // Screen-Space HUD & Subtitles
  screenSpace(ctx, () => {
    drawSafeBadge(ctx, 'OCTOBER 1858 · LONDON', '13.5-TON BELL · 16 WHITE HORSES', 540, 260, '#f59e0b');
    drawSceneCaption('"In 1858, London cast Big Ben: a 13-ton giant pulled by 16 horses."', '#f59e0b');
  });
}

// ---------------------------------------------------------------------
// Shot 2: Hoisting 200 Feet Up Elizabeth Tower (6.50s - 10.50s)
// ---------------------------------------------------------------------
function scene02TowerHoisting() {
  const t = TT;
  const u = clamp((t - 6.5) / 4.0, 0, 1);

  // Background overscan
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'antiquity',
    t,
    spotY: H * 0.50,
    spotColor: 'rgba(56, 189, 248, 0.15)',
    overscan: 1200
  });

  ctx.save();
  // Deep Belfry Shaft Stone Walls
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(-1200, -1200, W + 2400, H + 2400);

  // Ashlar stone masonry pattern on left and right shaft walls
  ctx.fillStyle = '#334155';
  ctx.fillRect(-1200, -1200, 1400, H + 2400); // Left wall
  ctx.fillRect(880, -1200, 1400, H + 2400);  // Right wall

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 24; row++) {
    const ry = -400 + row * 110;
    ctx.beginPath();
    ctx.moveTo(-1200, ry); ctx.lineTo(200, ry);
    ctx.moveTo(880, ry); ctx.lineTo(W + 1200, ry);
    ctx.stroke();
  }

  // Vertical Shaft Void in center (x: 200 to 880)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(200, -1200, 680, H + 2400);

  // Top Hoisting Pulley Beam Rigging
  const beamY = 220;
  ctx.fillStyle = '#78350f';
  ctx.fillRect(180, beamY, 720, 45);
  ctx.strokeStyle = '#141416'; ctx.lineWidth = 4; ctx.strokeRect(180, beamY, 720, 45);

  // Iron Block & Tackle Pulleys
  ctx.fillStyle = '#475569';
  ctx.beginPath(); ctx.arc(540, beamY + 45, 36, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Bell ascending smoothly up the shaft
  const bellY = lerp(1260, 680, u);

  // Heavy Hemp Hoisting Ropes
  ctx.strokeStyle = '#d97706';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(525, beamY + 45); ctx.lineTo(525, bellY - 140);
  ctx.moveTo(555, beamY + 45); ctx.lineTo(555, bellY - 140);
  ctx.stroke();

  // Suspended Big Ben Bell ascending
  drawGreatBell(ctx, 540, bellY, 150, { t });

  // Height Indicator Caliper on right shaft wall
  ctx.save();
  ctx.font = '700 22px ' + HAND;
  ctx.fillStyle = '#38bdf8';
  ctx.textAlign = 'left';
  const currentFeet = Math.round(lerp(20, 200, u));
  ctx.fillText('ALTITUDE: ' + currentFeet + ' FT', 700, bellY + 20);
  ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(690, bellY + 15); ctx.lineTo(670, bellY + 15); ctx.stroke();
  ctx.restore();

  ctx.restore();

  // Screen-Space HUD & Subtitles
  screenSpace(ctx, () => {
    drawSafeBadge(ctx, 'ELIZABETH TOWER · 1858', 'HOISTED 200 FEET UP SHAFT (18 HOURS)', 540, 260, '#38bdf8');
    drawSceneCaption('"Hoisted two hundred feet into the belfry of Elizabeth Tower..."', '#38bdf8');
  });
}

// ---------------------------------------------------------------------
// Shot 3: The 660lb Hammer Strike & The Crack (10.50s - 15.00s)
// ---------------------------------------------------------------------
function scene03HammerAndCrack() {
  const t = TT;
  const u = clamp((t - 10.5) / 4.5, 0, 1);

  // Background overscan
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'antiquity',
    t,
    spotY: H * 0.45,
    spotColor: 'rgba(239, 68, 68, 0.20)',
    overscan: 1200
  });

  ctx.save();
  // Belfry Timber Framing Background
  ctx.fillStyle = '#1c1917';
  ctx.fillRect(-1200, -1200, W + 2400, H + 2400);

  // Heavy Victorian Oak Support Beams
  ctx.fillStyle = '#451a03';
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.fillRect(-200, 360, W + 400, 60); ctx.strokeRect(-200, 360, W + 400, 60);
  ctx.fillRect(180, 360, 60, 800); ctx.strokeRect(180, 360, 60, 800);
  ctx.fillRect(840, 360, 60, 800); ctx.strokeRect(840, 360, 60, 800);

  // Massive Big Ben Bell Close-up in center
  const crackProgress = clamp((t - 12.2) / 0.5, 0, 1);
  drawGreatBell(ctx, 540, 840, 190, { t, crack: crackProgress });

  // 660-lb Heavy Testing Hammer Rigging on right
  const hammerPivotX = 820, hammerPivotY = 560;
  // Hammer swing trajectory
  let hammerAngle = 0.55; // Resting back
  if (t >= 11.6 && t < 12.2) {
    const swingU = (t - 11.6) / 0.6;
    hammerAngle = lerp(0.55, -0.22, swingU * swingU); // Accelerates into bell
  } else if (t >= 12.2) {
    // Rebound vibration
    const rebU = (t - 12.2) / 2.0;
    hammerAngle = -0.16 + Math.sin(rebU * 25) * 0.08 * Math.exp(-rebU * 6);
  }

  ctx.save();
  ctx.translate(hammerPivotX, hammerPivotY);
  ctx.rotate(hammerAngle);

  // Heavy Iron Hammer Arm
  ctx.fillStyle = '#1e293b';
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.fillRect(-12, 0, 24, 340);
  ctx.strokeRect(-12, 0, 24, 340);

  // Cast Iron 660-lb Hammer Head
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(-42, 320, 84, 80, 14);
  ctx.fill();
  ctx.stroke();

  // Cast Iron Hammer Rivets and Detailing
  ctx.fillStyle = '#1e293b';
  ctx.beginPath(); ctx.arc(-18, 360, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(18, 360, 4, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-30, 360); ctx.lineTo(30, 360);
  ctx.stroke();

  ctx.restore();

  // Impact Flash & Acoustic Fracture Rings at t = 12.2s
  if (t >= 12.2) {
    const impT = t - 12.2;
    // Radiating sound shockwaves
    for (let w = 0; w < 3; w++) {
      const rw = (impT * 380 + w * 70) % 450;
      const alpha = Math.max(0, 1.0 - rw / 450);
      ctx.strokeStyle = `rgba(239, 68, 68, ${alpha * 0.7})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(625, 960, rw, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Spark particles at impact point
    if (impT < 0.4) {
      for (let sp = 0; sp < 12; sp++) {
        const spA = (sp * Math.PI * 2) / 12;
        const spD = impT * 260;
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(625 + Math.cos(spA) * spD, 960 + Math.sin(spA) * spD, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  ctx.restore();

  // Screen-Space HUD & Subtitles
  screenSpace(ctx, () => {
    drawSafeBadge(ctx, 'SEPTEMBER 1859', '660-LB HAMMER FRACTURES THE BRONZE', 540, 260, '#ef4444');
    drawSceneCaption('"It cracked after just two months."', '#ef4444');
  });
}

// ---------------------------------------------------------------------
// Shot 4: Airy 90-Degree Fix & The Iconic Chime (15.00s - 20.00s)
// ---------------------------------------------------------------------
function scene04AirysChimePayoff() {
  const t = TT;
  const u = clamp((t - 15.0) / 5.0, 0, 1);

  // Background: Twilight London sky
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'savannah',
    t,
    spotY: H * 0.38,
    spotColor: 'rgba(56, 189, 248, 0.22)',
    overscan: 1200
  });

  ctx.save();
  // Deep Blue Twilight Gradient
  const sky = ctx.createLinearGradient(0, -1200, 0, 800);
  sky.addColorStop(0, '#0284c7');
  sky.addColorStop(0.7, '#0369a1');
  sky.addColorStop(1.0, '#075985');
  ctx.fillStyle = sky;
  ctx.fillRect(-1200, -1200, W + 2400, 2000);

  // Glowing 23-Foot Opal Glass Westminster Clock Face (Left/Center background)
  const clockX = 320, clockY = 560, clockR = 140;
  // Outer Gothic Cast-Iron Bezel
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(clockX, clockY, clockR + 12, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4; ctx.stroke();

  // Glowing Opaline Glass Backlight
  const dialGlow = ctx.createRadialGradient(clockX, clockY, 10, clockX, clockY, clockR);
  dialGlow.addColorStop(0, '#fef08a');
  dialGlow.addColorStop(0.8, '#fde68a');
  dialGlow.addColorStop(1.0, '#f59e0b');
  ctx.fillStyle = dialGlow;
  ctx.beginPath(); ctx.arc(clockX, clockY, clockR, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 4; ctx.stroke();

  // Roman Numerals
  ctx.font = '800 16px ' + HAND;
  ctx.fillStyle = '#0f172a';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  for (let n = 0; n < 12; n++) {
    const numAng = (n * Math.PI * 2) / 12 - Math.PI / 2;
    const numR = clockR - 26;
    ctx.fillText(numerals[n], clockX + Math.cos(numAng) * numR, clockY + Math.sin(numAng) * numR);
  }

  // Clock Hands (Showing 12:00)
  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(clockX, clockY); ctx.lineTo(clockX, clockY - clockR + 35); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(clockX, clockY); ctx.lineTo(clockX + 45, clockY); ctx.stroke();

  // Big Ben Bell rotated 90 degrees on right (re-oriented by Airy)
  const bellX = 720, bellY = 620;
  drawGreatBell(ctx, bellX, bellY, 130, { t, crack: 1.0, reliefNotch: true });

  // Astronomer Royal Sir George Airy inspecting on ground
  drawVictorianFigure(ctx, 'engineer', 340, 960, 1.05, { t, expression: 'happy' });

  // Concentric Musical Chime Waves Radiating from Big Ben
  const chimeStart = 16.0;
  if (t >= chimeStart) {
    const ct = t - chimeStart;
    for (let ring = 0; ring < 4; ring++) {
      const ringR = ((ct * 180 + ring * 90) % 460);
      const ringAlpha = Math.max(0, 1.0 - ringR / 460);
      ctx.strokeStyle = `rgba(245, 158, 11, ${ringAlpha * 0.8})`;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(bellX, bellY + 30, ringR, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.restore();

  // Screen-Space HUD & Subtitles
  screenSpace(ctx, () => {
    drawSafeBadge(ctx, 'AIRY 90° ROTATION', 'THE ICONIC FLAWED CHIME BORN', 540, 260, '#10b981');

    // Late-stage summary metric reveal (18.0s - 20.0s)
    if (t >= 18.0) {
      const uRev = clamp((t - 18.0) / 0.8, 0, 1);
      const easeRev = uRev < 0.5 ? 2 * uRev * uRev : 1 - Math.pow(-2 * uRev + 2, 2) / 2;
      ctx.save();
      ctx.globalAlpha = easeRev;
      drawSafeBadge(ctx, 'STILL CHIMING TODAY', '165 YEARS WITH THE ORIGINAL CRACK', 540, 1370, '#10b981');
      ctx.restore();
    }

    drawSceneCaption('"Rotated ninety degrees—giving Big Ben its iconic chime."', '#10b981');
  });
}
