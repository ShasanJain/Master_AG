# Appends Victorian Explainer & Subterranean Cutaway primitives to styles/explainer_2d/kit.js and skills/animate/styles/explainer_2d/kit.js

new_functions = '''
// =====================================================================
// SECTION 9: Victorian Explainer & Subterranean Engineering Primitives
// Deconstructed from The Great Stink (1858) & Civil Engineering Shorts
// =====================================================================

function drawThermometerSun(ctx, x, y, radius = 90, tempFrac = 0.8, opts = {}) {
  const t = opts.t || 0;
  ctx.save();
  ctx.translate(x, y);

  // Animated radiant sun rays
  const numRays = 16;
  ctx.fillStyle = opts.rayColor || '#f59e0b';
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 3.5;
  for (let i = 0; i < numRays; i++) {
    const angle = (i * Math.PI * 2) / numRays + Math.sin(t * 1.5) * 0.05;
    ctx.save();
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-16, -radius - 8);
    ctx.lineTo(0, -radius - 38 - (i % 2 === 0 ? 14 : 0));
    ctx.lineTo(16, -radius - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Sun main face
  ctx.fillStyle = opts.faceColor || '#fcd34d';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Distressed / melting eyes
  const eyeOffset = radius * 0.35;
  const eyeY = -radius * 0.08;
  const eyeR = radius * 0.14;

  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(-eyeOffset, eyeY, eyeR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(eyeOffset, eyeY, eyeR, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Pupils looking down uncomfortably
  ctx.fillStyle = '#141416';
  ctx.beginPath(); ctx.arc(-eyeOffset + 2, eyeY + 4, eyeR * 0.5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(eyeOffset - 2, eyeY + 4, eyeR * 0.5, 0, Math.PI * 2); ctx.fill();

  // Worried flat mouth
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-radius * 0.35, radius * 0.35);
  ctx.lineTo(radius * 0.35, radius * 0.35);
  ctx.stroke();

  // Sweat drops dripping down
  const sweatCycle = (t * 1.2) % 1.0;
  const dropY = eyeY + 12 + sweatCycle * 45;
  ctx.fillStyle = '#38bdf8';
  ctx.strokeStyle = '#0284c7';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(eyeOffset + 18, dropY);
  ctx.quadraticCurveTo(eyeOffset + 26, dropY + 16, eyeOffset + 18, dropY + 22);
  ctx.quadraticCurveTo(eyeOffset + 10, dropY + 16, eyeOffset + 18, dropY);
  ctx.fill();
  ctx.stroke();

  ctx.restore();

  // Glass Thermometer Alongside
  if (opts.showThermometer !== false) {
    ctx.save();
    const thX = x - radius - 55;
    const thY = y - radius * 0.8;
    const thW = 24;
    const thH = radius * 2.2;
    const bulbR = 22;

    // Outer backing
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(thX - thW / 2, thY, thW, thH, 12);
    ctx.fill();
    ctx.stroke();

    // Reservoir bulb at bottom
    ctx.beginPath();
    ctx.arc(thX, thY + thH, bulbR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Mercury fill (animated with tempFrac)
    const cappedFrac = Math.max(0.05, Math.min(1.0, tempFrac));
    const mercH = (thH - 20) * cappedFrac;
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(thX, thY + thH, bulbR - 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.beginPath();
    ctx.roundRect(thX - 5, thY + thH - mercH, 10, mercH, 5);
    ctx.fill();

    // Measurement ticks
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    for (let k = 0; k <= 6; k++) {
      const ty = thY + 20 + k * ((thH - 40) / 6);
      ctx.beginPath();
      ctx.moveTo(thX + thW / 2 - 2, ty);
      ctx.lineTo(thX + thW / 2 + 8, ty);
      ctx.stroke();
    }

    ctx.restore();
  }
}

function drawNoxiousGasPlumes(ctx, x, y, opts = {}) {
  const t = opts.t || 0;
  const count = opts.count || 5;
  const scale = opts.scale || 1.0;

  ctx.save();
  ctx.translate(x, y);

  for (let i = 0; i < count; i++) {
    const seed = i * 1.37;
    const age = ((t * 0.6 + seed) % 1.0);
    const plumeX = Math.sin(t * 1.5 + seed * 2) * 40 * scale * age;
    const plumeY = -age * 280 * scale;
    const r = (30 + age * 80) * scale;
    const alpha = (1.0 - age) * 0.45;

    const grad = ctx.createRadialGradient(plumeX, plumeY, 0, plumeX, plumeY, r);
    grad.addColorStop(0, `rgba(163, 190, 80, ${alpha})`);
    grad.addColorStop(0.6, `rgba(120, 160, 60, ${alpha * 0.6})`);
    grad.addColorStop(1, 'rgba(90, 130, 50, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(plumeX, plumeY, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSubterraneanCutaway(ctx, W, H, opts = {}) {
  const t = opts.t || 0;
  const surfaceY = opts.surfaceY || 560;
  const sewerCenterY = opts.sewerCenterY || 1080;
  const flowFrac = opts.flowFrac !== undefined ? opts.flowFrac : 0.65;
  const overscan = 1200;

  ctx.save();

  // 1. Stratified Earth Sub-Soil Bed (between surfaceY and H)
  const soilGrad = ctx.createLinearGradient(0, surfaceY, 0, H + overscan);
  soilGrad.addColorStop(0, '#543d2b');
  soilGrad.addColorStop(0.3, '#3d2b1f');
  soilGrad.addColorStop(0.7, '#2a1d15');
  soilGrad.addColorStop(1.0, '#1c130d');
  ctx.fillStyle = soilGrad;
  ctx.fillRect(-overscan, surfaceY, W + overscan * 2, H - surfaceY + overscan * 2);

  // Strata sediment lines & embedded rock pebbles
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.lineWidth = 3;
  for (let layer = 0; layer < 6; layer++) {
    const ly = surfaceY + 80 + layer * 110;
    ctx.beginPath();
    ctx.moveTo(-overscan, ly);
    for (let lx = -overscan; lx <= W + overscan; lx += 120) {
      ctx.lineTo(lx, ly + Math.sin(lx * 0.01 + layer) * 12);
    }
    ctx.stroke();
  }

  // 2. Surface Cobblestone Street & Baseline Curb
  ctx.fillStyle = '#64748b';
  ctx.fillRect(-overscan, surfaceY - 24, W + overscan * 2, 24);
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-overscan, surfaceY);
  ctx.lineTo(W + overscan, surfaceY);
  ctx.stroke();

  // 3. Victorian Egg-Shaped Brick Masonry Sewer Arch
  const sewerX = 540;
  const archW = 440;
  const archH = 560;

  ctx.save();
  ctx.translate(sewerX, sewerCenterY);

  // Outer brick arch boundary
  ctx.fillStyle = '#7c2d12'; // Victorian red brick
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(0, -60, archW / 2 + 32, archH / 2 - 20, 0, Math.PI, 0, false);
  ctx.quadraticCurveTo(archW / 2 + 10, archH / 2 + 10, 0, archH / 2 + 36);
  ctx.quadraticCurveTo(-archW / 2 - 10, archH / 2 + 10, -archW / 2 - 32, -60);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Radial brick mortar lines
  ctx.strokeStyle = 'rgba(254, 215, 170, 0.35)';
  ctx.lineWidth = 2.5;
  for (let a = 0; a < 24; a++) {
    const ang = (a * Math.PI * 2) / 24;
    const r1 = archW / 2 - 10;
    const r2 = archW / 2 + 30;
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang) * r1, Math.sin(ang) * (r1 * 1.15) - 30);
    ctx.lineTo(Math.cos(ang) * r2, Math.sin(ang) * (r2 * 1.15) - 30);
    ctx.stroke();
  }

  // Interior Sewer Cavity Void (Dark subterranean tunnel interior)
  const cavityGrad = ctx.createRadialGradient(0, -40, 20, 0, 0, archW / 2);
  cavityGrad.addColorStop(0, '#261a14');
  cavityGrad.addColorStop(0.8, '#140c08');
  cavityGrad.addColorStop(1.0, '#0a0604');
  ctx.fillStyle = cavityGrad;
  ctx.beginPath();
  ctx.ellipse(0, -60, archW / 2, archH / 2 - 40, 0, Math.PI, 0, false);
  ctx.quadraticCurveTo(archW / 2 - 15, archH / 2 - 10, 0, archH / 2 + 10);
  ctx.quadraticCurveTo(-archW / 2 + 15, archH / 2 - 10, -archW / 2, -60);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Suspended Brass Wall Lanterns with Glowing Halo Point Lights
  function drawSewerLantern(lx, ly) {
    ctx.save();
    const halo = ctx.createRadialGradient(lx, ly, 4, lx, ly, 75);
    halo.addColorStop(0, 'rgba(251, 191, 36, 0.8)');
    halo.addColorStop(0.4, 'rgba(245, 158, 11, 0.25)');
    halo.addColorStop(1.0, 'rgba(245, 158, 11, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(lx, ly, 75, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = '#b45309';
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 2.5;
    ctx.fillRect(lx - 10, ly - 14, 20, 28);
    ctx.strokeRect(lx - 10, ly - 14, 20, 28);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx - 6, ly - 10, 12, 20);
    ctx.restore();
  }

  drawSewerLantern(-archW / 2 + 50, -100);
  drawSewerLantern(archW / 2 - 50, -100);

  // Wooden Inspector Catwalk / Ledge
  ctx.fillStyle = '#78350f';
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 3;
  ctx.fillRect(-archW / 2 + 20, 40, 85, 20);
  ctx.strokeRect(-archW / 2 + 20, 40, 85, 20);
  ctx.fillRect(archW / 2 - 105, 40, 85, 20);
  ctx.strokeRect(archW / 2 - 105, 40, 85, 20);

  // Invert Effluent Stream (Flowing Wastewater)
  const waterY = 100;
  const flowSpeed = (t * 1.5) % 1.0;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-archW / 2 + 35, waterY);
  ctx.quadraticCurveTo(0, waterY + 15, archW / 2 - 35, waterY);
  ctx.quadraticCurveTo(archW / 2 - 25, archH / 2 - 5, 0, archH / 2 + 8);
  ctx.quadraticCurveTo(-archW / 2 + 25, archH / 2 - 5, -archW / 2 + 35, waterY);
  ctx.closePath();
  ctx.clip();

  const waterGrad = ctx.createLinearGradient(0, waterY, 0, archH / 2 + 10);
  waterGrad.addColorStop(0, '#3f3322');
  waterGrad.addColorStop(0.5, '#2e2417');
  waterGrad.addColorStop(1.0, '#1c150c');
  ctx.fillStyle = waterGrad;
  ctx.fill();

  ctx.strokeStyle = 'rgba(217, 119, 6, 0.4)';
  ctx.lineWidth = 3;
  for (let s = 0; s < 5; s++) {
    const sy = waterY + 25 + s * 22;
    const offset = ((flowSpeed + s * 0.23) % 1.0) * 160 - 80;
    ctx.beginPath();
    ctx.moveTo(-archW / 2 + 60 + offset, sy);
    ctx.lineTo(-archW / 2 + 140 + offset, sy);
    ctx.stroke();
  }
  ctx.restore();

  ctx.restore();
  ctx.restore();
}

function drawAnimatedRubberStamp(ctx, text, x, y, u = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);

  const angle = opts.angle !== undefined ? opts.angle : -0.15;
  ctx.rotate(angle);

  let scale = 1.0;
  let alpha = 1.0;
  if (u < 1.0) {
    if (u < 0.6) {
      scale = 2.2 - (u / 0.6) * 1.25;
    } else {
      scale = 0.95 + ((u - 0.6) / 0.4) * 0.05;
    }
    alpha = Math.min(1.0, u * 2.5);
  }

  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  ctx.font = opts.font || '900 48px sans-serif';
  const tw = ctx.measureText(text).width;
  const padX = 36, padY = 18;
  const sw = tw + padX * 2;
  const sh = 48 + padY * 2;

  const stampColor = opts.color || '#dc2626';

  ctx.strokeStyle = stampColor;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-sw / 2, -sh / 2, sw, sh, 10);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-sw / 2 + 6, -sh / 2 + 6, sw - 12, sh - 12, 6);
  ctx.stroke();

  ctx.fillStyle = stampColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);

  if (u >= 0.6 && opts.splatter !== false) {
    ctx.fillStyle = stampColor;
    for (let sp = 0; sp < 8; sp++) {
      const spAng = (sp * Math.PI * 2) / 8 + 0.3;
      const spDist = sw / 2 + 14 + (sp % 3) * 8;
      ctx.beginPath();
      ctx.arc(Math.cos(spAng) * spDist, Math.sin(spAng) * (sh / 2 + 12), 3 + (sp % 2) * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawVictorianFigure(ctx, role = 'gentleman', x = 540, y = 960, scale = 1.0, opts = {}) {
  const t = opts.t || 0;
  ctx.save();
  ctx.translate(x, y);

  const breath = Math.sin(t * 2.5) * 0.025;
  ctx.scale(scale, scale * (1.0 + breath));

  // Shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 5, 45, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Legs & Boots
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 4;
  ctx.fillStyle = role === 'navvy' ? '#4b5563' : '#1e293b';

  ctx.fillRect(-22, -90, 16, 85);
  ctx.strokeRect(-22, -90, 16, 85);
  ctx.fillRect(6, -90, 16, 85);
  ctx.strokeRect(6, -90, 16, 85);

  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.roundRect(-28, -12, 26, 16, 6); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(4, -12, 26, 16, 6); ctx.fill(); ctx.stroke();

  // Torso / Coat
  const coatColor = role === 'gentleman' ? '#334155' :
                    role === 'engineer' ? '#78350f' :
                    role === 'lawmaker' ? '#1e1b4b' : '#374151';

  ctx.fillStyle = coatColor;
  ctx.beginPath();
  ctx.roundRect(-36, -180, 72, 95, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = role === 'gentleman' ? '#f8fafc' : '#fbbf24';
  ctx.beginPath();
  ctx.roundRect(-16, -175, 32, 60, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#f59e0b';
  for (let b = 0; b < 3; b++) {
    ctx.beginPath(); ctx.arc(0, -160 + b * 18, 3.5, 0, Math.PI * 2); ctx.fill();
  }

  // Head
  const headR = 38;
  const headY = -225;
  ctx.fillStyle = '#fed7aa';
  ctx.beginPath();
  ctx.arc(0, headY, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath(); ctx.arc(-headR, headY, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(headR, headY, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  const isBlink = Math.sin(t * 1.8) > 0.95;
  if (isBlink) {
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(-18, headY - 4); ctx.lineTo(-6, headY - 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, headY - 4); ctx.lineTo(18, headY - 4); ctx.stroke();
  } else {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-12, headY - 4, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(12, headY - 4, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#141416';
    ctx.beginPath(); ctx.arc(-11, headY - 4, 4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(11, headY - 4, 4, 0, Math.PI * 2); ctx.fill();
  }

  ctx.fillStyle = role === 'navvy' ? '#475569' : '#1c1917';
  ctx.beginPath();
  ctx.ellipse(-12, headY + 14, 15, 7, -0.2, 0, Math.PI * 2);
  ctx.ellipse(12, headY + 14, 15, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 3;
  ctx.beginPath();
  if (opts.expression === 'happy') {
    ctx.arc(0, headY + 16, 8, 0.2, Math.PI - 0.2);
  } else {
    ctx.moveTo(-8, headY + 24); ctx.lineTo(8, headY + 24);
  }
  ctx.stroke();

  // Hats & Accessories
  if (role === 'gentleman' || role === 'lawmaker') {
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.roundRect(-48, headY - headR + 2, 96, 12, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-30, headY - headR - 64, 60, 68, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = role === 'lawmaker' ? '#991b1b' : '#3b82f6';
    ctx.fillRect(-30, headY - headR - 8, 60, 10);
    ctx.strokeRect(-30, headY - headR - 8, 60, 10);
  } else if (role === 'engineer') {
    ctx.fillStyle = '#3f3f46';
    ctx.beginPath();
    ctx.roundRect(-44, headY - headR + 2, 88, 10, 4);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, headY - headR + 4, 32, Math.PI, 0, false);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'navvy') {
    ctx.fillStyle = '#52525b';
    ctx.beginPath();
    ctx.ellipse(0, headY - headR + 2, 40, 16, 0, Math.PI, 0, false);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.roundRect(-32, headY - headR + 2, 64, 8, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Props
  if (role === 'gentleman') {
    const handX = 48, handY = -140;
    ctx.strokeStyle = '#141416'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(28, -165); ctx.lineTo(handX, handY); ctx.stroke();
    ctx.strokeStyle = coatColor; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(28, -165); ctx.lineTo(handX, handY); ctx.stroke();

    ctx.strokeStyle = '#16a34a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(handX, handY); ctx.lineTo(handX + 10, handY - 55); ctx.stroke();
    const flX = handX + 10, flY = handY - 55;
    ctx.fillStyle = '#f43f5e'; ctx.strokeStyle = '#9f1239'; ctx.lineWidth = 2;
    for (let p = 0; p < 5; p++) {
      const pAng = (p * Math.PI * 2) / 5;
      ctx.beginPath();
      ctx.arc(flX + Math.cos(pAng) * 14, flY + Math.sin(pAng) * 14, 10, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(flX, flY, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (role === 'engineer') {
    const handX = -46, handY = -130;
    ctx.strokeStyle = '#141416'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-28, -165); ctx.lineTo(handX, handY); ctx.stroke();
    ctx.strokeStyle = coatColor; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-28, -165); ctx.lineTo(handX, handY); ctx.stroke();

    ctx.fillStyle = '#0284c7'; ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 2.5;
    ctx.save();
    ctx.translate(handX - 8, handY - 20);
    ctx.rotate(0.35);
    ctx.beginPath(); ctx.roundRect(-8, -35, 18, 70, 4); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-4, -20); ctx.lineTo(6, -20);
    ctx.moveTo(-4, 0); ctx.lineTo(6, 0);
    ctx.moveTo(-4, 20); ctx.lineTo(6, 20);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawCalendarCountdown(ctx, dayNum = 1, x = 540, y = 320, opts = {}) {
  ctx.save();
  ctx.translate(x, y);

  const w = 180, h = 200;
  // Wall shadow
  ctx.fillStyle = 'rgba(0,0,0,0.2)';
  ctx.beginPath(); ctx.roundRect(-w/2 + 6, -h/2 + 6, w, h, 14); ctx.fill();

  // White calendar sheet
  ctx.fillStyle = '#f8fafc';
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.roundRect(-w/2, -h/2, w, h, 14); ctx.fill(); ctx.stroke();

  // Red header bar
  ctx.fillStyle = '#dc2626';
  ctx.beginPath(); ctx.roundRect(-w/2, -h/2, w, 55, [14, 14, 0, 0]); ctx.fill(); ctx.stroke();

  // Header Title
  ctx.font = '800 24px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText('DAY', 0, -h/2 + 38);

  // Day Number
  ctx.font = '900 78px sans-serif';
  ctx.fillStyle = '#0f172a';
  ctx.fillText(String(dayNum), 0, 40);

  // Binding ring holes at top
  ctx.fillStyle = '#334155';
  ctx.beginPath(); ctx.arc(-45, -h/2 + 14, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(45, -h/2 + 14, 5, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}
'''

targets = [
    'styles/explainer_2d/kit.js',
    'skills/media-and-video/animate/styles/explainer_2d/kit.js'
]

exports_addition = '''  drawThermometerSun,
  drawNoxiousGasPlumes,
  drawSubterraneanCutaway,
  drawAnimatedRubberStamp,
  drawVictorianFigure,
  drawCalendarCountdown,
'''

for target in targets:
    with open(target, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Insert new functions right before const STYLE = {
    insert_marker = 'const STYLE = {'
    if insert_marker in content and 'drawThermometerSun' not in content:
        idx = content.find(insert_marker)
        content = content[:idx] + new_functions + '\n\n' + content[idx:]
        
        # Add to exported object before closing '};'
        last_brace = content.rfind('};')
        if last_brace != -1:
            content = content[:last_brace] + exports_addition + content[last_brace:]
            
        with open(target, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'Successfully updated {target}')
    else:
        print(f'Already present or marker not found in {target}')
