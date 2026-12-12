// =====================================================================
//  skills/animate/styles/explainer_2d/kit.js — Flat Vector Explainer 2D
//  Premium 2D puppet short animation style matched directly to reference:
//  - Dr. Lucy King (yellow pith helmet, round spectacles, teal tunic)
//  - Kenyan Farmer (purple beanie / orange tunic OR straw hat / red tunic)
//  - African Elephant (moonlight blue-lavender / daylight gray, 3 white toenails,
//    pink inner ear, segmented trunk holding sweetcorn, running, frontal)
//  - Dense perspective maize field with long arching leaves and yellow cobs
//  - Stratified orange mesas, African thatched mud huts, umbrella acacia trees
//  - Kenyan top-bar beehive boxes suspended from posts with catenary wire
//  - Angled perspective fence with swinging hives & elephant shadow
//  - Free-standing wooden chalkboard easel with authentic chalk handwriting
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
  farmerStungNose: '#ff3333',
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
  skySunsetTop: '#897999',
  skySunsetMid: '#f39f86',
  skySunsetBot: '#f9d976',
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
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && strokeW > 0) { ctx.lineWidth = strokeW; ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.stroke(); }
  ctx.restore();
}

// --- Environment Drawing Functions ---

function drawSavannahSky(ctx, w, h, mode = 'day') {
  ctx.save();
  const grad = ctx.createLinearGradient(0, 0, 0, h * 0.7);
  if (mode === 'night') {
    grad.addColorStop(0, PAL.skyNightTop);
    grad.addColorStop(1, PAL.skyNightBot);
  } else if (mode === 'sunset') {
    grad.addColorStop(0, PAL.skySunsetTop);
    grad.addColorStop(0.5, PAL.skySunsetMid);
    grad.addColorStop(1, PAL.skySunsetBot);
  } else {
    grad.addColorStop(0, PAL.skyDayTop);
    grad.addColorStop(1, PAL.skyDayBot);
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  if (mode === 'night') {
    // Big glowing full moon on upper left (exact match to frame_011)
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.beginPath();
    ctx.arc(160, 240, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PAL.white;
    ctx.beginPath();
    ctx.arc(160, 240, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawPuffyClouds(ctx, x, y, scale = 1.0, color = '#ffffff') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(-55, 0, 36, 0, Math.PI * 2);
  ctx.arc(-15, -25, 48, 0, Math.PI * 2);
  ctx.arc(38, -15, 42, 0, Math.PI * 2);
  ctx.arc(75, 5, 30, 0, Math.PI * 2);
  ctx.roundRect(-80, -10, 180, 42, 20);
  ctx.fill();
  ctx.restore();
}

function drawAfricanMesa(ctx, x, y, w, h, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);
  const isNight = mode === 'night';
  const cTop = isNight ? '#162238' : PAL.mesaTop;
  const cMid = isNight ? '#101a2c' : PAL.mesaMid;
  const cBot = isNight ? '#0a101c' : PAL.mesaBot;
  const s1 = isNight ? '#1a2842' : PAL.mesaStrata1;
  const s2 = isNight ? '#0e1624' : PAL.mesaStrata2;

  ctx.beginPath();
  ctx.moveTo(-w / 2, h / 2);
  ctx.lineTo(-w * 0.38, -h / 2);
  ctx.lineTo(w * 0.38, -h / 2);
  ctx.lineTo(w / 2, h / 2);
  ctx.closePath();
  const grad = ctx.createLinearGradient(0, -h / 2, 0, h / 2);
  grad.addColorStop(0, cTop);
  grad.addColorStop(0.5, cMid);
  grad.addColorStop(1, cBot);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.fillStyle = s1;
  ctx.fillRect(-w / 2, -h * 0.2, w, h * 0.12);
  ctx.fillStyle = s2;
  ctx.fillRect(-w / 2, h * 0.1, w, h * 0.14);
  ctx.restore();

  ctx.lineWidth = 4;
  ctx.strokeStyle = isNight ? '#060a12' : PAL.black;
  ctx.stroke();
  ctx.restore();
}

function drawMudHut(ctx, x, y, scale = 1.0, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const isNight = mode === 'night';

  ctx.fillStyle = isNight ? '#101626' : PAL.hutWall;
  ctx.fillRect(-65, -50, 130, 95);
  ctx.lineWidth = 5;
  ctx.strokeStyle = isNight ? '#050a12' : PAL.black;
  ctx.strokeRect(-65, -50, 130, 95);

  ctx.fillStyle = isNight ? '#080d18' : PAL.hutDoor;
  ctx.beginPath();
  ctx.roundRect(-20, -5, 40, 50, [18, 18, 0, 0]);
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.fillStyle = isNight ? '#18243c' : PAL.hutRoof;
  ctx.beginPath();
  ctx.moveTo(-92, -45);
  ctx.lineTo(0, -145);
  ctx.lineTo(92, -45);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = isNight ? '#050a12' : PAL.black;
  ctx.stroke();

  ctx.lineWidth = 3;
  for (let s = -70; s <= 70; s += 24) {
    ctx.beginPath();
    ctx.moveTo(0, -140);
    ctx.lineTo(s, -45);
    ctx.stroke();
  }
  ctx.restore();
}

function drawAcaciaTree(ctx, x, y, scale = 1.0, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const isNight = mode === 'night';

  ctx.fillStyle = isNight ? '#0c121e' : PAL.acaciaTrunk;
  ctx.lineWidth = 5;
  ctx.strokeStyle = isNight ? '#05080f' : PAL.black;
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.lineTo(-12, -120);
  ctx.lineTo(-45, -190);
  ctx.lineTo(-30, -195);
  ctx.lineTo(-4, -135);
  ctx.lineTo(10, -135);
  ctx.lineTo(40, -185);
  ctx.lineTo(54, -180);
  ctx.lineTo(18, -120);
  ctx.lineTo(18, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  function drawCanopy(cx, cy, rx, ry) {
    ctx.save();
    ctx.fillStyle = isNight ? '#0f1726' : PAL.acaciaLeaf;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = isNight ? '#05080f' : PAL.black;
    ctx.stroke();
    if (!isNight) {
      ctx.fillStyle = PAL.acaciaLeafLight;
      ctx.beginPath();
      ctx.ellipse(cx, cy - ry * 0.35, rx * 0.75, ry * 0.45, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  drawCanopy(-45, -200, 75, 26);
  drawCanopy(45, -190, 85, 28);
  drawCanopy(5, -225, 120, 34);
  ctx.restore();
}

function drawSavannahGround(ctx, w, h, horizonY = 780, mode = 'day') {
  ctx.save();
  const isNight = mode === 'night';
  const isSunset = mode === 'sunset';
  let cTop = isNight ? PAL.groundNight : (isSunset ? PAL.groundSunset : PAL.groundDay);
  let cBot = isNight ? PAL.groundNightDark : (isSunset ? '#944426' : PAL.groundDayDark);

  const grad = ctx.createLinearGradient(0, horizonY, 0, h);
  grad.addColorStop(0, cTop);
  grad.addColorStop(1, cBot);
  ctx.fillStyle = grad;
  ctx.fillRect(0, horizonY, w, h - horizonY);

  ctx.lineWidth = 4;
  ctx.strokeStyle = isNight ? '#080d18' : PAL.black;
  ctx.beginPath();
  ctx.moveTo(0, horizonY);
  ctx.lineTo(w, horizonY);
  ctx.stroke();

  // Draw authentic 3D shaded pebbles across the ground (matching frame_001, frame_002)
  drawPebbles(ctx, horizonY, mode);
  ctx.restore();
}

function drawPebbles(ctx, horizonY, mode = 'day') {
  const isNight = mode === 'night';
  const pebbles = [
    { x: 120, y: horizonY + 80, rx: 14, ry: 7 },
    { x: 260, y: horizonY + 220, rx: 20, ry: 10 },
    { x: 420, y: horizonY + 110, rx: 16, ry: 8 },
    { x: 580, y: horizonY + 340, rx: 26, ry: 13 },
    { x: 740, y: horizonY + 180, rx: 18, ry: 9 },
    { x: 890, y: horizonY + 95, rx: 15, ry: 7 },
    { x: 180, y: horizonY + 450, rx: 28, ry: 14 },
    { x: 380, y: horizonY + 520, rx: 24, ry: 12 },
    { x: 820, y: horizonY + 480, rx: 30, ry: 15 },
    { x: 960, y: horizonY + 310, rx: 20, ry: 10 }
  ];

  for (const p of pebbles) {
    ctx.save();
    // Dark cast shadow underneath
    ctx.fillStyle = isNight ? 'rgba(0, 0, 0, 0.45)' : PAL.pebbleShadow;
    ctx.beginPath();
    ctx.ellipse(p.x + p.rx * 0.35, p.y + p.ry * 0.45, p.rx * 1.1, p.ry * 0.9, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Pebble body
    ctx.fillStyle = isNight ? PAL.pebbleNight : PAL.pebbleDay;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = isNight ? '#090e1c' : PAL.black;
    ctx.stroke();

    // Top highlight crescent
    ctx.fillStyle = PAL.pebbleHighlight;
    ctx.beginPath();
    ctx.ellipse(p.x - p.rx * 0.25, p.y - p.ry * 0.25, p.rx * 0.45, p.ry * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// --- Maize Stalk & Multi-Row Perspective Field ---

function drawMaizeStalk(ctx, x, y, scale = 1.0, withCorn = true, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const isNight = mode === 'night';

  const colStem = isNight ? '#162832' : PAL.cornLeaf;
  const colLeaf = isNight ? '#1a333f' : PAL.cornLeafLight;
  const colCob = isNight ? '#9e8c3a' : PAL.cornCob;
  const colHusk = isNight ? '#25443b' : PAL.cornHusk;

  ctx.lineWidth = 4.5;
  ctx.strokeStyle = colStem;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -180);
  ctx.stroke();

  function drawArchLeaf(side, ly, span, bend) {
    ctx.save();
    ctx.lineWidth = 4;
    ctx.strokeStyle = colLeaf;
    ctx.fillStyle = colLeaf;
    ctx.beginPath();
    ctx.moveTo(0, ly);
    ctx.quadraticCurveTo(side * span * 0.6, ly - bend * 1.3, side * span, ly - bend * 0.4);
    ctx.quadraticCurveTo(side * span * 0.5, ly - bend * 0.1, 0, ly + 15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  drawArchLeaf(1, -40, 55, 30);
  drawArchLeaf(-1, -70, 58, 32);
  drawArchLeaf(1, -100, 60, 35);
  drawArchLeaf(-1, -130, 52, 28);
  drawArchLeaf(1, -155, 38, 22);

  if (withCorn) {
    ctx.save();
    ctx.translate(14, -85);
    ctx.rotate(0.35);
    drawPill(ctx, 0, 0, 16, 36, 8, colCob, PAL.black, 2.5);
    ctx.strokeStyle = colHusk;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, 26); ctx.lineTo(-10, -4);
    ctx.moveTo(6, 26); ctx.lineTo(10, -4);
    ctx.stroke();
    ctx.restore();
  }

  // Golden tassel silk on top
  ctx.strokeStyle = colCob;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -180); ctx.lineTo(-12, -205);
  ctx.moveTo(0, -180); ctx.lineTo(0, -212);
  ctx.moveTo(0, -180); ctx.lineTo(12, -205);
  ctx.stroke();
  ctx.restore();
}

function drawMaizeField(ctx, startY = 720, mode = 'day') {
  ctx.save();
  for (let row = 0; row < 3; row++) {
    const scale = 0.55 + row * 0.22;
    const yPos = startY + row * 45;
    const count = 16 + row * 2;
    for (let c = 0; c < count; c++) {
      const xPos = -40 + c * 75 - (row % 2) * 28;
      drawMaizeStalk(ctx, xPos, yPos, scale, true, mode);
    }
  }
  ctx.restore();
}

// --- Wooden Fence Posts & Kenyan Top-Bar Beehive Box ---

function drawWoodenPost(ctx, x, y, w = 48, h = 480, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);
  const isNight = mode === 'night';
  const cBody = isNight ? '#222d42' : PAL.woodPost;
  const cShade = isNight ? '#161e2e' : PAL.woodPostShade;

  // Cast shadow
  ctx.fillStyle = isNight ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, 0, w * 1.2, 14, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Front post rectangle
  ctx.fillStyle = cBody;
  ctx.fillRect(-w / 2, -h, w, h);
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = isNight ? '#090e1a' : PAL.black;
  ctx.strokeRect(-w / 2, -h, w, h);

  // 1-step cel shadow on right face
  ctx.fillStyle = cShade;
  ctx.fillRect(w * 0.1, -h, w * 0.4, h);

  // Beveled top
  ctx.fillStyle = isNight ? '#2e3c54' : '#c2884e';
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h);
  ctx.lineTo(0, -h - 14);
  ctx.lineTo(w / 2, -h);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.stroke();

  // Wood grain notches
  ctx.strokeStyle = cShade;
  ctx.lineWidth = 2.5;
  for (let ny = -h + 60; ny < -40; ny += 85) {
    ctx.beginPath();
    ctx.moveTo(-w * 0.35, ny);
    ctx.lineTo(w * 0.15, ny + 12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBeehive(ctx, x, y, scale = 1.0, swingAngle = 0, mode = 'day') {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(swingAngle);
  ctx.scale(scale, scale);
  const isNight = mode === 'night';

  const colBox = isNight ? '#222f47' : PAL.woodHive;
  const colRoof = isNight ? '#2c3c5a' : PAL.woodHiveRoof;
  const colSlit = isNight ? '#0b111a' : PAL.black;

  // Two vertical hanger rods going UP to horizontal catenary wire
  ctx.lineWidth = 4;
  ctx.strokeStyle = isNight ? '#44567a' : PAL.wireColor;
  ctx.beginPath();
  ctx.moveTo(-60, -18); ctx.lineTo(-60, -75);
  ctx.moveTo(60, -18);  ctx.lineTo(60, -75);
  ctx.stroke();

  // Trapezoidal wooden hive box (narrower at bottom, Kenyan top-bar shape)
  ctx.fillStyle = colBox;
  ctx.beginPath();
  ctx.moveTo(-85, -10);
  ctx.lineTo(85, -10);
  ctx.lineTo(65, 80);
  ctx.lineTo(-65, 80);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = isNight ? '#090e1a' : PAL.black;
  ctx.stroke();

  // Planks horizontal lines
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = isNight ? '#161e2e' : '#a6723e';
  ctx.beginPath();
  ctx.moveTo(-78, 20); ctx.lineTo(78, 20);
  ctx.moveTo(-72, 50); ctx.lineTo(72, 50);
  ctx.stroke();

  // Entrance slit for bees at bottom center/right
  ctx.fillStyle = colSlit;
  ctx.beginPath();
  ctx.roundRect(-22, 60, 48, 8, 3);
  ctx.fill();

  // Overhanging top roof / lid
  ctx.fillStyle = colRoof;
  ctx.beginPath();
  ctx.roundRect(-102, -14, 204, 18, 5);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = isNight ? '#090e1a' : PAL.black;
  ctx.stroke();
  ctx.restore();
}

// --- Character Rig: Dr. Lucy King ---

function drawScientist(ctx, x, y, scale = 1.0, opts = {}) {
  const mood = opts.mood ?? 'talk';
  const armPose = opts.armPose ?? 'point';
  const bob = opts.bob ?? 0;

  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);

  // Cast shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 42, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  // Stick legs
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, -110); ctx.lineTo(-18, -6);
  ctx.moveTo(16, -110);  ctx.lineTo(18, -6);
  ctx.stroke();
  drawPill(ctx, -24, -4, 22, 11, 5, PAL.black, null, 0);
  drawPill(ctx, 24, -4, 22, 11, 5, PAL.black, null, 0);

  // Teal-Green Tunic Body
  ctx.fillStyle = PAL.lucyTunic;
  ctx.beginPath();
  ctx.roundRect(-42, -220, 84, 125, 38);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // 1-step cel shadow on right side
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-42, -220, 84, 125, 38);
  ctx.clip();
  ctx.fillStyle = PAL.lucyTunicShade;
  ctx.fillRect(16, -220, 26, 125);

  // Seam & pocket
  ctx.strokeStyle = PAL.black;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, -220); ctx.lineTo(0, -145);
  ctx.stroke();
  drawCircle(ctx, 0, -195, 2.5, PAL.black, null, 0);
  drawCircle(ctx, 0, -170, 2.5, PAL.black, null, 0);
  ctx.strokeRect(10, -190, 18, 18);
  ctx.restore();

  // Leather belt & buckle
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
    ctx.moveTo(-36, -195); ctx.lineTo(35, -165); ctx.lineTo(85, -155);
    ctx.moveTo(-36, -180); ctx.lineTo(35, -145); ctx.lineTo(82, -132);
    ctx.stroke();
    drawCircle(ctx, 88, -155, 7, PAL.white, PAL.black, 3);
    drawCircle(ctx, 85, -132, 7, PAL.white, PAL.black, 3);
  } else {
    ctx.beginPath();
    ctx.moveTo(-36, -190); ctx.lineTo(-46, -130);
    ctx.moveTo(36, -190);  ctx.lineTo(46, -130);
    ctx.stroke();
    drawCircle(ctx, -46, -126, 7, PAL.white, PAL.black, 3);
    drawCircle(ctx, 46, -126, 7, PAL.white, PAL.black, 3);
  }

  // Hair lobes
  ctx.fillStyle = PAL.lucyHair;
  ctx.beginPath();
  ctx.ellipse(-52, -245, 24, 38, -0.2, 0, Math.PI * 2);
  ctx.ellipse(52, -245, 24, 38, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // Head
  drawCircle(ctx, 0, -260, 56, PAL.white, PAL.black, 5);

  // Pink blush
  ctx.fillStyle = 'rgba(241, 148, 138, 0.4)';
  ctx.beginPath();
  ctx.ellipse(-32, -242, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(32, -242, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Round wireframe spectacles with glint
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = PAL.black;
  ctx.beginPath();
  ctx.arc(-22, -256, 17, 0, Math.PI * 2);
  ctx.arc(22, -256, 17, 0, Math.PI * 2);
  ctx.moveTo(-5, -256); ctx.lineTo(5, -256);
  ctx.moveTo(39, -256); ctx.lineTo(54, -258);
  ctx.stroke();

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
    ctx.moveTo(12, -276);  ctx.quadraticCurveTo(22, -282, 32, -276);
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
  } else {
    ctx.arc(0, -234, 10, 0.2, Math.PI - 0.2);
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

// --- Character Rig: Kenyan Farmer ---

function drawFarmer(ctx, x, y, scale = 1.0, opts = {}) {
  const variant = opts.variant ?? 'orange'; // 'orange', 'red', 'beanie'
  const mood = opts.mood ?? 'laugh'; // 'laugh', 'skeptical', 'stung'
  const bob = opts.bob ?? 0;
  const holdHoe = opts.holdHoe ?? false;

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
  ctx.moveTo(15, -100);  ctx.lineTo(16, -6);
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

  // Arms
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = PAL.black;
  ctx.lineCap = 'round';
  if (mood === 'stung') {
    // Flailing up in panic
    ctx.beginPath();
    ctx.moveTo(-34, -180); ctx.lineTo(-58, -235); ctx.lineTo(-70, -250);
    ctx.moveTo(34, -180);  ctx.lineTo(58, -235);  ctx.lineTo(70, -250);
    ctx.stroke();
    drawCircle(ctx, -72, -254, 7, PAL.white, PAL.black, 3);
    drawCircle(ctx, 72, -254, 7, PAL.white, PAL.black, 3);
  } else if (holdHoe) {
    // Arm resting over shoulder holding wooden hoe handle
    ctx.beginPath();
    ctx.moveTo(-34, -175); ctx.lineTo(-44, -130);
    ctx.moveTo(34, -175);  ctx.lineTo(24, -200); ctx.lineTo(15, -230);
    ctx.stroke();
    drawCircle(ctx, -44, -128, 7, PAL.white, PAL.black, 3);
    drawCircle(ctx, 15, -230, 7, PAL.white, PAL.black, 3);
    // Hoe handle & steel head
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#6e4726';
    ctx.beginPath();
    ctx.moveTo(-15, -160); ctx.lineTo(45, -270);
    ctx.stroke();
    ctx.fillStyle = '#7f8c8d';
    ctx.fillRect(40, -282, 28, 14);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = PAL.black;
    ctx.strokeRect(40, -282, 28, 14);
  } else if (mood === 'skeptical') {
    // Arms crossed across chest
    ctx.beginPath();
    ctx.moveTo(-34, -175); ctx.lineTo(10, -155);
    ctx.moveTo(34, -175);  ctx.lineTo(-10, -155);
    ctx.stroke();
    drawCircle(ctx, 12, -155, 6, PAL.white, PAL.black, 3);
    drawCircle(ctx, -12, -155, 6, PAL.white, PAL.black, 3);
  } else {
    ctx.beginPath();
    ctx.moveTo(-34, -175); ctx.lineTo(-44, -130);
    ctx.moveTo(34, -175);  ctx.lineTo(44, -130);
    ctx.stroke();
    drawCircle(ctx, -44, -128, 7, PAL.white, PAL.black, 3);
    drawCircle(ctx, 44, -128, 7, PAL.white, PAL.black, 3);
  }

  // Head
  drawCircle(ctx, 0, -240, 52, PAL.white, PAL.black, 5);

  ctx.fillStyle = 'rgba(241, 148, 138, 0.45)';
  ctx.beginPath();
  ctx.ellipse(-28, -225, 10, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(28, -225, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  if (mood === 'stung') {
    // Giant swollen red nose & shocked expression (exact match to frame_031)
    drawCircle(ctx, -20, -242, 11, PAL.white, PAL.black, 3.5);
    drawCircle(ctx, 20, -242, 11, PAL.white, PAL.black, 3.5);
    drawCircle(ctx, -20, -242, 4, PAL.black, null, 0);
    drawCircle(ctx, 20, -242, 4, PAL.black, null, 0);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = PAL.black;
    ctx.beginPath();
    ctx.moveTo(-30, -260); ctx.lineTo(-12, -265);
    ctx.moveTo(30, -260);  ctx.lineTo(12, -265);
    ctx.stroke();
    drawCircle(ctx, 0, -230, 16, PAL.farmerStungNose, PAL.black, 3.5);
    ctx.fillStyle = PAL.black;
    ctx.beginPath();
    ctx.ellipse(0, -208, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (mood === 'skeptical') {
    // Half-lidded side-eye
    ctx.fillStyle = PAL.black;
    ctx.beginPath();
    ctx.arc(-18, -242, 5, 0, Math.PI);
    ctx.arc(18, -242, 5, 0, Math.PI);
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = PAL.black;
    ctx.beginPath();
    ctx.moveTo(-28, -252); ctx.lineTo(-10, -250);
    ctx.moveTo(10, -250);  ctx.lineTo(28, -252);
    ctx.moveTo(-8, -220);  ctx.lineTo(8, -220);
    ctx.stroke();
  } else {
    // Joyous / smiling
    ctx.lineWidth = 4;
    ctx.strokeStyle = PAL.black;
    ctx.beginPath();
    ctx.arc(-20, -242, 9, Math.PI * 1.1, Math.PI * 1.9);
    ctx.arc(20, -242, 9, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-30, -258); ctx.quadraticCurveTo(-20, -266, -10, -258);
    ctx.moveTo(10, -258);  ctx.quadraticCurveTo(20, -266, 30, -258);
    ctx.stroke();
    ctx.save();
    ctx.translate(0, -220);
    ctx.fillStyle = '#b03a2e';
    ctx.beginPath();
    ctx.arc(0, 0, 16, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  }

  // Hat
  if (variant === 'red' || mood === 'stung' || opts.strawHat) {
    // Yellow straw hat with blue band
    ctx.save();
    ctx.translate(0, -280);
    ctx.fillStyle = PAL.farmerStrawHat;
    ctx.beginPath();
    ctx.arc(0, 0, 48, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = PAL.black;
    ctx.stroke();
    ctx.fillStyle = PAL.farmerHatBand;
    ctx.fillRect(-45, -12, 90, 12);
    ctx.strokeRect(-45, -12, 90, 12);
    ctx.fillStyle = PAL.farmerStrawHat;
    ctx.beginPath();
    ctx.ellipse(0, 0, 78, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = PAL.black;
    ctx.stroke();
    ctx.restore();
  } else {
    // Purple Beanie (Variant A)
    ctx.save();
    ctx.translate(0, -270);
    ctx.fillStyle = PAL.farmerBeanie;
    ctx.beginPath();
    ctx.arc(0, 0, 52, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = PAL.black;
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#4a235a';
    ctx.beginPath();
    ctx.moveTo(-48, -14); ctx.lineTo(48, -14);
    ctx.moveTo(-42, -28); ctx.lineTo(42, -28);
    ctx.stroke();
    drawCircle(ctx, 48, -12, 10, PAL.farmerBeanie, PAL.black, 3.5);
    ctx.restore();
  }

  ctx.restore();
}

// --- African Elephant Rig ---

function drawElephant(ctx, x, y, scale = 1.0, opts = {}) {
  const mode = opts.mode ?? 'day';
  const walking = opts.walking ?? false;
  const running = opts.running ?? false;
  const facing = opts.facing ?? 'right'; // 'right' or 'left'
  const t = opts.t ?? 0;
  const eyeState = opts.eyeState ?? 'happy';
  const holdCorn = opts.holdCorn ?? false;

  ctx.save();
  ctx.translate(x, y);
  if (facing === 'left') ctx.scale(-scale, scale);
  else ctx.scale(scale, scale);

  const colSkin = mode === 'night' ? PAL.elephantNight : PAL.elephantDay;
  const colShade = mode === 'night' ? PAL.elephantNightShade : PAL.elephantDayShade;

  // Cast shadow
  ctx.fillStyle = mode === 'night' ? 'rgba(0, 0, 0, 0.45)' : 'rgba(0, 0, 0, 0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 160, 36, 0, 0, Math.PI * 2);
  ctx.fill();

  const walkSpeed = running ? 14 : (walking ? 6 : 0);
  const strideAmp = running ? 0.36 : (walking ? 0.18 : 0);
  const walkPhase = t * walkSpeed;
  const angL1 = Math.sin(walkPhase) * strideAmp;
  const angL2 = Math.sin(walkPhase + Math.PI) * strideAmp;
  const angL3 = Math.sin(walkPhase + Math.PI * 0.5) * strideAmp;
  const angL4 = Math.sin(walkPhase + Math.PI * 1.5) * strideAmp;

  function drawLeg(lx, ly, rot, isBack) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(rot);

    ctx.fillStyle = isBack ? colShade : colSkin;
    ctx.beginPath();
    ctx.moveTo(-28, 0); ctx.lineTo(28, 0); ctx.lineTo(22, 160); ctx.lineTo(-22, 160);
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

    // 3 white toenails (exact match to reference frames)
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

  // Tail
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
  ctx.moveTo(-170, -85); ctx.lineTo(-182, -65); ctx.lineTo(-160, -70);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Torso
  ctx.fillStyle = colSkin;
  ctx.beginPath();
  ctx.moveTo(-150, -170);
  ctx.quadraticCurveTo(-140, -260, 0, -260);
  ctx.quadraticCurveTo(120, -250, 130, -160);
  ctx.quadraticCurveTo(120, -110, 0, -110);
  ctx.quadraticCurveTo(-140, -110, -150, -170);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // 1-step underbelly cel shadow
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

  // Head
  ctx.save();
  ctx.translate(130, -210);

  drawCircle(ctx, 0, 0, 52, colSkin, PAL.black, 5.5);

  // White Tusk
  ctx.fillStyle = PAL.elephantTusk;
  ctx.beginPath();
  ctx.moveTo(35, 20); ctx.lineTo(85, 26); ctx.lineTo(38, 38);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // Trunk
  ctx.save();
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = PAL.black;
  ctx.fillStyle = colSkin;

  if (holdCorn) {
    // Segmented trunk curled inward holding sweetcorn cob (frame_011)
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
    ctx.moveTo(10, 20);  ctx.lineTo(16, -10);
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

  // Eye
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

  // Ear with pink inner border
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

// --- Frontal African Elephant Rig ---

function drawElephantFrontal(ctx, x, y, scale = 1.0, opts = {}) {
  const mode = opts.mode ?? 'night';
  const shake = opts.shake ?? false;
  const eyeMood = opts.eyeMood ?? 'sad'; // 'sad' (with spears) or 'stung' (pain > <)
  const t = opts.t ?? 0;

  const colSkin = mode === 'night' ? PAL.elephantNight : PAL.elephantDay;
  const colShade = mode === 'night' ? PAL.elephantNightShade : PAL.elephantDayShade;

  ctx.save();
  const shakeX = shake ? Math.sin(t * 32) * 8 : 0;
  const shakeY = shake ? Math.cos(t * 32) * 6 : 0;
  ctx.translate(x + shakeX, y + shakeY);
  ctx.scale(scale, scale);

  // Two columnar front legs with 3 white toenails
  function drawFrontLeg(lx) {
    ctx.fillStyle = colSkin;
    ctx.fillRect(lx - 32, 60, 64, 180);
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = PAL.black;
    ctx.strokeRect(lx - 32, 60, 64, 180);
    for (let tn = -1; tn <= 1; tn++) {
      ctx.fillStyle = PAL.elephantToenail;
      ctx.beginPath();
      ctx.arc(lx + tn * 15, 240, 6.5, Math.PI, 0);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = PAL.black;
      ctx.stroke();
    }
  }

  drawFrontLeg(-75);
  drawFrontLeg(75);

  // Massive circular head
  drawCircle(ctx, 0, 0, 95, colSkin, PAL.black, 6);

  // Large flapping ears with pink inner borders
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

  // White Tusks curving outward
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

  // Segmented Trunk swinging
  ctx.fillStyle = colSkin;
  ctx.beginPath();
  ctx.moveTo(-28, 20);
  const trunkSwing = Math.sin(t * 12) * 20;
  ctx.quadraticCurveTo(-35 + trunkSwing, 90, 0 + trunkSwing * 1.5, 160);
  ctx.quadraticCurveTo(35 + trunkSwing, 90, 28, 20);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // Eyes
  if (eyeMood === 'stung') {
    // Squeezed pain eyes > <
    ctx.lineWidth = 6;
    ctx.strokeStyle = PAL.black;
    ctx.beginPath();
    ctx.moveTo(-52, -25); ctx.lineTo(-34, -12); ctx.lineTo(-52, 2);
    ctx.moveTo(52, -25);  ctx.lineTo(34, -12);  ctx.lineTo(52, 2);
    ctx.stroke();
  } else {
    // Sad / tired eyes with drooping eyelids (frame_014, frame_016)
    drawCircle(ctx, -38, -12, 14, PAL.white, PAL.black, 3.5);
    drawCircle(ctx, 38, -12, 14, PAL.white, PAL.black, 3.5);
    drawCircle(ctx, -38, -10, 5, PAL.black, null, 0);
    drawCircle(ctx, 38, -10, 5, PAL.black, null, 0);
    ctx.lineWidth = 4;
    ctx.strokeStyle = PAL.black;
    ctx.beginPath();
    ctx.moveTo(-55, -28); ctx.lineTo(-24, -20);
    ctx.moveTo(55, -28);  ctx.lineTo(24, -20);
    ctx.stroke();

    // Sweat drop dripping down head (frame_016)
    ctx.fillStyle = '#64b5f6';
    ctx.beginPath();
    ctx.arc(65, -45, 8, 0, Math.PI);
    ctx.lineTo(65, -60);
    ctx.closePath();
    ctx.fill();
  }

  ctx.restore();
}

// --- Angled Perspective Fence (frame_037, frame_039) ---

function drawAngledFence(ctx, t, mode = 'night') {
  ctx.save();
  const isNight = mode === 'night';
  const posts = [
    { x: 180, y: 880, scale: 0.65 },
    { x: 360, y: 980, scale: 0.88 },
    { x: 580, y: 1100, scale: 1.15 },
    { x: 860, y: 1250, scale: 1.55 }
  ];

  // Draw wire running through all 4 posts
  ctx.strokeStyle = isNight ? '#44567a' : PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(posts[0].x, posts[0].y - 280 * posts[0].scale);
  for (let i = 1; i < posts.length; i++) {
    const prev = posts[i - 1];
    const curr = posts[i];
    const mx = (prev.x + curr.x) / 2;
    const my = (prev.y - 280 * prev.scale + curr.y - 280 * curr.scale) / 2 + 25 * curr.scale;
    ctx.quadraticCurveTo(mx, my, curr.x, curr.y - 280 * curr.scale);
  }
  ctx.stroke();

  // Draw posts and suspended swinging hives
  for (let i = 0; i < posts.length; i++) {
    const p = posts[i];
    drawWoodenPost(ctx, p.x, p.y, 44 * p.scale, 480 * p.scale, mode);
    if (i < posts.length - 1) {
      const next = posts[i + 1];
      const hx = (p.x + next.x) / 2;
      const hy = (p.y + next.y) / 2 - 160 * next.scale;
      const swing = Math.sin(t * 8 + i) * 0.18;
      drawBeehive(ctx, hx, hy, next.scale * 0.9, swing, mode);
    }
  }

  // Giant elephant shadow falling across dirt towards the wire (frame_039)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.moveTo(0, 1920);
  ctx.lineTo(480, 1500);
  ctx.lineTo(820, 1680);
  ctx.lineTo(1080, 1920);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// --- Chalkboard Easel (frame_054) ---

function drawChalkboardEasel(ctx, x, y, w = 620, h = 420) {
  ctx.save();
  ctx.translate(x, y);

  // Two sturdy wooden support legs extending down to ground
  ctx.fillStyle = PAL.chalkboardFrame;
  ctx.fillRect(-w * 0.38, h * 0.45, 34, 180);
  ctx.fillRect(w * 0.38 - 34, h * 0.45, 34, 180);
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  ctx.strokeRect(-w * 0.38, h * 0.45, 34, 180);
  ctx.strokeRect(w * 0.38 - 34, h * 0.45, 34, 180);

  // Board wooden outer frame
  ctx.fillStyle = PAL.chalkboardFrame;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 14);
  ctx.fill();
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // Dark green chalkboard surface
  ctx.fillStyle = PAL.chalkboardGreen;
  ctx.beginPath();
  ctx.roundRect(-w / 2 + 24, -h / 2 + 24, w - 48, h - 48, 8);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#15291e';
  ctx.stroke();

  // Authentic handwritten chalk typography (exact match to frame_054)
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // 1. "2 YEARS"
  ctx.font = '900 52px "Arial Black", "Impact", sans-serif';
  ctx.fillStyle = PAL.white;
  ctx.fillText('2 YEARS', 0, -h * 0.26);

  // 2. "GOT THROUGH"
  ctx.font = '700 36px "Arial", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillText('GOT THROUGH', 0, -h * 0.06);

  // 3. "ONLY" on left
  ctx.font = '700 34px "Arial", sans-serif';
  ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.fillText('ONLY', -85, h * 0.22);

  // 4. White chalk drawn circle with yellow chalk "1" inside
  ctx.strokeStyle = PAL.white;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(35, h * 0.22, 48, 0, Math.PI * 2);
  ctx.stroke();

  ctx.font = '900 58px "Arial Black", "Impact", sans-serif';
  ctx.fillStyle = '#f1c40f';
  ctx.fillText('1', 35, h * 0.22);

  ctx.restore();
}

// --- Directional Arrow Sign (frame_006) ---

function drawDirectionalSign(ctx, x, y, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Vertical timber post
  ctx.fillStyle = PAL.woodPost;
  ctx.fillRect(-12, -180, 24, 180);
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  ctx.strokeRect(-12, -180, 24, 180);

  // Arrow board pointing right
  ctx.fillStyle = '#c89d68';
  ctx.beginPath();
  ctx.moveTo(-75, -240);
  ctx.lineTo(25, -240);
  ctx.lineTo(85, -200);
  ctx.lineTo(25, -160);
  ctx.lineTo(-75, -160);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();
  ctx.restore();
}

// --- Single Bee Rig ---

function drawBee(ctx, x, y, scale = 1.0, rot = 0, wingSpread = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Yellow and black striped body
  ctx.fillStyle = PAL.beeYellow;
  ctx.beginPath();
  ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  ctx.fillStyle = PAL.beeBlack;
  ctx.fillRect(-4, -8, 3.5, 16);
  ctx.fillRect(4, -8, 3.5, 16);

  // Translucent white wings fluttering
  ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(-2, -12 - wingSpread * 4, 6, 11, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(4, -12 + wingSpread * 4, 6, 11, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

// --- Honey Jar Finale (frame_058 context) ---

function drawHoneyJar(ctx, x, y, scale = 1.0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Jar body
  ctx.fillStyle = '#f39c12';
  ctx.beginPath();
  ctx.roundRect(-42, -50, 84, 95, 14);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();

  // Glass highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.fillRect(-32, -42, 12, 75);

  // Honeycomb label
  ctx.fillStyle = '#fef9e7';
  ctx.beginPath();
  ctx.roundRect(-24, -20, 48, 48, 6);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();
  ctx.fillStyle = '#b7950b';
  ctx.font = '900 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('HONEY', 0, 4);

  // Golden lid with cloth tie
  ctx.fillStyle = '#b9770e';
  ctx.beginPath();
  ctx.roundRect(-48, -62, 96, 16, 4);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = PAL.black;
  ctx.stroke();
  ctx.restore();
}

// --- Bold Caption Subtitles ---

function drawExplainerCaption(ctx, text, progress = 0.5, yPos = 1380) {
  if (!text) return;
  ctx.save();
  ctx.font = '900 58px "Arial Black", "Impact", -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Dark drop shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fillText(text, 540 + 3, yPos + 4);

  // Solid black stroke
  ctx.lineWidth = 12;
  ctx.strokeStyle = '#000000';
  ctx.lineJoin = 'miter';
  ctx.miterLimit = 2;
  ctx.strokeText(text, 540, yPos);

  // Pure white fill
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, 540, yPos);
  ctx.restore();
}

// =====================================================================
// Universal Procedural Asset Construction & Spatial Interaction Helpers
// =====================================================================

function drawContactShadow(ctx, x, y, rx, ry, alpha = 0.35) {
  ctx.save();
  ctx.fillStyle = `rgba(16, 20, 28, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, Math.max(2, rx), Math.max(1, ry), 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function drawDustPuff(ctx, x, y, progress, opts = {}) {
  const u = clamp(progress, 0, 1);
  if (u <= 0 || u >= 1) return;
  const count = opts.count || 5;
  const maxR = opts.radius || 35;
  const col = opts.color || 'rgba(210, 205, 195, 0.7)';
  ctx.save();
  ctx.fillStyle = col;
  ctx.globalAlpha = (1 - u);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * TAU + (opts.seed || 0);
    const dist = u * maxR * (0.6 + 0.4 * Math.sin(i * 3.7));
    const pr = (1 - u * 0.4) * (8 + 6 * Math.cos(i * 2.1));
    const px = x + Math.cos(angle) * dist;
    const py = y + Math.sin(angle) * dist * 0.5 - u * 15;
    ctx.beginPath();
    ctx.arc(px, py, Math.max(1, pr), 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function drawBallisticArc(ctx, x0, y0, x1, y1, apexH = 300, progress = 1.0, opts = {}) {
  const u = clamp(progress, 0, 1);
  const col = opts.color || '#ef4444';
  const width = opts.width || 5;
  const steps = 40;
  const activeSteps = Math.floor(steps * u);
  if (activeSteps < 2) return;

  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  if (opts.dashed !== false) {
    ctx.setLineDash([16, 12]);
    ctx.lineDashOffset = -(typeof TT !== 'undefined' ? TT : 0) * 35;
  }
  ctx.beginPath();
  for (let i = 0; i <= activeSteps; i++) {
    const t = i / steps;
    const px = lerp(x0, x1, t);
    const py = lerp(y0, y1, t) - 4 * apexH * t * (1 - t);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();

  if (opts.label && u > 0.4) {
    const labelT = opts.labelT || 0.5;
    const lx = lerp(x0, x1, labelT);
    const ly = lerp(y0, y1, labelT) - 4 * apexH * labelT * (1 - labelT) - 30;
    ctx.save();
    ctx.font = 'bold 36px "Segoe UI", system-ui, sans-serif';
    const tw = ctx.measureText(opts.label).width;
    const pw = tw + 36, ph = 52;
    ctx.fillStyle = opts.labelBg || '#0f172a';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(lx - pw / 2, ly - ph / 2, pw, ph, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.label, lx, ly);
    ctx.restore();
  }
}

function drawMeasurementRuler(ctx, x0, y0, x1, y1, label, opts = {}) {
  const col = opts.color || '#facc15';
  ctx.save();
  ctx.strokeStyle = col;
  ctx.lineWidth = opts.width || 4;
  ctx.setLineDash([12, 8]);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.setLineDash([]);

  const angle = Math.atan2(y1 - y0, x1 - x0);
  const perp = angle + Math.PI / 2;
  const tickL = opts.tick || 16;
  [ [x0, y0], [x1, y1] ].forEach(([tx, ty]) => {
    ctx.beginPath();
    ctx.moveTo(tx - Math.cos(perp) * tickL, ty - Math.sin(perp) * tickL);
    ctx.lineTo(tx + Math.cos(perp) * tickL, ty + Math.sin(perp) * tickL);
    ctx.stroke();
  });

  if (opts.reticle) {
    const rr = opts.reticleR || 24;
    ctx.beginPath();
    ctx.arc(x1, y1, rr, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x1, y1, 4, 0, TAU);
    ctx.fillStyle = col;
    ctx.fill();
  }

  if (label) {
    const mx = (x0 + x1) / 2;
    const my = (y0 + y1) / 2 - 20;
    ctx.font = 'bold 32px "Segoe UI", system-ui, sans-serif';
    const tw = ctx.measureText(label).width;
    const pw = tw + 28, ph = 44;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = col;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(mx - pw / 2, my - ph / 2, pw, ph, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, mx, my);
  }
  ctx.restore();
}

function drawActionStamp(ctx, x, y, text, opts = {}) {
  const rot = (opts.rot || -12) * Math.PI / 180;
  const col = opts.color || '#ef4444';
  const scale = opts.scale || 1.0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.font = '900 52px "Arial Black", "Impact", sans-serif';
  const tw = ctx.measureText(text).width;
  const pw = tw + 48, ph = 76;
  ctx.strokeStyle = col;
  ctx.lineWidth = 8;
  ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
  ctx.beginPath();
  ctx.roundRect(-pw / 2, -ph / 2, pw, ph, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = col;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function drawArchivalFilmOverlay(ctx, frameCode = '1971 FOOTAGE · FRAME 04151', progress = 1.0) {
  ctx.save();
  const railW = 54;
  const holeW = 26, holeH = 34, gap = 52;
  ctx.fillStyle = '#05070a';
  ctx.fillRect(0, 0, railW, H);
  ctx.fillRect(W - railW, 0, railW, H);

  ctx.fillStyle = '#1e293b';
  for (let y = 30; y < H; y += gap) {
    ctx.beginPath();
    ctx.roundRect((railW - holeW) / 2, y, holeW, holeH, 6);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(W - railW + (railW - holeW) / 2, y, holeW, holeH, 6);
    ctx.fill();
  }

  if (frameCode) {
    const bw = 520, bh = 46;
    const bx = (W - bw) / 2, by = H - 180;
    ctx.fillStyle = '#05070a';
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 6);
    ctx.fill();
    ctx.stroke();
    ctx.font = 'bold 22px monospace, monospace';
    ctx.fillStyle = '#eab308';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(frameCode, W / 2, by + bh / 2);
  }
  ctx.restore();
}

function drawChibiHumanoid(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = opts.bob || 0;
  const suitCol = opts.suitColor || '#f0f2f5';
  const suitShade = opts.suitShade || '#cbd5e1';
  const visorCol = opts.visorColor || '#f59e0b';
  const beltCol = opts.beltColor || '#1e293b';

  drawContactShadow(ctx, 0, 95, 48, 14, 0.4);

  const legL = opts.legAngleL || 0;
  const legR = opts.legAngleR || 0;
  [ [-22, legL], [22, legR] ].forEach(([lx, la]) => {
    ctx.save();
    ctx.translate(lx, 42);
    ctx.rotate(la * DEG);
    ctx.fillStyle = suitCol;
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-14, 0, 28, 48, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.roundRect(-16, 42, 34, 16, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  ctx.save();
  ctx.translate(0, bob);
  ctx.fillStyle = suitCol;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-38, -25, 76, 72, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = suitShade;
  ctx.beginPath();
  ctx.roundRect(4, -22, 30, 66, 12);
  ctx.fill();

  ctx.fillStyle = beltCol;
  ctx.beginPath();
  ctx.roundRect(-36, 28, 72, 14, 4);
  ctx.fill();

  if (opts.chestPack !== false) {
    ctx.fillStyle = '#38bdf8';
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-22, -10, 44, 28, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(-10, 4, 4, 0, TAU); ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath(); ctx.arc(10, 4, 4, 0, TAU); ctx.fill();
  }

  const armL = opts.armAngleL || 15;
  const armR = opts.armAngleR || -25;
  ctx.save();
  ctx.translate(-36, -12);
  ctx.rotate(armL * DEG);
  ctx.fillStyle = suitCol;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-12, 0, 24, 48, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(0, 48, 12, 0, TAU);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.translate(36, -12);
  ctx.rotate(armR * DEG);
  ctx.fillStyle = suitCol;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-12, 0, 24, 48, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(0, 48, 12, 0, TAU);
  ctx.fill();
  ctx.stroke();

  if (opts.tool === 'golf_club') {
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(0, 48);
    ctx.lineTo(25, 115);
    ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(18, 110, 24, 12, 3);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.save();
  ctx.translate(0, -62 + bob * 0.5);
  ctx.fillStyle = opts.helmetColor || suitCol;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, TAU);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = visorCol;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-32, -18, 64, 40, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.ellipse(-14, -8, 16, 7, -0.4, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.restore();
  ctx.restore();
}

// =====================================================================
// Universal Asset & Background Production Engines (Zero-Gap Grounding)
// =====================================================================

// Master Base Character Engine (All humanoids share exact skeleton & proportions)
function drawHumanBase(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bob = opts.bob || Math.sin((typeof TT !== 'undefined' ? TT : 0) * 4) * 3;

  // Contact AO Shadow (Zero-gap grounding)
  drawContactShadow(ctx, 0, 95, 46, 14, 0.4);

  // Legs & Boots (Universal 2-bone morphology)
  const legL = opts.legL || 0;
  const legR = opts.legR || 0;
  const pantsColor = opts.pantsColor || '#2563eb';
  const bootColor = opts.bootColor || '#451a03';

  [ [-20, legL], [20, legR] ].forEach(([lx, la]) => {
    ctx.save();
    ctx.translate(lx, 42);
    ctx.rotate(la * (Math.PI / 180));
    // Pants
    ctx.fillStyle = pantsColor;
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(-13, 0, 26, 48, 6);
    ctx.fill(); ctx.stroke();
    // Heavy work boot
    ctx.fillStyle = bootColor;
    ctx.beginPath();
    ctx.roundRect(-15, 42, 32, 16, 6);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  });

  // Torso
  ctx.save();
  ctx.translate(0, bob);
  const shirtColor = opts.shirtColor || '#ea580c';
  ctx.fillStyle = shirtColor;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-34, -22, 68, 68, 16);
  ctx.fill(); ctx.stroke();

  // Torso costume overlay
  if (opts.drawTorsoCostume) {
    opts.drawTorsoCostume(ctx);
  }

  // Arms
  const armL = opts.armL !== undefined ? opts.armL : 12;
  const armR = opts.armR !== undefined ? opts.armR : -20;
  const gloveColor = opts.gloveColor || '#b45309';
  const sleeveColor = opts.sleeveColor || shirtColor;

  // Left Arm
  ctx.save();
  ctx.translate(-34, -10);
  ctx.rotate(armL * (Math.PI / 180));
  ctx.fillStyle = sleeveColor;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-10, 0, 20, 44, 8);
  ctx.fill(); ctx.stroke();
  // Glove / Hand
  ctx.fillStyle = gloveColor;
  ctx.beginPath(); ctx.arc(0, 44, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (opts.drawLeftProp) opts.drawLeftProp(ctx);
  ctx.restore();

  // Right Arm
  ctx.save();
  ctx.translate(34, -10);
  ctx.rotate(armR * (Math.PI / 180));
  ctx.fillStyle = sleeveColor;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-10, 0, 20, 44, 8);
  ctx.fill(); ctx.stroke();
  // Glove / Hand
  ctx.fillStyle = gloveColor;
  ctx.beginPath(); ctx.arc(0, 44, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  if (opts.drawRightProp) opts.drawRightProp(ctx);
  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(0, -58 + bob * 0.4);
  const faceColor = opts.faceColor || '#ffffff';
  ctx.fillStyle = faceColor;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Facial expression
  const mood = opts.mood || 'confident';
  if (mood === 'shock') {
    // Wide round shocked eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(-14, -2, 9, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -2, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-16, -4, 3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -4, 3, 0, Math.PI * 2); ctx.fill();
    // O mouth
    ctx.strokeStyle = '#141416'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(0, 18, 8, 0, Math.PI * 2); ctx.stroke();
  } else if (mood === 'smile' || mood === 'triumph') {
    // Happy curved arch eyes
    ctx.strokeStyle = '#141416'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(-14, -4, 8, Math.PI, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(14, -4, 8, Math.PI, 0); ctx.stroke();
    // Wide smile
    ctx.beginPath(); ctx.arc(0, 10, 12, 0, Math.PI); ctx.stroke();
  } else if (mood === 'angry' || mood === 'scowl') {
    // Angled angry brows & narrow eyes
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-22, -12); ctx.lineTo(-6, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(22, -12); ctx.lineTo(6, -4); ctx.stroke();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(-14, 0, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, 0, 5, 0, Math.PI * 2); ctx.fill();
    // Scowling grimace with clutched teeth
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.roundRect(-16, 14, 32, 12, 3); ctx.fill(); ctx.stroke();
    for (let tx = -10; tx <= 10; tx += 6) {
      ctx.beginPath(); ctx.moveTo(tx, 14); ctx.lineTo(tx, 26); ctx.stroke();
    }
  } else {
    // Confident / focused neutral
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(-14, -2, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(14, -2, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-16, -4, 2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(12, -4, 2, 0, Math.PI * 2); ctx.fill();
    // Small calm smile
    ctx.strokeStyle = '#141416'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 12, 8, 0.2, Math.PI - 0.2); ctx.stroke();
  }

  // Hat / Headgear
  if (opts.drawHat) {
    opts.drawHat(ctx);
  }

  ctx.restore(); // end head
  ctx.restore(); // end torso
  ctx.restore(); // end character
}

// Background Overscan & Boundary Bleed Helpers
function drawOverscanBackdrop(ctx, fillStyle) {
  ctx.save();
  ctx.fillStyle = fillStyle;
  ctx.fillRect(-200, -200, W + 400, H + 400);
  ctx.restore();
}

function drawOverscanGround(ctx, y, fillStyle, strokeStyle = null, hAdd = 300) {
  ctx.save();
  ctx.fillStyle = fillStyle;
  ctx.fillRect(-200, y, W + 400, H - y + hAdd);
  if (strokeStyle) {
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-200, y);
    ctx.lineTo(W + 200, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawOverscanWater(ctx, yTop, yBottom, waterColor = '#1e3a8a', waveOpts = {}) {
  ctx.save();
  // Deep solid water base extending beneath shoreline / foreground
  ctx.fillStyle = waterColor;
  ctx.fillRect(-200, yTop, W + 400, (yBottom - yTop) + 250);

  // Layered oscillating waves
  const t = typeof TT !== 'undefined' ? TT : 0;
  const numWaves = waveOpts.numWaves || 6;
  const waveHeight = waveOpts.waveHeight || 14;
  const waveColor = waveOpts.waveColor || 'rgba(255, 255, 255, 0.15)';

  for (let i = 0; i < numWaves; i++) {
    const waveY = yTop + 20 + i * 40 + Math.sin(t * 4 + i) * waveHeight;
    ctx.fillStyle = waveColor;
    ctx.beginPath();
    ctx.ellipse(CX + (i % 2 === 0 ? 80 : -80), waveY, 750, 48, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// =====================================================================
// Cinematic Lighting & Atmospheric Engine
// =====================================================================

// Volumetric God Rays (Radial or angled light shafts)
function drawGodRays(ctx, originX, originY, angle = 0.8, spread = 0.5, length = 1200, color = 'rgba(255, 255, 255, 0.08)', numRays = 5) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < numRays; i++) {
    const rayAngle = angle - spread / 2 + (i / (numRays - 1)) * spread;
    const beamSpread = 0.06 + (i % 2) * 0.03;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(originX + Math.cos(rayAngle - beamSpread) * length, originY + Math.sin(rayAngle - beamSpread) * length);
    ctx.lineTo(originX + Math.cos(rayAngle + beamSpread) * length, originY + Math.sin(rayAngle + beamSpread) * length);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Dynamic Radial Point Light (Lanterns, torches, glowing props)
function drawPointLight(ctx, x, y, radius = 200, color = '#fbbf24', alpha = 0.45) {
  ctx.save();
  const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
  const rgb = color.startsWith('#') ? [
    parseInt(color.slice(1, 3), 16),
    parseInt(color.slice(3, 5), 16),
    parseInt(color.slice(5, 7), 16)
  ] : [251, 191, 36];
  grad.addColorStop(0, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha})`);
  grad.addColorStop(0.5, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha * 0.4})`);
  grad.addColorStop(1, `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0)`);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// Cinematic Vignette (Edge darkening to focus on screen center)
function drawVignette(ctx, strength = 0.35, innerR = 700, outerR = 1200) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0); // Always in screen coordinates
  const grad = ctx.createRadialGradient(CX, CY, innerR, CX, CY, outerR);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, `rgba(0, 0, 0, ${strength})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// Atmospheric Depth Haze (Tints distant vista layers)
function drawDepthHaze(ctx, x, y, w, h, hazeColor = 'rgba(255, 255, 255, 0.15)') {
  ctx.save();
  ctx.fillStyle = hazeColor;
  ctx.fillRect(x, y, w, h);
  ctx.restore();
}

// Rim Light Glow on Character Silhouettes
function drawRimLight(ctx, x, y, r, lightAngle = -0.75, rimColor = 'rgba(255, 255, 255, 0.45)', strokeW = 4) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = rimColor;
  ctx.lineWidth = strokeW;
  ctx.beginPath();
  ctx.arc(0, 0, r, lightAngle - 0.7, lightAngle + 0.7);
  ctx.stroke();
  ctx.restore();
}

// =====================================================================
// High-Usage Universal Procedural Asset Engine
// =====================================================================

// 1. Sun (Procedural Corona Rays, Core Gradient & Specular Sheen)
function drawSun(ctx, x, y, r = 60, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  const coreCol = opts.coreColor || '#f59e0b';
  const rayCol = opts.rayColor || '#fbbf24';
  const rays = opts.rays !== false ? (opts.numRays || 8) : 0;
  const t = typeof TT !== 'undefined' ? TT : 0;
  const spin = (opts.spin !== undefined ? opts.spin : t * 0.3);

  // Outer radial atmospheric glow
  const glow = ctx.createRadialGradient(0, 0, r * 0.8, 0, 0, r * 2.2);
  glow.addColorStop(0, 'rgba(251, 191, 36, 0.45)');
  glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, r * 2.2, 0, Math.PI * 2); ctx.fill();

  // Rotating corona rays
  if (rays > 0) {
    ctx.strokeStyle = rayCol;
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    for (let i = 0; i < rays; i++) {
      const a = spin + (i / rays) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (r + 12), Math.sin(a) * (r + 12));
      ctx.lineTo(Math.cos(a) * (r + 28), Math.sin(a) * (r + 28));
      ctx.stroke();
    }
  }

  // Core circle
  ctx.fillStyle = coreCol;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Specular sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-r * 0.35, -r * 0.35, r * 0.45, r * 0.22, -0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// 2. Moon (Full, Crescent & Quarter Phases with Crater Topology)
function drawMoon(ctx, x, y, r = 50, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  const phase = opts.phase || 'full';
  const moonCol = opts.color || '#f8fafc';

  // Atmospheric lunar glow
  const glow = ctx.createRadialGradient(0, 0, r * 0.9, 0, 0, r * 2.0);
  glow.addColorStop(0, 'rgba(248, 250, 252, 0.3)');
  glow.addColorStop(1, 'rgba(248, 250, 252, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, 0, r * 2.0, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = moonCol;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;

  if (phase === 'full') {
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Craters
    ctx.fillStyle = '#e2e8f0';
    [ [-r * 0.3, -r * 0.2, r * 0.22], [r * 0.25, -r * 0.35, r * 0.16], [r * 0.1, r * 0.3, r * 0.28] ].forEach(([cx, cy, cr]) => {
      ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
    });
  } else if (phase === 'crescent') {
    ctx.beginPath();
    ctx.arc(0, 0, r, -Math.PI * 0.4, Math.PI * 0.4);
    ctx.quadraticCurveTo(r * 0.2, 0, Math.cos(-Math.PI * 0.4) * r, Math.sin(-Math.PI * 0.4) * r);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

// 3. Puffy Cloud (Overlapping Volumetric Arcs & Shaded Underside)
function drawCloud(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const col = opts.color || '#ffffff';
  const shadeCol = opts.shadeColor || '#e2e8f0';

  ctx.fillStyle = col;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-100, 20);
  ctx.arc(-70, -10, 40, Math.PI * 0.8, Math.PI * 1.8);
  ctx.arc(-15, -45, 52, Math.PI * 0.9, Math.PI * 1.9);
  ctx.arc(50, -30, 44, Math.PI * 1.1, Math.PI * 2.1);
  ctx.arc(95, 0, 32, Math.PI * 1.2, Math.PI * 0.3);
  ctx.lineTo(105, 20);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bottom shading contour
  ctx.fillStyle = shadeCol;
  ctx.beginPath();
  ctx.roundRect(-90, 8, 185, 12, 6);
  ctx.fill();

  ctx.restore();
}

// 4. Dog (Parametric Quadruped Rig, Wagging Tail, Muzzle & Collar)
function drawDog(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const furCol = opts.furColor || '#d97706';
  const earCol = opts.earColor || '#b45309';
  const collarCol = opts.collarColor || '#ef4444';
  const t = typeof TT !== 'undefined' ? TT : 0;

  drawContactShadow(ctx, 0, 0, 65, 16, 0.4);

  // Wagging tail
  const tailRot = Math.sin(t * 8) * 20 * (Math.PI / 180);
  ctx.save();
  ctx.translate(-50, -35);
  ctx.rotate(tailRot - 0.4);
  ctx.fillStyle = furCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-8, -40, 16, 45, 8); ctx.fill(); ctx.stroke();
  ctx.restore();

  // Back legs
  [ [-35, -5], [-15, -5] ].forEach(([lx, ly]) => {
    ctx.fillStyle = furCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(lx, ly - 25, 18, 30, 6); ctx.fill(); ctx.stroke();
  });

  // Torso
  ctx.fillStyle = furCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-50, -52, 90, 48, 16); ctx.fill(); ctx.stroke();

  // Front legs
  [ [15, -5], [30, -5] ].forEach(([lx, ly]) => {
    ctx.fillStyle = furCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.roundRect(lx, ly - 25, 18, 30, 6); ctx.fill(); ctx.stroke();
  });

  // Head
  ctx.save();
  ctx.translate(40, -62);
  ctx.fillStyle = furCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Snout
  ctx.beginPath(); ctx.roundRect(10, -6, 26, 22, 8); ctx.fill(); ctx.stroke();
  // Nose
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(32, 0, 6, 0, Math.PI * 2); ctx.fill();

  // Eye
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(6, -10, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(4, -12, 1.8, 0, Math.PI * 2); ctx.fill();

  // Floppy Ear
  ctx.fillStyle = earCol;
  ctx.beginPath(); ctx.roundRect(-16, -20, 18, 38, 8); ctx.fill(); ctx.stroke();

  // Collar
  ctx.fillStyle = collarCol;
  ctx.beginPath(); ctx.roundRect(-18, 20, 24, 8, 3); ctx.fill(); ctx.stroke();
  // Gold tag
  ctx.fillStyle = '#fbbf24';
  ctx.beginPath(); ctx.arc(-6, 31, 4.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.restore(); // end head
  ctx.restore();
}

// 5. Cat (Sleek Compact Posture, Curled Tail, Whiskers & Slit Eyes)
function drawCat(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const furCol = opts.furColor || '#334155';
  const earInner = '#fbcfe8';
  const t = typeof TT !== 'undefined' ? TT : 0;

  drawContactShadow(ctx, 0, 0, 48, 14, 0.4);

  // Tail curling up
  const tailSway = Math.sin(t * 3) * 12 * (Math.PI / 180);
  ctx.save();
  ctx.translate(-30, -25);
  ctx.rotate(tailSway - 0.5);
  ctx.strokeStyle = furCol; ctx.lineWidth = 14; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-25, -35, -5, -60); ctx.stroke();
  ctx.strokeStyle = '#141416'; ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Body
  ctx.fillStyle = furCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-30, -56, 60, 56, 20); ctx.fill(); ctx.stroke();

  // Paws
  [ [-20, -10], [10, -10] ].forEach(([px, py]) => {
    ctx.fillStyle = furCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(px, py, 12, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  });

  // Head
  ctx.save();
  ctx.translate(0, -74);
  ctx.fillStyle = furCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(0, 0, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // Pointy Ears
  [ [-18, -26], [8, -26] ].forEach(([ex, ey]) => {
    ctx.fillStyle = furCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(ex, ey + 14);
    ctx.lineTo(ex + 8, ey - 16);
    ctx.lineTo(ex + 18, ey + 10);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Inner pink
    ctx.fillStyle = earInner;
    ctx.beginPath();
    ctx.moveTo(ex + 3, ey + 10);
    ctx.lineTo(ex + 8, ey - 8);
    ctx.lineTo(ex + 14, ey + 8);
    ctx.closePath();
    ctx.fill();
  });

  // Almond eyes
  ctx.fillStyle = opts.eyeColor || '#22c55e';
  ctx.beginPath(); ctx.ellipse(-10, -4, 6, 8, 0.1, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, -4, 6, 8, -0.1, 0, Math.PI * 2); ctx.fill();
  // Vertical slit pupil
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.ellipse(-10, -4, 2, 7, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, -4, 2, 7, 0, 0, Math.PI * 2); ctx.fill();

  // Nose
  ctx.fillStyle = earInner;
  ctx.beginPath();
  ctx.moveTo(-3, 6); ctx.lineTo(3, 6); ctx.lineTo(0, 10); ctx.closePath(); ctx.fill();

  // Whiskers
  ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.5;
  [-1, 1].forEach(dir => {
    ctx.beginPath(); ctx.moveTo(dir * 5, 8); ctx.lineTo(dir * 32, 4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(dir * 5, 10); ctx.lineTo(dir * 30, 14); ctx.stroke();
  });

  ctx.restore(); // end head
  ctx.restore();
}

// 6. Bird (Flying Wing-Flap & Perched Claws)
function drawBird(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const col = opts.color || '#3b82f6';
  const state = opts.state || 'perched';
  const t = typeof TT !== 'undefined' ? TT : 0;

  if (state === 'flying') {
    const flap = Math.sin(t * 12) * 25;
    ctx.fillStyle = col; ctx.strokeStyle = '#141416'; ctx.lineWidth = 4;
    // Body
    ctx.beginPath(); ctx.ellipse(0, 0, 22, 12, 0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Head
    ctx.beginPath(); ctx.arc(18, -4, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Beak
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.moveTo(26, -6); ctx.lineTo(36, -2); ctx.lineTo(26, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Wings
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(-5, -6);
    ctx.quadraticCurveTo(-15, -35 + flap, 5, -45 + flap);
    ctx.quadraticCurveTo(8, -25 + flap, 10, -6);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else {
    // Perched
    drawContactShadow(ctx, 0, 0, 20, 6, 0.35);
    // Claws
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-4, -10); ctx.lineTo(-4, 0); ctx.moveTo(4, -10); ctx.lineTo(4, 0); ctx.stroke();
    // Body
    ctx.fillStyle = col; ctx.strokeStyle = '#141416'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(0, -22, 16, 22, -0.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Tail
    ctx.beginPath(); ctx.moveTo(-10, -18); ctx.lineTo(-28, -6); ctx.lineTo(-14, -28); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Head
    ctx.beginPath(); ctx.arc(8, -42, 12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Beak
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.moveTo(18, -44); ctx.lineTo(28, -40); ctx.lineTo(18, -36); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Eye
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(12, -44, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(11, -45, 1, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

// 7. House / Cottage (Parametric Walls, Pitched Roof, Chimney Smoke & Lit Windows)
function drawHouse(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const wallCol = opts.wallColor || '#f8fafc';
  const roofCol = opts.roofColor || '#dc2626';
  const doorCol = opts.doorColor || '#78350f';
  const w = opts.width || 240, h = opts.height || 160;
  const t = typeof TT !== 'undefined' ? TT : 0;

  drawContactShadow(ctx, 0, 0, w * 0.65, 22, 0.4);

  // Chimney
  ctx.fillStyle = '#991b1b'; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
  ctx.fillRect(40, -h - 70, 36, 60); ctx.strokeRect(40, -h - 70, 36, 60);
  // Animated smoke puffs
  for (let s = 0; s < 3; s++) {
    const sp = ((t * 2 + s * 0.8) % 2.5);
    const sy = -h - 70 - sp * 45;
    const sx = 58 + Math.sin(sp * 3) * 15;
    ctx.fillStyle = `rgba(226, 232, 240, ${0.7 - sp * 0.25})`;
    ctx.beginPath(); ctx.arc(sx, sy, 10 + sp * 8, 0, Math.PI * 2); ctx.fill();
  }

  // Main Wall
  ctx.fillStyle = wallCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 6;
  ctx.fillRect(-w/2, -h, w, h); ctx.strokeRect(-w/2, -h, w, h);

  // Pitch Gable Roof
  ctx.fillStyle = roofCol;
  ctx.beginPath();
  ctx.moveTo(-w/2 - 24, -h);
  ctx.lineTo(0, -h - 90);
  ctx.lineTo(w/2 + 24, -h);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Attic Round Window
  ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#141416'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, -h - 40, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -h - 58); ctx.lineTo(0, -h - 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18, -h - 40); ctx.lineTo(18, -h - 40); ctx.stroke();

  // Front Door
  ctx.fillStyle = doorCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(-25, -70, 50, 70, [6, 6, 0, 0]); ctx.fill(); ctx.stroke();
  // Doorknob
  ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(14, -35, 4, 0, Math.PI * 2); ctx.fill();

  // Ground Windows (Lit with warm glow)
  [-75, 75].forEach(wx => {
    ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
    ctx.fillRect(wx - 26, -110, 52, 55); ctx.strokeRect(wx - 26, -110, 52, 55);
    // Panes
    ctx.strokeStyle = '#141416'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(wx, -110); ctx.lineTo(wx, -55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(wx - 26, -82); ctx.lineTo(wx + 26, -82); ctx.stroke();
  });

  ctx.restore();
}

// 8. Tree (Deciduous Oak & Pine Conifer Variants with Wind Sway)
function drawTree(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const variant = opts.variant || 'oak';
  const t = typeof TT !== 'undefined' ? TT : 0;

  drawContactShadow(ctx, 0, 0, 60, 18, 0.4);

  // Trunk
  ctx.fillStyle = '#78350f'; ctx.strokeStyle = '#141416'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.quadraticCurveTo(-12, -80, -14, -140);
  ctx.lineTo(14, -140);
  ctx.quadraticCurveTo(12, -80, 18, 0);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Foliage with wind sway
  const sway = Math.sin(t * 2) * 5;
  ctx.save();
  ctx.translate(sway, -140);

  if (variant === 'pine') {
    ctx.fillStyle = '#15803d'; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
    [ [0, -100, 50, 70], [0, -50, 70, 80], [0, 0, 90, 90] ].forEach(([cx, cy, rw, rh]) => {
      ctx.beginPath();
      ctx.moveTo(cx - rw, cy);
      ctx.lineTo(cx, cy - rh);
      ctx.lineTo(cx + rw, cy);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    });
  } else {
    // Deciduous Oak
    ctx.fillStyle = '#22c55e'; ctx.strokeStyle = '#141416'; ctx.lineWidth = 6;
    const lobes = [
      [-50, -20, 52], [50, -20, 52], [0, -60, 64],
      [-35, -80, 48], [35, -80, 48], [0, -110, 42]
    ];
    lobes.forEach(([lx, ly, lr]) => {
      ctx.beginPath(); ctx.arc(lx, ly, lr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    });
    // Specular highlight
    ctx.fillStyle = '#86efac';
    ctx.beginPath(); ctx.arc(-15, -115, 22, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

// 9. Automobile / Car (Chassis, Tinted Windows with Glare, Spinning Wheels & Headlight Cone)
function drawCar(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const bodyCol = opts.color || '#ef4444';

  drawContactShadow(ctx, 0, 0, 120, 20, 0.45);

  // Wheels
  [ [-75, -5], [75, -5] ].forEach(([wx, wy]) => {
    // Rubber tire
    ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#141416'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(wx, wy, 26, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Rim
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(wx, wy, 14, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Hubcap bolt
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.arc(wx, wy, 4, 0, Math.PI * 2); ctx.fill();
  });

  // Body Chassis
  ctx.fillStyle = bodyCol; ctx.strokeStyle = '#141416'; ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-125, -52, 250, 42, 10);
  ctx.fill(); ctx.stroke();

  // Cabin
  ctx.beginPath();
  ctx.moveTo(-75, -52);
  ctx.lineTo(-45, -95);
  ctx.lineTo(45, -95);
  ctx.lineTo(75, -52);
  ctx.closePath();
  ctx.fill(); ctx.stroke();

  // Cyan tinted windows
  ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#141416'; ctx.lineWidth = 4;
  // Front window
  ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(40, -90); ctx.lineTo(66, -56); ctx.lineTo(0, -56); ctx.closePath(); ctx.fill(); ctx.stroke();
  // Rear window
  ctx.beginPath(); ctx.moveTo(-6, -90); ctx.lineTo(-40, -90); ctx.lineTo(-66, -56); ctx.lineTo(-6, -56); ctx.closePath(); ctx.fill(); ctx.stroke();

  // White window glare reflection
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(15, -85); ctx.lineTo(35, -60); ctx.stroke();

  // Headlight with beam cone
  ctx.fillStyle = '#fef08a'; ctx.strokeStyle = '#141416'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.roundRect(118, -44, 12, 18, 4); ctx.fill(); ctx.stroke();

  // Light beam cone
  ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
  ctx.beginPath();
  ctx.moveTo(130, -35);
  ctx.lineTo(260, -70);
  ctx.lineTo(260, 0);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}


// =====================================================================
//  UNIVERSAL EXPLAINER 2D EXTENSIONS:
//  Atmospheric Backdrops, Camera Choreography, Genealogical Trees,
//  Historical Vector Cartography, Antiquity Rig, & Comparative Cards
// =====================================================================

const PALETTES = {
  antiquity: {
    bgTop: '#160d20',
    bgMid: '#241432',
    bgBot: '#0d0714',
    bgGrid: 'rgba(255, 255, 255, 0.035)',
    gold: '#e4a850',
    goldGlow: 'rgba(228, 168, 80, 0.25)',
    sage: '#486952',
    sageGlow: 'rgba(72, 105, 82, 0.25)',
    azure: '#38bdf8',
    azureGlow: 'rgba(56, 189, 248, 0.25)',
    crimson: '#f43f5e',
    crimsonGlow: 'rgba(244, 63, 94, 0.25)',
    purple: '#a855f7',
    purpleGlow: 'rgba(168, 85, 247, 0.25)',
    parchment: '#dfdccd',
    sandstone: '#9e6e5c',
    ink: '#110a18'
  },
  mediterranean: {
    bgTop: '#0a1626',
    bgMid: '#12253e',
    bgBot: '#060c15',
    bgGrid: 'rgba(255, 255, 255, 0.04)',
    gold: '#d4af37',
    goldGlow: 'rgba(212, 175, 55, 0.25)',
    lapis: '#1e40af',
    tyrian: '#581c87',
    marble: '#f8fafc',
    ink: '#030712'
  },
  modern: {
    bgTop: '#0b0f19',
    bgMid: '#1e293b',
    bgBot: '#020617',
    bgGrid: 'rgba(255, 255, 255, 0.03)',
    cyan: '#06b6d4',
    emerald: '#10b981',
    amber: '#f59e0b',
    violet: '#8b5cf6',
    ink: '#020617'
  },
  savannah: PAL
};

// --- Atmospheric Canvas Background Engine ---
function drawAtmosphericBackdrop(ctx, w, h, opts = {}) {
  ctx.save();
  const pal = PALETTES[opts.theme || 'antiquity'] || PALETTES.antiquity;
  
  // Geometric Overscan Bleed Invariant (minimum 1200px margin on all sides)
  const overscan = opts.overscan !== undefined ? opts.overscan : 1200;
  const bx = -overscan, by = -overscan;
  const bw = w + overscan * 2, bh = h + overscan * 2;

  // Base vertical gradient covering the full overscan bounds
  const grad = ctx.createLinearGradient(0, by, 0, by + bh);
  grad.addColorStop(0, pal.bgTop || '#160d20');
  grad.addColorStop(0.5, pal.bgMid || '#241432');
  grad.addColorStop(1, pal.bgBot || '#0d0714');
  ctx.fillStyle = grad;
  ctx.fillRect(bx, by, bw, bh);

  // Radial ambient spotlight
  const spotX = opts.spotX !== undefined ? opts.spotX : w / 2;
  const spotY = opts.spotY !== undefined ? opts.spotY : h * 0.45;
  const rSpot = opts.spotR || (w * 0.85);
  const spotGrad = ctx.createRadialGradient(spotX, spotY, 0, spotX, spotY, rSpot);
  spotGrad.addColorStop(0, opts.spotColor || 'rgba(228, 168, 80, 0.12)');
  spotGrad.addColorStop(0.6, opts.spotMidColor || 'rgba(168, 85, 247, 0.05)');
  spotGrad.addColorStop(1, 'transparent');
  ctx.fillStyle = spotGrad;
  ctx.beginPath();
  ctx.arc(spotX, spotY, rSpot, 0, Math.PI * 2);
  ctx.fill();

  // Subtle coordinate grid spanning overscan
  if (opts.grid !== false) {
    const pitch = opts.gridPitch || 60;
    ctx.strokeStyle = pal.bgGrid || 'rgba(255, 255, 255, 0.035)';
    ctx.lineWidth = 1;
    for (let x = bx; x < bx + bw; x += pitch) {
      ctx.beginPath(); ctx.moveTo(x, by); ctx.lineTo(x, by + bh); ctx.stroke();
    }
    for (let y = by; y < by + bh; y += pitch) {
      ctx.beginPath(); ctx.moveTo(bx, y); ctx.lineTo(bx + bw, y); ctx.stroke();
    }
  }

  // Floating atmospheric dust particles spanning overscan
  if (opts.particles !== false) {
    const count = opts.particleCount || 50;
    const time = opts.t || 0;
    ctx.save();
    for (let i = 0; i < count; i++) {
      const px = ((Math.sin(i * 997.1) * 0.5 + 0.5) * bw + time * 12) % bw + bx;
      const py = ((Math.cos(i * 331.7) * 0.5 + 0.5) * bh - time * 24 + bh) % bh + by;
      const pr = 1 + (Math.sin(i * 55.3) * 0.5 + 0.5) * 2;
      const pAlpha = 0.15 + (Math.sin(i * 12.7 + time * 2) * 0.5 + 0.5) * 0.35;
      ctx.fillStyle = 'rgba(255, 240, 200, ' + pAlpha + ')';
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  ctx.restore(); // Restore world transform

  // Cinematic edge vignette rendered strictly in Screen-Space (immune to camera pan)
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const vig = ctx.createRadialGradient(w/2, h/2, w * 0.35, w/2, h/2, w * 0.85);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,' + (opts.vignetteAlpha || 0.55) + ')');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

function drawParchmentSurface(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  ctx.fillStyle = opts.bg || '#f4eedb';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, opts.r || 12);
  ctx.fill();

  // Burnt deckle border
  ctx.strokeStyle = opts.border || '#c49a68';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner inset border
  ctx.strokeStyle = 'rgba(120, 80, 40, 0.25)';
  ctx.lineWidth = 1;
  ctx.strokeRect(x + 8, y + 8, w - 16, h - 16);
  ctx.restore();
}

// --- Camera Panning & Zooming Engine ---
function createExplainerCam(t, opts = {}) {
  let cx = opts.baseX !== undefined ? opts.baseX : W / 2;
  let cy = opts.baseY !== undefined ? opts.baseY : H / 2;
  let zoom = opts.baseZoom !== undefined ? opts.baseZoom : 1.0;

  // Linear / Bezier translation
  if (opts.panTo && opts.panStart !== undefined && opts.panEnd !== undefined) {
    const u = Math.max(0, Math.min(1, (t - opts.panStart) / (opts.panEnd - opts.panStart)));
    const ease = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    cx = cx + (opts.panTo[0] - cx) * ease;
    cy = cy + (opts.panTo[1] - cy) * ease;
  }

  // Zoom progression
  if (opts.zoomTo !== undefined && opts.zoomStart !== undefined && opts.zoomEnd !== undefined) {
    const u = Math.max(0, Math.min(1, (t - opts.zoomStart) / (opts.zoomEnd - opts.zoomStart)));
    const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    zoom = zoom + (opts.zoomTo - zoom) * ease;
  }

  // Organic micro-drift to prevent dead frames
  if (opts.drift !== false) {
    cx += Math.sin(t * 0.8) * 4.0;
    cy += Math.cos(t * 0.6) * 3.0;
    zoom += (Math.sin(t * 0.4) * 0.015);
  }

  return { x: cx, y: cy, zoom };
}

function applyCamera(ctx, cam) {
  ctx.translate(W / 2, H / 2);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-cam.x, -cam.y);
}

function screenSpace(ctx, fn) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  fn();
  ctx.restore();
}

// --- Genealogical & Relational Tree Engine ---
function drawTreeSpline(ctx, x0, y0, x1, y1, color = '#e4a850', pulse = 0.5, strokeW = 3.5) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = strokeW;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  const midY = (y0 + y1) / 2;
  ctx.bezierCurveTo(x0, midY, x1, midY, x1, y1);
  ctx.stroke();

  // Traveling pulse particle
  if (pulse !== null && pulse >= 0 && pulse <= 1) {
    const t = pulse;
    const px = Math.pow(1-t, 3)*x0 + 3*Math.pow(1-t, 2)*t*x0 + 3*(1-t)*Math.pow(t, 2)*x1 + Math.pow(t, 3)*x1;
    const py = Math.pow(1-t, 3)*y0 + 3*Math.pow(1-t, 2)*t*midY + 3*(1-t)*Math.pow(t, 2)*midY + Math.pow(t, 3)*y1;
    ctx.shadowColor = color;
    ctx.shadowBlur = 14;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(px, py, strokeW * 1.6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawTreeNode(ctx, label, role, date, x, y, r = 32, color = '#e4a850', iconType = 'patriarch', opts = {}) {
  ctx.save();
  // Radial halo
  const halo = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 1.6);
  halo.addColorStop(0, color + '55');
  halo.addColorStop(1, 'transparent');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, Math.PI * 2); ctx.fill();

  // Node circular base
  ctx.fillStyle = opts.bg || '#241432';
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = color;
  ctx.stroke();

  // Icon / Silhouette
  ctx.fillStyle = color;
  if (iconType === 'patriarch') {
    ctx.beginPath(); ctx.arc(x, y - r * 0.22, r * 0.38, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - r * 0.35, y - r * 0.1);
    ctx.quadraticCurveTo(x, y + r * 0.65, x + r * 0.35, y - r * 0.1);
    ctx.fill();
  } else if (iconType === 'crown') {
    ctx.beginPath();
    ctx.moveTo(x - r * 0.55, y + r * 0.3);
    ctx.lineTo(x + r * 0.55, y + r * 0.3);
    ctx.lineTo(x + r * 0.65, y - r * 0.25);
    ctx.lineTo(x + r * 0.25, y - r * 0.05);
    ctx.lineTo(x, y - r * 0.45);
    ctx.lineTo(x - r * 0.25, y - r * 0.05);
    ctx.lineTo(x - r * 0.65, y - r * 0.25);
    ctx.closePath();
    ctx.fill();
  } else if (iconType === 'tablets') {
    const tw = r * 0.36, th = r * 0.7;
    ctx.beginPath(); ctx.roundRect(x - tw - 2, y - th/2, tw, th, [tw/2, tw/2, 2, 2]); ctx.fill();
    ctx.beginPath(); ctx.roundRect(x + 2, y - th/2, tw, th, [tw/2, tw/2, 2, 2]); ctx.fill();
  } else if (iconType === 'star') {
    for (let k = 0; k < 2; k++) {
      ctx.beginPath();
      const rot = k * Math.PI;
      for (let i = 0; i < 3; i++) {
        const a = rot + (i * 2 * Math.PI / 3) - Math.PI / 2;
        const px = x + Math.cos(a) * (r * 0.48);
        const py = y + Math.sin(a) * (r * 0.48);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    }
  } else if (iconType === 'cross') {
    ctx.fillRect(x - r * 0.08, y - r * 0.45, r * 0.16, r * 0.9);
    ctx.fillRect(x - r * 0.32, y - r * 0.2, r * 0.64, r * 0.16);
  } else if (iconType === 'crescent') {
    ctx.beginPath(); ctx.arc(x, y, r * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = opts.bg || '#241432';
    ctx.beginPath(); ctx.arc(x + r * 0.2, y - r * 0.08, r * 0.38, 0, Math.PI * 2); ctx.fill();
  }

  // Label card below node
  if (label) {
    ctx.font = '700 18px sans-serif';
    const lw = ctx.measureText(label).width;
    const pad = 24;
    const cardW = Math.max(lw + pad * 2, 110), cardH = date ? 48 : 34;
    const cardY = y + r + 10;

    // Card background
    ctx.fillStyle = 'rgba(18, 10, 26, 0.92)';
    ctx.beginPath();
    ctx.roundRect(x - cardW / 2, cardY, cardW, cardH, 8);
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Text
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(label, x, cardY + (date ? 22 : 24));

    if (date) {
      ctx.font = '600 12px sans-serif';
      ctx.fillStyle = color;
      ctx.fillText(date, x, cardY + 39);
    }
  }
  ctx.restore();
}

// --- Historical Cartography & Migration Engine ---
function drawHistoricalMap(ctx, x, y, w, h, region = 'fertile_crescent', opts = {}) {
  ctx.save();
  ctx.fillStyle = opts.seaColor || '#102238';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, opts.r || 16);
  ctx.fill();
  ctx.strokeStyle = opts.borderColor || '#38bdf8';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.clip(); // Keep geography inside bounding box

  // Stylized landmass
  ctx.fillStyle = opts.landColor || '#2a1e38';
  ctx.beginPath();
  ctx.moveTo(x + w * 0.05, y + h * 0.85);
  ctx.bezierCurveTo(x + w * 0.2, y + h * 0.55, x + w * 0.35, y + h * 0.35, x + w * 0.55, y + h * 0.32);
  ctx.bezierCurveTo(x + w * 0.75, y + h * 0.3, x + w * 0.92, y + h * 0.55, x + w * 0.98, y + h * 0.95);
  ctx.lineTo(x + w * 0.05, y + h);
  ctx.closePath();
  ctx.fill();

  // Water channels (Tigris and Euphrates)
  ctx.strokeStyle = opts.riverColor || '#1b324f';
  ctx.lineWidth = 5;
  // River 1
  ctx.beginPath();
  ctx.moveTo(x + w * 0.85, y + h * 0.88);
  ctx.bezierCurveTo(x + w * 0.68, y + h * 0.65, x + w * 0.58, y + h * 0.48, x + w * 0.48, y + h * 0.42);
  ctx.stroke();
  // River 2
  ctx.beginPath();
  ctx.moveTo(x + w * 0.9, y + h * 0.82);
  ctx.bezierCurveTo(x + w * 0.72, y + h * 0.56, x + w * 0.62, y + h * 0.42, x + w * 0.52, y + h * 0.33);
  ctx.stroke();

  // Coastline ripples
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
  ctx.lineWidth = 1.5;
  for (let rw = 0; rw < 4; rw++) {
    ctx.beginPath();
    ctx.arc(x + w * 0.15, y + h * 0.25 + rw * (h * 0.14), 45, -0.4, 0.4);
    ctx.stroke();
  }

  ctx.restore();
}

function drawMigrationRoute(ctx, points, progress = 1.0, opts = {}) {
  if (!points || points.length < 2) return;
  ctx.save();
  ctx.strokeStyle = opts.color || '#e4a850';
  ctx.lineWidth = opts.width || 3.5;
  ctx.setLineDash([8, 6]);
  ctx.lineDashOffset = -(opts.t || 0) * 30;

  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const prev = points[i-1], cur = points[i];
    const mx = (prev.x + cur.x) / 2, my = (prev.y + cur.y) / 2;
    ctx.quadraticCurveTo(prev.x, my, cur.x, cur.y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Traveling marker dot
  if (progress > 0 && progress <= 1) {
    const totalSegs = points.length - 1;
    const segIdx = Math.min(totalSegs - 1, Math.floor(progress * totalSegs));
    const subU = (progress * totalSegs) - segIdx;
    const p0 = points[segIdx], p1 = points[segIdx + 1];
    const dotX = p0.x + (p1.x - p0.x) * subU;
    const dotY = p0.y + (p1.y - p0.y) * subU;

    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = opts.color || '#e4a850';
    ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.arc(dotX, dotY, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawMapPin(ctx, pt, name, isHub = false, color = '#e4a850') {
  ctx.save();
  ctx.fillStyle = isHub ? '#f43f5e' : color;
  ctx.beginPath();
  ctx.arc(pt.x, pt.y, isHub ? 7 : 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Pin label card
  ctx.font = '700 13px sans-serif';
  const pw = ctx.measureText(name).width;
  ctx.fillStyle = 'rgba(17, 10, 24, 0.88)';
  ctx.beginPath();
  ctx.roundRect(pt.x - pw/2 - 8, pt.y - 26, pw + 16, 20, 4);
  ctx.fill();
  ctx.strokeStyle = isHub ? '#f43f5e' : color;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(name, pt.x, pt.y - 16);
  ctx.restore();
}

// --- Antiquity Character Archetype Engine ---
function drawHistoricalFigure(ctx, x, y, scale = 1.0, opts = {}) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const robeColor = opts.robeColor || '#e4a850';
  const robeShade = opts.robeShade || '#b57d29';
  const skinColor = opts.skinColor || '#f6d5b8';
  const hairColor = opts.hairColor || '#ffffff';
  const headdressColor = opts.headdressColor || '#dfdccd';

  // Ground contact shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 48, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Robe body
  ctx.fillStyle = robeColor;
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-36, -30);
  ctx.quadraticCurveTo(-42, -100, -26, -140);
  ctx.lineTo(26, -140);
  ctx.quadraticCurveTo(42, -100, 36, -30);
  ctx.quadraticCurveTo(0, -22, -36, -30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cel shadow on robe
  ctx.fillStyle = robeShade;
  ctx.beginPath();
  ctx.moveTo(8, -140);
  ctx.lineTo(26, -140);
  ctx.quadraticCurveTo(42, -100, 36, -30);
  ctx.quadraticCurveTo(18, -26, 8, -30);
  ctx.closePath();
  ctx.fill();

  // Drapery folds
  ctx.strokeStyle = '#141416';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-20, -135);
  ctx.quadraticCurveTo(5, -90, -10, -32);
  ctx.stroke();

  // Head
  ctx.fillStyle = skinColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, -170, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Eyes
  ctx.fillStyle = '#141416';
  ctx.beginPath(); ctx.arc(-8, -174, 3, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, -174, 3, 0, Math.PI * 2); ctx.fill();

  // Beard
  if (opts.beard !== false) {
    ctx.fillStyle = hairColor;
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, -165);
    ctx.quadraticCurveTo(-22, -130, 0, -115);
    ctx.quadraticCurveTo(22, -130, 16, -165);
    ctx.quadraticCurveTo(0, -160, -16, -165);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Headdress / Keffiyeh / Crown
  if (opts.headdress === 'crown') {
    ctx.fillStyle = '#f59e0b';
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-22, -188);
    ctx.lineTo(22, -188);
    ctx.lineTo(26, -212);
    ctx.lineTo(11, -198);
    ctx.lineTo(0, -218);
    ctx.lineTo(-11, -198);
    ctx.lineTo(-26, -212);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (opts.headdress !== false) {
    // Draped keffiyeh wrap
    ctx.fillStyle = headdressColor;
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, -182, 30, Math.PI, 0);
    ctx.quadraticCurveTo(34, -140, 26, -110);
    ctx.lineTo(16, -110);
    ctx.quadraticCurveTo(22, -145, 12, -160);
    ctx.lineTo(-12, -160);
    ctx.quadraticCurveTo(-22, -145, -16, -110);
    ctx.lineTo(-26, -110);
    ctx.quadraticCurveTo(-34, -140, 0, -182);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Agal headcord band
    ctx.strokeStyle = '#382212';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, -182, 28, Math.PI * 0.85, Math.PI * 0.15, true);
    ctx.stroke();
  }

  // Props (Tablets or Staff)
  if (opts.prop === 'tablets') {
    ctx.fillStyle = '#94a3b8';
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 4;
    const tw = 20, th = 44;
    ctx.beginPath(); ctx.roundRect(-tw - 2, -100, tw, th, [8, 8, 2, 2]); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.roundRect(2, -100, tw, th, [8, 8, 2, 2]); ctx.fill(); ctx.stroke();
  } else if (opts.prop === 'staff') {
    ctx.strokeStyle = '#6e4726';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(34, -20);
    ctx.lineTo(34, -170);
    ctx.arc(22, -170, 12, 0, Math.PI, true);
    ctx.stroke();
  }

  ctx.restore();
}

// --- Timeline Milestone Spine ---
function drawTimelineSpine(ctx, x, y0, y1, eras = [], activeIdx = 0, opts = {}) {
  ctx.save();
  ctx.strokeStyle = opts.railColor || 'rgba(228, 168, 80, 0.3)';
  ctx.lineWidth = 2.5;
  ctx.beginPath(); ctx.moveTo(x, y0); ctx.lineTo(x, y1); ctx.stroke();

  eras.forEach((e, idx) => {
    const isActive = idx === activeIdx;
    const pipColor = isActive ? (opts.activeColor || '#e4a850') : (opts.pipColor || '#8c7b96');

    // Halo if active
    if (isActive) {
      const halo = ctx.createRadialGradient(x, e.y, 4, x, e.y, 16);
      halo.addColorStop(0, 'rgba(228, 168, 80, 0.6)');
      halo.addColorStop(1, 'transparent');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(x, e.y, 16, 0, Math.PI * 2); ctx.fill();
    }

    // Pip
    ctx.fillStyle = pipColor;
    ctx.beginPath(); ctx.arc(x, e.y, isActive ? 6 : 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#ffffff';
    ctx.stroke();

    // Timestamp Label
    ctx.font = isActive ? '700 12px sans-serif' : '600 11px sans-serif';
    ctx.fillStyle = isActive ? '#ffffff' : '#dfdccd';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillText(e.label, x - 12, e.y);
  });
  ctx.restore();
}

// --- Comparative Multi-Entity Synthesis Cards ---
function drawComparisonCards(ctx, cards = [], bounds = { x: 140, y: 1370, w: 800, h: 380 }, opts = {}) {
  if (!cards || !cards.length) return;
  const numCards = cards.length;
  const gap = opts.gap || 20;
  const cardW = (bounds.w - (numCards - 1) * gap) / numCards;
  const cardH = bounds.h;

  // Unifying panel backdrop (prevents background showing through card gaps)
  if (opts.panel !== false) {
    ctx.save();
    ctx.fillStyle = opts.panelBg || 'rgba(18, 10, 26, 0.95)';
    ctx.beginPath();
    ctx.roundRect(bounds.x - 14, bounds.y - 14, bounds.w + 28, bounds.h + 28, 20);
    ctx.fill();
    ctx.strokeStyle = opts.panelBorder || 'rgba(228, 168, 80, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.restore();
  }

  cards.forEach((c, idx) => {
    const cx = bounds.x + idx * (cardW + gap);
    const cy = bounds.y;

    ctx.save();
    // Card background
    ctx.fillStyle = opts.cardBg || '#1c1328';
    ctx.beginPath();
    ctx.roundRect(cx, cy, cardW, cardH, 16);
    ctx.fill();

    // Card border
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = c.color || '#e4a850';
    ctx.stroke();

    // Header emblem
    const bx = cx + cardW / 2, by = cy + 45, br = 30;
    ctx.fillStyle = '#2a1a3c';
    ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = c.color || '#e4a850';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    if (c.emblem === 'star') {
      drawStar6(bx, by, 16, c.color);
    } else if (c.emblem === 'cross') {
      ctx.fillStyle = c.color;
      ctx.fillRect(bx - 3, by - 16, 6, 32);
      ctx.fillRect(bx - 12, by - 7, 24, 6);
    } else if (c.emblem === 'crescent') {
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.arc(bx, by, 15, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2a1a3c';
      ctx.beginPath(); ctx.arc(bx + 7, by - 3, 13, 0, Math.PI * 2); ctx.fill();
    }

    // Title
    ctx.font = '800 20px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.fillText(c.name, bx, cy + 110);

    // Origin
    if (c.origin) {
      ctx.font = '600 12px sans-serif';
      ctx.fillStyle = c.color;
      ctx.fillText(c.origin, bx, cy + 134);
    }

    // Divider
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx + 20, cy + 152); ctx.lineTo(cx + cardW - 20, cy + 152); ctx.stroke();

    // Field Rows
    const fields = c.fields || [];
    fields.forEach((f, fIdx) => {
      const rowY = cy + 175 + fIdx * 55;
      ctx.textAlign = 'left';
      ctx.font = '500 12px sans-serif';
      ctx.fillStyle = '#a192b0';
      ctx.fillText(f.label.toUpperCase(), cx + 22, rowY);
      ctx.font = '700 15px sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText(f.value, cx + 22, rowY + 20);
    });

    // Bar meter
    if (c.fraction !== undefined) {
      const barW = cardW - 44, barH = 8, barY = cy + cardH - 38;
      ctx.fillStyle = 'rgba(255,255,255,0.08)';
      ctx.beginPath(); ctx.roundRect(cx + 22, barY, barW, barH, 4); ctx.fill();
      ctx.fillStyle = c.color;
      ctx.beginPath(); ctx.roundRect(cx + 22, barY, barW * Math.max(0, Math.min(1, c.fraction)), barH, 4); ctx.fill();
    }

    ctx.restore();
  });
}

// --- Safe Area Screen-Space Badge ---
function drawSafeBadge(ctx, str, sub = '', x = 540, y = 260, accent = '#e4a850') {
  ctx.save();
  ctx.font = '700 28px sans-serif';
  const tw = ctx.measureText(str).width;
  const pad = 32, bw = tw + pad * 2, bh = 54;
  
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.roundRect(x - bw/2 + 4, y + 4, bw, bh, 27);
  ctx.fill();

  // Fill
  ctx.fillStyle = '#2d1b3e';
  ctx.beginPath();
  ctx.roundRect(x - bw/2, y, bw, bh, 27);
  ctx.fill();

  // Border
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = accent;
  ctx.stroke();

  // Text
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y + bh/2);

  if (sub) {
    ctx.font = '700 13px sans-serif';
    const subW = ctx.measureText(sub).width;
    const subPad = 14;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.90)';
    ctx.beginPath();
    ctx.roundRect(x - subW / 2 - subPad, y - 28, subW + subPad * 2, 22, 11);
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(sub, x, y - 17);
  }
  ctx.restore();
}

function drawStar6(cx, cy, r, fill) {
  ctx.save();
  ctx.fillStyle = fill;
  for (let k = 0; k < 2; k++) {
    ctx.beginPath();
    const rot = k * Math.PI;
    for (let i = 0; i < 3; i++) {
      const a = rot + (i * 2 * Math.PI / 3) - Math.PI / 2;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

// Global STYLE hook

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


const STYLE = {
  name: 'explainer_2d',
  paper: '#160d20',
  backdrop(c, o) {
    ctx.fillStyle = c;
    ctx.fillRect(0, 0, W, H);
  },
  window(P, key, src, o) {
    ctx.save();
    ctx.beginPath();
    trace(P, true);
    ctx.clip();
    ctx.drawImage(src, 0, 0);
    ctx.restore();
    ctx.save();
    trace(P, true);
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  },
  blob(P, c, key, u, o) {
    ctx.save();
    ctx.fillStyle = c;
    ctx.beginPath();
    trace(P, true);
    ctx.fill();
    ctx.strokeStyle = '#141416';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.restore();
  },
  hero(x, y, r, o) {
    drawScientist(ctx, x, y + r * 1.2, r / 40, o);
  },
  heroColor: '#138d75',
  ones: true,
  pal: PAL,
  drawContactShadow,
  drawDustPuff,
  drawBallisticArc,
  drawMeasurementRuler,
  drawActionStamp,
  drawArchivalFilmOverlay,
  drawChibiHumanoid,
  drawHumanBase,
  drawSun,
  drawMoon,
  drawCloud,
  drawDog,
  drawCat,
  drawBird,
  drawHouse,
  drawTree,
  drawCar,
  drawOverscanBackdrop,
  drawOverscanGround,
  drawOverscanWater,
  drawGodRays,
  drawPointLight,
  drawVignette,
  drawDepthHaze,
  drawRimLight,
  drawSavannahSky,
  drawPuffyClouds,
  drawAfricanMesa,
  drawMudHut,
  drawAcaciaTree,
  drawSavannahGround,
  drawMaizeStalk,
  drawMaizeField,
  drawWoodenPost,
  drawBeehive,
  drawScientist,
  drawFarmer,
  drawElephant,
  drawElephantFrontal,
  drawAngledFence,
  drawChalkboardEasel,
  drawDirectionalSign,
  drawBee,
  drawHoneyJar,
  drawExplainerCaption,
  PALETTES,
  drawAtmosphericBackdrop,
  drawParchmentSurface,
  createExplainerCam,
  applyCamera,
  screenSpace,
  drawTreeSpline,
  drawTreeNode,
  drawHistoricalMap,
  drawMigrationRoute,
  drawMapPin,
  drawHistoricalFigure,
  drawTimelineSpine,
  drawComparisonCards,
  drawSafeBadge,
  drawThermometerSun,
  drawNoxiousGasPlumes,
  drawSubterraneanCutaway,
  drawAnimatedRubberStamp,
  drawVictorianFigure,
  drawCalendarCountdown,
};
