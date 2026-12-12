// =====================================================================
// pieces/great_stink_1858/src/scenes.js
// 4 Scenes: Heatwave & Thames, Parliament Panic, Subterranean Cutaway, Clean City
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

// ---------------------------------------------------------------------
// Shot 1: The Scorching Heatwave & Cooking Thames (0.00s - 6.50s)
// ---------------------------------------------------------------------
function scene01CookingThames() {
  const t = TT;
  const u = clamp(t / 6.5, 0, 1);

  // Background: Sickly sulfur yellow-green atmosphere with 1200px overscan bleed
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'antiquity',
    t,
    spotY: H * 0.35,
    spotColor: 'rgba(217, 119, 6, 0.20)',
    overscan: 1200
  });

  // World Stage: Sickly sky color
  ctx.save();
  ctx.fillStyle = '#a3ad5c';
  ctx.fillRect(-1200, -1200, W + 2400, 1800);

  // Distant London City Skyline Silhouette
  ctx.fillStyle = '#65703f';
  for (let b = 0; b < 12; b++) {
    const bx = -200 + b * 130;
    const bh = 140 + (b % 4) * 50;
    ctx.fillRect(bx, 680 - bh, 110, bh);
    // Roof triangle / spire
    ctx.beginPath();
    ctx.moveTo(bx, 680 - bh);
    ctx.lineTo(bx + 55, 680 - bh - 40);
    ctx.lineTo(bx + 110, 680 - bh);
    ctx.fill();
  }

  // Anthropomorphic Sweating Sun & Capillary Thermometer
  const sunTemp = lerp(0.65, 0.95, u);
  drawThermometerSun(ctx, 620, 430, 85, sunTemp, { t, showThermometer: true });

  // Embankment Stone Wall
  ctx.fillStyle = '#52525b';
  ctx.fillRect(-1200, 680, W + 2400, 70);
  ctx.strokeStyle = '#27272a';
  ctx.lineWidth = 3;
  ctx.strokeRect(-1200, 680, W + 2400, 70);

  // Victorian Gentleman gasping on the embankment (positioned cleanly left)
  drawVictorianFigure(ctx, 'gentleman', 240, 680, 0.95, { t });

  // Murky Green Cooking River Thames (lower half)
  const waterY = 750;
  ctx.fillStyle = '#3f4a27';
  ctx.fillRect(-1200, waterY, W + 2400, H - waterY + 1200);

  // Sewage outflow pipes dumping waste
  for (let p = 0; p < 3; p++) {
    const px = 180 + p * 340;
    // Pipe opening
    ctx.fillStyle = '#1c1917';
    ctx.beginPath(); ctx.arc(px, waterY + 20, 36, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#44403c'; ctx.lineWidth = 5; ctx.stroke();
    // Brown sludge cascading down
    ctx.fillStyle = '#5c4524';
    ctx.fillRect(px - 22, waterY + 20, 44, 90);
    // Splash foam
    ctx.fillStyle = '#847346';
    ctx.beginPath(); ctx.ellipse(px, waterY + 110, 36, 12, 0, 0, Math.PI * 2); ctx.fill();
  }

  // Animated water ripples
  ctx.strokeStyle = 'rgba(163, 190, 80, 0.4)';
  ctx.lineWidth = 3;
  for (let r = 0; r < 8; r++) {
    const ry = waterY + 70 + r * 65;
    const waveOff = Math.sin(t * 2.0 + r) * 35;
    ctx.beginPath();
    ctx.moveTo(-1200, ry);
    for (let rx = -1200; rx <= W + 1200; rx += 140) {
      ctx.quadraticCurveTo(rx + 70 + waveOff, ry - 14, rx + 140, ry);
    }
    ctx.stroke();
  }

  // Rising noxious sulfur gas plumes
  drawNoxiousGasPlumes(ctx, 220, waterY + 60, { t, count: 6, scale: 1.2 });
  drawNoxiousGasPlumes(ctx, 540, waterY + 80, { t, count: 6, scale: 1.4 });
  drawNoxiousGasPlumes(ctx, 860, waterY + 60, { t, count: 6, scale: 1.2 });
  ctx.restore();

  // Screen-Space HUD & Subtitles
  screenSpace(ctx, () => {
    drawSafeBadge(ctx, 'SUMMER 1858 · LONDON', 'THE RIVER THAMES COOKS IN SEWAGE', 540, 260, '#f59e0b');
    drawSceneCaption('"In the summer of 1858, London had a deadly problem..."', '#f59e0b');
  });
}

// ---------------------------------------------------------------------
// Shot 2: Parliament Panic & 18-Day Bill (6.50s - 11.00s)
// ---------------------------------------------------------------------
function scene02ParliamentPanic() {
  const t = TT;
  const u = clamp((t - 6.5) / 4.5, 0, 1);

  // Background: Wood-paneled Westminster chamber with 1200px overscan bleed
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'antiquity',
    t,
    spotY: H * 0.45,
    spotColor: 'rgba(153, 27, 27, 0.16)',
    overscan: 1200
  });

  // World Stage: Chamber Interior
  ctx.save();
  ctx.fillStyle = '#2d1b16';
  ctx.fillRect(-1200, -1200, W + 2400, H + 2400);

  // Gothic Arched Windows in background
  for (let w = 0; w < 3; w++) {
    const wx = 240 + w * 300;
    const wy = 440;
    // Window cavity
    ctx.fillStyle = '#4d5528'; // murky air outside
    ctx.beginPath();
    ctx.roundRect(wx - 75, wy - 160, 150, 320, [75, 75, 0, 0]);
    ctx.fill();
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Infiltrating green stench fog through windows
    drawNoxiousGasPlumes(ctx, wx, wy + 80, { t, count: 4, scale: 0.9 });
  }

  // Parliament Table
  ctx.fillStyle = '#5c2b18';
  ctx.fillRect(-1200, 920, W + 2400, 120);
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 4;
  ctx.strokeRect(-1200, 920, W + 2400, 120);

  // Lawmakers standing behind table
  drawVictorianFigure(ctx, 'lawmaker', 340, 920, 1.0, { t, expression: 'worried' });
  drawVictorianFigure(ctx, 'lawmaker', 740, 920, 1.0, { t, expression: 'worried' });

  // Urgency Calendar Flipping (Day 1 -> Day 18)
  const dayProgress = clamp((t - 7.0) / 2.5, 0, 1);
  const currentDay = Math.round(lerp(1, 18, dayProgress));
  drawCalendarCountdown(ctx, currentDay, 540, 480);

  // Blueprinted Sewer Bill on table
  const billW = 340, billH = 220;
  ctx.fillStyle = '#0369a1'; // Blueprint blue
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(540 - billW / 2, 980, billW, billH, 10);
  ctx.fill();
  ctx.stroke();

  // White architectural grid on bill
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1.5;
  for (let g = 0; g < 6; g++) {
    ctx.beginPath();
    ctx.moveTo(540 - billW / 2 + 20, 1010 + g * 30);
    ctx.lineTo(540 + billW / 2 - 20, 1010 + g * 30);
    ctx.stroke();
  }

  // Bill Header
  ctx.font = '800 20px ' + HAND;
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('METROPOLITAN SEWERS ACT', 540, 1020);

  // Rubber Stamp Slam at t = 9.8s
  if (t >= 9.6) {
    const stampU = clamp((t - 9.6) / 0.4, 0, 1);
    drawAnimatedRubberStamp(ctx, 'PASSED IN 18 DAYS', 540, 1090, stampU, { color: '#dc2626' });
  }

  ctx.restore();

  // Screen-Space HUD & Subtitles
  screenSpace(ctx, () => {
    drawSafeBadge(ctx, 'WESTMINSTER PANIC', 'BILL PASSED IN RECORD 18 DAYS', 540, 260, '#ef4444');
    drawSceneCaption('"The stench panicked Parliament into passing a bill in 18 days."', '#ef4444');
  });
}

// ---------------------------------------------------------------------
// Shot 3: Subterranean Cutaway & Bazalgette (11.00s - 16.00s)
// ---------------------------------------------------------------------
function scene03SubterraneanSewer() {
  const t = TT;
  const u = clamp((t - 11.0) / 5.0, 0, 1);

  // Background overscan
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'antiquity',
    t,
    spotY: H * 0.55,
    spotColor: 'rgba(56, 189, 248, 0.12)',
    overscan: 1200
  });

  // World Stage: Full Subterranean Cross-Section
  const surfaceY = 540;
  const sewerCenterY = 1080;
  drawSubterraneanCutaway(ctx, W, H, { t, surfaceY, sewerCenterY });

  // Surface Level Elements
  // Street Gas Lamps
  function drawStreetLamp(lx, ly) {
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(lx - 4, ly - 90, 8, 90);
    ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 2; ctx.strokeRect(lx - 4, ly - 90, 8, 90);
    // Lantern housing
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.roundRect(lx - 12, ly - 115, 24, 25, 4); ctx.fill(); ctx.stroke();
  }
  drawStreetLamp(180, surfaceY);
  drawStreetLamp(900, surfaceY);

  // Chief Engineer Joseph Bazalgette standing on surface with blueprint
  drawVictorianFigure(ctx, 'engineer', 260, surfaceY, 1.0, { t });

  // Navvy Bricklayer inside the subterranean sewer tunnel on catwalk
  drawVictorianFigure(ctx, 'navvy', 540, sewerCenterY + 40, 0.88, { t });

  // Screen-Space HUD & Subtitles (Strictly contained inside Safe Zones!)
  screenSpace(ctx, () => {
    drawSafeBadge(ctx, 'JOSEPH BAZALGETTE', '1,100 MILES OF BRICK SEWERS', 540, 260, '#38bdf8');
    drawSceneCaption('"Bazalgette built eleven hundred miles of brick tunnels..."', '#38bdf8');
  });
}

// ---------------------------------------------------------------------
// Shot 4: The Clean River Payoff (16.00s - 20.00s)
// ---------------------------------------------------------------------
function scene04ThamesCleaned() {
  const t = TT;
  const u = clamp((t - 16.0) / 4.0, 0, 1);

  // Background: Crystal sky blue atmosphere
  drawAtmosphericBackdrop(ctx, W, H, {
    theme: 'savannah',
    t,
    spotY: H * 0.40,
    spotColor: 'rgba(56, 189, 248, 0.22)',
    overscan: 1200
  });

  // World Stage: Transformed Sparkling London
  ctx.save();
  // Clear Cerulean Sky
  const skyGrad = ctx.createLinearGradient(0, -1200, 0, 800);
  skyGrad.addColorStop(0, '#38bdf8');
  skyGrad.addColorStop(0.7, '#7dd3fc');
  skyGrad.addColorStop(1.0, '#bae6fd');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(-1200, -1200, W + 2400, 2000);

  // Sparkling Radiant Sun (positioned right for natural composition)
  ctx.fillStyle = '#fde047';
  ctx.beginPath(); ctx.arc(760, 360, 65, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 4; ctx.stroke();

  // Embankment Promenade
  const promY = 820;
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(-1200, promY, W + 2400, 140);
  ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.strokeRect(-1200, promY, W + 2400, 140);

  // Riverside London Park Tree on left
  drawTree(ctx, 220, promY, 1.1);

  // Crystal Clean Thames River (Lower Section)
  const cleanWaterY = promY + 140;
  const waterGrad = ctx.createLinearGradient(0, cleanWaterY, 0, H + 1200);
  waterGrad.addColorStop(0, '#0284c7');
  waterGrad.addColorStop(0.5, '#0369a1');
  waterGrad.addColorStop(1.0, '#075985');
  ctx.fillStyle = waterGrad;
  ctx.fillRect(-1200, cleanWaterY, W + 2400, H - cleanWaterY + 1200);

  // Sparkling Water Highlights
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  for (let s = 0; s < 14; s++) {
    const sx = ((s * 173 + t * 45) % (W + 800)) - 400;
    const sy = cleanWaterY + 40 + (s % 5) * 50;
    ctx.beginPath();
    ctx.ellipse(sx, sy, 18, 4, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Gentleman in Top Hat smelling pink flower on promenade
  drawVictorianFigure(ctx, 'gentleman', 540, promY, 1.05, { t, expression: 'happy' });

  // Floating sparkle stars around flower
  for (let sp = 0; sp < 4; sp++) {
    const spX = 610 + Math.cos(t * 3.0 + sp) * 25;
    const spY = promY - 210 + Math.sin(t * 3.0 + sp) * 25;
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(spX, spY, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  // Screen-Space HUD & Subtitles
  screenSpace(ctx, () => {
    drawSafeBadge(ctx, 'A CITY TRANSFORMED', 'MODERN SANITATION WAS BORN', 540, 260, '#10b981');

    // Late-stage summary metric reveal (18.2s - 20.0s)
    if (t >= 18.2) {
      const uRev = clamp((t - 18.2) / 0.8, 0, 1);
      const easeRev = uRev < 0.5 ? 2 * uRev * uRev : 1 - Math.pow(-2 * uRev + 2, 2) / 2;
      ctx.save();
      ctx.globalAlpha = easeRev;
      drawSafeBadge(ctx, 'SAVED 3,000,000 LIVES', '1,100 MILES STILL IN USE TODAY', 540, 1370, '#10b981');
      ctx.restore();
    }

    drawSceneCaption('"And saved the city. Modern sanitation was born."', '#10b981');
  });
}
