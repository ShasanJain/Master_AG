import os
import json

print("Writing upgraded kit.js and scenes.js...")

# 1. READ CAPTIONS
with open('pieces/beehive_fence/captions.json', 'r', encoding='utf-8') as f:
    captions = json.load(f)
captions_json_str = json.dumps(captions, indent=2)

# 2. WRITE UPGRADED KIT.JS
kit_code = r'''// =====================================================================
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

// Global STYLE hook
const STYLE = {
  name: 'explainer_2d',
  paper: '#ffffff',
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
  drawExplainerCaption
};
'''

# Write kit.js to both locations
with open('skills/animate/styles/explainer_2d/kit.js', 'w', encoding='utf-8') as f:
    f.write(kit_code)

with open('styles/explainer_2d/kit.js', 'w', encoding='utf-8') as f:
    f.write(kit_code)

print("Synchronized kit.js to both locations!")

# 3. WRITE SCENES.JS MATCHING ALL 15 REFERENCE SHOTS
scenes_code = f"""// =====================================================================
//  pieces/beehive_fence/src/scenes.js
//  Full 15-Shot 2D Explainer Animation — The Elephant Beehive Fence
//  Exact match to reference YouTube Short video framing and camera staging
// =====================================================================

const CAPTIONS = {captions_json_str};

function getActiveCaption(t) {{
  for (const c of CAPTIONS) {{
    if (t >= c.t0 && t < c.t1) {{
      const prog = (t - c.t0) / Math.max(0.01, c.t1 - c.t0);
      return {{ text: c.text, progress: prog }};
    }}
  }}
  return null;
}}

function overlayCaption(t) {{
  const cap = getActiveCaption(t);
  if (cap) {{
    ctx.save();
    screen();
    drawExplainerCaption(ctx, cap.text, cap.progress, 1380);
    ctx.restore();
  }}
}}

// --- Individual Shot Draw Functions ---

// Shot 1: 0.0s - 3.5s — Medium Close-Up: Dr. Lucy King Introducing Fence (frame_001)
function drawShot1(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 320, 700, 480, 180, 'day');
  drawAfricanMesa(ctx, 880, 720, 420, 160, 'day');
  drawPuffyClouds(ctx, 240, 240, 1.3, '#ffffff');
  drawPuffyClouds(ctx, 820, 180, 1.1, '#ffffff');
  drawAcaciaTree(ctx, 120, 800, 0.9, 'day');
  drawAcaciaTree(ctx, 960, 780, 1.0, 'day');
  drawSavannahGround(ctx, W, H, 780, 'day');

  // Background perspective maize field
  drawMaizeField(ctx, 720, 'day');

  // Wooden post on the left behind Lucy's right shoulder (frame_001)
  drawWoodenPost(ctx, 220, 1420, 56, 680, 'day');

  // Horizontal catenary wire
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 920);
  ctx.lineTo(1080, 920);
  ctx.stroke();

  // Suspended Kenyan beehive box on right (frame_001)
  const hiveSwing = Math.sin(t * 3.5) * 0.03;
  drawBeehive(ctx, 780, 990, 1.85, hiveSwing, 'day');

  // Dr. Lucy King in medium close-up, pointing right at beehive
  const lucyBob = Math.sin(t * 8) * 3;
  drawScientist(ctx, 380, 1350, 2.25, {{ mood: 'talk', armPose: 'point', bob: lucyBob }});

  overlayCaption(t);
}}

// Shot 2: 3.5s - 6.5s — Lucy King & Skeptical Farmer: "Conservation Changed Forever" (frame_002 -> frame_005)
function drawShot2(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 300, 680, 520, 190, 'day');
  drawAfricanMesa(ctx, 880, 700, 440, 170, 'day');
  drawPuffyClouds(ctx, 540, 200, 1.4, '#ffffff');
  drawAcaciaTree(ctx, 940, 780, 1.05, 'day');
  drawSavannahGround(ctx, W, H, 760, 'day');

  drawMaizeField(ctx, 700, 'day');

  // Fence wire running across behind characters
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 890);
  ctx.lineTo(1080, 890);
  ctx.stroke();

  if (t < 4.8) {{
    // Frame 002: Lucy flanked by two hanging beehives
    drawBeehive(ctx, 160, 940, 1.5, Math.sin(t * 2.5) * 0.03, 'day');
    drawBeehive(ctx, 880, 940, 1.5, -Math.sin(t * 2.5) * 0.03, 'day');
    const lucyBob = Math.sin(t * 9) * 4;
    drawScientist(ctx, 540, 1320, 2.2, {{ mood: 'smile', armPose: 'idle', bob: lucyBob }});
  }} else {{
    // Frame 005: Lucy (left, smiling) and Farmer (right, skeptical side-eye)
    drawBeehive(ctx, 540, 930, 1.4, Math.sin(t * 2.5) * 0.03, 'day');
    const lucyBob = Math.sin(t * 8) * 3;
    drawScientist(ctx, 300, 1340, 2.15, {{ mood: 'smile', armPose: 'idle', bob: lucyBob }});
    const farmerBob = Math.sin(t * 8 + 1) * 3;
    drawFarmer(ctx, 780, 1340, 2.15, {{ variant: 'red', mood: 'skeptical', bob: farmerBob }});
  }}

  overlayCaption(t);
}}

// Shot 3: 6.5s - 10.75s — Wide Aerial Crane: Rectangular Farm Perimeter (frame_003)
function drawShot3(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 220, 580, 520, 200, 'day');
  drawAfricanMesa(ctx, 860, 600, 560, 220, 'day');
  drawPuffyClouds(ctx, 420, 180, 1.3, '#ffffff');
  drawAcaciaTree(ctx, 140, 720, 0.95, 'day');
  drawAcaciaTree(ctx, 980, 700, 1.05, 'day');

  // African round thatched mud hut on right (frame_003)
  drawMudHut(ctx, 880, 680, 1.25, 'day');

  drawSavannahGround(ctx, W, H, 660, 'day');

  // Wide perspective maize rectangle enclosing the entire farm
  ctx.save();
  ctx.fillStyle = 'rgba(76, 175, 80, 0.22)';
  ctx.beginPath();
  ctx.moveTo(180, 700); ctx.lineTo(900, 700); ctx.lineTo(980, 940); ctx.lineTo(100, 940);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Dense field of corn stalks
  for (let r = 0; r < 4; r++) {{
    const count = 14 + r * 2;
    for (let c = 0; c < count; c++) {{
      const my = 710 + r * 60;
      const mx = 160 - r * 20 + c * (55 + r * 4);
      drawMaizeStalk(ctx, mx, my, 0.38 + r * 0.12, true, 'day');
    }}
  }}

  // Perimeter fence surrounding the farm (3 posts, 2 suspended hives)
  drawWoodenPost(ctx, 140, 980, 32, 260, 'day');
  drawWoodenPost(ctx, 540, 990, 36, 270, 'day');
  drawWoodenPost(ctx, 940, 980, 32, 260, 'day');

  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(80, 860); ctx.lineTo(540, 870); ctx.lineTo(1000, 860);
  ctx.stroke();

  drawBeehive(ctx, 330, 900, 1.0, Math.sin(t * 3) * 0.04, 'day');
  drawBeehive(ctx, 750, 900, 1.0, -Math.sin(t * 3) * 0.04, 'day');

  // Lucy King standing in center by fence (frame_003)
  drawScientist(ctx, 540, 1140, 1.45, {{ mood: 'talk', armPose: 'idle' }});

  overlayCaption(t);
}}

// Shot 4: 10.75s - 15.5s — Farmers Try Everything / Elephant Harassed (frame_006 -> frame_014)
function drawShot4(t) {{
  if (t < 13.0) {{
    // Part A: High-angle wide shot: Wooden arrow sign & farmer in purple beanie (frame_006)
    drawSavannahSky(ctx, W, H, 'day');
    drawAfricanMesa(ctx, 280, 620, 520, 190, 'day');
    drawAfricanMesa(ctx, 880, 640, 480, 180, 'day');
    drawAcaciaTree(ctx, 120, 740, 0.9, 'day');
    drawAcaciaTree(ctx, 960, 720, 1.0, 'day');
    drawSavannahGround(ctx, W, H, 700, 'day');

    // Sparse crop patches
    for (let i = 0; i < 8; i++) {{
      drawMaizeStalk(ctx, 420 + i * 45, 820, 0.55, true, 'day');
    }}

    // Wooden arrow sign on left
    drawDirectionalSign(ctx, 280, 1040, 1.35);

    // Farmer in purple beanie holding walking staff
    const fBob = Math.sin(t * 6) * 3;
    drawFarmer(ctx, 520, 1060, 1.45, {{ variant: 'beanie', mood: 'skeptical', holdStaff: true, bob: fBob }});
  }} else {{
    // Part B: Night view of tired elephant poked with spears (frame_014, frame_016)
    drawSavannahSky(ctx, W, H, 'night');
    drawAcaciaTree(ctx, 160, 780, 0.9, 'night');
    drawAcaciaTree(ctx, 920, 760, 1.0, 'night');
    drawSavannahGround(ctx, W, H, 760, 'night');

    // Night corn stalks in background
    drawMaizeField(ctx, 700, 'night');

    // Frontal view of sad elephant
    const elShake = Math.sin(t * 8) * 3;
    drawElephantFrontal(ctx, 540, 1050, 1.75, {{ mode: 'night', eyeMood: 'sad', t }});

    // Poking spears entering from bottom left and right (frame_014, frame_016)
    const poke = Math.sin(t * 12) * 20;
    ctx.lineWidth = 7;
    ctx.strokeStyle = '#c0392b';
    ctx.beginPath();
    ctx.moveTo(40, 1320 + poke); ctx.lineTo(340, 1160 + poke * 0.5);
    ctx.stroke();
    ctx.fillStyle = '#ecf0f1';
    ctx.beginPath();
    ctx.moveTo(340, 1160 + poke * 0.5); ctx.lineTo(380, 1140 + poke * 0.5); ctx.lineTo(330, 1180 + poke * 0.5);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(1040, 1320 - poke); ctx.lineTo(740, 1160 - poke * 0.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(740, 1160 - poke * 0.5); ctx.lineTo(700, 1140 - poke * 0.5); ctx.lineTo(750, 1180 - poke * 0.5);
    ctx.closePath();
    ctx.fill();
  }}

  overlayCaption(t);
}}

// Shot 5: 15.5s - 19.5s — Night Crop Raid: Elephant Feasting on Sweetcorn (frame_011)
function drawShot5(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 160, 740, 0.95, 'night');
  drawAcaciaTree(ctx, 920, 720, 1.05, 'night');
  drawAfricanMesa(ctx, 540, 680, 580, 200, 'night');
  drawSavannahGround(ctx, W, H, 750, 'night');

  // Night maize stalks surrounding elephant
  drawMaizeField(ctx, 690, 'night');

  // Massive side-view elephant chewing sweetcorn (scale 2.35, frame_011)
  const chewBob = Math.sin(t * 10) * 4;
  drawElephant(ctx, 480, 1300 + chewBob, 2.35, {{
    mode: 'night',
    t,
    walking: false,
    eyeState: 'happy',
    holdCorn: true
  }});

  overlayCaption(t);
}}

// Shot 6: 19.5s - 22.75s — Dr. Lucy King Studies Elephant Behavior (frame_046)
function drawShot6(t) {{
  drawSavannahSky(ctx, W, H, 'sunset');
  drawAfricanMesa(ctx, 360, 680, 520, 190, 'sunset');
  drawAfricanMesa(ctx, 900, 700, 460, 170, 'sunset');
  drawPuffyClouds(ctx, 480, 200, 1.3, '#ffffff');
  drawAcaciaTree(ctx, 940, 760, 1.0, 'sunset');
  drawSavannahGround(ctx, W, H, 750, 'sunset');

  drawMaizeField(ctx, 690, 'sunset');

  // Post & wire behind Lucy
  drawWoodenPost(ctx, 200, 1380, 54, 640, 'sunset');
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
  ctx.stroke();

  // Suspended beehive on right
  drawBeehive(ctx, 840, 960, 1.6, Math.sin(t * 2.5) * 0.03, 'sunset');

  // Lucy King in medium close-up, observant expression (frame_046)
  const lucyBob = Math.sin(t * 7) * 3;
  drawScientist(ctx, 450, 1350, 2.3, {{ mood: 'talk', armPose: 'idle', bob: lucyBob }});

  overlayCaption(t);
}}

// Shot 7: 22.75s - 26.25s — Elephants Flee the Buzz of Angry Bees
function drawShot7(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 280, 700, 520, 190, 'day');
  drawAfricanMesa(ctx, 860, 720, 460, 170, 'day');
  drawPuffyClouds(ctx, 340, 220, 1.2, '#ffffff');
  drawAcaciaTree(ctx, 160, 800, 0.9, 'day');
  drawSavannahGround(ctx, W, H, 780, 'day');

  // Distant elephant running away to the right
  const elX = 640 + ((t - 22.75) / 3.5) * 220;
  drawElephant(ctx, elX, 1080, 1.2, {{ mode: 'day', t, running: true, eyeState: 'panic' }});

  // Close-up angry bee buzzing in foreground
  const beeX = 360 + Math.sin(t * 14) * 50;
  const beeY = 960 + Math.cos(t * 12) * 35;
  drawBee(ctx, beeX, beeY, 3.2, 0.2, Math.sin(t * 40));

  overlayCaption(t);
}}

// Shot 8: 26.25s - 32.0s — Building Posts, Wire & Suspended Beehives (frame_018 -> frame_024 -> frame_028)
function drawShot8(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 320, 680, 520, 190, 'day');
  drawAfricanMesa(ctx, 880, 700, 460, 170, 'day');
  drawPuffyClouds(ctx, 420, 200, 1.3, '#ffffff');
  drawSavannahGround(ctx, W, H, 760, 'day');

  drawMaizeField(ctx, 700, 'day');

  if (t < 28.2) {{
    // Phase 1: 3 wooden posts planted in a row, Lucy pointing (frame_018)
    drawWoodenPost(ctx, 100, 1340, 50, 600, 'day');
    drawWoodenPost(ctx, 540, 1340, 50, 600, 'day');
    drawWoodenPost(ctx, 980, 1340, 50, 600, 'day');
    const lucyBob = Math.sin(t * 8) * 3;
    drawScientist(ctx, 300, 1320, 2.1, {{ mood: 'talk', armPose: 'point', bob: lucyBob }});
  }} else if (t < 30.2) {{
    // Phase 2: Farmer in purple beanie & orange tunic smiling proudly (frame_024)
    drawWoodenPost(ctx, 240, 1360, 52, 620, 'day');
    ctx.strokeStyle = PAL.wireColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
    ctx.stroke();
    drawBeehive(ctx, 820, 960, 1.6, Math.sin(t * 3) * 0.03, 'day');
    const farmerBob = Math.sin(t * 8) * 3;
    drawFarmer(ctx, 500, 1320, 2.1, {{ variant: 'orange', mood: 'laugh', bob: farmerBob }});
  }} else {{
    // Phase 3: Farmer in straw hat with hoe over shoulder (frame_028)
    drawWoodenPost(ctx, 780, 1360, 52, 620, 'day');
    ctx.strokeStyle = PAL.wireColor;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
    ctx.stroke();
    drawBeehive(ctx, 220, 960, 1.6, Math.sin(t * 3) * 0.03, 'day');
    const farmerBob = Math.sin(t * 8) * 3;
    drawFarmer(ctx, 480, 1320, 2.1, {{ variant: 'red', mood: 'skeptical', holdHoe: true, bob: farmerBob }});
  }}

  overlayCaption(t);
}}

// Shot 9: 32.0s - 34.5s — Stung Farmer Gag: Massive Red Swollen Nose (frame_031)
function drawShot9(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAcaciaTree(ctx, 140, 780, 0.9, 'day');
  drawAcaciaTree(ctx, 940, 760, 1.0, 'day');
  drawSavannahGround(ctx, W, H, 760, 'day');

  drawMaizeField(ctx, 700, 'day');

  // Wire & beehive behind farmer
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
  ctx.stroke();
  drawBeehive(ctx, 540, 940, 1.5, Math.sin(t * 4) * 0.04, 'day');

  // Farmer in straw hat with giant red nose & flailing arms (frame_031)
  const panicShake = Math.sin(t * 26) * 5;
  drawFarmer(ctx, 540 + panicShake, 1340, 2.35, {{ variant: 'red', mood: 'stung' }});

  // Ring of bees buzzing in circle around his straw hat
  for (let b = 0; b < 10; b++) {{
    const bAng = t * 10 + b * (Math.PI * 2 / 10);
    const bx = 540 + Math.cos(bAng) * 110;
    const by = 860 + Math.sin(bAng) * 35;
    drawBee(ctx, bx, by, 1.0, bAng, Math.sin(t * 30 + b));
  }}

  overlayCaption(t);
}}

// Shot 10: 34.5s - 36.75s — Night Wire Impact & Swinging Hives (frame_037, frame_039)
function drawShot10(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 200, 740, 0.95, 'night');
  drawMudHut(ctx, 840, 720, 1.15, 'night');
  drawSavannahGround(ctx, W, H, 740, 'night');

  // Night cornfield in background
  drawMaizeField(ctx, 680, 'night');

  // Angled perspective fence receding into distance with swinging hives
  drawAngledFence(ctx, t, 'night');

  overlayCaption(t);
}}

// Shot 11: 36.75s - 39.5s — Swarm of Thousands of Bees Bursts Out (frame_040, frame_041)
function drawShot11(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 920, 720, 1.0, 'night');
  drawSavannahGround(ctx, W, H, 760, 'night');

  drawMaizeField(ctx, 700, 'night');

  // Fence wire running across
  ctx.strokeStyle = '#44567a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 900); ctx.lineTo(1080, 900);
  ctx.stroke();

  // Close-up swinging hive on wire
  const swing = Math.sin(t * 12) * 0.12;
  drawBeehive(ctx, 540, 960, 2.1, swing, 'night');

  // Erupting cloud of 30+ glowing bees bursting from the slit
  const swarmProg = (t - 36.75) / 2.75;
  for (let i = 0; i < 32; i++) {{
    const spread = (i * 137.5) * Math.PI / 180;
    const dist = 30 + (i * 12) * Math.min(1.0, swarmProg * 1.8);
    const bx = 540 + Math.cos(spread) * dist * 1.3;
    const by = 980 - Math.abs(Math.sin(spread)) * dist * 1.8 + Math.sin(t * 20 + i) * 15;
    drawBee(ctx, bx, by, 1.1 + (i % 3) * 0.2, spread, Math.sin(t * 35 + i));
  }}

  overlayCaption(t);
}}

// Shot 12: 39.5s - 45.25s — Frontal Elephant in Pain: Stung Eyes & Trunk (frame_042)
function drawShot12(t) {{
  drawSavannahSky(ctx, W, H, 'night');
  drawAcaciaTree(ctx, 160, 760, 0.95, 'night');
  drawMudHut(ctx, 880, 740, 1.1, 'night');
  drawSavannahGround(ctx, W, H, 760, 'night');

  drawMaizeField(ctx, 700, 'night');

  // Wire passing horizontally in front of elephant's chest
  ctx.strokeStyle = '#44567a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 1160); ctx.lineTo(1080, 1160);
  ctx.stroke();

  // Frontal elephant head & flapping ears in pain distress (frame_042)
  drawElephantFrontal(ctx, 540, 980, 2.1, {{ mode: 'night', eyeMood: 'stung', shake: true, t }});

  // Swarm of bees attacking the forehead and trunk
  for (let i = 0; i < 16; i++) {{
    const bAng = t * 12 + i * (Math.PI * 2 / 16);
    const bx = 540 + Math.cos(bAng) * (70 + (i % 4) * 20);
    const by = 820 + Math.sin(bAng) * (50 + (i % 3) * 25);
    drawBee(ctx, bx, by, 1.2, bAng, Math.sin(t * 30 + i));
  }}

  // Yellow starburst sting flashes
  if (Math.sin(t * 18) > 0.3) {{
    ctx.fillStyle = '#f1c40f';
    for (let s = 0; s < 3; s++) {{
      const sx = 480 + (s % 2) * 120;
      const sy = 940 + s * 30;
      ctx.beginPath();
      ctx.arc(sx, sy, 14, 0, Math.PI * 2);
      ctx.fill();
    }}
  }}

  overlayCaption(t);
}}

// Shot 13: 45.25s - 50.5s — Elephants Fleeing: Stampede Across Savannah (frame_050)
function drawShot13(t) {{
  drawSavannahSky(ctx, W, H, 'sunset');
  drawAfricanMesa(ctx, 260, 680, 520, 190, 'sunset');
  drawAfricanMesa(ctx, 860, 700, 480, 180, 'sunset');
  drawAcaciaTree(ctx, 160, 780, 0.9, 'sunset');
  drawAcaciaTree(ctx, 920, 760, 1.0, 'sunset');
  drawSavannahGround(ctx, W, H, 760, 'sunset');

  // Small blue watering hole in background
  ctx.fillStyle = '#5dade2';
  ctx.beginPath();
  ctx.ellipse(420, 960, 120, 32, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Two elephants galloping in full retreat towards the right (frame_050)
  const runProg = (t - 45.25) / 5.25;
  const leadX = 260 + runProg * 750;

  // Elephant 1 (Leader, foreground right)
  drawElephant(ctx, leadX, 1220, 1.85, {{ mode: 'day', t, running: true, eyeState: 'panic', facing: 'right' }});

  // Elephant 2 (Follower, slightly back)
  drawElephant(ctx, leadX - 220, 1180, 1.55, {{ mode: 'day', t: t + 0.3, running: true, eyeState: 'panic', facing: 'right' }});

  // Dust puff clouds behind their feet
  ctx.fillStyle = 'rgba(216, 155, 88, 0.45)';
  for (let d = 0; d < 5; d++) {{
    ctx.beginPath();
    ctx.arc(leadX - 280 + d * 55, 1220, 34 + d * 8, 0, Math.PI * 2);
    ctx.fill();
  }}

  overlayCaption(t);
}}

// Shot 14: 50.5s - 54.0s — Chalkboard Triumph: 2 Years Later, Only 1 (frame_054)
function drawShot14(t) {{
  drawSavannahSky(ctx, W, H, 'sunset');
  drawPuffyClouds(ctx, 320, 200, 1.3, '#ffffff');
  drawPuffyClouds(ctx, 820, 160, 1.1, '#ffffff');
  drawAcaciaTree(ctx, 940, 760, 1.0, 'sunset');
  drawSavannahGround(ctx, W, H, 760, 'sunset');

  drawMaizeField(ctx, 700, 'sunset');

  // Background fence
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
  ctx.stroke();

  // Free-standing chalkboard easel with legs (exact match to frame_054)
  drawChalkboardEasel(ctx, 540, 940, 640, 420);

  // Lucy King smiling proudly on left (scale 2.05, frame_054)
  const lucyBob = Math.sin(t * 6) * 3;
  drawScientist(ctx, 220, 1340, 2.05, {{ mood: 'smile', armPose: 'idle', bob: lucyBob }});

  // Kenyan Farmer laughing with joyous open smile on right (scale 2.05, frame_054)
  const farmerBob = Math.sin(t * 6 + 1) * 3;
  drawFarmer(ctx, 860, 1340, 2.05, {{ variant: 'red', mood: 'laugh', bob: farmerBob }});

  overlayCaption(t);
}}

// Shot 15: 54.0s - 59.75s — Elephant Walking Peacefully in Daylight / Honey Harvest (frame_058)
function drawShot15(t) {{
  drawSavannahSky(ctx, W, H, 'day');
  drawAfricanMesa(ctx, 300, 700, 520, 190, 'day');
  drawAfricanMesa(ctx, 860, 720, 460, 170, 'day');
  drawPuffyClouds(ctx, 260, 200, 1.3, '#ffffff');
  drawPuffyClouds(ctx, 820, 160, 1.1, '#ffffff');
  drawAcaciaTree(ctx, 140, 800, 0.9, 'day');
  drawSavannahGround(ctx, W, H, 780, 'day');

  // Lush protected maize field behind fence
  drawMaizeField(ctx, 720, 'day');

  // Fence with beehives
  ctx.strokeStyle = PAL.wireColor;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 890); ctx.lineTo(1080, 890);
  ctx.stroke();
  drawBeehive(ctx, 880, 950, 1.4, Math.sin(t * 3) * 0.04, 'day');

  // Elephant walking away to the left in daylight (frame_058)
  const walkProg = (t - 54.0) / 5.75;
  const elX = 720 - walkProg * 320;
  drawElephant(ctx, elX, 1260, 2.1, {{ mode: 'day', t, walking: true, eyeState: 'suspicious', facing: 'left' }});

  // Two little bees buzzing near its rear/fence (frame_058)
  drawBee(ctx, elX + 180, 1060, 1.1, 0.3, Math.sin(t * 30));
  drawBee(ctx, elX + 210, 1090, 1.0, -0.2, Math.sin(t * 30 + 1));

  // Honey jar with golden honey in foreground right
  drawHoneyJar(ctx, 160, 1340, 1.35);

  overlayCaption(t);
}}

// --- Era List for Morph Renderer ---
const ERA_LIST = [
  [ 0.0,    3.5,   () => drawShot1(TT)],
  [ 3.5,    6.5,   () => drawShot2(TT)],
  [ 6.5,   10.75,  () => drawShot3(TT)],
  [10.75,  15.5,   () => drawShot4(TT)],
  [15.5,   19.5,   () => drawShot5(TT)],
  [19.5,   22.75,  () => drawShot6(TT)],
  [22.75,  26.25,  () => drawShot7(TT)],
  [26.25,  32.0,   () => drawShot8(TT)],
  [32.0,   34.5,   () => drawShot9(TT)],
  [34.5,   36.75,  () => drawShot10(TT)],
  [36.75,  39.5,   () => drawShot11(TT)],
  [39.5,   45.25,  () => drawShot12(TT)],
  [45.25,  50.5,   () => drawShot13(TT)],
  [50.5,   54.0,   () => drawShot14(TT)],
  [54.0,   59.75,  () => drawShot15(TT)]
];

const ERA_BG = [
  '#7ec0ee', // shot 1
  '#7ec0ee', // shot 2
  '#7ec0ee', // shot 3
  '#7ec0ee', // shot 4
  '#0a1128', // shot 5
  '#897999', // shot 6 (sunset)
  '#7ec0ee', // shot 7
  '#7ec0ee', // shot 8
  '#7ec0ee', // shot 9
  '#0a1128', // shot 10
  '#0a1128', // shot 11
  '#0a1128', // shot 12
  '#897999', // shot 13 (sunset)
  '#897999', // shot 14 (sunset)
  '#7ec0ee'  // shot 15
];
"""

with open('pieces/beehive_fence/src/scenes.js', 'w', encoding='utf-8') as f:
    f.write(scenes_code)

print("Wrote upgraded pieces/beehive_fence/src/scenes.js successfully!")
