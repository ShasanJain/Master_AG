import os

kit_code = r'''// =====================================================================
//  skills/animate/styles/explainer_2d/kit.js — Flat Vector Explainer 2D
//  Premium 2D puppet short animation style matched directly to reference:
//  - Dr. Lucy King (yellow pith helmet, round spectacles, teal tunic)
//  - Kenyan Farmer (purple beanie / orange tunic OR straw hat / red tunic)
//  - African Elephant (moonlight blue-lavender / daylight gray, 3 white toenails,
//    pink inner ear, segmented trunk holding sweetcorn or trumpeting)
//  - Dense perspective maize field with long arching leaves and yellow cobs
//  - Stratified orange mesas, African thatched mud huts, umbrella acacia trees
//  - Kenyan top-bar beehive boxes suspended from posts with catenary wire
//  - Wooden chalkboard easel with authentic chalk handwriting
// =====================================================================

const PAL = {
  black: '#141416',
  white: '#ffffff',
  // Dr Lucy King
  lucyHelmet: '#f1c40f',
  lucyHelmetBand: '#6e4726',
  lucyHair: '#2c1e18',
  lucySkin: '#ffffff',
  lucyTunic: '#138d75',
  lucyTunicShade: '#0e6655',
  lucyBelt: '#4a2f18',
  lucyBuckle: '#f39c12',
  // Kenyan Farmer
  farmerSkin: '#ffffff',
  farmerBeanie: '#6c3483',
  farmerOrangeTunic: '#e67e22',
  farmerOrangeTunicShade: '#b95e10',
  farmerPurpleBelt: '#4a235a',
  farmerStrawHat: '#f1c40f',
  farmerHatBand: '#2980b9',
  farmerRedTunic: '#c0392b',
  farmerBlueSash: '#2980b9',
  farmerStungNose: '#e74c3c',
  // African Elephant
  elephantNight: '#8ca2cf',
  elephantNightShade: '#647aa3',
  elephantDay: '#9ea0a8',
  elephantDayShade: '#787a82',
  elephantEarInner: '#e89baa',
  elephantTusk: '#ffffff',
  elephantToenail: '#ffffff',
  // Environment
  skyDayTop: '#3498db',
  skyDayBot: '#76b8e8',
  skySunsetTop: '#c05c6e',
  skySunsetBot: '#f7aa72',
  skyNightTop: '#080e22',
  skyNightBot: '#141c3a',
  mesaTop: '#e67e22',
  mesaMid: '#d35400',
  mesaBot: '#ba4a00',
  mesaStrata1: '#f39c12',
  mesaStrata2: '#ca6f1e',
  acaciaTrunk: '#382212',
  acaciaLeaf: '#27ae60',
  acaciaLeafLight: '#48c9b0',
  acaciaNight: '#141e30',
  hutWall: '#a06838',
  hutRoof: '#d4ac0d',
  hutDoor: '#24140e',
  groundDay: '#d89b58',
  groundDayDark: '#b87c3a',
  groundNight: '#161e38',
  groundNightDark: '#0e1426',
  groundSunset: '#b86343',
  pebbleDay: '#9c6f49',
  pebbleNight: '#2c3652',
  pebbleHighlight: 'rgba(255, 255, 255, 0.5)',
  pebbleShadow: 'rgba(0, 0, 0, 0.32)',
  // Crops & Props
  cornLeaf: '#2e7d32',
  cornLeafLight: '#4caf50',
  cornCob: '#f1c40f',
  cornHusk: '#81c784',
  woodPost: '#a6723e',
  woodPostShade: '#7d4d20',
  woodHive: '#deb887',
  woodHiveRoof: '#c89d68',
  wireColor: '#2c3e50',
  beeYellow: '#f4d03f',
  beeBlack: '#17202a',
  chalkboardGreen: '#234433',
  chalkboardFrame: '#8d5524'
};

// --- Basic Vector Helpers ---
function drawCircle(ctx, x, y, r, fill, stroke = PAL.black, strokeW = 5) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && strokeW > 0) { ctx.lineWidth = strokeW; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
}

function drawPill(ctx, x, y, w, h, r, fill, stroke = PAL.black, strokeW = 5) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y - h / 2, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && strokeW > 0) { ctx.lineWidth = strokeW; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
}

// =====================================================================
//  ENVIRONMENTAL RENDERING: Sky, Mesas, Acacia Trees, Mud Huts, Ground
// =====================================================================

function drawSavannahSky(ctx, w, h, mode = 'day') {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.7);
  if (mode === 'night') {
    grad.addColorStop(0, PAL.skyNightTop);
    grad.addColorStop(1, PAL.skyNightBot);
  } else if (mode === 'sunset' || mode === 'dusk') {
    grad.addColorStop(0, PAL.skySunsetTop);
    grad.addColorStop(1, PAL.skySunsetBot);
  } else {
    grad.addColorStop(0, PAL.skyDayTop);
    grad.addColorStop(1, PAL.skyDayBot);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Full Moon at night with moonlight glow
  if (mode === 'night') {
    ctx.save();
    const halo = ctx.createRadialGradient(240, 220, 20, 240, 220, 110);
    halo.addColorStop(0, 'rgba(255, 255, 255, 0.45)');
    halo.addColorStop(0.5, 'rgba(255, 255, 255, 0.15)');
    halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(240, 220, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(240, 220, 38, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// Puffy stylized white cumulus clouds
function drawPuffyClouds(ctx, x, y, scale = 1.0, color = '#ffffff') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-65, 4, 30, 0, Math.PI * 2);
  ctx.arc(-26, -18, 42, 0, Math.PI * 2);
  ctx.arc(28, -14, 38, 0, Math.PI * 2);
  ctx.arc(68, 6, 28, 0, Math.PI * 2);
  ctx.arc(0, 14, 34, 0, Math.PI * 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Distant flat-topped African mesas / buttes with horizontal geological strata
function drawAfricanMesa(ctx, x, y, w, h, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);

  const colMain = mode === 'night' ? '#16223b' : PAL.mesaMid;
  const colTop = mode === 'night' ? '#202f50' : PAL.mesaTop;
  const colStrata1 = mode === 'night' ? '#1a2845' : PAL.mesaStrata1;
  const colStrata2 = mode === 'night' ? '#121c32' : PAL.mesaStrata2;

  // Trapezoid mesa shape
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.lineTo(-w * 0.36, -h);
  ctx.lineTo(w * 0.36, -h);
  ctx.lineTo(w / 2, 0);
  ctx.closePath();
  ctx.fillStyle = colMain;
  ctx.fill();

  // Horizontal geological strata stripes
  ctx.save();
  ctx.clip();
  ctx.fillStyle = colTop;
  ctx.fillRect(-w / 2, -h, w, h * 0.24);
  ctx.fillStyle = colStrata1;
  ctx.fillRect(-w / 2, -h * 0.65, w, h * 0.16);
  ctx.fillStyle = colStrata2;
  ctx.fillRect(-w / 2, -h * 0.35, w, h * 0.18);
  ctx.restore();

  ctx.restore();
}

// Traditional African circular mud hut with conical straw thatch roof
function drawMudHut(ctx, x, y, scale = 1.0, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const colWall = mode === 'night' ? '#192136' : PAL.hutWall;
  const colRoof = mode === 'night' ? '#243250' : PAL.hutRoof;
  const colDoor = mode === 'night' ? '#0a0e18' : PAL.hutDoor;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 65, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cylindrical mud wall
  ctx.fillStyle = colWall;
  ctx.fillRect(-52, -58, 104, 58);
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  ctx.strokeRect(-52, -58, 104, 58);

  // Dark doorway
  ctx.fillStyle = colDoor;
  ctx.beginPath();
  ctx.arc(0, -32, 16, Math.PI, 0);
  ctx.lineTo(16, 0);
  ctx.lineTo(-16, 0);
  ctx.closePath();
  ctx.fill();

  // Conical thatched straw roof with overhang
  ctx.fillStyle = colRoof;
  ctx.beginPath();
  ctx.moveTo(0, -125);
  ctx.lineTo(-76, -52);
  ctx.lineTo(76, -52);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // Thatched texture lines
  ctx.strokeStyle = mode === 'night' ? '#33446b' : '#b7950b';
  ctx.lineWidth = 2.5;
  for (let a = -58; a <= 58; a += 18) {
    ctx.beginPath();
    ctx.moveTo(0, -120);
    ctx.lineTo(a, -52);
    ctx.stroke();
  }

  ctx.restore();
}

// Umbrella acacia tree with horizontal canopy pads
function drawAcaciaTree(ctx, x, y, scale = 1.0, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const colTrunk = mode === 'night' ? '#101726' : PAL.acaciaTrunk;
  const colLeaf = mode === 'night' ? PAL.acaciaNight : PAL.acaciaLeaf;
  const colLeafLight = mode === 'night' ? '#1a273e' : PAL.acaciaLeafLight;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(30, 0, 80, 16, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Branching angled trunk
  ctx.lineWidth = 16;
  ctx.strokeStyle = colTrunk;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(10, -90);
  ctx.lineTo(-42, -160);
  ctx.moveTo(10, -90);
  ctx.lineTo(48, -155);
  ctx.moveTo(10, -90);
  ctx.lineTo(15, -170);
  ctx.stroke();

  function drawPad(cx, cy, rx, ry) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = colLeaf;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = PAL.black;
    ctx.stroke();

    ctx.fillStyle = colLeafLight;
    ctx.beginPath();
    ctx.ellipse(0, -ry * 0.35, rx * 0.9, ry * 0.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  drawPad(-55, -165, 85, 24);
  drawPad(55, -160, 90, 26);
  drawPad(0, -182, 118, 30);

  ctx.restore();
}

// Savannah dirt ground with depth gradient and 3D rounded pebbles
function drawSavannahGround(ctx, w, h, horizonY = 750, mode = 'day') {
  ctx.save();
  const grad = ctx.createLinearGradient(0, horizonY, 0, h);
  if (mode === 'night') {
    grad.addColorStop(0, PAL.groundNight);
    grad.addColorStop(1, PAL.groundNightDark);
  } else if (mode === 'sunset' || mode === 'dusk') {
    grad.addColorStop(0, PAL.groundSunset);
    grad.addColorStop(1, '#8e3a24');
  } else {
    grad.addColorStop(0, PAL.groundDay);
    grad.addColorStop(1, PAL.groundDayDark);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  // Textured darker soil patches
  ctx.fillStyle = mode === 'night' ? 'rgba(0, 0, 0, 0.22)' : 'rgba(120, 60, 20, 0.16)';
  const patchY = [horizonY + 90, horizonY + 240, horizonY + 440, horizonY + 680];
  for (let i = 0; i < patchY.length; i++) {
    ctx.beginPath();
    ctx.ellipse(280 + (i % 2) * 440, patchY[i], 220 + i * 45, 30 + i * 10, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3D-shaded rounded pebbles scattered across ground (exact match to reference frames)
  const pebbleColor = mode === 'night' ? PAL.pebbleNight : PAL.pebbleDay;
  const shadowColor = mode === 'night' ? 'rgba(0, 0, 0, 0.5)' : PAL.pebbleShadow;

  const pebbles = [
    [110, horizonY + 120, 16, 9],
    [260, horizonY + 85, 12, 7],
    [480, horizonY + 110, 20, 11],
    [740, horizonY + 95, 14, 8],
    [910, horizonY + 140, 18, 10],
    [160, horizonY + 280, 24, 13],
    [360, horizonY + 240, 16, 9],
    [560, horizonY + 310, 28, 15],
    [720, horizonY + 260, 20, 11],
    [860, horizonY + 330, 26, 14],
    [980, horizonY + 270, 18, 10],
    [130, horizonY + 490, 32, 17],
    [340, horizonY + 610, 38, 20],
    [540, horizonY + 530, 30, 16],
    [780, horizonY + 650, 44, 23],
    [940, horizonY + 550, 34, 18]
  ];

  for (const [px, py, prx, pry] of pebbles) {
    ctx.fillStyle = shadowColor;
    ctx.beginPath();
    ctx.ellipse(px + prx * 0.45, py + pry * 0.55, prx * 1.1, pry * 0.9, 0.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pebbleColor;
    ctx.beginPath();
    ctx.ellipse(px, py, prx, pry, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PAL.pebbleHighlight;
    ctx.beginPath();
    ctx.ellipse(px - prx * 0.25, py - pry * 0.25, prx * 0.55, pry * 0.45, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Small savannah grass tufts
  ctx.strokeStyle = mode === 'night' ? '#1c2840' : '#7d9124';
  ctx.lineWidth = 3.5;
  ctx.lineCap = 'round';
  const grassPts = [
    [180, horizonY + 100], [640, horizonY + 130], [860, horizonY + 110],
    [240, horizonY + 350], [680, horizonY + 390], [440, horizonY + 590]
  ];
  for (const [gx, gy] of grassPts) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx - 10, gy - 24, gx - 16, gy - 30);
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx, gy - 28, gx + 3, gy - 36);
    ctx.moveTo(gx, gy);
    ctx.quadraticCurveTo(gx + 10, gy - 24, gx + 18, gy - 29);
    ctx.stroke();
  }

  ctx.restore();
}

// =====================================================================
//  CROPS: Maize Stalks with Long Arching Leaves & Ripe Sweetcorn Cobs
// =====================================================================

function drawMaizeStalk(ctx, x, y, scale = 1.0, cornRipe = true, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const colStem = mode === 'night' ? '#18293c' : PAL.cornLeaf;
  const colLeaf = mode === 'night' ? '#1f344d' : PAL.cornLeafLight;
  const colCorn = mode === 'night' ? '#7d7a46' : PAL.cornCob;
  const colHusk = mode === 'night' ? '#263d30' : PAL.cornHusk;

  // Stalk drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Central vertical stalk
  ctx.lineWidth = 9;
  ctx.strokeStyle = colStem;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -210);
  ctx.stroke();

  // Long graceful arching leaves
  ctx.lineWidth = 7;
  ctx.strokeStyle = colLeaf;

  // Pair 1 (low)
  ctx.beginPath();
  ctx.moveTo(0, -45);
  ctx.quadraticCurveTo(-60, -95, -85, -60);
  ctx.moveTo(0, -55);
  ctx.quadraticCurveTo(60, -105, 85, -70);

  // Pair 2 (mid)
  ctx.moveTo(0, -110);
  ctx.quadraticCurveTo(-70, -165, -95, -130);
  ctx.moveTo(0, -120);
  ctx.quadraticCurveTo(70, -175, 95, -140);

  // Top tassel crown
  ctx.moveTo(0, -190);
  ctx.quadraticCurveTo(-45, -245, -55, -255);
  ctx.moveTo(0, -195);
  ctx.quadraticCurveTo(0, -255, 0, -265);
  ctx.moveTo(0, -190);
  ctx.quadraticCurveTo(45, -245, 55, -255);
  ctx.stroke();

  // Ripe yellow corn cobs with husk leaves
  if (cornRipe) {
    // Left cob
    ctx.save();
    ctx.translate(-16, -100);
    ctx.rotate(-0.45);
    drawPill(ctx, 0, 0, 18, 48, 9, colCorn, PAL.black, 2.5);
    ctx.strokeStyle = colHusk;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-8, 18); ctx.lineTo(-14, -10);
    ctx.moveTo(8, 18); ctx.lineTo(14, -10);
    ctx.stroke();
    ctx.restore();

    // Right cob
    ctx.save();
    ctx.translate(16, -140);
    ctx.rotate(0.45);
    drawPill(ctx, 0, 0, 18, 45, 9, colCorn, PAL.black, 2.5);
    ctx.strokeStyle = colHusk;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-8, 16); ctx.lineTo(-14, -8);
    ctx.moveTo(8, 16); ctx.lineTo(14, -8);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

// Full perspective grid of maize field (receding toward horizon)
function drawMaizeField(ctx, horizonY = 740, mode = 'day') {
  ctx.save();
  // Row 1 (farthest, dense, small)
  for (let i = 0; i < 20; i++) {
    drawMaizeStalk(ctx, 20 + i * 55, horizonY + 30, 0.38, true, mode);
  }
  // Row 2 (mid-back)
  for (let i = 0; i < 15; i++) {
    drawMaizeStalk(ctx, 35 + i * 72, horizonY + 90, 0.54, true, mode);
  }
  // Row 3 (mid-fore)
  for (let i = 0; i < 11; i++) {
    drawMaizeStalk(ctx, 50 + i * 100, horizonY + 170, 0.76, true, mode);
  }
  // Row 4 (foreground stalks)
  for (let i = 0; i < 8; i++) {
    drawMaizeStalk(ctx, 70 + i * 140, horizonY + 280, 1.05, true, mode);
  }
  ctx.restore();
}

// =====================================================================
//  BEEHIVE FENCE RIG: Wooden Posts, Suspended Wire & Kenyan Top-Bar Hives
// =====================================================================

function drawWoodenPost(ctx, x, y, w = 48, h = 540, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);

  const colWood = mode === 'night' ? '#182133' : PAL.woodPost;
  const colShade = mode === 'night' ? '#0f1624' : PAL.woodPostShade;

  // Ground drop shadow
  ctx.fillStyle = mode === 'night' ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(w * 0.45, 0, w * 1.05, 16, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Main vertical wooden post
  ctx.fillStyle = colWood;
  ctx.fillRect(-w / 2, -h, w, h);
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.black;
  ctx.strokeRect(-w / 2, -h, w, h);

  // Right-side 1-step cel shadow
  ctx.fillStyle = colShade;
  ctx.fillRect(w * 0.12, -h, w * 0.38, h);

  // Top beveled cap
  ctx.fillStyle = mode === 'night' ? '#222f47' : '#be8952';
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h);
  ctx.lineTo(0, -h - 14);
  ctx.lineTo(w / 2, -h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

function drawBeehive(ctx, x, y, scale = 1.0, swingAngle = 0, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(swingAngle);
  ctx.scale(scale, scale);

  const colBox = mode === 'night' ? '#202b42' : PAL.woodHive;
  const colLid = mode === 'night' ? '#283654' : PAL.woodHiveRoof;

  // Dual vertical suspension hanger wires from top wire down to hive lid
  ctx.strokeStyle = mode === 'night' ? '#405073' : '#4f4f4f';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-65, -55); ctx.lineTo(-65, 0);
  ctx.moveTo(65, -55); ctx.lineTo(65, 0);
  ctx.stroke();

  // Ground shadow beneath hive
  ctx.fillStyle = mode === 'night' ? 'rgba(0, 0, 0, 0.4)' : 'rgba(0, 0, 0, 0.2)';
  ctx.beginPath();
  ctx.ellipse(0, 130, 90, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Trapezoidal wooden hive box
  ctx.fillStyle = colBox;
  ctx.beginPath();
  ctx.moveTo(-88, 0);
  ctx.lineTo(88, 0);
  ctx.lineTo(68, 75);
  ctx.lineTo(-68, 75);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // Horizontal plank groove lines
  ctx.strokeStyle = mode === 'night' ? '#141d2e' : '#be9560';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-81, 25); ctx.lineTo(81, 25);
  ctx.moveTo(-74, 50); ctx.lineTo(74, 50);
  ctx.stroke();

  // Dark horizontal entrance slit at bottom
  ctx.fillStyle = PAL.black;
  ctx.fillRect(-34, 58, 68, 8);

  // Overhanging beveled lid/roof
  ctx.fillStyle = colLid;
  ctx.beginPath();
  ctx.roundRect(-102, -14, 204, 18, 5);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.restore();
}

function drawBeehiveFence(ctx, x1, y1, x2, y2, opts = {}) {
  const sag = opts.sag ?? 32;
  const swing = opts.swing ?? 0;
  const mode = opts.mode ?? 'day';

  ctx.save();
  drawWoodenPost(ctx, x1, y1 + 180, 48, 500, mode);
  drawWoodenPost(ctx, (x1 + x2) / 2, (y1 + y2) / 2 + 180, 48, 500, mode);
  drawWoodenPost(ctx, x2, y2 + 180, 48, 500, mode);

  ctx.strokeStyle = mode === 'night' ? '#44567a' : PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';

  const midX = (x1 + x2) / 2;
  const midY = (y1 + y2) / 2;

  ctx.beginPath();
  ctx.moveTo(x1, y1 - 180);
  ctx.quadraticCurveTo((x1 + midX) / 2, y1 - 180 + sag, midX, midY - 180);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(midX, midY - 180);
  ctx.quadraticCurveTo((midX + x2) / 2, midY - 180 + sag, x2, y2 - 180);
  ctx.stroke();

  const hive1X = (x1 + midX) / 2;
  const hive1Y = y1 - 180 + sag * 0.75 + 50;
  drawBeehive(ctx, hive1X, hive1Y, 1.25, swing, mode);

  const hive2X = (midX + x2) / 2;
  const hive2Y = midY - 180 + sag * 0.75 + 50;
  drawBeehive(ctx, hive2X, hive2Y, 1.25, -swing * 0.8, mode);

  ctx.restore();
}

// =====================================================================
//  CHARACTER RIGS: Dr. Lucy King, Kenyan Farmer, African Elephant
// =====================================================================

function drawScientist(ctx, x, y, scale = 1.0, opts = {}) {
  const mood = opts.mood ?? 'talk';
  const armPose = opts.armPose ?? 'point';
  const bob = opts.bob ?? 0;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Long stick legs with black rounded shoes
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -110); ctx.lineTo(-18, -6);
  ctx.moveTo(16, -110); ctx.lineTo(18, -6);
  ctx.stroke();
  drawPill(ctx, -24, -4, 22, 11, 5, PAL.black, null, 0);
  drawPill(ctx, 24, -4, 22, 11, 5, PAL.black, null, 0);

  // Teal-Green Pill Tunic
  ctx.fillStyle = PAL.lucyTunic;
  ctx.beginPath();
  ctx.roundRect(-42, -220, 84, 125, 38);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // 1-step cel shadow on right side of tunic
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-42, -220, 84, 125, 38);
  ctx.clip();
  ctx.fillStyle = PAL.lucyTunicShade;
  ctx.fillRect(16, -220, 26, 125);

  // Center seam & buttons
  ctx.strokeStyle = PAL.black;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -220); ctx.lineTo(0, -145);
  ctx.stroke();
  drawCircle(ctx, 0, -195, 2.5, PAL.black, null, 0);
  drawCircle(ctx, 0, -170, 2.5, PAL.black, null, 0);

  // Left chest square pocket
  ctx.strokeStyle = PAL.black;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(10, -190, 18, 18);
  ctx.restore();

  // Brown leather belt with yellow square buckle
  ctx.fillStyle = PAL.lucyBelt;
  ctx.fillRect(-40, -145, 80, 16);
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.black;
  ctx.strokeRect(-40, -145, 80, 16);
  ctx.fillStyle = PAL.lucyBuckle;
  ctx.fillRect(-10, -148, 20, 22);
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.black;
  ctx.strokeRect(-10, -148, 20, 22);

  // Arms
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = PAL.black;
  ctx.lineCap = 'round';
  if (armPose === 'point') {
    ctx.beginPath();
    ctx.moveTo(-36, -195);
    ctx.lineTo(35, -165);
    ctx.lineTo(85, -155);
    ctx.moveTo(-36, -180);
    ctx.lineTo(35, -145);
    ctx.lineTo(82, -132);
    ctx.stroke();
    drawCircle(ctx, 88, -155, 7, PAL.white, PAL.black, 3);
    drawCircle(ctx, 85, -132, 7, PAL.white, PAL.black, 3);
  } else if (armPose === 'hold') {
    ctx.beginPath();
    ctx.moveTo(-36, -190); ctx.lineTo(-10, -150); ctx.lineTo(15, -150);
    ctx.moveTo(36, -190); ctx.lineTo(25, -150);
    ctx.stroke();
    drawCircle(ctx, 16, -150, 7, PAL.white, PAL.black, 3);
    ctx.fillStyle = '#8d5524';
    ctx.fillRect(8, -175, 42, 54);
    ctx.fillStyle = PAL.white;
    ctx.fillRect(12, -170, 34, 44);
    ctx.lineWidth = 2;
    ctx.strokeStyle = PAL.black;
    ctx.strokeRect(8, -175, 42, 54);
  } else {
    ctx.beginPath();
    ctx.moveTo(-36, -190); ctx.lineTo(-46, -130);
    ctx.moveTo(36, -190); ctx.lineTo(46, -130);
    ctx.stroke();
    drawCircle(ctx, -46, -126, 7, PAL.white, PAL.black, 3);
    drawCircle(ctx, 46, -126, 7, PAL.white, PAL.black, 3);
  }

  // Dark brown hair lobes behind head
  ctx.fillStyle = PAL.lucyHair;
  ctx.beginPath();
  ctx.ellipse(-52, -245, 24, 38, -0.2, 0, Math.PI * 2);
  ctx.ellipse(52, -245, 24, 38, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // Big clean circular head
  drawCircle(ctx, 0, -260, 56, PAL.white, PAL.black, 5);

  // Soft pink cheek blush
  ctx.fillStyle = 'rgba(241, 148, 138, 0.4)';
  ctx.beginPath();
  ctx.ellipse(-32, -242, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(32, -242, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Round black wireframe spectacles with ear stems
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = PAL.black;
  ctx.beginPath();
  ctx.arc(-22, -256, 17, 0, Math.PI * 2);
  ctx.arc(22, -256, 17, 0, Math.PI * 2);
  ctx.moveTo(-5, -256); ctx.lineTo(5, -256);
  ctx.moveTo(39, -256); ctx.lineTo(54, -258);
  ctx.stroke();

  // Spectacles glint highlight
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(-26, -260, 10, Math.PI * 1.1, Math.PI * 1.5);
  ctx.arc(18, -260, 10, Math.PI * 1.1, Math.PI * 1.5);
  ctx.stroke();

  // Eyes inside glasses
  ctx.fillStyle = PAL.black;
  if (mood === 'smile') {
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(-22, -254, 8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(22, -254, 8, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(-20, -256, 4.5, 0, Math.PI * 2);
    ctx.arc(24, -256, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(-32, -276); ctx.quadraticCurveTo(-22, -282, -12, -276);
    ctx.moveTo(12, -276); ctx.quadraticCurveTo(22, -282, 32, -276);
    ctx.stroke();
  }

  // Mouth
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = PAL.black;
  ctx.beginPath();
  if (mood === 'talk') {
    ctx.fillStyle = '#b03a2e';
    ctx.arc(0, -232, 7, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (mood === 'smile') {
    ctx.arc(0, -234, 10, 0.2, Math.PI - 0.2);
    ctx.stroke();
  } else {
    ctx.arc(0, -232, 6, 0.2, Math.PI - 0.2);
    ctx.stroke();
  }

  // Yellow Pith Safari Helmet
  ctx.save();
  ctx.translate(0, -295);
  ctx.fillStyle = PAL.lucyHelmet;
  ctx.beginPath();
  ctx.arc(0, 0, 54, Math.PI, 0);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(-8, -8, 36, Math.PI * 1.15, Math.PI * 1.65);
  ctx.stroke();

  ctx.fillStyle = PAL.lucyHelmet;
  ctx.beginPath();
  ctx.ellipse(0, 0, 76, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.fillStyle = PAL.lucyHelmetBand;
  ctx.fillRect(-52, -12, 104, 10);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-52, -12, 104, 10);
  ctx.restore();

  ctx.restore();
}

function drawFarmer(ctx, x, y, scale = 1.0, opts = {}) {
  const variant = opts.variant ?? 'orange';
  const mood = opts.mood ?? 'laugh';
  const bob = opts.bob ?? 0;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 40, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-15, -100); ctx.lineTo(-16, -6);
  ctx.moveTo(15, -100); ctx.lineTo(16, -6);
  ctx.stroke();
  drawPill(ctx, -22, -4, 20, 11, 5, PAL.black, null, 0);
  drawPill(ctx, 22, -4, 20, 11, 5, PAL.black, null, 0);

  const isRed = variant === 'red';
  const tunicCol = isRed ? PAL.farmerRedTunic : PAL.farmerOrangeTunic;

  ctx.fillStyle = tunicCol;
  ctx.beginPath();
  ctx.roundRect(-38, -200, 76, 115, 36);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  if (isRed) {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-38, -200, 76, 115, 36);
    ctx.clip();
    ctx.fillStyle = PAL.farmerBlueSash;
    ctx.beginPath();
    ctx.moveTo(-38, -190); ctx.lineTo(38, -130); ctx.lineTo(38, -105); ctx.lineTo(-38, -165);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillRect(-38, -125, 76, 10);
    ctx.strokeRect(-38, -125, 76, 10);
    ctx.restore();
  } else {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-38, -200, 76, 115, 36);
    ctx.clip();
    ctx.fillStyle = PAL.farmerPurpleBelt;
    ctx.fillRect(-38, -135, 76, 16);
    ctx.strokeRect(-38, -135, 76, 16);
    ctx.restore();
  }

  ctx.lineWidth = 5.5;
  ctx.strokeStyle = PAL.black;
  ctx.lineCap = 'round';
  if (mood === 'stung') {
    ctx.beginPath();
    ctx.moveTo(-34, -180); ctx.lineTo(-58, -235); ctx.lineTo(-70, -250);
    ctx.moveTo(34, -180); ctx.lineTo(58, -235); ctx.lineTo(70, -250);
    ctx.stroke();
    drawCircle(ctx, -72, -254, 7, PAL.white, PAL.black, 3);
    drawCircle(ctx, 72, -254, 7, PAL.white, PAL.black, 3);
  } else if (opts.holdStaff) {
    ctx.beginPath();
    ctx.moveTo(-34, -180); ctx.lineTo(-44, -135);
    ctx.moveTo(34, -180); ctx.lineTo(44, -135);
    ctx.stroke();
    drawCircle(ctx, -44, -133, 7, PAL.white, PAL.black, 3);
    drawCircle(ctx, 44, -133, 7, PAL.white, PAL.black, 3);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#6e4726';
    ctx.beginPath();
    ctx.moveTo(48, -210); ctx.lineTo(48, 0);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-34, -175); ctx.lineTo(-44, -130);
    ctx.moveTo(34, -175); ctx.lineTo(44, -130);
    ctx.stroke();
    drawCircle(ctx, -44, -128, 7, PAL.white, PAL.black, 3);
    drawCircle(ctx, 44, -128, 7, PAL.white, PAL.black, 3);
  }

  drawCircle(ctx, 0, -240, 52, PAL.white, PAL.black, 5);

  ctx.fillStyle = 'rgba(241, 148, 138, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-28, -225, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(28, -225, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (mood === 'stung') {
    drawCircle(ctx, -20, -242, 11, PAL.white, PAL.black, 3.5);
    drawCircle(ctx, 20, -242, 11, PAL.white, PAL.black, 3.5);
    drawCircle(ctx, -20, -242, 4, PAL.black, null, 0);
    drawCircle(ctx, 20, -242, 4, PAL.black, null, 0);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = PAL.black;
    ctx.beginPath();
    ctx.moveTo(-30, -260); ctx.lineTo(-12, -265);
    ctx.moveTo(30, -260); ctx.lineTo(12, -265);
    ctx.stroke();
    drawCircle(ctx, 0, -230, 16, PAL.farmerStungNose, PAL.black, 3.5);
    ctx.fillStyle = PAL.black;
    ctx.beginPath();
    ctx.ellipse(0, -208, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.lineWidth = 4;
    ctx.strokeStyle = PAL.black;
    ctx.beginPath();
    ctx.arc(-20, -242, 9, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(20, -242, 9, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-30, -258); ctx.quadraticCurveTo(-20, -266, -10, -258);
    ctx.moveTo(10, -258); ctx.quadraticCurveTo(20, -266, 30, -258);
    ctx.stroke();
    ctx.save();
    ctx.translate(0, -220);
    ctx.fillStyle = '#b03a2e';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = PAL.black;
    ctx.stroke();
    ctx.fillStyle = PAL.white;
    ctx.fillRect(-10, 0, 20, 5);
    ctx.restore();
  }

  if (isRed || mood === 'stung') {
    ctx.save();
    ctx.translate(0, -270);
    ctx.fillStyle = PAL.farmerStrawHat;
    ctx.beginPath();
    ctx.arc(0, 0, 48, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = PAL.black;
    ctx.stroke();

    ctx.fillStyle = PAL.farmerHatBand;
    ctx.fillRect(-46, -12, 92, 12);
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-46, -12, 92, 12);

    ctx.fillStyle = PAL.farmerStrawHat;
    ctx.beginPath();
    ctx.ellipse(0, 0, 78, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = PAL.black;
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.save();
    ctx.translate(0, -265);
    ctx.fillStyle = PAL.farmerBeanie;
    ctx.beginPath();
    ctx.arc(0, 0, 52, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = PAL.black;
    ctx.stroke();

    ctx.strokeStyle = '#4a235a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-48, -14); ctx.lineTo(48, -14);
    ctx.moveTo(-42, -28); ctx.lineTo(42, -28);
    ctx.stroke();

    drawCircle(ctx, 48, -12, 10, PAL.farmerBeanie, PAL.black, 3.5);
    ctx.restore();
  }

  ctx.restore();
}

function drawElephant(ctx, x, y, scale = 1.0, opts = {}) {
  const mode = opts.mode ?? 'day';
  const walking = opts.walking ?? false;
  const t = opts.t ?? 0;
  const eyeState = opts.eyeState ?? 'happy';
  const holdCorn = opts.holdCorn ?? false;
  const wirePress = opts.wirePress ?? false;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const colSkin = mode === 'night' ? PAL.elephantNight : PAL.elephantDay;
  const colShade = mode === 'night' ? PAL.elephantNightShade : PAL.elephantDayShade;

  ctx.fillStyle = mode === 'night' ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 160, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  const walkPhase = walking ? t * 6 : 0;
  const angL1 = Math.sin(walkPhase) * 0.18;
  const angL2 = Math.sin(walkPhase + Math.PI) * 0.18;
  const angL3 = Math.sin(walkPhase + Math.PI * 0.5) * 0.18;
  const angL4 = Math.sin(walkPhase + Math.PI * 1.5) * 0.18;

  function drawLeg(lx, ly, rot, isBack) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);

    ctx.fillStyle = isBack ? colShade : colSkin;
    ctx.beginPath();
    ctx.moveTo(-28, 0);
    ctx.lineTo(28, 0);
    ctx.lineTo(22, 160);
    ctx.lineTo(-22, 160);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = PAL.black;
    ctx.stroke();

    ctx.fillStyle = colShade;
    ctx.beginPath();
    ctx.moveTo(8, 0); ctx.lineTo(28, 0); ctx.lineTo(22, 160); ctx.lineTo(6, 160);
    ctx.closePath();
    ctx.fill();

    for (let tn = -1; tn <= 1; tn++) {
      ctx.fillStyle = PAL.elephantToenail;
      ctx.beginPath();
      ctx.arc(tn * 11, 160, 5.5, Math.PI, 0);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = PAL.black;
      ctx.stroke();
    }
    ctx.restore();
  }

  drawLeg(-85, -130, angL2, true);
  drawLeg(75, -130, angL4, true);

  ctx.save();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-150, -170);
  ctx.quadraticCurveTo(-180, -130, -170, -85);
  ctx.stroke();
  ctx.fillStyle = PAL.black;
  ctx.beginPath();
  ctx.moveTo(-170, -85);
  ctx.lineTo(-182, -65);
  ctx.lineTo(-160, -70);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = colSkin;
  ctx.beginPath();
  const chestIndent = wirePress ? -25 : 0;
  ctx.moveTo(-150, -170);
  ctx.quadraticCurveTo(-140, -260, 0, -260);
  ctx.quadraticCurveTo(120 + chestIndent, -250, 130 + chestIndent, -160);
  ctx.quadraticCurveTo(120, -110, 0, -110);
  ctx.quadraticCurveTo(-140, -110, -150, -170);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-150, -170);
  ctx.quadraticCurveTo(-140, -260, 0, -260);
  ctx.quadraticCurveTo(130, -160, 130, -110);
  ctx.quadraticCurveTo(0, -110, -150, -170);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = colShade;
  ctx.fillRect(-150, -145, 300, 45);
  ctx.restore();

  drawLeg(-55, -125, angL1, false);
  drawLeg(105, -125, angL3, false);

  ctx.save();
  ctx.translate(130, -210);

  drawCircle(ctx, 0, 0, 52, colSkin, PAL.black, 5.5);

  ctx.fillStyle = PAL.elephantTusk;
  ctx.beginPath();
  ctx.moveTo(35, 20);
  ctx.lineTo(85, 26);
  ctx.lineTo(38, 38);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.save();
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = PAL.black;
  ctx.fillStyle = colSkin;

  if (holdCorn) {
    ctx.beginPath();
    ctx.moveTo(15, 25);
    ctx.quadraticCurveTo(45, 55, 65, 30);
    ctx.quadraticCurveTo(75, -5, 45, 0);
    ctx.quadraticCurveTo(25, 0, 25, 20);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.translate(55, 15);
    ctx.rotate(0.3);
    drawPill(ctx, 0, 0, 24, 55, 12, PAL.cornCob, PAL.black, 3);
    ctx.strokeStyle = PAL.cornHusk;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-10, 20); ctx.lineTo(-16, -10);
    ctx.moveTo(10, 20); ctx.lineTo(16, -10);
    ctx.stroke();
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.moveTo(20, 25);
    ctx.lineTo(28, 125);
    ctx.quadraticCurveTo(45, 140, 55, 120);
    ctx.lineTo(42, 25);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = colShade;
    ctx.lineWidth = 3;
    for (let tc = 45; tc <= 105; tc += 20) {
      ctx.beginPath();
      ctx.moveTo(22, tc); ctx.lineTo(40, tc);
      ctx.stroke();
    }
  }
  ctx.restore();

  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  if (eyeState === 'happy') {
    ctx.beginPath();
    ctx.arc(8, -12, 10, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else if (eyeState === 'panic') {
    drawCircle(ctx, 10, -12, 12, PAL.white, PAL.black, 3.5);
    drawCircle(ctx, 10, -12, 4, PAL.black, null, 0);
    ctx.beginPath();
    ctx.moveTo(0, -26); ctx.lineTo(22, -30);
    ctx.stroke();
  } else {
    drawCircle(ctx, 10, -12, 10, PAL.white, PAL.black, 3);
    drawCircle(ctx, 10, -10, 4, PAL.black, null, 0);
    ctx.beginPath();
    ctx.moveTo(-2, -18); ctx.lineTo(22, -18);
    ctx.stroke();
  }

  ctx.save();
  ctx.translate(-25, -15);
  ctx.fillStyle = colSkin;
  ctx.beginPath();
  ctx.moveTo(0, -45);
  ctx.quadraticCurveTo(65, -35, 60, 45);
  ctx.quadraticCurveTo(45, 85, -10, 75);
  ctx.quadraticCurveTo(-45, 45, -30, -25);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.strokeStyle = PAL.elephantEarInner;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(10, 15, 36, -0.6, Math.PI * 0.7);
  ctx.stroke();
  ctx.restore();

  ctx.restore();

  ctx.restore();
}

function drawElephantFrontal(ctx, x, y, scale = 1.0, opts = {}) {
  const mode = opts.mode ?? 'night';
  const shake = opts.shake ?? false;
  const eyePain = opts.eyePain ?? true;
  const t = opts.t ?? 0;

  const colSkin = mode === 'night' ? PAL.elephantNight : PAL.elephantDay;

  ctx.save();
  const shakeX = shake ? Math.sin(t * 30) * 8 : 0;
  const shakeY = shake ? Math.cos(t * 30) * 6 : 0;
  ctx.translate(x + shakeX, y + shakeY);
  ctx.scale(scale, scale);

  drawCircle(ctx, 0, 0, 95, colSkin, PAL.black, 6);

  const earFlap = Math.sin(t * 16) * 12;
  ctx.save();
  ctx.translate(-85, -20);
  ctx.rotate(-0.2 + earFlap * 0.02);
  ctx.fillStyle = colSkin;
  ctx.beginPath();
  ctx.ellipse(0, 0, 75, 110, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();
  ctx.strokeStyle = PAL.elephantEarInner;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 75, -0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(85, -20);
  ctx.rotate(0.2 - earFlap * 0.02);
  ctx.fillStyle = colSkin;
  ctx.beginPath();
  ctx.ellipse(0, 0, 75, 110, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();
  ctx.strokeStyle = PAL.elephantEarInner;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 75, 0.3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = PAL.elephantTusk;
  ctx.beginPath();
  ctx.moveTo(-38, 45); ctx.lineTo(-80, 85); ctx.lineTo(-30, 70);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(38, 45); ctx.lineTo(80, 85); ctx.lineTo(30, 70);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.fillStyle = colSkin;
  ctx.beginPath();
  ctx.moveTo(-28, 20);
  ctx.lineTo(-24, 150);
  ctx.quadraticCurveTo(0, 175, 24, 150);
  ctx.lineTo(28, 20);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  if (eyePain) {
    ctx.lineWidth = 6;
    ctx.strokeStyle = PAL.black;
    ctx.beginPath();
    ctx.moveTo(-52, -22); ctx.lineTo(-36, -10); ctx.lineTo(-52, 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(52, -22); ctx.lineTo(36, -10); ctx.lineTo(52, 2);
    ctx.stroke();

    const stars = [
      [-65, -35], [-75, 15], [65, -35], [75, 15],
      [-25, 80], [25, 95], [0, 160]
    ];
    for (let si = 0; si < stars.length; si++) {
      const [sx, sy] = stars[si];
      const sPhase = (t * 10 + si) % 1;
      drawCircle(ctx, sx, sy, 8 * sPhase, '#f1c40f', null, 0);
      drawCircle(ctx, sx, sy, 4 * sPhase, '#ffffff', null, 0);
    }
  }

  ctx.restore();
}

function drawBee(ctx, x, y, scale = 1.0, ang = 0, wingFlutter = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.save();
  ctx.rotate(wingFlutter * 0.4);
  ctx.beginPath();
  ctx.ellipse(-4, -14, 6, 12, -0.4, 0, Math.PI * 2);
  ctx.ellipse(4, -14, 6, 12, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = PAL.beeYellow;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.fillStyle = PAL.beeBlack;
  ctx.fillRect(-5, -7, 3, 14);
  ctx.fillRect(1, -7, 3, 14);

  ctx.beginPath();
  ctx.moveTo(12, 0); ctx.lineTo(16, 0);
  ctx.lineWidth = 2;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.restore();
}

function drawBeeSwarm(ctx, x, y, count = 25, radius = 90, t = 0) {
  ctx.save();
  for (let i = 0; i < count; i++) {
    const seed = i * 137.5;
    const ang = (t * 4 + seed) % (Math.PI * 2);
    const dist = ((seed * 19) % radius) * (0.4 + 0.6 * Math.sin(t * 3 + seed));
    const bx = x + Math.cos(ang) * dist;
    const by = y + Math.sin(ang) * (dist * 0.7);
    const flutter = Math.sin(t * 35 + seed);
    drawBee(ctx, bx, by, 0.85 + (i % 3) * 0.15, Math.cos(t * 5 + seed) * 0.5, flutter);
  }
  ctx.restore();
}

function drawChalkboardEasel(ctx, x, y, w = 620, h = 400) {
  ctx.save();
  ctx.translate(x, y);

  ctx.fillStyle = PAL.chalkboardFrame;
  ctx.fillRect(-w * 0.35, h / 2, 28, 90);
  ctx.fillRect(w * 0.35 - 28, h / 2, 28, 90);
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = PAL.black;
  ctx.strokeRect(-w * 0.35, h / 2, 28, 90);
  ctx.strokeRect(w * 0.35 - 28, h / 2, 28, 90);

  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(-w * 0.35 + 14, h / 2 + 90, 24, 8, 0, 0, Math.PI * 2);
  ctx.ellipse(w * 0.35 - 14, h / 2 + 90, 24, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PAL.chalkboardFrame;
  ctx.roundRect(-w / 2, -h / 2, w, h, 14);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.fillStyle = PAL.chalkboardGreen;
  ctx.fillRect(-w / 2 + 18, -h / 2 + 18, w - 36, h - 36);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 48px "Comic Sans MS", "Chalkboard SE", sans-serif';
  ctx.fillStyle = PAL.white;
  ctx.fillText("2 YEARS", 0, -h * 0.24);

  ctx.font = '700 32px "Comic Sans MS", "Chalkboard SE", sans-serif';
  ctx.fillText("GOT THROUGH", 0, -h * 0.02);

  ctx.font = '700 24px "Comic Sans MS", "Chalkboard SE", sans-serif';
  ctx.fillText("ONLY", -48, h * 0.24);

  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.white;
  ctx.beginPath();
  ctx.arc(22, h * 0.24, 42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = '900 56px "Comic Sans MS", "Chalkboard SE", sans-serif';
  ctx.fillStyle = '#f1c40f';
  ctx.fillText("1", 22, h * 0.24 + 2);

  ctx.restore();
}

function drawDirectionalSign(ctx, x, y, scale = 1.0, text = "CROPS") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#6e4726';
  ctx.fillRect(-8, 0, 16, 90);
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.black;
  ctx.strokeRect(-8, 0, 16, 90);

  ctx.fillStyle = '#deb887';
  ctx.beginPath();
  ctx.moveTo(-70, -45);
  ctx.lineTo(35, -45);
  ctx.lineTo(75, -20);
  ctx.lineTo(35, 5);
  ctx.lineTo(-70, 5);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.restore();
}

function drawExplainerCaption(ctx, text, progress = 1.0, y = 1380) {
  if (!text) return;
  ctx.save();

  const punch = 1.0 + Math.max(0, 0.12 * Math.exp(-progress * 6));
  ctx.translate(540, y);
  ctx.scale(punch, punch);

  ctx.font = '900 60px "Lilita One", "Montserrat", "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillText(text, 0, 6);

  ctx.lineWidth = 10;
  ctx.strokeStyle = PAL.black;
  ctx.lineJoin = 'round';
  ctx.strokeText(text, 0, 0);

  ctx.fillStyle = PAL.white;
  ctx.fillText(text, 0, 0);

  ctx.restore();
}

const STYLE = {
  name: 'explainer_2d',
  paper: '#efe5cf',
  backdrop(c) {
    ctx.save();
    ctx.fillStyle = c || '#7ec0ee';
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  },
  window(P, key, src) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < P.length; i++) {
      if (i === 0) ctx.moveTo(P[i][0], P[i][1]);
      else ctx.lineTo(P[i][0], P[i][1]);
    }
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(src, 0, 0);
    ctx.restore();
  },
  blob(P, c) {
    ctx.save();
    ctx.fillStyle = c;
    ctx.beginPath();
    for (let i = 0; i < P.length; i++) {
      if (i === 0) ctx.moveTo(P[i][0], P[i][1]);
      else ctx.lineTo(P[i][0], P[i][1]);
    }
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = PAL.black;
    ctx.stroke();
    ctx.restore();
  },
  hero(x, y, r) {
    drawCircle(ctx, x, y, r, PAL.beeYellow, PAL.black, 4);
  },
  post() {},
  ones: true
};
'''

with open('skills/animate/styles/explainer_2d/kit.js', 'w', encoding='utf-8') as f:
    f.write(kit_code)

with open('styles/explainer_2d/kit.js', 'w', encoding='utf-8') as f:
    f.write(kit_code)

print('Wrote kit.js to both skills and styles directory!')
